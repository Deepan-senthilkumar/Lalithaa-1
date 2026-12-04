import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  Check,
  Heart,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  DIAMOND_CATALOG_BY_ID,
  SITE_CATALOG_ENTRIES,
  type DiamondCatalogItem,
  type HeroProductKey,
} from '../data/diamondCatalog';
import { RingTryOnModal } from './RingTryOnModal';
import type { JewelleryViewerCleanup } from './jewellery-viewer';

export type { HeroProductKey };
export type ProductImageAngle = 'front' | 'side' | 'back';

interface HeroProductConfig {
  key: HeroProductKey;
  route: string;
  nameLines: [string, string];
  fullName: string;
  subtitle: string;
  detailCopy: string;
  modelUrl: string;
  images: Record<ProductImageAngle, string>;
}

export const HERO_PRODUCTS: Record<HeroProductKey, HeroProductConfig> = {
  earring: {
    key: 'earring',
    route: '/products/diamond-drop-earring',
    nameLines: ['Diamond Drop', 'Earring'],
    fullName: 'Diamond Drop Earring',
    subtitle: 'Floral stud with a pear-shaped halo drop.',
    detailCopy: 'Explore the setting from every angle.',
    modelUrl: '/models/lalithaa-earring-open-gallery.glb',
    images: {
      front: '/images/earring-front.webp',
      side: '/images/earring-side.webp',
      back: '/images/earring-back.webp',
    },
  },
  necklace: {
    key: 'necklace',
    route: '/products/floral-diamond-choker',
    nameLines: ['Floral Diamond', 'Choker'],
    fullName: 'Floral Diamond Choker',
    subtitle: 'Cascading floral diamond collar with pear-drop pendant.',
    detailCopy: 'Explore the setting from every angle.',
    modelUrl: '/models/lalithaa-necklace-open-gallery.glb',
    images: {
      front: '/images/necklace-front.webp',
      side: '/images/necklace-side.webp',
      back: '/images/necklace-back.webp',
    },
  },
};

