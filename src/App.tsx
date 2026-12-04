import { lazy, Suspense, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import {
  ShopByOccasionSection,
  type OccasionId,
} from './components/ShopByOccasionSection';
import { ShopDiamondsSection } from './components/ShopDiamondsSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { DiamondShapeSection } from './components/DiamondShapeSection';
import { ShowroomInvitationSection } from './components/ShowroomInvitationSection';
import { EnquirySection } from './components/EnquirySection';
import { Footer } from './components/Footer';
import { type HeroProductKey } from './components/JewelleryProductPage';
import {
  HeaderUtilityModals,
  type UtilityDialogType,
} from './components/HeaderUtilityModals';
import {
  getCatalogItemBySlugOrKey,
  type DiamondCatalogItem,
  type DiamondCategoryTab,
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
    <div className="min-h-screen bg-[#FAF5EB] text-[#0E1B38] flex items-center justify-center px-6">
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
  const [shopCategorySync, setShopCategorySync] = useState<DiamondCategoryTab | null>(null);
  const [enquiryInterest, setEnquiryInterest] = useState<string | undefined>(undefined);

  const [wishlistIds, setWishlistIds] = useState<string[]>(['solitaire-ring']);
  const [bagIds, setBagIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([
    'floral-diamond-earrings',
    'heritage-diamond-necklace',
  ]);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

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

  const pushRoute = (url: string, nextRoute: AppRoute) => {
    setActiveDialog(null);
    if (window.location.pathname !== url) {
      window.history.pushState({}, '', url);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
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
      navigateToProductDetail(item, true);
    }
  };

  const navigateToCollection = () => {
    setShopCategorySync('all');
    pushRoute('/collection', { view: 'collection' });
  };

  const navigateToShowroom = () => {
    pushRoute('/virtual-showroom', { view: 'virtual-showroom' });
  };

  const navigateBackHome = (targetSectionId?: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setRoute({ view: 'home' });
    requestAnimationFrame(() => {
      if (targetSectionId) {
        const el = document.getElementById(targetSectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'auto' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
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
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOccasionChange = (_occasion: OccasionId) => {
    setShopCategorySync('all');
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
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      handleOpenUtility('enquire');
    }
  };

  if (route.view === 'product') {
    const selectedProduct = getCatalogItemBySlugOrKey(route.slug);
    return (
      <>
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
            onBackToCollection={() => pushRoute('/collection', { view: 'collection' })}
            onBackToHome={() => navigateBackHome('hero')}
          />
        </Suspense>
        <HeaderUtilityModals
          activeDialog={activeDialog}
          initialQuery={dialogSearchQuery}
          quickViewProductId={quickViewProductId}
          onClose={() => setActiveDialog(null)}
          onNavigateSection={handleNavigateSection}
          onOpenProductRoute={navigateToProduct}
          wishlistIds={wishlistIds}
          bagIds={bagIds}
          recentIds={recentIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToBag={handleAddToBag}
        />
      </>
    );
  }

  if (route.view === 'collection') {
    return (
      <>
        <Suspense fallback={<RouteLoadingFallback />}>
          <LazyCollectionPage
            wishlistIds={wishlistIds}
            bagIds={bagIds}
            initialCategory={shopCategorySync ?? 'all'}
            onBack={() => navigateBackHome('shop-diamonds')}
            onQuickView={handleOpenQuickView}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onOpenProduct3D={navigateToProduct}
            onOpenProductDetail={navigateToProductDetail}
            onEnquire={(title) => handleEnquireAbout(title)}
            onOpenWishlist={() => handleOpenUtility('wishlist')}
            onOpenBag={() => handleOpenUtility('bag')}
          />
        </Suspense>
        <HeaderUtilityModals
          activeDialog={activeDialog}
          initialQuery={dialogSearchQuery}
          quickViewProductId={quickViewProductId}
          onClose={() => setActiveDialog(null)}
          onNavigateSection={handleNavigateSection}
          onOpenProductRoute={navigateToProduct}
          wishlistIds={wishlistIds}
          bagIds={bagIds}
          recentIds={recentIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToBag={handleAddToBag}
        />
      </>
    );
  }

  if (route.view === 'virtual-showroom') {
    return (
      <>
        <Suspense fallback={<RouteLoadingFallback />}>
          <LazyVirtualShowroomView
            onBack={() => navigateBackHome('promise-invitation')}
            onOpenProduct3D={navigateToProduct}
            onFindStore={() => handleOpenUtility('stores')}
          />
        </Suspense>
        <HeaderUtilityModals
          activeDialog={activeDialog}
          initialQuery={dialogSearchQuery}
          quickViewProductId={quickViewProductId}
          onClose={() => setActiveDialog(null)}
          onNavigateSection={handleNavigateSection}
          onOpenProductRoute={navigateToProduct}
          wishlistIds={wishlistIds}
          bagIds={bagIds}
          recentIds={recentIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToBag={handleAddToBag}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#F3ECE1] text-[#191B49] overflow-x-clip selection:bg-[#191B49] selection:text-white flex flex-col">
      {/* Extended 3-Row Header & Mega Menu */}
      <Navbar
        onEnquire={() => handleEnquireAbout()}
        onOpenUtility={handleOpenUtility}
        onOpenEarring3D={() => navigateToProduct('earring')}
        onOpenVirtualShowroom={navigateToShowroom}
        wishlistCount={wishlistIds.length}
        bagCount={bagIds.length}
      />

      <main className="flex-1">
        {/* 1. Banner — Engagement Rings Hero */}
        <div className="relative w-full overflow-hidden">
          <HeroSection
            onEnquire={() => handleEnquireAbout()}
            onOpenProduct={navigateToProduct}
            onShopRings={() => {
              setShopCategorySync('rings');
              pushRoute('/collection', { view: 'collection' });
            }}
          />
        </div>

        {/* 2. Journey — Shop by Occasion */}
        <ShopByOccasionSection onSelectOccasion={handleOccasionChange} />

        {/* 3. Product — Shop Diamonds */}
        <ShopDiamondsSection
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onQuickView={handleOpenQuickView}
          onOpenProduct3D={navigateToProduct}
          onViewAll={navigateToCollection}
          externalCategory={shopCategorySync}
        />

        {/* 4. Craftsmanship — From Sketch to Setting */}
        <CraftsmanshipSection />

        {/* 5. Choose Your Stone Shape */}
        <DiamondShapeSection />

        {/* 6. Promise & Invitation — Step Inside Lalithaa */}
        <ShowroomInvitationSection
          onEnterShowroom={navigateToShowroom}
          onFindStore={() => handleOpenUtility('stores')}
        />

        {/* 7. Enquiry */}
        <EnquirySection prefillInterest={enquiryInterest} />
      </main>

      {/* 8. Footer */}
      <Footer
        onNavigateSection={handleNavigateSection}
        onOpenCollection={navigateToCollection}
        onOpenShowroom={navigateToShowroom}
        onOpenRates={() => handleOpenUtility('rates')}
        onOpenStores={() => handleOpenUtility('stores')}
      />

      {/* Utility Modals / Drawers (Quick View, Search, Recently Viewed, Wishlist, Bag, Profile, Rates, Stores) */}
      <HeaderUtilityModals
        activeDialog={activeDialog}
        initialQuery={dialogSearchQuery}
        quickViewProductId={quickViewProductId}
        onClose={() => setActiveDialog(null)}
        onNavigateSection={handleNavigateSection}
        onOpenProductRoute={navigateToProduct}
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
