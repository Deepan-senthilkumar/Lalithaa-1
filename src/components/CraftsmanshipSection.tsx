import { useEffect, useRef, useState } from 'react';

import craftDesignImg from '../../Section-4/image copy 3.png';
import craftShapeImg from '../../Section-4/image copy.png';
import craftSetImg from '../../Section-4/image copy 2.png';
import craftFinishImg from '../../Section-4/image.png';

export type CraftStageId = 'design' | 'shape' | 'set' | 'finish';

interface CraftStage {
  id: CraftStageId;
  label: string;
  badge: string;
  description: string;
  image: string;
  alt: string;
}

const CRAFT_STAGES: CraftStage[] = [
  {
    id: 'design',
    label: 'Design',
    badge: 'DESIGN',
    description:
      'The pendant begins as a pencil sketch that defines its five petals, stone placement, and pear-shaped drop.',
    image: craftDesignImg,
    alt: 'Pencil sketch of the five-petal diamond pendant and pear-shaped drop on ivory paper',
  },
  {
    id: 'shape',
    label: 'Shape',
    badge: 'SHAPE',
    description:
      'The jeweller shapes the gold frame and prepares the seats that will hold each stone.',
    image: craftShapeImg,
    alt: 'Master jeweller shaping the open five-petal gold frame and preparing stone seats',
  },
  {
    id: 'set',
    label: 'Set',
    badge: 'SET',
    description:
      'Each diamond is placed into its seat and secured by the surrounding metal.',
    image: craftSetImg,
    alt: 'Tweezers setting the central round brilliant diamond into the five-petal gold mount',
  },
  {
    id: 'finish',
    label: 'Finish',
    badge: 'FINISH',
    description:
      'The finished pendant brings together polished gold, bright diamond petals, and a pear-shaped drop.',
    image: craftFinishImg,
    alt: 'Finished gold and diamond five-petal pendant with a suspended pear-shaped drop',
  },
];

const STAGE_BY_ID: Record<CraftStageId, CraftStage> = {
  design: CRAFT_STAGES[0],
  shape: CRAFT_STAGES[1],
  set: CRAFT_STAGES[2],
  finish: CRAFT_STAGES[3],
};

