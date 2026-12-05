import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import {
  ShopByOccasionSection,
  type OccasionId,
} from './components/ShopByOccasionSection';
import { ShopDiamondsSection } from './components/ShopDiamondsSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { DiamondShapeSection } from './components/DiamondShapeSection';
import { EnquirySection } from './components/EnquirySection';
import { Footer } from './components/Footer';
import { type HeroProductKey } from './components/JewelleryProductPage';
import {
  HeaderUtilityModals,
  type UtilityDialogType,
} from './components/HeaderUtilityModals';
import {
  getCatalogItemBySlugOrKey,
  type CollectionFilterState,
  type DiamondCatalogItem,
  type DiamondCategoryTab,
  type DiamondOccasionFilter,
  type DiamondShapeFilter,
} from './data/diamondCatalog';

const LazyJewelleryProductPage = lazy(() =>
  import('./components/JewelleryProductPage').then((m) => ({
    default: m.JewelleryProductPage,
  }))
);

const LazyCollectionPage = lazy(() =>
  import('./components/CollectionPage').then((m) => ({
    default: m.CollectionPage,
  }))
);

const LazyVirtualShowroomView = lazy(() =>
  import('./components/VirtualShowroomView')
);

const VALID_CATEGORY_TABS = new Set<DiamondCategoryTab>([
  'all',
  'rings',
  'earrings',
  'necklaces',
  'bracelets',
]);

const VALID_OCCASION_FILTERS = new Set<DiamondOccasionFilter>([
  'all',
  'engagement',
  'wedding',
  'anniversary',
]);

const VALID_SHAPE_FILTERS = new Set<DiamondShapeFilter>([
  'all',
  'oval',
  'marquise',
  'emerald',
  'round',
  'pear',
  'heart',
]);

function parseCollectionFiltersFromSearch(search: string): CollectionFilterState {
  const params = new URLSearchParams(search);
  const rawCategory = params.get('category') as DiamondCategoryTab | null;
  const rawOccasion = params.get('occasion') as DiamondOccasionFilter | null;
  const rawShape = params.get('shape') as DiamondShapeFilter | null;

  return {
    category: rawCategory && VALID_CATEGORY_TABS.has(rawCategory) ? rawCategory : 'all',
    occasion: rawOccasion && VALID_OCCASION_FILTERS.has(rawOccasion) ? rawOccasion : 'all',
    shape: rawShape && VALID_SHAPE_FILTERS.has(rawShape) ? rawShape : 'all',
  };
}

function buildCollectionUrl(filters: Partial<CollectionFilterState>): string {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'all') {
    params.set('category', filters.category);
  }
  if (filters.occasion && filters.occasion !== 'all') {
    params.set('occasion', filters.occasion);
  }
  if (filters.shape && filters.shape !== 'all') {
    params.set('shape', filters.shape);
  }
  const qs = params.toString();
  return qs ? `/collection?${qs}` : '/collection';
}

