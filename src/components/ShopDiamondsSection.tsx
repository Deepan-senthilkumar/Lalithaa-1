import type { MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { DiamondCategoryTab } from '../data/diamondCatalog';
import type { HeroProductKey } from './JewelleryProductPage';

interface ShopDiamondsSectionProps {
  wishlistIds?: string[];
  onToggleWishlist?: (id: string) => void;
  onQuickView?: (id: string) => void;
  onOpenProduct3D?: (key: HeroProductKey) => void;
  onSelectCategory?: (category: DiamondCategoryTab) => void;
  onViewAll: () => void;
  externalCategory?: DiamondCategoryTab | null;
}

interface CategoryTile {
  category: Exclude<DiamondCategoryTab, 'all'>;
  label: string;
  href: string;
  image: string;
  alt: string;
  isCutout?: boolean;
}

const CATEGORY_TILES: CategoryTile[] = [
  {
    category: 'rings',
    label: 'Rings',
    href: '/collection?category=rings',
    image: '/images/categories/solitaire-ring-studio.png',
    alt: 'Round brilliant diamond solitaire ring with pavé shoulders on travertine pedestal',
  },
  {
    category: 'earrings',
    label: 'Earrings',
    href: '/collection?category=earrings',
    image: '/images/categories/floral-earrings-studio.png',
    alt: 'Articulated floral cluster and pear diamond drop earrings on warm silk',
  },
  {
    category: 'necklaces',
    label: 'Necklaces',
    href: '/collection?category=necklaces',
    image: '/images/categories/heritage-necklace-studio.png',
    alt: 'Graduated floral diamond necklace with pear solitaire drop on champagne silk',
  },
  {
    category: 'bracelets',
    label: 'Bracelets',
    href: '/collection?category=bracelets',
    image: '/images/occasions/tennis-bracelet.png',
    alt: 'Classic four-prong articulated diamond tennis bracelet',
    isCutout: true,
  },
];

export function ShopDiamondsSection({
  onSelectCategory,
  onViewAll,
}: ShopDiamondsSectionProps) {
  const handleCardClick = (
    e: MouseEvent<HTMLAnchorElement>,
    category: Exclude<DiamondCategoryTab, 'all'>
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (onSelectCategory) {
      onSelectCategory(category);
    } else {
      onViewAll();
    }
  };

  return (
    <section
      id="shop-diamonds"
      aria-labelledby="shop-diamonds-heading"
      className="relative z-10 w-full overflow-hidden bg-[#FAF5EC] text-[#0E1B38] pt-8 sm:pt-10 lg:pt-14 pb-5 sm:pb-6 lg:pb-8"
    >
      {/* Lighter Ivory Surface + Faint Fabric Weave Texture */}
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, #FAF5EC 0%, #FAF5EC 64%, #F6EFE4 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-[0]"
      />
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(196,170,136,0.032) 0px, rgba(196,170,136,0.032) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(45deg, rgba(196,170,136,0.022) 0px, rgba(196,170,136,0.022) 1px, transparent 1px, transparent 7px)',
        }}
        className="pointer-events-none absolute inset-0 z-[0]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 sm:pb-6 border-b border-[#D8CBB8]">
          <div>
            <div className="w-10 h-[1.5px] bg-[#B8925A] mb-2.5" aria-hidden="true" />
            <h2
              id="shop-diamonds-heading"
              className="font-serif font-normal text-[30px] sm:text-[36px] lg:text-[42px] leading-[1.06] tracking-[-0.015em] text-[#0E1B38]"
            >
              Shop by Category
            </h2>
            <p className="mt-2 font-sans-clean text-[14px] sm:text-[15px] leading-[1.5] text-[#28334A]/85">
              Explore diamond jewellery by piece.
            </p>
          </div>

          <a
            href="/collection"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onViewAll();
            }}
            className="inline-flex items-center gap-2 self-start sm:self-end font-sans-clean text-[13.5px] font-medium text-[#0E1B38] hover:text-[#7D5B2B] border-b border-[#0E1B38]/35 hover:border-[#7D5B2B] pb-0.5 shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-xs"
          >
            <span>Explore Full Collection</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Equal-Sized Category Cards: 4 Columns Desktop, 2 Columns Narrow Screens */}
        <div className="mt-6 sm:mt-7 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
          {CATEGORY_TILES.map((card) => (
            <a
              key={card.category}
              href={card.href}
              onClick={(e) => handleCardClick(e, card.category)}
              data-category-card={card.category}
              className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1B38] rounded-[12px]"
            >
              <div
                className={`relative w-full aspect-[4/3] rounded-[12px] overflow-hidden border border-[#E2D5C2] group-hover:border-[#B8925A] shadow-[0_10px_24px_rgba(14,27,56,0.05)] transition-colors ${
                  card.isCutout
                    ? 'bg-[radial-gradient(circle_at_50%_46%,#FAF3E8_0%,#F1E4D2_62%,#E8D8C2_100%)] flex items-center justify-center p-4 sm:p-5'
                    : 'bg-[#EFE3D1]'
                }`}
              >
                {card.isCutout ? (
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="eager"
                    decoding="sync"
                    className="w-[92%] h-auto max-h-full object-contain -rotate-6 drop-shadow-[0_14px_16px_rgba(62,40,14,0.24)] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="eager"
                    decoding="sync"
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="mt-2.5 sm:mt-3 flex items-center justify-between px-0.5">
                <h3 className="font-serif font-normal text-[21px] sm:text-[23px] leading-tight text-[#0E1B38] group-hover:text-[#7D5B2B] transition-colors">
                  {card.label}
                </h3>
                <ArrowRight
                  className="w-4 h-4 text-[#8A6836] transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
