import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowUp, Globe, MessageCircle, Phone, X } from 'lucide-react';
import type { DiamondCategoryTab } from '../data/diamondCatalog';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenCollection: (category?: DiamondCategoryTab) => void;
  onOpenShowroom: () => void;
  onOpenRates: () => void;
  onOpenStores: () => void;
}

const APP_STORE_URL = 'https://apps.apple.com/in/app/lalithaa-jewellery/id1535798991';
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.lalithaa.jewellery';
const WHATSAPP_URL = 'https://wa.me/914428141177';
const YOUTUBE_URL = 'https://www.youtube.com/@LalithaaJewelleryMart';
const OFFICIAL_SITE_URL = 'https://www.lalithaajewellery.com/';

type PolicyTopic = {
  title: string;
  body: string;
};

const POLICY_COPY: Record<string, PolicyTopic> = {
  faqs: {
    title: 'Customer Care & FAQs',
    body: 'For current diamond availability, certification details, custom sizing, or bullion desk quotations, contact our Panagal Park flagship team at 044 - 2814 1177 or reach our concierge on WhatsApp.',
  },
  shipping: {
    title: 'Shipping & Salon Pickup',
    body: 'Showroom collection and insured transit coordination are arranged directly through our Panagal Park desk after identity verification and piece confirmation.',
  },
  returns: {
    title: 'Returns & Exchanges',
    body: 'All diamond and gold exchange, buyback, and care terms are documented on your official Lalithaa invoice and confirmed at our showroom desk.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'This digital storefront does not store personal details on a background database; enquiries submitted here only format a direct WhatsApp message for your explicit review before sending.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'Final stone weight, clarity grade, and showroom pricing are confirmed at the Lalithaa Panagal Park salon or via the official website lalithaajewellery.com.',
  },
};

function AppleLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path d="M16.95 12.66c-.02-2.1 1.71-3.12 1.79-3.17-.98-1.43-2.5-1.62-3.03-1.65-1.28-.13-2.52.76-3.17.76-.66 0-1.66-.75-2.74-.73-1.4.02-2.7.82-3.42 2.08-1.47 2.55-.38 6.32 1.04 8.39.7 1.01 1.52 2.14 2.61 2.1 1.05-.04 1.45-.68 2.72-.68 1.26 0 1.63.68 2.73.65 1.13-.02 1.84-1.02 2.52-2.04.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.2-.84-2.21-3.33ZM14.87 6.53c.57-.7.96-1.66.85-2.63-.82.03-1.83.55-2.42 1.24-.52.61-.98 1.6-.86 2.55.92.07 1.86-.46 2.43-1.16Z" />
    </svg>
  );
}

function GooglePlayTriangleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[17px] h-[17px] shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M3.6 2.4c-.3.32-.48.8-.48 1.42v16.36c0 .62.18 1.1.48 1.42l.08.07 9.16-9.16v-.22L3.68 2.33l-.08.07Z" />
      <path fill="#FBBC04" d="m15.9 15.54-3.06-3.05v-.22l3.06-3.06.07.04 3.62 2.06c1.04.59 1.04 1.55 0 2.14l-3.62 2.06-.07.03Z" />
      <path fill="#EA4335" d="M15.97 15.51 12.84 12.38 3.6 21.62c.34.36.9.4 1.53.05l10.84-6.16Z" />
      <path fill="#34A853" d="M15.97 9.25 5.13 3.09c-.63-.35-1.19-.3-1.53.05l9.24 9.24 3.13-3.13Z" />
    </svg>
  );
}

function YoutubeOutlineIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className="w-[15px] h-[15px] shrink-0" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer({
  onNavigateSection,
  onOpenCollection,
  onOpenShowroom,
  onOpenRates,
  onOpenStores,
}: FooterProps) {
  const [policyModalKey, setPolicyModalKey] = useState<string | null>(null);

  useEffect(() => {
    if (!policyModalKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPolicyModalKey(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [policyModalKey]);

  const scrollToTop = () => {
    window.dispatchEvent(new CustomEvent('lalithaa:hero-reset'));
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const handleCategoryRoute = (
    e: MouseEvent<HTMLAnchorElement>,
    category?: DiamondCategoryTab
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpenCollection(category);
  };

  const colLinkClass =
    'inline-flex items-center gap-2 text-[13px] font-sans-clean text-[#D7E0F0]/90 hover:text-[#E6C792] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792] rounded-xs w-fit';

  const activePolicy = policyModalKey ? POLICY_COPY[policyModalKey] : null;

  return (
    <footer
      aria-label="Lalithaa Jewellery Site Footer"
      className="relative z-10 w-full bg-[#081748] text-[#FAF6EE] select-none"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-9 sm:pt-11 pb-6">
        {/* 4-Column Structure: Logo & App Access | Shopping Links | Customer Care | Social & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.9fr_1fr_1.05fr] gap-y-8 lg:gap-y-0">
          {/* Column 1: Logo & App Access */}
          <div className="lg:pr-8 flex flex-col justify-between">
            <div>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Lalithaa Jewellery — Back to top"
                className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C792] rounded-xs"
              >
                <img
                  src="/lalithaa_logo.svg"
                  alt="Lalithaa Jewellery"
                  loading="eager"
                  decoding="async"
                  style={{ filter: 'brightness(0) invert(1)' }}
                  className="h-[58px] sm:h-[64px] w-auto object-contain"
                />
              </button>

              <div className="w-full max-w-[248px] h-[1px] bg-white/14 my-4" aria-hidden="true" />

              <p className="text-[11px] uppercase tracking-[0.16em] text-[#C8A265] font-sans-clean font-medium mb-2.5">
                Lalithaa Jewellery App
              </p>

              <div className="flex items-center gap-3.5">
                <div className="w-[86px] h-[86px] rounded-[8px] bg-white p-1.5 shadow-[0_6px_16px_rgba(0,0,0,0.28)] shrink-0">
                  <img
                    src="/lalithaa-app-qr.svg"
                    alt="QR code to download the Lalithaa Jewellery App"
                    loading="eager"
                    decoding="async"
                    className="w-full h-full block"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={APP_STORE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="w-[138px] h-[38px] rounded-[6px] border border-white/40 bg-[#040B24] hover:bg-[#0D1E52] hover:border-[#E6C792] px-2.5 flex items-center gap-2 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792]"
                  >
                    <AppleLogoIcon />
                    <span className="leading-[1.08]">
                      <span className="block text-[8px] font-sans-clean text-white/85">
                        Download on the
                      </span>
                      <span className="block text-[12px] font-sans-clean font-semibold tracking-tight">
                        App Store
                      </span>
                    </span>
                  </a>

                  <a
                    href={GOOGLE_PLAY_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="w-[138px] h-[38px] rounded-[6px] border border-white/40 bg-[#040B24] hover:bg-[#0D1E52] hover:border-[#E6C792] px-2.5 flex items-center gap-2 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792]"
                  >
                    <GooglePlayTriangleIcon />
                    <span className="leading-[1.08]">
                      <span className="block text-[7.5px] uppercase tracking-wider font-sans-clean text-white/85">
                        GET IT ON
                      </span>
                      <span className="block text-[12px] font-sans-clean font-semibold tracking-tight">
                        Google Play
                      </span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Shopping Links (unique destinations listed once) */}
          <div className="lg:border-l lg:border-white/12 lg:px-8">
            <h3 className="font-serif font-normal text-[19px] text-[#FAF6EE]">
              Shop Jewellery
            </h3>
            <div className="w-8 h-[1.5px] bg-[#C8A265] mt-2 mb-4" aria-hidden="true" />
            <ul className="space-y-2">
              <li>
                <a
                  href="/collection"
                  onClick={(e) => handleCategoryRoute(e, 'all')}
                  className={colLinkClass}
                >
                  All Diamond Jewellery
                </a>
              </li>
              <li>
                <a
                  href="/collection?category=rings"
                  onClick={(e) => handleCategoryRoute(e, 'rings')}
                  className={colLinkClass}
                >
                  Rings
                </a>
              </li>
              <li>
                <a
                  href="/collection?category=earrings"
                  onClick={(e) => handleCategoryRoute(e, 'earrings')}
                  className={colLinkClass}
                >
                  Earrings
                </a>
              </li>
              <li>
                <a
                  href="/collection?category=necklaces"
                  onClick={(e) => handleCategoryRoute(e, 'necklaces')}
                  className={colLinkClass}
                >
                  Necklaces
                </a>
              </li>
              <li>
                <a
                  href="/collection?category=bracelets"
                  onClick={(e) => handleCategoryRoute(e, 'bracelets')}
                  className={colLinkClass}
                >
                  Bracelets
                </a>
              </li>
              <li>
                <a
                  href="#stone-shape"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('stone-shape');
                  }}
                  className={colLinkClass}
                >
                  Diamond Shapes
                </a>
              </li>
              <li>
                <a
                  href="#shop-diamonds"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('shop-diamonds');
                  }}
                  className={colLinkClass}
                >
                  Shop by Category
                </a>
              </li>
              <li>
                <a
                  href="#shop-by-occasion"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('shop-by-occasion');
                  }}
                  className={colLinkClass}
                >
                  Shop by Occasion
                </a>
              </li>
              <li>
                <a
                  href="#craftsmanship"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('craftsmanship');
                  }}
                  className={colLinkClass}
                >
                  Craftsmanship
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care & Showrooms */}
          <div className="lg:border-l lg:border-white/12 lg:px-8">
            <h3 className="font-serif font-normal text-[19px] text-[#FAF6EE]">
              Customer Care
            </h3>
            <div className="w-8 h-[1.5px] bg-[#C8A265] mt-2 mb-4" aria-hidden="true" />
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenStores}
                  className={colLinkClass}
                >
                  Find a Showroom
                </button>
              </li>
              <li>
                <a
                  href="/virtual-showroom"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenShowroom();
                  }}
                  className={colLinkClass}
                >
                  Take a Virtual Tour
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenRates}
                  className={colLinkClass}
                >
                  Gold &amp; Diamond Rates
                </button>
              </li>
              <li>
                <a
                  href="#enquiry"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('enquiry');
                  }}
                  className={colLinkClass}
                >
                  Enquiry Desk
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalKey('faqs')}
                  className={colLinkClass}
                >
                  FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalKey('shipping')}
                  className={colLinkClass}
                >
                  Shipping &amp; Pickup
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalKey('returns')}
                  className={colLinkClass}
                >
                  Returns &amp; Exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalKey('privacy')}
                  className={colLinkClass}
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Social & Contact + Accepted Payments */}
          <div className="lg:border-l lg:border-white/12 lg:pl-8">
            <h3 className="font-serif font-normal text-[19px] text-[#FAF6EE]">
              Contact &amp; Connect
            </h3>
            <div className="w-8 h-[1.5px] bg-[#C8A265] mt-2 mb-4" aria-hidden="true" />

            <ul className="space-y-2.5">
              <li>
                <a href="tel:04428141177" className={colLinkClass}>
                  <Phone className="w-4 h-4 text-[#C8A265] shrink-0" aria-hidden="true" />
                  <span>044 - 2814 1177</span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={colLinkClass}
                >
                  <MessageCircle className="w-4 h-4 text-[#C8A265] shrink-0" aria-hidden="true" />
                  <span>WhatsApp Concierge</span>
                </a>
              </li>
              <li>
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={colLinkClass}
                >
                  <YoutubeOutlineIcon />
                  <span>Lalithaa on YouTube</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_SITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={colLinkClass}
                >
                  <Globe className="w-4 h-4 text-[#C8A265] shrink-0" aria-hidden="true" />
                  <span>lalithaajewellery.com</span>
                </a>
              </li>
            </ul>

            <div className="w-full h-[1px] bg-white/12 my-5" aria-hidden="true" />

            <h3 className="font-serif font-normal text-[17px] text-[#FAF6EE]">
              Accepted payments
            </h3>

            <div className="mt-3 flex items-center gap-2.5" aria-label="Accepted payment methods: Visa, Mastercard, UPI">
              {/* VISA Badge */}
              <div className="h-[30px] w-[48px] rounded-[4px] bg-[#FAF6EE] flex items-center justify-center px-1.5 shadow-xs">
                <svg viewBox="0 0 60 20" className="w-full h-3.5" aria-hidden="true">
                  <text
                    x="30"
                    y="15.5"
                    textAnchor="middle"
                    fill="#1A1F71"
                    fontFamily="sans-serif"
                    fontWeight="800"
                    fontStyle="italic"
                    fontSize="15.5"
                    letterSpacing="-0.5"
                  >
                    VISA
                  </text>
                </svg>
              </div>

              {/* Mastercard Badge */}
              <div className="h-[30px] w-[48px] rounded-[4px] bg-[#FAF6EE] flex items-center justify-center shadow-xs">
                <svg viewBox="0 0 42 26" className="w-8 h-5" aria-hidden="true">
                  <circle cx="16" cy="13" r="8.5" fill="#EB001B" />
                  <circle cx="26" cy="13" r="8.5" fill="#F79E1B" fillOpacity="0.9" />
                </svg>
              </div>

              {/* UPI Badge */}
              <div className="h-[30px] w-[48px] rounded-[4px] bg-[#FAF6EE] flex items-center justify-center px-1 shadow-xs">
                <svg viewBox="0 0 56 20" className="w-full h-3.5" aria-hidden="true">
                  <text
                    x="6"
                    y="14.5"
                    fill="#3F4756"
                    fontFamily="sans-serif"
                    fontWeight="800"
                    fontStyle="italic"
                    fontSize="12"
                  >
                    UPI
                  </text>
                  <polygon points="39,4 46,10 39,16" fill="#F37E20" />
                  <polygon points="44,4 51,10 44,16" fill="#098944" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-8 pt-4 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] font-sans-clean text-[#C7D2E6]/85">
          <p>© {new Date().getFullYear()} Lalithaa Jewellery</p>

          <button
            type="button"
            onClick={() => setPolicyModalKey('terms')}
            className="hover:text-[#E6C792] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792] rounded-xs"
          >
            Terms &amp; Conditions
          </button>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 hover:text-[#E6C792] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C792] rounded-xs"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Policy Info Modal */}
      {activePolicy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-policy-title"
          className="fixed inset-0 z-[100] bg-[#040B20]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPolicyModalKey(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[14px] border border-[#C8A265]/40 bg-[#FAF6ED] text-[#0E1B38] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h4 id="footer-policy-title" className="font-serif text-[24px] leading-tight text-[#0E1B38]">
                {activePolicy.title}
              </h4>
              <button
                type="button"
                onClick={() => setPolicyModalKey(null)}
                aria-label="Close policy dialog"
                className="p-1 rounded-full text-[#0E1B38]/70 hover:text-[#0E1B38] hover:bg-[#EBDCC3]/60 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 font-sans-clean text-[13.5px] leading-relaxed text-[#28334A]">
              {activePolicy.body}
            </p>
            <div className="mt-5 pt-4 border-t border-[#DFD2C0] flex items-center justify-between gap-3 text-[12.5px]">
              <a
                href={OFFICIAL_SITE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[#7D5B2B] hover:underline"
              >
                Visit lalithaajewellery.com
              </a>
              <a
                href="tel:04428141177"
                className="font-medium text-[#0E1B38] hover:underline"
              >
                Call 044 - 2814 1177
              </a>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
