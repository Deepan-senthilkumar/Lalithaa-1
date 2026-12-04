import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import occasionBackdropImg from '../../Section-2/5.png';
import diamondNecklaceImg from '../../Section-2/2.png';
import solitaireRingImg from '../../Section-2/1.png';
import tennisBraceletImg from '../../Section-2/4.png';
import dropEarringImg from '../../Section-2/3.png';

export type OccasionId = 'wedding' | 'groom' | 'engagement';

interface ShopByOccasionSectionProps {
  onSelectOccasion?: (occasion: OccasionId) => void;
}

interface OccasionDetail {
  id: OccasionId;
  label: string;
  description: string;
  ctaLabel: string;
}

const OCCASION_LINKS: OccasionDetail[] = [
  {
    id: 'wedding',
    label: 'Wedding',
    description:
      'Discover radiant bridal chokers, heirloom drop earrings, and signature diamond sets crafted for timeless ceremony.',
    ctaLabel: 'Browse Bridal Diamonds',
  },
  {
    id: 'groom',
    label: 'Groom',
    description:
      'Refined diamond solitaires and structured diamond links designed with understated poise for formal celebrations.',
    ctaLabel: 'Browse Groom Edit',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    description:
      'Luminous solitaire mounts and delicate diamond drops created to honour every promise in natural light.',
    ctaLabel: 'Browse Engagement Solitaires',
  },
];

