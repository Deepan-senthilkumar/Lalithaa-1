import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { RingTryOnConfig } from '../data/diamondCatalog';
import {
  PoseSmoother,
  solveRingTransformFromLandmarks,
  type HandLandmarkPoint,
} from './ring-tryon-pose';

export type TryOnTrackingStatus = 'initializing' | 'ready-no-hand' | 'tracking' | 'lost';

export interface RingTryOnSessionOptions {
  videoEl: HTMLVideoElement;
  canvasHostEl: HTMLElement;
  config: RingTryOnConfig;
  initialFacingMode: 'user' | 'environment';
  onStatusChange: (status: TryOnTrackingStatus) => void;
  onCameraMeta?: (meta: { isMirrored: boolean; canFlip: boolean }) => void;
  onError: (err: { code: 'permission-denied' | 'unavailable' | 'tracker-failed'; message: string }) => void;
}

export interface RingTryOnSessionHandle {
  flipCamera: () => Promise<void>;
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
  let disposed = false;
  let stream: MediaStream | null = null;
  let handLandmarker: HandLandmarker | null = null;
  let rafId: number | null = null;
  let resizeObserver: ResizeObserver | null = null;

  let renderer: THREE.WebGLRenderer | null = null;
  let environment: THREE.WebGLRenderTarget | null = null;
  const customMaterials: THREE.Material[] = [];
  const createdGeometries: THREE.BufferGeometry[] = [];
  let ringModelRoot: THREE.Object3D | null = null;

  const smoother = new PoseSmoother();
  let lastVideoTime = -1;
  let lastFrameNow = performance.now();
  let lastReportedStatus: TryOnTrackingStatus = 'initializing';
  let hadHandEver = false;
  let missedFrames = 0;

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

    if (disposed) {
      for (const t of nextStream.getTracks()) t.stop();
      return;
    }

    stream = nextStream;
    videoEl.srcObject = nextStream;
    await videoEl.play();

