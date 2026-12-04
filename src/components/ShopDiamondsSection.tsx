import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Heart,
} from 'lucide-react';
import {
  DIAMOND_CATALOG_BY_ID,
  type DiamondCategoryTab,
} from '../data/diamondCatalog';
import type { HeroProductKey } from './JewelleryProductPage';
import editorialCloseupImg from '../assets/shop-diamonds-editorial-closeup.png';

interface ShopDiamondsSectionProps {
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickView: (id: string) => void;
  onOpenProduct3D?: (key: HeroProductKey) => void;
  onViewAll: () => void;
  externalCategory?: DiamondCategoryTab | null;
}

interface CategoryShowcaseCard {
  catalogId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  imageFocusClass?: string;
  isCutout?: boolean;
  productRouteKey?: HeroProductKey;
}

export function ShopDiamondsSection({
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onOpenProduct3D,
  onViewAll,
}: ShopDiamondsSectionProps) {
  const ringItem = DIAMOND_CATALOG_BY_ID['solitaire-ring'];
  const necklaceItem = DIAMOND_CATALOG_BY_ID['heritage-diamond-necklace'];
  const earringsItem = DIAMOND_CATALOG_BY_ID['floral-diamond-earrings'];
  const braceletItem = DIAMOND_CATALOG_BY_ID['diamond-tennis-bracelet'];
  const pendantItem = DIAMOND_CATALOG_BY_ID['five-petal-diamond-pendant'];
  const haloItem = DIAMOND_CATALOG_BY_ID['halo-engagement-rings'];

  const categoryPairs: CategoryShowcaseCard[][] = [
    [
      {
        catalogId: ringItem.id,
        eyebrow: 'Signature Solitaires',
        title: 'Diamond Rings',
        subtitle: ringItem.description,
        image: ringItem.image,
        alt: ringItem.title,
      },
      {
        catalogId: necklaceItem.id,
        eyebrow: 'Timeless Elegance',
        title: 'Heritage Necklaces',
        subtitle: necklaceItem.description,
        image: necklaceItem.image,
        alt: necklaceItem.title,
        productRouteKey: necklaceItem.productRouteKey,
      },
    ],
    [
      {
        catalogId: earringsItem.id,
        eyebrow: 'Bridal Floral Suite',
        title: 'Diamond Earrings',
        subtitle: earringsItem.description,
        image: editorialCloseupImg,
        alt: 'Close-up editorial study of floral diamond drop earrings and choker',
        imageFocusClass: 'object-[50%_10%]',
        productRouteKey: earringsItem.productRouteKey,
      },
      {
        catalogId: braceletItem.id,
        eyebrow: 'Articulated Sparkle',
        title: 'Tennis Bracelets',
        subtitle: braceletItem.description,
        image: braceletItem.image,
        alt: braceletItem.title,
        isCutout: true,
      },
    ],
    [
      {
        catalogId: pendantItem.id,
        eyebrow: 'Atelier Botanical Craft',
        title: 'Floral Pendants',
        subtitle: 'Sculpted 18K yellow gold petals finished with a pear diamond drop.',
        image: pendantItem.image,
        alt: pendantItem.title,
        isCutout: true,
      },
      {
        catalogId: haloItem.id,
        eyebrow: 'Engagement Suite',
        title: 'Halo Solitaires',
        subtitle: haloItem.description,
        image: haloItem.image,
        alt: haloItem.title,
        imageFocusClass: 'object-[14%_50%]',
      },
    ],
  ];

  const trackRef = useRef<HTMLDivElement>(null);
  const wheelLockUntilRef = useRef<number>(0);
  const [activePairIndex, setActivePairIndex] = useState(0);
  const activePairRef = useRef(0);

  const totalPairs = categoryPairs.length;

  useEffect(() => {
    activePairRef.current = activePairIndex;
  }, [activePairIndex]);

  const scrollToPair = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(totalPairs - 1, index));
      activePairRef.current = clamped;
      setActivePairIndex(clamped);
      const track = trackRef.current;
      if (!track) return;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: reduced ? 'auto' : 'smooth',
      });
    },
    [totalPairs]
  );

  // Sync active pair indicator when user swipes horizontally and step pairs smoothly on wheel scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleScroll = () => {
      const width = track.clientWidth || 1;
      const nextIndex = Math.round(track.scrollLeft / width);
      if (nextIndex !== activePairRef.current && nextIndex >= 0 && nextIndex < totalPairs) {
        activePairRef.current = nextIndex;
        setActivePairIndex(nextIndex);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const dominantDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(dominantDelta) < 8) return;

      const current = activePairRef.current;
      const goingNext = dominantDelta > 0;
      const atBoundary =
        (goingNext && current >= totalPairs - 1) ||
        (!goingNext && current <= 0);

      if (atBoundary) return;

      e.preventDefault();
      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;
      wheelLockUntilRef.current = now + 440;

      scrollToPair(goingNext ? current + 1 : current - 1);
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    track.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      track.removeEventListener('scroll', handleScroll);
      track.removeEventListener('wheel', handleWheel);
    };
  }, [scrollToPair, totalPairs]);

  const handleTrackKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToPair(activePairIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToPair(activePairIndex - 1);
    }
  };

  return (
    <section
      id="shop-diamonds"
      aria-labelledby="shop-diamonds-heading"
      className="relative z-10 w-full bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#F4EBD9] text-[#0E1B38] overflow-x-clip pt-12 sm:pt-16 md:pt-20 lg:pt-24 pb-14 sm:pb-16 lg:pb-20"
    >
      <div id="collection" className="sr-only" aria-hidden="true" />

      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-[4.5%]">
        {/* Section Header matched to Lalithaa warm ivory & navy styling */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#D8CBB8]">
          <div>
            <div className="w-10 h-[1.5px] bg-[#B8925A] mb-3" aria-hidden="true" />
            <h2
              id="shop-diamonds-heading"
              className="font-serif font-normal text-[36px] sm:text-[42px] lg:text-[48px] leading-none tracking-[-0.015em] text-[#0E1B38]"
            >
              Shop by Category
            </h2>
            <p className="mt-2.5 font-sans-clean text-[14px] sm:text-[15px] leading-relaxed text-[#28334A]/85 max-w-[54ch]">
              Explore certified natural diamond rings, floral necklaces, articulated drop earrings, and hand-set bracelets crafted in light.
            </p>
          </div>

          <a
            href="/collection"
            onClick={(e) => {
              e.preventDefault();
              onViewAll();
            }}
            className="inline-flex items-center gap-2 self-start md:self-end font-sans-clean text-[13.5px] font-medium text-[#0E1B38] hover:text-[#7D5B2B] border-b border-[#0E1B38]/35 hover:border-[#7D5B2B] pb-1 shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38]"
          >
            <span>View all diamonds</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Horizontal 2-Category Pair Snap Carousel: Card Styling ONLY on Images, Plain Editorial Text */}
        <div
          ref={trackRef}
          onKeyDown={handleTrackKeyDown}
          tabIndex={0}
          aria-label="Shop by category showcase pairs"
          className="mt-8 sm:mt-10 flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-sm"
        >
          {categoryPairs.map((pair) => (
            <div
              key={pair.map((c) => c.catalogId).join('-')}
              className="w-full shrink-0 snap-start grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12"
            >
              {pair.map((card) => {
                const isSaved = wishlistIds.includes(card.catalogId);

                return (
                  <article
                    key={card.catalogId}
                    className="group grid grid-cols-1 sm:grid-cols-[0.9fr_1.1fr] items-center gap-5 sm:gap-6"
                  >
                    {/* Pure Editorial Text Half — zero card border, fill, or box shadow */}
                    <div className="order-2 sm:order-1 flex flex-col items-start text-left sm:pr-2">
                      <p className="font-sans-clean text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#8A6836] font-medium">
                        {card.eyebrow}
                      </p>

                      <h3 className="mt-1.5 font-serif font-normal text-[28px] sm:text-[26px] xl:text-[31px] leading-[1.1] tracking-[-0.012em] text-[#0E1B38]">
                        <button
                          type="button"
                          onClick={() => onQuickView(card.catalogId)}
                          className="text-left hover:text-[#7D5B2B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs"
                        >
                          {card.title}
                        </button>
                      </h3>

                      <p className="mt-2 font-sans-clean text-[13px] leading-[1.55] text-[#28334A]/80 max-w-[28ch]">
                        {card.subtitle}
                      </p>

                      <div className="w-8 h-[1px] bg-[#C8A265]/80 my-3.5" aria-hidden="true" />

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onQuickView(card.catalogId)}
                          className="inline-flex items-center gap-1.5 text-[12px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                        >
                          <span>Explore</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>

                        {card.productRouteKey && onOpenProduct3D && (
                          <>
                            <span className="h-3 w-[1px] bg-[#D8CBB8]" aria-hidden="true" />
                            <button
                              type="button"
                              onClick={() => onOpenProduct3D(card.productRouteKey!)}
                              className="inline-flex items-center gap-1 text-[12px] font-sans-clean font-medium text-[#7D5B2B] hover:text-[#0E1B38] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                            >
                              <Box className="w-3 h-3" aria-hidden="true" />
                              <span>3D</span>
                            </button>
                          </>
                        )}

                        <span className="h-3 w-[1px] bg-[#D8CBB8]" aria-hidden="true" />

                        <button
                          type="button"
                          onClick={() => onToggleWishlist(card.catalogId)}
                          aria-pressed={isSaved}
                          aria-label={isSaved ? `Remove ${card.title} from Wishlist` : `Save ${card.title} to Wishlist`}
                          className="inline-flex items-center text-[#0E1B38]/75 hover:text-[#8B2635] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isSaved ? 'fill-[#8B2635] text-[#8B2635]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    {/* Framed Image Card ONLY */}
                    <button
                      type="button"
                      onClick={() => onQuickView(card.catalogId)}
                      aria-label={`Quick view ${card.title}`}
                      className="order-1 sm:order-2 relative w-full aspect-[4/3] sm:aspect-square lg:aspect-[5/4] rounded-[12px] overflow-hidden border border-[#DFD0BA] group-hover:border-[#C29C63] bg-[radial-gradient(circle_at_50%_52%,#F9F2E6_0%,#EADAC2_55%,#DEC7A6_100%)] shadow-[0_12px_28px_rgba(14,27,56,0.07)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
                    >
                      <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          card.isCutout
                            ? 'object-contain p-5 sm:p-6 drop-shadow-[0_14px_18px_rgba(62,40,14,0.22)]'
                            : `object-cover ${card.imageFocusClass ?? 'object-center'}`
                        }`}
                      />
                    </button>
                  </article>
                );
              })}
            </div>
          ))}
        </div>

        {/* Pair-by-Pair Scroll & Step Controls */}
        <div className="mt-7 sm:mt-8 pt-5 border-t border-[#E2D4BF] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-[15px] text-[#0E1B38]">
              0{activePairIndex + 1}{' '}
              <span className="text-[#8A6836]/75 font-sans-clean text-[12px]">
                / 0{totalPairs}
              </span>
            </span>

            <div className="flex items-center gap-1.5" role="group" aria-label="Select category pair">
              {categoryPairs.map((_, idx) => {
                const isCurrent = idx === activePairIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToPair(idx)}
                    aria-label={`View categories pair ${idx + 1} of ${totalPairs}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`h-[2.5px] rounded-full transition-all duration-300 cursor-pointer ${
                      isCurrent ? 'w-10 bg-[#0E1B38]' : 'w-5 bg-[#D4C4AC] hover:bg-[#B8925A]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline font-sans-clean text-[11.5px] text-[#6A5D4D] mr-1">
              Scroll to browse pairs
            </span>

            <button
              type="button"
              onClick={() => scrollToPair(activePairIndex - 1)}
              disabled={activePairIndex === 0}
              aria-label="Previous two categories"
              className="w-9 h-9 rounded-full border border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center text-[#0E1B38] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToPair(activePairIndex + 1)}
              disabled={activePairIndex >= totalPairs - 1}
              aria-label="Next two categories"
              className="w-9 h-9 rounded-full border border-[#D8CBB8] bg-[#FFFDF8] hover:border-[#0E1B38] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center text-[#0E1B38] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
