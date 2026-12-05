import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createProceduralJewelleryGroup,
  getProceduralPreset,
} from './procedural-jewellery';

function disposeModel(model, sharedMaterials = []) {
  const sharedSet = new Set(sharedMaterials);
  model.traverse((object) => {
    if (!object.isMesh) return;
    object.geometry?.dispose();
    for (const material of [].concat(object.material)) {
      if (material && !sharedSet.has(material)) {
        material.dispose?.();
      }
    }
  });
  for (const mat of sharedMaterials) {
    mat?.dispose?.();
  }
}

function isPlatinumMaterial(material, objectName = '') {
  const label = `${material?.name ?? ''} ${objectName}`.toLowerCase();
  return label.includes('silver') || label.includes('platinum') || label.includes('white');
}

function isDiamondMaterial(material, objectName = '') {
  const label = `${material?.name ?? ''} ${objectName}`.toLowerCase();
  return (
    label.includes('diamond') ||
    label.includes('facet') ||
    label.includes('gem') ||
    label.includes('stone') ||
    (typeof material?.transmission === 'number' && material.transmission > 0.2)
  );
}

/**
 * Builds an HDR studio PMREM environment combining soft warm gold-friendly bounce
 * with high-contrast bright light panels so faceted diamonds sparkle sharply.
 */
function createJewelleryStudioEnvironment(renderer) {
  const studio = new THREE.Scene();
  const baseRoom = new RoomEnvironment();
  studio.add(baseRoom);

  const createdGeometries = [];
  const createdMaterials = [];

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
    createdGeometries.push(geom);
    createdMaterials.push(mat);
  };

  // High-contrast studio light strips & key softboxes aimed at the jewel for crisp facet scintillation
  addPanel(10, 3.8, [0, 8, 2], [5.5, 5.5, 5.8]);
  addPanel(3.2, 9, [-7, 2.5, 4], [4.5, 4.3, 4.0]);
  addPanel(3.2, 9, [7, 2.0, 4], [4.2, 4.4, 4.8]);
  addPanel(8, 2.2, [0, -6.5, 3.5], [2.4, 2.2, 1.9]);
  addPanel(5.5, 5.5, [0, 2.5, -8], [5.0, 5.2, 5.6]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(studio, 0.025);

  for (const g of createdGeometries) g.dispose();
  for (const m of createdMaterials) m.dispose();
  baseRoom.dispose();
  pmrem.dispose();

  return envRT;
}

function resolveMetalFinishPalette(metalLabel = '') {
  const lower = metalLabel.toLowerCase();
  if (lower.includes('rose')) {
    return { primaryHex: '#DFA18F', accentHex: '#DFA18F', brushed: lower.includes('brushed'), explicit: true };
  }
  if (lower.includes('two-tone')) {
    return { primaryHex: '#E0E5EE', accentHex: '#DEB059', brushed: lower.includes('brushed'), explicit: true };
  }
  if (lower.includes('yellow') || (lower.includes('gold') && !lower.includes('white'))) {
    return { primaryHex: '#DEB059', accentHex: '#DEB059', brushed: lower.includes('brushed'), explicit: true };
  }
  if (lower.includes('platinum') || lower.includes('white')) {
    return { primaryHex: '#E0E5EE', accentHex: '#E0E5EE', brushed: lower.includes('brushed'), explicit: true };
  }
  return { primaryHex: null, accentHex: null, brushed: false, explicit: false };
}

