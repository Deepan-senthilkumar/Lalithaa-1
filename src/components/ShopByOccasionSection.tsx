import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { DiamondCategoryTab } from '../data/diamondCatalog';

export type OccasionId = 'wedding' | 'engagement' | 'anniversary';

interface ShopByOccasionSectionProps {
  onSelectOccasion?: (occasion: OccasionId) => void;
  onExploreOccasion?: (occasion: OccasionId, category: DiamondCategoryTab) => void;
}

interface OccasionCropSpec {
  desktopPosition: string;
  desktopOrigin: string;
  desktopScale: number;
  mobilePosition: string;
  mobileOrigin: string;
  mobileScale: number;
}

interface OccasionPanelItem {
  id: OccasionId;
  label: string;
  targetCategory: DiamondCategoryTab;
  targetHref: string;
  sceneSrc: string;
  sceneAlt: string;
  isFeaturedCenter?: boolean;
  sideOffsetSign: -1 | 0 | 1;
  crop: OccasionCropSpec;
}

interface PointerTiltState {
  id: OccasionId | null;
  nx: number;
  ny: number;
}

const OCCASION_PANELS: OccasionPanelItem[] = [
  {
    id: 'engagement',
    label: 'Engagement',
    targetCategory: 'rings',
    targetHref: '/collection?occasion=engagement',
    sceneSrc: '/images/categories/solitaire-ring-studio.png',
    sceneAlt:
      'Diamond solitaire engagement ring in sharp macro focus resting on a sunlit travertine plinth',
    sideOffsetSign: -1,
    crop: {
      desktopPosition: '50% 48%',
      desktopOrigin: '50% 48%',
      desktopScale: 1.08,
      mobilePosition: '50% 48%',
      mobileOrigin: '50% 48%',
      mobileScale: 1.12,
    },
  },
  {
    id: 'wedding',
    label: 'Wedding',
    targetCategory: 'necklaces',
    targetHref: '/collection?occasion=wedding',
    sceneSrc: '/images/occasions/occasion-wedding.webp',
    sceneAlt:
      'Graduated floral diamond bridal necklace with suspended pear drop on warm travertine stone',
    isFeaturedCenter: true,
    sideOffsetSign: 0,
    crop: {
      desktopPosition: '88% 72%',
      desktopOrigin: '72% 66%',
      desktopScale: 1.12,
      mobilePosition: '86% 64%',
      mobileOrigin: '72% 76%',
      mobileScale: 1.32,
    },
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    targetCategory: 'earrings',
    targetHref: '/collection?occasion=anniversary',
    sceneSrc: '/images/categories/floral-earrings-studio.png',
    sceneAlt:
      'Articulated floral cluster and pear-drop diamond earrings displayed on warm silk',
    sideOffsetSign: 1,
    crop: {
      desktopPosition: '59% 47%',
      desktopOrigin: '56% 47%',
      desktopScale: 1.08,
      mobilePosition: '58% 47%',
      mobileOrigin: '55% 47%',
      mobileScale: 1.08,
    },
  },
];

function buildCropStyle(crop: OccasionCropSpec): CSSProperties {
  return {
    '--occ-pos-desktop': crop.desktopPosition,
    '--occ-origin-desktop': crop.desktopOrigin,
    '--occ-scale-desktop': String(crop.desktopScale),
    '--occ-pos-mobile': crop.mobilePosition,
    '--occ-origin-mobile': crop.mobileOrigin,
    '--occ-scale-mobile': String(crop.mobileScale),
  } as CSSProperties;
}

