import type { MouseEvent } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import type { DiamondCatalogItem } from '../data/diamondCatalog';

export interface ProductCardProps {
  item: DiamondCatalogItem;
  isSaved?: boolean;
  onToggleWishlist?: (id: string) => void;
  onSelect: (item: DiamondCatalogItem) => void;
  headingLevel?: 'h2' | 'h3';
  ctaLabel?: string;
}

/**
 * Shared common Product Card across Lalithaa Collection and PDP recommendations.
 * Designed around Lalithaa's 1:1 dark-silk studio imagery so every jewel renders
 * 100% uncropped (object-contain) edge-to-edge above a warm champagne-ivory folio.
 */
export function ProductCard({
  item,
  isSaved = false,
  onToggleWishlist,
  onSelect,
  headingLevel = 'h2',
  ctaLabel = 'View Details',
}: ProductCardProps) {
  const HeadingTag = headingLevel;
  const displayPrice = item.price ?? 'Enquire for price';

  const handleNavigate = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onSelect(item);
  };

  return (
    <article
      data-catalog-card={item.id}
      className="group rounded-[6px] border border-[#E2D4BF] hover:border-[#B8925A] bg-[#FFFDF8] overflow-hidden shadow-[0_8px_24px_rgba(14,27,56,0.05)] hover:shadow-[0_14px_34px_rgba(14,27,56,0.09)] transition-all duration-300 flex flex-col"
    >
      {/* Full-Bleed 1:1 Studio Canvas — Zero cropping, zero inner white-box squeeze */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#0D0E12] border-b border-[#C8A265]/45">
        <a
          href={`/products/${item.slug}`}
          onClick={handleNavigate}
          aria-label={`View ${item.title} details`}
          className="w-full h-full block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF5EC]"
        >
          <img
            src={item.image}
            alt={item.title}
            loading="eager"
            decoding="sync"
            className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </a>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(item.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`
            }
            className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-8 h-8 rounded-full bg-[#0B1221]/72 hover:bg-[#0E1B38] backdrop-blur-xs border border-[#E6C792]/45 flex items-center justify-center shadow-xs cursor-pointer transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                isSaved ? 'fill-[#E05365] text-[#E05365]' : 'text-[#FAF5EC]'
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* Harmonized Champagne-Ivory Details Block */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between bg-gradient-to-b from-[#FFFDF8] to-[#FAF4E8]">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="font-sans-clean text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#8A6836] font-medium truncate">
              {item.productCode} · {item.defaultMetal}
            </p>
            {item.diamondWeight && (
              <span className="hidden sm:inline-flex shrink-0 px-2 py-0.5 rounded-[2px] border border-[#E6D6BC] bg-[#F6EFE0] text-[10px] font-sans-clean font-medium text-[#6B5027]">
                {item.diamondWeight}
              </span>
            )}
          </div>

          <HeadingTag className="mt-1.5 font-serif font-normal text-[17.5px] sm:text-[21px] leading-[1.2] text-[#0E1B38]">
            <a
              href={`/products/${item.slug}`}
              onClick={handleNavigate}
              className="hover:text-[#7D5B2B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-xs"
            >
              {item.title}
            </a>
          </HeadingTag>

          <p className="mt-1.5 hidden sm:block font-sans-clean text-[12.5px] text-[#463E35] leading-[1.55] line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#E6D7C0] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
          <span className="font-sans-clean text-[11.5px] sm:text-[12.5px] font-medium text-[#5E5247]">
            {displayPrice}
          </span>

          <a
            href={`/products/${item.slug}`}
            onClick={handleNavigate}
            className="inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </article>
  );
}
