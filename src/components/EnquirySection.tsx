import { ArrowRight, MessageCircle } from 'lucide-react';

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
      aria-labelledby="enquiry-section-heading"
      className="relative z-10 w-full border-t border-[#E6D9C5]/80 bg-[#F7F1E7] text-[#0E1B38]"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-9 flex flex-col md:flex-row md:items-center md:justify-between gap-5 md:gap-8">
        <div className="max-w-[540px]">
          <h2
            id="enquiry-section-heading"
            className="font-serif font-normal text-[28px] sm:text-[32px] lg:text-[36px] leading-[1.1] tracking-[-0.012em] text-[#0E1B38]"
          >
            Need help choosing a piece?
          </h2>
          <p className="mt-2 font-sans-clean text-[14px] sm:text-[15px] leading-[1.52] text-[#28334A]/85">
            Tell us the occasion and the style you have in mind.
          </p>
        </div>

        <div className="shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            data-enquiry-whatsapp="true"
            className="group inline-flex items-center gap-2 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 sm:px-6 py-2.5 sm:py-3 text-[13px] sm:text-[13.5px] font-sans-clean font-medium tracking-wide shadow-[0_8px_20px_rgba(14,27,56,0.14)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
          >
            <MessageCircle className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
            <span>Enquire on WhatsApp</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
