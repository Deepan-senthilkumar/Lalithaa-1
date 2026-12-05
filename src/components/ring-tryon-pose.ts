import * as THREE from 'three';
import type { RingTryOnConfig, TryOnModality } from '../data/diamondCatalog';

export interface HandLandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface TryOnViewportMetrics {
  containerWidth: number;
  containerHeight: number;
  videoWidth: number;
  videoHeight: number;
  fovDeg: number;
  cameraZ: number;
  isMirrored: boolean;
}

export interface SolvedRingPose {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: number;
  fingerLengthRatio: number;
}

export interface SolvedFacePose {
  leftEarPosition: THREE.Vector3;
  rightEarPosition: THREE.Vector3;
  leftEarVisible: boolean;
  rightEarVisible: boolean;
  necklacePosition: THREE.Vector3;
  quaternion: THREE.Quaternion;
  clavicleQuaternion: THREE.Quaternion;
  faceSpanWorld: number;
  headCenter: THREE.Vector3;
  headRadiusX: number;
  headRadiusY: number;
  headRadiusZ: number;
  neckCenter: THREE.Vector3;
  neckRadius: number;
}

const FINGER_INDICES: Record<
  NonNullable<RingTryOnConfig['intendedFinger']>,
  { mcp: number; pip: number; adjA: number; adjB: number }
> = {
  index: { mcp: 5, pip: 6, adjA: 5, adjB: 9 },
  middle: { mcp: 9, pip: 10, adjA: 5, adjB: 13 },
  ring: { mcp: 13, pip: 14, adjA: 9, adjB: 17 },
};

/**
 * Projects a normalized video landmark (0..1) into the transparent WebGL overlay's
 * world plane at z=0 while accounting accurately for CSS object-cover video cropping
 * and selfie-camera mirroring.
 */
export function projectVideoLandmarkToWorld(
  lm: HandLandmarkPoint,
  metrics: TryOnViewportMetrics
): THREE.Vector3 {
  const cw = Math.max(1, metrics.containerWidth);
  const ch = Math.max(1, metrics.containerHeight);
  const vw = Math.max(1, metrics.videoWidth);
  const vh = Math.max(1, metrics.videoHeight);

  const containerAspect = cw / ch;
  const videoAspect = vw / vh;

  const rawX = metrics.isMirrored ? 1 - lm.x : lm.x;
  const rawY = lm.y;

  let nx = rawX;
  let ny = rawY;

  if (videoAspect > containerAspect) {
    const scaleX = videoAspect / containerAspect;
    nx = (rawX - 0.5) * scaleX + 0.5;
  } else if (videoAspect < containerAspect) {
    const scaleY = containerAspect / videoAspect;
    ny = (rawY - 0.5) * scaleY + 0.5;
  }

  const halfH = Math.tan(THREE.MathUtils.degToRad(metrics.fovDeg * 0.5)) * metrics.cameraZ;
  const halfW = halfH * containerAspect;

  return new THREE.Vector3((nx * 2 - 1) * halfW, (1 - ny * 2) * halfH, 0);
}

/**
 * Derives right-handed 3D ring placement (position, quaternion, scale) on the intended finger
 * segment using pixel-locked projected coordinates paired with clamped 3D depth tilt.
 */
