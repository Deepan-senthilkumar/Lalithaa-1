import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ArrowLeft, Box, MapPin, Phone } from 'lucide-react';
import type { HeroProductKey } from './JewelleryProductPage';

const necklaceThumb = '/images/categories/heritage-necklace-studio.png';
const earringThumb = '/images/categories/floral-earrings-studio.png';
const ringThumb = '/images/categories/solitaire-ring-studio.png';

interface VirtualShowroomViewProps {
  onBack: () => void;
  onOpenProduct3D: (key: HeroProductKey) => void;
  onFindStore: () => void;
}

const SALON_DISPLAYS = [
  {
    id: 'necklace',
    title: 'Floral Diamond Choker',
    caption: 'Interactive 3D Suite Gallery',
    image: necklaceThumb,
    routeKey: 'necklace' as HeroProductKey,
  },
  {
    id: 'earring',
    title: 'Pear Halo Drop Earrings',
    caption: 'Interactive 3D Suite Gallery',
    image: earringThumb,
    routeKey: 'earring' as HeroProductKey,
  },
];

export default function VirtualShowroomView({
  onBack,
  onOpenProduct3D,
  onFindStore,
}: VirtualShowroomViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFE6D6');
    scene.fog = new THREE.Fog('#EFE6D6', 10, 28);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 60);
    camera.position.set(0, 1.55, 4.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.25, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.2;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.update();

    // Warm architectural salon lighting
    scene.add(new THREE.HemisphereLight('#FFFDF8', '#C6AC88', 1.15));
    const key = new THREE.DirectionalLight('#FFF7E8', 1.4);
    key.position.set(4, 7, 5);
    scene.add(key);

    // Circular limestone gallery floor & champagne colonnade pillars
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.MeshStandardMaterial({ color: '#E8DAC4', roughness: 0.72, metalness: 0.05 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#FAF5EB',
      roughness: 0.45,
      metalness: 0.08,
    });
    const vitrineMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      transmission: 0.65,
      opacity: 0.45,
      transparent: true,
      roughness: 0.1,
    });
    const navyVelvetMat = new THREE.MeshStandardMaterial({
      color: '#111C3A',
      roughness: 0.85,
      metalness: 0.05,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: '#C8A265',
      roughness: 0.28,
      metalness: 0.85,
    });

    // Center solitaire vitrine
    const centerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.05, 40), plinthMat);
    centerPlinth.position.set(0, 0.525, 0);
    scene.add(centerPlinth);

    const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.08, 32), navyVelvetMat);
    centerPad.position.set(0, 1.09, 0);
    scene.add(centerPad);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 20, 48), goldAccentMat);
    goldRing.position.set(0, 1.25, 0);
    goldRing.rotation.x = Math.PI * 0.25;
    scene.add(goldRing);

    const diamondGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 1),
      new THREE.MeshStandardMaterial({ color: '#F9FBFF', roughness: 0.06, metalness: 0.25 })
    );
    diamondGem.position.set(0, 1.42, 0);
    scene.add(diamondGem);

    const centerGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.72, 32), vitrineMat);
    centerGlass.position.set(0, 1.41, 0);
    scene.add(centerGlass);

    // Surrounding sandstone gallery columns (360° surround)
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#DFCBB1', roughness: 0.78 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 24), pillarMat);
      col.position.set(Math.cos(angle) * 7.5, 2.3, Math.sin(angle) * 7.5);
      scene.add(col);
    }

    let raf = 0;
    let active = true;
    const render = () => {
      if (!active || !renderer) return;
      raf = window.requestAnimationFrame(render);
      controls.update();
      goldRing.rotation.y += 0.004;
      diamondGem.rotation.y -= 0.006;
      renderer.render(scene, camera);
    };
    render();

    const onResize = () => {
      if (!renderer || !container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="w-full bg-[#F5EDE0] text-[#0E1B38]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-5 pb-12 sm:pt-7 sm:pb-14">
        {/* Quiet Breadcrumb Strip Inside Common Site Shell */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-sans-clean text-[#6E5E4F] pb-5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="hover:text-[#0E1B38] transition-colors"
          >
            Home
          </a>
          <span className="text-[#C8B8A2]" aria-hidden="true">
            /
          </span>
          <span className="text-[#0E1B38] font-medium">360° Virtual Showroom</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#D8CBB8]">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-[12.5px] font-sans-clean font-medium text-[#0E1B38]/80 hover:text-[#7D5B2B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </button>
            <h1 className="mt-2 font-serif text-[34px] sm:text-[42px] leading-none text-[#0E1B38]">
              Lalithaa 360° Virtual Salon
            </h1>
            <p className="mt-2 font-sans-clean text-[13.5px] text-[#28334A]/85">
              Interactive 360° sandstone gallery room loaded on demand. Drag to look around or open any piece in dedicated 3D inspection.
            </p>
          </div>

          <button
            type="button"
            onClick={onFindStore}
            className="inline-flex items-center gap-2 rounded-[2px] border border-[#0E1B38]/55 bg-[#FFFDF8] hover:bg-[#0E1B38] hover:text-[#FAF6EE] px-4 py-2 text-[12.5px] font-sans-clean font-medium cursor-pointer transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Panagal Park Flagship</span>
          </button>
        </div>

        {/* Lazy 360° Three.js Canvas Stage */}
        <div className="mt-6 relative rounded-[16px] overflow-hidden border border-[#D4C3A8] bg-[#EFE6D6] shadow-[0_16px_38px_rgba(14,27,56,0.08)]">
          {webglUnavailable ? (
            <div className="min-h-[380px] p-8 flex flex-col items-center justify-center text-center gap-4">
              <img
                src={ringThumb}
                alt="Lalithaa diamond solitaire preview"
                className="w-56 h-40 object-cover rounded-lg border border-[#D8CBB8]"
              />
              <p className="font-serif text-[24px] text-[#0E1B38]">
                Interactive 3D Showroom Preview
              </p>
              <p className="font-sans-clean text-[13.5px] text-[#28334A]/80 max-w-[44ch]">
                Your browser context paused live WebGL rendering. Select a collection piece below or contact our Panagal Park desk.
              </p>
              <a
                href="tel:04428141177"
                className="inline-flex items-center gap-2 rounded-full bg-[#0E1B38] text-[#FAF6EE] px-5 py-2.5 text-[13px] font-medium"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call Salon: 044 - 2814 1177</span>
              </a>
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-[380px] sm:h-[460px] lg:h-[500px] cursor-grab active:cursor-grabbing" />
          )}

          <div className="pointer-events-none absolute left-4 bottom-4 rounded-full bg-[#0E1B38]/82 backdrop-blur-xs px-4 py-1.5 text-[11.5px] font-sans-clean text-[#FAF6EE]">
            Drag to rotate 360° · Scroll to zoom
          </div>
        </div>

        {/* Linked 3D Product Viewers */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {SALON_DISPLAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenProduct3D(item.routeKey)}
              className="group flex items-center gap-4 rounded-[12px] border border-[#D8CBB8] bg-[#FFFDF8] p-4 text-left hover:border-[#0E1B38] transition-colors cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-24 h-20 rounded-lg object-cover shrink-0 border border-[#E5DAC8]"
              />
              <div className="flex-1 min-w-0">
                <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.16em] text-[#8A6836]">
                  {item.caption}
                </p>
                <p className="font-serif text-[21px] text-[#0E1B38] group-hover:text-[#7D5B2B] transition-colors">
                  {item.title}
                </p>
              </div>
              <Box className="w-5 h-5 text-[#0E1B38]/75 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
