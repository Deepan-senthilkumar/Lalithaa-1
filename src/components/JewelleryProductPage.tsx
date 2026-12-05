import { lazy, Suspense, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  ImageOff,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  X,
  ZoomIn,
} from 'lucide-react';
import type { JewelleryViewerCleanup } from './jewellery-viewer';
import {
  DIAMOND_CATALOG_BY_ID,
  SITE_CATALOG_ENTRIES,
  type DiamondCatalogItem,
  type ProductGalleryMedia,
  type ProductSpecificationRow,
  type TryOnModality,
} from '../data/diamondCatalog';

const LazyRingTryOnModal = lazy(() =>
  import('./RingTryOnModal').then((m) => ({ default: m.RingTryOnModal }))
);

export type HeroProductKey = 'earring' | 'necklace';

type MobileAccordionId = 'details' | 'care' | 'delivery';

interface JewelleryProductPageProps {
  productKey?: HeroProductKey;
  product?: DiamondCatalogItem;
  initialViewMode?: 'image' | '3d';
  wishlistIds?: string[];
  bagIds?: string[];
  onToggleWishlist?: (id: string) => void;
  onAddToBag?: (id: string) => void;
  onSelectProduct?: (item: DiamondCatalogItem) => void;
  onOpenWishlist?: () => void;
  onOpenBag?: () => void;
  onEnquire?: (topic: string) => void;
  onBackToCollection: () => void;
  onBackToHome?: () => void;
}

const WHATSAPP_BASE = 'https://wa.me/914428141177';

const TRYON_MODE_SUBTITLES: Record<TryOnModality, { title: string; subtitle: string }> = {
  ring: {
    title: 'Try on with camera',
    subtitle: 'Live ring finger tracking via device camera',
  },
  bracelet: {
    title: 'Try on with camera',
    subtitle: 'Live wrist alignment via device camera',
  },
  earrings: {
    title: 'Try on with camera',
    subtitle: 'Live earlobe preview via device camera',
  },
  necklace: {
    title: 'Try on with camera',
    subtitle: 'Live collarbone drape via device camera',
  },
};

function getMetalSwatchStyle(metalLabel: string): string {
  const m = metalLabel.toLowerCase();
  if (m.includes('two-tone') || m.includes('two tone')) {
    return 'linear-gradient(135deg, #F0F3F7 48%, #E29B86 52%)';
  }
  if (m.includes('rose')) {
    return 'linear-gradient(135deg, #F7DCD2 0%, #DB9B87 55%, #AD6E5C 100%)';
  }
  if (m.includes('yellow') || (m.includes('gold') && !m.includes('white'))) {
    return 'linear-gradient(135deg, #F8E4AB 0%, #DAB050 55%, #A67924 100%)';
  }
  return 'linear-gradient(135deg, #FFFFFF 0%, #D9E0E8 55%, #B8C2CF 100%)';
}