export function solveRingTransformFromLandmarks(
  imageLandmarks: HandLandmarkPoint[],
  worldLandmarks: HandLandmarkPoint[] | undefined,
  config: RingTryOnConfig,
  metrics: TryOnViewportMetrics
): SolvedRingPose | null {
  if (!imageLandmarks || imageLandmarks.length < 21) {
    return null;
  }

  const fingerIds = FINGER_INDICES[config.intendedFinger ?? 'ring'] ?? FINGER_INDICES.ring;
  const imgMcp = imageLandmarks[fingerIds.mcp];
  const imgPip = imageLandmarks[fingerIds.pip];
  const imgAdjA = imageLandmarks[fingerIds.adjA];
  const imgAdjB = imageLandmarks[fingerIds.adjB];

  if (!imgMcp || !imgPip || !imgAdjA || !imgAdjB) {
    return null;
  }

  const wMcp = projectVideoLandmarkToWorld(imgMcp, metrics);
  const wPip = projectVideoLandmarkToWorld(imgPip, metrics);
  const wAdjA = projectVideoLandmarkToWorld(imgAdjA, metrics);
  const wAdjB = projectVideoLandmarkToWorld(imgAdjB, metrics);
  const wIndex = projectVideoLandmarkToWorld(imageLandmarks[5], metrics);
  const wPinky = projectVideoLandmarkToWorld(imageLandmarks[17], metrics);

  const phalanxWorldLen = wMcp.distanceTo(wPip);
  const spanA = wMcp.distanceTo(wAdjA);
  const spanB = wMcp.distanceTo(wAdjB);

  if (phalanxWorldLen < 1e-4 || spanA + spanB < 1e-4) {
    return null;
  }

  const avgKnuckleSpan = (spanA + spanB) * 0.5;
  // Knuckle separation stays stable across curled vs flat hand postures
  const estimatedFingerDiameter = avgKnuckleSpan * 0.84;
  const targetOuterDiameter = estimatedFingerDiameter * config.scaleCalibration;
  const localDiam = Math.max(config.localShankDiameter ?? 2.0, 0.1);
  const scale = THREE.MathUtils.clamp(targetOuterDiameter / localDiam, 0.015, 0.55);

  const finger2D = new THREE.Vector3().subVectors(wPip, wMcp);
  const across2D = new THREE.Vector3().subVectors(wPinky, wIndex);

  let fingerDz = 0;
  let acrossDz = 0;
  if (worldLandmarks && worldLandmarks.length >= 21) {
    const to3D = (pt: HandLandmarkPoint) =>
      new THREE.Vector3(metrics.isMirrored ? -pt.x : pt.x, -pt.y, -pt.z);
    const wmMcp = to3D(worldLandmarks[fingerIds.mcp]);
    const wmPip = to3D(worldLandmarks[fingerIds.pip]);
    const wmIdx = to3D(worldLandmarks[5]);
    const wmPky = to3D(worldLandmarks[17]);

    const wmFinger = new THREE.Vector3().subVectors(wmPip, wmMcp);
    const wmKnuckle = new THREE.Vector3().subVectors(wmPky, wmIdx);
    if (wmFinger.lengthSq() > 1e-6) {
      fingerDz = THREE.MathUtils.clamp(wmFinger.z / wmFinger.length(), -0.55, 0.55) * finger2D.length();
    }
    if (wmKnuckle.lengthSq() > 1e-6) {
      acrossDz = THREE.MathUtils.clamp(wmKnuckle.z / wmKnuckle.length(), -0.35, 0.35) * across2D.length();
    }
  }

  const zAxis = new THREE.Vector3(finger2D.x, finger2D.y, fingerDz);
  if (zAxis.lengthSq() < 1e-7) {
    return null;
  }
  zAxis.normalize();

  const knuckleVec = new THREE.Vector3(across2D.x, across2D.y, acrossDz);
  const lateralSeed = knuckleVec.clone().addScaledVector(zAxis, -knuckleVec.dot(zAxis));
  if (lateralSeed.lengthSq() < 1e-7) {
    lateralSeed.set(1, 0, 0);
  }
  lateralSeed.normalize();

  const yAxis = new THREE.Vector3().crossVectors(zAxis, lateralSeed).normalize();
  if (yAxis.z < 0) {
    yAxis.negate();
  }
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();

  const basisMatrix = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  const correctionQuat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(
      config.orientationCorrectionRad[0],
      config.orientationCorrectionRad[1],
      config.orientationCorrectionRad[2],
      'XYZ'
    )
  );
  const quaternion = new THREE.Quaternion()
    .setFromRotationMatrix(basisMatrix)
    .multiply(correctionQuat);

  const segT = config.fingerSegmentT ?? 0.48;
  const anchor = new THREE.Vector3().lerpVectors(wMcp, wPip, segT);
  anchor.addScaledVector(yAxis, estimatedFingerDiameter * config.dorsalOffsetFactor);

  return {
    position: anchor,
    quaternion,
    scale,
    fingerLengthRatio: phalanxWorldLen / Math.max(estimatedFingerDiameter, 1e-4),
  };
}

/**
 * Derives right-handed 3D bracelet placement around the user's wrist below the palm base.
 */
