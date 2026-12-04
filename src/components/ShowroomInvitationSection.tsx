import { ArrowRight, Compass, MapPin, ShieldCheck } from 'lucide-react';
import showroomInteriorImg from '../assets/lalithaa-showroom-interior.jpg';

interface ShowroomInvitationSectionProps {
  onEnterShowroom: () => void;
  onFindStore: () => void;
}

const PROMISE_PILLARS = [
  'Certified Natural Diamonds',
  'Transparent Craft & Pricing',
  'Panagal Park Salon · Chennai',
];

export function ShowroomInvitationSection({
  onEnterShowroom,
  onFindStore,
}: ShowroomInvitationSectionProps) {
  return (
    <section
      id="promise-invitation"
      aria-labelledby="promise-invitation-heading"
      className="relative z-10 w-full overflow-hidden border-t border-[#E1D4BF] bg-[#F5EDE0] text-[#0E1B38]"
    >
      {/* Desktop: Full-bleed sunlit limestone showroom panorama with uncluttered left typography zone & clear right diamond vitrines */}
      <div className="relative w-full max-w-[1920px] mx-auto flex flex-col md:block md:min-h-[480px] lg:min-h-[540px] xl:min-h-[580px]">
        {/* Mobile stacked architectural scene cleanly reserved below header copy; Desktop full-bleed background */}
        <div className="order-2 md:order-1 relative md:absolute md:inset-0 w-full aspect-[16/9] md:aspect-auto overflow-hidden">
          <img
            src={showroomInteriorImg}
            alt="Sunlit travertine archways and champagne-brass glass diamond vitrines inside the Lalithaa Jewellery showroom"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-right md:object-center block select-none pointer-events-none"
          />

          {/* Subtle left limestone luminosity wash (strictly confined to left ~42% so glass diamond vitrines stay crystal clear) */}
          <div
            className="hidden md:block pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(246,238,225,0.78) 0%, rgba(246,238,225,0.52) 31%, rgba(246,238,225,0.08) 44%, rgba(246,238,225,0) 52%)',
            }}
            aria-hidden="true"
          />

          {/* Seamless top blend on mobile from pearl text band into sunlit limestone hallway */}
          <div
            className="md:hidden pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#F5EDE0] to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Left Copy Column (stacked cleanly above photo on mobile, positioned over left sunlit wall at md+) */}
        <div className="order-1 md:order-2 relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-[4.5%] py-10 sm:py-12 md:py-16 lg:py-20 flex items-center min-h-[inherit]">
          <div className="w-full md:w-[41%] lg:w-[39%] max-w-[460px]">
            <div className="w-10 h-[1.5px] bg-[#B8925A] mb-3.5" aria-hidden="true" />

            <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.22em] text-[#8A6836] font-medium">
              The Lalithaa Promise &amp; Invitation
            </p>

            <h2
              id="promise-invitation-heading"
              className="mt-2.5 font-serif font-normal text-[36px] sm:text-[42px] md:text-[40px] lg:text-[50px] xl:text-[54px] leading-[1.03] tracking-[-0.015em] text-[#0E1B38]"
            >
              Step Inside Lalithaa
            </h2>

            <p className="mt-3.5 font-sans-clean text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#1A2644]/90 max-w-[38ch]">
              Explore our showroom and discover the collections up close.
            </p>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3 sm:gap-3.5">
              <a
                href="/virtual-showroom"
                onClick={(e) => {
                  e.preventDefault();
                  onEnterShowroom();
                }}
                className="group inline-flex items-center gap-2.5 rounded-[10px] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 sm:px-6 py-3 text-[13.5px] sm:text-[14px] font-sans-clean font-medium tracking-wide shadow-[0_10px_24px_rgba(14,27,56,0.16)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <Compass className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                <span>Enter 360° Showroom</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={onFindStore}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#0E1B38]/55 bg-[#FAF6EE]/90 hover:bg-[#FAF6EE] hover:border-[#0E1B38] text-[#0E1B38] px-5 py-3 text-[13.5px] sm:text-[14px] font-sans-clean font-medium tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <MapPin className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                <span>Find a Store</span>
              </button>
            </div>

            {/* Quiet Promise Micro-Pillars anchored cleanly beneath buttons */}
            <ul
              aria-label="Lalithaa promises"
              className="mt-7 pt-4 border-t border-[#C8B28E]/55 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] font-sans-clean text-[#2E384D]/90"
            >
              {PROMISE_PILLARS.map((label, idx) => (
                <li key={label} className="inline-flex items-center gap-1.5">
                  {idx === 0 && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8A6836] shrink-0" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                  {idx < PROMISE_PILLARS.length - 1 && (
                    <span className="ml-2.5 text-[#B8925A]" aria-hidden="true">
                      ·
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
