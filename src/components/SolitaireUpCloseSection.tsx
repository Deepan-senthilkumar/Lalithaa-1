import { useCallback, useEffect, useRef, useState } from 'react';
import type { SolitaireViewerHandle } from './solitaire-viewer';

import crownPng from '../../Lalithaa-Solitaire-Scroll-Kit/crown.png';
import settingPng from '../../Lalithaa-Solitaire-Scroll-Kit/setting.png';
import bandPng from '../../Lalithaa-Solitaire-Scroll-Kit/band.png';

export type SolitaireViewId = 'crown' | 'setting' | 'band';

interface SolitaireViewConfig {
  id: SolitaireViewId;
  label: string;
  targetProgress: number;
  image: string;
  alt: string;
}

const SOLITAIRE_VIEWS: SolitaireViewConfig[] = [
  {
    id: 'crown',
    label: 'Crown',
    targetProgress: 0.0,
    image: crownPng,
    alt: 'The Solitaire ring viewed from a front three-quarter angle highlighting the round brilliant crown',
  },
  {
    id: 'setting',
    label: 'Setting',
    targetProgress: 0.5,
    image: settingPng,
    alt: 'Side profile of The Solitaire showing the six-claw prongs and open gallery basket',
  },
  {
    id: 'band',
    label: 'Band',
    targetProgress: 1.0,
    image: bandPng,
    alt: 'Wider three-quarter view revealing the full solitaire band and pavé diamond shoulders',
  },
];

const VIEW_BY_ID: Record<SolitaireViewId, SolitaireViewConfig> = {
  crown: SOLITAIRE_VIEWS[0],
  setting: SOLITAIRE_VIEWS[1],
  band: SOLITAIRE_VIEWS[2],
};

function viewFromProgress(p: number): SolitaireViewId {
  if (p < 0.3) return 'crown';
  if (p < 0.74) return 'setting';
  return 'band';
}

