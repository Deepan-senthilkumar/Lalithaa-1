import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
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
  onOpenWishlist,
  onOpenBag,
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

  const activeMedia = product.gallery[activeMediaIndex] ?? product.gallery[0];
  const isCharcoalStage = viewMode === '3d' || activeMedia?.surface === 'charcoal';
  const isSaved = wishlistIds.includes(product.id);
  const isInBag = bagIds.includes(product.id);

  const relatedItems = useMemo(
    () =>
      SITE_CATALOG_ENTRIES.filter((entry) => entry.id !== product.id).slice(0, 3),
    [product.id]
  );

  const whatsappHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(
    `Namaste Lalithaa Jewellery Concierge, I would like a quotation for "${product.title}" in ${selectedMetal} (${selectedSize}).`
  )}`;

  const handleConciergeClick = () => {
    if (onEnquire) {
      onEnquire(`${product.title} — ${selectedMetal} (${selectedSize})`);
      return;
    }
    window.open(whatsappHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF5EB] text-[#0E1B38] selection:bg-[#0E1B38] selection:text-[#FAF6EE]">
      {/* Sticky Showroom Top Header with Breadcrumb, Wishlist & Bag */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#E4D6C2] shrink-0">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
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
              className="inline-flex items-center gap-2.5 text-[#0E1B38] hover:text-[#7D5B2B] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs"
            >
              <svg
                width="24"
                height="18"
                viewBox="0 0 36 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M18 2C15.5 6.8 14.5 11.2 14.5 15.2C14.5 18 16 20 18 21.5C20 20 21.5 18 21.5 15.2C21.5 11.2 20.5 6.8 18 2Z"
                  stroke="#B58E4C"
                  strokeWidth="1.4"
                />
                <path
                  d="M14.8 18.8C10.5 17 7.5 13 6.2 7.2C10.4 8.2 13.3 11 14.8 14.6"
                  stroke="#B58E4C"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M21.2 18.8C25.5 17 28.5 13 29.8 7.2C25.6 8.2 22.7 11 21.2 14.6"
                  stroke="#B58E4C"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-serif text-[18px] sm:text-[20px] font-medium tracking-[-0.01em]">
                Lalithaa
              </span>
            </a>

            <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-2 text-[12.5px] font-sans-clean text-[#5A4F44] truncate">
              <span className="text-[#C8B8A2]">/</span>
              <button
                type="button"
                onClick={onBackToCollection}
                className="hover:text-[#0E1B38] transition-colors cursor-pointer"
              >
                Products
              </button>
              <span className="text-[#C8B8A2]">/</span>
              <span className="text-[#0E1B38] font-medium truncate">{product.title}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToCollection}
              className="inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer px-2 py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>All Products</span>
            </button>

            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label="Open wishlist"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[12px] font-sans-clean font-medium cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlistIds.length > 0 ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#0E1B38]'
                  }`}
                  aria-hidden="true"
                />
                <span>({wishlistIds.length})</span>
              </button>
            )}

            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                aria-label="Open shopping bag"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] text-[12px] font-sans-clean font-medium cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E6C792]" aria-hidden="true" />
                <span>({bagIds.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Product Showcase */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto">
        <div className="flex flex-col lg:grid lg:grid-cols-[1.28fr_1fr] border-b border-[#E2D4BF]">
          {/* Left Stage: Adaptive Photographic Gallery & Optional 3D Inspector */}
          <section
            aria-label={`${product.title} visual gallery`}
            style={{
              background: isCharcoalStage
                ? 'radial-gradient(ellipse 68% 58% at 50% 36%, rgba(57,57,57,0.95) 0%, rgba(28,35,45,0.98) 56%, #131820 100%)'
                : 'radial-gradient(circle at 50% 45%, #FBF6EC 0%, #EFE2CE 62%, #E3CFAF 100%)',
            }}
            className="relative flex flex-col justify-between px-5 sm:px-8 lg:px-10 py-6 sm:py-8 min-h-[440px] sm:min-h-[520px] lg:min-h-[660px] overflow-hidden transition-colors duration-300"
          >
            {/* Top Bar: Image / 3D Switch (when .glb exists) + Hint */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
              {product.modelUrl ? (
                <div
                  role="group"
                  aria-label="Product display mode"
                  className={`inline-flex items-center rounded-full border p-1 backdrop-blur-xs ${
                    isCharcoalStage
                      ? 'border-white/25 bg-[#101620]/65'
                      : 'border-[#0E1B38]/20 bg-[#FFFDF8]/85'
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === 'image'}
                    onClick={() => setViewMode('image')}
                    className={`px-4 py-1.5 rounded-full text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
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
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-[#FAF6EE] text-[#0E1B38]'
                        : isCharcoalStage
                          ? 'text-[#F5EFE6]/85 hover:text-white'
                          : 'text-[#0E1B38]/75 hover:text-[#0E1B38]'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>3D View</span>
                  </button>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D4C3AA] bg-[#FFFDF8]/85 text-[11.5px] font-sans-clean font-medium text-[#7D5B2B]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{activeMedia?.label ?? 'Studio Gallery'}</span>
                </span>
              )}

              {failed3D && viewMode === 'image' && product.modelUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setFailed3D(false);
                    setViewMode('3d');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C8A265] bg-[#101620]/75 text-[#FAF6EE] text-[12px] font-sans-clean font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Retry 3D</span>
                </button>
              )}

              {viewMode === '3d' && (
                <span
                  role="status"
                  aria-live="polite"
                  className="px-3.5 py-1 rounded-full bg-[#101620]/65 border border-white/15 text-[11.5px] font-sans-clean text-[#ECE5DA]"
                >
                  {is3DReady ? 'Drag to rotate · Scroll to zoom' : 'Loading interactive 3D…'}
                </span>
              )}
            </div>

            {/* Centerpiece Display */}
            <div className="relative z-10 flex-1 flex items-center justify-center my-5 min-h-[290px] sm:min-h-[360px]">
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
                <div className="relative z-[5] w-full max-w-[540px] flex items-center justify-center">
                  {activeMedia.surface === 'editorial' ? (
                    <div className="w-full rounded-[14px] overflow-hidden border border-[#DFD2C0] shadow-[0_22px_50px_rgba(14,27,56,0.14)] bg-[#F7EDE3]">
                      <img
                        src={activeMedia.src}
                        alt={activeMedia.alt}
                        className="w-full max-h-[430px] object-contain mx-auto select-none"
                      />
                    </div>
                  ) : (
                    <div className="w-full max-w-[460px] aspect-square flex items-center justify-center">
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

            {/* Bottom Multi-Angle Thumbnail Strip */}
            {product.gallery.length > 1 && (
              <div
                role="group"
                aria-label="Product angle thumbnails"
                className="relative z-20 flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2"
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
                      className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-lg"
                    >
                      <div
                        className={`w-[58px] h-[58px] sm:w-[68px] sm:h-[68px] rounded-[10px] overflow-hidden transition-all ${
                          isDarkThumb ? 'bg-[#2A2E35]' : 'bg-[#F8F1E5]'
                        } ${
                          isSelected
                            ? isCharcoalStage
                              ? 'border-2 border-[#FAF6EE] shadow-md'
                              : 'border-2 border-[#0E1B38] shadow-sm'
                            : isCharcoalStage
                              ? 'border border-white/25 opacity-80 group-hover:opacity-100'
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
                        className={`text-[11.5px] font-sans-clean tracking-wide ${
                          isCharcoalStage
                            ? isSelected
                              ? 'text-[#FAF6EE] font-medium'
                              : 'text-[#D6D0C6]/75'
                            : isSelected
                              ? 'text-[#0E1B38] font-medium'
                              : 'text-[#5A4E41]'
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

          {/* Right Panel: Specifications, Options, Actions & Craftsmanship */}
          <aside
            aria-label={`${product.title} details and specifications`}
            className="bg-[#FFFDF8] px-6 sm:px-10 lg:px-12 py-8 sm:py-10 lg:py-12 border-t lg:border-t-0 lg:border-l border-[#E2D4BF] flex flex-col justify-between"
          >
            <div className="max-w-[490px] w-full mx-auto lg:mx-0">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-[1.5px] bg-[#B8925A]" aria-hidden="true" />
                <p className="font-sans-clean text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  {product.categoryDisplay}
                </p>
              </div>

              <h1 className="mt-2.5 font-serif font-normal text-[36px] sm:text-[42px] xl:text-[48px] leading-[1.04] tracking-[-0.015em] text-[#0E1B38]">
                {product.editorialTitleLines[0]}
                <br />
                {product.editorialTitleLines[1]}
              </h1>

              <p className="mt-3.5 font-sans-clean text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#28334A]">
                {product.longDescription}
              </p>

              {/* Certification Pill */}
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#E5D8C5] bg-[#FAF5EB] px-3.5 py-2 text-[12px] font-sans-clean font-medium text-[#0E1B38]">
                <ShieldCheck className="w-4 h-4 text-[#8A6836] shrink-0" aria-hidden="true" />
                <span>{product.certification}</span>
              </div>

              {/* Metal Selector */}
              <div className="mt-6 pt-5 border-t border-[#ECE2D0]">
                <span className="block text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
                  Preferred Metal Finish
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
                        className={`px-3.5 py-2 rounded-lg text-[12.5px] font-sans-clean font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                            : 'bg-[#FAF5EB] text-[#0E1B38] border-[#DFD2C0] hover:border-[#8A6836]'
                        }`}
                      >
                        {metal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fit / Sizing Selector */}
              <div className="mt-5">
                <span className="block text-[11px] font-sans-clean uppercase tracking-[0.18em] text-[#8A6836] font-medium">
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
                        className={`px-3.5 py-1.5 rounded-lg text-[12px] font-sans-clean font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0E1B38] bg-[#0E1B38]/8 text-[#0E1B38]'
                            : 'bg-white text-[#28334A] border-[#DFD2C0] hover:border-[#0E1B38]'
                        }`}
                      >
                        {sizeOpt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons Stack */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onAddToBag?.(product.id)}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-6 py-3 text-[13.5px] font-sans-clean font-medium tracking-wide shadow-[0_10px_22px_rgba(14,27,56,0.16)] transition-colors cursor-pointer"
                >
                  {isInBag ? (
                    <>
                      <Check className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(product.id)}
                  aria-pressed={isSaved}
                  className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#8B2635] bg-[#8B2635]/8 text-[#8B2635]'
                      : 'border-[#D8CBB8] hover:border-[#0E1B38] text-[#0E1B38]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isSaved ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Wishlist'}</span>
                </button>

                {product.modelUrl && (
                  <button
                    type="button"
                    onClick={enter3DMode}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#B8925A] bg-[#FAF5EB] hover:bg-[#F1E5D1] text-[#0E1B38] px-5 py-2.5 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer"
                  >
                    <Box className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                    <span>{viewMode === '3d' ? 'Reset 3D Camera' : 'Inspect 360° / 3D Piece'}</span>
                  </button>
                )}

                <div className="w-full flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleConciergeClick}
                    className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#0E1B38]/30 bg-white hover:bg-[#FAF5EB] text-[#0E1B38] px-4 py-2.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                    <span>Request Showroom Quotation</span>
                  </button>

                  <a
                    href="tel:04428141177"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#7D5B2B] hover:text-[#0E1B38] transition-colors px-2"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>044 - 2814 1177</span>
                  </a>
                </div>
              </div>

              {/* Structured Tabs: Specifications / Craftsmanship / Showroom Promise */}
              <div className="mt-7 pt-5 border-t border-[#ECE2D0]">
                <div
                  role="tablist"
                  aria-label="Product specification tabs"
                  className="flex items-center gap-5 border-b border-[#ECE2D0]"
                >
                  {(
                    [
                      { id: 'specs', label: 'Specifications' },
                      { id: 'craft', label: 'Craft & Setting' },
                      { id: 'promise', label: 'Showroom Promise' },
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
                  <dl className="mt-4 divide-y divide-[#F0E7D8] text-[12.5px] font-sans-clean">
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">Selected Finish</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{selectedMetal}</dd>
                    </div>
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">Selected Fit</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{selectedSize}</dd>
                    </div>
                    {product.specRows.map((row) => (
                      <div key={row.label} className="py-2 flex justify-between gap-4">
                        <dt className="text-[#7A6B5C]">{row.label}</dt>
                        <dd className="font-medium text-[#0E1B38] text-right">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {detailTab === 'craft' && (
                  <p className="mt-4 text-[13px] font-sans-clean leading-relaxed text-[#28334A]">
                    {product.craftHighlight}
                  </p>
                )}

                {detailTab === 'promise' && (
                  <p className="mt-4 text-[13px] font-sans-clean leading-relaxed text-[#28334A]">
                    Every natural VVS–EF diamond creation at our Panagal Park salon is accompanied by transparent stone weight and V.A. billing, independent lab certification, and complimentary annual ultrasonic cleaning and prong inspections.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Complementary Pieces Shelf */}
        <section
          aria-labelledby="related-creations-heading"
          className="px-5 sm:px-8 lg:px-10 py-10 sm:py-12"
        >
          <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#D8CBB8]">
            <div>
              <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Pair With
              </p>
              <h2
                id="related-creations-heading"
                className="mt-1 font-serif text-[28px] sm:text-[32px] text-[#0E1B38]"
              >
                Related Creations
              </h2>
            </div>

            <button
              type="button"
              onClick={onBackToCollection}
              className="inline-flex items-center gap-1.5 text-[13px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] cursor-pointer"
            >
              <span>Browse All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedItems.map((rel) => {
              const relFocusClass =
                rel.id === 'halo-engagement-rings' ? 'object-cover object-[14%_50%]' : 'object-cover object-center';
              return (
                <article
                  key={rel.id}
                  className="group rounded-[12px] border border-[#DFD2C0] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden flex items-center gap-4 p-3.5 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct?.(rel)}
                    aria-label={`View ${rel.title} details`}
                    className="w-24 h-24 rounded-[8px] overflow-hidden shrink-0 bg-[radial-gradient(circle_at_50%_50%,#F9F2E6_0%,#E8D6BC_100%)] cursor-pointer"
                  >
                    <img
                      src={rel.image}
                      alt={rel.title}
                      loading="lazy"
                      className={`w-full h-full ${
                        rel.isCutout ? 'object-contain p-2' : relFocusClass
                      }`}
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836]">
                      {rel.category}
                    </p>
                    <h3 className="mt-0.5 font-serif text-[20px] leading-snug text-[#0E1B38] truncate">
                      <button
                        type="button"
                        onClick={() => onSelectProduct?.(rel)}
                        className="hover:text-[#7D5B2B] transition-colors cursor-pointer text-left"
                      >
                        {rel.title}
                      </button>
                    </h3>
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(rel)}
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
