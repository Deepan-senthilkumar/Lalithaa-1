import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import eleganceRingBgImg from '../assets/lalithaa-elegance-ring-bg.jpg';

interface EnquirySectionProps {
  prefillInterest?: string;
}

const WHATSAPP_URL = 'https://wa.me/914428141177';

export function EnquirySection({ prefillInterest }: EnquirySectionProps) {
  const whatsappHref = prefillInterest
    ? `${WHATSAPP_URL}?text=${encodeURIComponent(`Namaste Lalithaa Jewellery Concierge, I would like details regarding: ${prefillInterest}`)}`
    : WHATSAPP_URL;

  return (
    <section
      id="enquiry"
      aria-labelledby="elegance-section-heading"
      className="relative z-10 w-full overflow-hidden border-t border-[#DECBB0] bg-[#F5EBE0] text-[#0E1B38] select-none"
    >
      <div className="relative w-full max-w-[1920px] mx-auto min-h-[450px] sm:min-h-[500px] lg:min-h-[560px] xl:min-h-[600px] flex flex-col justify-center">
        {/* Background Warm Champagne Limestone & 18K Gold Diamond Ring Photography */}
        <div className="relative md:absolute md:inset-0 w-full aspect-[16/10] md:aspect-auto overflow-hidden">
          <img
            src={eleganceRingBgImg}
            alt="18K yellow gold pavé diamond ring resting on sunlit champagne limestone casting golden caustics"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center block pointer-events-none select-none"
          />

          {/* Subtle warm ivory readability veil behind lower-left text area without muting gold ring shine */}
          <div
            className="hidden md:block pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 46% 46% at 22% 56%, rgba(246,238,225,0.68) 0%, rgba(246,238,225,0.18) 56%, rgba(246,238,225,0) 84%)',
            }}
            aria-hidden="true"
          />
          <div
            className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F5EBE0] to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Main Editorial Content */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-[5%] py-8 sm:py-12 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Column: Theme-matched Lalithaa Copy & Direct Concierge Links */}
          <div className="md:col-span-6 lg:col-span-5">
            <div className="w-10 h-[1.5px] bg-[#B8925A] mb-3.5" aria-hidden="true" />

            <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.22em] text-[#8A6836] font-medium">
              Lalithaa Diamond Craft
            </p>

            <h2
              id="elegance-section-heading"
              className="mt-2.5 font-serif font-normal text-[36px] sm:text-[42px] lg:text-[48px] xl:text-[52px] leading-[1.06] tracking-[-0.015em] text-[#0E1B38]"
            >
              Discover Timeless Elegance
            </h2>

            <p className="mt-3 font-sans-clean text-[14px] sm:text-[15px] leading-[1.6] text-[#2B2622]/88 max-w-[38ch]">
              Handcrafted 18K and 22K gold settings designed to gather natural light and honour every family milestone.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 sm:px-6 py-2.5 text-[12.5px] sm:text-[13px] font-sans-clean font-medium tracking-wide shadow-[0_8px_20px_rgba(14,27,56,0.16)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#E6C792]" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="tel:04428141177"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#0E1B38]/85 hover:text-[#7D5B2B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
              >
                <Phone className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                <span>044 - 2814 1177</span>
              </a>
            </div>
          </div>

          {/* Lower-Right Calm Note neatly below the ring shadow with zero dots */}
          <div className="md:col-start-8 md:col-span-5 lg:col-start-9 lg:col-span-4 md:self-end md:pt-36 lg:pt-44">
            <p className="font-sans-clean text-[12.5px] sm:text-[13px] leading-[1.6] text-[#2B2622]/90 max-w-[34ch]">
              Each row of matched brilliant diamonds is inspected at our Panagal Park salon for lasting brilliance, comfortable fit, and transparent certification.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