export function ShopByOccasionSection({ onSelectOccasion }: ShopByOccasionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeOccasion, setActiveOccasion] = useState<OccasionId>('wedding');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isVisible, setIsVisible] = useState<boolean>(() => prefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setIsVisible(true);
    };
    mq.addEventListener('change', onMotionChange);

    if (mq.matches || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return () => mq.removeEventListener('change', onMotionChange);
    }

    const el = sectionRef.current;
    if (!el) return () => mq.removeEventListener('change', onMotionChange);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const currentOccasion =
    OCCASION_LINKS.find((item) => item.id === activeOccasion) ?? OCCASION_LINKS[0];

  const handleOccasionSelect = (occasion: OccasionId) => {
    setActiveOccasion(occasion);
    onSelectOccasion?.(occasion);
  };

  const handleExploreOccasion = () => {
    onSelectOccasion?.(activeOccasion);
    const targetEl =
      document.getElementById('collection') ?? document.getElementById('shop-diamonds');
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  const revealClass = prefersReducedMotion
    ? 'opacity-100 translate-y-0'
    : `transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
    }`;

  return (
    <section
      ref={sectionRef}
      id="shop-by-occasion"
      aria-labelledby="shop-by-occasion-heading"
      className="relative z-20 w-full bg-gradient-to-r from-[#F1D6BF] via-[#F2CFAF] to-[#FAD0A4] md:bg-none md:bg-[#F3E2CE] text-[#101B3B] select-none overflow-visible"
    >
      {/* Mobile-first vertical stack; on Tablet/Desktop (md+) full-bleed aspect-locked sandstone scene */}
      <div className="relative w-full max-w-[1920px] mx-auto flex flex-col md:block md:aspect-[1902/827]">
        {/* Copy Column: stacked above scene on mobile, overlaid on luminous left sandstone wall at md+ */}
        <div
          className={`relative md:absolute md:inset-y-0 md:left-0 z-20 w-full md:w-[28%] lg:w-[29%] xl:w-[28%] flex flex-col md:justify-start md:pt-[3.5%] lg:justify-center lg:pt-0 px-6 sm:px-10 pt-10 pb-5 md:pb-0 md:pl-[4.5%] lg:pl-[5.5%] xl:pl-[6%] md:pr-2 pointer-events-none ${revealClass}`}
        >
          <div className="pointer-events-auto max-w-[340px] md:max-w-[210px] lg:max-w-[320px] xl:max-w-[350px] lg:-mt-[3%]">
            <div className="w-10 md:w-8 lg:w-11 h-[1.5px] bg-[#B8925A] mb-4 md:mb-2.5 lg:mb-4" aria-hidden="true" />

            <h2
              id="shop-by-occasion-heading"
              className="font-serif font-normal text-[38px] sm:text-[44px] md:text-[30px] lg:text-[48px] xl:text-[58px] leading-[1.02] md:leading-[1.0] tracking-[-0.015em] text-[#0E1A3B]"
            >
              Shop by
              <br />
              Occasion
            </h2>

            <p
              aria-live="polite"
              className="mt-3 md:mt-2 lg:mt-4 font-sans-clean font-normal text-[14px] md:text-[11.5px] lg:text-[14px] xl:text-[15px] leading-[1.55] md:leading-[1.42] lg:leading-[1.52] text-[#2B2622]/90 max-w-[34ch] md:max-w-[26ch] lg:max-w-[29ch]"
            >
              {currentOccasion.description}
            </p>

            <nav
              aria-label="Shop by occasion categories"
              className="mt-5 md:mt-2.5 lg:mt-5 w-full max-w-[300px] md:w-[88%] md:max-w-[180px] lg:max-w-[265px] border-b border-[#191B49]/20 divide-y divide-[#191B49]/20"
            >
              {OCCASION_LINKS.map((item) => {
                const isSelected = activeOccasion === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleOccasionSelect(item.id)}
                    className={`group w-full py-3 md:py-1.5 lg:py-2.5 flex items-center justify-between text-left text-[15px] md:text-[12.5px] lg:text-[15px] font-sans-clean transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] rounded-xs ${isSelected
                      ? 'text-[#0E1A3B] font-semibold'
                      : 'text-[#101B3B]/72 font-medium hover:text-[#7D5B2B]'
                      }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={`inline-block h-[1.5px] transition-all duration-300 ${isSelected
                          ? 'w-4 bg-[#9B7233]'
                          : 'w-0 bg-transparent group-hover:w-2.5 group-hover:bg-[#9B7233]/55'
                          }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 ${isSelected
                        ? 'text-[#9B7233] translate-x-1'
                        : 'text-[#101B3B]/65 group-hover:text-[#7D5B2B] group-hover:translate-x-1'
                        }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleExploreOccasion}
              className="mt-4 md:mt-2 lg:mt-4 inline-flex items-center gap-2 text-[12.5px] lg:text-[13px] font-sans-clean font-medium tracking-wide text-[#101B3B] underline underline-offset-4 decoration-[#B8925A] hover:text-[#7D5B2B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49]"
            >
              <span>{currentOccasion.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scene Stage: Clipped backdrop wrapper + unclipped desktop earring bleed-out */}
        <div className="relative w-full md:h-full overflow-hidden md:overflow-visible">
          {/* On mobile, focus framing across platform & 4 jewellery pieces without horizontal overflow */}
          <div className="relative w-[134%] -ml-[27%] sm:w-[118%] sm:-ml-[13%] md:w-full md:ml-0 aspect-[1902/827]">
            {/* Clipped backdrop container (preserves sandstone arch, flowers & platform edge) */}
            <div className="absolute inset-0 z-[1] overflow-hidden pointer-events-none select-none">
              <img
                src={occasionBackdropImg}
                alt="Sunlit sandstone arch and platform with pink lilies"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center block"
              />
              {/* Mobile top seamless blend into stacked copy block */}
              <div
                className="md:hidden absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-[#F2CFAF]/75 to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Layered Jewellery Display firmly grounded on the sandstone shelf with contact occlusion & directional shadow */}
            <div className={`absolute inset-0 z-[10] pointer-events-none select-none ${revealClass}`}>
              {/* Solitaire Ring: flush-grounded onto the horizontal sandstone shelf with zero air-gap shadow */}
              <div className="absolute left-[59%] top-[56%] w-[11.5%] aspect-[2/1] z-[14]">
                {/* Interior arch shadow & tight contact crease hugging the metal band inside its actual footprint */}
                <div
                  className="absolute left-[20%] right-[20%] top-[38%] bottom-[22%] rounded-full bg-[#241003]/38 blur-[3px]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[18%] right-[14%] bottom-[20.5%] h-[9%] rounded-full bg-[#1C0B02]/52 blur-[1.5px]"
                  aria-hidden="true"
                />
                {/* Soft afternoon sunlight cast rightwards from band thickness */}
                <div
                  className="absolute left-[30%] right-[9%] top-[44%] bottom-[20%] rounded-full bg-[#381B07]/26 blur-[5px]"
                  aria-hidden="true"
                />
                <img
                  src={solitaireRingImg}
                  alt="Diamond solitaire engagement ring resting on sandstone"
                  loading="lazy"
                  decoding="async"
                  className="relative w-full h-full object-contain drop-shadow-[1px_1.5px_1.5px_rgba(38,16,4,0.45)]"
                />
              </div>

              {/* Diamond Necklace: both collar ends resting firmly on the flat stone top, front pendant draped over the lip */}
              <div className="absolute left-[28%] top-[51%] w-[29.5%] aspect-[2/1] z-[13]">
                <div
                  className="absolute left-[9%] right-[11%] top-[24%] bottom-[26%] rounded-full bg-[#241003]/28 blur-[3px]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[13%] right-[6%] top-[34%] bottom-[8%] rounded-full bg-[#381B07]/26 blur-[9px] translate-x-[5%] translate-y-[10%]"
                  aria-hidden="true"
                />
                <img
                  src={diamondNecklaceImg}
                  alt="Floral marquise and pear diamond necklace draped on sandstone"
                  loading="lazy"
                  decoding="async"
                  className="relative w-full h-full object-contain drop-shadow-[6px_9px_6px_rgba(48,24,6,0.38)]"
                />
              </div>

              {/* Tennis Bracelet: seated firmly forward on the sunlit sandstone tabletop */}
              <div className="absolute left-[70.5%] top-[54.5%] w-[19%] aspect-[3/1] z-[13]">
                <div
                  className="absolute left-[7%] right-[7%] bottom-[13%] h-[16%] rounded-full bg-[#241003]/52 blur-[2.5px]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[12%] right-[4%] bottom-[4%] h-[24%] rounded-full bg-[#381B07]/32 blur-[6px] translate-x-[5%] translate-y-[18%]"
                  aria-hidden="true"
                />
                <img
                  src={tennisBraceletImg}
                  alt="Classic diamond tennis bracelet resting on sandstone"
                  loading="lazy"
                  decoding="async"
                  className="relative w-full h-full object-contain drop-shadow-[5px_7px_5px_rgba(45,22,5,0.40)]"
                />
              </div>

              {/* Drop Earring: anchored slightly lower on the front sandstone wall with gentle vertical & pendulum sway */}
              <div className="absolute z-[15] left-[88.5%] top-[48%] md:top-[58%] lg:top-[61.5%] w-[7.3%] md:w-[7.2%] lg:w-[7.6%] aspect-[1/3]">
                <div className="shop-earring-sway w-full h-full">
                  <img
                    src={dropEarringImg}
                    alt="Pear halo diamond drop earring"
                    loading="lazy"
                    decoding="async"
                    className="relative w-full h-full object-contain drop-shadow-[4px_6px_4px_rgba(44,22,6,0.34)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
