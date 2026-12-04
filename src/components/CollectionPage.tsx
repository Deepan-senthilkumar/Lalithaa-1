import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Check,
  Eye,
  Heart,
  Phone,
  Search,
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

const FILTER_TABS: { id: DiamondCategoryTab; label: string; title: string }[] = [
  { id: 'all', label: 'All Pieces', title: 'The Diamond Collection' },
  { id: 'rings', label: 'Rings', title: 'Diamond Rings' },
  { id: 'earrings', label: 'Earrings', title: 'Diamond Earrings' },
  { id: 'necklaces', label: 'Necklaces', title: 'Diamond Necklaces' },
  { id: 'bracelets', label: 'Bracelets', title: 'Diamond Bracelets' },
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
        item.specs.toLowerCase().includes(q) ||
        item.metalOptions.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [category, only3D, searchQuery]);

  const activeTabMeta = FILTER_TABS.find((t) => t.id === category) ?? FILTER_TABS[0];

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

  const handleSelectTab = (nextCategory: DiamondCategoryTab) => {
    setCategory(nextCategory);
    if (typeof window !== 'undefined') {
      const nextUrl = nextCategory === 'all' ? '/collection' : `/collection?category=${nextCategory}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState({}, '', nextUrl);
      }
    }
  };

  const gridClass =
    visibleItems.length === 1
      ? 'grid-cols-1'
      : visibleItems.length === 2 || visibleItems.length === 4
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="w-full bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#F4EBD9] text-[#0E1B38]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-5 pb-12 sm:pt-7 sm:pb-16">
        {/* Quiet Editorial Breadcrumb Strip */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[12px] font-sans-clean text-[#6E5E4F] pb-5"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="hover:text-[#0E1B38] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
          >
            Home
          </a>
          <span className="text-[#C8B8A2]" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={() => handleSelectTab('all')}
            className="hover:text-[#0E1B38] transition-colors cursor-pointer"
          >
            Diamond Collection
          </button>
          {category !== 'all' && (
            <>
              <span className="text-[#C8B8A2]" aria-hidden="true">
                /
              </span>
              <span className="text-[#0E1B38] font-medium">{activeTabMeta.label}</span>
            </>
          )}
        </nav>

        {/* Editorial Catalogue Header */}
        <section aria-labelledby="products-page-heading" className="pb-0">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6">
            <div>
              <div className="w-10 h-[1.5px] bg-[#C8A265] mb-3.5" aria-hidden="true" />
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Panagal Park Salon · Natural VVS–EF Diamonds
              </p>
              <h1
                id="products-page-heading"
                className="mt-2 font-serif font-normal text-[36px] sm:text-[44px] lg:text-[50px] leading-[1.04] tracking-[-0.015em] text-[#0E1B38]"
              >
                {activeTabMeta.title}
              </h1>
              <p className="mt-2.5 font-sans-clean text-[14.5px] text-[#28334A]/85 leading-relaxed max-w-[54ch]">
                IGI-certified solitaires, floral necklaces, articulated drops, and tennis bracelets crafted in BIS hallmarked 18K gold and 950 platinum.
              </p>
            </div>

            <p className="font-sans-clean text-[12.5px] text-[#6E5E4F] shrink-0">
              Showing <span className="font-medium text-[#0E1B38]">{visibleItems.length}</span>{' '}
              {visibleItems.length === 1 ? 'curated piece' : 'curated pieces'}
            </p>
          </div>

          {/* Hairline Editorial Filter Bar (Matches Homepage Occasion Tabs Style) */}
          <div className="border-y border-[#E2D4BF] py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {FILTER_TABS.map((tab) => {
                const selected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative py-1.5 text-[13.5px] font-sans-clean transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] ${
                      selected
                        ? 'text-[#0E1B38] font-medium'
                        : 'text-[#5E5247] hover:text-[#0E1B38]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 text-[11.5px] text-[#8A6836]">
                      ({countsByCategory[tab.id]})
                    </span>
                    {selected && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0E1B38]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-[270px]">
                <Search
                  className="w-3.5 h-3.5 text-[#8A6836] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pieces, cuts or metals…"
                  aria-label="Search diamond products"
                  className="w-full pl-9 pr-3 py-1.5 rounded-[2px] border border-[#D8CBB8] bg-[#FFFDF8] text-[13px] font-sans-clean text-[#0E1B38] placeholder:text-[#7D7062] focus:outline-none focus:border-[#0E1B38]"
                />
              </div>

              <button
                type="button"
                aria-pressed={only3D}
                onClick={() => setOnly3D((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] border text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                  only3D
                    ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                    : 'bg-[#FFFDF8] text-[#0E1B38] border-[#D8CBB8] hover:border-[#0E1B38]'
                }`}
              >
                <Box className="w-3.5 h-3.5 text-[#C8A265]" aria-hidden="true" />
                <span>3D Inspect Ready</span>
              </button>
            </div>
          </div>
        </section>

        {/* Product Showcase Grid */}
        {visibleItems.length === 0 ? (
          <div className="my-14 py-14 px-6 rounded-[4px] border border-[#E2D4BF] bg-[#FFFDF8] text-center max-w-lg mx-auto">
            <Sparkles className="w-7 h-7 text-[#B8925A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-serif text-[26px] text-[#0E1B38]">No pieces match this filter</h2>
            <p className="mt-2 font-sans-clean text-[13.5px] text-[#28334A]/80">
              Reset your search term or filter to view the complete curated diamond collection.
            </p>
            <button
              type="button"
              onClick={() => {
                handleSelectTab('all');
                setSearchQuery('');
                setOnly3D(false);
              }}
              className="mt-5 px-5 py-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] text-[#FAF6EE] text-[12.5px] font-sans-clean font-medium hover:bg-[#192852] transition-colors cursor-pointer"
            >
              Show All Pieces
            </button>
          </div>
        ) : visibleItems.length === 1 ? (
          // Single Filtered Category Item -> Intentional Architectural Horizontal Feature Card
          (() => {
            const item = visibleItems[0];
            const isSaved = wishlistIds.includes(item.id);
            const isInBag = bagIds.includes(item.id);
            return (
              <article className="mt-8 rounded-[4px] border border-[#E2D4BF] bg-[#FFFDF8] overflow-hidden shadow-[0_12px_30px_rgba(14,27,56,0.05)] grid grid-cols-1 md:grid-cols-[1.12fr_1fr]">
                <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[380px] overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#EADAC2_65%,#DFC9A8_100%)]">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(item)}
                    aria-label={`Inspect ${item.title} details`}
                    className="w-full h-full block cursor-pointer group"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="eager"
                      decoding="sync"
                      className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                        item.isCutout
                          ? 'object-contain p-8 drop-shadow-[0_16px_22px_rgba(62,40,14,0.22)]'
                          : 'object-cover object-center'
                      }`}
                    />
                  </button>

                  {item.modelUrl && (
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item, true)}
                      className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-[2px] bg-[#0E1B38]/90 hover:bg-[#0E1B38] text-[#FAF6EE] px-3 py-1.5 text-[11.5px] font-sans-clean font-medium tracking-wide cursor-pointer transition-colors"
                    >
                      <Box className="w-3.5 h-3.5 text-[#E6C792]" aria-hidden="true" />
                      <span>Inspect 3D</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(item.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] border border-[#DFD2C0] flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${isSaved ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                  <div className="w-8 h-[1.5px] bg-[#C8A265] mb-3" aria-hidden="true" />
                  <p className="font-sans-clean text-[11px] uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                    {item.categoryDisplay}
                  </p>
                  <h2 className="mt-2 font-serif text-[30px] sm:text-[34px] leading-[1.1] text-[#0E1B38]">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item)}
                      className="text-left hover:text-[#7D5B2B] transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>
                  </h2>
                  <p className="mt-3 font-sans-clean text-[14.5px] text-[#28334A]/90 leading-relaxed">
                    {item.longDescription}
                  </p>
                  <p className="mt-3 text-[12px] font-sans-clean text-[#6E5E4F]">
                    Finishes: {item.metalOptions.join(' · ')}
                  </p>
                  <p className="mt-1 text-[11.5px] font-sans-clean font-medium text-[#8A6836]">
                    {item.certification}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#ECE2D0] flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item)}
                      className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer"
                    >
                      <span>View Piece Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToBag(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-4 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
                        isInBag
                          ? 'border-[#0E1B38] bg-[#0E1B38]/8 text-[#0E1B38]'
                          : 'border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38]'
                      }`}
                    >
                      {isInBag ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isInBag ? 'In Bag' : 'Add to Bag'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })()
        ) : (
          <div className={`mt-8 grid ${gridClass} gap-6 lg:gap-7`}>
            {visibleItems.map((item) => {
              const isSaved = wishlistIds.includes(item.id);
              const isInBag = bagIds.includes(item.id);
              const imageFocusClass =
                item.id === 'halo-engagement-rings'
                  ? 'object-cover object-[14%_50%]'
                  : 'object-cover object-center';

              return (
                <article
                  key={item.id}
                  data-catalog-card={item.id}
                  className="group rounded-[4px] border border-[#E2D4BF] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden shadow-[0_8px_24px_rgba(14,27,56,0.04)] transition-colors flex flex-col"
                >
                  {/* Visual Thumbnail Stage */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#EADAC2_65%,#DFC9A8_100%)]">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item)}
                      aria-label={`Inspect ${item.title} details`}
                      className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          item.isCutout
                            ? 'object-contain p-6 drop-shadow-[0_14px_18px_rgba(62,40,14,0.22)]'
                            : imageFocusClass
                        }`}
                      />
                    </button>

                    {item.modelUrl && (
                      <button
                        type="button"
                        onClick={() => handleViewDetails(item, true)}
                        className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-[2px] bg-[#0E1B38]/88 hover:bg-[#0E1B38] text-[#FAF6EE] px-2.5 py-1 text-[11px] font-sans-clean font-medium tracking-wide cursor-pointer transition-colors"
                      >
                        <Box className="w-3 h-3 text-[#E6C792]" aria-hidden="true" />
                        <span>3D View</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`
                      }
                      className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] border border-[#DFD2C0] flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isSaved ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Product Card Copy & Actions */}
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

                      <p className="mt-3 text-[11.5px] font-sans-clean text-[#6E5E4F]">
                        {item.metalOptions.slice(0, 3).join(' · ')}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#ECE2D0] flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#0E1B38] bg-[#FAF4EC] hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] px-4 py-2 text-[12px] font-sans-clean font-medium transition-colors cursor-pointer"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToBag(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3.5 py-2 text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                          isInBag
                            ? 'border-[#0E1B38] bg-[#0E1B38] text-[#FAF6EE]'
                            : 'border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38]'
                        }`}
                      >
                        {isInBag ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{isInBag ? 'Added' : 'Bag'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickView(item.id)}
                        aria-label={`Quick view ${item.title}`}
                        title="Quick View"
                        className="w-8 h-8 rounded-[2px] border border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38] inline-flex items-center justify-center transition-colors cursor-pointer"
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

        {/* Calm Concierge Consultation Strip Above Common Footer */}
        <section className="mt-12 rounded-[4px] border border-[#E2D4BF] bg-[#FAF4EC] px-6 py-7 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
              Personalised Salon Assistance
            </p>
            <h2 className="mt-1.5 font-serif text-[26px] sm:text-[30px] text-[#0E1B38] leading-tight">
              Need diamond grading or a custom carat quotation?
            </h2>
            <p className="mt-1.5 font-sans-clean text-[13.5px] text-[#28334A]/85 max-w-[54ch]">
              Speak directly with our Panagal Park gemologists for transparent diamond pricing and video viewing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:04428141177"
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#0E1B38]/35 bg-[#FFFDF8] hover:bg-white text-[#0E1B38] px-4 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
              <span>044 - 2814 1177</span>
            </a>
            <button
              type="button"
              onClick={() => onEnquire(`${activeTabMeta.title} Enquiry`)}
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer"
            >
              <span>Request Concierge Call</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
