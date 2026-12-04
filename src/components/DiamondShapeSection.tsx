import { useEffect, useState } from 'react';
import diamondOvalImg from '../assets/Shape-section/diamond-oval.png';
import diamondMarquiseImg from '../assets/Shape-section/diamond-marquise.png';
import diamondEmeraldImg from '../assets/Shape-section/diamond-emerald.png';
import diamondRoundImg from '../assets/Shape-section/diamond-round.png';
import diamondPearImg from '../assets/Shape-section/diamond-pear.png';
import diamondHeartImg from '../assets/Shape-section/diamond-heart.png';
import goldPaveBandImg from '../assets/Shape-section/gold-pave-band.png';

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
  // Widths calibrated per PNG fill ratio so every cut renders at uniform luxury carat presence
  sizeClass: string;
  activeScale: number;
}

const DIAMOND_CUTS: DiamondCutConfig[] = [
  {
    id: 'oval',
    label: 'Oval',
    headline: 'The Oval Cut',
    definition:
      'An elongated brilliant silhouette that gracefully lengthens the finger while radiating fluid light from crown to tip.',
    image: diamondOvalImg,
    slotAngleDeg: 180,
    wheelTiltDeg: 0,
    centerTiltDeg: 0,
    sizeClass: 'w-[56px] sm:w-[76px] lg:w-[90px] xl:w-[96px]',
    activeScale: 1.20,
  },
  {
    id: 'marquise',
    label: 'Marquise',
    headline: 'The Marquise Cut',
    definition:
      'Tapered to poised points at either end in a regal navette form, prized for stately presence and generous surface spread.',
    image: diamondMarquiseImg,
    slotAngleDeg: 240,
    wheelTiltDeg: -38,
    centerTiltDeg: 90, // Rotates upright into vertical solitaire alignment forming "O"
    sizeClass: 'w-[66px] sm:w-[88px] lg:w-[104px] xl:w-[112px]',
    activeScale: 1.20,
  },
  {
    id: 'emerald',
    label: 'Emerald',
    headline: 'The Emerald Cut',
    definition:
      'Shaped with open architectural step-facets that reward crystal clarity with rhythmic, mirror-like flashes of light.',
    image: diamondEmeraldImg,
    slotAngleDeg: 300,
    wheelTiltDeg: 34,
    centerTiltDeg: 0,
    sizeClass: 'w-[60px] sm:w-[82px] lg:w-[96px] xl:w-[104px]',
    activeScale: 1.20,
  },
  {
    id: 'round',
    label: 'Round',
    headline: 'The Round Brilliant',
    definition:
      'Symmetrically faceted across 58 proportions to maximise white brilliance, prismatic fire, and timeless equilibrium.',
    image: diamondRoundImg,
    slotAngleDeg: 0,
    wheelTiltDeg: 0,
    centerTiltDeg: 0,
    sizeClass: 'w-[60px] sm:w-[82px] lg:w-[96px] xl:w-[104px]',
    activeScale: 1.20, // Heroic solitaire round scale when seated in the centre ring mount
  },
  {
    id: 'pear',
    label: 'Pear',
    headline: 'The Pear Cut',
    definition:
      'A luminous teardrop contour balancing a rounded brilliant base with a delicate tapering point for graceful drape.',
    image: diamondPearImg,
    slotAngleDeg: 60,
    wheelTiltDeg: -72,
    centerTiltDeg: 0,
    sizeClass: 'w-[56px] sm:w-[76px] lg:w-[90px] xl:w-[96px]',
    activeScale: 1.20,
  },
  {
    id: 'heart',
    label: 'Heart',
    headline: 'The Heart Cut',
    definition:
      'Balanced into twin symmetrical curves meeting a crisp point—a celebratory emblem of devotion carved in diamond light.',
    image: diamondHeartImg,
    slotAngleDeg: 120,
    wheelTiltDeg: 20,
    centerTiltDeg: 0,
    sizeClass: 'w-[60px] sm:w-[82px] lg:w-[96px] xl:w-[104px]',
    activeScale: 1.20,
  },
];

// Mid-track radius across the champagne wheel donut ring
const TRACK_RADIUS_PCT = 38.3;
const MOUNT_LEFT_PCT = 50 - TRACK_RADIUS_PCT;

