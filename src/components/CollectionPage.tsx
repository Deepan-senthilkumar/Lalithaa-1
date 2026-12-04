import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Camera,
  Heart,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  SITE_CATALOG_ENTRIES,
  type CollectionFilterState,
  type DiamondCatalogItem,
  type DiamondCategoryTab,
  type DiamondOccasionFilter,
  type DiamondShapeFilter,
  type HeroProductKey,
} from '../data/diamondCatalog';

interface CollectionPageProps {
  wishlistIds: string[];
  bagIds: string[];
  filters: CollectionFilterState;
  onFiltersChange: (next: CollectionFilterState) => void;
  onBack: () => void;
  onQuickView: (id: string) => void;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (id: string) => void;
  onOpenProduct3D: (key: HeroProductKey) => void;
  onOpenProductDetail?: (item: DiamondCatalogItem, startIn3D?: boolean) => void;
  onEnquire: (pieceTitle: string) => void;
}

const CATEGORY_TABS: { id: DiamondCategoryTab; label: string; title: string }[] = [
  { id: 'all', label: 'All Pieces', title: 'The Diamond Collection' },
  { id: 'rings', label: 'Rings', title: 'Diamond Rings' },
  { id: 'earrings', label: 'Earrings', title: 'Diamond Earrings' },
  { id: 'necklaces', label: 'Necklaces', title: 'Diamond Necklaces' },
  { id: 'bracelets', label: 'Bracelets', title: 'Diamond Bracelets' },
];

const OCCASION_FILTERS: { id: DiamondOccasionFilter; label: string }[] = [
  { id: 'all', label: 'All Occasions' },
  { id: 'engagement', label: 'Engagement' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'anniversary', label: 'Anniversary' },
];

const SHAPE_FILTERS: { id: DiamondShapeFilter; label: string }[] = [
  { id: 'all', label: 'All Shapes' },
  { id: 'pear', label: 'Pear' },
  { id: 'round', label: 'Round' },
  { id: 'oval', label: 'Oval' },
  { id: 'marquise', label: 'Marquise' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'heart', label: 'Heart' },
];