type AppRoute =
  | { view: 'home' }
  | { view: 'collection' }
  | { view: 'virtual-showroom' }
  | { view: 'product'; slug: string; startIn3D?: boolean };

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '');
  if (clean.startsWith('/products/')) {
    const slug = clean.slice('/products/'.length);
    const match = getCatalogItemBySlugOrKey(slug);
    if (match) {
      return { view: 'product', slug: match.slug };
    }
    return { view: 'collection' };
  }
  if (clean === '/collection') {
    return { view: 'collection' };
  }
  if (clean === '/virtual-showroom') {
    return { view: 'virtual-showroom' };
  }
  return { view: 'home' };
}

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] bg-[#FAF5EB] text-[#0E1B38] flex items-center justify-center px-6">
      <p className="font-serif text-[22px] text-[#0E1B38]/85">Loading showcase…</p>
    </div>
  );
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return { view: 'home' };
    return parseRoute(window.location.pathname);
  });

  const [activeDialog, setActiveDialog] = useState<UtilityDialogType>(null);
  const [dialogSearchQuery, setDialogSearchQuery] = useState('');
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);

  const [collectionFilters, setCollectionFilters] = useState<CollectionFilterState>(() => {
    if (typeof window === 'undefined') {
      return { category: 'all', occasion: 'all', shape: 'all' };
    }
    if (window.location.pathname.replace(/\/+$/, '') === '/collection') {
      return parseCollectionFiltersFromSearch(window.location.search);
    }
    return { category: 'all', occasion: 'all', shape: 'all' };
  });

  const [enquiryInterest, setEnquiryInterest] = useState<string | undefined>(undefined);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['diamond-ring-24']);
  const [bagIds, setBagIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([
    'diamond-ring-6',
    'rose-gold-diamond-stud-2',
  ]);

  useEffect(() => {
    const syncRoute = () => {
      const next = parseRoute(window.location.pathname);
      if (next.view === 'collection') {
        setCollectionFilters(parseCollectionFiltersFromSearch(window.location.search));
      }
      setRoute(next);
    };
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  useEffect(() => {
    if (route.view !== 'home') return;
    let cancelled = false;
    const scrollToHash = () => {
      if (cancelled) return;
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (hash === 'hero') {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }
      const el = document.getElementById(hash);
      if (el) {
        requestAnimationFrame(() => {
          if (cancelled) return;
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    };
    scrollToHash();
    document.fonts?.ready?.then(scrollToHash).catch(() => {});
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, [route.view]);

  useEffect(() => {
    if (route.view === 'product') {
      const matched = getCatalogItemBySlugOrKey(route.slug);
      document.title = matched
        ? `${matched.title} — Lalithaa Jewellery`
        : 'Product Details — Lalithaa Jewellery';
    } else if (route.view === 'collection') {
      document.title = 'Diamond Collection — Lalithaa Jewellery';
    } else if (route.view === 'virtual-showroom') {
      document.title = '360° Virtual Showroom — Lalithaa Jewellery';
    } else {
      document.title = 'Lalithaa Jewellery — Fine Diamond Jewellery';
    }
  }, [route]);

  const pushRoute = (url: string, nextRoute: AppRoute, preserveScroll = false) => {
    setActiveDialog(null);
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== url) {
      window.history.pushState({}, '', url);
    }
    setRoute(nextRoute);
    if (!preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const navigateToProductDetail = (item: DiamondCatalogItem, startIn3D = false) => {
    setRecentIds((prev) =>
      prev.includes(item.id) ? prev : [item.id, ...prev]
    );
    pushRoute(`/products/${item.slug}`, {
      view: 'product',
      slug: item.slug,
      startIn3D,
    });
  };

  const navigateToProduct = (key: HeroProductKey) => {
    const item = getCatalogItemBySlugOrKey(key);
    if (item) {
      navigateToProductDetail(item, Boolean(item.modelUrl));
    }
  };

  const navigateToCollection = (
    input: DiamondCategoryTab | Partial<CollectionFilterState> = 'all'
  ) => {
    const normalized: CollectionFilterState =
      typeof input === 'string'
        ? { category: input, occasion: 'all', shape: 'all' }
        : {
            category: input.category ?? 'all',
            occasion: input.occasion ?? 'all',
            shape: input.shape ?? 'all',
          };

    setCollectionFilters(normalized);
    pushRoute(buildCollectionUrl(normalized), { view: 'collection' });
  };

  const handleCollectionFiltersChange = (nextFilters: CollectionFilterState) => {
    setCollectionFilters(nextFilters);
    pushRoute(buildCollectionUrl(nextFilters), { view: 'collection' }, true);
  };

  const navigateToShowroom = () => {
    pushRoute('/virtual-showroom', { view: 'virtual-showroom' });
  };

  const pendingHomeSectionRef = useRef<string | null>(null);

  const scrollElementWithHeaderOffset = useCallback((el: HTMLElement, behavior: ScrollBehavior) => {
    const headerEl = document.querySelector('header');
    const measuredHeaderH = headerEl
      ? Math.round(headerEl.getBoundingClientRect().height)
      : parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--header-height')
        ) || 135;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (measuredHeaderH + 16));
    window.scrollTo({ top, behavior });
  }, []);

  useEffect(() => {
    if (route.view !== 'home') return;
    const pendingId = pendingHomeSectionRef.current;
    if (!pendingId) return;
    pendingHomeSectionRef.current = null;

    if (pendingId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const rafId = requestAnimationFrame(() => {
      const el = document.getElementById(pendingId);
      if (el) {
        scrollElementWithHeaderOffset(el, 'auto');
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [route.view, scrollElementWithHeaderOffset]);

  const navigateBackHome = (targetSectionId?: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    if (route.view === 'home') {
      if (targetSectionId && targetSectionId !== 'hero') {
        const el = document.getElementById(targetSectionId);
        if (el) {
          scrollElementWithHeaderOffset(el, 'smooth');
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    pendingHomeSectionRef.current = targetSectionId ?? 'hero';
    setRoute({ view: 'home' });
  };

  const handleOpenUtility = (dialog: UtilityDialogType, query = '') => {
    setDialogSearchQuery(query);
    setActiveDialog(dialog);
  };

  const handleOpenQuickView = (productId: string) => {
    setRecentIds((prev) =>
      prev.includes(productId) ? prev : [productId, ...prev]
    );
    setQuickViewProductId(productId);
    setActiveDialog('quickview');
  };

  const handleNavigateSection = (sectionId: string) => {
    if (route.view !== 'home') {
      navigateBackHome(sectionId);
      return;
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sectionId === 'hero') {
      window.dispatchEvent(new CustomEvent('lalithaa:hero-reset'));
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      scrollElementWithHeaderOffset(el, prefersReduced ? 'auto' : 'smooth');
    }
  };

  const handleOccasionChange = (_occasion: OccasionId) => {
    setCollectionFilters((prev) => ({ ...prev, occasion: _occasion }));
  };

  const handleExploreOccasion = (occasion: OccasionId) => {
    navigateToCollection({ occasion });
  };

  const handleToggleWishlist = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToBag = (id: string) => {
    setBagIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleEnquireAbout = (interestTopic?: string) => {
    if (interestTopic) {
      setEnquiryInterest(interestTopic);
    }
    if (route.view !== 'home') {
      navigateBackHome('enquiry');
      return;
    }
    const el = document.getElementById('enquiry');
    if (el) {
      scrollElementWithHeaderOffset(el, 'smooth');
    } else {
      handleOpenUtility('enquire');
    }
  };

  const selectedProduct =
    route.view === 'product' ? getCatalogItemBySlugOrKey(route.slug) : undefined;

  return (
    <div className="relative min-h-screen bg-[#FAF5EB] text-[#0E1B38] overflow-x-clip selection:bg-[#0E1B38] selection:text-[#FAF6EE] flex flex-col">
      {/* Common Main Navigation Across All Website Pages */}
      <Navbar
        onEnquire={() => handleEnquireAbout()}
        onOpenUtility={handleOpenUtility}
        onOpenEarring3D={() => navigateToProduct('earring')}
        onOpenVirtualShowroom={navigateToShowroom}
        onOpenCollection={(cat) => navigateToCollection(cat ?? 'all')}
        onNavigateSection={handleNavigateSection}
        wishlistCount={wishlistIds.length}
        bagCount={bagIds.length}
        currentRouteView={route.view}
      />

      <main className="flex-1">
        {route.view === 'product' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <LazyJewelleryProductPage
              product={selectedProduct}
              initialViewMode={route.startIn3D ? '3d' : 'image'}
              wishlistIds={wishlistIds}
              bagIds={bagIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onSelectProduct={(nextItem) => navigateToProductDetail(nextItem)}
              onOpenWishlist={() => handleOpenUtility('wishlist')}
              onOpenBag={() => handleOpenUtility('bag')}
              onEnquire={(topic) => handleEnquireAbout(topic)}
              onBackToCollection={() => navigateToCollection(collectionFilters)}
              onBackToHome={() => navigateBackHome('hero')}
            />
          </Suspense>
        ) : route.view === 'collection' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <LazyCollectionPage
              wishlistIds={wishlistIds}
              bagIds={bagIds}
              filters={collectionFilters}
              onFiltersChange={handleCollectionFiltersChange}
              onBack={() => navigateBackHome('shop-diamonds')}
              onQuickView={handleOpenQuickView}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onOpenProduct3D={navigateToProduct}
              onOpenProductDetail={navigateToProductDetail}
              onEnquire={(title) => handleEnquireAbout(title)}
            />
          </Suspense>
        ) : route.view === 'virtual-showroom' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <LazyVirtualShowroomView
              onBack={() => navigateBackHome('hero')}
              onOpenProduct3D={navigateToProduct}
              onFindStore={() => handleOpenUtility('stores')}
            />
          </Suspense>
        ) : (
          <>
            {/* 1. Five-stage ring & gift box animation sequence */}
            <div className="relative w-full overflow-x-clip">
              <HeroSection
                onEnquire={() => handleEnquireAbout()}
                onOpenProduct={navigateToProduct}
                onExploreCollection={() => navigateToCollection('all')}
                onShopRings={() => navigateToCollection({ category: 'rings' })}
              />
            </div>

            {/* 2. Diamond Shapes -> links directly to filtered rings by active shape */}
            <DiamondShapeSection
              onExploreRings={(shape) =>
                navigateToCollection({
                  category: 'rings',
                  shape: shape ?? 'all',
                })
              }
            />

            {/* 3. Shop by Category -> links directly to filtered category */}
            <ShopDiamondsSection
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={handleOpenQuickView}
              onOpenProduct3D={navigateToProduct}
              onSelectCategory={(cat) => navigateToCollection({ category: cat })}
              onViewAll={() => navigateToCollection('all')}
            />

            {/* 4. Shop by Occasion -> links directly to filtered occasion */}
            <ShopByOccasionSection
              onSelectOccasion={handleOccasionChange}
              onExploreOccasion={handleExploreOccasion}
            />

            {/* 5. Craftsmanship */}
            <CraftsmanshipSection />

            {/* 6. Compact Enquiry */}
            <EnquirySection prefillInterest={enquiryInterest} />
          </>
        )}
      </main>

      {/* Common Brand Footer Across All Website Pages */}
      <Footer
        onNavigateSection={handleNavigateSection}
        onOpenCollection={(cat) => navigateToCollection(cat ?? 'all')}
        onOpenShowroom={navigateToShowroom}
        onOpenRates={() => handleOpenUtility('rates')}
        onOpenStores={() => handleOpenUtility('stores')}
      />

      {/* Utility Modals / Drawers */}
      <HeaderUtilityModals
        activeDialog={activeDialog}
        initialQuery={dialogSearchQuery}
        quickViewProductId={quickViewProductId}
        onClose={() => setActiveDialog(null)}
        onNavigateSection={handleNavigateSection}
        onOpenProductRoute={navigateToProduct}
        onOpenShowroom={navigateToShowroom}
        wishlistIds={wishlistIds}
        bagIds={bagIds}
        recentIds={recentIds}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
      />
    </div>
  );
}

export default App;
