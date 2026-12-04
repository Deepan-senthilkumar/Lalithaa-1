import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface BottomSilkWaveProps {
  src: string;
  paused: boolean;
  prefersReducedMotion: boolean;
  className?: string;
}

const LOOP_DURATION_SEC = 9.0;

const VERTEX_SHADER = /* glsl */ `
  uniform float uPhase;
  varying vec2 vUv;
  varying float vRipple;
  varying float vSlope;
  varying float vSilhouetteMask;

  const float TWO_PI = 6.28318530718;

  // Compute local cloth displacement in clip-space (-1..1)
  vec3 evalCloth(vec2 uv) {
    // Anchor outer left/right edges (u=0, u=1) and bottom edge (v=0)
    float edgePinX = smoothstep(0.0, 0.14, uv.x) * smoothstep(1.0, 0.86, uv.x);
    float bottomPinY = smoothstep(0.0, 0.24, uv.y);
    float anchor = edgePinX * bottomPinY;

    // Emphasize the visible wave silhouette zone (v ~ 0.10..0.46) while keeping
    // the top buffer gently fading so crests never clip near the upper canvas edge.
    float foldBand = smoothstep(0.04, 0.22, uv.y) * (1.0 - smoothstep(0.55, 0.92, uv.y));

    // Seamless periodic multi-harmonic ripple travelling left-to-right across folds
    float w1 = sin(uPhase - uv.x * 10.0 + uv.y * 3.5);
    float w2 = sin(uPhase * 2.0 - uv.x * 16.5 + 1.15) * 0.42;
    float w3 = cos(uPhase + uv.x * 6.5 - uv.y * 4.5) * 0.30;

    float ripple = (w1 + w2 + w3) / 1.72;

    // Gentle vertical rise & settle on top silhouette + slight horizontal fold draw
    float dy = ripple * anchor * foldBand * 0.042;
    float dx = cos(uPhase - uv.x * 10.0 + 0.6) * anchor * foldBand * 0.0085;

    return vec3(dx, dy, ripple * anchor * foldBand);
  }

  void main() {
    vUv = uv;

    vec3 disp = evalCloth(uv);
    // Finite-difference horizontal slope for light/shadow shading along the ripple
    float eps = 0.015;
    vec3 dispR = evalCloth(vec2(min(uv.x + eps, 1.0), uv.y));
    vSlope = clamp((dispR.z - disp.z) / eps * 0.085, -1.0, 1.0);
    vRipple = disp.z;
    vSilhouetteMask = smoothstep(0.04, 0.20, uv.y) * smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);

    vec3 displaced = vec3(position.x + disp.x, position.y + disp.y, position.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying float vRipple;
  varying float vSlope;
  varying float vSilhouetteMask;

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    // Discard fully transparent pixels strictly so transparent edges stay clean
    if (tex.a < 0.003) {
      discard;
    }

    // Directional highlight/shadow following the travelling ripple
    float lightSignal = clamp((vRipple * 0.68 - vSlope * 0.55) * vSilhouetteMask, -1.0, 1.0);

    vec3 rgb = tex.rgb;
    // Subtle satin brightness shift along rising/settling folds
    rgb *= (1.0 + lightSignal * 0.13);
    // Soft cool-champagne specular sheen on fold crests
    rgb += vec3(0.048, 0.064, 0.098) * max(lightSignal, 0.0);
    // Deepen troughs slightly for natural cloth depth
    rgb -= vec3(0.018, 0.022, 0.036) * max(-lightSignal, 0.0);
    rgb = clamp(rgb, 0.0, 1.0);

    // Output premultiplied RGBA to match browser compositing without dark edge halos
    gl_FragColor = vec4(rgb * tex.a, tex.a);
  }
`;

function isLowSpecDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores > 0 && cores <= 2) return true;
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  if (typeof navWithMem.deviceMemory === 'number' && navWithMem.deviceMemory <= 1) {
    return true;
  }
  return false;
}

