import { useEffect, useRef, useState } from 'react';

import crownMacroImg from '../../Lalithaa-Solitaire-Scroll-Kit/crown.png';
import tweezersDiamondImg from '../../Section-4/image copy 2.png';
import ringCloseUpImg from '../../section-3/image copy 2.png';

export type FourCKey = 'cut' | 'colour' | 'clarity' | 'carat';

interface FourCSpec {
  id: FourCKey;
  label: string;
  headline: string;
  gradeFocus: string;
  description: string;
  detailNote: string;
  image: string;
  isCutout: boolean;
  alt: string;
}

const FOUR_CS: FourCSpec[] = [
  {
    id: 'cut',
    label: 'Cut',
    headline: 'Proportioned for Brilliance',
    gradeFocus: 'Symmetry, facet angles & fire',
    description:
      'Cut determines how effortlessly a diamond gathers daylight and returns it as white brilliance and prismatic fire. Precision facet alignment lets light dance across the crown even in soft interior light.',
    detailNote:
      'Each solitaire stone is selected for balanced table, crown, and pavilion geometry.',
    image: crownMacroImg,
    isCutout: true,
    alt: 'Close-up of a round brilliant solitaire crown showing symmetrical facet reflections',
  },
  {
    id: 'colour',
    label: 'Colour',
    headline: 'Evaluated by Absence of Tint',
    gradeFocus: 'Graded face-down under neutral daylight',
    description:
      'True white diamonds allow light to pass unobstructed without warm yellow undertones. Our diamond buyers pair near-colourless stones side by side so necklaces and earrings match seamlessly in luminosity.',
    detailNote:
      'Colour grading is assessed under calibrated neutral viewing conditions prior to setting.',
    image: ringCloseUpImg,
    isCutout: false,
    alt: 'Warm studio close-up of a near-colourless solitaire diamond ring and pavé band',
  },
  {
    id: 'clarity',
    label: 'Clarity',
    headline: 'Clean Light Path Under Magnification',
    gradeFocus: 'Inspected at 10× gemologist magnification',
    description:
      'Every natural diamond carries tiny internal birthmarks called inclusions. Selecting eye-clean stones ensures unobstructed light travel through the table while keeping natural crystal character intact.',
    detailNote:
      'Tweezers and 10× loupe inspection precedes every prong setting step on the bench.',
    image: tweezersDiamondImg,
    isCutout: false,
    alt: 'Loose round brilliant diamond held in jeweller tweezers during close clarity inspection',
  },
  {
    id: 'carat',
    label: 'Carat',
    headline: 'Weight Paired with Proportion',
    gradeFocus: 'Carat mass & crown presence (illustrative guide)',
    description:
      'Carat measures a diamond’s physical weight, where one carat equals 0.20 grams—yet visual presence depends equally on cut spread. We guide you toward balanced proportions rather than weight alone.',
    detailNote:
      'Illustrative visual guide only—request physical millimeter specifications and grading certificates in store.',
    image: crownMacroImg,
    isCutout: true,
    alt: 'Illustrative diamond crown composition comparing visual presence and carat proportion',
  },
];

const FOUR_C_BY_ID: Record<FourCKey, FourCSpec> = Object.fromEntries(
  FOUR_CS.map((item) => [item.id, item])
) as Record<FourCKey, FourCSpec>;

