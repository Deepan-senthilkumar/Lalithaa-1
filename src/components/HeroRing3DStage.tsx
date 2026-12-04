import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrthographicCamera,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import {
  computeGiftTargetBoxWidthPx,
  computeHeroChoreography,
  HALO_STONE_COUNT,
  SHOULDER_STONE_COUNT,
  type HeroStageKey,
} from './heroScrollData';
import {
  GIFT_BOX_BOTTOM_Y,
  GIFT_BOX_OUTER_DIAMETER,
  HeroGiftBoxMesh,
  RING_SEATED_LOCAL_POS,
  RING_SEATED_LOCAL_ROT_X,
  type HeroGiftBoxRig,
} from './HeroGiftBox3D';

const MODEL_URL = '/models/silver-pear-halo-ring.glb';

/** Fixed world frustum height + constant ring scale across all scroll stages */
const WORLD_HEIGHT = 4.95;
const BASE_RING_SCALE = 1.16;

/** Calibrated Chapter 1 assembled placement inside the 939x646 two-ring backdrop */
const CH1_ANCHOR_X_PCT = 0.722;
const CH1_ANCHOR_Y_PCT = 0.578;

const SHANK_CIRCLE_CENTER_Y = -0.92;
const PEAR_LIFT_DISTANCE = 0.72;
const HALO_LIFT_DISTANCE = 0.56;
const SHOULDER_LIFT_DISTANCE = 0.48;

export interface HeroStageMetrics {
  hostWidth: number;
  hostHeight: number;
  slotLeft: number;
  slotTop: number;
  slotWidth: number;
  slotHeight: number;
  isMobile: boolean;
}

interface StageErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface StageErrorBoundaryState {
  hasError: boolean;
}

class StageErrorBoundary extends Component<
  StageErrorBoundaryProps,
  StageErrorBoundaryState
