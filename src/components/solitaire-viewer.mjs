import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function smoothEase(t) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

// Crown (0.0) -> Setting (0.5) -> Band (1.0) continuously across 0..1
const POSE_CROWN = { theta: -0.52, phi: 0.56, roll: -0.16, distScale: 1.06 };
const POSE_SETTING = { theta: 0.28, phi: 0.08, roll: 0.0, distScale: 1.04 };
const POSE_BAND = { theta: 0.86, phi: 0.34, roll: 0.12, distScale: 1.12 };

function evaluatePose(progress) {
  const p = Math.min(1, Math.max(0, progress));
  let from;
  let to;
  let t;

  if (p <= 0.5) {
    from = POSE_CROWN;
    to = POSE_SETTING;
    t = smoothEase(p / 0.5);
  } else {
    from = POSE_SETTING;
    to = POSE_BAND;
    t = smoothEase((p - 0.5) / 0.5);
  }

  return {
    theta: THREE.MathUtils.lerp(from.theta, to.theta, t),
    phi: THREE.MathUtils.lerp(from.phi, to.phi, t),
    roll: THREE.MathUtils.lerp(from.roll, to.roll, t),
    distScale: THREE.MathUtils.lerp(from.distScale, to.distScale, t),
  };
}

function isDiamondMesh(material, name = '') {
  const label = `${material?.name ?? ''} ${name}`.toLowerCase();
  return (
    label.includes('diamond') ||
    label.includes('brilliant') ||
    label.includes('facet') ||
    label.includes('pavé') ||
    label.includes('pave') ||
    (typeof material?.transmission === 'number' && material.transmission > 0.2)
  );
}

function createSoftShadowTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 64, 8, 128, 64, 118);
  grad.addColorStop(0, 'rgba(34, 24, 14, 0.34)');
  grad.addColorStop(0.5, 'rgba(34, 24, 14, 0.14)');
  grad.addColorStop(1, 'rgba(34, 24, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Neutral studio reflections calibrated for a light pearl-ivory canvas:
 * darker charcoal studio bands contrast the platinum & diamond facets sharply.
 */
function createNeutralPearlStudioEnv(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#1B202C');

  const baseRoom = new RoomEnvironment();
  studio.add(baseRoom);

  const geoms = [];
  const mats = [];

  const addPanel = (w, h, pos, rgb) => {
    const geom = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(rgb[0], rgb[1], rgb[2]),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
    geoms.push(geom);
    mats.push(mat);
  };

  // Contrast charcoal side baffles + crisp neutral white softbox strips for diamond facets
  addPanel(14, 10, [-10, 0, 0], [0.16, 0.18, 0.24]);
  addPanel(14, 10, [10, 0, 0], [0.18, 0.2, 0.26]);
  addPanel(9, 3.6, [0, 8.5, 2], [5.4, 5.5, 5.8]);
  addPanel(2.8, 8.5, [-6.5, 2.5, 4.5], [4.2, 4.3, 4.6]);
  addPanel(2.8, 8.5, [6.5, 2.5, 4.5], [4.0, 4.2, 4.5]);
  addPanel(5.5, 5.5, [0, 3, -8], [4.6, 4.7, 5.0]);
  addPanel(8, 2.4, [0, -6.5, 3], [2.4, 2.3, 2.1]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(studio, 0.032);

  for (const g of geoms) g.dispose();
  for (const m of mats) m.dispose();
  baseRoom.dispose();
  pmrem.dispose();

  return envRT;
}

export function mountSolitaireViewer(
  container,
  url,
  initialProgress,
  onReady,
  onError
) {
  let renderer;
  let environment;
  let shadowTexture;
  let observer;
  let ringGroup;
  let plinthGroup;
  let disposed = false;
  let currentProgress = initialProgress ?? 0;
  let baseFitDist = 5.6;

  const customMaterials = [];
  const createdGeometries = [];

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.error('[Solitaire 3D] WebGL initialization failed:', err);
    onError?.();
    return Object.assign(() => {}, { setProgress: () => {}, renderIfVisible: () => {} });
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const scene = new THREE.Scene();

  const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.15);
  keyLight.position.set(-3, 5.5, 4.5);
  const fillLight = new THREE.DirectionalLight('#EEF2F8', 0.65);
  fillLight.position.set(4, 2, 4);
  const rimLight = new THREE.DirectionalLight('#FFFFFF', 1.35);
  rimLight.position.set(0.5, 4, -4.5);
  const ambient = new THREE.AmbientLight('#F4EFE6', 0.38);
  scene.add(ambient, keyLight, fillLight, rimLight);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

  try {
    environment = createNeutralPearlStudioEnv(renderer);
    scene.environment = environment.texture;
  } catch (err) {
    console.error('[Solitaire 3D] Studio environment setup failed:', err);
    renderer.dispose();
    onError?.();
    return Object.assign(() => {}, { setProgress: () => {}, renderIfVisible: () => {} });
  }

  const handleContextLost = (e) => {
    e.preventDefault();
    console.error('[Solitaire 3D] WebGL context lost');
    if (!disposed) onError?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  container.replaceChildren();
  container.append(renderer.domElement);

  const applyCameraAndRender = () => {
    if (disposed || !ringGroup) return;
    const pose = evaluatePose(currentProgress);
    const r = baseFitDist * pose.distScale;

    const lookY = -0.1;
    const cosPhi = Math.cos(pose.phi);
    camera.position.set(
      r * cosPhi * Math.sin(pose.theta),
      lookY + r * Math.sin(pose.phi),
      r * cosPhi * Math.cos(pose.theta)
    );
    camera.lookAt(0, lookY, 0);
    ringGroup.rotation.z = pose.roll;

    renderer.render(scene, camera);
  };

  const syncSizeAndFit = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    if (ringGroup?.userData?.boundingRadius) {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const halfAngle = Math.max(Math.min(vFov, hFov) / 2, 0.05);
      baseFitDist = ringGroup.userData.boundingRadius / Math.sin(halfAngle);
    }

    applyCameraAndRender();
  };

  observer = new ResizeObserver(syncSizeAndFit);
  observer.observe(container);

  // Neutral metallic platinum & high-contrast faceted diamond shaders for light pearl-ivory backdrop
  const whiteMetalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#CFD6DF'),
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 0.25,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.55,
    side: THREE.DoubleSide,
  });

  const facetDiamondMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DCE4F0'),
    metalness: 0.42,
    roughness: 0.028,
    ior: 2.417,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    specularIntensity: 1.9,
    specularColor: new THREE.Color('#FFFFFF'),
    iridescence: 0.2,
    iridescenceIOR: 1.45,
    envMapIntensity: 2.35,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  // Low champagne travertine pedestal anchored strictly beneath the ring band (zero overlap)
  const stoneTopMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E6D7C1'),
    metalness: 0.04,
    roughness: 0.78,
    envMapIntensity: 0.55,
  });
  const stoneEdgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CEBA9E'),
    metalness: 0.06,
    roughness: 0.72,
    envMapIntensity: 0.5,
  });

  customMaterials.push(whiteMetalMat, facetDiamondMat, stoneTopMat, stoneEdgeMat);

  new GLTFLoader().load(
    url,
    ({ scene: loaded }) => {
      if (disposed) {
        loaded.traverse((o) => {
          if (o.isMesh) {
            o.geometry?.dispose();
            for (const m of [].concat(o.material)) m?.dispose?.();
          }
        });
        return;
      }

      loaded.traverse((obj) => {
        if (!obj.isMesh) return;
        const origMats = [].concat(obj.material);
        const mapped = origMats.map((m) =>
          isDiamondMesh(m, obj.name) ? facetDiamondMat : whiteMetalMat
        );
        obj.material = Array.isArray(obj.material) ? mapped : mapped[0];
        for (const orig of origMats) orig?.dispose?.();
      });

      loaded.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(loaded);
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      loaded.position.sub(sphere.center);
      loaded.updateMatrixWorld(true);

      ringGroup = new THREE.Group();
      ringGroup.add(loaded);

      // Compute pedestal height strictly below lowest possible rotated band point (no horizontal cut)
      const bandBottomY = -1.38;
      plinthGroup = new THREE.Group();

      const plinthBodyGeom = new THREE.CylinderGeometry(1.42, 1.5, 0.12, 64);
      const plinthRimGeom = new THREE.CylinderGeometry(1.4, 1.42, 0.014, 64);
      createdGeometries.push(plinthBodyGeom, plinthRimGeom);

      const plinthBody = new THREE.Mesh(plinthBodyGeom, stoneEdgeMat);
      plinthBody.position.y = bandBottomY - 0.068;

      const plinthRim = new THREE.Mesh(plinthRimGeom, stoneTopMat);
      plinthRim.position.y = bandBottomY;

      plinthGroup.add(plinthBody, plinthRim);

      shadowTexture = createSoftShadowTexture();
      if (shadowTexture) {
        const contactShadowGeom = new THREE.PlaneGeometry(2.45, 1.15);
        const outerShadowGeom = new THREE.PlaneGeometry(4.0, 4.0);
        const contactMat = new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });
        const outerMat = new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
        });
        createdGeometries.push(contactShadowGeom, outerShadowGeom);
        customMaterials.push(contactMat, outerMat);

        const contactMesh = new THREE.Mesh(contactShadowGeom, contactMat);
        contactMesh.position.y = bandBottomY + 0.01;
        contactMesh.rotation.x = -Math.PI / 2;

        const floorShadow = new THREE.Mesh(outerShadowGeom, outerMat);
        floorShadow.position.y = bandBottomY - 0.136;
        floorShadow.rotation.x = -Math.PI / 2;

        plinthGroup.add(contactMesh, floorShadow);
      }

      scene.add(ringGroup, plinthGroup);

      // Fit tightly to the solitaire ring (plus low plinth clearance) so the ring commands the right stage
      const ringBox = new THREE.Box3().setFromObject(ringGroup);
      const ringSphere = ringBox.getBoundingSphere(new THREE.Sphere());
      ringGroup.userData.boundingRadius = Math.max(ringSphere.radius * 1.06, 1.85);

      syncSizeAndFit();

      requestAnimationFrame(() => {
        if (!disposed) onReady?.();
      });
    },
    undefined,
    (err) => {
      console.error('[Solitaire 3D] Failed to load GLB:', url, err);
      if (!disposed) onError?.();
    }
  );

  const cleanup = () => {
    disposed = true;
    observer?.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
    if (ringGroup) {
      ringGroup.traverse((o) => {
        if (o.isMesh) o.geometry?.dispose();
      });
    }
    for (const g of createdGeometries) g?.dispose?.();
    for (const m of customMaterials) m?.dispose?.();
    shadowTexture?.dispose();
    environment?.dispose();
    renderer?.dispose();
    renderer?.domElement.remove();
  };

  cleanup.setProgress = (p) => {
    if (Math.abs(p - currentProgress) < 0.0002 && ringGroup) return;
    currentProgress = p;
    applyCameraAndRender();
  };

  cleanup.renderIfVisible = () => {
    applyCameraAndRender();
  };

  return cleanup;
}