export function CraftsmanshipSection() {
  const [activeStage, setActiveStage] = useState<CraftStageId>('design');
  const [copyVisible, setCopyVisible] = useState(true);
  const fadeTimerRef = useRef<number | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (event?: MediaQueryListEvent) => {
      const reduced = event ? event.matches : mq.matches;
      setPrefersReducedMotion(reduced);
      if (reduced) setCopyVisible(true);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  const selectStage = (stageId: CraftStageId) => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    if (stageId === activeStage) {
      setCopyVisible(true);
      return;
    }

    if (prefersReducedMotion) {
      setActiveStage(stageId);
      setCopyVisible(true);
      return;
    }

    setCopyVisible(false);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      setActiveStage(stageId);
      setCopyVisible(true);
    }, 110);
  };

  const currentStage = STAGE_BY_ID[activeStage];

  return (
    <section
      id="craftsmanship"
      aria-labelledby="craftsmanship-stage-heading"
      className="relative z-10 w-full bg-gradient-to-b from-[#FBF7EE] via-[#F8F1E4] to-[#F5ECDB] text-[#0E1B38] select-none overflow-x-clip pt-12 sm:pt-14 md:pt-16 lg:pt-20 pb-10 sm:pb-12 lg:pb-14"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-7 lg:px-[4.5%]">
        {/* Exact Reference Layout: Asymmetric 3-Column Editorial Spread (2-Col Image Grid on Mobile) */}
        <div className="grid grid-cols-2 md:grid-cols-12 md:grid-rows-[minmax(190px,auto)_1fr] gap-3 sm:gap-3.5 lg:gap-4 items-stretch">
          {/* Upper-Left Explanation Area (replaces static logo & intro, zero height jump) */}
          <div className="col-span-2 md:col-start-1 md:col-span-4 md:row-start-1 flex flex-col justify-center pr-0 md:pr-3 lg:pr-5 pb-2 md:pb-2">
            <div
              id="craftsmanship-copy-panel"
              aria-live="polite"
              className={`min-h-[126px] sm:min-h-[136px] md:min-h-[185px] lg:min-h-[175px] flex flex-col justify-center ${
                prefersReducedMotion
                  ? ''
                  : `transition-opacity duration-200 ease-out ${copyVisible ? 'opacity-100' : 'opacity-0'}`
              }`}
            >
              <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.2em] text-[#8A6836] mb-1.5">
                Craftsmanship · From Sketch to Setting
              </p>
              <h2
                id="craftsmanship-stage-heading"
                className="font-serif font-normal text-[36px] sm:text-[42px] md:text-[40px] lg:text-[48px] xl:text-[52px] leading-[1.03] tracking-[-0.01em] text-[#0E1B38]"
              >
                {currentStage.label}
              </h2>

              <p className="mt-2.5 sm:mt-3 font-sans-clean font-normal text-[14.5px] sm:text-[15.5px] lg:text-[16px] leading-[1.58] text-[#1A2644]/90 max-w-[33ch]">
                {currentStage.description}
              </p>
            </div>
          </div>

          {/* Left Column Bottom: Design Sketch with bottom-left DESIGN label + gold hairline */}
          <button
            type="button"
            onClick={() => selectStage('design')}
            aria-pressed={activeStage === 'design'}
            aria-label={`Design: ${STAGE_BY_ID.design.description}`}
            className={`group relative col-span-1 md:col-start-1 md:col-span-4 md:row-start-2 md:self-end aspect-[4/3] md:aspect-[1536/1024] w-full overflow-hidden bg-[#ECE3D3] cursor-pointer text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
              activeStage === 'design'
                ? 'ring-1 ring-[#0E1B38] ring-offset-2 ring-offset-[#F8F1E4]'
                : 'opacity-95 hover:opacity-100 hover:ring-1 hover:ring-[#C5A059]'
            }`}
          >
            <img
              src={STAGE_BY_ID.design.image}
              alt={STAGE_BY_ID.design.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F7F1E6]/85 via-[#F7F1E6]/30 to-transparent"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute left-3 sm:left-4 bottom-2.5 sm:bottom-3.5 flex flex-col items-start">
              <span className="font-serif text-[13px] sm:text-[15px] tracking-[0.06em] font-semibold text-[#0E1B38]">
                {STAGE_BY_ID.design.badge}
              </span>
              <span className="mt-1 w-8 sm:w-10 h-[1.5px] bg-[#C5A059]" aria-hidden="true" />
            </span>
          </button>

          {/* Centre Column: Full-height Shape Photo spanning both rows with bottom-left SHAPE label */}
          <button
            type="button"
            onClick={() => selectStage('shape')}
            aria-pressed={activeStage === 'shape'}
            aria-label={`Shape: ${STAGE_BY_ID.shape.description}`}
            className={`group relative col-span-1 md:col-start-5 md:col-span-4 md:row-start-1 md:row-span-2 aspect-[4/3] md:aspect-auto md:h-full w-full overflow-hidden bg-[#271F19] cursor-pointer text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
              activeStage === 'shape'
                ? 'ring-1 ring-[#0E1B38] ring-offset-2 ring-offset-[#F8F1E4]'
                : 'opacity-95 hover:opacity-100 hover:ring-1 hover:ring-[#C5A059]'
            }`}
          >
            <img
              src={STAGE_BY_ID.shape.image}
              alt={STAGE_BY_ID.shape.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute left-3 sm:left-4 bottom-2.5 sm:bottom-3.5 flex flex-col items-start">
              <span className="font-serif text-[13px] sm:text-[15px] tracking-[0.06em] font-semibold text-[#FBF7EE]">
                {STAGE_BY_ID.shape.badge}
              </span>
              <span className="mt-1 w-8 sm:w-10 h-[1.5px] bg-[#C5A059]" aria-hidden="true" />
            </span>
          </button>

          {/* Right Column Top: Wide Set Photo flush with top edge, bottom-left SET label */}
          <button
            type="button"
            onClick={() => selectStage('set')}
            aria-pressed={activeStage === 'set'}
            aria-label={`Set: ${STAGE_BY_ID.set.description}`}
            className={`group relative col-span-1 md:col-start-9 md:col-span-4 md:row-start-1 aspect-[4/3] md:aspect-[2/1] w-full overflow-hidden bg-[#231D18] cursor-pointer text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
              activeStage === 'set'
                ? 'ring-1 ring-[#0E1B38] ring-offset-2 ring-offset-[#F8F1E4]'
                : 'opacity-95 hover:opacity-100 hover:ring-1 hover:ring-[#C5A059]'
            }`}
          >
            <img
              src={STAGE_BY_ID.set.image}
              alt={STAGE_BY_ID.set.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute left-3 sm:left-4 bottom-2.5 sm:bottom-3.5 flex flex-col items-start">
              <span className="font-serif text-[13px] sm:text-[15px] tracking-[0.06em] font-semibold text-[#FBF7EE]">
                {STAGE_BY_ID.set.badge}
              </span>
              <span className="mt-1 w-8 sm:w-10 h-[1.5px] bg-[#C5A059]" aria-hidden="true" />
            </span>
          </button>

          {/* Right Column Bottom: Finished Pendant directly on Ivory Canvas with directional soft shadow & FINISH label */}
          <button
            type="button"
            onClick={() => selectStage('finish')}
            aria-pressed={activeStage === 'finish'}
            aria-label={`Finish: ${STAGE_BY_ID.finish.description}`}
            className={`group relative col-span-1 md:col-start-9 md:col-span-4 md:row-start-2 aspect-[4/3] md:aspect-auto md:h-full w-full flex items-center justify-end pt-2 pr-2 pb-4 pl-8 sm:pt-3 sm:pr-3 sm:pb-5 sm:pl-10 md:py-1 md:pr-2 md:pl-12 cursor-pointer text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
              activeStage === 'finish'
                ? 'ring-1 ring-[#0E1B38] ring-offset-2 ring-offset-[#F7F0E3] bg-[#FFFDF8]/25'
                : 'hover:ring-1 hover:ring-[#C5A059]/75'
            }`}
          >
            <div className="relative w-full h-full flex items-center justify-end">
              <img
                src={STAGE_BY_ID.finish.image}
                alt={STAGE_BY_ID.finish.alt}
                loading="lazy"
                decoding="async"
                className="relative z-10 w-auto max-w-full max-h-full md:max-h-[275px] lg:max-h-[325px] object-contain drop-shadow-[-10px_14px_18px_rgba(62,42,18,0.22)] transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>

            <span className="pointer-events-none absolute left-2.5 sm:left-4 bottom-2 sm:bottom-3.5 z-20 flex flex-col items-start">
              <span className="font-serif text-[11px] sm:text-[14px] md:text-[15px] tracking-[0.06em] font-semibold text-[#0E1B38]">
                {STAGE_BY_ID.finish.badge}
              </span>
              <span className="mt-0.5 sm:mt-1 w-7 sm:w-10 h-[1.5px] bg-[#C5A059]" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Bottom Slim Clickable Progress Rail matching the champagne line + ring/solid navy dots */}
        <div className="mt-7 sm:mt-8 lg:mt-10 max-w-[780px] mx-auto px-2 sm:px-4">
          <div className="relative flex items-start justify-between">
            {/* Slim gold connecting rule spanning strictly center-to-center */}
            <div
              className="absolute top-[7px] left-[12.5%] right-[12.5%] h-[1px] bg-[#C5A059]/80 pointer-events-none"
              aria-hidden="true"
            />

            {CRAFT_STAGES.map((stage) => {
              const isSelected = activeStage === stage.id;

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => selectStage(stage.id)}
                  aria-pressed={isSelected}
                  className="relative z-10 flex-1 flex flex-col items-center gap-2 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs"
                >
                  <span
                    className={`w-[14px] h-[14px] rounded-full transition-all duration-200 ${
                      isSelected
                        ? 'bg-[#0E1B38] ring-1 ring-[#0E1B38]'
                        : 'bg-[#FAF5EB] border-[1.25px] border-[#0E1B38]/85 group-hover:border-[#C5A059] group-hover:bg-[#FFFDF8]'
                    }`}
                  />
                  <span
                    className={`text-[13px] sm:text-[14px] font-sans-clean tracking-wide transition-colors ${
                      isSelected
                        ? 'text-[#0E1B38] font-semibold'
                        : 'text-[#0E1B38]/85 group-hover:text-[#0E1B38]'
                    }`}
                  >
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