export function JewelleryProductPage({
  productKey = 'earring',
  product: explicitProduct,
  initialViewMode = 'image',
  wishlistIds = [],
  bagIds = [],
  onToggleWishlist,
  onAddToBag,
  onSelectProduct,
  onEnquire,
  onBackToCollection,
  onBackToHome,
}: JewelleryProductPageProps) {
  const product: DiamondCatalogItem = useMemo(() => {
    if (explicitProduct) return explicitProduct;
    return productKey === 'necklace'
      ? DIAMOND_CATALOG_BY_ID['choker'] ?? SITE_CATALOG_ENTRIES[0]
      : DIAMOND_CATALOG_BY_ID['rose-gold-diamond-stud-2'] ?? SITE_CATALOG_ENTRIES[0];
  }, [explicitProduct, productKey]);

  const defaultMetal = product.defaultMetal || product.metalOptions[0] || '18K Rose Gold';
  const [selectedMetal, setSelectedMetal] = useState<string>(defaultMetal);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizeOptions[0] ?? 'Standard');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  // Stale async image load prevention keyed by token + src
  const loadTokenRef = useRef(0);
  const [failedSrcByToken, setFailedSrcByToken] = useState<Record<string, boolean>>({});
  const [loadedSrcByToken, setLoadedSrcByToken] = useState<Record<string, boolean>>({});

  const activeVariant = useMemo(() => {
    return (
      product.variants[selectedMetal] ?? {
        metalLabel: selectedMetal,
        purityDisplay: selectedMetal,
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      }
    );
  }, [product, selectedMetal]);

  const effectiveModelUrl = activeVariant.modelUrl ?? product.modelUrl;
  const has3DModel = Boolean(effectiveModelUrl);
  const hasTryOn = Boolean(product.tryOnConfig);

  const [viewMode, setViewMode] = useState<'image' | '3d'>(
    initialViewMode === '3d' && has3DModel ? '3d' : 'image'
  );
  const [is3DReady, setIs3DReady] = useState(false);
  const [failed3D, setFailed3D] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [showTryOn, setShowTryOn] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openMobileAccordions, setOpenMobileAccordions] = useState<Record<MobileAccordionId, boolean>>({
    details: true,
    care: false,
    delivery: false,
  });

  const stage3DRef = useRef<HTMLDivElement>(null);
  const viewerCleanupRef = useRef<JewelleryViewerCleanup | null>(null);
  const selectedMetalRef = useRef<string>(selectedMetal);
  selectedMetalRef.current = selectedMetal;
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const initialMetal = product.defaultMetal || product.metalOptions[0] || '18K Rose Gold';
    const initialVariant = product.variants[initialMetal];
    const supports3D = Boolean(initialVariant?.modelUrl ?? product.modelUrl);
    loadTokenRef.current += 1;
    setSelectedMetal(initialMetal);
    setSelectedSize(product.sizeOptions[0] ?? 'Standard');
    setActiveMediaIndex(0);
    setViewMode(initialViewMode === '3d' && supports3D ? '3d' : 'image');
    setIs3DReady(false);
    setFailed3D(false);
    setShowTryOn(false);
    setLightboxOpen(false);
    setOpenMobileAccordions({ details: true, care: false, delivery: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product, initialViewMode]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && activeVariant.gallery.length > 1) {
        setActiveMediaIndex((prev) => (prev + 1) % activeVariant.gallery.length);
      } else if (e.key === 'ArrowLeft' && activeVariant.gallery.length > 1) {
        setActiveMediaIndex((prev) =>
          (prev - 1 + activeVariant.gallery.length) % activeVariant.gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, activeVariant.gallery.length]);

  useEffect(() => {
    if (viewMode !== '3d' || !effectiveModelUrl || !stage3DRef.current) {
      setIs3DReady(false);
      return;
    }

    let cancelled = false;
    setIs3DReady(false);

    import('./jewellery-viewer.mjs')
      .then(({ mountJewelleryViewer }) => {
        if (cancelled || !stage3DRef.current) return;
        viewerCleanupRef.current = mountJewelleryViewer(
          stage3DRef.current,
          effectiveModelUrl,
          () => {
            if (!cancelled) {
              setIs3DReady(true);
              setFailed3D(false);
            }
          },
          () => {
            if (!cancelled) {
              setIs3DReady(false);
              setFailed3D(true);
              setViewMode('image');
            }
          },
          selectedMetalRef.current
        );
      })
      .catch((err) => {
        console.error('[3D Viewer] Module load failed:', err);
        if (!cancelled) {
          setIs3DReady(false);
          setFailed3D(true);
          setViewMode('image');
        }
      });

    return () => {
      cancelled = true;
      viewerCleanupRef.current?.();
      viewerCleanupRef.current = null;
    };
  }, [viewMode, effectiveModelUrl, retryToken]);

  const activeGallery: ProductGalleryMedia[] = activeVariant.gallery;
  const safeMediaIndex =
    activeGallery.length > 0 ? Math.min(activeMediaIndex, activeGallery.length - 1) : 0;
  const displayedPhoto = activeGallery[safeMediaIndex];
  const currentLoadKey = displayedPhoto
    ? `${selectedMetal}::${displayedPhoto.src}::${loadTokenRef.current}`
    : '';
  const hasPhotoError = currentLoadKey ? Boolean(failedSrcByToken[currentLoadKey]) : false;
  const isPhotoLoaded = currentLoadKey ? Boolean(loadedSrcByToken[currentLoadKey]) : false;

  const handleSelectMetal = (metal: string) => {
    if (metal === selectedMetal) return;
    loadTokenRef.current += 1;
    setSelectedMetal(metal);
    setActiveMediaIndex(0);
    setViewMode('image');
    viewerCleanupRef.current?.setMetalFinish?.(metal);
  };

  const handleSelectMediaIndex = (index: number) => {
    if (index < 0 || index >= activeGallery.length) return;
    setActiveMediaIndex(index);
  };

  const handleNextMedia = () => {
    if (activeGallery.length <= 1) return;
    setActiveMediaIndex((prev) => (prev + 1) % activeGallery.length);
  };

  const handlePrevMedia = () => {
    if (activeGallery.length <= 1) return;
    setActiveMediaIndex((prev) => (prev - 1 + activeGallery.length) % activeGallery.length);
  };

  const handleGalleryTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleGalleryTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || activeGallery.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) {
      handleNextMedia();
    } else {
      handlePrevMedia();
    }
  };

  const enter3DMode = () => {
    if (!effectiveModelUrl) return;
    setFailed3D(false);
    if (viewMode === '3d') {
      if (is3DReady) {
        viewerCleanupRef.current?.resetView();
      } else {
        setRetryToken((n) => n + 1);
      }
      return;
    }
    setViewMode('3d');
  };

  const reset3DView = () => {
    viewerCleanupRef.current?.resetView();
  };

  const toggleMobileAccordion = (id: MobileAccordionId) => {
    setOpenMobileAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Single source of truth for specification rows reflecting active variant and size
  const dynamicSpecRows: ProductSpecificationRow[] = useMemo(() => {
    const base = product.specRows.map((row) => {
      if (row.label.toLowerCase().includes('purity') || row.label.toLowerCase().includes('metal')) {
        return {
          label: row.label,
          value: activeVariant.inStock
            ? `${activeVariant.metalLabel} · ${activeVariant.purityDisplay}`
            : `${activeVariant.metalLabel} · Bespoke Finish Order`,
        };
      }
      if (row.label === 'Ring Size' || row.label === 'Sizing') {
        return {
          label: row.label,
          value: selectedSize,
        };
      }
      return row;
    });
    return base;
  }, [product.specRows, activeVariant, selectedSize]);

  const relatedItems = useMemo(() => {
    const others = SITE_CATALOG_ENTRIES.filter((entry) => entry.id !== product.id);
    const sameCategory = others.filter((entry) => entry.category === product.category);
    const crossCategory = others.filter((entry) => entry.category !== product.category);
    return [...sameCategory, ...crossCategory].slice(0, 3);
  }, [product.id, product.category]);

  const isSaved = wishlistIds.includes(product.id);
  const isInBag = bagIds.includes(product.id);
  const displayPrice = activeVariant.price ?? product.price ?? 'Enquire for price';
  const tryOnCopy = product.tryOnConfig ? TRYON_MODE_SUBTITLES[product.tryOnConfig.mode] : null;

  const productLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/products/${product.slug}`
      : `/products/${product.slug}`;

  const whatsappHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(
    `Namaste Lalithaa Jewellery, I would like to enquire about "${product.title}" (Code: ${product.productCode}, Finish: ${selectedMetal}, Fit: ${selectedSize}). Product Link: ${productLink}`
  )}`;

  const handleConciergeClick = () => {
    if (onEnquire) {
      onEnquire(`${product.title} (${product.productCode}) — ${selectedMetal}, ${selectedSize}`);
      return;
    }
    window.open(whatsappHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full bg-[#FAF5EB] text-[#0E1B38]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pt-5 pb-16 sm:pt-7 sm:pb-24">
        {/* Quiet Hairline Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 sm:pb-5 border-b border-[#E4D6C0]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[12px] font-sans-clean text-[#6E5E4F] min-w-0"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                if (onBackToHome) {
                  onBackToHome();
                } else {
                  onBackToCollection();
                }
              }}
              className="hover:text-[#0E1B38] transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
            >
              Home
            </a>
            <span className="text-[#C8B8A2]" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={onBackToCollection}
              className="hover:text-[#0E1B38] transition-colors cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
            >
              Collection
            </button>
            <span className="text-[#C8B8A2]" aria-hidden="true">
              /
            </span>
            <span className="text-[#6E5E4F]">{product.categoryDisplay}</span>
            <span className="text-[#C8B8A2]" aria-hidden="true">
              /
            </span>
            <span className="text-[#0E1B38] font-medium truncate">{product.title}</span>
          </nav>

          <button
            type="button"
            onClick={onBackToCollection}
            className="inline-flex items-center gap-1.5 text-[12px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer shrink-0 rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>
        </div>

        {/* Main 55/45 Two-Column Showcase Row */}
        <div className="mt-7 lg:mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-9 lg:gap-12 xl:gap-16 items-start">
          {/* LEFT COLUMN (55%): Calm Soft Off-White Studio Gallery */}
          <section aria-label={`${product.title} gallery`} className="w-full">
            {/* Segmented Toggle rendered ONLY when verified 3D model exists */}
            {has3DModel && (
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Gallery view mode"
                  className="inline-flex rounded-[3px] border border-[#DFD2C0] bg-[#FFFDF8] p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'image'}
                    onClick={() => setViewMode('image')}
                    className={`px-3.5 py-1.5 rounded-[2px] text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                      viewMode === 'image'
                        ? 'bg-[#0E1B38] text-[#FAF6EE]'
                        : 'text-[#5E5247] hover:text-[#0E1B38]'
                    }`}
                  >
                    Photos
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === '3d'}
                    onClick={enter3DMode}
                    className={`px-3.5 py-1.5 rounded-[2px] text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-[#0E1B38] text-[#FAF6EE]'
                        : 'text-[#5E5247] hover:text-[#0E1B38]'
                    }`}
                  >
                    3D View
                  </button>
                </div>
                {viewMode === '3d' && is3DReady && (
                  <button
                    type="button"
                    onClick={reset3DView}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-[#DFD2C0] bg-[#FFFDF8] text-[11.5px] font-sans-clean text-[#0E1B38] hover:border-[#0E1B38] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset View</span>
                  </button>
                )}
              </div>
            )}

            {/* Primary Stage Container: Neutral Soft Off-White 1:1 Frame, object-contain */}
            {viewMode === '3d' && effectiveModelUrl ? (
              <div className="relative aspect-square w-full rounded-[4px] border border-[#24324E] bg-[#0B1221] overflow-hidden">
                <div ref={stage3DRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
                {!is3DReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1221]/90 text-[#FAF5EC] text-center px-6">
                    <Box className="w-6 h-6 text-[#D8B476] animate-pulse mb-2" aria-hidden="true" />
                    <p className="font-serif text-[20px]">Preparing 3D Inspection Stage…</p>
                  </div>
                )}
                {failed3D && (
                  <div className="mt-3 p-3 rounded-[3px] border border-[#E4D6C0] bg-[#FFFDF8] text-[12px] text-[#6E5E4F]">
                    Unable to initialize 3D view right now; returning to verified photography.
                  </div>
                )}
              </div>
            ) : displayedPhoto && !hasPhotoError ? (
              <div
                tabIndex={0}
                role="region"
                aria-label={`${product.title} product gallery (${selectedMetal}). ${
                  activeGallery.length > 1
                    ? 'Use left and right arrow keys or thumbnails to switch views.'
                    : 'Single verified official studio photograph.'
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    handleNextMedia();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    handlePrevMedia();
                  }
                }}
                onTouchStart={handleGalleryTouchStart}
                onTouchEnd={handleGalleryTouchEnd}
                className="relative aspect-square w-full rounded-[4px] border border-[#E4D6C0] bg-[#FBF9F4] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] group"
              >
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Open full-screen view of ${displayedPhoto.alt}`}
                  className="w-full h-full p-3 sm:p-5 lg:p-6 flex items-center justify-center cursor-zoom-in focus-visible:outline-none"
                >
                  <img
                    key={currentLoadKey}
                    src={displayedPhoto.src}
                    alt={displayedPhoto.alt}
                    onLoad={() => {
                      setLoadedSrcByToken((prev) => ({ ...prev, [currentLoadKey]: true }));
                    }}
                    onError={() => {
                      setFailedSrcByToken((prev) => ({ ...prev, [currentLoadKey]: true }));
                    }}
                    className={`max-w-full max-h-full w-full h-full object-contain object-center select-none transition-opacity duration-200 ${
                      isPhotoLoaded ? 'opacity-100' : 'opacity-95'
                    }`}
                  />
                </button>

                {/* Subtle Zoom Trigger */}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Enlarge photograph"
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FFFDF8]/95 hover:bg-[#FFFDF8] border border-[#DFD2C0] text-[#0E1B38] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </button>

                {/* Clean View Counter / Navigation ONLY when multiple verified views exist */}
                {activeGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevMedia}
                      aria-label="Previous product view"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8]/95 hover:bg-[#FFFDF8] border border-[#DFD2C0] text-[#0E1B38] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMedia}
                      aria-label="Next product view"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8]/95 hover:bg-[#FFFDF8] border border-[#DFD2C0] text-[#0E1B38] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <div className="pointer-events-none absolute bottom-3.5 left-3.5 px-3 py-1 rounded-[2px] bg-[#FFFDF8]/95 border border-[#DFD2C0] text-[11px] font-sans-clean text-[#0E1B38]">
                      <span>{displayedPhoto.label}</span>
                      <span className="mx-1.5 text-[#C8B8A2]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {safeMediaIndex + 1} / {activeGallery.length}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Explicit Missing Finish Photo State — Never swaps in another finish's picture */
              <div
                data-missing-finish-photo="true"
                className="relative aspect-square w-full rounded-[4px] border border-[#DFD2C0] bg-[#FBF9F4] flex flex-col items-center justify-center text-center px-6 sm:px-10"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <span
                    aria-hidden="true"
                    style={{ background: getMetalSwatchStyle(selectedMetal) }}
                    className="w-4 h-4 rounded-full border border-black/20"
                  />
                  <span className="font-sans-clean text-[11px] uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                    {selectedMetal}
                  </span>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#F3EBD8] border border-[#DFD2C0] flex items-center justify-center mb-3.5">
                  <ImageOff className="w-5 h-5 text-[#8A6836]" aria-hidden="true" />
                </div>
                <p className="font-serif text-[23px] sm:text-[26px] text-[#0E1B38] leading-snug">
                  Photo unavailable for this finish
                </p>
                <p className="mt-2 font-sans-clean text-[13px] text-[#5E5247] leading-relaxed max-w-[38ch]">
                  Verified studio photography is published in {product.defaultMetal} for SKU{' '}
                  {product.productCode}. You may commission {selectedMetal} directly via our WhatsApp
                  enquiry below.
                </p>
                {product.variants[product.defaultMetal]?.gallery.length ? (
                  <button
                    type="button"
                    onClick={() => handleSelectMetal(product.defaultMetal)}
                    className="mt-5 px-4 py-2 rounded-[2px] border border-[#0E1B38] bg-[#FFFDF8] hover:bg-[#0E1B38] hover:text-[#FAF6EE] text-[#0E1B38] text-[12px] font-sans-clean font-medium transition-colors cursor-pointer"
                  >
                    View verified {product.defaultMetal} photos
                  </button>
                ) : null}
              </div>
            )}

            {/* Slim Thumbnail Rail — Rendered ONLY when multiple verified views exist for selected variant */}
            {viewMode === 'image' && activeGallery.length > 1 && (
              <div
                role="list"
                aria-label="Product angle thumbnails"
                className="mt-3.5 flex flex-wrap items-center gap-3"
              >
                {activeGallery.map((media, idx) => {
                  const active = idx === safeMediaIndex;
                  return (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => handleSelectMediaIndex(idx)}
                      aria-label={`${media.label} view (${idx + 1} of ${activeGallery.length})`}
                      aria-current={active ? 'true' : undefined}
                      className={`group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-[3px]`}
                    >
                      <span
                        className={`w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] rounded-[3px] bg-[#FBF9F4] p-1.5 flex items-center justify-center transition-all ${
                          active
                            ? 'border-[1.5px] border-[#0E1B38] shadow-xs'
                            : 'border border-[#DFD2C0] group-hover:border-[#8A6836]'
                        }`}
                      >
                        <img
                          src={media.src}
                          alt=""
                          className="w-full h-full object-contain"
                        />
                      </span>
                      <span
                        className={`text-[11px] font-sans-clean ${
                          active ? 'text-[#0E1B38] font-medium' : 'text-[#6E5E4F]'
                        }`}
                      >
                        {media.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Official Source Attribution Note */}
            <p className="mt-3.5 text-[11px] font-sans-clean text-[#6E5E4F] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Official Lalithaa catalogue SKU {product.productCode}</span>
              <span aria-hidden="true">·</span>
              <a
                href={product.sourcePageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#0E1B38] hover:text-[#7D5B2B] underline underline-offset-4"
              >
                <span>Source record</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </p>
          </section>

          {/* RIGHT COLUMN (45%): Editorial Title, Price, Variants & Primary Enquiry CTA */}
          <aside
            aria-label={`${product.title} details and actions`}
            className="w-full space-y-6"
          >
            {/* 1. Collection Line, Title & Price Above Actions */}
            <div>
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                {product.categoryDisplay} · {product.productCode}
              </p>

              <h1 className="mt-2 font-serif font-normal text-[36px] sm:text-[42px] lg:text-[46px] xl:text-[50px] leading-[1.06] tracking-[-0.015em] text-[#0E1B38]">
                {product.title}
              </h1>

              <div className="mt-4 pt-3.5 border-t border-[#E4D6C0] flex flex-wrap items-baseline justify-between gap-2">
                <p
                  data-product-price="true"
                  className="font-serif text-[23px] sm:text-[25px] text-[#0E1B38]"
                >
                  {displayPrice}
                </p>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-sans-clean text-[#6E5E4F]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                  <span>{product.certification}</span>
                </span>
              </div>

              <p
                data-variant-availability="true"
                className="mt-1.5 font-sans-clean text-[12.5px] text-[#5E5247]"
              >
                {activeVariant.availabilityLabel}
              </p>

              <p className="mt-4 font-sans-clean text-[14.5px] sm:text-[15px] leading-[1.68] text-[#28334A]">
                {product.longDescription}
              </p>
            </div>

            {/* 2. Metal Swatches with Explicit Text Labels */}
            <div className="pt-2 border-t border-[#E4D6C0]">
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                  Metal Finish
                </span>
                <span
                  data-selected-metal="true"
                  className="text-[12.5px] font-sans-clean font-medium text-[#0E1B38]"
                >
                  {selectedMetal}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {product.metalOptions.map((metal) => {
                  const active = selectedMetal === metal;
                  return (
                    <button
                      key={metal}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectMetal(metal)}
                      className={`inline-flex items-center gap-2 rounded-[3px] px-3.5 py-2 text-[12.5px] font-sans-clean font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                        active
                          ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                          : 'bg-[#FFFDF8] text-[#0E1B38] border-[#DFD2C0] hover:border-[#0E1B38]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ background: getMetalSwatchStyle(metal) }}
                        className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0"
                      />
                      <span>{metal}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Published Size / Fit Selector or Salon Sizing Flow */}
            <div className="pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                  {product.sizeLabel}
                </span>
                <button
                  type="button"
                  onClick={handleConciergeClick}
                  className="text-[12px] font-sans-clean text-[#6E5E4F] hover:text-[#0E1B38] underline underline-offset-4 cursor-pointer"
                >
                  {product.isResizable ? 'Request custom sizing' : 'Confirm fit with salon'}
                </button>
              </div>

              {product.sizeOptions.length > 1 ? (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizeOptions.map((sizeOpt) => {
                    const active = selectedSize === sizeOpt;
                    return (
                      <button
                        key={sizeOpt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedSize(sizeOpt)}
                        className={`px-3 py-1.5 rounded-[3px] text-[12px] font-sans-clean border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                          active
                            ? 'border-[#0E1B38] bg-[#0E1B38] text-[#FAF6EE] font-medium'
                            : 'border-[#DFD2C0] bg-[#FFFDF8] text-[#0E1B38] hover:border-[#0E1B38]'
                        }`}
                      >
                        {sizeOpt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-2 px-3.5 py-2.5 rounded-[3px] border border-[#E4D6C0] bg-[#FFFDF8] text-[12.5px] font-sans-clean text-[#28334A]">
                  {selectedSize} · {product.publishedSizeNote}
                </div>
              )}
            </div>

            {/* 4. Full-Width Primary Enquiry CTA + Quiet Secondary Bag & Wishlist Row */}
            <div className="pt-2 space-y-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                data-primary-whatsapp-cta="true"
                className="w-full py-3.5 px-6 rounded-[3px] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] text-[13.5px] font-sans-clean font-medium tracking-wide inline-flex items-center justify-center gap-2.5 transition-colors shadow-[0_8px_22px_rgba(14,27,56,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => onAddToBag?.(product.id)}
                  aria-pressed={isInBag}
                  className={`py-2.5 px-3 rounded-[3px] border text-[12px] font-sans-clean font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                    isInBag
                      ? 'border-[#0E1B38] bg-[#EEDFC8] text-[#0E1B38]'
                      : 'border-[#DFD2C0] bg-[#FFFDF8] text-[#0E1B38] hover:border-[#0E1B38]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isInBag ? 'Added to Bag' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(product.id)}
                  aria-pressed={isSaved}
                  className={`py-2.5 px-3 rounded-[3px] border text-[12px] font-sans-clean font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                    isSaved
                      ? 'border-[#0E1B38] bg-[#F5EAE0] text-[#0E1B38]'
                      : 'border-[#DFD2C0] bg-[#FFFDF8] text-[#0E1B38] hover:border-[#0E1B38]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleConciergeClick}
                  className="py-2.5 px-3 rounded-[3px] border border-[#DFD2C0] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38] text-[12px] font-sans-clean font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                  <span>Callback</span>
                </button>
              </div>
            </div>

            {/* 5. Quiet Secondary 3D / Camera Try-On Actions ONLY when matching assets exist */}
            {(has3DModel || hasTryOn) && (
              <div className="pt-2 border-t border-[#E4D6C0] flex flex-wrap gap-2.5">
                {has3DModel && (
                  <button
                    type="button"
                    onClick={enter3DMode}
                    className="flex-1 min-w-[160px] py-2.5 px-4 rounded-[3px] border border-[#DFD2C0] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38] text-[12px] font-sans-clean font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                    <span>View in 3D</span>
                  </button>
                )}
                {hasTryOn && tryOnCopy && (
                  <button
                    type="button"
                    onClick={() => setShowTryOn(true)}
                    className="flex-1 min-w-[160px] py-2.5 px-4 rounded-[3px] border border-[#DFD2C0] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38] text-[12px] font-sans-clean font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                    <span>{tryOnCopy.title}</span>
                  </button>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Full-Width Product Details, Care & Delivery & Returns Band */}
        <section
          aria-label="Product specifications, care and delivery information"
          className="mt-14 lg:mt-18 pt-10 border-t border-[#E4D6C0]"
        >
          {/* Desktop Structured Label / Value Columns (md+) */}
          <div className="hidden md:grid md:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Column 1: Product Details (Clean Label / Value Rows) */}
            <div className="md:col-span-6">
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Verified Specifications
              </p>
              <h2 className="mt-1.5 font-serif font-normal text-[28px] lg:text-[32px] leading-tight text-[#0E1B38]">
                Product Details
              </h2>

              <dl className="mt-5 divide-y divide-[#E4D6C0] border-y border-[#E4D6C0]">
                {dynamicSpecRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-3 grid grid-cols-[150px_minmax(0,1fr)] gap-4 text-[13.5px] font-sans-clean"
                  >
                    <dt className="text-[#6E5E4F]">{row.label}</dt>
                    <dd className="text-[#0E1B38] font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Column 2: Care & Delivery / Returns */}
            <div className="md:col-span-6 space-y-9">
              <div>
                <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  Lalithaa Care Guide
                </p>
                <h2 className="mt-1.5 font-serif font-normal text-[28px] lg:text-[32px] leading-tight text-[#0E1B38]">
                  Care
                </h2>
                <ul className="mt-4 space-y-2.5 border-t border-[#E4D6C0] pt-4 text-[13.5px] font-sans-clean leading-[1.65] text-[#28334A]">
                  {product.careGuidance.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C8A265] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  Buyback, Assurance & Dispatch
                </p>
                <h2 className="mt-1.5 font-serif font-normal text-[28px] lg:text-[32px] leading-tight text-[#0E1B38]">
                  Delivery &amp; Returns
                </h2>
                <ul className="mt-4 space-y-2.5 border-t border-[#E4D6C0] pt-4 text-[13.5px] font-sans-clean leading-[1.65] text-[#28334A]">
                  {product.deliveryReturnsGuidance.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C8A265] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Mobile Clean Accessible Accordions (< md) */}
          <div className="md:hidden divide-y divide-[#E4D6C0] border-y border-[#E4D6C0]">
            <div>
              <button
                type="button"
                aria-expanded={openMobileAccordions.details}
                onClick={() => toggleMobileAccordion('details')}
                className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="font-serif text-[22px] text-[#0E1B38]">Product Details</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6E5E4F] transition-transform ${
                    openMobileAccordions.details ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openMobileAccordions.details && (
                <dl className="pb-4 divide-y divide-[#EAE0CE] border-t border-[#EAE0CE]">
                  {dynamicSpecRows.map((row) => (
                    <div
                      key={row.label}
                      className="py-2.5 flex items-baseline justify-between gap-4 text-[13px] font-sans-clean"
                    >
                      <dt className="text-[#6E5E4F]">{row.label}</dt>
                      <dd className="text-[#0E1B38] font-medium text-right">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openMobileAccordions.care}
                onClick={() => toggleMobileAccordion('care')}
                className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="font-serif text-[22px] text-[#0E1B38]">Care</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6E5E4F] transition-transform ${
                    openMobileAccordions.care ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openMobileAccordions.care && (
                <ul className="pb-4 pt-1 space-y-2 text-[13px] font-sans-clean leading-[1.6] text-[#28334A]">
                  {product.careGuidance.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C8A265] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openMobileAccordions.delivery}
                onClick={() => toggleMobileAccordion('delivery')}
                className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="font-serif text-[22px] text-[#0E1B38]">Delivery &amp; Returns</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6E5E4F] transition-transform ${
                    openMobileAccordions.delivery ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openMobileAccordions.delivery && (
                <ul className="pb-4 pt-1 space-y-2 text-[13px] font-sans-clean leading-[1.6] text-[#28334A]">
                  {product.deliveryReturnsGuidance.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C8A265] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* You May Also Like Section (Up to 3 Distinct Verified Products) */}
        <section
          aria-labelledby="you-may-also-like-heading"
          className="mt-14 pt-10 border-t border-[#E4D6C0]"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Lalithaa Curated Selection
              </p>
              <h2
                id="you-may-also-like-heading"
                className="mt-1.5 font-serif font-normal text-[28px] sm:text-[34px] text-[#0E1B38] leading-tight"
              >
                You May Also Like
              </h2>
            </div>

            <button
              type="button"
              onClick={onBackToCollection}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer"
            >
              <span>View Full Collection</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-7">
            {relatedItems.map((rel) => (
              <article
                key={rel.id}
                className="group rounded-[4px] border border-[#E4D6C0] hover:border-[#B8925A] bg-[#FFFDF8] overflow-hidden transition-colors flex flex-col"
              >
                <a
                  href={`/products/${rel.slug}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectProduct?.(rel);
                  }}
                  aria-label={`View ${rel.title}`}
                  className="aspect-square w-full bg-[#FBF9F4] border-b border-[#EAE0CE] p-4 flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    loading="lazy"
                    className="w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </a>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-sans-clean text-[10px] uppercase tracking-[0.16em] text-[#8A6836] font-medium">
                      {rel.productCode} · {rel.defaultMetal}
                    </p>
                    <h3 className="mt-1 font-serif text-[20px] leading-snug text-[#0E1B38]">
                      <a
                        href={`/products/${rel.slug}`}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          onSelectProduct?.(rel);
                        }}
                        className="hover:text-[#7D5B2B] transition-colors"
                      >
                        {rel.title}
                      </a>
                    </h3>
                    <p className="mt-1 font-sans-clean text-[12px] text-[#5E5247] line-clamp-1">
                      {rel.specs}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#EDE2D0] flex items-center justify-between text-[12px] font-sans-clean">
                    <span className="text-[#5E5247] font-medium">
                      {rel.price ?? 'Enquire for price'}
                    </span>
                    <a
                      href={`/products/${rel.slug}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onSelectProduct?.(rel);
                      }}
                      className="text-[#0E1B38] font-medium inline-flex items-center gap-1 hover:text-[#7D5B2B]"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Accessible Full-Screen Photo Lightbox */}
      {lightboxOpen && displayedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} enlarged photograph`}
          className="fixed inset-0 z-[90] bg-[#0B1221]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            className="fixed inset-0"
            onClick={() => setLightboxOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-3xl bg-[#FBF9F4] rounded-[4px] border border-[#E4D6C0] p-4 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E4D6C0]">
              <div>
                <p className="text-[11px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836] font-medium">
                  {product.productCode} · {selectedMetal} · {displayedPhoto.label}
                </p>
                <p className="font-serif text-[20px] text-[#0E1B38]">{product.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged view"
                className="w-9 h-9 rounded-full border border-[#DFD2C0] bg-[#FFFDF8] text-[#0E1B38] flex items-center justify-center hover:border-[#0E1B38] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-4 aspect-square sm:aspect-[4/3] w-full bg-[#FAF5EB] rounded-[3px] flex items-center justify-center p-4">
              <img
                src={displayedPhoto.src}
                alt={displayedPhoto.alt}
                className="max-w-full max-h-full w-full h-full object-contain"
              />
              {activeGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevMedia}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8] border border-[#DFD2C0] text-[#0E1B38] flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMedia}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8] border border-[#DFD2C0] text-[#0E1B38] flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Optional Virtual Try-On Modal (Only mounted when verified try-on config exists) */}
      {showTryOn && product.tryOnConfig && (
        <Suspense fallback={null}>
          <LazyRingTryOnModal
            product={product}
            selectedMetal={selectedMetal}
            onSelectMetal={handleSelectMetal}
            onClose={() => setShowTryOn(false)}
            onOpen3DViewer={() => {
              setShowTryOn(false);
              enter3DMode();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
