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

const MODEL_URL = '/models/silver-pear-halo-ring.glb';
const MEDIA_ASPECT = 939 / 646;

/** Fixed orthographic frustum height ensures identical alignment at desktop & mobile sizes */
const WORLD_HEIGHT = 4.95;

/**
 * Calibrated placement in 939x646 normalized coordinates matching hero-poster.webp:
 * visual center near (72.5% width, 63.5% height), pear tip angled upper-right.
 */
const RING_ANCHOR_X_PCT = 0.722;
const RING_ANCHOR_Y_PCT = 0.635;
const BASE_RING_SCALE = 1.01;
const BASE_PITCH_RAD = 0.02;
const BASE_ROLL_RAD = -0.09;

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
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 80, 10, 128, 80, 114);
  grad.addColorStop(0, 'rgba(72, 46, 24, 0.34)');
  grad.addColorStop(0.45, 'rgba(84, 54, 28, 0.16)');
  grad.addColorStop(1, 'rgba(92, 60, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 160);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isDiamondMaterial(mat: THREE.Material, meshName: string): boolean {
  const label = `${mat.name} ${meshName}`.toLowerCase();
  return (
    label.includes('diamond') ||
    label.includes('facet') ||
    label.includes('pear') ||
    (mat instanceof THREE.MeshPhysicalMaterial && mat.transmission > 0.2)
  );
}

interface RingAssemblyProps {
  scrollYawRef: MutableRefObject<number>;
  pointerYawRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  isActive: boolean;
  onFirstFrameReady: () => void;
}

function RingAssembly({
  scrollYawRef,
  pointerYawRef,
  prefersReducedMotion,
  isActive,
  onFirstFrameReady,
}: RingAssemblyProps) {
  const { scene: gltfScene } = useGLTF(MODEL_URL);
  const { camera, size, scene: r3fScene, invalidate } = useThree();

  const pivotGroupRef = useRef<THREE.Group>(null);
  const renderedScrollYawRef = useRef(0);
  const renderedPointerYawRef = useRef(0);
  const readyFramesRef = useRef(0);
  const signaledReadyRef = useRef(false);

  // Clone loaded GLB subtree cleanly, center via Box3, refine baseline silver & faceted diamond finish
  const { centeredRing, createdMats, shadowTexture, worldPosition } = useMemo(() => {
    const root = gltfScene.clone(true);
    const createdMats: THREE.Material[] = [];

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.geometry) {
        obj.geometry.computeVertexNormals();
      }

      const sourceMaterials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];

      const refined = sourceMaterials.map((orig) => {
        if (!orig) return orig;
        if (isDiamondMaterial(orig, obj.name)) {
          // Crisp environment-reflected crystal preserving faceted normals & 2.417 IOR without dark grey washout
          const diamondMat =
            orig instanceof THREE.MeshPhysicalMaterial
              ? orig.clone()
              : new THREE.MeshPhysicalMaterial();
          diamondMat.color.set('#FFFFFF');
          diamondMat.metalness = 0.0;
          diamondMat.roughness = 0.03;
          diamondMat.ior = 2.417;
          diamondMat.reflectivity = 1.0;
          diamondMat.transmission = 0.62;
          diamondMat.thickness = 0.55;
          diamondMat.attenuationColor.set('#F5F8FF');
          diamondMat.attenuationDistance = 2.4;
          diamondMat.dispersion = 4.2;
          diamondMat.clearcoat = 1.0;
          diamondMat.clearcoatRoughness = 0.02;
          diamondMat.specularIntensity = 1.75;
          diamondMat.specularColor.set('#FFFFFF');
          diamondMat.envMapIntensity = 2.65;
          diamondMat.flatShading = true;
          diamondMat.side = THREE.DoubleSide;
          diamondMat.needsUpdate = true;
          createdMats.push(diamondMat);
          return diamondMat;
        }

        // Preserve neutral silver-white alloy tone against warm champagne silk backdrop
        const metalMat =
          orig instanceof THREE.MeshStandardMaterial
            ? orig.clone()
            : new THREE.MeshStandardMaterial();
        metalMat.color.set('#DCE2EA');
        metalMat.metalness = 0.96;
        metalMat.roughness = 0.13;
        metalMat.envMapIntensity = 1.55;
        metalMat.side = THREE.DoubleSide;
        metalMat.needsUpdate = true;
        createdMats.push(metalMat);
        return metalMat;
      });

      obj.material = Array.isArray(obj.material) ? refined : refined[0];
    });

    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root);
    const center = bounds.getCenter(new THREE.Vector3());
    root.position.sub(center);

    // Map anchor (72.2% X, 63.5% Y) along the orthographic camera right/up vectors so center stays locked
    const camDir = new THREE.Vector3(1.6, 6.4, 6.1).normalize();
    const forward = camDir.clone().negate();
    const camRight = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .normalize();
    const camUp = new THREE.Vector3()
      .crossVectors(camRight, forward)
      .normalize();

    const worldWidth = WORLD_HEIGHT * MEDIA_ASPECT;
    const offsetX = (RING_ANCHOR_X_PCT - 0.5) * worldWidth;
    const offsetY = (0.5 - RING_ANCHOR_Y_PCT) * WORLD_HEIGHT;

    const anchorWorld = new THREE.Vector3()
      .addScaledVector(camRight, offsetX)
      .addScaledVector(camUp, offsetY);

    return {
      centeredRing: root,
      createdMats,
      shadowTexture: createSoftShadowTexture(),
      worldPosition: anchorWorld,
    };
  }, [gltfScene]);

  useEffect(() => {
    return () => {
      shadowTexture?.dispose();
      for (const m of createdMats) {
        m?.dispose();
      }
    };
  }, [shadowTexture, createdMats]);

  // Lock orthographic zoom to canvas pixel height while keeping camera perpendicular to (0,0,0)
  // so <group position={worldPosition}> lands exactly at (72.2%, 63.5%) of the 939x646 frame
  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const safeH = Math.max(size.height, 1);
    camera.zoom = safeH / WORLD_HEIGHT;

    const camDir = new THREE.Vector3(1.6, 6.4, 6.1).normalize().multiplyScalar(10);
    camera.position.copy(camDir);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useFrame((_, delta) => {
    if (!isActive) return;

    const targetScroll = prefersReducedMotion ? 0 : scrollYawRef.current;
    const targetPointer = pointerYawRef.current;

    if (prefersReducedMotion) {
      renderedScrollYawRef.current = 0;
      renderedPointerYawRef.current = targetPointer;
    } else {
      renderedScrollYawRef.current = THREE.MathUtils.damp(
        renderedScrollYawRef.current,
        targetScroll,
        8.5,
        delta
      );
      renderedPointerYawRef.current = THREE.MathUtils.damp(
        renderedPointerYawRef.current,
        targetPointer,
        10,
        delta
      );
    }

    if (pivotGroupRef.current) {
      pivotGroupRef.current.rotation.set(
        BASE_PITCH_RAD,
        renderedScrollYawRef.current + renderedPointerYawRef.current,
        BASE_ROLL_RAD
      );
    }

    // Confirm Environment PMREM has baked and 2 frames rendered before fading out poster
    if (!signaledReadyRef.current && r3fScene.environment) {
      readyFramesRef.current += 1;
      if (readyFramesRef.current >= 2) {
        signaledReadyRef.current = true;
        onFirstFrameReady();
      }
    }
  });

  // Ensure initial pose requests a render on pointer/scroll updates
  useEffect(() => {
    if (isActive) invalidate();
  }, [isActive, invalidate]);

  return (
    <group position={worldPosition}>
      {/* Rotating Silver Pear Halo Ring Assembly */}
      <group ref={pivotGroupRef} scale={BASE_RING_SCALE}>
        <primitive object={centeredRing} />
      </group>

      {/* Soft separate oval ring contact shadow seated under the lower shank curve */}
      {shadowTexture && (
        <mesh
          position={[-0.14, -1.04, 0.28]}
          rotation={[-Math.PI / 2, 0, -0.22]}
          scale={[2.65, 1.55, 1]}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            depthWrite={false}
            opacity={0.78}
          />
        </mesh>
      )}
    </group>
  );
}

