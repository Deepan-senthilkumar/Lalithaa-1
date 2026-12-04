const ringStudioImg = '/images/categories/solitaire-ring-studio.png';
const ringCutoutImg = '/images/occasions/solitaire-ring.png';
const solitaireCrownImg = '/images/craftsmanship/solitaire-crown.png';
const solitaireSettingImg = '/images/craftsmanship/solitaire-setting.png';
const solitaireBandImg = '/images/craftsmanship/solitaire-band.png';
const pearEngagementImg = '/images/occasions/occasion-engagement.webp';
const platinumBandImg = '/images/occasions/occasion-groom.webp';
const pearHaloFinaleImg = '/images/hero-stage-finale.webp';
const pearHaloLiftImg = '/images/hero-stage-pear.webp';
const haloRingsHeroImg = '/images/halo-engagement-rings.jpg';
const eleganceBandImg = '/images/sections/elegance-ring-bg.jpg';
const earringsStudioImg = '/images/categories/floral-earrings-studio.png';
const earringsEditorialImg = '/images/categories/editorial-closeup.png';
const earringsCutoutImg = '/images/occasions/drop-earring.png';
const necklaceStudioImg = '/images/categories/heritage-necklace-studio.png';
const weddingNecklaceImg = '/images/occasions/occasion-wedding.webp';
const necklaceCutoutImg = '/images/occasions/diamond-necklace.png';
const pendantFinishedImg = '/images/craftsmanship/pendant-finished.png';
const pendantSettingImg = '/images/craftsmanship/pendant-setting.png';
const pendantShapingImg = '/images/craftsmanship/pendant-shaping.png';
const pendantSketchImg = '/images/craftsmanship/pendant-sketch.png';
const tennisBraceletImg = '/images/occasions/tennis-bracelet.png';

export type HeroProductKey = 'earring' | 'necklace';
export type DiamondCategoryTab = 'all' | 'rings' | 'earrings' | 'necklaces' | 'bracelets';
export type DiamondOccasionFilter = 'all' | 'engagement' | 'wedding' | 'anniversary';
export type DiamondShapeFilter =
  | 'all'
  | 'oval'
  | 'marquise'
  | 'emerald'
  | 'round'
  | 'pear'
  | 'heart';

export interface CollectionFilterState {
  category: DiamondCategoryTab;
  occasion: DiamondOccasionFilter;
  shape: DiamondShapeFilter;
}

export interface RingTryOnConfig {
  modelUrl: string;
  intendedFinger: 'ring' | 'index' | 'middle';
  /** Euler [rx, ry, rz] radians correcting GLB axes relative to tracked finger basis */
  orientationCorrectionRad: [number, number, number];
  /** Scale multiplier calibrated from hand landmarks to local GLB ring bore */
  scaleCalibration: number;
  /** Outward offset along dorsal hand normal (fraction of estimated finger radius) */
  dorsalOffsetFactor: number;
  /** Shank loop Y-offset in local GLB space to center bore at origin */
  localShankCenterOffsetY: number;
  /** Outer-to-inner calibrated shank diameter in local GLB coordinates */
  localShankDiameter: number;
  /** Normalized offset along Ring MCP (13) -> Ring PIP (14) */
  fingerSegmentT: number;
}

export interface ProductGalleryMedia {
  id: string;
  label: string;
  src: string;
  alt: string;
  /** Light editorial photo vs transparent cutout vs dark-ground 3D render */
  surface?: 'editorial' | 'cutout' | 'charcoal';
}

export interface ProductSpecificationRow {
  label: string;
  value: string;
}