> {
  state: StageErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): StageErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(err: unknown) {
    console.error('[Hero 3D] Failed to initialize 3D ring scene:', err);
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function createSoftShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.save();
  ctx.translate(192, 128);
  ctx.scale(1.0, 0.56);
  const ambient = ctx.createRadialGradient(0, 0, 10, 0, 0, 152);
  ambient.addColorStop(0, 'rgba(84, 54, 26, 0.24)');
  ambient.addColorStop(0.35, 'rgba(88, 56, 28, 0.18)');
  ambient.addColorStop(0.68, 'rgba(94, 60, 30, 0.08)');
  ambient.addColorStop(0.88, 'rgba(98, 64, 34, 0.02)');
  ambient.addColorStop(1, 'rgba(98, 64, 34, 0)');
  ctx.fillStyle = ambient;
  ctx.beginPath();
  ctx.arc(0, 0, 152, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(188, 128);
  ctx.rotate(-0.06);
  const softRings = [
    { width: 70, alpha: 0.032 },
    { width: 54, alpha: 0.038 },
    { width: 40, alpha: 0.042 },
    { width: 28, alpha: 0.042 },
  ];
  for (const ring of softRings) {
    ctx.strokeStyle = `rgba(68, 42, 18, ${ring.alpha})`;
    ctx.lineWidth = ring.width;
    ctx.beginPath();
    ctx.ellipse(0, 0, 82, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(192, 118);
  ctx.scale(1.0, 0.42);
  const contact = ctx.createRadialGradient(0, 0, 8, 0, 0, 96);
  contact.addColorStop(0, 'rgba(66, 38, 16, 0.22)');
  contact.addColorStop(0.55, 'rgba(78, 48, 22, 0.10)');
  contact.addColorStop(1, 'rgba(78, 48, 22, 0)');
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBoxShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.save();
  ctx.translate(256, 192);
  ctx.scale(1.0, 0.72);
  const outer = ctx.createRadialGradient(0, 0, 20, 0, 0, 210);
  outer.addColorStop(0, 'rgba(42, 26, 14, 0.46)');
  outer.addColorStop(0.45, 'rgba(48, 30, 16, 0.30)');
  outer.addColorStop(0.76, 'rgba(62, 40, 22, 0.10)');
  outer.addColorStop(1, 'rgba(62, 40, 22, 0)');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDiamondStudioCubeTexture(): THREE.CubeTexture {
  const size = 256;
  const faces: HTMLCanvasElement[] = [];

  for (let i = 0; i < 6; i++) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = i === 3 ? '#EFE7DC' : '#9AA6B8';
      ctx.fillRect(0, 0, size, size);

      if (i !== 3) {
        ctx.fillStyle = '#2A3240';
        ctx.fillRect(16, 24, 58, 72);
        ctx.fillRect(178, 140, 56, 78);
        ctx.fillRect(90, 174, 52, 54);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(78, 14, 152, 92);
        ctx.fillRect(14, 116, 144, 48);
        ctx.fillRect(146, 26, 94, 102);

        ctx.fillStyle = '#EBF3FF';
        ctx.fillRect(20, 182, 58, 56);
      } else {
        ctx.fillStyle = '#FAF4EC';
        ctx.fillRect(16, 16, 224, 224);
      }
    }
    faces.push(c);
  }

  const cubeTex = new THREE.CubeTexture(faces);
  cubeTex.colorSpace = THREE.SRGBColorSpace;
  cubeTex.minFilter = THREE.LinearFilter;
  cubeTex.magFilter = THREE.LinearFilter;
  cubeTex.generateMipmaps = false;
  cubeTex.needsUpdate = true;
  return cubeTex;
}

function createDiamondRefractionMaterial(envCubeMap: THREE.CubeTexture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uEnvMap: { value: envCubeMap },
      uIor: { value: 2.417 },
      uViewDir: { value: new THREE.Vector3(-0.18, -0.71, -0.68).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vWorldX;
      varying vec3 vWorldY;
      varying vec3 vWorldZ;

      void main() {
        vLocalPos = position;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vWorldX = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0));
        vWorldY = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
        vWorldZ = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform samplerCube uEnvMap;
      uniform float uIor;
      uniform vec3 uViewDir;

      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vWorldX;
      varying vec3 vWorldY;
      varying vec3 vWorldZ;

      void main() {
        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(uViewDir);

        vec3 reflDir = reflect(V, N);
        vec3 specSample = textureCube(uEnvMap, reflDir).rgb;

        float angle = atan(vLocalPos.z + 0.02, vLocalPos.x);
        float sector = floor(angle * 3.819718);
        float sAngle = (sector + 0.5) / 3.819718;
        vec2 kiteAxis = vec2(cos(sAngle), sin(sAngle));

        float planeCoord = vLocalPos.x * kiteAxis.x + vLocalPos.z * kiteAxis.y;
        float crossCoord = abs(-vLocalPos.x * kiteAxis.y + vLocalPos.z * kiteAxis.x);
        float kiteFlip = step(0.42, fract(planeCoord * 6.5 + crossCoord * 7.2));

        vec3 localPavilion = normalize(vec3(
          -kiteAxis.x * (0.45 + 0.30 * kiteFlip),
          -0.66 - 0.16 * kiteFlip,
          -kiteAxis.y * (0.45 + 0.30 * kiteFlip)
        ));
        vec3 worldPavilion = normalize(
          localPavilion.x * vWorldX +
          localPavilion.y * vWorldY +
          localPavilion.z * vWorldZ
        );
        worldPavilion = normalize(mix(worldPavilion, -N, 0.35));

        vec3 refractR = refract(V, N, 1.0 / (uIor - 0.028));
        vec3 refractG = refract(V, N, 1.0 / uIor);
        vec3 refractB = refract(V, N, 1.0 / (uIor + 0.036));

        float rCol = textureCube(uEnvMap, reflect(refractR, worldPavilion)).r;
        float gCol = textureCube(uEnvMap, reflect(refractG, worldPavilion)).g;
        float bCol = textureCube(uEnvMap, reflect(refractB, worldPavilion)).b;
        vec3 internalFire = vec3(rCol, gCol, bCol);

        float ndotv = clamp(abs(dot(N, -V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.6);
        float lum = dot(internalFire, vec3(0.3, 0.55, 0.15));

        vec3 facetTone = mix(vec3(0.28, 0.32, 0.39), vec3(0.99, 0.995, 1.0), smoothstep(0.36, 0.84, lum));
        vec3 tintedFire = mix(facetTone, internalFire * 1.05 + vec3(0.08, 0.09, 0.11), 0.56);

        float meleeLift = smoothstep(0.82, 0.25, abs(dot(N, vWorldY))) * 0.22;
        vec3 finalColor = mix(tintedFire + vec3(meleeLift), specSample * 1.04 + vec3(0.10), 0.28 + 0.42 * fresnel);
        gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}

interface AddressableStoneNode {
  name: string;
  geometry: THREE.BufferGeometry;
  seatedPosition: THREE.Vector3;
  separationDirection: THREE.Vector3;
}

interface ExtractedRingRig {
  metalGeometry: THREE.BufferGeometry;
  metalSeatedPosition: THREE.Vector3;
  metalMaterial: THREE.MeshStandardMaterial;
  pearStone: AddressableStoneNode | null;
  haloStones: AddressableStoneNode[];
  shoulderStones: AddressableStoneNode[];
  diamondMaterial: THREE.ShaderMaterial;
  disposableGeos: THREE.BufferGeometry[];
  disposableMats: THREE.Material[];
}

function RingAssembly({
  scrollProgressRef,
  pointerYawRef,
  metricsRef,
  invalidateTriggerRef,
  prefersReducedMotion,
  isActive,
  debugStage,
  onFirstFrameReady,
}: {
  scrollProgressRef: MutableRefObject<number>;
  pointerYawRef: MutableRefObject<number>;
  metricsRef: MutableRefObject<HeroStageMetrics>;
  invalidateTriggerRef: MutableRefObject<(() => void) | null>;
  prefersReducedMotion: boolean;
  isActive: boolean;
  debugStage?: HeroStageKey | null;
  onFirstFrameReady: () => void;
}) {
  const { scene: gltfScene } = useGLTF(MODEL_URL);
  const { camera, size, scene: r3fScene, invalidate } = useThree();

  const scenePivotGroupRef = useRef<THREE.Group>(null);
  const ringPivotGroupRef = useRef<THREE.Group>(null);
  const giftBoxRigRef = useRef<HeroGiftBoxRig | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const boxShadowMeshRef = useRef<THREE.Mesh>(null);
  const boxShadowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const pearMeshRef = useRef<THREE.Mesh | null>(null);
  const haloMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shoulderMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const renderedProgressRef = useRef(0);
  const renderedPointerYawRef = useRef(0);
  const readyFramesRef = useRef(0);
  const signaledReadyRef = useRef(false);

  const diamondEnv = useMemo(() => createDiamondStudioCubeTexture(), []);
  const shadowTexture = useMemo(() => createSoftShadowTexture(), []);
  const boxShadowTexture = useMemo(() => createBoxShadowTexture(), []);

  // Temporary math vectors reused inside useFrame without allocating garbage
  const tempCamDir = useMemo(() => new THREE.Vector3(), []);
  const tempCamForward = useMemo(() => new THREE.Vector3(), []);
  const tempCamRight = useMemo(() => new THREE.Vector3(), []);
  const tempCamUp = useMemo(() => new THREE.Vector3(), []);
  const tempLookTarget = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  /**
   * Read individual named nodes directly from the exported GLB, preserving each node's
   * exact saved seated transform relative to the centered ring origin.
   */
  const rig = useMemo<ExtractedRingRig>(() => {
    const cloned = gltfScene.clone(true);
    cloned.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(cloned);
    const ringCenter = bounds.getCenter(new THREE.Vector3());

    const diamondMat = createDiamondRefractionMaterial(diamondEnv);
    const disposableGeos: THREE.BufferGeometry[] = [];
    let metalGeometry = new THREE.BufferGeometry();
    const metalSeatedPosition = ringCenter.clone().negate();
    let metalMaterial = new THREE.MeshStandardMaterial();

    let pearStone: AddressableStoneNode | null = null;
    const haloEntries: Array<{ idx: number; node: AddressableStoneNode }> = [];
    const shoulderEntries: Array<{ idx: number; node: AddressableStoneNode }> = [];

    const makeFlatStoneGeo = (srcGeo: THREE.BufferGeometry): THREE.BufferGeometry => {
      const flat = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
      flat.computeVertexNormals();
      disposableGeos.push(flat);
      return flat;
    };

    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
      const nodeName = obj.name || obj.parent?.name || '';

      if (nodeName === 'SilverRingBody') {
        const origMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (origMat instanceof THREE.MeshStandardMaterial) {
          metalMaterial = origMat.clone();
        }
        metalMaterial.color.set('#DDE3EC');
        metalMaterial.metalness = 0.96;
        metalMaterial.roughness = 0.12;
        metalMaterial.envMapIntensity = 1.65;
        metalMaterial.side = THREE.DoubleSide;
        metalMaterial.needsUpdate = true;
        metalGeometry = obj.geometry;
        return;
      }

      // Compute node's exact saved seated transform relative to the centered ring pivot
      const rawSeated = new THREE.Vector3();
      obj.getWorldPosition(rawSeated);
      const centeredSeated = rawSeated.clone().sub(ringCenter);

      if (nodeName === 'PearCenterStone') {
        pearStone = {
          name: nodeName,
          geometry: makeFlatStoneGeo(obj.geometry),
          seatedPosition: centeredSeated,
          separationDirection: new THREE.Vector3(0, 1, 0),
        };
      } else if (nodeName.startsWith('HaloStone_')) {
        const idx = parseInt(nodeName.replace('HaloStone_', ''), 10) - 1;
        // Lift cleanly upward + radially outward from individual halo bezel socket
        const socketDir = new THREE.Vector3(
          rawSeated.x * 0.58,
          1.0,
          rawSeated.z * 0.58
        ).normalize();
        haloEntries.push({
          idx,
          node: {
            name: nodeName,
            geometry: makeFlatStoneGeo(obj.geometry),
            seatedPosition: centeredSeated,
            separationDirection: socketDir,
          },
        });
      } else if (nodeName.startsWith('ShoulderStone_')) {
        const idx = parseInt(nodeName.replace('ShoulderStone_', ''), 10) - 1;
        // Outward normal directly away from the ring band circle center along each shoulder seat
        const radialDir = new THREE.Vector3(
          rawSeated.x,
          rawSeated.y - SHANK_CIRCLE_CENTER_Y,
          0
        ).normalize();
        shoulderEntries.push({
          idx,
          node: {
            name: nodeName,
            geometry: makeFlatStoneGeo(obj.geometry),
            seatedPosition: centeredSeated,
            separationDirection: radialDir,
          },
        });
      }
    });

    haloEntries.sort((a, b) => a.idx - b.idx);
    shoulderEntries.sort((a, b) => a.idx - b.idx);

    return {
      metalGeometry,
      metalSeatedPosition,
      metalMaterial,
      pearStone,
      haloStones: haloEntries.map((e) => e.node),
      shoulderStones: shoulderEntries.map((e) => e.node),
      diamondMaterial: diamondMat,
      disposableGeos,
      disposableMats: [diamondMat, metalMaterial],
    };
  }, [gltfScene, diamondEnv]);

  useEffect(() => {
    return () => {
      diamondEnv.dispose();
      shadowTexture?.dispose();
      boxShadowTexture?.dispose();
      for (const g of rig.disposableGeos) g.dispose();
      for (const m of rig.disposableMats) m.dispose();
    };
  }, [diamondEnv, shadowTexture, boxShadowTexture, rig]);

  useEffect(() => {
    invalidateTriggerRef.current = () => invalidate();
    return () => {
      invalidateTriggerRef.current = null;
    };
  }, [invalidate, invalidateTriggerRef]);

  useEffect(() => {
    if (isActive) invalidate();
  }, [isActive, invalidate]);

  useFrame((_, rawDelta) => {
    if (!isActive || !(camera instanceof THREE.OrthographicCamera)) return;

    const delta = Math.min(rawDelta, 0.05);
    const targetProgress = debugStage
      ? debugStage === 'assembled'
        ? 0
        : debugStage === 'pear'
        ? 0.2
        : debugStage === 'halo'
        ? 0.385
        : debugStage === 'shoulder'
        ? 0.5
        : debugStage === 'box-enter'
        ? 0.68
        : debugStage === 'box-close'
        ? 0.77
        : debugStage === 'ribbon-tie'
        ? 0.88
        : debugStage === 'gift'
        ? 0.992
        : 0.555
      : scrollProgressRef.current;

    let needsMoreFrames = false;
    if (prefersReducedMotion || debugStage) {
      renderedProgressRef.current = targetProgress;
      renderedPointerYawRef.current = pointerYawRef.current;
    } else {
      const pDiff = Math.abs(targetProgress - renderedProgressRef.current);
      if (pDiff < 0.0003) {
        renderedProgressRef.current = targetProgress;
      } else {
        renderedProgressRef.current = THREE.MathUtils.damp(
          renderedProgressRef.current,
          targetProgress,
          30,
          delta
        );
        needsMoreFrames = true;
      }

      const activeChorCheck = computeHeroChoreography(renderedProgressRef.current);
      // Smoothly return pointer yaw to 0 whenever scrolling before reassembly finale
      const effectiveYawTarget = activeChorCheck.showDragControls
        ? pointerYawRef.current
        : 0;
      const yDiff = Math.abs(effectiveYawTarget - renderedPointerYawRef.current);
      if (yDiff < 0.0004) {
        renderedPointerYawRef.current = effectiveYawTarget;
      } else {
        renderedPointerYawRef.current = THREE.MathUtils.damp(
          renderedPointerYawRef.current,
          effectiveYawTarget,
          14,
          delta
        );
        needsMoreFrames = true;
      }
    }

    const chor = computeHeroChoreography(renderedProgressRef.current);
    const metrics = metricsRef.current;
    const hostW = Math.max(metrics.hostWidth || size.width, 1);
    const hostH = Math.max(metrics.hostHeight || size.height, 1);

    // Camera framing handles transition from close hero ring scale -> realistic compact gift-box scale
    const baseZoom = hostH / WORLD_HEIGHT;
    const slotH = metrics.slotHeight > 0 ? metrics.slotHeight : hostH * 0.61;
    const slotW = metrics.slotWidth > 0 ? metrics.slotWidth : hostW * 0.55;
    const slotL = metrics.slotWidth > 0 ? metrics.slotLeft : 0;
    const slotT = metrics.slotHeight > 0 ? metrics.slotTop : (hostH - slotH) * 0.5;

    const fixedRingScale = BASE_RING_SCALE * (slotH / hostH);
    const targetBoxPx = computeGiftTargetBoxWidthPx(hostW);
    const giftZoom = targetBoxPx / Math.max(GIFT_BOX_OUTER_DIAMETER * fixedRingScale, 0.01);
    const giftFrameBlend = chor.giftFrameBlend;
    camera.zoom = THREE.MathUtils.lerp(baseZoom, giftZoom, giftFrameBlend);
    const worldPerPx = 1 / Math.max(camera.zoom, 0.001);

    // On-screen anchors: left visual showcase -> centered box settlement -> left resting finale
    const ch1PxX = slotL + slotW * CH1_ANCHOR_X_PCT;
    const ch1PxY = slotT + slotH * CH1_ANCHOR_Y_PCT;
    const leftShowcasePxX = metrics.isMobile ? hostW * 0.5 : slotL + slotW * 0.5;
    const ringShowcasePxY = metrics.isMobile
      ? Math.min(slotT + slotH * 0.55, hostH * 0.28)
      : slotT + slotH * 0.56;
    const boxOpenPxY = metrics.isMobile
      ? slotT + slotH * 0.68
      : hostH * 0.51;
    const giftFinalPxY = metrics.isMobile
      ? slotT + slotH * 0.56
      : slotT + slotH * 0.54;
    const boxShowcasePxY = THREE.MathUtils.lerp(
      boxOpenPxY,
      giftFinalPxY,
      chor.boxGlideLeftT
    );

    const standalonePxX = THREE.MathUtils.lerp(ch1PxX, leftShowcasePxX, chor.anchorLerp);
    const centerPxX = hostW * 0.5;
    const screenPxX = THREE.MathUtils.lerp(
      standalonePxX,
      centerPxX,
      chor.showcaseCenterBlend
    );

    const standalonePxY = THREE.MathUtils.lerp(ch1PxY, ringShowcasePxY, chor.anchorLerp);
    const screenPxY = THREE.MathUtils.lerp(standalonePxY, boxShowcasePxY, giftFrameBlend);

    // Smooth camera orbit around centered origin (0, 0, 0)
    const az = chor.cameraAzimuthRad - renderedPointerYawRef.current;
    const el = chor.cameraElevationRad;
    const cosEl = Math.cos(el);
    tempCamDir.set(Math.sin(az) * cosEl, Math.sin(el), Math.cos(az) * cosEl).normalize();
    tempCamForward.copy(tempCamDir).negate();
    tempCamRight.crossVectors(tempCamForward, worldUp).normalize();
    tempCamUp.crossVectors(tempCamRight, tempCamForward).normalize();

    const offsetWorldX = (screenPxX - hostW * 0.5) * worldPerPx;
    const offsetWorldY = (hostH * 0.5 - screenPxY) * worldPerPx;

    // Shift lookAt target so origin (0, 0, 0) projects precisely at (screenPxX, screenPxY)
    tempLookTarget
      .set(0, 0, 0)
      .addScaledVector(tempCamRight, -offsetWorldX)
      .addScaledVector(tempCamUp, -offsetWorldY);

    camera.position.copy(tempLookTarget).addScaledVector(tempCamDir, 12);
    camera.lookAt(tempLookTarget);
    camera.updateProjectionMatrix();

    rig.diamondMaterial.uniforms.uViewDir.value.copy(tempCamForward);

    if (scenePivotGroupRef.current) {
      scenePivotGroupRef.current.scale.setScalar(fixedRingScale);
      scenePivotGroupRef.current.rotation.set(
        THREE.MathUtils.lerp(0.08, 0.0, chor.anchorLerp),
        THREE.MathUtils.lerp(-0.10, 0.0, chor.anchorLerp),
        0
      );
    }

    if (ringPivotGroupRef.current) {
      ringPivotGroupRef.current.visible = chor.ringVisible;
      // Keep ample headroom above open box slot during Step 1 settle, then ease ring down into cushion slit
      const hoverWaitY = 2.65 * giftFrameBlend;
      const ringLocalY = THREE.MathUtils.lerp(
        hoverWaitY,
        RING_SEATED_LOCAL_POS.y,
        chor.ringIntoBoxT
      );
      const ringLocalZ = THREE.MathUtils.lerp(
        0,
        RING_SEATED_LOCAL_POS.z,
        chor.ringIntoBoxT
      );
      const ringPitchX = THREE.MathUtils.lerp(
        0,
        RING_SEATED_LOCAL_ROT_X,
        chor.ringAlignT
      );

      ringPivotGroupRef.current.position.set(0, ringLocalY, ringLocalZ);
      ringPivotGroupRef.current.rotation.set(ringPitchX, 0, chor.ringRollRad);
      ringPivotGroupRef.current.scale.setScalar(1.0);
    }

    giftBoxRigRef.current?.update({
      boxVisible: chor.boxVisible,
      boxOpacity: chor.boxOpacity,
      boxOffsetY: chor.boxOffsetY,
      lidCloseT: chor.lidCloseT,
      ribbonWrapT: chor.ribbonWrapT,
      bowFormT: chor.bowFormT,
      bowTightenT: chor.bowTightenT,
    });

    if (boxShadowMeshRef.current && boxShadowMatRef.current) {
      boxShadowMeshRef.current.visible = chor.boxVisible && chor.boxShadowOpacity > 0.01;
      boxShadowMeshRef.current.position.set(
        0.16,
        GIFT_BOX_BOTTOM_Y - 0.04,
        0.14
      );
      boxShadowMeshRef.current.scale.set(6.95, 6.25, 1);
      boxShadowMatRef.current.opacity = Math.min(1, chor.boxShadowOpacity * chor.boxOpacity);
    }

    // 1. Update Center Pear Diamond from its exact saved seated position
    if (rig.pearStone && pearMeshRef.current) {
      pearMeshRef.current.position
        .copy(rig.pearStone.seatedPosition)
        .addScaledVector(
          rig.pearStone.separationDirection,
          chor.pearLift * PEAR_LIFT_DISTANCE
        );
    }

    // 2. Update all 26 individual Halo Stones relative to their saved seated transforms
    for (let i = 0; i < Math.min(rig.haloStones.length, HALO_STONE_COUNT); i++) {
      const mesh = haloMeshRefs.current[i];
      const stone = rig.haloStones[i];
      if (!mesh || !stone) continue;
      mesh.position
        .copy(stone.seatedPosition)
        .addScaledVector(
          stone.separationDirection,
          chor.haloLifts[i] * HALO_LIFT_DISTANCE
        );
    }

    // 3. Update all 18 individual Shoulder Stones radially outward along the band
    for (let i = 0; i < Math.min(rig.shoulderStones.length, SHOULDER_STONE_COUNT); i++) {
      const mesh = shoulderMeshRefs.current[i];
      const stone = rig.shoulderStones[i];
      if (!mesh || !stone) continue;
      mesh.position
        .copy(stone.seatedPosition)
        .addScaledVector(
          stone.separationDirection,
          chor.shoulderLifts[i] * SHOULDER_LIFT_DISTANCE
        );
    }

    // Soft cast floor shadow at Ch 1 and reassembled final ring
    if (shadowMeshRef.current && shadowMatRef.current) {
      const shadowScaleMul = fixedRingScale / BASE_RING_SCALE;
      shadowMeshRef.current.scale.set(
        3.15 * shadowScaleMul,
        2.05 * shadowScaleMul,
        1
      );
      shadowMeshRef.current.position.set(
        -0.22 * shadowScaleMul,
        -1.14 * shadowScaleMul,
        0.36 * shadowScaleMul
      );
      shadowMatRef.current.opacity = chor.shadowOpacity;
      shadowMeshRef.current.visible = chor.shadowOpacity > 0.01;
    }

    if (!signaledReadyRef.current && r3fScene.environment) {
      readyFramesRef.current += 1;
      if (readyFramesRef.current >= 2) {
        signaledReadyRef.current = true;
        onFirstFrameReady();
      } else {
        needsMoreFrames = true;
      }
    } else if (!signaledReadyRef.current) {
      needsMoreFrames = true;
    }

    if (needsMoreFrames) {
      invalidate();
    }
  });

  return (
    <>
      <group ref={scenePivotGroupRef}>
        <HeroGiftBoxMesh rigRef={giftBoxRigRef} />

        {boxShadowTexture && (
          <mesh
            ref={boxShadowMeshRef}
            position={[-0.16, GIFT_BOX_BOTTOM_Y - 0.04, 0.16]}
            rotation={[-Math.PI / 2, 0, -0.14]}
            scale={[5.15, 4.15, 1]}
            visible={false}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              ref={boxShadowMatRef}
              map={boxShadowTexture}
              transparent
              depthWrite={false}
              opacity={0.0}
            />
          </mesh>
        )}

        <group ref={ringPivotGroupRef}>
          <mesh
            name="SilverRingBody"
            geometry={rig.metalGeometry}
            material={rig.metalMaterial}
            position={rig.metalSeatedPosition}
          />

          {rig.pearStone && (
            <mesh
              ref={pearMeshRef}
              name={rig.pearStone.name}
              geometry={rig.pearStone.geometry}
              material={rig.diamondMaterial}
              position={rig.pearStone.seatedPosition}
            />
          )}

          {rig.haloStones.map((stone, idx) => (
            <mesh
              key={stone.name}
              name={stone.name}
              ref={(el) => {
                haloMeshRefs.current[idx] = el;
              }}
              geometry={stone.geometry}
              material={rig.diamondMaterial}
              position={stone.seatedPosition}
            />
          ))}

          {rig.shoulderStones.map((stone, idx) => (
            <mesh
              key={stone.name}
              name={stone.name}
              ref={(el) => {
                shoulderMeshRefs.current[idx] = el;
              }}
              geometry={stone.geometry}
              material={rig.diamondMaterial}
              position={stone.seatedPosition}
            />
          ))}
        </group>
      </group>

      {shadowTexture && (
        <mesh
          ref={shadowMeshRef}
          position={[-0.22, -1.14, 0.36]}
          rotation={[-Math.PI / 2, 0, -0.16]}
          scale={[3.15, 2.05, 1]}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={shadowMatRef}
            map={shadowTexture}
            transparent
            depthWrite={false}
            opacity={0.78}
          />
        </mesh>
      )}
    </>
  );
}

interface HeroRing3DStageProps {
  scrollProgressRef: MutableRefObject<number>;
  pointerYawRef: MutableRefObject<number>;
  metricsRef: MutableRefObject<HeroStageMetrics>;
  invalidateTriggerRef: MutableRefObject<(() => void) | null>;
  prefersReducedMotion: boolean;
  isInViewport: boolean;
  isMobileViewport: boolean;
  debugStage?: HeroStageKey | null;
  onSceneReady: () => void;
  onSceneError: () => void;
}

export default function HeroRing3DStage({
  scrollProgressRef,
  pointerYawRef,
  metricsRef,
  invalidateTriggerRef,
  prefersReducedMotion,
  isInViewport,
  isMobileViewport,
  debugStage = null,
  onSceneReady,
  onSceneError,
}: HeroRing3DStageProps) {
  const maxDpr = isMobileViewport ? 1.25 : 1.5;

  return (
    <StageErrorBoundary onError={onSceneError}>
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={isInViewport ? 'demand' : 'never'}
        style={{ pointerEvents: 'none' }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              console.warn('[Hero 3D] WebGL context lost; preserving fallback stills');
              onSceneError();
            },
            false
          );
        }}
        className="w-full h-full pointer-events-none"
      >
        <OrthographicCamera makeDefault near={0.1} far={100} />

        {/* Soft broad key light from above-left, gentle fill to reveal navy velvet, and cool rim */}
        <ambientLight intensity={0.44} color="#F7F8FD" />
        <directionalLight position={[-4.5, 9.5, 6.5]} intensity={1.25} color="#FFFDF8" />
        <directionalLight position={[5.5, 3.8, 5.5]} intensity={0.78} color="#DCE6FF" />
        <directionalLight position={[-0.8, 6.5, -7.2]} intensity={1.15} color="#EEF3FF" />

        <Environment resolution={256} frames={1} environmentIntensity={1.15}>
          <color attach="background" args={['#111722']} />
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#FFFFFF"
            position={[0, 8, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 4.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.1}
            color="#F5F8FF"
            position={[-8, 2.5, 4]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 11, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.5}
            color="#FFFFFF"
            position={[8, 2.5, 3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 11, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFFFFF"
            position={[0, 3, -8]}
            rotation={[0, 0, 0]}
            scale={[8, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#F2EDE6"
            position={[0, -6, 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[12, 12, 1]}
          />
        </Environment>

        <Suspense fallback={null}>
          <RingAssembly
            scrollProgressRef={scrollProgressRef}
            pointerYawRef={pointerYawRef}
            metricsRef={metricsRef}
            invalidateTriggerRef={invalidateTriggerRef}
            prefersReducedMotion={prefersReducedMotion}
            isActive={isInViewport}
            debugStage={debugStage}
            onFirstFrameReady={onFirstFrameReadySafe(onSceneReady)}
          />
        </Suspense>
      </Canvas>
    </StageErrorBoundary>
  );
}

function onFirstFrameReadySafe(cb: () => void) {
  return cb;
}

useGLTF.preload(MODEL_URL);