export function solveWristBraceletTransformFromLandmarks(
  imageLandmarks: HandLandmarkPoint[],
  worldLandmarks: HandLandmarkPoint[] | undefined,
  config: RingTryOnConfig,
  metrics: TryOnViewportMetrics
): SolvedRingPose | null {
  if (!imageLandmarks || imageLandmarks.length < 21) return null;

  const wWrist = projectVideoLandmarkToWorld(imageLandmarks[0], metrics);
  const wIndex = projectVideoLandmarkToWorld(imageLandmarks[5], metrics);
  const wMiddle = projectVideoLandmarkToWorld(imageLandmarks[9], metrics);
  const wPinky = projectVideoLandmarkToWorld(imageLandmarks[17], metrics);

  const wristSpan = wIndex.distanceTo(wPinky);
  const palmLen = wWrist.distanceTo(wMiddle);
  if (wristSpan < 1e-4 || palmLen < 1e-4) return null;

  const palm2D = new THREE.Vector3().subVectors(wMiddle, wWrist);
  const across2D = new THREE.Vector3().subVectors(wPinky, wIndex);

  let palmDz = 0;
  let acrossDz = 0;
  if (worldLandmarks && worldLandmarks.length >= 21) {
    const to3D = (pt: HandLandmarkPoint) =>
      new THREE.Vector3(metrics.isMirrored ? -pt.x : pt.x, -pt.y, -pt.z);
    const wmW = to3D(worldLandmarks[0]);
    const wmM = to3D(worldLandmarks[9]);
    const wmI = to3D(worldLandmarks[5]);
    const wmP = to3D(worldLandmarks[17]);
    const wmAxis = new THREE.Vector3().subVectors(wmM, wmW);
    const wmAcross = new THREE.Vector3().subVectors(wmP, wmI);
    if (wmAxis.lengthSq() > 1e-6) {
      palmDz = THREE.MathUtils.clamp(wmAxis.z / wmAxis.length(), -0.5, 0.5) * palm2D.length();
    }
    if (wmAcross.lengthSq() > 1e-6) {
      acrossDz = THREE.MathUtils.clamp(wmAcross.z / wmAcross.length(), -0.35, 0.35) * across2D.length();
    }
  }

  const zAxis = new THREE.Vector3(palm2D.x, palm2D.y, palmDz).normalize();
  const lateralSeed = new THREE.Vector3(across2D.x, across2D.y, acrossDz);
  lateralSeed.addScaledVector(zAxis, -lateralSeed.dot(zAxis));
  if (lateralSeed.lengthSq() < 1e-7) lateralSeed.set(1, 0, 0);
  lateralSeed.normalize();

  const yAxis = new THREE.Vector3().crossVectors(zAxis, lateralSeed).normalize();
  if (yAxis.z < 0) yAxis.negate();
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();

  const basisMatrix = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(basisMatrix);

  // Position bracelet cleanly just below the wrist crease along the forearm axis
  const anchor = wWrist.clone().addScaledVector(palm2D.normalize(), -wristSpan * 0.24);
  const estimatedWristDiameter = wristSpan * 0.94;
  const localDiam = Math.max(config.localShankDiameter ?? 2.24, 0.1);
  const scale = THREE.MathUtils.clamp(
    (estimatedWristDiameter * config.scaleCalibration) / localDiam,
    0.02,
    0.72
  );

  return {
    position: anchor,
    quaternion,
    scale,
    fingerLengthRatio: 1.0,
  };
}

/**
 * Derives right-handed head & neck pose for Earrings and Necklaces from MediaPipe FaceLandmarker.
 */