export interface DiamondCatalogItem {
  id: string;
  slug: string;
  title: string;
  editorialTitleLines: [string, string];
  category: Exclude<DiamondCategoryTab, 'all'>;
  categoryDisplay: string;
  occasions: Exclude<DiamondOccasionFilter, 'all'>[];
  stoneShapes: Exclude<DiamondShapeFilter, 'all'>[];
  stoneShapeDisplay: string;
  description: string;
  longDescription: string;
  specs: string;
  image: string;
  isCutout?: boolean;
  sectionId: string;
  featuredInAllOrder?: number;
  productRouteKey?: HeroProductKey;
  modelUrl?: string;
  tryOnConfig?: RingTryOnConfig;
  metalOptions: string[];
  sizeLabel: string;
  sizeOptions: string[];
  /** Present only when catalogue provides an explicit price */
  price?: string;
  /** Present only when catalogue provides an explicit weight */
  weight?: string;
  certification: string;
  craftHighlight: string;
  gallery: ProductGalleryMedia[];
  specRows: ProductSpecificationRow[];
}

export const SITE_CATALOG_ENTRIES: DiamondCatalogItem[] = [
  {
    id: 'pear-halo-engagement-ring',
    slug: 'pear-halo-engagement-ring',
    title: 'Pear Halo Engagement Ring',
    editorialTitleLines: ['Pear Halo', 'Engagement Ring'],
    category: 'rings',
    categoryDisplay: 'Rings · Flagship Engagement',
    occasions: ['engagement', 'wedding'],
    stoneShapes: ['pear'],
    stoneShapeDisplay: 'Pear Cut with Scalloped Halo',
    description: 'Signature pear-cut diamond framed by a sculpted micro-pavé halo.',
    longDescription:
      'Set in cool 950 platinum with a tapered teardrop solitaire at its heart, encircled by scalloped halo melee stones and dual pavé shoulders designed for luminous fire from every viewing angle.',
    specs: 'Pear-cut natural solitaire with scalloped diamond halo and pavé shoulder band.',
    image: pearEngagementImg,
    sectionId: 'shop-diamonds',
    modelUrl: '/models/silver-pear-halo-ring.glb',
    tryOnConfig: {
      modelUrl: '/models/silver-pear-halo-ring.glb',
      intendedFinger: 'ring',
      orientationCorrectionRad: [0, Math.PI, 0],
      scaleCalibration: 1.16,
      dorsalOffsetFactor: 0.04,
      localShankCenterOffsetY: -0.9,
      localShankDiameter: 1.94,
      fingerSegmentT: 0.36,
    },
    metalOptions: ['950 Platinum', '18K White Gold', '18K Yellow Gold'],
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Individual scalloped bezel seats cradle each halo diamond flush around the centre pear silhouette for uninterrupted sparkle.',
    gallery: [
      {
        id: 'pear-engagement-salon',
        label: 'Salon View',
        src: pearEngagementImg,
        alt: 'Pear-shaped halo engagement ring displayed on warm travertine stone beside lilies',
        surface: 'editorial',
      },
      {
        id: 'pear-engagement-studio',
        label: 'Side & Studio',
        src: pearHaloFinaleImg,
        alt: 'Three-quarter studio view of the assembled pear halo diamond ring',
        surface: 'editorial',
      },
      {
        id: 'pear-engagement-cut',
        label: 'Close-Up Crown',
        src: pearHaloLiftImg,
        alt: 'Close-up architectural study showing the pear-cut centre stone poised above its prongs',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Centre Silhouette', value: 'Teardrop Pear Cut (Natural VVS–EF)' },
      { label: 'Setting Style', value: 'Scalloped Halo Collar + Pavé Band' },
      { label: 'Metal Purity', value: '950 Platinum or BIS 750 18K Gold' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Ring Try-On' },
    ],
  },
  {
    id: 'solitaire-ring',
    slug: 'classic-solitaire-ring',
    title: 'Classic Solitaire Ring',
    editorialTitleLines: ['Classic Solitaire', 'Diamond Ring'],
    category: 'rings',
    categoryDisplay: 'Rings · Signature Solitaires',
    occasions: ['engagement', 'anniversary'],
    stoneShapes: ['round'],
    stoneShapeDisplay: 'Round Brilliant',
    description: 'Timeless brilliance for every occasion.',
    longDescription:
      'Hand-built around a single certified round brilliant diamond suspended in a balanced six-prong open gallery, paired with micro-pavé shoulders that amplify natural fire from every angle.',
    specs: 'Round brilliant natural diamond solitaire with micro-pavé shoulders and open light-return basket.',
    image: ringStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 0,
    modelUrl: '/models/solitaire-ring.glb',
    metalOptions: ['950 Platinum', '18K Yellow Gold', '18K Rose Gold'],
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Low-profile cathedral shoulders sit flush against wedding bands while admitting full side light through the basket.',
    gallery: [
      {
        id: 'solitaire-editorial',
        label: 'Salon View',
        src: ringStudioImg,
        alt: 'Classic solitaire diamond ring staged on warm travertine pedestal beside pink lilies',
        surface: 'editorial',
      },
      {
        id: 'solitaire-front',
        label: 'Front Profile',
        src: ringCutoutImg,
        alt: 'Front closeup of round brilliant diamond solitaire ring with pavé shoulders',
        surface: 'cutout',
      },
      {
        id: 'solitaire-crown',
        label: 'Close-Up Crown',
        src: solitaireCrownImg,
        alt: 'Close-up of round brilliant diamond crown and hand-finished prong tips',
        surface: 'cutout',
      },
      {
        id: 'solitaire-setting',
        label: 'Side Gallery',
        src: solitaireSettingImg,
        alt: 'Side elevation showing six-prong open light-return basket architecture',
        surface: 'cutout',
      },
      {
        id: 'solitaire-band',
        label: 'Pavé Shank',
        src: solitaireBandImg,
        alt: 'Detail of micro-pavé shoulders along the ring band',
        surface: 'cutout',
      },
    ],
    specRows: [
      { label: 'Centre Stone Cut', value: 'Round Brilliant (Natural VVS–EF)' },
      { label: 'Gallery Architecture', value: 'Elevated Open Prong Basket + Pavé Shank' },
      { label: 'Metal Purity', value: '950 Platinum or BIS 750 18K Gold' },
      { label: 'Certification', value: 'IGI Stone Dossier + Lalithaa V.A. Transparency' },
    ],
  },
  {
    id: 'halo-engagement-rings',
    slug: 'halo-engagement-rings',
    title: 'Celestial Dual Halo Ring',
    editorialTitleLines: ['Celestial Halo', 'Engagement Ring'],
    category: 'rings',
    categoryDisplay: 'Rings · Engagement Suite',
    occasions: ['engagement', 'wedding'],
    stoneShapes: ['oval', 'pear'],
    stoneShapeDisplay: 'Oval & Pear Halo Options',
    description: 'Oval and pear halo solitaires crafted for promises that endure.',
    longDescription:
      'Available with either an elongated oval centre stone in warm 18K yellow gold or a graceful pear cut in cool 950 platinum, bordered by a seamless collar of precision-calibrated melee diamonds.',
    specs: 'Choice of Oval 18K Yellow Gold Halo or Pear 950 Platinum Halo with scalloped pavé band.',
    image: haloRingsHeroImg,
    sectionId: 'shop-diamonds',
    metalOptions: ['18K Yellow Gold (Oval)', '950 Platinum (Pear)', '18K White Gold'],
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI & SGL Dual Verified · Zero Hidden V.A.',
    craftHighlight:
      'French-cut under-beads reduce visible metal around the halo so the perimeter sparkles as one continuous ring of light.',
    gallery: [
      {
        id: 'halo-pair',
        label: 'Front Suite',
        src: haloRingsHeroImg,
        alt: 'Oval yellow-gold halo and pear platinum halo diamond engagement rings on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'halo-band',
        label: 'Close-Up Pavé',
        src: eleganceBandImg,
        alt: '18K gold micro-pavé diamond ring band catching golden natural sunlight',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Silhouette Choice', value: 'Elongated Oval Halo or Teardrop Pear Halo' },
      { label: 'Halo Setting', value: 'Shared-Prong Micro-Pavé Collar' },
      { label: 'Diamond Grade', value: 'Natural VVS Clarity · E–F Color' },
      { label: 'Customisation', value: 'Complimentary Engraving & First Sizing at Salon' },
    ],
  },
  {
    id: 'platinum-solitaire-band',
    slug: 'platinum-solitaire-band',
    title: 'Brushed Platinum Solitaire Band',
    editorialTitleLines: ['Platinum Solitaire', 'Wedding Band'],
    category: 'rings',
    categoryDisplay: 'Rings · Wedding & Anniversary',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['round'],
    stoneShapeDisplay: 'Flush Round Brilliant',
    description: 'Satin-brushed 950 platinum band inset with a flush round brilliant diamond.',
    longDescription:
      'Forged with a dense comfort-fit interior and soft satin exterior finish, holding a single tension-bezel round diamond level with the band profile for daily refinement.',
    specs: 'Satin-finish 950 platinum court band with flush-set round brilliant diamond.',
    image: platinumBandImg,
    sectionId: 'shop-diamonds',
    metalOptions: ['950 Platinum (Brushed)', '18K White Gold', '18K Two-Tone'],
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 14', 'Size 16', 'Size 18', 'Size 20', 'Custom Concierge Sizing'],
    certification: 'PGI Platinum Hallmarked · IGI Natural Diamond',
    craftHighlight:
      'Inner comfort-court bevel allows effortless all-day wear while protecting the flush bezel edge.',
    gallery: [
      {
        id: 'platinum-band-salon',
        label: 'Front View',
        src: platinumBandImg,
        alt: 'Brushed 950 platinum band set with a single round diamond on travertine block',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Band Profile', value: '5.0 mm Comfort-Court Satin Finish' },
      { label: 'Centre Setting', value: 'Flush Bezel Round Brilliant Diamond' },
      { label: 'Metal Purity', value: 'PGI Certified 950 Platinum' },
      { label: 'Engraving', value: 'Complimentary Inside-Band Date & Initials' },
    ],
  },
  {
    id: 'floral-diamond-earrings',
    slug: 'diamond-drop-earring',
    title: 'Floral Diamond Earrings',
    editorialTitleLines: ['Diamond Drop', 'Earring'],
    category: 'earrings',
    categoryDisplay: 'Earrings · Anniversary & Bridal',
    occasions: ['anniversary', 'wedding'],
    stoneShapes: ['pear', 'marquise', 'round'],
    stoneShapeDisplay: 'Pear Drops & Marquise Petals',
    description: 'Grace in every detail.',
    longDescription:
      'Articulated four-petal marquise clusters suspend an elongated pear-cut diamond halo, engineered with triple-hinged links for effortless natural movement beside the jawline.',
    specs: 'Articulated floral diamond clusters suspending pear-shaped halo drop tiers.',
    image: earringsStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 1,
    productRouteKey: 'earring',
    modelUrl: '/models/lalithaa-earring-open-gallery.glb',
    metalOptions: ['18K White Gold', '18K Yellow Gold', '950 Platinum'],
    sizeLabel: 'Drop Length & Backing',
    sizeOptions: ['Standard Bridal Drop (Bombay Screw)', 'Push-Lock Comfort Back'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Every petal and drop tier sways independently on hand-burnished micro-jump rings so light catches each step.',
    gallery: [
      {
        id: 'earring-silk',
        label: 'Front Pair',
        src: earringsStudioImg,
        alt: 'Pair of articulated floral diamond drop earrings resting on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'earring-editorial',
        label: 'Close-Up Study',
        src: earringsEditorialImg,
        alt: 'Editorial close-up showing the floral diamond drop earring worn with the matching choker',
        surface: 'editorial',
      },
      {
        id: 'earring-cutout',
        label: 'Silhouette',
        src: earringsCutoutImg,
        alt: 'Detailed front macro view of floral diamond cluster and pear drop earring',
        surface: 'cutout',
      },
      {
        id: 'earring-front',
        label: 'Studio Front',
        src: '/images/earring-front.webp',
        alt: 'Studio front angle render of the Diamond Drop Earring',
        surface: 'charcoal',
      },
      {
        id: 'earring-side',
        label: 'Side Profile',
        src: '/images/earring-side.webp',
        alt: 'Studio side angle showing open gallery elevation of the Diamond Drop Earring',
        surface: 'charcoal',
      },
      {
        id: 'earring-back',
        label: 'Open Back',
        src: '/images/earring-back.webp',
        alt: 'Studio reverse latticework view of the Diamond Drop Earring',
        surface: 'charcoal',
      },
    ],
    specRows: [
      { label: 'Cut Assortment', value: 'Marquise Petals, Round Links & Pear Halo Drops' },
      { label: 'Articulation', value: 'Tri-Linked Free-Swing Drop Construction' },
      { label: 'Gallery Back', value: 'Open Honeycomb Filigree for Light Admission' },
      { label: '3D Inspection', value: 'Interactive 360° WebGL View Available' },
    ],
  },
  {
    id: 'heritage-diamond-necklace',
    slug: 'floral-diamond-choker',
    title: 'Heritage Diamond Necklace',
    editorialTitleLines: ['Floral Diamond', 'Choker'],
    category: 'necklaces',
    categoryDisplay: 'Necklaces · Wedding & Heritage',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['pear', 'marquise', 'round'],
    stoneShapeDisplay: 'Pear Drop & Marquise Vines',
    description: 'A statement of eternal elegance.',
    longDescription:
      'Graduated floral diamond vines contour smoothly along the collarbone, culminating in a removable pear-halo drop centerpiece engineered for ceremonial poise and modern evening wear alike.',
    specs: 'Gracefully graduated floral diamond vines finishing in a pear-halo drop.',
    image: necklaceStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 2,
    productRouteKey: 'necklace',
    modelUrl: '/models/lalithaa-necklace-open-gallery.glb',
    metalOptions: ['18K White Gold', '18K Yellow Gold', '18K Two-Tone'],
    sizeLabel: 'Collar Fit Length',
    sizeOptions: ['16" Bridal Collar (Adjustable Extender)', '17.5" Classic Draped Fit'],
    certification: 'IGI Certified Suite · BIS Hallmarked 18K Gold',
    craftHighlight:
      'Constructed from individually jointed botanical clusters so the collar drapes organically along the collarbone.',
    gallery: [
      {
        id: 'necklace-silk',
        label: 'Front Display',
        src: necklaceStudioImg,
        alt: 'Heritage floral diamond necklace draped across sunlit champagne silk',
        surface: 'editorial',
      },
      {
        id: 'necklace-cutout',
        label: 'Close-Up',
        src: necklaceCutoutImg,
        alt: 'Detailed front view of graduated floral diamond choker necklace',
        surface: 'cutout',
      },
      {
        id: 'necklace-front',
        label: 'Studio Front',
        src: '/images/necklace-front.webp',
        alt: 'Studio front angle of Floral Diamond Choker',
        surface: 'charcoal',
      },
      {
        id: 'necklace-side',
        label: 'Side Curve',
        src: '/images/necklace-side.webp',
        alt: 'Studio side view displaying supple articulated vine curve',
        surface: 'charcoal',
      },
      {
        id: 'necklace-back',
        label: 'Back Clasp',
        src: '/images/necklace-back.webp',
        alt: 'Studio back view highlighting clasp and reverse openwork',
        surface: 'charcoal',
      },
    ],
    specRows: [
      { label: 'Motif Architecture', value: 'Graduated Floral Vines with Pear Halo Centre' },
      { label: 'Clasp Mechanism', value: 'Concealed Box Clasp with Dual Safety Catch' },
      { label: 'Diamond Quality', value: 'Individually Sorted VVS–EF Natural Stones' },
      { label: '3D Inspection', value: 'Interactive 360° WebGL View Available' },
    ],
  },
  {
    id: 'bridal-pear-drop-necklace',
    slug: 'bridal-pear-drop-necklace',
    title: 'Bridal Pear-Drop Necklace',
    editorialTitleLines: ['Bridal Pear-Drop', 'Diamond Necklace'],
    category: 'necklaces',
    categoryDisplay: 'Necklaces · Wedding Suite',
    occasions: ['wedding'],
    stoneShapes: ['pear', 'marquise'],
    stoneShapeDisplay: 'Pear Solitaire & Marquise Leaves',
    description: 'Cascading marquise leaf vines anchored by a luminous pear-cut solitaire.',
    longDescription:
      'Composed of graduated marquise and brilliant diamond clusters that trace the collarbone in fluid symmetry, centred around an articulated cluster rosette and suspended pear diamond drop.',
    specs: 'Graduated marquise leaf vines converging at a floral rosette and pear-cut solitaire drop.',
    image: weddingNecklaceImg,
    sectionId: 'shop-diamonds',
    metalOptions: ['18K White Gold', '18K Yellow Gold', '950 Platinum'],
    sizeLabel: 'Collar Fit Length',
    sizeOptions: ['16.5" Wedding Collar', '18" Draped Reception Fit'],
    certification: 'IGI Certified Bridal Suite · BIS Hallmarked',
    craftHighlight:
      'Multi-pivot micro-hinges let each leaf segment contour evenly across movement without bunching.',
    gallery: [
      {
        id: 'bridal-pear-salon',
        label: 'Salon View',
        src: weddingNecklaceImg,
        alt: 'Bridal diamond necklace with marquise leaf motifs and pear solitaire drop on travertine',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Drop Centrepiece', value: 'Articulated Teardrop Pear Solitaire' },
      { label: 'Leaf Cluster Work', value: 'Hand-Matched Marquise & Round Brilliants' },
      { label: 'Metal Purity', value: 'BIS 750 Hallmarked 18K Gold or Platinum' },
      { label: 'Salon Care', value: 'Complimentary Wedding-Day Polish & Fit Check' },
    ],
  },
  {
    id: 'five-petal-diamond-pendant',
    slug: 'five-petal-diamond-pendant',
    title: 'Five-Petal Floral Pendant',
    editorialTitleLines: ['Five-Petal Floral', 'Diamond Pendant'],
    category: 'necklaces',
    categoryDisplay: 'Necklaces · Atelier Signature',
    occasions: ['anniversary', 'engagement'],
    stoneShapes: ['pear', 'round'],
    stoneShapeDisplay: 'Pear Drop & Round Cluster',
    description: 'Hand-drawn botanical grace rendered in 18K yellow gold and bright diamonds.',
    longDescription:
      'Born as an atelier pencil study, this sculptural five-petal pendant pairs luminous 18K yellow gold open-petals with a freely suspended pear-shaped diamond drop at its base.',
    specs: 'Five open-petal 18K yellow gold botanical mount with suspended pear-cut diamond drop.',
    image: pendantFinishedImg,
    isCutout: true,
    sectionId: 'shop-diamonds',
    metalOptions: ['18K Yellow Gold', '18K Rose Gold'],
    sizeLabel: 'Chain Styling',
    sizeOptions: ['Pendant Only', 'With 18" 18K Box Chain'],
    certification: 'IGI Certified · BIS 750 Hallmarked 18K Gold',
    craftHighlight:
      'Open-cut inner petals keep the silhouette feather-light while hand-beaded rims intensify diamond reflection.',
    gallery: [
      {
        id: 'pendant-finished',
        label: 'Front Piece',
        src: pendantFinishedImg,
        alt: 'Finished five-petal 18K gold and diamond floral pendant with pear drop',
        surface: 'cutout',
      },
      {
        id: 'pendant-setting',
        label: 'Close-Up Setting',
        src: pendantSettingImg,
        alt: 'Master jeweller setting the central round diamond into the five-petal gold frame',
        surface: 'editorial',
      },
      {
        id: 'pendant-shaping',
        label: 'Gold Craft',
        src: pendantShapingImg,
        alt: 'Artisan preparing stone seats inside the sculpted five-petal gold mount',
        surface: 'editorial',
      },
      {
        id: 'pendant-sketch',
        label: 'Atelier Sketch',
        src: pendantSketchImg,
        alt: 'Original architectural pencil sketch detailing the five-petal diamond pendant geometry',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Origin Process', value: 'Sketch → Hand-Carved Frame → Micro-Prong Set' },
      { label: 'Drop Element', value: 'Bezel & Three-Prong Articulated Pear Diamond' },
      { label: 'Metal Purity', value: 'BIS Hallmarked 18K Warm Yellow Gold' },
      { label: 'Pairing', value: 'Accepts up to 2.2mm Box or Cable Chains' },
    ],
  },
  {
    id: 'diamond-tennis-bracelet',
    slug: 'diamond-tennis-bracelet',
    title: 'Classic Diamond Tennis Bracelet',
    editorialTitleLines: ['Classic Diamond', 'Tennis Bracelet'],
    category: 'bracelets',
    categoryDisplay: 'Bracelets · Articulated Sparkle',
    occasions: ['anniversary', 'wedding'],
    stoneShapes: ['round'],
    stoneShapeDisplay: 'Graduated Round Brilliants',
    description: 'Continuous brilliance along a fluid articulation.',
    longDescription:
      'An unbroken ribbon of closely color-matched round brilliant natural diamonds, individually hinged in low four-prong baskets that drape seamlessly around the wrist without twisting.',
    specs: 'Individually matched round brilliant diamonds set in a flexible four-prong line.',
    image: tennisBraceletImg,
    isCutout: true,
    sectionId: 'shop-diamonds',
    metalOptions: ['18K White Gold', '950 Platinum', '18K Yellow Gold'],
    sizeLabel: 'Wrist Fit Length',
    sizeOptions: ['6.5 inches (Petite)', '7.0 inches (Standard)', '7.5 inches (Custom Fit)'],
    certification: 'IGI Certified · Color/Cut Uniformity Sorted',
    craftHighlight:
      'Balanced low-center-of-gravity links ensure every facet remains oriented upward even during active wear.',
    gallery: [
      {
        id: 'bracelet-profile',
        label: 'Front Profile',
        src: tennisBraceletImg,
        alt: 'Classic diamond tennis bracelet featuring flexible four-prong articulated links',
        surface: 'cutout',
      },
    ],
    specRows: [
      { label: 'Diamond Matching', value: 'Precision Calibrated VVS–EF Round Brilliants' },
      { label: 'Setting Style', value: 'Low-Profile Four-Prong Articulated Links' },
      { label: 'Security Clasp', value: 'Push-Tongue Box Clasp + Dual Figure-Eight Locks' },
      { label: 'Service Guarantee', value: 'Complimentary Ultrasonic Cleaning & Prong Check' },
    ],
  },
];

export const DIAMOND_CATALOG_BY_ID: Record<string, DiamondCatalogItem> = Object.fromEntries(
  SITE_CATALOG_ENTRIES.map((item) => [item.id, item])
);

export const DIAMOND_CATALOG_BY_SLUG: Record<string, DiamondCatalogItem> = Object.fromEntries(
  SITE_CATALOG_ENTRIES.map((item) => [item.slug, item])
);

export function getCatalogItemBySlugOrKey(slugOrKey: string): DiamondCatalogItem | undefined {
  if (slugOrKey === 'earring') return DIAMOND_CATALOG_BY_ID['floral-diamond-earrings'];
  if (slugOrKey === 'necklace') return DIAMOND_CATALOG_BY_ID['heritage-diamond-necklace'];
  return DIAMOND_CATALOG_BY_SLUG[slugOrKey] ?? DIAMOND_CATALOG_BY_ID[slugOrKey];
}