export function ShopByOccasionSection({
  onSelectOccasion,
  onExploreOccasion,
}: ShopByOccasionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isTouchViewport, setIsTouchViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const coarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    return coarse || window.innerWidth < 768;
  });

  const [hasRevealed, setHasRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [focusedId, setFocusedId] = useState<OccasionId | null>(null);
  const [pointerState, setPointerState] = useState<PointerTiltState>({
    id: null,
    nx: 0,
    ny: 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');

    const syncPreferences = () => {
      const reduced = mqReduced.matches;
      setPrefersReducedMotion(reduced);
      if (reduced) {
        setHasRevealed(true);
      }
      setIsTouchViewport(mqCoarse.matches || window.innerWidth < 768);
    };

    syncPreferences();
    mqReduced.addEventListener('change', syncPreferences);
    mqCoarse.addEventListener('change', syncPreferences);
    window.addEventListener('resize', syncPreferences, { passive: true });
    return () => {
      mqReduced.removeEventListener('change', syncPreferences);
      mqCoarse.removeEventListener('change', syncPreferences);
      window.removeEventListener('resize', syncPreferences);
    };
  }, []);

  // Trigger fixed-duration one-time entrance when ~30% of the section enters the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasRevealed) return;

    const checkThreshold = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const visibleHeight = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
      const requiredVisible = Math.min(rect.height * 0.3, vh * 0.45);
      if (rect.height > 0 && visibleHeight >= requiredVisible) {
        setHasRevealed(true);
        return true;
      }
      return false;
    };

    if (checkThreshold()) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.28)) {
            setHasRevealed(true);
            observer?.disconnect();
          }
        },
        { threshold: [0, 0.28, 0.35, 0.5] }
      );
      observer.observe(el);
    }

    const onScrollOrResize = () => {
      if (checkThreshold()) {
        document.removeEventListener('scroll', onScrollOrResize, true);
        window.removeEventListener('scroll', onScrollOrResize);
        window.removeEventListener('resize', onScrollOrResize);
      }
    };

    document.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    const rafId = window.requestAnimationFrame(checkThreshold);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      document.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [hasRevealed]);

  const handlePanelPointerMove = (e: PointerEvent<HTMLAnchorElement>, id: OccasionId) => {
    if (prefersReducedMotion || isTouchViewport || e.pointerType !== 'mouse') return;
    const frame = e.currentTarget.querySelector<HTMLElement>('[data-occasion-frame="true"]');
    const rect = (frame ?? e.currentTarget).getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawNx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const rawNy = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const nx = Math.max(-1, Math.min(1, rawNx));
    const ny = Math.max(-1, Math.min(1, rawNy));

    setPointerState({ id, nx, ny });
  };

  const handlePanelPointerEnter = (e: PointerEvent<HTMLAnchorElement>, id: OccasionId) => {
    if (prefersReducedMotion || isTouchViewport || e.pointerType !== 'mouse') return;
    setPointerState({ id, nx: 0, ny: 0 });
  };

  const handlePanelPointerLeave = () => {
    setPointerState({ id: null, nx: 0, ny: 0 });
  };

  const handlePanelClick = (e: MouseEvent<HTMLAnchorElement>, item: OccasionPanelItem) => {
    onSelectOccasion?.(item.id);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    if (onExploreOccasion) {
      e.preventDefault();
      onExploreOccasion(item.id, item.targetCategory);
      return;
    }
    const targetEl = document.getElementById('shop-diamonds');
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const activeHighlightId: OccasionId = pointerState.id ?? focusedId ?? 'wedding';

  return (
    <section
      ref={sectionRef}
      id="shop-by-occasion"
      aria-labelledby="shop-by-occasion-heading"
      data-occasion-revealed={hasRevealed ? 'true' : 'false'}
      data-occasion-active={activeHighlightId}
      className="relative z-20 w-full overflow-hidden bg-[#F6EFE4] text-[#0E1B38] select-none"
    >
      {/* Fixed Warm Champagne Plaster Backdrop with Broad Curved Shadow & Soft Center Spotlight */}
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(112deg, #E9D9C8 0%, #F2E7D8 25%, #F6EFE4 50%, #F3E8D8 82%, #EAE0D1 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 46% 68% at 50% 44%, rgba(255,251,245,0.72) 0%, rgba(246,239,228,0.22) 55%, rgba(226,208,188,0.18) 82%, transparent 100%)',
        }}
        className="pointer-events-none hidden md:block absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 84% 48% at 50% 42%, rgba(255,251,245,0.54) 0%, transparent 100%)',
        }}
        className="pointer-events-none md:hidden absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-transparent to-[#F6EFE4]/90 z-[0]"
      />

      <div className="relative z-10 max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-8 pt-9 sm:pt-11 lg:pt-13 pb-9 sm:pb-11 lg:pb-12">
        {/* Centered Editorial Heading: 8 px rise + short fade */}
        <h2
          id="shop-by-occasion-heading"
          style={{
            transitionDuration: prefersReducedMotion ? '0ms' : '420ms',
            transform:
              hasRevealed || prefersReducedMotion
                ? 'translate3d(0, 0px, 0)'
                : 'translate3d(0, 8px, 0)',
          }}
          className={`occasion-heading-reveal text-center font-serif font-normal text-[30px] sm:text-[36px] lg:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38] mb-5 sm:mb-7 lg:mb-8 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasRevealed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Shop by Occasion
        </h2>

        {/* Three Display-Window Panels */}
        <div className="grid grid-cols-2 md:grid-cols-[1fr_1.48fr_1fr] md:items-end gap-x-3.5 gap-y-5 sm:gap-x-5 lg:gap-x-6">
          {OCCASION_PANELS.map((panel, panelOrderIdx) => {
            const isCenter = Boolean(panel.isFeaturedCenter);
            const isHovered = pointerState.id === panel.id;
            const isFocused = focusedId === panel.id;
            const isHighlighted = activeHighlightId === panel.id;

            // Entrance timeline (desktop fixed timeline vs touch simple short fade & rise)
            let entranceTransform = 'translate3d(0, 0px, 0) scale(1)';
            let entranceDurationMs = 0;
            let entranceDelayMs = 0;
            let labelDelayMs = 0;

            if (!prefersReducedMotion) {
              if (isTouchViewport) {
                entranceDurationMs = 360;
                entranceDelayMs = isCenter ? 0 : panelOrderIdx === 0 ? 60 : 120;
                labelDelayMs = entranceDelayMs + 140;
                entranceTransform = hasRevealed
                  ? 'translate3d(0, 0px, 0)'
                  : 'translate3d(0, 10px, 0)';
              } else if (isCenter) {
                // Wedding arch enters first: 14 px upward + 0.985 -> 1 scale over 650 ms
                entranceDurationMs = 650;
                entranceDelayMs = 20;
                labelDelayMs = 450;
                entranceTransform = hasRevealed
                  ? 'translate3d(0, 0px, 0) scale(1)'
                  : 'translate3d(0, 14px, 0) scale(0.985)';
              } else {
                // Engagement & Anniversary start ~100 ms later: 12 px inward + 3 deg -> 0 deg flat (finishes < 720 ms)
                entranceDurationMs = 560;
                entranceDelayMs = 120;
                labelDelayMs = 470;
                const offsetX = panel.sideOffsetSign * 12;
                const rotZ = panel.sideOffsetSign * 3;
                entranceTransform = hasRevealed
                  ? 'translate3d(0, 0px, 0) rotate(0deg)'
                  : `translate3d(${offsetX}px, 0px, 0) rotate(${rotZ}deg)`;
              }
            }

            // Desktop pointer / keyboard focus 3D tilt (max ~2 deg) & inner image follow (max 4 px)
            let tiltRotateX = 0;
            let tiltRotateY = 0;
            let liftY = 0;
            let imgOffsetX = 0;
            let imgOffsetY = 0;
            let imgScale = 1;

            if (!prefersReducedMotion && !isTouchViewport) {
              if (isHovered) {
                tiltRotateY = +(pointerState.nx * 2).toFixed(2);
                tiltRotateX = +(-pointerState.ny * 1.6).toFixed(2);
                liftY = -4;
                imgOffsetX = +(pointerState.nx * 4).toFixed(2);
                imgOffsetY = +(pointerState.ny * 4).toFixed(2);
                imgScale = 1.022;
              } else if (isFocused) {
                tiltRotateX = 1.2;
                tiltRotateY = panel.sideOffsetSign * -1.1;
                liftY = -4;
                imgOffsetX = panel.sideOffsetSign * 2;
                imgOffsetY = -2;
                imgScale = 1.022;
              } else if (isCenter && pointerState.id === null && focusedId === null) {
                liftY = -2;
              }
            }

            const interactiveTiming = prefersReducedMotion
              ? 'none'
              : isHovered
              ? 'transform 140ms ease-out'
              : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';

            return (
              <div
                key={panel.id}
                style={{ perspective: '1100px' }}
                className={
                  isCenter
                    ? 'order-1 col-span-2 md:order-2 md:col-span-1'
                    : panel.id === 'engagement'
                    ? 'order-2 md:order-1'
                    : 'order-3 md:order-3'
                }
              >
                <a
                  href={panel.targetHref}
                  onClick={(e) => handlePanelClick(e, panel)}
                  onPointerEnter={(e) => handlePanelPointerEnter(e, panel.id)}
                  onPointerMove={(e) => handlePanelPointerMove(e, panel.id)}
                  onPointerLeave={handlePanelPointerLeave}
                  onFocus={() => setFocusedId(panel.id)}
                  onBlur={() => setFocusedId((cur) => (cur === panel.id ? null : cur))}
                  data-occasion-panel={panel.id}
                  data-occasion-highlighted={isHighlighted ? 'true' : 'false'}
                  className="group relative block focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#0E1B38] rounded-xs"
                >
                  {/* Entrance Layer: Fixed-Duration Timeline */}
                  <div
                    data-occasion-entrance={panel.id}
                    style={{
                      transformStyle: 'preserve-3d',
                      transitionDelay: `${entranceDelayMs}ms`,
                      transitionDuration: `${entranceDurationMs}ms`,
                      transform: entranceTransform,
                    }}
                    className={`occasion-reveal-item relative transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      hasRevealed ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {/* Distinct Layer 1: Soft Ground / Contact Shadow Separated Under Window Base */}
                    <div
                      aria-hidden="true"
                      style={{
                        transform: `translateZ(-14px) scaleX(${isHovered || isFocused ? 1.03 : 1})`,
                        transitionDuration: prefersReducedMotion ? '0ms' : '280ms',
                      }}
                      className={`pointer-events-none absolute -bottom-2.5 inset-x-[7%] h-5 rounded-full blur-[7px] transition-[opacity,transform] ease-out z-[0] ${
                        isHovered || isFocused
                          ? 'bg-[#1D1208]/20'
                          : isCenter
                          ? 'bg-[#1D1208]/14'
                          : 'bg-[#1D1208]/10'
                      }`}
                    />

                    {/* Distinct Layer 2: Clipped Display Window Frame with <= 2 deg 3D Tilt */}
                    <div
                      data-occasion-frame="true"
                      style={{
                        transform: `rotateX(${tiltRotateX}deg) rotateY(${tiltRotateY}deg) translate3d(0, ${liftY}px, 0)`,
                        transition: interactiveTiming,
                      }}
                      className={`occasion-window-tilt relative w-full overflow-hidden bg-[#EDE1D1] z-[2] ${
                        isCenter
                          ? 'occasion-arch-mask h-[232px] sm:h-[296px] md:h-[316px] lg:h-[404px] rounded-t-[999px] shadow-[0_12px_30px_rgba(30,20,10,0.11)]'
                          : 'h-[168px] sm:h-[220px] md:h-[234px] lg:h-[302px] shadow-[0_8px_22px_rgba(30,20,10,0.08)]'
                      }`}
                    >
                      {/* Distinct Layer 2a: Inner Parallax Photo (follows cursor max 4 px inside clipped frame) */}
                      <div
                        data-occasion-parallax={panel.id}
                        style={{
                          transform: `translate3d(${imgOffsetX}px, ${imgOffsetY}px, 0) scale(${imgScale})`,
                          transition: interactiveTiming,
                        }}
                        className="occasion-window-parallax w-full h-full"
                      >
                        <img
                          src={panel.sceneSrc}
                          alt={panel.sceneAlt}
                          loading="eager"
                          decoding="sync"
                          style={buildCropStyle(panel.crop)}
                          className="occasion-photo-crop w-full h-full object-cover block pointer-events-none select-none"
                        />
                      </div>

                      {/* Recessed Window Edge Inner Shadow Separating Frame from Photograph */}
                      <div
                        aria-hidden="true"
                        style={{
                          boxShadow: 'inset 0 2px 10px rgba(24,14,6,0.12)',
                        }}
                        className={`pointer-events-none absolute inset-0 z-[3] ${
                          isCenter ? 'rounded-t-[999px]' : ''
                        }`}
                      />

                      {/* Warm Directional Highlight on Active / Focused / Default Wedding Panel */}
                      <div
                        aria-hidden="true"
                        style={{
                          background: `radial-gradient(ellipse 74% 66% at ${
                            isHovered ? 50 + pointerState.nx * 24 : 26
                          }% ${
                            isHovered ? 45 + pointerState.ny * 20 : 24
                          }%, rgba(255,250,242,0.34) 0%, rgba(255,248,236,0.09) 54%, transparent 82%)`,
                          transitionDuration: prefersReducedMotion ? '0ms' : '260ms',
                        }}
                        className={`pointer-events-none absolute inset-0 z-[4] transition-opacity ease-out ${
                          isHovered || isFocused
                            ? 'opacity-100'
                            : isCenter && pointerState.id === null && focusedId === null
                            ? 'opacity-45'
                            : 'opacity-0'
                        }`}
                      />

                      {/* Single Champagne Light Sweep Across Wedding Arch as It Settles (700 ms fade out) */}
                      {isCenter && hasRevealed && !prefersReducedMotion && (
                        <div
                          aria-hidden="true"
                          style={{
                            animationDelay: '260ms',
                            background:
                              'linear-gradient(110deg, transparent 22%, rgba(255,251,244,0.46) 48%, rgba(255,248,236,0.14) 58%, transparent 76%)',
                          }}
                          className="occasion-wedding-sweep pointer-events-none absolute inset-y-0 -inset-x-1/2 z-[5]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Labels & Arrows Settling Cleanly Beneath the Panels */}
                  <div
                    data-occasion-label-row={panel.id}
                      style={{
                        transitionDelay: `${labelDelayMs}ms`,
                        transitionDuration: prefersReducedMotion ? '0ms' : '280ms',
                        transform:
                          hasRevealed || prefersReducedMotion
                            ? 'translate3d(0, 0px, 0)'
                            : 'translate3d(0, 6px, 0)',
                      }}
                    className={`occasion-label-reveal pt-3 sm:pt-3.5 flex flex-col items-center transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      hasRevealed ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-serif font-normal text-[18px] sm:text-[21px] lg:text-[24px] leading-none tracking-[-0.01em] text-[#0E1B38]">
                      <span>{panel.label}</span>
                      <ArrowUpRight
                        style={{
                          transform:
                            !prefersReducedMotion && (isHovered || isFocused)
                              ? 'translate3d(3px, -3px, 0)'
                              : 'translate3d(0, 0, 0)',
                          transitionDuration: prefersReducedMotion ? '0ms' : '260ms',
                        }}
                        className="occasion-arrow-slide w-4 h-4 text-[#0E1B38]/85 transition-transform ease-[cubic-bezier(0.22,1,0.36,1)]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>

                    <span
                      aria-hidden="true"
                      data-occasion-underline={panel.id}
                      style={{
                        transitionDuration: prefersReducedMotion ? '0ms' : '260ms',
                      }}
                      className={`mt-2 h-[1.5px] w-11 sm:w-13 bg-[#0E1B38] transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isHighlighted
                          ? 'opacity-100 scale-x-100'
                          : 'opacity-0 scale-x-50'
                      }`}
                    />
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