type DetailTabId = 'specs' | 'craft' | 'promise';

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
      ? DIAMOND_CATALOG_BY_ID['heritage-diamond-necklace']
      : DIAMOND_CATALOG_BY_ID['floral-diamond-earrings'];
  }, [explicitProduct, productKey]);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'image' | '3d'>(
    initialViewMode === '3d' && product.modelUrl ? '3d' : 'image'
  );
  const [is3DReady, setIs3DReady] = useState(false);
  const [failed3D, setFailed3D] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [showTryOn, setShowTryOn] = useState(false);

  const [selectedMetal, setSelectedMetal] = useState<string>(product.metalOptions[0] ?? '18K Gold');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizeOptions[0] ?? 'Standard');
  const [detailTab, setDetailTab] = useState<DetailTabId>('specs');

  const stage3DRef = useRef<HTMLDivElement>(null);
  const viewerCleanupRef = useRef<JewelleryViewerCleanup | null>(null);

  useEffect(() => {
    setActiveMediaIndex(0);
    setViewMode(initialViewMode === '3d' && product.modelUrl ? '3d' : 'image');
    setIs3DReady(false);
    setFailed3D(false);
    setShowTryOn(false);
    setSelectedMetal(product.metalOptions[0] ?? '18K Gold');
    setSelectedSize(product.sizeOptions[0] ?? 'Standard');
    setDetailTab('specs');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product, initialViewMode]);

  useEffect(() => {
    if (viewMode !== '3d' || !product.modelUrl || !stage3DRef.current) {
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
          product.modelUrl!,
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
          }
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
  }, [viewMode, product.modelUrl, retryToken]);

  const enter3DMode = () => {
    if (!product.modelUrl) return;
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

  const activeMedia = product.gallery[activeMediaIndex] ?? product.gallery[0];
  const isCharcoalStage = viewMode === '3d' || activeMedia?.surface === 'charcoal';
  const isSaved = wishlistIds.includes(product.id);
  const isInBag = bagIds.includes(product.id);
  const displayPrice = product.price ?? 'Enquire for price';

  const relatedItems = useMemo(() => {
    const others = SITE_CATALOG_ENTRIES.filter((entry) => entry.id !== product.id);
    const sameCategory = others.filter((entry) => entry.category === product.category);
    const paired = others.filter((entry) => entry.category !== product.category);
    return [...sameCategory, ...paired].slice(0, 3);
  }, [product.id, product.category]);

  const productLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/products/${product.slug}`
      : `/products/${product.slug}`;

  const whatsappHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(
    `Namaste Lalithaa Jewellery, I would like to enquire about "${product.title}" (${selectedMetal}, ${selectedSize}). Link: ${productLink}`
  )}`;

  const handleConciergeClick = () => {
    if (onEnquire) {
      onEnquire(`${product.title} — ${selectedMetal} (${selectedSize})`);
      return;
    }
    window.open(whatsappHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#F3EAD8] text-[#0E1B38]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-5 pb-12 sm:pt-7 sm:pb-16">
        {/* Contextual Breadcrumb + Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2D4BF]">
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
              className="hover:text-[#0E1B38] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
            >
              Home
            </a>
            <span className="text-[#C8B8A2]" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={onBackToCollection}
              className="hover:text-[#0E1B38] transition-colors cursor-pointer"
            >
              Collection
            </button>
            <span className="text-[#C8B8A2]" aria-hidden="true">
              /
            </span>
            <span className="text-[#0E1B38] font-medium truncate">{product.title}</span>
          </nav>

          <button
            type="button"
            onClick={onBackToCollection}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>
        </div>

        {/* Desktop 2-Column Layout (Mobile Gallery First -> Details Below) */}
        <div className="mt-7 lg:mt-9 grid grid-cols-1 lg:grid-cols-[1.16fr_1fr] gap-8 lg:gap-12 items-start">
          {/* Left Stage: Product Imagery + On-Demand 3D Inspector */}
          <section aria-label={`${product.title} visual gallery`} className="w-full">
            <div
              style={{
                background: isCharcoalStage
                  ? 'radial-gradient(ellipse 68% 58% at 50% 36%, rgba(57,57,57,0.95) 0%, rgba(28,35,45,0.98) 56%, #131820 100%)'
                  : 'radial-gradient(circle at 50% 44%, #FDF9F2 0%, #EFE2CE 64%, #E3CFAF 100%)',
              }}
              className="relative flex flex-col justify-between rounded-[4px] border border-[#E2D4BF] shadow-[0_14px_38px_rgba(14,27,56,0.06)] px-5 sm:px-8 py-5 sm:py-7 min-h-[360px] sm:min-h-[460px] lg:min-h-[540px] overflow-hidden transition-colors duration-300"
            >
              {/* Top Stage Controls */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
                {product.modelUrl ? (
                  <div
                    role="group"
                    aria-label="Product display mode"
                    className={`inline-flex items-center rounded-[2px] border p-0.5 backdrop-blur-xs ${
                      isCharcoalStage
                        ? 'border-white/25 bg-[#101620]/70'
                        : 'border-[#0E1B38]/20 bg-[#FAF4EC]/90'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={viewMode === 'image'}
                      onClick={() => setViewMode('image')}
                      className={`px-4 py-1.5 rounded-[2px] text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                        viewMode === 'image'
                          ? 'bg-[#0E1B38] text-[#FAF6EE]'
                          : isCharcoalStage
                            ? 'text-[#F5EFE6]/85 hover:text-white'
                            : 'text-[#0E1B38]/75 hover:text-[#0E1B38]'
                      }`}
                    >
                      Photos ({product.gallery.length})
                    </button>
                    <button
                      type="button"
                      aria-pressed={viewMode === '3d'}
                      onClick={enter3DMode}
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[2px] text-[12px] font-sans-clean font-medium transition-colors cursor-pointer ${
                        viewMode === '3d'
                          ? 'bg-[#FAF6EE] text-[#0E1B38]'
                          : isCharcoalStage
                            ? 'text-[#F5EFE6]/85 hover:text-white'
                            : 'text-[#0E1B38]/75 hover:text-[#0E1B38]'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View in 3D</span>
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] border border-[#D4C3AA] bg-[#FAF4EC]/90 text-[11.5px] font-sans-clean font-medium text-[#7D5B2B]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeMedia?.label ?? 'Salon View'}</span>
                  </span>
                )}

                {failed3D && viewMode === 'image' && product.modelUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setFailed3D(false);
                      setViewMode('3d');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#C8A265] bg-[#101620]/75 text-[#FAF6EE] text-[12px] font-sans-clean font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry 3D</span>
                  </button>
                )}

                {viewMode === '3d' && (
                  <div className="flex items-center gap-2">
                    <span
                      role="status"
                      aria-live="polite"
                      className="px-3 py-1 rounded-[2px] bg-[#101620]/70 border border-white/15 text-[11.5px] font-sans-clean text-[#ECE5DA]"
                    >
                      {is3DReady ? 'Drag to rotate · Scroll to zoom' : 'Loading 3D model…'}
                    </span>
                    {is3DReady && (
                      <button
                        type="button"
                        onClick={reset3DView}
                        aria-label="Reset view"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-[#101620]/80 hover:bg-[#FAF6EE] text-[#FAF6EE] hover:text-[#0E1B38] border border-white/25 text-[11.5px] font-sans-clean font-medium transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Reset view</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Main Display Canvas / Active Photograph */}
              <div className="relative z-10 flex-1 flex items-center justify-center my-4 min-h-[260px] sm:min-h-[340px]">
                {viewMode === '3d' && product.modelUrl && (
                  <div
                    ref={stage3DRef}
                    aria-label={`Interactive 3D view of ${product.title}`}
                    className={`absolute inset-0 w-full h-full touch-none transition-opacity duration-200 ${
                      is3DReady ? 'opacity-100 pointer-events-auto z-10' : 'opacity-0 pointer-events-none z-0'
                    }`}
                  />
                )}

                {!(viewMode === '3d' && is3DReady) && activeMedia && (
                  <div className="relative z-[5] w-full max-w-[520px] flex items-center justify-center">
                    {activeMedia.surface === 'editorial' ? (
                      <div className="w-full rounded-[4px] overflow-hidden border border-[#DFD2C0] shadow-[0_18px_42px_rgba(14,27,56,0.12)] bg-[#F7EDE3]">
                        <img
                          src={activeMedia.src}
                          alt={activeMedia.alt}
                          className="w-full max-h-[410px] object-contain mx-auto select-none"
                        />
                      </div>
                    ) : (
                      <div className="w-full max-w-[440px] aspect-square flex items-center justify-center">
                        <img
                          src={activeMedia.src}
                          alt={activeMedia.alt}
                          style={
                            activeMedia.surface === 'charcoal'
                              ? {
                                  WebkitMaskImage:
                                    'radial-gradient(ellipse 90% 90% at 50% 50%, #000 66%, transparent 99%)',
                                  maskImage:
                                    'radial-gradient(ellipse 90% 90% at 50% 50%, #000 66%, transparent 99%)',
                                }
                              : undefined
                          }
                          className={`w-full h-full object-contain select-none ${
                            activeMedia.surface === 'cutout'
                              ? 'p-4 drop-shadow-[0_18px_24px_rgba(62,40,14,0.22)]'
                              : ''
                          }`}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnail Strip (Front / Side / Close-Up Views) */}
            {product.gallery.length > 1 && (
              <div
                role="group"
                aria-label="Product angle thumbnails"
                className="mt-4 flex flex-wrap items-center gap-3 sm:gap-4"
              >
                {product.gallery.map((media, idx) => {
                  const isSelected = activeMediaIndex === idx && viewMode === 'image';
                  const isDarkThumb = media.surface === 'charcoal';
                  return (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => {
                        setActiveMediaIndex(idx);
                        setViewMode('image');
                      }}
                      aria-pressed={isSelected}
                      className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
                    >
                      <div
                        className={`w-[62px] h-[62px] sm:w-[70px] sm:h-[70px] rounded-[4px] overflow-hidden transition-all ${
                          isDarkThumb ? 'bg-[#242932]' : 'bg-[#F8F1E5]'
                        } ${
                          isSelected
                            ? 'border-2 border-[#0E1B38] shadow-xs'
                            : 'border border-[#D8CBB8] opacity-80 group-hover:opacity-100'
                        }`}
                      >
                        <img
                          src={media.src}
                          alt={media.label}
                          className={`w-full h-full ${
                            media.surface === 'editorial'
                              ? 'object-cover object-center'
                              : 'object-contain p-1'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-sans-clean tracking-wide ${
                          isSelected ? 'text-[#0E1B38] font-medium' : 'text-[#6E5E4F]'
                        }`}
                      >
                        {media.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Panel: Title, Verified Specs, Primary Enquiry, Distinct 3D + Try-On Actions */}
          <aside
            aria-label={`${product.title} details and specifications`}
            className="w-full max-w-[540px] pt-1 lg:pt-2"
          >
            <div className="w-10 h-[1.5px] bg-[#C8A265] mb-3.5" aria-hidden="true" />
            <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
              {product.categoryDisplay}
            </p>

            <h1 className="mt-2 font-serif font-normal text-[34px] sm:text-[42px] xl:text-[46px] leading-[1.06] tracking-[-0.015em] text-[#0E1B38]">
              {product.title}
            </h1>

            <p className="mt-2 font-sans-clean text-[15px] font-medium text-[#0E1B38]/90">
              {displayPrice}
            </p>

            <p className="mt-3 font-sans-clean text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#28334A]">
              {product.longDescription}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-[2px] border border-[#E2D4BF] bg-[#FAF4EC] px-3.5 py-2 text-[12px] font-sans-clean font-medium text-[#0E1B38]">
              <ShieldCheck className="w-4 h-4 text-[#8A6836] shrink-0" aria-hidden="true" />
              <span>{product.certification}</span>
            </div>

            {/* Verified Specification Summary Card */}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-[4px] border border-[#E2D4BF] bg-[#FFFDF8] px-4 py-3.5 text-[12.5px] font-sans-clean">
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A6836]">Metal</dt>
                <dd className="mt-0.5 font-medium text-[#0E1B38]">{selectedMetal}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A6836]">Stone Shape</dt>
                <dd className="mt-0.5 font-medium text-[#0E1B38]">{product.stoneShapeDisplay}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A6836]">Size</dt>
                <dd className="mt-0.5 font-medium text-[#0E1B38]">{selectedSize}</dd>
              </div>
              {product.weight && (
                <div>
                  <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A6836]">Weight</dt>
                  <dd className="mt-0.5 font-medium text-[#0E1B38]">{product.weight}</dd>
                </div>
              )}
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A6836]">Price</dt>
                <dd className="mt-0.5 font-medium text-[#0E1B38]">{displayPrice}</dd>
              </div>
            </dl>

            {/* Primary WhatsApp Enquiry + Bag + Wishlist Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                data-product-primary-enquiry="true"
                className="flex-1 min-w-[205px] inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 py-3 text-[13px] font-sans-clean font-medium tracking-wide transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onAddToBag?.(product.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-[2px] border px-4 py-3 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer ${
                  isInBag
                    ? 'border-[#0E1B38] bg-[#0E1B38]/10 text-[#0E1B38]'
                    : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38]'
                }`}
              >
                {isInBag ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>In Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist?.(product.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`inline-flex items-center justify-center gap-1.5 rounded-[2px] border px-3.5 py-3 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-[#8B2635] bg-[#8B2635]/8 text-[#8B2635]'
                    : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isSaved ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {/* Distinct Interactive Inspection Actions (View in 3D & Try on with Camera) */}
            {(product.modelUrl || product.tryOnConfig) && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.modelUrl && (
                  <button
                    type="button"
                    onClick={enter3DMode}
                    data-product-view-3d="true"
                    className={`flex flex-col items-start text-left rounded-[4px] border p-3.5 transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'border-[#0E1B38] bg-[#0E1B38]/8'
                        : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-[13px] font-sans-clean font-semibold text-[#0E1B38]">
                      <Box className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                      <span>{viewMode === '3d' ? 'Reset 3D View' : 'View in 3D'}</span>
                    </span>
                    <span className="mt-1 text-[11.5px] font-sans-clean text-[#5E5247]">
                      Rotate the 3D piece freely from any angle.
                    </span>
                  </button>
                )}

                {product.tryOnConfig && (
                  <button
                    type="button"
                    onClick={() => setShowTryOn(true)}
                    data-product-tryon-btn="true"
                    className="flex flex-col items-start text-left rounded-[4px] border border-[#8A6836] bg-[#FAF4EC] hover:bg-[#F2E6D3] p-3.5 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 text-[13px] font-sans-clean font-semibold text-[#0E1B38]">
                      <Camera className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                      <span>Try on with camera</span>
                    </span>
                    <span className="mt-1 text-[11.5px] font-sans-clean text-[#5E5247]">
                      Preview the ring live on your hand using device camera.
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Preferred Metal & Size Customization Selectors */}
            <div className="mt-6 pt-5 border-t border-[#E2D4BF]">
              <span className="block text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                Select Metal Finish
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.metalOptions.map((metal) => {
                  const active = selectedMetal === metal;
                  return (
                    <button
                      key={metal}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedMetal(metal)}
                      className={`px-3.5 py-1.5 rounded-[2px] text-[12.5px] font-sans-clean font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                          : 'bg-[#FFFDF8] text-[#0E1B38] border-[#DFD2C0] hover:border-[#8A6836]'
                      }`}
                    >
                      {metal}
                    </button>
                  );
                })}
              </div>

              <span className="block mt-4 text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                {product.sizeLabel}
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizeOptions.map((sizeOpt) => {
                  const active = selectedSize === sizeOpt;
                  return (
                    <button
                      key={sizeOpt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(sizeOpt)}
                      className={`px-3 py-1.5 rounded-[2px] text-[12px] font-sans-clean font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0E1B38] bg-[#0E1B38]/8 text-[#0E1B38]'
                          : 'bg-[#FFFDF8] text-[#28334A] border-[#DFD2C0] hover:border-[#0E1B38]'
                      }`}
                    >
                      {sizeOpt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-[12.5px] font-sans-clean">
              <button
                type="button"
                onClick={handleConciergeClick}
                className="text-[#0E1B38] hover:text-[#7D5B2B] underline underline-offset-4 cursor-pointer"
              >
                Request Callback via Enquiry Form
              </button>
              <a
                href="tel:04428141177"
                className="inline-flex items-center gap-1.5 text-[#7D5B2B] hover:text-[#0E1B38] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salon Desk: 044 - 2814 1177</span>
              </a>
            </div>

            {/* Structured Specification Tabs */}
            <div className="mt-6 pt-5 border-t border-[#E2D4BF]">
              <div
                role="tablist"
                aria-label="Product specification tabs"
                className="flex items-center gap-6 border-b border-[#E2D4BF]"
              >
                {(
                  [
                    { id: 'specs', label: 'Specifications' },
                    { id: 'craft', label: 'Craft & Setting' },
                    { id: 'promise', label: 'Lalithaa Promise' },
                  ] as { id: DetailTabId; label: string }[]
                ).map((tab) => {
                  const active = detailTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDetailTab(tab.id)}
                      className={`pb-2.5 text-[12.5px] font-sans-clean font-medium border-b-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0E1B38] text-[#0E1B38]'
                          : 'border-transparent text-[#6A5D50] hover:text-[#0E1B38]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {detailTab === 'specs' && (
                <dl className="mt-4 divide-y divide-[#EDE2D0] text-[12.5px] font-sans-clean">
                  {product.specRows.map((row) => (
                    <div key={row.label} className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">{row.label}</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {detailTab === 'craft' && (
                <p className="mt-4 text-[13.5px] font-sans-clean leading-relaxed text-[#28334A]">
                  {product.craftHighlight}
                </p>
              )}

              {detailTab === 'promise' && (
                <p className="mt-4 text-[13.5px] font-sans-clean leading-relaxed text-[#28334A]">
                  Every natural VVS–EF diamond piece at our Panagal Park salon comes with transparent stone weight and V.A. billing, IGI lab dossier, and complimentary annual ultrasonic cleaning and prong checks.
                </p>
              )}
            </div>
          </aside>
        </div>

        {/* Complementary Pieces Grid */}
        <section aria-labelledby="related-creations-heading" className="mt-14 pt-10 border-t border-[#E2D4BF]">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
            <div>
              <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Pair With
              </p>
              <h2
                id="related-creations-heading"
                className="mt-1 font-serif text-[28px] sm:text-[32px] text-[#0E1B38]"
              >
                Complementary Creations
              </h2>
            </div>

            <button
              type="button"
              onClick={onBackToCollection}
              className="inline-flex items-center gap-1.5 text-[13px] font-sans-clean font-medium text-[#0E1B38] border-b border-[#0E1B38]/60 hover:text-[#7D5B2B] hover:border-[#7D5B2B] pb-0.5 cursor-pointer transition-colors"
            >
              <span>Browse Full Collection</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedItems.map((rel) => {
              const relFocusClass =
                rel.id === 'halo-engagement-rings'
                  ? 'object-cover object-[14%_50%]'
                  : 'object-cover object-center';
              return (
                <article
                  key={rel.id}
                  data-related-card={rel.id}
                  className="group rounded-[4px] border border-[#E2D4BF] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden flex flex-col transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct?.(rel)}
                    aria-label={`View ${rel.title} details`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#EADAC2_65%,#DFC9A8_100%)] cursor-pointer"
                  >
                    <img
                      src={rel.image}
                      alt={rel.title}
                      loading="eager"
                      decoding="sync"
                      className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                        rel.isCutout
                          ? 'object-contain p-5 drop-shadow-[0_12px_16px_rgba(62,40,14,0.2)]'
                          : relFocusClass
                      }`}
                    />
                  </button>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10.5px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836]">
                        {rel.stoneShapeDisplay}
                      </p>
                      <h3 className="mt-1 font-serif text-[22px] leading-snug text-[#0E1B38]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct?.(rel)}
                          className="hover:text-[#7D5B2B] transition-colors cursor-pointer text-left"
                        >
                          {rel.title}
                        </button>
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(rel)}
                      className="mt-3 self-start inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Camera-Based On-Device Ring Try-On Modal */}
      {showTryOn && product.tryOnConfig && (
        <RingTryOnModal
          product={product}
          onClose={() => setShowTryOn(false)}
          onOpen3DViewer={() => {
            setShowTryOn(false);
            enter3DMode();
          }}
        />
      )}
    </div>
  );
}