export function SolitaireUpCloseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const viewerHandleRef = useRef<SolitaireViewerHandle | null>(null);
  const progressRef = useRef<number>(0);
  const isInViewRef = useRef<boolean>(false);
  const tweenRafRef = useRef<number>(0);

  const [activeView, setActiveView] = useState<SolitaireViewId>('crown');
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const [is3DReady, setIs3DReady] = useState(false);
  const [usePngFallback, setUsePngFallback] = useState(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isDesktopStickyViewport, setIsDesktopStickyViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768 && window.innerHeight >= 580;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      setPrefersReducedMotion(mq.matches);
    };
    const syncViewport = () => {
      setIsDesktopStickyViewport(window.innerWidth >= 768 && window.innerHeight >= 580);
    };
    mq.addEventListener('change', syncMotion);
    window.addEventListener('resize', syncViewport, { passive: true });
    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  const canUseStickyScroll = isDesktopStickyViewport && !prefersReducedMotion;

  // Preload 3D viewer shortly before entering viewport & track offscreen visibility
  useEffect(() => {
    if (prefersReducedMotion || usePngFallback) return;

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      isInViewRef.current = true;
      setShouldLoad3D(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad3D(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '480px 0px' }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isInViewRef.current = visible;
        if (visible) {
          viewerHandleRef.current?.renderIfVisible();
        }
      },
      { rootMargin: '100px 0px' }
    );

    preloadObserver.observe(el);
    visibilityObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [prefersReducedMotion, usePngFallback]);

  // Dynamically load solitaire-viewer.mjs when section approaches view
  useEffect(() => {
    if (!shouldLoad3D || prefersReducedMotion || usePngFallback || !canvasHostRef.current) {
      return;
    }

    let cancelled = false;

    import('./solitaire-viewer.mjs')
      .then(({ mountSolitaireViewer }) => {
        if (cancelled || !canvasHostRef.current) return;
        viewerHandleRef.current = mountSolitaireViewer(
          canvasHostRef.current,
          '/models/solitaire-ring.glb',
          progressRef.current,
          () => {
            if (!cancelled) {
              viewerHandleRef.current?.setProgress(progressRef.current);
              setIs3DReady(true);
            }
          },
          () => {
            if (!cancelled) {
              setIs3DReady(false);
              setUsePngFallback(true);
            }
          }
        );
      })
      .catch((err) => {
        console.error('[Solitaire 3D] Module import failed:', err);
        if (!cancelled) {
          setIs3DReady(false);
          setUsePngFallback(true);
        }
      });

    return () => {
      cancelled = true;
      viewerHandleRef.current?.();
      viewerHandleRef.current = null;
    };
  }, [shouldLoad3D, prefersReducedMotion, usePngFallback]);

  // Continuous reversible scroll timeline on desktop; releases cleanly into Try It On when Band is reached
  useEffect(() => {
    if (!canUseStickyScroll) return;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const section = sectionRef.current;
      const sticky = stickyStageRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const totalTravel = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      const p = Math.min(1, Math.max(0, -rect.top / totalTravel));

      progressRef.current = p;
      const nextView = viewFromProgress(p);
      setActiveView((prev) => (prev === nextView ? prev : nextView));

      if (isInViewRef.current) {
        viewerHandleRef.current?.setProgress(p);
      }
    };

    const scheduleScrollSync = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleScrollSync, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleScrollSync);
      window.removeEventListener('resize', scheduleScrollSync);
    };
  }, [canUseStickyScroll]);

  useEffect(() => {
    return () => {
      if (tweenRafRef.current) cancelAnimationFrame(tweenRafRef.current);
    };
  }, []);

  const handleSelectView = useCallback(
    (view: SolitaireViewConfig) => {
      if (canUseStickyScroll && sectionRef.current && stickyStageRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const sectionTop = window.scrollY + rect.top;
        const totalTravel = Math.max(
          1,
          sectionRef.current.offsetHeight - stickyStageRef.current.offsetHeight
        );
        window.scrollTo({
          top: sectionTop + view.targetProgress * totalTravel,
          behavior: 'smooth',
        });
        return;
      }

      // Manual switching for mobile, short viewport, reduced-motion, or PNG fallback
      setActiveView(view.id);

      if (prefersReducedMotion || usePngFallback || !is3DReady) {
        progressRef.current = view.targetProgress;
        viewerHandleRef.current?.setProgress(view.targetProgress);
        return;
      }

      if (tweenRafRef.current) cancelAnimationFrame(tweenRafRef.current);
      const startP = progressRef.current;
      const targetP = view.targetProgress;
      const startTime = performance.now();
      const duration = 420;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = t * t * (3 - 2 * t);
        const curr = startP + (targetP - startP) * eased;
        progressRef.current = curr;
        viewerHandleRef.current?.setProgress(curr);
        if (t < 1) {
          tweenRafRef.current = requestAnimationFrame(step);
        } else {
          tweenRafRef.current = 0;
        }
      };

      tweenRafRef.current = requestAnimationFrame(step);
    },
    [canUseStickyScroll, prefersReducedMotion, usePngFallback, is3DReady]
  );

  const showStaticPng = prefersReducedMotion || usePngFallback || !is3DReady;
  const currentFallbackImage =
    !is3DReady && !usePngFallback && !prefersReducedMotion
      ? crownPng
      : VIEW_BY_ID[activeView].image;
  const currentFallbackAlt = VIEW_BY_ID[activeView].alt;

  return (
    <section
      ref={sectionRef}
      id="solitaire-up-close"
      aria-labelledby="solitaire-up-close-heading"
      className={`relative z-10 w-full bg-gradient-to-br from-[#FBF7EE] via-[#F7EFE2] to-[#F2E7D5] text-[#0E1B38] select-none overflow-x-clip border-t border-[#E5DAC8] ${
        canUseStickyScroll ? 'h-[185vh]' : 'h-auto'
      }`}
    >
      <div
        ref={stickyStageRef}
        className={`relative w-full overflow-hidden flex items-center ${
          canUseStickyScroll
            ? 'sticky top-0 h-dvh min-h-[580px]'
            : 'py-12 sm:py-16'
        }`}
      >
        {/* Subtle studio radial highlight behind the ring stage */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 64% 72% at 68% 48%, rgba(255,253,248,0.85) 0%, rgba(247,239,226,0) 70%)',
          }}
          aria-hidden="true"
        />

        {/* Desktop 38/62 Split: Left Copy & Controls | Right Large Solitaire Ring on Low Champagne Pedestal */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-[5%] py-4 sm:py-6">
          <div className="grid grid-cols-1 md:grid-cols-[38fr_62fr] md:grid-rows-[auto_auto] gap-y-6 md:gap-y-0 md:gap-x-8 lg:gap-x-10 items-center">
            {/* Heading & Description: Left Row 1 on Desktop, Top on Mobile */}
            <div className="order-1 md:col-start-1 md:row-start-1 md:self-end max-w-[440px]">
              <div className="w-10 h-[1.5px] bg-[#B8925A] mb-4" aria-hidden="true" />

              <h2
                id="solitaire-up-close-heading"
                className="font-serif font-normal text-[38px] sm:text-[46px] md:text-[46px] lg:text-[58px] xl:text-[64px] leading-[1.0] tracking-[-0.015em] text-[#0E1B38]"
              >
                The Solitaire,
                <br />
                Up Close
              </h2>

              <p className="mt-3.5 sm:mt-4 font-serif italic text-[16px] sm:text-[17.5px] lg:text-[19px] text-[#28334A]/90 leading-snug">
                Explore the crown, the setting, and the band.
              </p>
            </div>

            {/* Large Ring & Low Champagne Stone Pedestal Stage: Right 62% on Desktop, Middle on Mobile */}
            <div className="order-2 md:col-start-2 md:row-start-1 md:row-span-2 relative w-full h-[300px] sm:h-[380px] md:h-[460px] lg:h-[540px] xl:h-[580px] flex items-center justify-center">
              {/* Three.js Canvas Host (contains solitaire-ring.glb + perspective-matched champagne stone plinth) */}
              {!prefersReducedMotion && !usePngFallback && (
                <div
                  ref={canvasHostRef}
                  aria-label="Interactive 3D solitaire diamond ring on a champagne stone pedestal"
                  className={`absolute inset-0 z-10 w-full h-full pointer-events-none transition-opacity duration-300 ${
                    is3DReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              {/* Crown preview + subtle champagne pedestal visible until frame #1 renders, or PNG fallback */}
              {showStaticPng && (
                <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-3 pt-2 pb-4">
                  <div className="relative z-10 w-full flex-1 min-h-0 flex items-center justify-center">
                    <img
                      src={currentFallbackImage}
                      alt={currentFallbackAlt}
                      className="max-w-full max-h-full object-contain drop-shadow-[0_14px_20px_rgba(32,24,14,0.2)]"
                    />
                  </div>
                  {/* Low champagne stone pedestal under fallback/loading ring */}
                  <div
                    className="relative z-0 w-[210px] sm:w-[260px] lg:w-[320px] h-5 -mt-2 rounded-[50%] bg-gradient-to-b from-[#EDE0CB] via-[#DFCDAE] to-[#C8B18E] border-t border-[#F9F3E8] shadow-[0_12px_22px_rgba(36,26,14,0.18)]"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            {/* Crown / Setting / Band Controls & Instruction: Left Row 2 on Desktop, Bottom on Mobile */}
            <div className="order-3 md:col-start-1 md:row-start-2 md:self-start pt-1 md:pt-8 lg:pt-10 max-w-[440px]">
              <div
                role="group"
                aria-label="Solitaire ring viewpoints"
                className="flex items-center gap-7 sm:gap-10 lg:gap-12"
              >
                {SOLITAIRE_VIEWS.map((view) => {
                  const isActive = activeView === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => handleSelectView(view)}
                      aria-pressed={isActive}
                      className={`relative py-2 min-h-[44px] font-serif text-[16.5px] sm:text-[18px] tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs ${
                        isActive
                          ? 'text-[#0E1B38] font-medium'
                          : 'text-[#0E1B38]/55 hover:text-[#0E1B38] font-normal'
                      }`}
                    >
                      <span>{view.label}</span>
                      {isActive && (
                        <span
                          className="absolute bottom-1 left-0 right-0 h-[1.5px] bg-[#B8925A]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 sm:mt-5 font-serif italic text-[14px] sm:text-[15px] text-[#354056]/80 tracking-wide">
                {canUseStickyScroll ? (
                  <>
                    Scroll to reveal <span aria-hidden="true">↓</span>
                  </>
                ) : (
                  'Select a view to explore'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
