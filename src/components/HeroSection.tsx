import { ArrowRight } from 'lucide-react';
import heroEngagementImg from '../assets/lalithaa-hero-engagement-rings.jpg';
import type { HeroProductKey } from './JewelleryProductPage';

interface HeroSectionProps {
  onEnquire?: () => void;
  onOpenProduct: (key: HeroProductKey) => void;
  onShopRings?: () => void;
}

export function HeroSection({
  onEnquire: _onEnquire,
  onOpenProduct: _onOpenProduct,
  onShopRings,
}: HeroSectionProps) {
  const handleShopRings = () => {
    if (onShopRings) {
      onShopRings();
      return;
    }

    const targetEl =
      document.getElementById('shop-diamonds') ?? document.getElementById('collection');
    if (targetEl) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative w-full bg-[#F7EDE3] text-[#0E1B38] overflow-hidden select-none border-b border-[#E5D6C3]"
    >
      <div className="relative w-full max-w-[1920px] mx-auto flex flex-col md:block md:aspect-[1024/426]">
        {/* Photographic Hero Visual: Oval 18K Gold Halo & Pear Platinum Halo Engagement Rings on Cream Silk */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:absolute md:inset-0 overflow-hidden bg-[#F7EDE3]">
          <img
            src={heroEngagementImg}
            alt="Oval yellow-gold halo diamond ring and pear platinum halo diamond ring resting on sunlit champagne cream silk"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-[14%_50%] md:object-center block pointer-events-none select-none"
          />

          {/* Seamless silk blend on mobile into copy block below */}
          <div
            className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F7EDE3] to-transparent"
            aria-hidden="true"
          />

          {/* Subtle right-side silk uniformity fade ensuring clear text legibility across all screen widths */}
          <div
            className="hidden md:block pointer-events-none absolute inset-y-0 right-0 left-[48%]"
            style={{
              background:
                'linear-gradient(90deg, rgba(247,237,227,0) 0%, rgba(247,237,227,0.42) 18%, rgba(247,237,227,0.75) 45%, rgba(247,237,227,0.88) 100%)',
            }}
            aria-hidden="true"
          />
        </div>

        {/* Editorial Headline, Subtitle & Primary Outlined CTA matching Reference Composition */}
        <div className="relative md:absolute md:inset-0 z-10 w-full flex items-center px-6 sm:px-10 md:px-0 pt-3 pb-10 md:py-0">
          <div className="w-full md:ml-[54.5%] md:w-[41%] lg:ml-[55%] lg:w-[40%] xl:ml-[55.5%] xl:w-[39%] max-w-[520px] md:pr-[5%] lg:pr-[6%]">
            <div
              className="w-10 sm:w-12 lg:w-14 h-[1.5px] bg-[#C8A265] mb-3.5 md:mb-3 lg:mb-5"
              aria-hidden="true"
            />

            <h1
              id="hero-heading"
              className="font-serif font-normal text-[36px] sm:text-[44px] md:text-[34px] lg:text-[48px] xl:text-[58px] leading-[1.03] tracking-[-0.015em] text-[#0E1B38]"
            >
              Your love story
              <br />
              begins here.
            </h1>

            <p className="mt-3 md:mt-2.5 lg:mt-4 font-sans-clean font-normal text-[14.5px] sm:text-[15.5px] md:text-[12.5px] lg:text-[15px] xl:text-[16px] leading-[1.55] text-[#283148]/90 max-w-[38ch]">
              Diamond engagement rings for the promise you make.
            </p>

            <div className="mt-5 md:mt-4 lg:mt-7">
              <button
                type="button"
                onClick={handleShopRings}
                className="group inline-flex items-center gap-2.5 px-5 sm:px-6 lg:px-7 py-2.5 lg:py-3 rounded-[2px] border border-[#0E1B38] bg-[#F7EDE3]/70 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[13px] sm:text-[13.5px] md:text-[12px] lg:text-[13.5px] font-sans-clean font-medium tracking-[0.02em] transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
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
