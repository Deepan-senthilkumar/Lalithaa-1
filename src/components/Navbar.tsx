import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Search,
  Clock,
  Heart,
  ShoppingBag,
  User,
  MapPin,
  MessageCircle,
  Gem,
  Coins,
  ChevronDown,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';
import type { UtilityDialogType } from './HeaderUtilityModals';
import featuredSandstoneBg from '../../Section-2/5.png';
import featuredDiamondNecklace from '../../Section-2/2.png';

type DropdownCategoryKey = 'diamonds' | 'gold' | 'bridal' | 'collections';
type NavCategoryKey = DropdownCategoryKey | 'occasion' | 'showroom';

interface MegaMenuColumn {
  heading: string;
  links: { label: string; targetId?: string; action?: 'earring3d' | 'stores' | 'enquire' }[];
}

interface MegaMenuConfig {
  key: DropdownCategoryKey;
  label: string;
  columns: [MegaMenuColumn, MegaMenuColumn, MegaMenuColumn];
  featuredTitle: string;
  featuredActionLabel: string;
  featuredTargetId: string;
}

const MEGA_MENUS: Record<DropdownCategoryKey, MegaMenuConfig> = {
  diamonds: {
    key: 'diamonds',
    label: 'Diamonds',
    columns: [
      {
        heading: 'Shop by Type',
        links: [
          { label: 'Rings', targetId: 'shop-diamonds' },
          { label: 'Earrings', action: 'earring3d' },
          { label: 'Necklaces', targetId: 'shop-diamonds' },
          { label: 'Bracelets', targetId: 'shop-diamonds' },
          { label: 'Pendants', targetId: 'craftsmanship' },
        ],
      },
      {
        heading: 'Shop by Occasion',
        links: [
          { label: 'Wedding', targetId: 'shop-by-occasion' },
          { label: 'Groom', targetId: 'shop-by-occasion' },
          { label: 'Engagement', targetId: 'shop-by-occasion' },
          { label: 'Everyday Wear', targetId: 'hero' },
          { label: 'Gifting', targetId: 'shop-by-occasion' },
        ],
      },
      {
        heading: 'Explore',
        links: [
          { label: 'New Arrivals', targetId: 'hero' },
          { label: 'Bestsellers', targetId: 'shop-diamonds' },
          { label: 'Solitaire Collection', targetId: 'shop-diamonds' },
          { label: 'Virtual Try-On', action: 'earring3d' },
          { label: '360° Showroom', action: 'stores' },
        ],
      },
    ],
    featuredTitle: 'Diamonds in Motion',
    featuredActionLabel: 'Explore Collection',
    featuredTargetId: 'hero',
  },
  gold: {
    key: 'gold',
    label: 'Gold',
    columns: [
      {
        heading: 'By Purity & Craft',
        links: [
          { label: '22K BIS 916 Gold', targetId: 'shop-by-occasion' },
          { label: '18K Contemporary Gold', targetId: 'craftsmanship' },
          { label: 'Antique & Temple', targetId: 'shop-by-occasion' },
          { label: '24K Coins & Bars', action: 'enquire' },
        ],
      },
      {
        heading: 'Categories',
        links: [
          { label: 'Harams & Necklaces', targetId: 'shop-by-occasion' },
          { label: 'Bangles & Kadas', targetId: 'shop-by-occasion' },
          { label: 'Chains & Mangalsutras', targetId: 'hero' },
          { label: 'Jhumkas & Studs', action: 'earring3d' },
        ],
      },
      {
        heading: 'Services',
        links: [
          { label: 'Transparent V.A. Promise', action: 'enquire' },
          { label: 'Old Gold Exchange', action: 'stores' },
          { label: 'Book Video Viewing', action: 'enquire' },
        ],
      },
    ],
    featuredTitle: 'Heritage & Contemporary Gold',
    featuredActionLabel: 'Explore Occasions',
    featuredTargetId: 'shop-by-occasion',
  },
  bridal: {
    key: 'bridal',
    label: 'Bridal',
    columns: [
      {
        heading: 'Bridal Suites',
        links: [
          { label: 'Wedding Parures', targetId: 'shop-by-occasion' },
          { label: 'Floral Diamond Collars', targetId: 'hero' },
          { label: 'Pear Drop Earrings', action: 'earring3d' },
          { label: 'Bridal Tennis Bracelets', targetId: 'shop-by-occasion' },
        ],
      },
      {
        heading: 'Ceremonies',
        links: [
          { label: 'Engagement Solitaires', targetId: 'shop-by-occasion' },
          { label: 'Muhurtham & Reception', targetId: 'shop-by-occasion' },
          { label: 'Groom Classics', targetId: 'shop-by-occasion' },
        ],
      },
      {
        heading: 'Private Styling',
        links: [
          { label: 'Panagal Park Salon', action: 'stores' },
          { label: 'Live Video Consultation', action: 'enquire' },
          { label: 'Custom Sizing', action: 'enquire' },
        ],
      },
    ],
    featuredTitle: 'Bridal Moments',
    featuredActionLabel: 'Explore Bridal',
    featuredTargetId: 'shop-by-occasion',
  },
  collections: {
    key: 'collections',
    label: 'Collections',
    columns: [
      {
        heading: 'Signature Curations',
        links: [
          { label: 'Diamonds in Motion', targetId: 'hero' },
          { label: 'Craftsmanship Journey', targetId: 'craftsmanship' },
          { label: 'Shop by Occasion', targetId: 'shop-by-occasion' },
        ],
      },
      {
        heading: 'Featured Designs',
        links: [
          { label: 'Floral Drop Earring 3D', action: 'earring3d' },
          { label: 'Five-Petal Diamond Pendant', targetId: 'craftsmanship' },
          { label: 'Pear Halo Necklace', targetId: 'shop-by-occasion' },
        ],
      },
      {
        heading: 'Atelier',
        links: [
          { label: 'GIA / IGI Certified', action: 'enquire' },
          { label: 'Find a Showroom', action: 'stores' },
        ],
      },
    ],
    featuredTitle: 'Craftsmanship Journey',
    featuredActionLabel: 'Explore Craftsmanship',
    featuredTargetId: 'craftsmanship',
  },
};

