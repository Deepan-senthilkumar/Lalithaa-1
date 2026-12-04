import * as THREE from 'three';
import type { RingTryOnConfig } from '../data/diamondCatalog';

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

const FINGER_INDICES: Record<
  RingTryOnConfig['intendedFinger'],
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
 * Derives smoothed 3D ring placement (position, quaternion, scale) on the intended finger
 * segment using image landmarks for pixel-locked anchor/scale and 3D landmarks for finger orientation.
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

  const fingerIds = FINGER_INDICES[config.intendedFinger] ?? FINGER_INDICES.ring;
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

  const phalanxWorldLen = wMcp.distanceTo(wPip);
  const spanA = wMcp.distanceTo(wAdjA);
  const spanB = wMcp.distanceTo(wAdjB);

  if (phalanxWorldLen < 1e-4 || spanA + spanB < 1e-4) {
    return null;
  }

  // Average knuckle separation around ring base gives a stable finger width estimate
  const avgKnuckleSpan = (spanA + spanB) * 0.5;
  const estimatedFingerDiameter = avgKnuckleSpan * 0.72 + phalanxWorldLen * 0.12;
  const targetOuterDiameter = estimatedFingerDiameter * config.scaleCalibration;
  const scale = THREE.MathUtils.clamp(
    targetOuterDiameter / Math.max(config.localShankDiameter, 0.1),
    0.015,
    0.45
  );

  // Use metric worldLandmarks if available for true 3D pose; fallback to projected landmarks
  const src3D =
    worldLandmarks && worldLandmarks.length >= 21 ? worldLandmarks : imageLandmarks;

  const toScene3D = (pt: HandLandmarkPoint) =>
    new THREE.Vector3(metrics.isMirrored ? -pt.x : pt.x, -pt.y, -pt.z);

  const pMcp = toScene3D(src3D[fingerIds.mcp]);
  const pPip = toScene3D(src3D[fingerIds.pip]);
  const pIndex = toScene3D(src3D[5]);
  const pPinky = toScene3D(src3D[17]);

  const zAxis = new THREE.Vector3().subVectors(pPip, pMcp);
  if (zAxis.lengthSq() < 1e-7) {
    return null;
  }
  zAxis.normalize();

  const knuckleAcross = new THREE.Vector3().subVectors(pPinky, pIndex);
  const xAxis = knuckleAcross
    .clone()
    .addScaledVector(zAxis, -knuckleAcross.dot(zAxis));
  if (xAxis.lengthSq() < 1e-7) {
    xAxis.set(1, 0, 0);
  }
  xAxis.normalize();

  const yAxis = new THREE.Vector3().crossVectors(xAxis, zAxis).normalize();

  // Keep the crown dorsal axis facing the camera when back of hand faces the camera,
  // negating both xAxis and yAxis together to preserve a right-handed matrix (det = +1).
  if (yAxis.z < 0) {
    yAxis.negate();
    xAxis.negate();
  }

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

  const anchor = new THREE.Vector3().lerpVectors(wMcp, wPip, config.fingerSegmentT);
  anchor.addScaledVector(yAxis, estimatedFingerDiameter * config.dorsalOffsetFactor);

  return {
    position: anchor,
    quaternion,
    scale,
    fingerLengthRatio: phalanxWorldLen / Math.max(estimatedFingerDiameter, 1e-4),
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

    const dt = Math.min(Math.max(dtSeconds, 0.001), 0.1);
    const posAlpha = 1 - Math.exp(-18 * dt);
    const rotAlpha = 1 - Math.exp(-15 * dt);
    const scaleAlpha = 1 - Math.exp(-12 * dt);

    this.position.lerp(target.position, posAlpha);
    this.quaternion.slerp(target.quaternion, rotAlpha);
    this.scale = THREE.MathUtils.lerp(this.scale, target.scale, scaleAlpha);

    return {
      position: this.position.clone(),
      quaternion: this.quaternion.clone(),
      scale: this.scale,
      fingerLengthRatio: target.fingerLengthRatio,
    };
  }
}