interface HeroRing3DStageProps {
  scrollYawRef: MutableRefObject<number>;
  pointerYawRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  isInViewport: boolean;
  isMobileViewport: boolean;
  onSceneReady: () => void;
  onSceneError: () => void;
}

export default function HeroRing3DStage({
  scrollYawRef,
  pointerYawRef,
  prefersReducedMotion,
  isInViewport,
  isMobileViewport,
  onSceneReady,
  onSceneError,
}: HeroRing3DStageProps) {
  const maxDpr = isMobileViewport ? 1.5 : 2;

  return (
    <StageErrorBoundary onError={onSceneError}>
      <Canvas
        orthographic
        dpr={[1, maxDpr]}
        frameloop={isInViewport ? 'always' : 'never'}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              console.warn('[Hero 3D] WebGL context lost; preserving poster fallback');
              onSceneError();
            },
            false
          );
        }}
        className="w-full h-full pointer-events-none"
      >
        <OrthographicCamera makeDefault near={0.1} far={100} />

        {/* Neutral Studio Key/Fill/Rim lighting so silver metal remains pure silver */}
        <ambientLight intensity={0.42} color="#FFFFFF" />
        <directionalLight position={[4, 9, 6]} intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[-6, 4, 5]} intensity={0.85} color="#F2F6FF" />
        <directionalLight position={[1, 6, -7]} intensity={1.35} color="#FFFFFF" />

        {/* Self-contained neutral HDR softboxes & dark contrast cards — zero external HDR download */}
        <Environment resolution={256} frames={1} environmentIntensity={1.1}>
          <color attach="background" args={['#141923']} />
          {/* Overhead rectangular key softbox */}
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#FFFFFF"
            position={[0, 8, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 4.5, 1]}
          />
          {/* Left vertical fill strip */}
          <Lightformer
            form="rect"
            intensity={3.1}
            color="#F5F8FF"
            position={[-8, 2.5, 4]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 11, 1]}
          />
          {/* Right vertical rim strip */}
          <Lightformer
            form="rect"
            intensity={3.4}
            color="#FFFFFF"
            position={[8, 2.5, 3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 11, 1]}
          />
          {/* Rear sparkle bounce for faceted pavé brilliance */}
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFFFFF"
            position={[0, 3, -8]}
            rotation={[0, 0, 0]}
            scale={[8, 5, 1]}
          />
          {/* Subtle lower ivory ground card matching neutral cream bounce without yellow cast */}
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#F2EDE6"
            position={[0, -6, 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[12, 12, 1]}
          />
        </Environment>

        <Suspense fallback={null}>
          <RingAssembly
            scrollYawRef={scrollYawRef}
            pointerYawRef={pointerYawRef}
            prefersReducedMotion={prefersReducedMotion}
            isActive={isInViewport}
            onFirstFrameReady={onSceneReady}
          />
        </Suspense>
      </Canvas>
    </StageErrorBoundary>
  );
}