const CATEGORY_ITEMS: { key: NavCategoryKey; label: string; hasDropdown: boolean; targetId?: string }[] = [
  { key: 'diamonds', label: 'Diamonds', hasDropdown: true },
  { key: 'gold', label: 'Gold', hasDropdown: true },
  { key: 'bridal', label: 'Bridal', hasDropdown: true },
  { key: 'collections', label: 'Collections', hasDropdown: true },
  { key: 'occasion', label: 'Shop by Occasion', hasDropdown: false, targetId: 'shop-by-occasion' },
  { key: 'showroom', label: 'Virtual Showroom', hasDropdown: false },
];

interface NavbarProps {
  onEnquire?: () => void;
  onOpenUtility: (dialog: UtilityDialogType, query?: string) => void;
  onOpenEarring3D?: () => void;
  onOpenVirtualShowroom?: () => void;
  wishlistCount?: number;
  bagCount?: number;
}

export function Navbar({
  onEnquire,
  onOpenUtility,
  onOpenEarring3D,
  onOpenVirtualShowroom,
  wishlistCount = 0,
  bagCount = 0,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<DropdownCategoryKey | null>(null);
  const [activeCategory, setActiveCategory] = useState<NavCategoryKey>('diamonds');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<DropdownCategoryKey | null>('diamonds');
  const [searchInput, setSearchInput] = useState('');

  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const triggerRefs = useRef<Partial<Record<DropdownCategoryKey, HTMLButtonElement | null>>>({});

  const clearHoverTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearHoverTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  };

  const closeMenuAndReturnFocus = (returnFocus: boolean) => {
    const prevKey = openMenu;
    setOpenMenu(null);
    if (returnFocus && prevKey) {
      triggerRefs.current[prevKey]?.focus();
    }
  };

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openMenu) {
        e.preventDefault();
        closeMenuAndReturnFocus(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      clearHoverTimer();
    };
  }, [openMenu]);

  const navigateToSection = (sectionId: string) => {
    setOpenMenu(null);
    setMobileDrawerOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMenuLinkAction = (link: {
    targetId?: string;
    action?: 'earring3d' | 'stores' | 'enquire';
  }) => {
    setOpenMenu(null);
    setMobileDrawerOpen(false);
    if (link.action === 'earring3d') {
      onOpenEarring3D?.();
    } else if (link.action === 'stores') {
      onOpenUtility('stores');
    } else if (link.action === 'enquire') {
      onEnquire ? onEnquire() : onOpenUtility('enquire');
    } else if (link.targetId) {
      navigateToSection(link.targetId);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOpenMenu(null);
    onOpenUtility('search', searchInput);
  };

  const currentMega = openMenu ? MEGA_MENUS[openMenu] : null;
  const activeUnderlineKey = openMenu ?? activeCategory;

  return (
    <header ref={headerRef} className="relative z-50 w-full select-none bg-[#FAF6EE] text-[#141A3D]">
      {/* Row 1: Full-width Navy Utility Strip */}
      <div className="w-full bg-[#0C1838] text-[#F7EFE1] border-b border-white/10">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-[6%] h-9 flex items-center justify-between text-[11px] sm:text-[12px] font-sans-clean tracking-wide">
          {/* Left: Gold Rate | Diamond Rate */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onOpenUtility('rates')}
              className="inline-flex items-center gap-1.5 text-[#F7EFE1]/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D7A5] rounded-xs transition-colors cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#D8B67A]" strokeWidth={1.6} aria-hidden="true" />
              <span>Gold Rate</span>
            </button>
            <span className="text-white/25" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => onOpenUtility('rates')}
              className="inline-flex items-center gap-1.5 text-[#F7EFE1]/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D7A5] rounded-xs transition-colors cursor-pointer"
            >
              <Gem className="w-3.5 h-3.5 text-[#D8B67A]" strokeWidth={1.6} aria-hidden="true" />
              <span>Diamond Rate</span>
            </button>
          </div>

          {/* Right: Find a Store | WhatsApp Enquiry */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onOpenUtility('stores')}
              className="inline-flex items-center gap-1.5 text-[#F7EFE1]/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D7A5] rounded-xs transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D8B67A]" strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden sm:inline">Find a Store</span>
              <span className="sm:hidden">Stores</span>
            </button>
            <span className="text-white/25" aria-hidden="true">
              |
            </span>
            <a
              href="https://wa.me/914428141177"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#F7EFE1]/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D7A5] rounded-xs transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#D8B67A]" strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp Enquiry</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Row 2: Ivory Main Header */}
      <div className="w-full bg-[#FAF6EE] border-b border-[#EAE0D1]">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-[6%] h-16 lg:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
          {/* Mobile Menu Trigger + Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileDrawerOpen}
              className="lg:hidden p-2 -ml-1.5 text-[#141A3D] hover:bg-[#191B49]/5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('diamonds');
                navigateToSection('hero');
              }}
              className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-xs"
            >
              <img
                src="/lalithaa_logo.svg"
                alt="Lalithaa Jewellery"
                className="h-10 sm:h-11 lg:h-[52px] w-auto object-contain"
              />
            </a>
          </div>

          {/* Centre: Wide Search Field (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex flex-1 max-w-[540px] mx-auto items-center bg-white border border-[#D8CEBE] focus-within:border-[#141A3D] rounded-[8px] px-3.5 h-10 transition-colors shadow-[0_1px_2px_rgba(20,26,61,0.04)]"
            role="search"
          >
            <Search className="w-4 h-4 text-[#141A3D]/65 shrink-0 mr-2.5" strokeWidth={1.7} aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search rings, necklaces and more"
              aria-label="Search rings, necklaces and more"
              className="w-full bg-transparent text-[13.5px] font-sans-clean text-[#141A3D] placeholder:text-[#7F756A] focus:outline-none"
            />
          </form>

          {/* Right: Desktop Recently Viewed, Wishlist, Bag, Profile */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenUtility('recent')}
              className="flex flex-col items-center justify-center gap-1 text-[#141A3D]/85 hover:text-[#141A3D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-xs cursor-pointer transition-colors"
            >
              <Clock className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-sans-clean whitespace-nowrap">Recently Viewed</span>
            </button>

            <span className="h-7 w-[1px] bg-[#DDD2C2]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => onOpenUtility('wishlist')}
              className="relative flex flex-col items-center justify-center gap-1 text-[#141A3D]/85 hover:text-[#141A3D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-xs cursor-pointer transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-sans-clean">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#191B49] text-white text-[10px] flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenUtility('bag')}
              className="relative flex flex-col items-center justify-center gap-1 text-[#141A3D]/85 hover:text-[#141A3D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-xs cursor-pointer transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-sans-clean">Bag</span>
              {bagCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#191B49] text-white text-[10px] flex items-center justify-center">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenUtility('profile')}
              className="flex flex-col items-center justify-center gap-1 text-[#141A3D]/85 hover:text-[#141A3D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-xs cursor-pointer transition-colors"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-sans-clean">Profile</span>
            </button>
          </div>

          {/* Right: Compact Mobile Utility Icons (Search, Bag, Profile) */}
          <div className="flex lg:hidden items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenUtility('search', searchInput)}
              aria-label="Search rings, necklaces and more"
              className="p-2 text-[#141A3D] hover:bg-[#191B49]/5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => onOpenUtility('bag')}
              aria-label="Open shopping bag"
              className="relative p-2 text-[#141A3D] hover:bg-[#191B49]/5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {bagCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-3.5 px-1 rounded-full bg-[#191B49] text-white text-[9px] flex items-center justify-center">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenUtility('profile')}
              aria-label="Open client profile"
              className="p-2 text-[#141A3D] hover:bg-[#191B49]/5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Ivory Category Navigation + Desktop Hover/Click Mega Menu */}
      <div
        className="hidden lg:block relative w-full bg-[#FAF6EE] border-b border-[#E5DAC8]"
        onMouseLeave={scheduleClose}
        onMouseEnter={clearHoverTimer}
      >
        <nav
          aria-label="Primary categories"
          className="max-w-[1920px] mx-auto px-6 sm:px-10 lg:px-[6%] h-11 flex items-center justify-between"
        >
          <div className="w-full flex items-center justify-between divide-x divide-[#E3D9CB]">
            {CATEGORY_ITEMS.map((item) => {
              const isUnderlineActive = activeUnderlineKey === item.key;

              if (item.hasDropdown) {
                const dropdownKey = item.key as DropdownCategoryKey;
                const isExpanded = openMenu === dropdownKey;

                return (
                  <div
                    key={item.key}
                    className="flex-1 flex justify-center px-2"
                    onMouseEnter={() => {
                      clearHoverTimer();
                      setOpenMenu(dropdownKey);
                      setActiveCategory(dropdownKey);
                    }}
                  >
                    <button
                      ref={(el) => {
                        triggerRefs.current[dropdownKey] = el;
                      }}
                      type="button"
                      aria-expanded={isExpanded}
                      aria-haspopup="true"
                      aria-controls="mega-menu-panel"
                      onClick={() => {
                        setActiveCategory(dropdownKey);
                        setOpenMenu((prev) => (prev === dropdownKey ? null : dropdownKey));
                      }}
                      className={`relative h-11 inline-flex items-center gap-1.5 px-2 text-[13.5px] font-sans-clean tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] rounded-xs ${
                        isUnderlineActive
                          ? 'text-[#141A3D] font-semibold'
                          : 'text-[#141A3D]/85 hover:text-[#141A3D] font-normal'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-[#141A3D]' : 'text-[#141A3D]/70'
                        }`}
                        aria-hidden="true"
                      />
                      {isUnderlineActive && (
                        <span
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#141A3D]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={item.key}
                  className="flex-1 flex justify-center px-2"
                  onMouseEnter={() => {
                    clearHoverTimer();
                    setOpenMenu(null);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(item.key);
                      setOpenMenu(null);
                      if (item.targetId) {
                        navigateToSection(item.targetId);
                      } else if (item.key === 'showroom' && onOpenVirtualShowroom) {
                        onOpenVirtualShowroom();
                      } else {
                        onOpenUtility('stores');
                      }
                    }}
                    className={`relative h-11 inline-flex items-center px-2 text-[13.5px] font-sans-clean tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] rounded-xs ${
                      isUnderlineActive
                        ? 'text-[#141A3D] font-semibold'
                        : 'text-[#141A3D]/85 hover:text-[#141A3D] font-normal'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isUnderlineActive && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#141A3D]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </nav>

        {/* Full-Width Pearl-White Mega Menu Overlaying Hero (zero layout shift) */}
        {currentMega && (
          <div
            id="mega-menu-panel"
            role="region"
            aria-label={`${currentMega.label} submenu`}
            onMouseEnter={clearHoverTimer}
            onMouseLeave={scheduleClose}
            className="absolute top-full left-0 right-0 z-50 bg-[#FDFBF7] border-t border-[#E6DDD0] shadow-[0_24px_48px_rgba(7,13,30,0.18)]"
          >
            <div className="max-w-[1920px] mx-auto px-6 sm:px-10 lg:px-[6%] py-7 lg:py-8">
              <div className="grid grid-cols-[1fr_1fr_1fr_1.65fr] divide-x divide-[#E3D9CB]">
                {/* Columns 1–3: Category Navigation Columns */}
                {currentMega.columns.map((col) => (
                  <div key={col.heading} className="px-6 first:pl-0">
                    <h3 className="font-serif text-[16px] font-semibold text-[#141A3D] pb-2 mb-3 border-b border-[#E3D9CB]">
                      {col.heading}
                    </h3>
                    <ul className="space-y-2.5">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <button
                            type="button"
                            onClick={() => handleMenuLinkAction(link)}
                            className="text-left font-serif text-[15px] text-[#141A3D]/90 hover:text-[#7D5B2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191B49] rounded-xs transition-colors cursor-pointer"
                          >
                            {link.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {/* Column 4: Featured Diamond Necklace on Warm Sandstone */}
                <div className="pl-8 flex flex-col items-center justify-center text-center">
                  <button
                    type="button"
                    onClick={() =>
                      handleMenuLinkAction({ targetId: currentMega.featuredTargetId })
                    }
                    className="group w-full max-w-[360px] text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191B49] rounded-lg cursor-pointer"
                  >
                    {/* Warm sandstone stage + existing diamond necklace cutout */}
                    <div className="relative w-full aspect-[16/9] rounded-[2px] overflow-hidden bg-[#ECD5BD] border border-[#E3D9CB]">
                      <img
                        src={featuredSandstoneBg}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover object-[72%_66%] scale-125 block"
                      />
                      <div className="absolute inset-0 flex items-center justify-center p-3">
                        <img
                          src={featuredDiamondNecklace}
                          alt="Floral marquise and pear diamond necklace on warm sandstone"
                          className="w-[88%] h-auto object-contain drop-shadow-[5px_9px_8px_rgba(62,36,14,0.34)] transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    </div>

                    <p className="mt-3 font-serif italic text-[24px] leading-tight text-[#141A3D]">
                      {currentMega.featuredTitle}
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-2 text-[13.5px] font-sans-clean font-medium text-[#141A3D] pb-0.5 border-b border-[#141A3D]/70 group-hover:text-[#7D5B2B] group-hover:border-[#7D5B2B] transition-colors">
                      <span>{currentMega.featuredActionLabel}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu Drawer with Expandable Category Groups */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-[65] lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#071127]/55 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-[86%] max-w-[360px] h-full bg-[#FAF6EE] text-[#141A3D] shadow-2xl flex flex-col overflow-y-auto">
            <div className="px-5 py-4 bg-[#0C1838] text-[#F7EFE1] flex items-center justify-between">
              <span className="font-serif text-lg">Lalithaa Jewellery</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search Inside Drawer */}
            <form
              onSubmit={(e) => {
                setMobileDrawerOpen(false);
                handleSearchSubmit(e);
              }}
              className="p-4 border-b border-[#E5DAC8]"
            >
              <div className="flex items-center bg-white border border-[#D8CEBE] rounded-lg px-3 py-2">
                <Search className="w-4 h-4 text-[#141A3D]/65 mr-2 shrink-0" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search rings, necklaces and more"
                  className="w-full bg-transparent text-[13.5px] focus:outline-none"
                />
              </div>
            </form>

            {/* Expandable Category Groups */}
            <div className="flex-1 divide-y divide-[#E5DAC8] px-4">
              {CATEGORY_ITEMS.map((item) => {
                if (!item.hasDropdown) {
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveCategory(item.key);
                        setMobileDrawerOpen(false);
                        if (item.targetId) {
                          navigateToSection(item.targetId);
                        } else if (item.key === 'showroom' && onOpenVirtualShowroom) {
                          onOpenVirtualShowroom();
                        } else {
                          onOpenUtility('stores');
                        }
                      }}
                      className="w-full py-3.5 flex items-center justify-between text-left font-sans-clean text-[14.5px] font-medium text-[#141A3D] cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#8B6D43]" />
                    </button>
                  );
                }

                const dropdownKey = item.key as DropdownCategoryKey;
                const isExpanded = expandedMobileGroup === dropdownKey;
                const mega = MEGA_MENUS[dropdownKey];

                return (
                  <div key={item.key} className="py-1">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedMobileGroup((prev) =>
                          prev === dropdownKey ? null : dropdownKey
                        )
                      }
                      className="w-full py-3 flex items-center justify-between text-left font-sans-clean text-[14.5px] font-medium text-[#141A3D] cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="pb-4 pl-2 space-y-4">
                        {mega.columns.map((col) => (
                          <div key={col.heading} className="space-y-1.5">
                            <p className="font-cinzel text-[10px] tracking-[0.2em] uppercase text-[#8B6D43] font-semibold">
                              {col.heading}
                            </p>
                            <div className="space-y-1">
                              {col.links.map((link) => (
                                <button
                                  key={link.label}
                                  type="button"
                                  onClick={() => handleMenuLinkAction(link)}
                                  className="block w-full text-left py-1 text-[13.5px] font-serif text-[#141A3D]/90 hover:text-[#7D5B2B] cursor-pointer"
                                >
                                  {link.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mobile Utility Shortcuts */}
            <div className="p-4 border-t border-[#E5DAC8] bg-[#F4ECE0] grid grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenUtility('recent');
                }}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E3D9CB] cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-[#8B6D43]" />
                <span>Recently Viewed</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenUtility('wishlist');
                }}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E3D9CB] cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#8B6D43]" />
                <span>Wishlist</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenUtility('rates');
                }}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E3D9CB] cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5 text-[#8B6D43]" />
                <span>Gold &amp; Diamond Rate</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenUtility('stores');
                }}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E3D9CB] cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#8B6D43]" />
                <span>Find a Store</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
