import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

const craftDesignImg = '/images/craftsmanship/pendant-sketch.png';
const craftShapeImg = '/images/craftsmanship/pendant-shaping.png';
const craftSetImg = '/images/craftsmanship/pendant-setting.png';
const craftFinishImg = '/images/craftsmanship/pendant-finished.png';

export type CraftStageId = 'design' | 'craft' | 'set' | 'finish';

interface CraftStage {
  id: CraftStageId;
  stepNum: string;
  label: string;
  badge: string;
  description: string;
  image: string;
  alt: string;
  isCutout?: boolean;
}

const CRAFT_STAGES: CraftStage[] = [
  {
    id: 'design',
    stepNum: '01',
    label: 'Design',
    badge: 'DESIGN',
    description:
      'A pencil outline defines the five petals, stone placement, and the suspended pear drop.',
    image: craftDesignImg,
    alt: 'Pencil sketch mapping the five-petal diamond pendant outline and stone placement on ivory paper',
  },
  {
    id: 'craft',
    stepNum: '02',
    label: 'Craft',
    badge: 'CRAFT',
    description:
      'The jeweller shapes the 18K gold frame by hand and carves each individual seat.',
    image: craftShapeImg,
    alt: 'Jeweller shaping the five-petal 18K gold mount and refining individual stone seats',
  },
  {
    id: 'set',
    stepNum: '03',
    label: 'Set',
    badge: 'SET',
    description:
      'Each diamond is positioned cleanly in its seat and secured between metal prongs.',
    image: craftSetImg,
    alt: 'Tweezers placing the centre round brilliant diamond securely into the gold petal mount',
  },
  {
    id: 'finish',
    stepNum: '04',
    label: 'Finish',
    badge: 'FINISH',
    description:
      'Final hand-polishing brings warm lustre to the gold beneath the bright diamond petals.',
    image: craftFinishImg,
    alt: 'Finished 18K yellow gold and diamond five-petal pendant with suspended pear diamond drop',
    isCutout: true,
  },
];

const STAGE_BY_ID: Record<CraftStageId, CraftStage> = {
  design: CRAFT_STAGES[0],
  craft: CRAFT_STAGES[1],
  set: CRAFT_STAGES[2],
  finish: CRAFT_STAGES[3],
};

export function CraftsmanshipSection() {
  const [activeStage, setActiveStage] = useState<CraftStageId>('design');
  const [fading, setFading] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);
  const tabRefs = useRef<Partial<Record<CraftStageId, HTMLButtonElement | null>>>({});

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
      if (reduced) setFading(false);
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

    if (stageId === activeStage || prefersReducedMotion) {
      setActiveStage(stageId);
      setFading(false);
      return;
    }

    setFading(true);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      setActiveStage(stageId);
      setFading(false);
    }, 110);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (currentIdx + 1) % CRAFT_STAGES.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (currentIdx - 1 + CRAFT_STAGES.length) % CRAFT_STAGES.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIdx = CRAFT_STAGES.length - 1;
    }

    if (nextIdx !== null) {
      const target = CRAFT_STAGES[nextIdx];
      tabRefs.current[target.id]?.focus();
      selectStage(target.id);
    }
  };

  const currentStage = STAGE_BY_ID[activeStage];

  return (
    <section
      id="craftsmanship"
      aria-labelledby="craftsmanship-stage-heading"
      className="relative z-10 w-full overflow-hidden bg-[#F4E9D8] text-[#0E1B38] select-none pt-5 sm:pt-6 lg:pt-8 pb-8 sm:pb-10 lg:pb-14"
    >
      {/* Broad Subdued Pale Sand Gradient + Stationary Soft Highlight Near Process Image */}
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(132deg, #F6EFE4 0%, #F4E9D8 50%, #EFE2CE 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 46% 68% at 72% 52%, rgba(255,250,242,0.72) 0%, rgba(250,242,229,0.22) 56%, transparent 100%)',
        }}
        className="pointer-events-none hidden lg:block absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 76% 42% at 50% 72%, rgba(255,250,242,0.58) 0%, transparent 100%)',
        }}
        className="pointer-events-none lg:hidden absolute inset-0 z-[0]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Smaller Left/Top Panel: Heading + Step Sequence + Step Description */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="w-10 h-[1.5px] bg-[#B8925A] mb-2.5" aria-hidden="true" />

            <h2
              id="craftsmanship-stage-heading"
              className="font-serif font-normal text-[30px] sm:text-[36px] lg:text-[42px] leading-[1.06] tracking-[-0.015em] text-[#0E1B38]"
            >
              From design to final polish
            </h2>

            {/* Sequence Controls: Design -> Craft -> Set -> Finish */}
            <div
              role="tablist"
              aria-label="Craftsmanship process steps"
              className="mt-4 sm:mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              {CRAFT_STAGES.map((stage, idx) => {
                const isSelected = activeStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    ref={(el) => {
                      tabRefs.current[stage.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectStage(stage.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-[6px] text-[13px] font-sans-clean transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] border ${
                      isSelected
                        ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38] font-medium'
                        : 'bg-[#FFFDF8]/75 text-[#0E1B38]/80 border-[#DFD2C0] hover:border-[#B8925A] hover:text-[#0E1B38]'
                    }`}
                  >
                    <span
                      className={`text-[11px] ${
                        isSelected ? 'text-[#E6C792]' : 'text-[#8A6836]'
                      }`}
                    >
                      {stage.stepNum}
                    </span>
                    <span>{stage.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Step Copy Panel */}
            <div
              id="craftsmanship-copy-panel"
              aria-live="polite"
              className={`mt-4 pt-3.5 border-t border-[#D8CBB8] min-h-[76px] sm:min-h-[82px] ${
                prefersReducedMotion
                  ? ''
                  : `transition-opacity duration-200 ease-out ${fading ? 'opacity-0' : 'opacity-100'}`
              }`}
            >
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.18em] text-[#8A6836] font-semibold">
                {currentStage.stepNum} · {currentStage.label}
              </p>
              <p className="mt-1.5 font-sans-clean text-[14px] sm:text-[15px] leading-[1.54] text-[#1A2644]/90 max-w-[40ch]">
                {currentStage.description}
              </p>
            </div>
          </div>

          {/* One Large Stable Active Image Frame */}
          <div className="lg:col-span-7">
            <div
              className={`relative w-full aspect-[16/10] sm:aspect-[3/2] rounded-[12px] overflow-hidden border border-[#DFD2C0] shadow-[0_14px_34px_rgba(14,27,56,0.07)] ${
                currentStage.isCutout
                  ? 'bg-[radial-gradient(circle_at_50%_48%,#FFFDF9_0%,#F4E8D5_68%,#EAD9C0_100%)]'
                  : 'bg-[#ECE1D0]'
              }`}
            >
              <img
                key={currentStage.id}
                src={currentStage.image}
                alt={currentStage.alt}
                loading="eager"
                decoding="async"
                className={`w-full h-full ${
                  currentStage.isCutout
                    ? 'object-contain p-6 sm:p-10 drop-shadow-[-10px_14px_20px_rgba(62,42,18,0.22)]'
                    : 'object-cover object-center'
                } ${
                  prefersReducedMotion
                    ? ''
                    : `transition-opacity duration-200 ease-out ${fading ? 'opacity-0' : 'opacity-100'}`
                }`}
              />

              <span className="pointer-events-none absolute left-3.5 bottom-3.5 rounded-[4px] bg-[#0E1B38]/82 backdrop-blur-xs px-3 py-1 text-[11px] font-sans-clean tracking-[0.16em] text-[#FAF6EE]">
                {currentStage.badge}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