export function solveFaceJewelleryFromLandmarks(
  faceLandmarks: HandLandmarkPoint[],
  _mode: Extract<TryOnModality, 'earrings' | 'necklace'>,
  metrics: TryOnViewportMetrics
): SolvedFacePose | null {
  if (!faceLandmarks || faceLandmarks.length < 460) return null;

  const lmL = faceLandmarks[234];
  const lmR = faceLandmarks[454];
  const lmTop = faceLandmarks[10];
  const lmChin = faceLandmarks[152];
  const lmNose = faceLandmarks[1];
  const lmLeftEye = faceLandmarks[33];
  const lmRightEye = faceLandmarks[263];

  if (!lmL || !lmR || !lmTop || !lmChin || !lmNose || !lmLeftEye || !lmRightEye) return null;

  const wL = projectVideoLandmarkToWorld(lmL, metrics);
  const wR = projectVideoLandmarkToWorld(lmR, metrics);
  const wTop = projectVideoLandmarkToWorld(lmTop, metrics);
  const wChin = projectVideoLandmarkToWorld(lmChin, metrics);
  const wLEye = projectVideoLandmarkToWorld(lmLeftEye, metrics);
  const wREye = projectVideoLandmarkToWorld(lmRightEye, metrics);

  const projSpan2D = Math.max(wL.distanceTo(wR), wLEye.distanceTo(wREye) * 1.5);
  const faceHeightWorld = wTop.distanceTo(wChin);
  if (projSpan2D < 1e-4 || faceHeightWorld < 1e-4) return null;

  const cw = Math.max(1, metrics.containerWidth);
  const ch = Math.max(1, metrics.containerHeight);
  const halfH = Math.tan(THREE.MathUtils.degToRad(metrics.fovDeg * 0.5)) * metrics.cameraZ;
  const worldSpanX = 2 * halfH * (cw / ch);

  // Use true 3D landmark depth to avoid shrinking scale when the user turns their head
  const to3 = (lm: HandLandmarkPoint, w2: THREE.Vector3) =>
    new THREE.Vector3(w2.x, w2.y, THREE.MathUtils.clamp(-lm.z * worldSpanX * 0.78, -0.45, 0.45));

  const pL = to3(lmL, wL);
  const pR = to3(lmR, wR);
  const pTop = to3(lmTop, wTop);
  const pChin = to3(lmChin, wChin);
  const pLEye = to3(lmLeftEye, wLEye);
  const pREye = to3(lmRightEye, wREye);

  const faceSpanWorld = Math.max(pL.distanceTo(pR), pLEye.distanceTo(pREye) * 1.72);

  const headY = new THREE.Vector3().subVectors(pTop, pChin).normalize();
  let lateralSeed = new THREE.Vector3().subVectors(pR, pL);
  lateralSeed.addScaledVector(headY, -lateralSeed.dot(headY));
  if (lateralSeed.lengthSq() < 1e-6) lateralSeed.set(1, 0, 0);
  lateralSeed.normalize();

  // Compute headForward (headZ) pointing toward viewer (+Z) cleanly regardless of mirror mode
  let headZ = new THREE.Vector3().crossVectors(lateralSeed, headY).normalize();
  if (headZ.z < 0) headZ.negate();
  const headX = new THREE.Vector3().crossVectors(headY, headZ).normalize();
  headZ = new THREE.Vector3().crossVectors(headX, headY).normalize();

  const basisMatrix = new THREE.Matrix4().makeBasis(headX, headY, headZ);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(basisMatrix);

  const midEar = new THREE.Vector3().addVectors(pL, pR).multiplyScalar(0.5);
  const leftOutDir = new THREE.Vector3().subVectors(pL, midEar).normalize();
  const rightOutDir = new THREE.Vector3().subVectors(pR, midEar).normalize();

  // Hide the far-side earlobe when head yaw tucks it behind the cheek silhouette
  const leftEarVisible = leftOutDir.z > -0.24;
  const rightEarVisible = rightOutDir.z > -0.24;

  // Anatomical earlobe sits slightly below and behind cheekbone border landmark 234/454
  const leftEarPosition = pL
    .clone()
    .addScaledVector(leftOutDir, faceSpanWorld * 0.1)
    .addScaledVector(headY, -faceHeightWorld * 0.21)
    .addScaledVector(headZ, -faceSpanWorld * 0.11);

  const rightEarPosition = pR
    .clone()
    .addScaledVector(rightOutDir, faceSpanWorld * 0.1)
    .addScaledVector(headY, -faceHeightWorld * 0.21)
    .addScaledVector(headZ, -faceSpanWorld * 0.11);

  // Anchor collar at anatomical collarbone center below skull-base midpoint
  const collarTopMid = new THREE.Vector3().lerpVectors(midEar, pChin, 0.16);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const neckDownDir = new THREE.Vector3().lerpVectors(headY, worldUp, 0.78).normalize();
  const necklacePosition = collarTopMid
    .clone()
    .addScaledVector(neckDownDir, -faceHeightWorld * 0.9)
    .addScaledVector(headZ, -faceSpanWorld * 0.08);

  // Damped clavicle orientation so natural head tilt poses keep collar seated comfortably along the shoulders
  const clavicleQuaternion = new THREE.Quaternion().slerpQuaternions(
    new THREE.Quaternion(),
    quaternion,
    0.35
  );

  return {
    leftEarPosition,
    rightEarPosition,
    leftEarVisible,
    rightEarVisible,
    necklacePosition,
    quaternion,
    clavicleQuaternion,
    faceSpanWorld,
    headCenter: midEar
      .clone()
      .addScaledVector(headY, -faceHeightWorld * 0.04)
      .addScaledVector(headZ, -faceSpanWorld * 0.16),
    headRadiusX: faceSpanWorld * 0.34,
    headRadiusY: faceHeightWorld * 0.48,
    headRadiusZ: faceSpanWorld * 0.36,
    neckCenter: necklacePosition
      .clone()
      .addScaledVector(neckDownDir, -faceHeightWorld * 0.03)
      .addScaledVector(headZ, -faceSpanWorld * 0.04),
    neckRadius: faceSpanWorld * 0.24,
  };
}

