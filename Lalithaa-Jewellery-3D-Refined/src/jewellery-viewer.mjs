import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function disposeModel(model) {
  model.traverse(object => {
    if (!object.isMesh) return;
    object.geometry.dispose();
    for (const material of [].concat(object.material)) material.dispose();
  });
}

export function mountJewelleryViewer(container, url, onReady, onError) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#263244');
  const key = new THREE.DirectionalLight('#fff2e4', 2.3);
  key.position.set(-3, 5, 4);
  const fill = new THREE.DirectionalLight('#d9e8ff', 1.45);
  fill.position.set(4, 1, 5);
  const rim = new THREE.DirectionalLight('#ffffff', 2.2);
  rim.position.set(1, 4, -3);
  scene.add(key, fill, rim);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
  camera.position.set(0, 0, 5);
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  container.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  let model;
  let disposed = false;
  const render = () => { if (!disposed) renderer.render(scene, camera); };
  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  controls.addEventListener('change', render);
  resize();

  new GLTFLoader().load(url, ({ scene: jewel }) => {
    if (disposed) { disposeModel(jewel); return; }
    model = jewel;
    const bounds = new THREE.Box3().setFromObject(model);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    model.position.sub(sphere.center);
    scene.add(model);
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
    const viewDistance = sphere.radius / Math.sin(Math.min(verticalFov, horizontalFov) / 2) * 1.12;
    camera.position.set(viewDistance * .12, viewDistance * .08, viewDistance);
    controls.minDistance = viewDistance * 0.6;
    controls.maxDistance = viewDistance * 2.4;
    controls.update();
    render();
    onReady();
  }, undefined, () => { if (!disposed) onError(); });

  return () => {
    disposed = true;
    observer.disconnect();
    controls.dispose();
    if (model) disposeModel(model);
    environment.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