export function DiamondShapeSection() {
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
      // Clicking the active center diamond smoothly cycles to the next shape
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

  const activeShape = DIAMOND_CUTS[selectedIndex];
  const wheelAngleDeg = rotationSteps * 60;

  return (
    <section
      id="four-cs"
      aria-label="Choose your stone shape"
      style={{
        background:
          'linear-gradient(128deg, #05112B 0%, #081A3D 46%, #0D2450 86%, #091B3F 100%)',
      }}
      className="relative z-10 w-full md:h-[580px] lg:h-[660px] xl:h-[700px] overflow-hidden select-none text-[#EAD7BA]"
    >
      <div id="stone-shape" className="sr-only" aria-hidden="true" />

      <div className="relative w-full h-full max-w-[1920px] mx-auto flex flex-col md:block">
        {/* Left Editorial Shape Definition Panel (stacked above wheel on mobile, calmly centered on desktop left) */}
        <div className="relative md:absolute md:inset-y-0 md:left-0 z-[25] w-full md:w-[40%] lg:w-[41%] flex flex-col justify-center px-6 sm:px-10 md:pl-8 lg:pl-[5%] xl:pl-[6%] pt-10 pb-2 md:py-0">
          <div
            key={activeShape.id}
            aria-live="polite"
            className="max-w-[380px] lg:max-w-[420px] shape-stone-enter"
          >
            <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.22em] text-[#C8A265] font-medium">
              Diamond Cut Guide
            </p>

            <h2 className="mt-2 font-serif font-normal text-[34px] sm:text-[40px] lg:text-[46px] xl:text-[50px] leading-[1.06] tracking-[-0.01em] text-[#F5EAD6]">
              {activeShape.headline}
            </h2>

            <div className="w-10 h-[1.5px] bg-[#C8A265]/75 my-3.5" aria-hidden="true" />

            <p className="font-sans-clean font-normal text-[14px] sm:text-[14.5px] lg:text-[15.5px] leading-[1.65] text-[#D7DFEC]/90 max-w-[36ch]">
              {activeShape.definition}
            </p>
          </div>

          {/* Discreet synced cut pills allowing instant selection alongside clicking stones on the wheel */}
          <div
            role="tablist"
            aria-label="Select diamond shape"
            className="mt-5 sm:mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 max-w-[390px]"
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
                  className={`relative pb-1 text-[12px] sm:text-[12.5px] font-sans-clean tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792] rounded-xs ${isSelected
                    ? 'text-[#F5EAD6] font-semibold'
                    : 'text-[#C8D1E2]/65 hover:text-[#EAD7BA]'
                    }`}
                >
                  <span>{cut.label}</span>
                  {isSelected && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C8A265]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Wheel Composition Box */}
        <div className="relative w-full h-[380px] sm:h-[490px] md:h-full">
          <div className="absolute top-1/2 -translate-y-1/2 right-[-84px] sm:right-[-120px] md:right-[-134px] lg:right-[-160px] xl:right-[-148px] w-[350px] sm:w-[460px] md:w-[490px] lg:w-[590px] xl:w-[630px] aspect-square">
            {/* Subtle low-contrast Lalithaa watermark centered inside the dark hollow circle */}
            <div
              className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
              aria-hidden="true"
            >
              <img
                src="/lalithaa_logo.svg"
                alt=""
                loading="lazy"
                decoding="async"
                style={{ filter: 'brightness(0) invert(1)' }}
                className="w-[34%] h-auto opacity-[0.05]"
              />
            </div>

            {/* LAYER 1 (z-5): Separate Champagne Cream Circle Track */}
            <div
              style={{ transform: `rotate(${wheelAngleDeg}deg)` }}
              className={`pointer-events-none absolute inset-0 z-[5] ${prefersReducedMotion
                ? ''
                : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
              aria-hidden="true"
            >
              <div className="w-full h-full rounded-full border-[84px] sm:border-[118px] lg:border-[145px] xl:border-[154px] border-[#EAD7BD] shadow-[0_0_38px_rgba(4,10,26,0.35)]" />
            </div>

            {/* LAYER 2 (z-12): Separate Transparent Horizontal Gold Pavé Ring Band (no background) + Tight Split Typography */}
            <div
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] w-[26.5%]"
              style={{ left: `${MOUNT_LEFT_PCT}%` }}
            >
              {/* Separate transparent gold pavé diamond band + contact shadow sharing exact center offset */}
              <div className="relative z-[12] translate-y-[5px] sm:translate-y-[7px] lg:translate-y-[9px]">
                <img
                  src={goldPaveBandImg}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="relative z-[12] w-full h-[14px] sm:h-[18px] lg:h-[21px] xl:h-[23px] object-fill block drop-shadow-[0_6px_12px_rgba(4,10,24,0.55)]"
                />

                {/* Subtle setting seat contact shadow centered directly on the gold band */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[14] w-[42%] h-[18px] sm:h-[24px] lg:h-[28px] rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(18,11,2,0.58) 0%, rgba(18,11,2,0.2) 52%, rgba(18,11,2,0) 76%)',
                  }}
                />
              </div>

              {/* Left copy directly touching left shoulder of gold ring band: "Choose your" + "ST" */}
              <div
                aria-hidden="true"
                className="absolute right-full mr-[3px] sm:mr-[4px] top-1/2 -translate-y-1/2 z-[15]"
              >
                <span className="absolute bottom-full mb-1 sm:mb-1.5 left-0 font-sans-clean font-normal text-[11px] sm:text-[15px] lg:text-[18px] leading-none text-[#EAD7BA] whitespace-nowrap">
                  Choose your
                </span>
                <span className="block font-serif font-normal text-[40px] sm:text-[58px] lg:text-[74px] xl:text-[80px] leading-[0.82] tracking-[0.01em] text-[#EAD7BA]">
                  ST
                </span>
              </div>

              {/* Right copy inside hollow circle right beside gold ring band: "NE" + "SHAPE?" */}
              <div
                aria-hidden="true"
                className="absolute left-full ml-[4px] sm:ml-[5px] top-1/2 -translate-y-1/2 z-[15]"
              >
                <span className="block font-serif font-normal text-[40px] sm:text-[58px] lg:text-[74px] xl:text-[80px] leading-[0.82] tracking-[0.01em] text-[#EAD7BA]">
                  NE
                </span>
                <span className="absolute top-full mt-1 sm:mt-1.5 left-0 font-sans-clean font-normal text-[16px] sm:text-[23px] lg:text-[30px] xl:text-[32px] leading-none tracking-[0.06em] uppercase text-[#EAD7BA] whitespace-nowrap">
                  SHAPE?
                </span>
              </div>
            </div>

            {/* LAYER 3 (z-20): All 6 Interactive Diamond Cuts Seated ABOVE Cream Circle & Gold Band */}
            <div
              style={{ transform: `rotate(${wheelAngleDeg}deg)` }}
              className={`pointer-events-none absolute inset-0 z-[20] ${prefersReducedMotion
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
                        ? `${cut.label} diamond shape active — click to cycle next diamond shape`
                        : `Choose ${cut.label} diamond shape`
                    }
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 p-2 sm:p-3 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6EE]"
                  >
                    {/* Counter-rotate back to true screen X/Y axes regardless of wheel rotation */}
                    <span
                      style={{ transform: `rotate(${-wheelAngleDeg}deg)` }}
                      className={`block ${prefersReducedMotion
                        ? ''
                        : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                        }`}
                    >
                      {/* Screen-space vertical offset matching gold band center to the sub-pixel */}
                      <span
                        className={`block ${prefersReducedMotion
                          ? ''
                          : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                          } ${isSelected
                            ? 'translate-y-[5px] sm:translate-y-[7px] lg:translate-y-[9px]'
                            : 'group-hover:scale-108'
                          }`}
                      >
                        <img
                          src={cut.image}
                          alt={`${cut.label} diamond cut`}
                          loading="lazy"
                          decoding="async"
                          style={{
                            transform: `rotate(${stoneAngleDeg}deg) scale(${visualScale})`,
                          }}
                          className={`${cut.sizeClass} max-w-none h-auto object-contain ${prefersReducedMotion
                            ? ''
                            : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                            } ${isSelected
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

      {/* Screen-reader live region announcing active diamond shape */}
      <div className="sr-only" aria-live="polite">
        Selected diamond stone shape: {activeShape.label}
      </div>
    </section>
  );
}