export class PoseSmoother {
  private initialized = false;
  private position = new THREE.Vector3();
  private quaternion = new THREE.Quaternion();
  private scale = 0.08;

  reset() {
    this.initialized = false;
  }

  update(target: SolvedRingPose, dtSeconds: number): SolvedRingPose {
    if (!this.initialized) {
      this.position.copy(target.position);
      this.quaternion.copy(target.quaternion);
      this.scale = target.scale;
      this.initialized = true;
      return {
        position: this.position.clone(),
        quaternion: this.quaternion.clone(),
        scale: this.scale,
        fingerLengthRatio: target.fingerLengthRatio,
      };
    }

    const alphaPos = 1 - Math.exp(-Math.max(dtSeconds, 0.008) * 18);
    const alphaRot = 1 - Math.exp(-Math.max(dtSeconds, 0.008) * 14);
    const alphaScale = 1 - Math.exp(-Math.max(dtSeconds, 0.008) * 10);

    this.position.lerp(target.position, alphaPos);
    this.quaternion.slerp(target.quaternion, alphaRot);
    this.scale = THREE.MathUtils.lerp(this.scale, target.scale, alphaScale);

    return {
      position: this.position.clone(),
      quaternion: this.quaternion.clone(),
      scale: this.scale,
      fingerLengthRatio: target.fingerLengthRatio,
    };
  }
}

export class FacePoseSmoother {
  private initialized = false;
  private leftEar = new THREE.Vector3();
  private rightEar = new THREE.Vector3();
  private necklace = new THREE.Vector3();
  private headCenter = new THREE.Vector3();
  private neckCenter = new THREE.Vector3();
  private quaternion = new THREE.Quaternion();
  private clavicleQuaternion = new THREE.Quaternion();
  private faceSpanWorld = 0.4;

  reset() {
    this.initialized = false;
  }

  update(target: SolvedFacePose, dtSeconds: number): SolvedFacePose {
    if (!this.initialized) {
      this.leftEar.copy(target.leftEarPosition);
      this.rightEar.copy(target.rightEarPosition);
      this.necklace.copy(target.necklacePosition);
      this.headCenter.copy(target.headCenter);
      this.neckCenter.copy(target.neckCenter);
      this.quaternion.copy(target.quaternion);
      this.clavicleQuaternion.copy(target.clavicleQuaternion);
      this.faceSpanWorld = target.faceSpanWorld;
      this.initialized = true;
      return target;
    }

    const aP = 1 - Math.exp(-Math.max(dtSeconds, 0.008) * 16);
    const aR = 1 - Math.exp(-Math.max(dtSeconds, 0.008) * 14);

    this.leftEar.lerp(target.leftEarPosition, aP);
    this.rightEar.lerp(target.rightEarPosition, aP);
    this.necklace.lerp(target.necklacePosition, aP);
    this.headCenter.lerp(target.headCenter, aP);
    this.neckCenter.lerp(target.neckCenter, aP);
    this.quaternion.slerp(target.quaternion, aR);
    this.clavicleQuaternion.slerp(target.clavicleQuaternion, aR);
    this.faceSpanWorld = THREE.MathUtils.lerp(this.faceSpanWorld, target.faceSpanWorld, aP);

    return {
      ...target,
      leftEarPosition: this.leftEar.clone(),
      rightEarPosition: this.rightEar.clone(),
      leftEarVisible: target.leftEarVisible,
      rightEarVisible: target.rightEarVisible,
      necklacePosition: this.necklace.clone(),
      headCenter: this.headCenter.clone(),
      neckCenter: this.neckCenter.clone(),
      quaternion: this.quaternion.clone(),
      clavicleQuaternion: this.clavicleQuaternion.clone(),
      faceSpanWorld: this.faceSpanWorld,
    };
  }
}
