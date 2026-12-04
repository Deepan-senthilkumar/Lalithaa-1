import { useEffect, useRef, useState } from 'react';
import {
  X,
  Search,
  MapPin,
  Phone,
  Heart,
  ShoppingBag,
  Clock,
  User,
  ArrowRight,
  Sparkles,
  Box,
} from 'lucide-react';
import {
  DIAMOND_CATALOG_BY_ID,
  SITE_CATALOG_ENTRIES,
  type DiamondCatalogItem,
} from '../data/diamondCatalog';
import type { HeroProductKey } from './JewelleryProductPage';

export type UtilityDialogType =
  | null
  | 'search'
  | 'recent'
  | 'wishlist'
  | 'bag'
  | 'profile'
  | 'rates'
  | 'stores'
  | 'enquire'
  | 'quickview';

export { SITE_CATALOG_ENTRIES, type DiamondCatalogItem };

interface HeaderUtilityModalsProps {
  activeDialog: UtilityDialogType;
  initialQuery?: string;
  quickViewProductId?: string | null;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenProductRoute?: (key: HeroProductKey) => void;
  onOpenShowroom?: () => void;
  wishlistIds: string[];
  bagIds: string[];
  recentIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (id: string) => void;
}

export function HeaderUtilityModals({
  activeDialog,
  initialQuery = '',
  quickViewProductId = null,
  onClose,
  onNavigateSection,
  onOpenProductRoute,
  onOpenShowroom,
  wishlistIds,
  bagIds,
  recentIds,
  onToggleWishlist,
  onAddToBag,
}: HeaderUtilityModalsProps) {
  const [query, setQuery] = useState(initialQuery);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery, activeDialog]);

  useEffect(() => {
    if (!activeDialog) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [activeDialog, onClose]);

  if (!activeDialog) return null;

  const q = query.trim().toLowerCase();
  const searchMatches = q
    ? SITE_CATALOG_ENTRIES.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.categoryDisplay.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      )
    : SITE_CATALOG_ENTRIES;

  const lookupItems = (ids: string[]) =>
    SITE_CATALOG_ENTRIES.filter((entry) => ids.includes(entry.id));

  const quickViewItem =
    (quickViewProductId ? DIAMOND_CATALOG_BY_ID[quickViewProductId] : null) ??
    SITE_CATALOG_ENTRIES[0];

  const titleMap: Record<Exclude<UtilityDialogType, null>, string> = {
    search: 'Diamond Catalogue',
    recent: 'Recently Viewed',
    wishlist: 'Your Wishlist',
    bag: 'Shopping Bag',
    profile: 'Client Profile',
    rates: 'Live Gold & Diamond Rates',
    stores: 'Find a Showroom',
    enquire: 'Private Diamond Concierge',
    quickview: quickViewItem.title,
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#071127]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="utility-dialog-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-[#FAF6EE] text-[#191B49] rounded-2xl border border-[#D8CBB8] shadow-2xl p-6 sm:p-7 max-h-[86vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5DAC8]">
          <div>
            <span className="font-cinzel text-[10px] tracking-[0.22em] uppercase text-[#8B6D43] font-semibold block mb-1">
              {activeDialog === 'quickview' ? quickViewItem.categoryDisplay : 'Lalithaa Jewellery'}
            </span>
            <h2 id="utility-dialog-title" className="font-serif text-[26px] leading-tight text-[#141A3D]">
              {titleMap[activeDialog]}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-full border border-[#191B49]/15 text-[#191B49]/75 hover:text-[#191B49] hover:bg-[#191B49]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="pt-4 overflow-y-auto flex-1 space-y-4">
          {activeDialog === 'quickview' && (
            <div className="space-y-4">
              <div
                className={`relative w-full aspect-[3/2] rounded-xl overflow-hidden border border-[#E5DAC8] ${
                  quickViewItem.isCutout
                    ? 'bg-gradient-to-br from-[#F2E3CF] via-[#E9D1B3] to-[#E2C39D] flex items-center justify-center p-6'
                    : 'bg-[#E9DBC9]'
                }`}
              >
                <img
                  src={quickViewItem.image}
                  alt={quickViewItem.title}
                  className={
                    quickViewItem.isCutout
                      ? 'w-full h-full object-contain drop-shadow-[0_14px_18px_rgba(62,36,14,0.28)]'
                      : 'w-full h-full object-cover object-center'
                  }
                />
              </div>

              <div className="space-y-1.5">
                <p className="font-serif text-[20px] text-[#141A3D]">{quickViewItem.description}</p>
                <p className="font-sans-clean text-[13px] leading-relaxed text-[#5C4F43]">
                  {quickViewItem.specs}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onAddToBag(quickViewItem.id)}
                  className="flex-1 min-w-[140px] py-2.5 px-4 rounded-full bg-[#191B49] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#12163A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{bagIds.includes(quickViewItem.id) ? 'Added to Bag' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(quickViewItem.id)}
                  aria-pressed={wishlistIds.includes(quickViewItem.id)}
                  className={`py-2.5 px-4 rounded-full border text-xs font-semibold flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer transition-colors ${
                    wishlistIds.includes(quickViewItem.id)
                      ? 'bg-[#191B49]/8 border-[#191B49] text-[#191B49]'
                      : 'border-[#191B49]/25 text-[#191B49] hover:bg-white'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlistIds.includes(quickViewItem.id) ? 'fill-[#8B2635] text-[#8B2635]' : ''
                    }`}
                  />
                  <span>{wishlistIds.includes(quickViewItem.id) ? 'Saved' : 'Wishlist'}</span>
                </button>

                {quickViewItem.productRouteKey && onOpenProductRoute && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProductRoute(quickViewItem.productRouteKey!);
                    }}
                    className="w-full py-2.5 px-4 rounded-full border border-[#B8925A] text-[#141A3D] bg-white/80 hover:bg-white text-xs font-semibold flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer transition-colors"
                  >
                    <Box className="w-4 h-4 text-[#8B6D43]" />
                    <span>Explore 360° / 3D Piece</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeDialog === 'search' && (
            <>
              <div className="flex items-center gap-2.5 bg-white border border-[#D8CBB8] rounded-lg px-3.5 py-2.5">
                <Search className="w-4 h-4 text-[#8B6D43] shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search rings, necklaces and more"
                  className="w-full bg-transparent text-[14px] text-[#141A3D] placeholder:text-[#8E8275] focus:outline-none"
                />
              </div>
              <div className="divide-y divide-[#E5DAC8]">
                {searchMatches.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#6E5F52]">
                    No pieces matched “{query}”.
                  </p>
                ) : (
                  searchMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection(item.sectionId);
                      }}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-white/60 px-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt=""
                          className={`w-12 h-12 rounded-md border border-[#E5DAC8] ${
                            item.isCutout
                              ? 'object-contain bg-white p-1'
                              : 'object-cover'
                          }`}
                        />
                        <div>
                          <p className="font-serif text-[17px] text-[#141A3D]">{item.title}</p>
                          <p className="text-[12px] text-[#6E5F52]">{item.categoryDisplay}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8B6D43] shrink-0" />
                    </button>
                  ))
                )}
              </div>
            </>
          )}

          {(activeDialog === 'recent' || activeDialog === 'wishlist' || activeDialog === 'bag') && (
            <div className="space-y-3">
              {(() => {
                const list = lookupItems(
                  activeDialog === 'recent'
                    ? recentIds
                    : activeDialog === 'wishlist'
                      ? wishlistIds
                      : bagIds
                );
                if (list.length === 0) {
                  const Icon =
                    activeDialog === 'recent'
                      ? Clock
                      : activeDialog === 'wishlist'
                        ? Heart
                        : ShoppingBag;
                  return (
                    <div className="py-8 text-center space-y-2">
                      <Icon className="w-7 h-7 mx-auto text-[#8B6D43]" />
                      <p className="font-sans-clean text-sm text-[#5C4F43]">
                        {activeDialog === 'recent'
                          ? 'Browse the hero or Shop Diamonds to see recently viewed creations here.'
                          : activeDialog === 'wishlist'
                            ? 'Your wishlist is currently empty.'
                            : 'Your shopping bag is currently empty.'}
                      </p>
                    </div>
                  );
                }
                return list.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 bg-white/80 rounded-xl border border-[#E5DAC8]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection(item.sectionId);
                      }}
                      className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className={`w-12 h-12 rounded-lg ${
                          item.isCutout ? 'object-contain bg-[#FAF6EE] p-1' : 'object-cover'
                        }`}
                      />
                      <div>
                        <p className="font-serif text-[17px] text-[#141A3D]">{item.title}</p>
                        <p className="text-[11.5px] text-[#6E5F52]">{item.categoryDisplay}</p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      {activeDialog !== 'bag' && (
                        <button
                          type="button"
                          onClick={() => onAddToBag(item.id)}
                          className="px-3 py-1.5 rounded-full bg-[#191B49] text-white text-xs font-medium hover:bg-[#12163A] cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      )}
                      {activeDialog === 'wishlist' && (
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(item.id)}
                          className="text-xs text-[#6E5F52] hover:text-[#141A3D] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}

          {activeDialog === 'rates' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/80 border border-[#E5DAC8] space-y-2">
                <div className="flex items-center gap-2 text-[#141A3D] font-medium text-sm">
                  <Sparkles className="w-4 h-4 text-[#8B6D43]" />
                  <span>Live Showroom Bullion &amp; Diamond Desk</span>
                </div>
                <p className="text-[13px] text-[#5C4F43] leading-relaxed">
                  Daily 22K / 24K gold rates and natural VVS-EF diamond quotations are confirmed directly at the Lalithaa Panagal Park showroom desk for complete transparency.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="tel:04428141177"
                  className="flex-1 py-3 px-4 rounded-full bg-[#191B49] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#12163A]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Desk: 044 - 2814 1177</span>
                </a>
                <a
                  href="https://wa.me/914428141177"
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-3 px-4 rounded-full border border-[#191B49]/30 text-[#191B49] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-white"
                >
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          )}

          {(activeDialog === 'stores' || activeDialog === 'enquire' || activeDialog === 'profile') && (
            <div className="space-y-4">
              {activeDialog === 'profile' ? (
                <div className="p-4 rounded-xl bg-white/80 border border-[#E5DAC8] flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#191B49] text-[#FAF6EE] flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-serif text-[19px] text-[#141A3D]">Lalithaa Private Client</p>
                    <p className="text-xs text-[#6E5F52]">
                      Wishlist ({wishlistIds.length}) · Bag ({bagIds.length}) · Panagal Park Salon
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-white/80 border border-[#E5DAC8] space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#141A3D]">
                    <MapPin className="w-4 h-4 text-[#8B6D43]" />
                    <span>Flagship Salon — Panagal Park, T. Nagar, Chennai</span>
                  </div>
                  <p className="text-[13px] text-[#5C4F43] leading-relaxed">
                    Visit our flagship diamond showroom or arrange a private video viewing with our certified gemologists.
                  </p>
                  {activeDialog === 'stores' && onOpenShowroom && (
                    <a
                      href="/virtual-showroom"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onClose();
                        onOpenShowroom();
                      }}
                      className="inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-semibold text-[#191B49] hover:text-[#7D5B2B] underline underline-offset-4 decoration-[#C8A265]"
                    >
                      <span>Take a Virtual Tour (360°)</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="tel:04428141177"
                  className="flex-1 py-3 px-4 rounded-full bg-[#191B49] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#12163A]"
                >
                  <Phone className="w-4 h-4" />
                  <span>044 - 2814 1177</span>
                </a>
                <a
                  href="https://wa.me/914428141177"
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-3 px-4 rounded-full border border-[#191B49]/30 text-[#191B49] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-white"
                >
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