export function BottomSilkWave({
  src,
  paused,
  prefersReducedMotion,
  className = '',
}: BottomSilkWaveProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [useStaticFallback, setUseStaticFallback] = useState<boolean>(
    () => prefersReducedMotion || isLowSpecDevice()
  );

  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  const renderStaticOnly = prefersReducedMotion || useStaticFallback;

  useEffect(() => {
    if (renderStaticOnly) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let rafId = 0;
    let disposed = false;

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) setUseStaticFallback(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
    } catch {
      setUseStaticFallback(true);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Subdivided cloth mesh: 96 columns x 36 rows for smooth local fold waves
    geometry = new THREE.PlaneGeometry(2, 2, 96, 36);

    const loader = new THREE.TextureLoader();
    let textureReady = false;

    const uniforms = {
      uMap: { value: null as THREE.Texture | null },
      uPhase: { value: 0 },
    };

    material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: false,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const syncSize = () => {
      if (!renderer || disposed) return;
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        renderer.setSize(Math.round(rect.width), Math.round(rect.height), false);
      }
    };

    syncSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    resizeObserver?.observe(container);

    let elapsed = 0;
    let lastTimestamp: number | null = null;
    let slowFramesCount = 0;
    let sampledFramesCount = 0;

    const renderFrame = () => {
      if (disposed || !renderer || !textureReady) return;
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (disposed) return;

      if (pausedRef.current || document.hidden) {
        lastTimestamp = null;
        if (textureReady) {
          renderFrame();
        }
        return;
      }

      if (lastTimestamp !== null) {
        const dtMs = now - lastTimestamp;
        // Ignore huge resume jumps after background tab sleep
        if (dtMs > 0 && dtMs < 250) {
          elapsed = (elapsed + dtMs / 1000) % LOOP_DURATION_SEC;
          uniforms.uPhase.value = (elapsed / LOOP_DURATION_SEC) * Math.PI * 2;

          // Monitor smoothness over first ~45 visible frames; fallback if < ~20fps
          if (sampledFramesCount < 45) {
            sampledFramesCount += 1;
            if (dtMs > 52) slowFramesCount += 1;
            if (sampledFramesCount >= 30 && slowFramesCount >= 18) {
              setUseStaticFallback(true);
              return;
            }
          }
        }
      }

      lastTimestamp = now;
      renderFrame();
      rafId = requestAnimationFrame(tick);
    };

    // Restart/stop loop cleanly when Pause/Play toggles or tab visibility changes
    const syncPlaybackLoop = () => {
      if (disposed || !textureReady) return;
      cancelAnimationFrame(rafId);
      lastTimestamp = null;
      if (pausedRef.current || document.hidden) {
        renderFrame();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Poll lightweight pausedRef transition via MutationObserver-free custom interval?
    // Better: expose via effect below, or watch visibility + initial start here.
    texture = loader.load(
      src,
      (loadedTex) => {
        if (disposed) {
          loadedTex.dispose();
          return;
        }
        loadedTex.wrapS = THREE.ClampToEdgeWrapping;
        loadedTex.wrapT = THREE.ClampToEdgeWrapping;
        loadedTex.minFilter = THREE.LinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.generateMipmaps = false;
        loadedTex.needsUpdate = true;

        uniforms.uMap.value = loadedTex;
        textureReady = true;
        syncSize();
        syncPlaybackLoop();
      },
      undefined,
      () => {
        if (!disposed) setUseStaticFallback(true);
      }
    );

    const onVisibilityChange = () => syncPlaybackLoop();
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Store playback sync callback on canvas dataset-free ref via closure on window event?
    // Simpler: watch `paused` changes in dedicated ref-free handler attached to canvas.
    (canvas as HTMLCanvasElement & { __syncWaveLoop?: () => void }).__syncWaveLoop =
      syncPlaybackLoop;

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      resizeObserver?.disconnect();
      delete (canvas as HTMLCanvasElement & { __syncWaveLoop?: () => void }).__syncWaveLoop;
      geometry?.dispose();
      material?.dispose();
      texture?.dispose();
      uniforms.uMap.value = null;
      renderer?.dispose();
    };
  }, [renderStaticOnly, src]);

  // Synchronize Pause/Play button state immediately with the WebGL animation loop
  useEffect(() => {
    const canvas = canvasRef.current as
      | (HTMLCanvasElement & { __syncWaveLoop?: () => void })
      | null;
    canvas?.__syncWaveLoop?.();
  }, [paused]);

  if (renderStaticOnly) {
    return (
      <div
        ref={containerRef}
        className={`relative w-full aspect-[3/1] pointer-events-none ${className}`}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-contain block pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[3/1] pointer-events-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full h-full block pointer-events-none"
      />
    </div>
  );
}
