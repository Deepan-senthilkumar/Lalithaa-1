import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { HeroProductKey } from './JewelleryProductPage';

const LazyHeroRing3DStage = lazy(() => import('./HeroRing3DStage'));

interface HeroSectionProps {
  onEnquire?: () => void;
  onOpenProduct: (key: HeroProductKey) => void;
  onShopRings?: () => void;
}

const POSTER_SRC = '/images/hero-poster.webp';
const BACKDROP_SRC = '/images/hero-backdrop.webp';
const MAX_SCROLL_YAW_RAD = (22 * Math.PI) / 180;

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ??
      probeCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function HeroSection({
  onEnquire: _onEnquire,
  onOpenProduct: _onOpenProduct,
  onShopRings,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollYawRef = useRef(0);
  const pointerYawRef = useRef(0);

  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    captured: boolean;
  } | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [webGLSupported] = useState<boolean>(() => detectWebGLSupport());
  const [hasEnteredNearViewport, setHasEnteredNearViewport] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Sync reduced-motion media preference & viewport width (DPR gating for mobile)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      const reduced = Boolean(mq?.matches);
      setPrefersReducedMotion(reduced);
      if (reduced) {
        scrollYawRef.current = 0;
      }
    };
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    mq?.addEventListener('change', onMotionChange);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq?.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Lazy-initialize 3D only when hero enters/nears viewport and pause loop while offscreen
  useEffect(() => {
    const heroEl = sectionRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') {
      setHasEnteredNearViewport(true);
      setIsInViewport(true);
      return;
    }

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEnteredNearViewport(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );

    const activeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setIsInViewport(visible);
      },
      { threshold: 0.01 }
    );

    mountObserver.observe(heroEl);
    activeObserver.observe(heroEl);

    return () => {
      mountObserver.disconnect();
      activeObserver.disconnect();
    };
  }, []);

  // Smooth scroll-linked yaw up to 22 degrees during initial hero exit (disabled under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion) {
      scrollYawRef.current = 0;
      return;
    }

    const updateScrollYaw = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const exitSpan = Math.max(rect.height * 0.72, 1);
      const exited = Math.max(0, -rect.top);
      const progress = Math.min(1, exited / exitSpan);
      scrollYawRef.current = progress * MAX_SCROLL_YAW_RAD;
    };

    updateScrollYaw();
    window.addEventListener('scroll', updateScrollYaw, { passive: true });
    window.addEventListener('resize', updateScrollYaw, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollYaw);
      window.removeEventListener('resize', updateScrollYaw);
    };
  }, [prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleSceneError = useCallback(() => {
    setSceneFailed(true);
    setSceneReady(false);
  }, []);

  const shouldMount3D =
    webGLSupported && hasEnteredNearViewport && !sceneFailed;
  const showInteractiveChrome = sceneReady && !sceneFailed;

  // Pointer drag: horizontal intent check so vertical page scroll on touch devices remains unblocked
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!showInteractiveChrome) return;
    dragSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      captured: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    if (!session.captured) {
      const dx = Math.abs(e.clientX - session.startX);
      const dy = Math.abs(e.clientY - session.startY);
      if (dx < 6 && dy < 6) return;

      if (dy > dx * 1.15) {
        dragSessionRef.current = null;
        return;
      }

      session.captured = true;
      session.lastX = e.clientX;
      setIsDragging(true);
      setHasInteracted(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      return;
    }

    const deltaX = e.clientX - session.lastX;
    session.lastX = e.clientX;
    pointerYawRef.current += deltaX * 0.011;
  };

  const endDragSession = (e: PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (session?.captured && e.currentTarget.hasPointerCapture?.(session.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(session.pointerId);
      } catch {
        // Ignore
      }
    }
    dragSessionRef.current = null;
    setIsDragging(false);
  };

  const stepRotate = (radians: number) => {
    if (!showInteractiveChrome) return;
    setHasInteracted(true);
    pointerYawRef.current += radians;
  };

  const resetRotation = () => {
    pointerYawRef.current = 0;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!showInteractiveChrome) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepRotate(0.24);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepRotate(-0.24);
    } else if (e.key === 'Home' || e.key.toLowerCase() === 'r') {
      e.preventDefault();
      resetRotation();
    }
  };

  const handleShopRings = () => {
    if (onShopRings) {
      onShopRings();
      return;
    }
    const targetEl =
      document.getElementById('shop-diamonds') ?? document.getElementById('collection');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      data-hero-3d-ready={showInteractiveChrome ? 'true' : 'false'}
      data-hero-3d-fallback={sceneFailed || !webGLSupported ? 'true' : 'false'}
      className="relative w-full bg-gradient-to-r from-[#F9ECE0] via-[#F8ECE0] to-[#F7ECE0] text-[#0E1B38] overflow-hidden select-none border-b border-[#E5D6C3]"
    >
      <div className="relative w-full max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-[1.24fr_1fr] items-center">
        {/* Shared Single 939x646 Media Rectangle: Backdrop + Transparent R3F 3D Canvas + Top Opaque Poster */}
        <div className="relative w-full flex items-center justify-center md:justify-start">
          <div
            role="region"
            tabIndex={showInteractiveChrome ? 0 : -1}
            aria-roledescription={showInteractiveChrome ? 'interactive 3D jewellery showcase' : undefined}
            aria-label={
              showInteractiveChrome
                ? 'Silver pear halo engagement ring in interactive 3D. Drag horizontally or press Left and Right arrow keys to rotate.'
                : 'Gold oval halo and silver pear halo engagement rings'
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDragSession}
            onPointerCancel={endDragSession}
            onKeyDown={handleKeyDown}
            style={{ touchAction: 'pan-y' }}
            className={`relative w-full max-w-[939px] aspect-[939/646] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0E1B38] ${
              showInteractiveChrome
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-default'
            }`}
          >
            {/* Layer 1: Champagne Plate & Gold Oval Ring Backdrop (active once 3D ready or behind poster) */}
            <img
              src={BACKDROP_SRC}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              style={{
                WebkitMaskImage:
                  'linear-gradient(90deg, #000 0%, #000 94%, transparent 100%)',
                maskImage:
                  'linear-gradient(90deg, #000 0%, #000 94%, transparent 100%)',
              }}
              className={`absolute inset-0 w-full h-full object-fill pointer-events-none select-none transition-opacity ${
                prefersReducedMotion ? 'duration-0' : 'duration-500'
              } ${showInteractiveChrome ? 'opacity-100 z-[1]' : 'opacity-0 z-[1]'}`}
            />

            {/* Layer 2: Transparent Orthographic 3D Silver Pear Halo Ring Canvas sharing exact 939x646 bounds */}
            {shouldMount3D && (
              <div
                aria-hidden="true"
                className="absolute inset-0 w-full h-full z-[10] pointer-events-none"
              >
                <Suspense fallback={null}>
                  <LazyHeroRing3DStage
                    scrollYawRef={scrollYawRef}
                    pointerYawRef={pointerYawRef}
                    prefersReducedMotion={prefersReducedMotion}
                    isInViewport={isInViewport}
                    isMobileViewport={isMobileViewport}
                    onSceneReady={handleSceneReady}
                    onSceneError={handleSceneError}
                  />
                </Suspense>
              </div>
            )}

            {/* Layer 3: Immediate Opaque Poster (fades out once GLB + Environment + 1st frame are ready) */}
            <img
              src={POSTER_SRC}
              alt="Oval yellow-gold halo diamond ring and pear silver-platinum halo diamond ring on champagne silk"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              style={{
                WebkitMaskImage:
                  'linear-gradient(90deg, #000 0%, #000 96%, transparent 100%)',
                maskImage:
                  'linear-gradient(90deg, #000 0%, #000 96%, transparent 100%)',
              }}
              className={`absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-[20] transition-opacity ease-out ${
                prefersReducedMotion ? 'duration-0' : 'duration-500'
              } ${showInteractiveChrome ? 'opacity-0' : 'opacity-100'}`}
            />

            {/* Discreet 3D Hint & Accessible Keyboard / Button Controls (non-intrusive at lower-right) */}
            {showInteractiveChrome && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute bottom-3 right-3 sm:bottom-4 sm:right-5 z-[30] flex items-center gap-1.5 rounded-full border border-[#DFCEB8] bg-[#FAF4EC]/90 backdrop-blur-xs px-2.5 py-1 shadow-[0_4px_14px_rgba(14,27,56,0.08)]"
              >
                <button
                  type="button"
                  onClick={() => stepRotate(-0.32)}
                  aria-label="Rotate diamond ring left"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#0E1B38] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                >
                  <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                </button>

                <span className="px-1 font-sans-clean text-[10.5px] tracking-wide text-[#3A3026] select-none">
                  {hasInteracted ? '3D Ring' : 'Drag to rotate'}
                </span>

                <button
                  type="button"
                  onClick={() => stepRotate(0.32)}
                  aria-label="Rotate diamond ring right"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#0E1B38] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                >
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>

                {hasInteracted && (
                  <button
                    type="button"
                    onClick={resetRotation}
                    aria-label="Reset ring rotation"
                    title="Reset angle"
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#7D5B2B] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right-Side Editorial Hero Copy & Engagement Rings CTA (preserved faithfully) */}
        <div className="relative z-10 w-full px-6 sm:px-10 md:px-6 lg:px-10 xl:px-14 pt-5 pb-10 md:py-10">
          <div className="max-w-[500px]">
            <div
              className="w-10 sm:w-12 lg:w-14 h-[1.5px] bg-[#C8A265] mb-3.5 md:mb-3 lg:mb-5"
              aria-hidden="true"
            />

            <h1
              id="hero-heading"
              className="font-serif font-normal text-[36px] sm:text-[44px] md:text-[36px] lg:text-[48px] xl:text-[58px] leading-[1.03] tracking-[-0.015em] text-[#0E1B38]"
            >
              Your love story
              <br />
              begins here.
            </h1>

            <p className="mt-3 md:mt-2.5 lg:mt-4 font-sans-clean font-normal text-[14.5px] sm:text-[15.5px] md:text-[13px] lg:text-[15px] xl:text-[16px] leading-[1.55] text-[#283148]/90 max-w-[38ch]">
              Diamond engagement rings for the promise you make.
            </p>

            <div className="mt-5 md:mt-4 lg:mt-7">
              <button
                type="button"
                onClick={handleShopRings}
                className="group inline-flex items-center gap-2.5 px-5 sm:px-6 lg:px-7 py-2.5 lg:py-3 rounded-[2px] border border-[#0E1B38] bg-[#F8ECE0]/80 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[13px] sm:text-[13.5px] md:text-[12.5px] lg:text-[13.5px] font-sans-clean font-medium tracking-[0.02em] transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <span>Shop Engagement Rings</span>
                <ArrowRight
                  className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
