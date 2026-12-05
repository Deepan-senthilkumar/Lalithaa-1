import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { RingTryOnConfig } from '../data/diamondCatalog';
import {
  createProceduralJewelleryGroup,
  getProceduralPreset,
} from './procedural-jewellery';
import {
  FacePoseSmoother,
  PoseSmoother,
  solveFaceJewelleryFromLandmarks,
  solveRingTransformFromLandmarks,
  solveWristBraceletTransformFromLandmarks,
  type HandLandmarkPoint,
} from './ring-tryon-pose';

export type TryOnTrackingStatus = 'initializing' | 'ready-no-hand' | 'tracking' | 'lost';

export interface RingTryOnSessionOptions {
  videoEl: HTMLVideoElement;
  canvasHostEl: HTMLElement;
  config: RingTryOnConfig;
  initialFacingMode: 'user' | 'environment';
  initialMetalFinish?: string;
  abortSignal?: AbortSignal;
  onStatusChange: (status: TryOnTrackingStatus) => void;
  onCameraMeta?: (meta: { isMirrored: boolean; canFlip: boolean }) => void;
  onError: (err: { code: 'permission-denied' | 'unavailable' | 'tracker-failed'; message: string }) => void;
}

export interface RingTryOnSessionHandle {
  flipCamera: () => Promise<void>;
  setMetalFinish: (metalLabel: string) => void;
  setIntendedFinger: (finger: 'ring' | 'middle' | 'index') => void;
  setScaleMultiplier: (multiplier: number) => void;
  dispose: () => void;
}

function isDiamondMaterial(material: THREE.Material | undefined, objectName = ''): boolean {
  const label = `${material?.name ?? ''} ${objectName}`.toLowerCase();
  const phys = material as THREE.MeshPhysicalMaterial | undefined;
  return (
    label.includes('diamond') ||
    label.includes('facet') ||
    label.includes('gem') ||
    label.includes('stone') ||
    (typeof phys?.transmission === 'number' && phys.transmission > 0.2)
  );
}

function isPlatinumMaterial(material: THREE.Material | undefined, objectName = ''): boolean {
  const label = `${material?.name ?? ''} ${objectName}`.toLowerCase();
  return label.includes('silver') || label.includes('platinum') || label.includes('white');
}