    const canFlip = await detectFlipSupport();
    onCameraMeta?.({
      isMirrored: targetFacing === 'user',
      canFlip,
    });
  };

  // Build transparent WebGL scene with depth-masking finger occluder + ring assembly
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
    console.error('[RingTryOn] WebGL init error:', err);
    onError({
      code: 'tracker-failed',
      message: 'WebGL is unavailable for rendering the ring preview.',
    });
    return { flipCamera: async () => {}, dispose: stopStream };
  }

  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const keyLight = new THREE.DirectionalLight('#FFF6E8', 1.8);
  keyLight.position.set(-2.5, 4.5, 4);
  const fillLight = new THREE.DirectionalLight('#EEF4FF', 1.1);
  fillLight.position.set(3.5, 1.5, 4);
  const rimLight = new THREE.DirectionalLight('#FFFFFF', 1.9);
  rimLight.position.set(0.5, 4.0, -3.5);
  scene.add(keyLight, fillLight, rimLight);

  // Master node aligned at the base of the ring finger
  const trackedPivot = new THREE.Group();
  trackedPivot.visible = false;
  scene.add(trackedPivot);

  // Inner depth-only cylinder simulating the finger core along Z-axis so back of band occludes behind finger
  const occluderGeo = new THREE.CylinderGeometry(
    config.localShankDiameter * 0.42,
    config.localShankDiameter * 0.45,
    config.localShankDiameter * 2.8,
    24
  );
  occluderGeo.rotateX(Math.PI * 0.5);
  const occluderMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    depthTest: true,
  });
  const fingerOccluder = new THREE.Mesh(occluderGeo, occluderMat);
  fingerOccluder.renderOrder = 1;
  createdGeometries.push(occluderGeo);
  customMaterials.push(occluderMat);
  trackedPivot.add(fingerOccluder);

  // Offset inner container centering shank ring loop around (0, 0, 0)
  const ringOffsetGroup = new THREE.Group();
  ringOffsetGroup.position.set(0, -config.localShankCenterOffsetY, 0);
  trackedPivot.add(ringOffsetGroup);

  const diamondMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EDF4FF'),
    attenuationColor: new THREE.Color('#DDEEFF'),
    attenuationDistance: 1.9,
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.88,
    ior: 2.417,
    thickness: 0.8,
    dispersion: 4.8,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    specularIntensity: 1.85,
    specularColor: new THREE.Color('#FFFFFF'),
    envMapIntensity: 2.7,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const platinumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E3E8F0'),
    metalness: 0.94,
    roughness: 0.12,
    clearcoat: 0.25,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.65,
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
  customMaterials.push(diamondMaterial, platinumMaterial, goldMaterial);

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

    if (ringModelRoot) {
      ringModelRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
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

    const loadModel = new Promise<THREE.Object3D>((resolve, reject) => {
      new GLTFLoader().load(
        config.modelUrl,
        ({ scene: gltfScene }) => resolve(gltfScene),
        undefined,
        reject
      );
    });

    const initLandmarker = async (): Promise<HandLandmarker> => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        return await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.45,
        });
      } catch {
        return await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.45,
        });
      }
    };

    // Open camera explicitly when user invokes Try-On alongside loading GLB + MediaPipe
    const [gltfScene, landmarker] = await Promise.all([
      loadModel,
      initLandmarker(),
      openCameraStream(facingMode),
    ]);

    if (disposed) {
      try {
        landmarker.close();
      } catch {
        // noop
      }
      return { flipCamera: async () => {}, dispose: cleanupAll };
    }

    handLandmarker = landmarker;

    ringModelRoot = gltfScene;
    ringModelRoot.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.renderOrder = 2;
      const origMats = ([] as THREE.Material[]).concat(mesh.material);
      const mapped = origMats.map((m) =>
        isDiamondMaterial(m, mesh.name)
          ? diamondMaterial
          : isPlatinumMaterial(m, mesh.name)
            ? platinumMaterial
            : goldMaterial
      );
      mesh.material = Array.isArray(mesh.material) ? mapped : mapped[0];
      for (const m of origMats) m?.dispose?.();
    });
    ringOffsetGroup.add(ringModelRoot);

    setStatus('ready-no-hand');

    const loop = (now: number) => {
      if (disposed || !renderer) return;
      const dt = (now - lastFrameNow) / 1000;
      lastFrameNow = now;

      if (handLandmarker && videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
        if (videoEl.currentTime !== lastVideoTime) {
          lastVideoTime = videoEl.currentTime;
          const result = handLandmarker.detectForVideo(videoEl, now);
          const landmarks = result.landmarks?.[0] as HandLandmarkPoint[] | undefined;
          const worldLms = result.worldLandmarks?.[0] as HandLandmarkPoint[] | undefined;

          if (landmarks && landmarks.length >= 21) {
            const solved = solveRingTransformFromLandmarks(landmarks, worldLms, config, {
              containerWidth: Math.max(canvasHostEl.clientWidth, 1),
              containerHeight: Math.max(canvasHostEl.clientHeight, 1),
              videoWidth: videoEl.videoWidth,
              videoHeight: videoEl.videoHeight,
              fovDeg,
              cameraZ,
              isMirrored: facingMode === 'user',
            });

            if (solved) {
              missedFrames = 0;
              hadHandEver = true;
              const smoothPose = smoother.update(solved, dt);
              trackedPivot.position.copy(smoothPose.position);
              trackedPivot.quaternion.copy(smoothPose.quaternion);
              trackedPivot.scale.setScalar(smoothPose.scale);
              trackedPivot.visible = true;
              setStatus('tracking');
            }
          } else {
            missedFrames += 1;
            if (missedFrames >= 3) {
              trackedPivot.visible = false;
              smoother.reset();
              setStatus(hadHandEver ? 'lost' : 'ready-no-hand');
            }
          }
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
  } catch (err: unknown) {
    if (disposed) {
      return { flipCamera: async () => {}, dispose: cleanupAll };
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
        ? 'Camera access was denied. Enable camera permissions or inspect the ring in interactive 3D.'
        : 'No compatible live camera is currently available on this device.',
    });
  }

  return {
    flipCamera: async () => {
      if (disposed) return;
      const nextFacing = facingMode === 'user' ? 'environment' : 'user';
      try {
        smoother.reset();
        trackedPivot.visible = false;
        facingMode = nextFacing;
        await openCameraStream(nextFacing);
      } catch {
        // Revert to prior facing mode if flip is unsupported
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
    dispose: cleanupAll,
  };
}
