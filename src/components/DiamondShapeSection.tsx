import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { DiamondShapeFilter } from '../data/diamondCatalog';

const diamondOvalImg = '/images/shapes/diamond-oval.png';
const diamondMarquiseImg = '/images/shapes/diamond-marquise.png';
const diamondEmeraldImg = '/images/shapes/diamond-emerald.png';
const diamondRoundImg = '/images/shapes/diamond-round.png';
const diamondPearImg = '/images/shapes/diamond-pear.png';
const diamondHeartImg = '/images/shapes/diamond-heart.png';
const goldPaveBandImg = '/images/shapes/gold-pave-band.png';

export type DiamondCutShapeId = 'oval' | 'marquise' | 'emerald' | 'round' | 'pear' | 'heart';

interface DiamondCutConfig {
  id: DiamondCutShapeId;
  label: string;
  headline: string;
  definition: string;
  image: string;
  slotAngleDeg: number;
  wheelTiltDeg: number;
  centerTiltDeg: number;
  sizeClass: string;
  activeScale: number;
}

const DIAMOND_CUTS: DiamondCutConfig[] = [
  {
    id: 'oval',
    label: 'Oval',
    headline: 'The Oval Cut',
    definition: 'An elongated silhouette with softly rounded ends.',
    image: diamondOvalImg,
    slotAngleDeg: 180,
    wheelTiltDeg: 0,
    centerTiltDeg: 0,
    sizeClass: 'w-[46px] sm:w-[56px] md:w-[62px] lg:w-[70px] xl:w-[76px]',
    activeScale: 1.22,
  },
  {
    id: 'marquise',
    label: 'Marquise',
    headline: 'The Marquise Cut',
    definition: 'A slender tapered form with pointed ends that lengthens the hand.',
    image: diamondMarquiseImg,
    slotAngleDeg: 240,
    wheelTiltDeg: -38,
    centerTiltDeg: 90,
    sizeClass: 'w-[52px] sm:w-[64px] md:w-[70px] lg:w-[78px] xl:w-[86px]',
    activeScale: 1.22,
  },
  {
    id: 'emerald',
    label: 'Emerald',
    headline: 'The Emerald Cut',
    definition: 'Long architectural step-facets that highlight clear, mirror-like light.',
    image: diamondEmeraldImg,
    slotAngleDeg: 300,
    wheelTiltDeg: 34,
    centerTiltDeg: 0,
    sizeClass: 'w-[48px] sm:w-[60px] md:w-[66px] lg:w-[74px] xl:w-[82px]',
    activeScale: 1.22,
  },
  {
    id: 'round',
    label: 'Round',
    headline: 'The Round Brilliant',
    definition: 'Fifty-eight symmetrical facets arranged for even, bright return.',
    image: diamondRoundImg,
    slotAngleDeg: 0,
    wheelTiltDeg: 0,
    centerTiltDeg: 0,
    sizeClass: 'w-[48px] sm:w-[60px] md:w-[66px] lg:w-[74px] xl:w-[82px]',
    activeScale: 1.22,
  },
  {
    id: 'pear',
    label: 'Pear',
    headline: 'The Pear Cut',
    definition: 'A rounded brilliant base tapering smoothly into a crisp point.',
    image: diamondPearImg,
    slotAngleDeg: 60,
    wheelTiltDeg: -72,
    centerTiltDeg: 0,
    sizeClass: 'w-[46px] sm:w-[56px] md:w-[62px] lg:w-[70px] xl:w-[76px]',
    activeScale: 1.22,
  },
  {
    id: 'heart',
    label: 'Heart',
    headline: 'The Heart Cut',
    definition: 'Twin symmetrical lobes carved to meet at a balanced point.',
    image: diamondHeartImg,
    slotAngleDeg: 120,
    wheelTiltDeg: 20,
    centerTiltDeg: 0,
    sizeClass: 'w-[48px] sm:w-[60px] md:w-[66px] lg:w-[74px] xl:w-[82px]',
    activeScale: 1.22,
  },
];

// Mid-track radius across the champagne wheel donut ring
const TRACK_RADIUS_PCT = 38.3;
const MOUNT_LEFT_PCT = 50 - TRACK_RADIUS_PCT;

interface DiamondShapeSectionProps {
  onExploreRings?: (shape?: Exclude<DiamondShapeFilter, 'all'>) => void;
}

