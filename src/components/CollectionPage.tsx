import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Eye,
  Heart,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  SITE_CATALOG_ENTRIES,
  type DiamondCatalogItem,
  type DiamondCategoryTab,
  type HeroProductKey,
} from '../data/diamondCatalog';

interface CollectionPageProps {
  wishlistIds: string[];
  bagIds: string[];
  initialCategory?: DiamondCategoryTab;
  onBack: () => void;
  onQuickView: (id: string) => void;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (id: string) => void;
  onOpenProduct3D: (key: HeroProductKey) => void;
  onOpenProductDetail?: (item: DiamondCatalogItem, startIn3D?: boolean) => void;
  onEnquire: (pieceTitle: string) => void;
  onOpenWishlist?: () => void;
  onOpenBag?: () => void;
}

const FILTER_TABS: { id: DiamondCategoryTab; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'rings', label: 'Rings' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'necklaces', label: 'Necklaces' },
  { id: 'bracelets', label: 'Bracelets' },
];

export function CollectionPage({
  wishlistIds,
  bagIds,
  initialCategory = 'all',
  onBack,
  onQuickView,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct3D,
  onOpenProductDetail,
  onEnquire,
  onOpenWishlist,
  onOpenBag,
}: CollectionPageProps) {
  const [category, setCategory] = useState<DiamondCategoryTab>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [only3D, setOnly3D] = useState(false);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const countsByCategory = useMemo(() => {
    const counts: Record<DiamondCategoryTab, number> = {
      all: SITE_CATALOG_ENTRIES.length,
      rings: 0,
      earrings: 0,
      necklaces: 0,
      bracelets: 0,
    };
    for (const item of SITE_CATALOG_ENTRIES) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SITE_CATALOG_ENTRIES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (only3D && !item.modelUrl) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.categoryDisplay.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
      );
    });
  }, [category, only3D, searchQuery]);

  const handleViewDetails = (item: DiamondCatalogItem, startIn3D = false) => {
    if (onOpenProductDetail) {
      onOpenProductDetail(item, startIn3D);
      return;
    }
    if (startIn3D && item.productRouteKey) {
      onOpenProduct3D(item.productRouteKey);
      return;
    }
    onQuickView(item.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#F3EADF] text-[#0E1B38] selection:bg-[#0E1B38] selection:text-[#FAF6EE]">
      {/* Sticky Showroom Sub-Header */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#E3D5C1]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="inline-flex items-center gap-2 text-[13px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </a>

            <span className="h-4 w-px bg-[#D8CBB8] shrink-0" aria-hidden="true" />

            <span className="font-serif text-[18px] sm:text-[21px] tracking-[-0.01em] text-[#0E1B38] truncate">
              Lalithaa Jewellery
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[12px] font-sans-clean font-medium text-[#0E1B38] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlistIds.length > 0 ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Wishlist</span>
                <span className="text-[#8A6836]">({wishlistIds.length})</span>
              </button>
            )}

            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[12px] font-sans-clean font-medium text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E6C792]" aria-hidden="true" />
                <span className="hidden sm:inline">Bag</span>
                <span>({bagIds.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 lg:py-14">
        {/* Editorial Intro Banner */}
        <section aria-labelledby="products-page-heading" className="pb-7 border-b border-[#D8CBB8]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-8 h-[1.5px] bg-[#B8925A]" aria-hidden="true" />
                <span className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  Fine Natural Diamonds · Panagal Park Salon
                </span>
              </div>
              <h1
                id="products-page-heading"
                className="font-serif font-normal text-[36px] sm:text-[46px] lg:text-[54px] leading-[1.03] tracking-[-0.015em] text-[#0E1B38]"
              >
                The Diamond Collection
              </h1>
              <p className="mt-3 font-sans-clean text-[14.5px] sm:text-[15.5px] text-[#28334A]/85 leading-relaxed max-w-[58ch]">
                Discover IGI-certified natural diamond rings, floral necklaces, articulated drop earrings, and hand-set bracelets crafted in BIS hallmarked gold and platinum.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 self-start lg:self-end rounded-lg border border-[#DECBB0] bg-[#FFFDF8]/90 px-4 py-2.5 text-[12px] font-sans-clean text-[#28334A]">
              <ShieldCheck className="w-4 h-4 text-[#8A6836] shrink-0" aria-hidden="true" />
              <span>Natural VVS–EF Diamonds · Zero Hidden V.A. Desk</span>
            </div>
          </div>

          {/* Category Filter Tabs, Search & 3D Filter Bar */}
          <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-2"
            >
              {FILTER_TABS.map((tab) => {
                const selected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCategory(tab.id)}
                    className={`px-4 py-2 rounded-full text-[13px] font-sans-clean font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                      selected
                        ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                        : 'bg-[#FFFDF8] text-[#0E1B38] border-[#D8CBB8] hover:border-[#0E1B38]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`ml-1.5 text-[11px] ${
                        selected ? 'text-[#E6C792]' : 'text-[#8A6836]'
                      }`}
                    >
                      ({countsByCategory[tab.id]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial min-w-[220px]">
                <Search
                  className="w-3.5 h-3.5 text-[#8A6836] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rings, cuts, settings…"
                  aria-label="Search diamond products"
                  className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#D8CBB8] bg-[#FFFDF8] text-[13px] font-sans-clean text-[#0E1B38] placeholder:text-[#7D7062] focus:outline-none focus:border-[#0E1B38]"
                />
              </div>

              <button
                type="button"
                aria-pressed={only3D}
                onClick={() => setOnly3D((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                  only3D
                    ? 'bg-[#7D5B2B] text-[#FAF6EE] border-[#7D5B2B]'
                    : 'bg-[#FFFDF8] text-[#0E1B38] border-[#D8CBB8] hover:border-[#7D5B2B]'
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3D View Ready</span>
              </button>
            </div>
          </div>
        </section>

        {/* Product Cards Grid */}
        {visibleItems.length === 0 ? (
          <div className="my-14 py-14 px-6 rounded-[14px] border border-[#E2D4BF] bg-[#FFFDF8] text-center max-w-lg mx-auto">
            <Sparkles className="w-7 h-7 text-[#B8925A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-serif text-[26px] text-[#0E1B38]">No pieces match this filter</h2>
            <p className="mt-2 font-sans-clean text-[13.5px] text-[#28334A]/80">
              Reset your search term or category filter to browse the complete curated diamond collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
                setOnly3D(false);
              }}
              className="mt-5 px-5 py-2.5 rounded-full bg-[#0E1B38] text-[#FAF6EE] text-[12.5px] font-sans-clean font-medium hover:bg-[#192852] transition-colors cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {visibleItems.map((item) => {
              const isSaved = wishlistIds.includes(item.id);
              const isInBag = bagIds.includes(item.id);
              const imageFocusClass =
                item.id === 'halo-engagement-rings' ? 'object-cover object-[14%_50%]' : 'object-cover object-center';

              return (
                <article
                  key={item.id}
                  className="group rounded-[14px] border border-[#DFD2C0] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden shadow-[0_10px_28px_rgba(14,27,56,0.045)] transition-colors flex flex-col"
                >
                  {/* Visual Thumbnail Stage -> Navigates to Product Details Page */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#EADAC2_60%,#DEC7A6_100%)]">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item)}
                      aria-label={`Inspect ${item.title} details`}
                      className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          item.isCutout
                            ? 'object-contain p-6 drop-shadow-[0_14px_18px_rgba(62,40,14,0.22)]'
                            : imageFocusClass
                        }`}
                      />
                    </button>

                    {/* Top-Left 3D Indicator Badge when Interactive GLB Available */}
                    {item.modelUrl && (
                      <button
                        type="button"
                        onClick={() => handleViewDetails(item, true)}
                        className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#0E1B38]/85 hover:bg-[#0E1B38] backdrop-blur-xs text-[#FAF6EE] px-3 py-1 text-[11px] font-sans-clean font-medium tracking-wide cursor-pointer transition-colors"
                      >
                        <Box className="w-3 h-3 text-[#E6C792]" aria-hidden="true" />
                        <span>3D View</span>
                      </button>
                    )}

                    {/* Top-Right Wishlist Toggle */}
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                      className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#FFFDF8]/90 hover:bg-[#FFFDF8] border border-[#DFD2C0] flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isSaved ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Product Card Copy & Specifications */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                        {item.categoryDisplay}
                      </p>

                      <h2 className="mt-1.5 font-serif text-[25px] leading-[1.14] text-[#0E1B38]">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(item)}
                          className="text-left hover:text-[#7D5B2B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
                        >
                          {item.title}
                        </button>
                      </h2>

                      <p className="mt-2 font-sans-clean text-[13px] text-[#28334A]/85 leading-relaxed">
                        {item.specs}
                      </p>

                      <p className="mt-3 text-[11px] font-sans-clean font-medium text-[#6C5840]">
                        {item.certification}
                      </p>
                    </div>

                    {/* Card Action Bar */}
                    <div className="mt-5 pt-4 border-t border-[#ECE2D0] flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(item)}
                        className="flex-1 min-w-[128px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-4 py-2 text-[12px] font-sans-clean font-medium transition-colors cursor-pointer"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToBag(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                          isInBag
                            ? 'border-[#0E1B38] bg-[#0E1B38]/8 text-[#0E1B38]'
                            : 'border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38]'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isInBag ? 'In Bag' : 'Add'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickView(item.id)}
                        aria-label={`Quick view ${item.title}`}
                        title="Quick View"
                        className="w-8 h-8 rounded-full border border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38] inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Calm Showroom Consultation Banner */}
        <section className="mt-12 rounded-[14px] border border-[#E2D4BF] bg-[#FFFDF8] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
              Personalised Salon Assistance
            </p>
            <h2 className="mt-1.5 font-serif text-[26px] sm:text-[30px] text-[#0E1B38] leading-tight">
              Need live stone sizing or a custom carat quotation?
            </h2>
            <p className="mt-1.5 font-sans-clean text-[13.5px] text-[#28334A]/85 max-w-[54ch]">
              Speak directly with our Panagal Park gemologists for transparent diamond pricing and video viewing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:04428141177"
              className="inline-flex items-center gap-2 rounded-full border border-[#0E1B38]/35 bg-[#FAF5EB] hover:bg-white text-[#0E1B38] px-4 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
              <span>044 - 2814 1177</span>
            </a>
            <button
              type="button"
              onClick={() => onEnquire('Custom Diamond Collection Inquiry')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer"
            >
              <span>Request Concierge Call</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
