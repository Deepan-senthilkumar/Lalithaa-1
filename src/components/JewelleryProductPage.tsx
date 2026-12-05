import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  Check,
  ChevronDown,
  Heart,
  Maximize2,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DIAMOND_CATALOG_BY_ID,
  SITE_CATALOG_ENTRIES,
  type DiamondCatalogItem,
  type HeroProductKey,
  type TryOnModality,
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
      front: '/images/categories/floral-earrings-studio.png',
      side: '/images/products/earrings-macro.jpg',
      back: '/images/products/earrings-worn.jpg',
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
      front: '/images/categories/heritage-necklace-studio.png',
      side: '/images/products/heritage-necklace-closeup.jpg',
      back: '/images/products/heritage-necklace-worn.jpg',
    },
  },
};

type AccordionSectionId = 'specs' | 'craft' | 'promise';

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
  if (m.includes('rose')) {
    return 'linear-gradient(135deg, #F6D8CE 0%, #DB9B87 55%, #AD6E5C 100%)';
  }
  if (m.includes('two-tone')) {
    return 'linear-gradient(135deg, #EEF2F7 48%, #DFB15B 52%)';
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
      ? DIAMOND_CATALOG_BY_ID['heritage-diamond-necklace']
      : DIAMOND_CATALOG_BY_ID['floral-diamond-earrings'];
  }, [explicitProduct, productKey]);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [metalPreviewActive, setMetalPreviewActive] = useState(false);
  const [viewMode, setViewMode] = useState<'image' | '3d'>(
    initialViewMode === '3d' && product.modelUrl ? '3d' : 'image'
  );
  const [is3DReady, setIs3DReady] = useState(false);
  const [failed3D, setFailed3D] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [showTryOn, setShowTryOn] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [selectedMetal, setSelectedMetal] = useState<string>(product.metalOptions[0] ?? '950 Platinum');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizeOptions[0] ?? 'Standard');
  const [openAccordion, setOpenAccordion] = useState<AccordionSectionId | null>('specs');

  const stage3DRef = useRef<HTMLDivElement>(null);
  const viewerCleanupRef = useRef<JewelleryViewerCleanup | null>(null);
  const selectedMetalRef = useRef<string>(selectedMetal);
  selectedMetalRef.current = selectedMetal;

  useEffect(() => {
    const defaultMetal = product.metalOptions[0] ?? '950 Platinum';
    setActiveMediaIndex(0);
    setMetalPreviewActive(false);
    setViewMode(initialViewMode === '3d' && product.modelUrl ? '3d' : 'image');
    setIs3DReady(false);
    setFailed3D(false);
    setShowTryOn(false);
    setLightboxOpen(false);
    setSelectedMetal(defaultMetal);
    setSelectedSize(product.sizeOptions[0] ?? 'Standard');
    setOpenAccordion('specs');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product, initialViewMode]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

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
  }, [viewMode, product.modelUrl, retryToken]);

  const handleSelectMetal = (metal: string) => {
    setSelectedMetal(metal);
    // Live-update 3D shader if active
    viewerCleanupRef.current?.setMetalFinish?.(metal);
    // In photo mode, switch cleanly to the matched metal finish photograph
    if (product.metalImages?.[metal]) {
      setMetalPreviewActive(true);
      setActiveMediaIndex(0);
    } else {
      setMetalPreviewActive(false);
    }
  };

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

  const galleryMedia = product.gallery[activeMediaIndex] ?? product.gallery[0];
  const variantPhotoSrc = metalPreviewActive ? product.metalImages?.[selectedMetal] : undefined;
  const displayedPhoto = variantPhotoSrc
    ? {
        src: variantPhotoSrc,
        label: selectedMetal,
        alt: `${product.title} finished in ${selectedMetal}`,
      }
    : galleryMedia;

  const isCharcoalStage = viewMode === '3d';
  const isSaved = wishlistIds.includes(product.id);
  const isInBag = bagIds.includes(product.id);
  const displayPrice = product.price ?? 'Enquire for price';
  const tryOnCopy = product.tryOnConfig ? TRYON_MODE_SUBTITLES[product.tryOnConfig.mode] : null;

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
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-14 pt-5 pb-16 sm:pt-7 sm:pb-24">
        {/* Quiet Hairline Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4D6C0]">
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
              className="hover:text-[#0E1B38] transition-colors"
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
            className="inline-flex items-center gap-1.5 text-[12px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Collection</span>
          </button>
        </div>

        {/* Calm Atelier Two-Zone Split: Sticky Visual Showcase (Left) + Serene Buying Folio (Right) */}
        <div className="mt-8 lg:mt-11 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT ZONE (7 cols): Full-Bleed Architectural Gallery + Dedicated Interactive Dock */}
          <section
            aria-label={`${product.title} visual gallery`}
            className="w-full lg:col-span-7 lg:sticky lg:top-24"
          >
            <div
              className={`relative w-full aspect-[4/3] rounded-[2px] border border-[#DDD0BC] shadow-[0_22px_54px_rgba(14,27,56,0.07)] overflow-hidden transition-colors duration-300 ${
                isCharcoalStage
                  ? 'bg-[#171C24]'
                  : 'bg-[radial-gradient(circle_at_50%_45%,#FBF6EC_0%,#ECE0CC_72%,#E1D0B6_100%)]'
              }`}
            >
              {/* Minimal Top Stage Mode Control */}
              <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 flex flex-wrap items-center gap-2">
                {product.modelUrl ? (
                  <div
                    role="group"
                    aria-label="Product display mode"
                    className={`inline-flex items-center rounded-[2px] border p-0.5 backdrop-blur-md ${
                      isCharcoalStage
                        ? 'border-white/25 bg-[#101620]/78'
                        : 'border-[#0E1B38]/15 bg-[#FAF4EC]/92'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={viewMode === 'image'}
                      onClick={() => setViewMode('image')}
                      className={`px-3.5 py-1.5 rounded-[2px] text-[11.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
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
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] text-[11.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] border border-[#D4C3AA] bg-[#FAF4EC]/92 text-[11.5px] font-sans-clean font-medium text-[#7D5B2B]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{displayedPhoto?.label ?? 'Salon View'}</span>
                  </span>
                )}

                {failed3D && viewMode === 'image' && product.modelUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setFailed3D(false);
                      setViewMode('3d');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#C8A265] bg-[#101620]/80 text-[#FAF6EE] text-[12px] font-sans-clean font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry 3D</span>
                  </button>
                )}
              </div>

              {/* Quiet Finish / Zoom Pill on Photo Stage */}
              {viewMode === 'image' && displayedPhoto && (
                <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Zoom ${displayedPhoto.label} photograph`}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0E1B38]/12 bg-[#FAF4EC]/90 hover:bg-[#FAF4EC] px-2.5 py-1.5 text-[11.5px] font-sans-clean font-medium text-[#0E1B38] backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                    <span className="hidden sm:inline">{displayedPhoto.label}</span>
                  </button>
                </div>
              )}

              {/* Bottom 3D Interactive Status & Reset Button */}
              {viewMode === '3d' && (
                <div className="absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                  <span
                    role="status"
                    aria-live="polite"
                    className="px-3 py-1 rounded-[2px] bg-[#101620]/80 border border-white/15 text-[11.5px] font-sans-clean text-[#ECE5DA] backdrop-blur-md"
                  >
                    {is3DReady
                      ? `Drag to rotate · ${selectedMetal}`
                      : 'Loading 3D studio piece…'}
                  </span>
                  {is3DReady && (
                    <button
                      type="button"
                      onClick={reset3DView}
                      aria-label="Reset view"
                      className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] bg-[#FAF6EE]/95 hover:bg-white text-[#0E1B38] text-[11.5px] font-sans-clean font-medium transition-colors cursor-pointer shadow-sm"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset view</span>
                    </button>
                  )}
                </div>
              )}

              {/* 3D WebGL Canvas Stage */}
              {viewMode === '3d' && product.modelUrl && (
                <div
                  ref={stage3DRef}
                  aria-label={`Interactive 3D view of ${product.title}`}
                  className={`absolute inset-0 w-full h-full touch-none transition-opacity duration-300 ${
                    is3DReady ? 'opacity-100 pointer-events-auto z-10' : 'opacity-0 pointer-events-none z-0'
                  }`}
                />
              )}

              {/* Full-Bleed Studio Image */}
              {!(viewMode === '3d' && is3DReady) && displayedPhoto && (
                <img
                  src={displayedPhoto.src}
                  alt={displayedPhoto.alt}
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-full object-cover object-center select-none cursor-zoom-in transition-all duration-500"
                />
              )}
            </div>

            {/* Uniform 4:3 Angle Thumbnail Strip */}
            {product.gallery.length > 1 && (
              <div
                role="group"
                aria-label="Product angle thumbnails"
                className="mt-3.5 grid grid-cols-4 gap-2.5 sm:gap-3.5"
              >
                {product.gallery.map((media, idx) => {
                  const isSelected = !metalPreviewActive && activeMediaIndex === idx && viewMode === 'image';
                  return (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => {
                        setMetalPreviewActive(false);
                        setActiveMediaIndex(idx);
                        setViewMode('image');
                      }}
                      aria-pressed={isSelected}
                      className="group flex flex-col items-start gap-1.5 cursor-pointer text-left"
                    >
                      <div
                        className={`w-full aspect-[4/3] rounded-[2px] overflow-hidden bg-[#EFE3CF] transition-all ${
                          isSelected
                            ? 'ring-2 ring-[#0E1B38] ring-offset-2 ring-offset-[#FAF5EB] opacity-100'
                            : 'border border-[#D8CBB8] opacity-75 group-hover:opacity-100 group-hover:border-[#8A6836]'
                        }`}
                      >
                        <img
                          src={media.src}
                          alt={media.label}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <span
                        className={`text-[11px] font-sans-clean tracking-wide truncate max-w-full ${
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

            {/* Dedicated Interactive Stage Dock (Cleanly separated under gallery — declutters right typography column!) */}
            {(product.modelUrl || tryOnCopy) && (
              <div className="mt-5 pt-4 border-t border-[#E4D6C0] grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.modelUrl && (
                  <button
                    type="button"
                    onClick={enter3DMode}
                    data-product-view-3d="true"
                    className={`flex items-center gap-3 text-left rounded-[2px] border px-4 py-3 transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'border-[#0E1B38] bg-[#0E1B38] text-[#FAF6EE]'
                        : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38]'
                    }`}
                  >
                    <Box
                      className={`w-4 h-4 shrink-0 ${
                        viewMode === '3d' ? 'text-[#E6C792]' : 'text-[#8A6836]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="flex flex-col min-w-0">
                      <span className="text-[12.5px] font-sans-clean font-semibold">
                        {viewMode === '3d' ? 'Reset 3D View' : 'View in 3D'}
                      </span>
                      <span
                        className={`text-[11px] font-sans-clean truncate ${
                          viewMode === '3d' ? 'text-[#DCE3F2]' : 'text-[#6E5E4F]'
                        }`}
                      >
                        Interactive 360° piece rotation
                      </span>
                    </span>
                  </button>
                )}

                {tryOnCopy && (
                  <button
                    type="button"
                    onClick={() => setShowTryOn(true)}
                    data-product-tryon-btn="true"
                    className="flex items-center gap-3 text-left rounded-[2px] border border-[#B8914B] bg-[#F5EAD5] hover:bg-[#EDE0C4] px-4 py-3 transition-colors cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-[#8A6836] shrink-0" aria-hidden="true" />
                    <span className="flex flex-col min-w-0">
                      <span className="text-[12.5px] font-sans-clean font-semibold text-[#0E1B38]">
                        {tryOnCopy.title}
                      </span>
                      <span className="text-[11px] font-sans-clean text-[#5E4E3B] truncate">
                        {tryOnCopy.subtitle}
                      </span>
                    </span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* RIGHT ZONE (5 cols): Serene Haute-Joaillerie Folio with Generous Negative Space */}
          <aside
            aria-label={`${product.title} details and specifications`}
            className="w-full lg:col-span-5 lg:pl-2 space-y-7"
          >
            {/* Title, Price & Hallmark Identity */}
            <div>
              <div className="w-8 h-[1.5px] bg-[#C8A265] mb-3.5" aria-hidden="true" />
              <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.24em] text-[#8A6836] font-medium">
                {product.categoryDisplay}
              </p>
              <h1 className="mt-2 font-serif font-normal text-[36px] sm:text-[44px] xl:text-[50px] leading-[1.03] tracking-[-0.018em] text-[#0E1B38]">
                {product.title}
              </h1>

              <div className="mt-4 pt-3.5 border-t border-[#E4D6C0] flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-serif text-[21px] text-[#0E1B38]">{displayPrice}</p>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-sans-clean tracking-wide text-[#6B563B]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
                  <span>{product.certification}</span>
                </span>
              </div>

              <p className="mt-4 font-sans-clean text-[14.5px] leading-[1.72] text-[#2B3548]">
                {product.longDescription}
              </p>
            </div>

            {/* Interactive Live Metal Finish Swatches */}
            <div className="pt-2">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-sans-clean uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  Metal Finish
                </span>
                <span className="text-[12.5px] font-sans-clean font-medium text-[#0E1B38]">
                  {selectedMetal}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {product.metalOptions.map((metal) => {
                  const active = selectedMetal === metal;
                  return (
                    <button
                      key={metal}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectMetal(metal)}
                      className={`group inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[12px] font-sans-clean font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38] shadow-xs'
                          : 'bg-[#FFFDF8] text-[#0E1B38] border-[#DFD2C0] hover:border-[#8A6836]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ background: getMetalSwatchStyle(metal) }}
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                      />
                      <span>{metal}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimal Hairline Size Selector */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-sans-clean uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                  {product.sizeLabel}
                </span>
                <span className="text-[12px] font-sans-clean text-[#5E5247]">
                  Complimentary salon sizing
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#E4D6C0] pb-2">
                {product.sizeOptions.map((sizeOpt) => {
                  const active = selectedSize === sizeOpt;
                  return (
                    <button
                      key={sizeOpt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(sizeOpt)}
                      className={`relative pb-1.5 text-[12.5px] font-sans-clean transition-colors cursor-pointer ${
                        active
                          ? 'text-[#0E1B38] font-semibold'
                          : 'text-[#6E5E4F] hover:text-[#0E1B38]'
                      }`}
                    >
                      <span>{sizeOpt}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0E1B38]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Single Concierge Action Row */}
            <div className="pt-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  data-product-primary-enquiry="true"
                  className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-6 text-[13px] font-sans-clean font-medium tracking-wide transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => onAddToBag?.(product.id)}
                  aria-label={isInBag ? 'Item added to bag' : 'Add to bag'}
                  className={`h-12 px-3.5 rounded-[2px] border inline-flex items-center justify-center gap-1.5 text-[12.5px] font-sans-clean font-medium transition-colors cursor-pointer ${
                    isInBag
                      ? 'border-[#0E1B38] bg-[#0E1B38]/10 text-[#0E1B38]'
                      : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38]'
                  }`}
                >
                  {isInBag ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="w-4 h-4 text-[#8A6836]" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{isInBag ? 'In Bag' : 'Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(product.id)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`h-12 w-12 rounded-[2px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#8B2635] bg-[#8B2635]/8 text-[#8B2635]'
                      : 'border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] text-[#0E1B38]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isSaved ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] font-sans-clean text-[#6E5E4F]">
                <button
                  type="button"
                  onClick={handleConciergeClick}
                  className="hover:text-[#0E1B38] underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Request Callback via Concierge
                </button>
                <a
                  href="tel:04428141177"
                  className="inline-flex items-center gap-1.5 text-[#7D5B2B] hover:text-[#0E1B38] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>044 - 2814 1177</span>
                </a>
              </div>
            </div>

            {/* Calm Collapsible Maison Dossiers */}
            <div className="border-t border-[#E4D6C0] divide-y divide-[#E4D6C0]">
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'specs'}
                  onClick={() => setOpenAccordion(openAccordion === 'specs' ? null : 'specs')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-sans-clean text-[12.5px] font-medium tracking-wide uppercase text-[#0E1B38] cursor-pointer"
                >
                  <span>Specifications</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8A6836] transition-transform ${
                      openAccordion === 'specs' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'specs' && (
                  <dl className="pb-4 space-y-2 text-[13px] font-sans-clean">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">Selected Metal</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{selectedMetal}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">Diamond Shape</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{product.stoneShapeDisplay}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#7A6B5C]">Selected Size</dt>
                      <dd className="font-medium text-[#0E1B38] text-right">{selectedSize}</dd>
                    </div>
                    {product.weight && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#7A6B5C]">Weight</dt>
                        <dd className="font-medium text-[#0E1B38] text-right">{product.weight}</dd>
                      </div>
                    )}
                    {product.specRows.map((row) => (
                      <div key={row.label} className="flex justify-between gap-4">
                        <dt className="text-[#7A6B5C]">{row.label}</dt>
                        <dd className="font-medium text-[#0E1B38] text-right">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'craft'}
                  onClick={() => setOpenAccordion(openAccordion === 'craft' ? null : 'craft')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-sans-clean text-[12.5px] font-medium tracking-wide uppercase text-[#0E1B38] cursor-pointer"
                >
                  <span>Craft & Setting</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8A6836] transition-transform ${
                      openAccordion === 'craft' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'craft' && (
                  <p className="pb-4 text-[13.5px] font-sans-clean leading-relaxed text-[#28334A]">
                    {product.craftHighlight}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'promise'}
                  onClick={() => setOpenAccordion(openAccordion === 'promise' ? null : 'promise')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-sans-clean text-[12.5px] font-medium tracking-wide uppercase text-[#0E1B38] cursor-pointer"
                >
                  <span>Lalithaa Salon Promise</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8A6836] transition-transform ${
                      openAccordion === 'promise' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'promise' && (
                  <p className="pb-4 text-[13.5px] font-sans-clean leading-relaxed text-[#28334A]">
                    Every natural VVS–EF diamond piece at our Panagal Park salon carries an IGI stone dossier, transparent zero-hidden-wastage billing, and complimentary annual cleaning & prong care.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Complementary Pieces Grid */}
        <section aria-labelledby="related-creations-heading" className="mt-16 pt-12 border-t border-[#E2D4BF]">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
            <div>
              <p className="font-sans-clean text-[10.5px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                Pair With
              </p>
              <h2
                id="related-creations-heading"
                className="mt-1 font-serif text-[28px] sm:text-[34px] text-[#0E1B38]"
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
            {relatedItems.map((rel) => (
              <article
                key={rel.id}
                data-related-card={rel.id}
                className="group rounded-[2px] border border-[#E2D4BF] hover:border-[#C29C63] bg-[#FFFDF8] overflow-hidden flex flex-col transition-colors"
              >
                <a
                  href={`/products/${rel.slug}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectProduct?.(rel);
                  }}
                  aria-label={`View ${rel.title} details`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE3CF] block"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    loading="eager"
                    decoding="sync"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </a>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10.5px] font-sans-clean uppercase tracking-[0.16em] text-[#8A6836]">
                      {rel.stoneShapeDisplay}
                    </p>
                    <h3 className="mt-1 font-serif text-[22px] leading-snug text-[#0E1B38]">
                      <a
                        href={`/products/${rel.slug}`}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          onSelectProduct?.(rel);
                        }}
                        className="hover:text-[#7D5B2B] transition-colors text-left"
                      >
                        {rel.title}
                      </a>
                    </h3>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#EDE2D0] flex items-center justify-between text-[12px] font-sans-clean">
                    <span className="text-[#6E5E4F]">{rel.price ?? 'Enquire for price'}</span>
                    <a
                      href={`/products/${rel.slug}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onSelectProduct?.(rel);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#0E1B38] hover:text-[#7D5B2B]"
                    >
                      <span>View Piece</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Macro Lightbox Dialog for Full-Screen Photo Inspection */}
      {lightboxOpen && displayedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} ${displayedPhoto.label} enlarged preview`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[85] bg-[#060E20]/88 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[1040px] w-full rounded-[4px] overflow-hidden border border-[#C8A265]/40 bg-[#FAF5EB] shadow-2xl"
          >
            <div className="px-4 py-3 bg-[#0C1838] text-[#FAF6EE] flex items-center justify-between">
              <span className="font-sans-clean text-[12.5px] font-medium">
                {product.title} · {displayedPhoto.label}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged photograph"
                className="p-1.5 rounded-[2px] hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={displayedPhoto.src}
              alt={displayedPhoto.alt}
              className="w-full max-h-[78vh] object-contain bg-[#F3E9D6]"
            />
          </div>
        </div>
      )}

      {/* Multi-Mode Camera Try-On Modal with Live Metal Finish Synchronization */}
      {showTryOn && product.tryOnConfig && (
        <RingTryOnModal
          product={product}
          selectedMetal={selectedMetal}
          onSelectMetal={handleSelectMetal}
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