export function DiamondShapeSection({ onExploreRings }: DiamondShapeSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [rotationSteps, setRotationSteps] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleSelectShape = (nextIndex: number) => {
    const total = DIAMOND_CUTS.length;
    const normalizedNext = ((nextIndex % total) + total) % total;
    if (normalizedNext === selectedIndex) {
      const stepNext = (selectedIndex + 1) % total;
      setSelectedIndex(stepNext);
      setRotationSteps((prev) => prev - 1);
      return;
    }

    let delta = normalizedNext - selectedIndex;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    setSelectedIndex(normalizedNext);
    setRotationSteps((prev) => prev - delta);
  };

  const handleExploreRingsClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (onExploreRings) {
      e.preventDefault();
      onExploreRings(activeShape.id);
    }
  };

  const activeShape = DIAMOND_CUTS[selectedIndex];
  const wheelAngleDeg = rotationSteps * 60;

  return (
    <section
      id="stone-shape"
      aria-labelledby="stone-shape-heading"
      style={{
        background:
          'linear-gradient(128deg, #05112B 0%, #081A3D 46%, #0B204A 86%, #071738 100%)',
      }}
      className="relative z-10 w-full md:h-[470px] lg:h-[540px] xl:h-[590px] overflow-hidden select-none text-[#EAD7BA]"
    >
      {/* Restrained Cool Blue Radial Glow Behind Right-Cropped Wheel */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle, rgba(66,132,235,0.24) 0%, rgba(36,84,176,0.10) 52%, rgba(8,26,61,0) 76%)',
        }}
        className="pointer-events-none hidden md:block absolute right-[-80px] lg:right-[-90px] xl:right-[-70px] top-1/2 -translate-y-1/2 w-[540px] h-[540px] z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle, rgba(66,132,235,0.22) 0%, rgba(36,84,176,0.08) 54%, rgba(8,26,61,0) 78%)',
        }}
        className="pointer-events-none md:hidden absolute right-[-60px] bottom-6 w-[360px] h-[360px] z-[0]"
      />

      <div className="relative z-10 w-full h-full max-w-[1920px] mx-auto flex flex-col md:block">
        {/* Left Column: Active Shape Name, Description, Synced Shape Selector, and Rings CTA */}
        <div className="relative md:absolute md:inset-y-0 md:left-0 z-[25] w-full md:w-[46%] lg:w-[45%] flex flex-col justify-center px-5 sm:px-8 lg:px-12 xl:pl-[calc(max(3rem,(100%-1380px)/2+3rem))] pt-8 pb-3 md:py-0">
          <div className="max-w-[440px]">
            <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#C8A265] font-medium">
              Diamond Shapes
            </p>

            <div
              key={activeShape.id}
              aria-live="polite"
              className="mt-2.5 shape-stone-enter min-h-[112px] sm:min-h-[120px]"
            >
              <h2
                id="stone-shape-heading"
                className="font-serif font-normal text-[32px] sm:text-[38px] lg:text-[44px] leading-[1.06] tracking-[-0.015em] text-[#F5EAD6]"
              >
                {activeShape.headline}
              </h2>

              <p className="mt-2.5 font-sans-clean font-normal text-[14px] sm:text-[15px] leading-[1.56] text-[#D7DFEC]/90 max-w-[36ch]">
                {activeShape.definition}
              </p>
            </div>

            {/* Synced Shape Tabs (Accessible across all breakpoints including clipped cuts) */}
            <div
              role="tablist"
              aria-label="Select diamond shape"
              className="mt-5 flex flex-wrap items-center gap-2"
            >
              {DIAMOND_CUTS.map((cut, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={cut.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectShape(idx)}
                    className={`px-3 py-1.5 rounded-full text-[12.5px] font-sans-clean border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792] ${
                      isSelected
                        ? 'bg-[#EAD7BD] text-[#05112B] border-[#EAD7BD] font-semibold'
                        : 'bg-transparent text-[#D7DFEC] border-white/20 hover:border-[#C8A265] hover:text-[#F5EAD6]'
                    }`}
                  >
                    {cut.label}
                  </button>
                );
              })}
            </div>

            {/* Existing Collection CTA */}
            <a
              href={`/collection?category=rings&shape=${activeShape.id}`}
              onClick={handleExploreRingsClick}
              className="mt-6 inline-flex items-center gap-2 font-sans-clean text-[13.5px] font-medium text-[#F5EAD6] hover:text-[#E6C792] border-b border-[#C8A265]/75 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C792] rounded-xs"
            >
              <span>Explore Diamond Rings</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right Wheel Composition Box (~73% visible, right ~27% lightly hidden past right edge) */}
        <div className="relative w-full h-[350px] sm:h-[415px] md:h-full">
          <div className="absolute top-1/2 -translate-y-1/2 right-[-88px] sm:right-[-104px] md:right-[-114px] lg:right-[-132px] xl:right-[-146px] w-[330px] sm:w-[390px] md:w-[420px] lg:w-[490px] xl:w-[540px] aspect-square">
            <div className="relative w-full h-full">
              {/* Champagne Circular Track Ring */}
              <div
                style={{ transform: `rotate(${wheelAngleDeg}deg)` }}
                className={`pointer-events-none absolute inset-0 z-[5] ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
                aria-hidden="true"
              >
                <div className="w-full h-full rounded-full border-[78px] sm:border-[92px] md:border-[98px] lg:border-[115px] xl:border-[126px] border-[#EAD7BD] shadow-[0_0_36px_rgba(4,10,26,0.35)]" />
              </div>

              {/* Clean Gold Pavé Band Seat at 9 o'clock (Zero Competing Typography) */}
              <div
                className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] w-[26%]"
                style={{ left: `${MOUNT_LEFT_PCT}%` }}
                aria-hidden="true"
              >
                <div className="relative translate-y-[4px] sm:translate-y-[5px] lg:translate-y-[6px]">
                  <img
                    src={goldPaveBandImg}
                    alt=""
                    loading="eager"
                    decoding="async"
                    className="relative z-[12] w-full h-[12px] sm:h-[14px] md:h-[15px] lg:h-[17px] xl:h-[19px] object-fill block drop-shadow-[0_6px_12px_rgba(4,10,24,0.55)]"
                  />
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[14] w-[42%] h-[16px] sm:h-[20px] lg:h-[24px] rounded-full pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(18,11,2,0.55) 0%, rgba(18,11,2,0.18) 52%, rgba(18,11,2,0) 76%)',
                    }}
                  />
                </div>
              </div>

              {/* All 6 Interactive Diamond Cuts Inside Circular Orbit */}
              <div
                style={{ transform: `rotate(${wheelAngleDeg}deg)` }}
                className={`pointer-events-none absolute inset-0 z-[20] ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
              >
                {DIAMOND_CUTS.map((cut, idx) => {
                  const rad = (cut.slotAngleDeg * Math.PI) / 180;
                  const leftPct = 50 + TRACK_RADIUS_PCT * Math.cos(rad);
                  const topPct = 50 + TRACK_RADIUS_PCT * Math.sin(rad);
                  const isSelected = idx === selectedIndex;
                  const stoneAngleDeg = isSelected ? cut.centerTiltDeg : cut.wheelTiltDeg;
                  const visualScale = isSelected ? cut.activeScale : 1;

                  return (
                    <button
                      key={cut.id}
                      type="button"
                      onClick={() => handleSelectShape(idx)}
                      aria-pressed={isSelected}
                      aria-label={
                        isSelected
                          ? `${cut.label} diamond shape active — click to advance`
                          : `Select ${cut.label} diamond shape`
                      }
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 sm:p-2 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6EE]"
                    >
                      <span
                        style={{ transform: `rotate(${-wheelAngleDeg}deg)` }}
                        className={`block ${
                          prefersReducedMotion
                            ? ''
                            : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                        }`}
                      >
                        <span
                          className={`block ${
                            prefersReducedMotion
                              ? ''
                              : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                          } ${
                            isSelected
                              ? 'translate-y-[4px] sm:translate-y-[5px] lg:translate-y-[6px]'
                              : 'group-hover:scale-108'
                          }`}
                        >
                          <img
                            src={cut.image}
                            alt={`${cut.label} diamond cut`}
                            loading="eager"
                            decoding="async"
                            style={{
                              transform: `rotate(${stoneAngleDeg}deg) scale(${visualScale})`,
                            }}
                            className={`${cut.sizeClass} max-w-none h-auto object-contain ${
                              prefersReducedMotion
                                ? ''
                                : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                            } ${
                              isSelected
                                ? 'drop-shadow-[0_10px_18px_rgba(4,10,24,0.52)]'
                                : 'drop-shadow-[0_6px_12px_rgba(10,18,38,0.28)]'
                            }`}
                          />
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