export function CollectionPage({
  wishlistIds,
  filters,
  onFiltersChange,
  onBack,
  onQuickView,
  onToggleWishlist,
  onOpenProduct3D,
  onOpenProductDetail,
  onEnquire,
}: CollectionPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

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
      if (filters.category !== 'all' && item.category !== filters.category) return false;
      if (filters.occasion !== 'all' && !item.occasions.includes(filters.occasion)) return false;
      if (filters.shape !== 'all' && !item.stoneShapes.includes(filters.shape)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.categoryDisplay.toLowerCase().includes(q) ||
        item.stoneShapeDisplay.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q) ||
        item.metalOptions.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [filters, searchQuery]);

  const activeCategoryMeta =
    CATEGORY_TABS.find((t) => t.id === filters.category) ?? CATEGORY_TABS[0];
  const activeShapeMeta = SHAPE_FILTERS.find((s) => s.id === filters.shape);
  const activeOccasionMeta = OCCASION_FILTERS.find((o) => o.id === filters.occasion);

  const dynamicHeadline = useMemo(() => {
    if (filters.occasion !== 'all' && activeOccasionMeta && filters.category === 'all') {
      return `${activeOccasionMeta.label} Diamond Jewellery`;
    }
    if (filters.shape !== 'all' && activeShapeMeta && filters.category === 'rings') {
      return `${activeShapeMeta.label}-Cut Diamond Rings`;
    }
    if (filters.shape !== 'all' && activeShapeMeta) {
      return `${activeShapeMeta.label}-Cut Diamond Pieces`;
    }
    return activeCategoryMeta.title;
  }, [filters, activeCategoryMeta, activeShapeMeta, activeOccasionMeta]);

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

  const hasActiveFilter =
    filters.category !== 'all' || filters.occasion !== 'all' || filters.shape !== 'all' || Boolean(searchQuery.trim());

  return (
    <div className="w-full bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#F4EBD9] text-[#0E1B38]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 pt-5 pb-12 sm:pt-7 sm:pb-16">
        {/* Contextual Breadcrumb Strip */}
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
            onClick={() => onFiltersChange({ category: 'all', occasion: 'all', shape: 'all' })}
            className="hover:text-[#0E1B38] transition-colors cursor-pointer"
          >
            Collection
          </button>
          {filters.category !== 'all' && (
            <>
              <span className="text-[#C8B8A2]" aria-hidden="true">
                /
              </span>
              <span className="text-[#0E1B38] font-medium">{activeCategoryMeta.label}</span>
            </>
          )}
          {filters.occasion !== 'all' && activeOccasionMeta && (
            <>
              <span className="text-[#C8B8A2]" aria-hidden="true">
                /
              </span>
              <span className="text-[#0E1B38] font-medium">{activeOccasionMeta.label}</span>
            </>
          )}
          {filters.shape !== 'all' && activeShapeMeta && (
            <>
              <span className="text-[#C8B8A2]" aria-hidden="true">
                /
              </span>
              <span className="text-[#0E1B38] font-medium">{activeShapeMeta.label} Cut</span>
            </>
          )}
        </nav>

        {/* Editorial Catalogue Header */}
        <section aria-labelledby="products-page-heading">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6">
            <div>
              <div className="w-10 h-[1.5px] bg-[#C8A265] mb-3.5" aria-hidden="true" />
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Panagal Park Salon · Natural VVS–EF Diamonds
              </p>
              <h1
                id="products-page-heading"
                className="mt-2 font-serif font-normal text-[34px] sm:text-[44px] lg:text-[50px] leading-[1.04] tracking-[-0.015em] text-[#0E1B38]"
              >
                {dynamicHeadline}
              </h1>
              <p className="mt-2.5 font-sans-clean text-[14px] sm:text-[15px] text-[#28334A]/85 leading-relaxed max-w-[56ch]">
                IGI-certified solitaires, floral necklaces, articulated drops, and tennis bracelets crafted in BIS hallmarked 18K gold and 950 platinum.
              </p>
            </div>

            <p className="font-sans-clean text-[12.5px] text-[#6E5E4F] shrink-0">
              Showing <span className="font-medium text-[#0E1B38]">{visibleItems.length}</span>{' '}
              {visibleItems.length === 1 ? 'curated piece' : 'curated pieces'}
            </p>
          </div>

          {/* Primary Category Underline Tabs + Search */}
          <div className="border-t border-[#E2D4BF] py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter collection by category"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {CATEGORY_TABS.map((tab) => {
                const selected = filters.category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onFiltersChange({ ...filters, category: tab.id })}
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

            <div className="relative w-full lg:w-[270px] shrink-0">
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
          </div>

          {/* Attribute Filter Row: Occasion + Diamond Shape */}
          <div className="border-y border-[#E2D4BF] py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836] font-medium mr-1">
                Occasion:
              </span>
              {OCCASION_FILTERS.map((occ) => {
                const active = filters.occasion === occ.id;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onFiltersChange({ ...filters, occasion: occ.id })}
                    className={`px-3 py-1 rounded-[2px] text-[12px] font-sans-clean border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                        : 'bg-[#FFFDF8] text-[#463D34] border-[#DFD2C0] hover:border-[#0E1B38]'
                    }`}
                  >
                    {occ.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="collection-shape-filter"
                className="text-[11px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836] font-medium"
              >
                Diamond Shape:
              </label>
              <select
                id="collection-shape-filter"
                value={filters.shape}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    shape: e.target.value as DiamondShapeFilter,
                  })
                }
                className="px-3 py-1 rounded-[2px] border border-[#D8CBB8] bg-[#FFFDF8] text-[12.5px] font-sans-clean text-[#0E1B38] focus:outline-none focus:border-[#0E1B38] cursor-pointer"
              >
                {SHAPE_FILTERS.map((shapeOpt) => (
                  <option key={shapeOpt.id} value={shapeOpt.id}>
                    {shapeOpt.label}
                  </option>
                ))}
              </select>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onFiltersChange({ category: 'all', occasion: 'all', shape: 'all' });
                  }}
                  className="ml-1 text-[12px] font-sans-clean text-[#7D5B2B] hover:text-[#0E1B38] underline underline-offset-4 cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Empty Filter Graceful Fallback */}
        {visibleItems.length === 0 ? (
          <div className="my-12 py-12 px-6 rounded-[4px] border border-[#E2D4BF] bg-[#FFFDF8] text-center max-w-xl mx-auto">
            <Sparkles className="w-7 h-7 text-[#B8925A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-serif text-[26px] text-[#0E1B38]">
              No matching catalogue pieces for this exact filter
            </h2>
            <p className="mt-2 font-sans-clean text-[13.5px] text-[#28334A]/85 leading-relaxed">
              {filters.shape !== 'all'
                ? `${activeShapeMeta?.label ?? 'Selected'}-cut bespoke mountings are curated to order at our Panagal Park salon. Reset filters to view ready-to-inspect collection pieces.`
                : 'Reset your search or attribute filters to browse the full Lalithaa diamond collection.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onFiltersChange({ category: 'all', occasion: 'all', shape: 'all' });
                }}
                className="px-5 py-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] text-[#FAF6EE] text-[12.5px] font-sans-clean font-medium hover:bg-[#192852] transition-colors cursor-pointer"
              >
                View All Collection Pieces
              </button>
              <button
                type="button"
                onClick={() => onEnquire(`${dynamicHeadline} Enquiry`)}
                className="px-5 py-2 rounded-[2px] border border-[#D8CBB8] bg-[#FAF4EC] hover:border-[#0E1B38] text-[#0E1B38] text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer"
              >
                Enquire for Custom Order
              </button>
            </div>
          </div>
        ) : (
          /* Uniform Product Grid: 2 Columns Mobile, 3 Columns Desktop, Consistent Card Proportions */
          <div className="mt-7 sm:mt-8 grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-7">
            {visibleItems.map((item) => {
              const isSaved = wishlistIds.includes(item.id);
              const imageFocusClass =
                item.id === 'halo-engagement-rings'
                  ? 'object-cover object-[14%_50%]'
                  : 'object-cover object-center';
              const displayPrice = item.price ?? 'Enquire for price';

              return (
                <article
                  key={item.id}
                  data-catalog-card={item.id}
                  className="group rounded-[4px] border border-[#E2D4BF] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden shadow-[0_8px_24px_rgba(14,27,56,0.04)] transition-colors flex flex-col"
                >
                  {/* Uniform 4:3 Image Frame */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#EADAC2_65%,#DFC9A8_100%)]">
                    <a
                      href={`/products/${item.slug}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        handleViewDetails(item);
                      }}
                      aria-label={`View ${item.title} details`}
                      className="w-full h-full block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          item.isCutout
                            ? 'object-contain p-4 sm:p-6 drop-shadow-[0_14px_18px_rgba(62,40,14,0.22)]'
                            : imageFocusClass
                        }`}
                      />
                    </a>

                    {/* Top-Left Feature Capability Pills (3D & Camera Try-On) */}
                    <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 flex flex-wrap gap-1.5">
                      {item.modelUrl && (
                        <button
                          type="button"
                          onClick={() => handleViewDetails(item, true)}
                          className="pointer-events-auto inline-flex items-center gap-1 rounded-[2px] bg-[#0E1B38]/88 hover:bg-[#0E1B38] text-[#FAF6EE] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-sans-clean font-medium tracking-wide cursor-pointer transition-colors"
                        >
                          <Box className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#E6C792]" aria-hidden="true" />
                          <span>3D View</span>
                        </button>
                      )}
                      {item.tryOnConfig && (
                        <span className="hidden sm:inline-flex items-center gap-1 rounded-[2px] bg-[#FAF4EC]/92 text-[#0E1B38] border border-[#D4C3AA] px-2 py-0.5 text-[10.5px] font-sans-clean font-medium">
                          <Camera className="w-2.5 h-2.5 text-[#8A6836]" aria-hidden="true" />
                          <span>Try-On</span>
                        </span>
                      )}
                    </div>

                    {/* Top-Right Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`
                      }
                      className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] border border-[#DFD2C0] flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                          isSaved ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Card Details & Honest Price / Enquiry Link */}
                  <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-sans-clean text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#8A6836] font-medium truncate">
                        {item.stoneShapeDisplay}
                      </p>

                      <h2 className="mt-1 font-serif text-[18px] sm:text-[23px] leading-[1.16] text-[#0E1B38]">
                        <a
                          href={`/products/${item.slug}`}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            handleViewDetails(item);
                          }}
                          className="hover:text-[#7D5B2B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
                        >
                          {item.title}
                        </a>
                      </h2>

                      <p className="mt-1.5 hidden sm:block font-sans-clean text-[13px] text-[#28334A]/85 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-[#ECE2D0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-sans-clean text-[11.5px] sm:text-[12.5px] font-medium text-[#5E5247]">
                        {displayPrice}
                      </span>

                      <a
                        href={`/products/${item.slug}`}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          handleViewDetails(item);
                        }}
                        className="inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Calm Showroom Consultation Banner */}
        <section className="mt-12 rounded-[4px] border border-[#E2D4BF] bg-[#FAF4EC] px-5 py-6 sm:px-8 sm:py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
              Personalised Salon Assistance
            </p>
            <h2 className="mt-1.5 font-serif text-[24px] sm:text-[28px] text-[#0E1B38] leading-tight">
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
              onClick={() => onEnquire(`${dynamicHeadline} Enquiry`)}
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