export function mountJewelleryViewer(container, url, onReady, onError, initialMetalFinish = '') {
  let renderer;
  let environment;
  let controls;
  let observer;
  let model;
  let disposed = false;

  const customMaterials = [];

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) {
    console.error('[3D Viewer] WebGL initialization failed:', err);
    onError?.();
    return Object.assign(() => {}, { resetView: () => {} });
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1E242E');

  // Calibrated directional lights so diamond crystals never clip to flat white
  const keyLight = new THREE.DirectionalLight('#FFF3DC', 1.65);
  keyLight.position.set(-3, 5, 4);
  const fillLight = new THREE.DirectionalLight('#EEF4FF', 0.95);
  fillLight.position.set(4, 1.5, 4.5);
  const rimLight = new THREE.DirectionalLight('#FFFFFF', 1.85);
  rimLight.position.set(1, 4.5, -3.5);
  const underBounce = new THREE.DirectionalLight('#FFF5E4', 0.55);
  underBounce.position.set(0, -3.5, 3);
  scene.add(keyLight, fillLight, rimLight, underBounce);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
  camera.position.set(0, 0, 5);

  try {
    environment = createJewelleryStudioEnvironment(renderer);
    scene.environment = environment.texture;
  } catch (err) {
    console.error('[3D Viewer] Studio environment generation failed:', err);
    renderer.dispose();
    onError?.();
    return Object.assign(() => {}, { resetView: () => {} });
  }

  const handleContextLost = (event) => {
    event.preventDefault();
    console.error('[3D Viewer] WebGL context lost');
    if (!disposed) onError?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  container.replaceChildren();
  container.append(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_ROTATE,
  };

  const render = () => {
    if (!disposed) renderer.render(scene, camera);
  };

  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  };

  observer = new ResizeObserver(resize);
  observer.observe(container);
  controls.addEventListener('change', render);
  resize();

  // Translucent faceted diamond crystal: zero milky white diffuse, high IOR refraction + dispersion
  const diamondMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E8F1FF'),
    attenuationColor: new THREE.Color('#DCEBFF'),
    attenuationDistance: 1.9,
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.91,
    ior: 2.417,
    thickness: 0.85,
    dispersion: 5.2,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    specularIntensity: 1.85,
    specularColor: new THREE.Color('#FFFFFF'),
    iridescence: 0.25,
    iridescenceIOR: 1.45,
    envMapIntensity: 2.8,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  // Warm 18K/22K champagne-yellow gold for settings, chains, prongs & open galleries
  const goldMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DEB059'),
    metalness: 0.93,
    roughness: 0.18,
    clearcoat: 0.22,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.55,
    side: THREE.DoubleSide,
  });

  // Cool 950 platinum / white-gold finish for silver & platinum mounts
  const platinumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E0E5EE'),
    metalness: 0.94,
    roughness: 0.13,
    clearcoat: 0.25,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  // Satin-brushed 950 platinum for architectural bands
  const brushedPlatinumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D5DBE4'),
    metalness: 0.94,
    roughness: 0.33,
    clearcoat: 0.1,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.45,
    side: THREE.DoubleSide,
  });

  // Active custom finish materials updated live when visitor toggles metal swatch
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
    goldMaterial,
    platinumMaterial,
    brushedPlatinumMaterial,
    activePrimaryMetal,
    activeAccentMetal
  );

  let currentMetalFinish = initialMetalFinish;

  const applyMetalFinishToModel = (finishLabel) => {
    currentMetalFinish = finishLabel || '';
    if (!model) return;
    const palette = resolveMetalFinishPalette(currentMetalFinish);
    if (!palette.explicit) return;

    activePrimaryMetal.color.set(palette.primaryHex);
    activePrimaryMetal.roughness = palette.brushed ? 0.33 : 0.14;
    activeAccentMetal.color.set(palette.accentHex);
    activeAccentMetal.roughness = palette.brushed ? 0.26 : 0.15;

    model.traverse((object) => {
      if (!object.isMesh) return;
      const role = object.userData?.lalithaaRole;
      if (role === 'diamond') return;
      object.material = role === 'accent' ? activeAccentMetal : activePrimaryMetal;
    });
    render();
  };

  const presentModel = (jewel, isProcedural = false) => {
    if (disposed) {
      disposeModel(jewel, customMaterials);
      return;
    }

    model = jewel;
    model.traverse((object) => {
      if (!object.isMesh) return;
      const origMats = [].concat(object.material);
      const mapped = origMats.map((m) => {
        if (isDiamondMaterial(m, object.name)) {
          object.userData.lalithaaRole = 'diamond';
          return diamondMaterial;
        }
        const lbl = `${m?.name ?? ''} ${object.name ?? ''}`.toLowerCase();
        const isAccent = /bezel|prong|gold/.test(lbl) && !/silver|platinum|white/.test(lbl);
        object.userData.lalithaaRole = isAccent ? 'accent' : 'primary';
        if (isProcedural) return m;
        return isPlatinumMaterial(m, object.name) ? platinumMaterial : goldMaterial;
      });
      if (!isProcedural) {
        object.material = Array.isArray(object.material) ? mapped : mapped[0];
        for (const orig of origMats) {
          orig?.dispose?.();
        }
      }
    });

    if (currentMetalFinish) {
      applyMetalFinishToModel(currentMetalFinish);
    }

    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 0.001);

    model.position.sub(sphere.center);
    model.updateMatrixWorld(true);
    scene.add(model);

    resize();
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
    const halfAngle = Math.max(Math.min(verticalFov, horizontalFov) / 2, 0.05);
    const viewDistance = (radius / Math.sin(halfAngle)) * 1.15;

    camera.position.set(viewDistance * 0.12, viewDistance * 0.08, viewDistance);
    controls.target.set(0, 0, 0);
    controls.minDistance = viewDistance * 0.55;
    controls.maxDistance = viewDistance * 2.5;
    controls.update();
    controls.saveState();
    render();

    requestAnimationFrame(() => {
      if (!disposed) onReady?.();
    });
  };

  const proceduralPreset = getProceduralPreset(url);
  if (proceduralPreset) {
    const group = createProceduralJewelleryGroup(proceduralPreset, {
      diamond: diamondMaterial,
      gold: goldMaterial,
      platinum: platinumMaterial,
      brushedPlatinum: brushedPlatinumMaterial,
    });
    presentModel(group, true);
  } else {
    new GLTFLoader().load(
      url,
      ({ scene: jewel }) => presentModel(jewel, false),
      undefined,
      (err) => {
        console.error('[3D Viewer] Failed to load GLB model:', url, err);
        if (!disposed) onError?.();
      }
    );
  }

  const cleanup = () => {
    disposed = true;
    observer?.disconnect();
    controls?.removeEventListener('change', render);
    controls?.dispose();
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
    if (model) {
      disposeModel(model, customMaterials);
    } else {
      for (const mat of customMaterials) mat?.dispose?.();
    }
    environment?.dispose();
    renderer?.dispose();
    renderer?.domElement.remove();
  };

  cleanup.resetView = () => {
    if (!disposed && model && controls) {
      controls.reset();
      render();
    }
  };

  cleanup.setMetalFinish = (metalLabel) => {
    if (!disposed) {
      applyMetalFinishToModel(metalLabel);
    }
  };

  return cleanup;
}