export async function startRingTryOnSession(
  opts: RingTryOnSessionOptions
): Promise<RingTryOnSessionHandle> {
  const { videoEl, canvasHostEl, config, onStatusChange, onCameraMeta, onError } = opts;

  let facingMode: 'user' | 'environment' = opts.initialFacingMode;
  let activeConfig: RingTryOnConfig = { ...config };
  let activeMetalFinish = opts.initialMetalFinish ?? '';
  let userScaleMultiplier = 1.0;
  let disposed = false;
  let stream: MediaStream | null = null;
  let handLandmarker: HandLandmarker | null = null;
  let faceLandmarker: FaceLandmarker | null = null;
  let rafId: number | null = null;
  let resizeObserver: ResizeObserver | null = null;

  let renderer: THREE.WebGLRenderer | null = null;
  let environment: THREE.WebGLRenderTarget | null = null;
  const customMaterials: THREE.Material[] = [];
  const createdGeometries: THREE.BufferGeometry[] = [];
  const loadedModelRoots: THREE.Object3D[] = [];

  const poseSmoother = new PoseSmoother();
  const faceSmoother = new FacePoseSmoother();
  let lastDetectAt = 0;
  let lastDetectTs = 0;
  let lastFrameNow = performance.now();
  let lastReportedStatus: TryOnTrackingStatus = 'initializing';
  let hadTargetEver = false;
  let missedFrames = 0;

  const isFaceMode = config.mode === 'earrings' || config.mode === 'necklace';

  const setStatus = (next: TryOnTrackingStatus) => {
    if (disposed || next === lastReportedStatus) return;
    lastReportedStatus = next;
    onStatusChange(next);
  };

  const stopStream = () => {
    if (stream) {
      for (const track of stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors during teardown
        }
      }
      stream = null;
    }
    videoEl.srcObject = null;
  };

  const detectFlipSupport = async (): Promise<boolean> => {
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices?.();
      const videoInputs = devices?.filter((d) => d.kind === 'videoinput') ?? [];
      return videoInputs.length > 1;
    } catch {
      return false;
    }
  };

  const openCameraStream = async (targetFacing: 'user' | 'environment') => {
    if (disposed || opts.abortSignal?.aborted) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw Object.assign(new Error('Camera API not supported on this browser.'), {
        name: 'NotFoundError',
      });
    }

    stopStream();

    const nextStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: targetFacing },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });

    if (disposed || opts.abortSignal?.aborted) {
      for (const t of nextStream.getTracks()) t.stop();
      return;
    }

    stream = nextStream;
    videoEl.srcObject = nextStream;
    await new Promise<void>((resolve) => {
      if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
        resolve();
        return;
      }
      const onLoaded = () => {
        videoEl.removeEventListener('loadeddata', onLoaded);
        resolve();
      };
      videoEl.addEventListener('loadeddata', onLoaded, { once: true });
      window.setTimeout(resolve, 800);
    });
    if (disposed || opts.abortSignal?.aborted) {
      stopStream();
      return;
    }
    await videoEl.play().catch(() => {});

    const canFlip = await detectFlipSupport();
    if (disposed || opts.abortSignal?.aborted) {
      stopStream();
      return;
    }
    onCameraMeta?.({
      isMirrored: targetFacing === 'user',
      canFlip,
    });
  };

  const makeNoopHandle = (disposeFn: () => void): RingTryOnSessionHandle => ({
    flipCamera: async () => {},
    setMetalFinish: () => {},
    setIntendedFinger: () => {},
    setScaleMultiplier: () => {},
    dispose: disposeFn,
  });

  // Transparent WebGL Overlay Scene
  const scene = new THREE.Scene();
  const fovDeg = 38;
  const cameraZ = 2.0;
  const camera = new THREE.PerspectiveCamera(fovDeg, 1, 0.05, 40);
  camera.position.set(0, 0, cameraZ);

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    canvasHostEl.replaceChildren(renderer.domElement);
  } catch (err) {
    console.error('[TryOn] WebGL init error:', err);
    onError({
      code: 'tracker-failed',
      message: 'WebGL is unavailable for rendering the jewellery preview.',
    });
    return makeNoopHandle(() => {});
  }

  // Calibrated Studio Environment & Directional Lights
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environment = pmrem.fromScene(room, 0.03);
    scene.environment = environment.texture;
    room.dispose();
    pmrem.dispose();
  } catch {
    // Fallback gracefully to direct lights
  }

  const keyLight = new THREE.DirectionalLight('#FFF5E2', 1.7);
  keyLight.position.set(-2.5, 4.5, 4);
  const fillLight = new THREE.DirectionalLight('#EEF4FF', 1.0);
  fillLight.position.set(3.5, 1.5, 4);
  const rimLight = new THREE.DirectionalLight('#FFFFFF', 1.75);
  rimLight.position.set(0, 3.5, -3.5);
  scene.add(keyLight, fillLight, rimLight);

  // Depth-only invisible occluders (renderOrder = 1)
  const occluderMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    depthTest: true,
  });
  customMaterials.push(occluderMat);

  // A. Hand / Wrist Tracked Pivot & Core Cylinder Occluder
  const handPivot = new THREE.Group();
  handPivot.visible = false;
  scene.add(handPivot);

  const coreCylinderGeo = new THREE.CylinderGeometry(
    config.mode === 'bracelet' ? 0.85 : 0.72,
    config.mode === 'bracelet' ? 0.94 : 0.76,
    1.0,
    28
  );
  coreCylinderGeo.rotateX(Math.PI / 2);
  createdGeometries.push(coreCylinderGeo);

  const handOccluderMesh = new THREE.Mesh(coreCylinderGeo, occluderMat);
  handOccluderMesh.renderOrder = 1;
  handPivot.add(handOccluderMesh);

  const handJewelOffsetGroup = new THREE.Group();
  handJewelOffsetGroup.position.set(0, -(config.localShankCenterOffsetY ?? 0), 0);
  handPivot.add(handJewelOffsetGroup);

  // B. Face / Ear / Neck Tracked Pivots & Head/Neck Occluders
  const faceHeadOccluderPivot = new THREE.Group();
  faceHeadOccluderPivot.visible = false;
  scene.add(faceHeadOccluderPivot);

  const sphereGeo = new THREE.SphereGeometry(1, 28, 22);
  createdGeometries.push(sphereGeo);
  const headOccluderMesh = new THREE.Mesh(sphereGeo, occluderMat);
  headOccluderMesh.renderOrder = 1;
  faceHeadOccluderPivot.add(headOccluderMesh);

  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const necklacePivot = new THREE.Group();
  leftEarPivot.visible = false;
  rightEarPivot.visible = false;
  necklacePivot.visible = false;
  scene.add(leftEarPivot, rightEarPivot, necklacePivot);

  // Crisp high-scintillation crystal material tuned for real-time webcam overlay (avoids slow double transmission pass over skin)
  const diamondMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E2EDFF'),
    metalness: 0.14,
    roughness: 0.04,
    reflectivity: 1.0,
    ior: 2.417,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    specularIntensity: 2.0,
    specularColor: new THREE.Color('#FFFFFF'),
    iridescence: 0.38,
    iridescenceIOR: 1.45,
    envMapIntensity: 3.2,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const platinumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E0E5EE'),
    metalness: 0.94,
    roughness: 0.13,
    clearcoat: 0.25,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  const brushedPlatinumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D5DBE4'),
    metalness: 0.94,
    roughness: 0.33,
    clearcoat: 0.1,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.45,
    side: THREE.DoubleSide,
  });

  const goldMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DEB059'),
    metalness: 0.93,
    roughness: 0.18,
    clearcoat: 0.22,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.55,
    side: THREE.DoubleSide,
  });
  const activePrimaryMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E0E5EE'),
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 0.24,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  const activeAccentMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DEB059'),
    metalness: 0.93,
    roughness: 0.16,
    clearcoat: 0.22,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
  });

  customMaterials.push(
    diamondMaterial,
    platinumMaterial,
    brushedPlatinumMaterial,
    goldMaterial,
    activePrimaryMetal,
    activeAccentMetal
  );

  const applyMetalFinish = (metalLabel: string) => {
    activeMetalFinish = metalLabel || '';
    const lower = activeMetalFinish.toLowerCase();
    const isExplicit =
      lower.includes('rose') ||
      lower.includes('yellow') ||
      lower.includes('platinum') ||
      lower.includes('white') ||
      lower.includes('two-tone') ||
      lower.includes('gold');
    if (!isExplicit || loadedModelRoots.length === 0) return;

    const primaryHex = lower.includes('rose')
      ? '#DFA18F'
      : lower.includes('two-tone')
        ? '#E0E5EE'
        : lower.includes('yellow') || (lower.includes('gold') && !lower.includes('white'))
          ? '#DEB059'
          : '#E0E5EE';
    const accentHex = lower.includes('two-tone') ? '#DEB059' : primaryHex;

    activePrimaryMetal.color.set(primaryHex);
    activePrimaryMetal.roughness = lower.includes('brushed') ? 0.33 : 0.14;
    activeAccentMetal.color.set(accentHex);
    activeAccentMetal.roughness = lower.includes('brushed') ? 0.26 : 0.15;

    for (const root of loadedModelRoots) {
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const role = obj.userData?.lalithaaRole;
        if (role === 'diamond') return;
        (obj as THREE.Mesh).material =
          role === 'accent' ? activeAccentMetal : activePrimaryMetal;
      });
    }
  };

  const syncCanvasSize = () => {
    if (disposed || !renderer) return;
    const w = Math.max(canvasHostEl.clientWidth, 1);
    const h = Math.max(canvasHostEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resizeObserver = new ResizeObserver(syncCanvasSize);
  resizeObserver.observe(canvasHostEl);
  syncCanvasSize();

  const cleanupAll = () => {
    if (disposed) return;
    disposed = true;
    opts.abortSignal?.removeEventListener('abort', cleanupAll);

    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
    stopStream();

    try {
      handLandmarker?.close();
    } catch {
      // Ignore MediaPipe close warnings
    }
    handLandmarker = null;

    try {
      faceLandmarker?.close();
    } catch {
      // Ignore MediaPipe close warnings
    }
    faceLandmarker = null;

    for (const root of loadedModelRoots) {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
    }
    for (const geo of createdGeometries) geo.dispose();
    for (const mat of customMaterials) mat.dispose();
    environment?.dispose();
    renderer?.dispose();
    if (renderer?.domElement.parentNode === canvasHostEl) {
      canvasHostEl.removeChild(renderer.domElement);
    }
    renderer = null;
  };

  try {
    setStatus('initializing');

    if (opts.abortSignal?.aborted) {
      cleanupAll();
      return makeNoopHandle(cleanupAll);
    }
    opts.abortSignal?.addEventListener('abort', cleanupAll, { once: true });

    const loadJewelModel = async (): Promise<{ object: THREE.Object3D; isProcedural: boolean }> => {
      const preset = getProceduralPreset(config.modelUrl);
      if (preset) {
        const group = createProceduralJewelleryGroup(preset, {
          diamond: diamondMaterial,
          gold: goldMaterial,
          platinum: platinumMaterial,
          brushedPlatinum: brushedPlatinumMaterial,
        });
        return { object: group, isProcedural: true };
      }

      const gltf = await new Promise<{ scene: THREE.Object3D }>((resolve, reject) => {
        new GLTFLoader().load(config.modelUrl, resolve, undefined, reject);
      });
      return { object: gltf.scene, isProcedural: false };
    };

    const initLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      // SIMD CPU XNNPACK runs reliably without WebGL external-video contention on Windows/mobile hardware webcams
      const primaryDelegate: 'CPU' | 'GPU' = 'CPU';
      const secondaryDelegate: 'CPU' | 'GPU' = 'GPU';

      if (isFaceMode) {
        try {
          return {
            face: await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/face_landmarker.task',
                delegate: primaryDelegate,
              },
              runningMode: 'VIDEO',
              numFaces: 1,
              minFaceDetectionConfidence: 0.35,
              minFacePresenceConfidence: 0.35,
              minTrackingConfidence: 0.35,
            }),
            hand: null,
          };
        } catch {
          return {
            face: await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/face_landmarker.task',
                delegate: secondaryDelegate,
              },
              runningMode: 'VIDEO',
              numFaces: 1,
              minFaceDetectionConfidence: 0.35,
              minFacePresenceConfidence: 0.35,
              minTrackingConfidence: 0.35,
            }),
            hand: null,
          };
        }
      }

      try {
        return {
          hand: await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/mediapipe/hand_landmarker.task',
              delegate: primaryDelegate,
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.32,
            minHandPresenceConfidence: 0.32,
            minTrackingConfidence: 0.32,
          }),
          face: null,
        };
      } catch {
        return {
          hand: await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/mediapipe/hand_landmarker.task',
              delegate: secondaryDelegate,
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.32,
            minHandPresenceConfidence: 0.32,
            minTrackingConfidence: 0.32,
          }),
          face: null,
        };
      }
    };

    const [{ object: jewelScene, isProcedural }, trackers] = await Promise.all([
      loadJewelModel(),
      initLandmarker(),
      openCameraStream(facingMode),
    ]);

    if (disposed) {
      try {
        trackers.hand?.close();
        trackers.face?.close();
      } catch {
        // noop
      }
      return makeNoopHandle(cleanupAll);
    }

    handLandmarker = trackers.hand;
    faceLandmarker = trackers.face;

    const styleAndOrderJewel = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        mesh.renderOrder = 2;
        const origMats = ([] as THREE.Material[]).concat(mesh.material);
        const mapped = origMats.map((m) => {
          if (isDiamondMaterial(m, mesh.name)) {
            mesh.userData.lalithaaRole = 'diamond';
            return diamondMaterial;
          }
          const lbl = `${m?.name ?? ''} ${mesh.name ?? ''}`.toLowerCase();
          mesh.userData.lalithaaRole =
            /bezel|prong|gold/.test(lbl) && !/silver|platinum|white/.test(lbl) ? 'accent' : 'primary';
          if (isProcedural) return m;
          return isPlatinumMaterial(m, mesh.name) ? platinumMaterial : goldMaterial;
        });
        if (!isProcedural) {
          mesh.material = Array.isArray(mesh.material) ? mapped : mapped[0];
          for (const m of origMats) m?.dispose?.();
        }
      });
    };

    styleAndOrderJewel(jewelScene);
    loadedModelRoots.push(jewelScene);

    // Prepare modality-specific asset centering & reference dimensions
    let assetSpanScalar = 1.0;

    if (config.mode === 'earrings') {
      jewelScene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(jewelScene);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      assetSpanScalar = Math.max(size.y, 0.25);

      const normalizeEarring = (instance: THREE.Object3D) => {
        instance.position.set(-center.x, -(box.max.y - size.y * 0.1), -center.z);
        return instance;
      };

      const cloneRight = jewelScene.clone(true);
      loadedModelRoots.push(cloneRight);
      leftEarPivot.add(normalizeEarring(jewelScene));
      rightEarPivot.add(normalizeEarring(cloneRight));
    } else if (config.mode === 'necklace') {
      jewelScene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(jewelScene);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      assetSpanScalar = Math.max(size.x, 0.5);

      // Center the collar loop at (0,0,0) so the inner ring aligns naturally around the neck column
      jewelScene.position.set(-center.x, -center.y, -center.z);
      necklacePivot.add(jewelScene);
    } else {
      handJewelOffsetGroup.add(jewelScene);
    }

    if (activeMetalFinish) {
      applyMetalFinish(activeMetalFinish);
    }

    setStatus('ready-no-hand');

    const loop = (now: number) => {
      if (disposed || !renderer) return;
      const dt = (now - lastFrameNow) / 1000;
      lastFrameNow = now;

      if (
        !videoEl.paused &&
        !videoEl.ended &&
        videoEl.readyState >= 2 &&
        videoEl.videoWidth > 0 &&
        videoEl.videoHeight > 0 &&
        now - lastDetectAt >= 32
      ) {
        lastDetectAt = now;
        lastDetectTs = Math.max(lastDetectTs + 1, Math.round(now));

        const viewportMetrics = {
          containerWidth: Math.max(canvasHostEl.clientWidth, 1),
          containerHeight: Math.max(canvasHostEl.clientHeight, 1),
          videoWidth: videoEl.videoWidth,
          videoHeight: videoEl.videoHeight,
          fovDeg,
          cameraZ,
          isMirrored: facingMode === 'user',
        };

        try {
          if (isFaceMode && faceLandmarker) {
            const result = faceLandmarker.detectForVideo(videoEl, lastDetectTs);
            const lms = result.faceLandmarks?.[0] as HandLandmarkPoint[] | undefined;

            if (lms && lms.length >= 460) {
              const solved = solveFaceJewelleryFromLandmarks(
                lms,
                activeConfig.mode as 'earrings' | 'necklace',
                viewportMetrics
              );

              if (solved) {
                missedFrames = 0;
                hadTargetEver = true;
                const smooth = faceSmoother.update(solved, dt);

                if (activeConfig.mode === 'earrings') {
                  const earScale =
                    THREE.MathUtils.clamp(
                      (smooth.faceSpanWorld * activeConfig.scaleCalibration) / assetSpanScalar,
                      0.015,
                      0.55
                    ) * userScaleMultiplier;
                  leftEarPivot.position.copy(smooth.leftEarPosition);
                  leftEarPivot.quaternion.copy(smooth.quaternion);
                  leftEarPivot.scale.setScalar(earScale);
                  leftEarPivot.visible = smooth.leftEarVisible;

                  rightEarPivot.position.copy(smooth.rightEarPosition);
                  rightEarPivot.quaternion.copy(smooth.quaternion);
                  rightEarPivot.scale.setScalar(earScale);
                  rightEarPivot.visible = smooth.rightEarVisible;

                  faceHeadOccluderPivot.position.copy(smooth.headCenter);
                  faceHeadOccluderPivot.quaternion.copy(smooth.quaternion);
                  headOccluderMesh.scale.set(smooth.headRadiusX, smooth.headRadiusY, smooth.headRadiusZ);
                  faceHeadOccluderPivot.visible = true;
                } else {
                  const neckScale =
                    THREE.MathUtils.clamp(
                      (smooth.faceSpanWorld * activeConfig.scaleCalibration) / assetSpanScalar,
                      0.02,
                      0.9
                    ) * userScaleMultiplier;
                  necklacePivot.position.copy(smooth.necklacePosition);
                  necklacePivot.quaternion.copy(smooth.clavicleQuaternion);
                  necklacePivot.scale.setScalar(neckScale);
                  necklacePivot.visible = true;

                  faceHeadOccluderPivot.position.copy(smooth.neckCenter);
                  faceHeadOccluderPivot.quaternion.copy(smooth.clavicleQuaternion);
                  headOccluderMesh.scale.set(
                    smooth.neckRadius,
                    smooth.faceSpanWorld * 0.48,
                    smooth.neckRadius
                  );
                  faceHeadOccluderPivot.visible = true;
                }
                setStatus('tracking');
              } else {
                missedFrames += 1;
              }
            } else {
              missedFrames += 1;
            }

            if (missedFrames >= 3) {
              leftEarPivot.visible = false;
              rightEarPivot.visible = false;
              necklacePivot.visible = false;
              faceHeadOccluderPivot.visible = false;
              faceSmoother.reset();
              setStatus(hadTargetEver ? 'lost' : 'ready-no-hand');
            }
          } else if (handLandmarker) {
            const result = handLandmarker.detectForVideo(videoEl, lastDetectTs);
            const landmarks = result.landmarks?.[0] as HandLandmarkPoint[] | undefined;
            const worldLms = result.worldLandmarks?.[0] as HandLandmarkPoint[] | undefined;

            if (landmarks && landmarks.length >= 21) {
              const solved =
                activeConfig.mode === 'bracelet'
                  ? solveWristBraceletTransformFromLandmarks(
                      landmarks,
                      worldLms,
                      activeConfig,
                      viewportMetrics
                    )
                  : solveRingTransformFromLandmarks(
                      landmarks,
                      worldLms,
                      activeConfig,
                      viewportMetrics
                    );

              if (solved) {
                missedFrames = 0;
                hadTargetEver = true;
                const smoothPose = poseSmoother.update(solved, dt);
                const appliedScale = smoothPose.scale * userScaleMultiplier;
                handPivot.position.copy(smoothPose.position);
                handPivot.quaternion.copy(smoothPose.quaternion);
                handPivot.scale.setScalar(appliedScale);
                handPivot.visible = true;

                const diam = activeConfig.localShankDiameter ?? 2.0;
                handOccluderMesh.scale.set(
                  1.0,
                  activeConfig.mode === 'bracelet' ? 0.86 : 1.0,
                  activeConfig.mode === 'bracelet'
                    ? diam * 1.15
                    : THREE.MathUtils.clamp(smoothPose.fingerLengthRatio * diam * 0.9, 1.4, 4.4)
                );
                setStatus('tracking');
              } else {
                missedFrames += 1;
              }
            } else {
              missedFrames += 1;
            }

            if (missedFrames >= 3) {
              handPivot.visible = false;
              poseSmoother.reset();
              setStatus(hadTargetEver ? 'lost' : 'ready-no-hand');
            }
          }
        } catch (frameErr) {
          // Never allow a transient webcam decode glitch to halt requestAnimationFrame detection loop
          console.warn('[TryOn] Frame detection skipped:', frameErr);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
  } catch (err: unknown) {
    if (disposed) {
      return {
        flipCamera: async () => {},
        setMetalFinish: () => {},
        setIntendedFinger: () => {},
        setScaleMultiplier: () => {},
        dispose: cleanupAll,
      };
    }
    const errObj = err as { name?: string; message?: string };
    const isPermissionError =
      errObj?.name === 'NotAllowedError' ||
      errObj?.name === 'PermissionDeniedError' ||
      /permission|denied/i.test(errObj?.message ?? '');

    cleanupAll();
    onError({
      code: isPermissionError ? 'permission-denied' : 'unavailable',
      message: isPermissionError
        ? 'Camera access was denied. Enable camera permissions or inspect this piece in interactive 3D.'
        : 'No compatible live camera is currently available on this device.',
    });
  }

  return {
    flipCamera: async () => {
      if (disposed) return;
      const nextFacing = facingMode === 'user' ? 'environment' : 'user';
      try {
        poseSmoother.reset();
        faceSmoother.reset();
        handPivot.visible = false;
        leftEarPivot.visible = false;
        rightEarPivot.visible = false;
        necklacePivot.visible = false;
        faceHeadOccluderPivot.visible = false;
        missedFrames = 0;
        hadTargetEver = false;
        lastDetectAt = 0;
        facingMode = nextFacing;
        setStatus('ready-no-hand');
        await openCameraStream(nextFacing);
      } catch {
        facingMode = nextFacing === 'user' ? 'environment' : 'user';
        try {
          await openCameraStream(facingMode);
        } catch {
          onError({
            code: 'unavailable',
            message: 'Unable to switch camera stream on this device.',
          });
        }
      }
    },
    setMetalFinish: (metalLabel: string) => {
      if (!disposed) {
        applyMetalFinish(metalLabel);
      }
    },
    setIntendedFinger: (finger: 'ring' | 'middle' | 'index') => {
      if (!disposed) {
        activeConfig = { ...activeConfig, intendedFinger: finger };
        poseSmoother.reset();
      }
    },
    setScaleMultiplier: (multiplier: number) => {
      if (!disposed) {
        userScaleMultiplier = THREE.MathUtils.clamp(multiplier, 0.72, 1.32);
      }
    },
    dispose: cleanupAll,
  };
}