export function DiamondFourCsSection() {
  const [activeC, setActiveC] = useState<FourCKey>('cut');
  const [fading, setFading] = useState(false);
  const timerRef = useRef<number | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const selectC = (nextC: FourCKey) => {
    if (nextC === activeC) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (prefersReducedMotion) {
      setActiveC(nextC);
      setFading(false);
      return;
    }

    setFading(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setActiveC(nextC);
      setFading(false);
    }, 150);
  };

  const current = FOUR_C_BY_ID[activeC];

  return (
    <section
      id="four-cs"
      aria-labelledby="four-cs-heading"
      className="relative z-10 w-full bg-[#FAF6ED] text-[#0E1B38] border-t border-[#E1D4BF] py-14 sm:py-18 lg:py-22 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-[4.5%]">
        <div className="grid grid-cols-1 lg:grid-cols-[44fr_56fr] gap-8 lg:gap-14 items-center">
          {/* Left Column: Heading, Tabs & Transitioning Explanation Copy */}
          <div>
            <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.2em] text-[#8A6836] mb-3">
              Diamond Knowledge · Certified Selection
            </p>

            <h2
              id="four-cs-heading"
              className="font-serif font-normal text-[36px] sm:text-[44px] lg:text-[50px] leading-[1.03] tracking-[-0.015em] text-[#0E1B38]"
            >
              The 4Cs of a Diamond
            </h2>

            <p className="mt-3 font-sans-clean text-[14.5px] sm:text-[15px] leading-[1.6] text-[#28334A]/85 max-w-[44ch]">
              Four quiet benchmarks determine how a natural diamond catches daylight and holds its value across generations.
            </p>

            {/* Cut / Colour / Clarity / Carat Tabs */}
            <div
              role="tablist"
              aria-label="The 4Cs of a diamond"
              className="mt-7 flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-[#D8CBB8]"
            >
              {FOUR_CS.map((item) => {
                const selected = activeC === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectC(item.id)}
                    className={`relative pb-3 pt-1 text-[14.5px] sm:text-[15.5px] font-sans-clean transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs ${
                      selected
                        ? 'text-[#0E1B38] font-semibold'
                        : 'text-[#0E1B38]/68 hover:text-[#0E1B38] font-normal'
                    }`}
                  >
                    <span>{item.label}</span>
                    {selected && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C8A265]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Transitioning Copy Panel */}
            <div
              aria-live="polite"
              className={`mt-6 min-h-[165px] ${
                prefersReducedMotion ? '' : 'transition-opacity duration-200 ease-out'
              } ${fading ? 'opacity-0' : 'opacity-100'}`}
            >
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.16em] text-[#8A6836] font-medium">
                {current.gradeFocus}
              </p>

              <h3 className="mt-1.5 font-serif font-normal text-[25px] sm:text-[28px] leading-[1.15] text-[#0E1B38]">
                {current.headline}
              </h3>

              <p className="mt-2.5 font-sans-clean text-[14.5px] sm:text-[15px] leading-[1.65] text-[#1A2644]/90 max-w-[48ch]">
                {current.description}
              </p>

              <p className="mt-4 pt-3.5 border-t border-[#E5DAC6] font-sans-clean text-[12px] text-[#5B4D3C] italic max-w-[48ch]">
                {current.detailNote}
              </p>
            </div>
          </div>

          {/* Right Column: Photo-Led Studio Close-Up Panel */}
          <div className="relative rounded-[14px] overflow-hidden border border-[#DFD2C0] bg-gradient-to-br from-[#F4ECDF] via-[#EFE3D0] to-[#E6D6BE] shadow-[0_14px_34px_rgba(14,27,56,0.06)] aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center">
            <div
              className={`w-full h-full flex items-center justify-center ${
                prefersReducedMotion ? '' : 'transition-opacity duration-200 ease-out'
              } ${fading ? 'opacity-0' : 'opacity-100'}`}
            >
              {current.isCutout ? (
                <div className="relative w-full h-full flex items-center justify-center p-6 sm:p-10">
                  {/* Soft warm parchment halo behind transparent crown cutout */}
                  <div
                    className="absolute inset-8 rounded-full bg-[#FAF6EE]/80 blur-2xl pointer-events-none"
                    aria-hidden="true"
                  />
                  <img
                    src={current.image}
                    alt={current.alt}
                    loading="lazy"
                    decoding="async"
                    style={
                      current.id === 'colour'
                        ? { filter: 'brightness(1.03) contrast(1.04)' }
                        : undefined
                    }
                    className={`relative z-10 max-h-[82%] w-auto object-contain drop-shadow-[0_18px_24px_rgba(24,20,16,0.2)] transition-transform duration-500 ${
                      current.id === 'carat' ? 'scale-105' : 'scale-100'
                    }`}
                  />

                  {/* Illustrative Carat Proportion Marker (never labeled as exact mm scale) */}
                  {current.id === 'carat' && (
                    <div className="absolute bottom-5 inset-x-6 z-20 flex items-center justify-between border-t border-[#C8A265]/45 pt-2.5 text-[11px] font-sans-clean text-[#191B49]/85">
                      <span>Crown Presence · Proportion Illustration</span>
                      <span className="italic text-[#7D5B2B]">Not physical millimeter scale</span>
                    </div>
                  )}
                </div>
              ) : (
                <img
                  src={current.image}
                  alt={current.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
