const ringStudioImg = '/images/categories/solitaire-ring-studio.png';
const earringsStudioImg = '/images/categories/floral-earrings-studio.png';
const necklaceStudioImg = '/images/categories/heritage-necklace-studio.png';
const pendantSettingImg = '/images/craftsmanship/pendant-setting.png';
const pendantShapingImg = '/images/craftsmanship/pendant-shaping.png';
const pendantSketchImg = '/images/craftsmanship/pendant-sketch.png';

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

export type TryOnModality = 'ring' | 'bracelet' | 'earrings' | 'necklace';

export interface JewelleryTryOnConfig {
  mode: TryOnModality;
  modelUrl: string;
  /** Hand-tracking target finger (applies when mode === 'ring') */
  intendedFinger?: 'ring' | 'index' | 'middle';
  /** Euler [rx, ry, rz] radians correcting 3D asset axes relative to tracked anatomy basis */
  orientationCorrectionRad: [number, number, number];
  /** Scale multiplier calibrated from landmark proportions to 3D jewel geometry */
  scaleCalibration: number;
  /** Outward offset along camera-facing surface normal */
  dorsalOffsetFactor: number;
  /** Shank loop Y-offset in local 3D space (rings) */
  localShankCenterOffsetY?: number;
  /** Outer-to-inner calibrated shank diameter in local 3D coordinates */
  localShankDiameter?: number;
  /** Normalized offset along Ring MCP (13) -> Ring PIP (14) */
  fingerSegmentT?: number;
}

export type RingTryOnConfig = JewelleryTryOnConfig;

export interface ProductGalleryMedia {
  id: string;
  label: string;
  src: string;
  alt: string;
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
  tryOnConfig?: JewelleryTryOnConfig;
  metalOptions: string[];
  metalImages?: Record<string, string>;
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
    image: '/images/products/pear-halo-front.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: '/models/silver-pear-halo-ring.glb',
    tryOnConfig: {
      mode: 'ring',
      modelUrl: '/models/silver-pear-halo-ring.glb',
      intendedFinger: 'ring',
      orientationCorrectionRad: [0, Math.PI, 0],
      scaleCalibration: 0.78,
      dorsalOffsetFactor: 0.04,
      localShankCenterOffsetY: -0.9,
      localShankDiameter: 1.94,
      fingerSegmentT: 0.48,
    },
    metalOptions: ['950 Platinum', '18K White Gold', '18K Yellow Gold'],
    metalImages: {
      '950 Platinum': '/images/products/pear-halo-front.jpg',
      '18K White Gold': '/images/products/variants/pear-halo-engagement-ring__18k-white-gold.jpg',
      '18K Yellow Gold': '/images/products/variants/pear-halo-engagement-ring__18k-yellow-gold.jpg',
    },
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Individual scalloped bezel seats cradle each halo diamond flush around the centre pear silhouette for uninterrupted sparkle.',
    gallery: [
      {
        id: 'pear-engagement-hero',
        label: 'Salon Hero',
        src: '/images/products/pear-halo-front.jpg',
        alt: 'Platinum pear-shaped halo diamond engagement ring poised on warm travertine beside draped silk',
        surface: 'editorial',
      },
      {
        id: 'pear-engagement-closeup',
        label: 'Crown Macro',
        src: '/images/products/pear-halo-closeup.jpg',
        alt: 'Macro detail of the pear-cut solitaire facet table and scalloped micro-pavé halo collar',
        surface: 'editorial',
      },
      {
        id: 'pear-engagement-editorial',
        label: 'Botanical Study',
        src: '/images/products/pear-halo-editorial.jpg',
        alt: 'Pear halo ring staged on limestone pedestal beside soft pink lilies in morning light',
        surface: 'editorial',
      },
      {
        id: 'pear-engagement-side',
        label: 'Side Gallery',
        src: '/images/products/pear-halo-side.jpg',
        alt: 'Three-quarter profile showing the sculpted halo basket and diamond shoulder pavé',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Centre Silhouette', value: 'Teardrop Pear Cut (Natural VVS–EF)' },
      { label: 'Setting Style', value: 'Scalloped Halo Collar + Pavé Band' },
      { label: 'Metal Purity', value: '950 Platinum or BIS 750 18K Gold' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Live Camera Ring Try-On' },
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
    description: 'Timeless brilliance anchored in a six-prong cathedral basket.',
    longDescription:
      'Hand-built around a single certified round brilliant diamond suspended in a balanced six-prong open gallery, paired with micro-pavé shoulders that amplify natural fire from every angle.',
    specs: 'Round brilliant natural diamond solitaire with micro-pavé shoulders and open light-return basket.',
    image: ringStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 0,
    modelUrl: '/models/solitaire-ring.glb',
    tryOnConfig: {
      mode: 'ring',
      modelUrl: '/models/solitaire-ring.glb',
      intendedFinger: 'ring',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.78,
      dorsalOffsetFactor: 0.04,
      localShankCenterOffsetY: 0,
      localShankDiameter: 2.02,
      fingerSegmentT: 0.48,
    },
    metalOptions: ['950 Platinum', '18K Yellow Gold', '18K Rose Gold'],
    metalImages: {
      '950 Platinum': '/images/categories/solitaire-ring-studio.png',
      '18K Yellow Gold': '/images/products/variants/solitaire-ring__18k-yellow-gold.jpg',
      '18K Rose Gold': '/images/products/variants/solitaire-ring__18k-rose-gold.jpg',
    },
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Low-profile cathedral shoulders sit flush against wedding bands while admitting full side light through the basket.',
    gallery: [
      {
        id: 'solitaire-salon',
        label: 'Salon Hero',
        src: ringStudioImg,
        alt: 'Classic solitaire diamond ring staged on warm travertine pedestal beside pink lilies',
        surface: 'editorial',
      },
      {
        id: 'solitaire-closeup',
        label: 'Crown Macro',
        src: '/images/products/solitaire-closeup.jpg',
        alt: 'Top macro close-up of the six-prong round brilliant diamond and 950 platinum pavé band',
        surface: 'editorial',
      },
      {
        id: 'solitaire-front-studio',
        label: 'Front Profile',
        src: '/images/products/solitaire-profile-studio.jpg',
        alt: 'Clean frontal profile of the round diamond solitaire ring on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'solitaire-basket-side',
        label: 'Basket Profile',
        src: '/images/products/solitaire-gallery.jpg',
        alt: 'Three-quarter profile highlighting the open light-return cathedral prongs',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Centre Stone Cut', value: 'Round Brilliant (Natural VVS–EF)' },
      { label: 'Gallery Architecture', value: 'Elevated Six-Prong Basket + Pavé Shank' },
      { label: 'Metal Purity', value: '950 Platinum or BIS 750 18K Gold' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Live Camera Ring Try-On' },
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
    image: '/images/products/celestial-halo-pair.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: 'procedural://oval-gold-halo',
    tryOnConfig: {
      mode: 'ring',
      modelUrl: 'procedural://oval-gold-halo',
      intendedFinger: 'ring',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.78,
      dorsalOffsetFactor: 0.04,
      localShankCenterOffsetY: 0,
      localShankDiameter: 1.98,
      fingerSegmentT: 0.48,
    },
    metalOptions: ['18K Yellow Gold (Oval)', '950 Platinum (Pear)', '18K White Gold'],
    metalImages: {
      '18K Yellow Gold (Oval)': '/images/products/celestial-halo-oval.jpg',
      '950 Platinum (Pear)': '/images/products/celestial-halo-pear.jpg',
      '18K White Gold': '/images/products/variants/halo-engagement-rings__18k-white-gold.jpg',
    },
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 10', 'Size 12', 'Size 14', 'Size 16', 'Custom Concierge Sizing'],
    certification: 'IGI & SGL Dual Verified · Zero Hidden V.A.',
    craftHighlight:
      'French-cut under-beads reduce visible metal around the halo so the perimeter sparkles as one continuous ring of light.',
    gallery: [
      {
        id: 'halo-suite',
        label: 'Dual Suite',
        src: '/images/products/celestial-halo-pair.jpg',
        alt: '18K yellow gold oval halo ring beside a cool platinum pear halo diamond ring on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'halo-oval-macro',
        label: '18K Oval Halo',
        src: '/images/products/celestial-halo-oval.jpg',
        alt: 'Close-up of the 18K yellow gold oval halo solitaire with scalloped pavé collar',
        surface: 'editorial',
      },
      {
        id: 'halo-pear-macro',
        label: 'Platinum Pear',
        src: '/images/products/celestial-halo-pear.jpg',
        alt: 'Close-up of the cool platinum pear-cut halo solitaire companion ring',
        surface: 'editorial',
      },
      {
        id: 'halo-side-view',
        label: 'Side Elevation',
        src: '/images/products/celestial-halo-side.jpg',
        alt: 'Three-quarter profile showing cathedral shoulder pave and lifted oval halo gallery',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Silhouette Choice', value: 'Elongated Oval Halo or Teardrop Pear Halo' },
      { label: 'Halo Setting', value: 'Shared-Prong Micro-Pavé Collar' },
      { label: 'Diamond Grade', value: 'Natural VVS Clarity · E–F Color' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Live Camera Ring Try-On' },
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
      'Forged with a dense comfort-fit interior and soft satin exterior finish, holding a single tension-bezel round diamond level with the band profile for effortless daily refinement.',
    specs: 'Satin-finish 950 platinum court band with flush-set round brilliant diamond.',
    image: '/images/products/platinum-band-front.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: 'procedural://platinum-flush-band',
    tryOnConfig: {
      mode: 'ring',
      modelUrl: 'procedural://platinum-flush-band',
      intendedFinger: 'ring',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.78,
      dorsalOffsetFactor: 0.03,
      localShankCenterOffsetY: 0,
      localShankDiameter: 2.0,
      fingerSegmentT: 0.48,
    },
    metalOptions: ['950 Platinum (Brushed)', '18K White Gold', '18K Two-Tone'],
    metalImages: {
      '950 Platinum (Brushed)': '/images/products/platinum-band-front.jpg',
      '18K White Gold': '/images/products/variants/platinum-solitaire-band__18k-white-gold.jpg',
      '18K Two-Tone': '/images/products/variants/platinum-solitaire-band__18k-two-tone.jpg',
    },
    sizeLabel: 'Indian Ring Size',
    sizeOptions: ['Size 14', 'Size 16', 'Size 18', 'Size 20', 'Custom Concierge Sizing'],
    certification: 'PGI Platinum Hallmarked · IGI Natural Diamond',
    craftHighlight:
      'Inner comfort-court bevel allows effortless all-day wear while protecting the flush bezel edge.',
    gallery: [
      {
        id: 'platinum-band-hero',
        label: 'Salon Hero',
        src: '/images/products/platinum-band-front.jpg',
        alt: 'Satin-brushed 950 platinum band set with a flush round diamond resting on sunlit travertine',
        surface: 'editorial',
      },
      {
        id: 'platinum-band-macro',
        label: 'Satin Finish',
        src: '/images/products/platinum-band-closeup.jpg',
        alt: 'Macro study highlighting the brushed metal grain and precision bezel diamond',
        surface: 'editorial',
      },
      {
        id: 'platinum-band-profile',
        label: 'Court Profile',
        src: '/images/products/platinum-band-profile.jpg',
        alt: 'Three-quarter studio profile revealing the comfort-court interior bevel',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Band Profile', value: '5.0 mm Comfort-Court Satin Finish' },
      { label: 'Centre Setting', value: 'Flush Bezel Round Brilliant Diamond' },
      { label: 'Metal Purity', value: 'PGI Certified 950 Platinum' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Live Camera Ring Try-On' },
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
    description: 'Articulated floral marquise clusters with pear-halo diamond drops.',
    longDescription:
      'Articulated four-petal marquise clusters suspend an elongated pear-cut diamond halo, engineered with triple-hinged links for effortless natural movement beside the jawline.',
    specs: 'Articulated floral diamond clusters suspending pear-shaped halo drop tiers.',
    image: earringsStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 1,
    productRouteKey: 'earring',
    modelUrl: '/models/lalithaa-earring-open-gallery.glb',
    tryOnConfig: {
      mode: 'earrings',
      modelUrl: '/models/lalithaa-earring-open-gallery.glb',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.34,
      dorsalOffsetFactor: 0.04,
    },
    metalOptions: ['18K White Gold', '18K Yellow Gold', '950 Platinum'],
    metalImages: {
      '18K White Gold': '/images/categories/floral-earrings-studio.png',
      '18K Yellow Gold': '/images/products/variants/floral-diamond-earrings__18k-yellow-gold.jpg',
      '950 Platinum': '/images/products/variants/floral-diamond-earrings__950-platinum.jpg',
    },
    sizeLabel: 'Drop Length & Backing',
    sizeOptions: ['Standard Bridal Drop (Bombay Screw)', 'Push-Lock Comfort Back'],
    certification: 'IGI Certified · Natural VVS–EF · BIS Hallmarked',
    craftHighlight:
      'Every petal and drop tier sways independently on hand-burnished micro-jump rings so light catches each step.',
    gallery: [
      {
        id: 'earring-silk-hero',
        label: 'Pair Display',
        src: earringsStudioImg,
        alt: 'Pair of articulated floral diamond drop earrings resting on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'earring-worn-study',
        label: 'On Model',
        src: '/images/products/earrings-worn.jpg',
        alt: 'Bridal portrait showing the floral diamond drop earring worn with jasmine blossoms',
        surface: 'editorial',
      },
      {
        id: 'earring-macro-detail',
        label: 'Cluster Macro',
        src: '/images/products/earrings-macro.jpg',
        alt: 'Macro view of the marquise floral cluster stud and articulated pear-drop halo',
        surface: 'editorial',
      },
      {
        id: 'earring-full-silhouette',
        label: 'Drop Line',
        src: '/images/products/earrings-silhouette.jpg',
        alt: 'Vertical drop silhouette showing three articulated diamond tiers over warm silk',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Cut Assortment', value: 'Marquise Petals, Round Links & Pear Halo Drops' },
      { label: 'Articulation', value: 'Tri-Linked Free-Swing Drop Construction' },
      { label: 'Gallery Back', value: 'Open Honeycomb Filigree for Light Admission' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Ear Try-On' },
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
    description: 'Graduated botanical diamond choker anchored by a pear-halo drop.',
    longDescription:
      'Graduated floral diamond vines contour smoothly along the collarbone, culminating in a removable pear-halo drop centerpiece engineered for ceremonial poise and modern evening wear alike.',
    specs: 'Gracefully graduated floral diamond vines finishing in a pear-halo drop.',
    image: necklaceStudioImg,
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 2,
    productRouteKey: 'necklace',
    modelUrl: '/models/lalithaa-necklace-open-gallery.glb',
    tryOnConfig: {
      mode: 'necklace',
      modelUrl: '/models/lalithaa-necklace-open-gallery.glb',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 1.54,
      dorsalOffsetFactor: 0.08,
    },
    metalOptions: ['18K White Gold', '18K Yellow Gold', '18K Two-Tone'],
    metalImages: {
      '18K White Gold': '/images/categories/heritage-necklace-studio.png',
      '18K Yellow Gold': '/images/products/variants/heritage-diamond-necklace__18k-yellow-gold.jpg',
      '18K Two-Tone': '/images/products/variants/heritage-diamond-necklace__18k-two-tone.jpg',
    },
    sizeLabel: 'Collar Fit Length',
    sizeOptions: ['16" Bridal Collar (Adjustable Extender)', '17.5" Classic Draped Fit'],
    certification: 'IGI Certified Suite · BIS Hallmarked 18K Gold',
    craftHighlight:
      'Constructed from individually jointed botanical clusters so the collar drapes organically along the collarbone.',
    gallery: [
      {
        id: 'necklace-silk-hero',
        label: 'Collar Hero',
        src: necklaceStudioImg,
        alt: 'Heritage floral diamond necklace draped across sunlit champagne silk',
        surface: 'editorial',
      },
      {
        id: 'necklace-worn-portrait',
        label: 'On Model',
        src: '/images/products/heritage-necklace-worn.jpg',
        alt: 'Floral diamond choker styled over a deep navy silk saree showing collar articulation',
        surface: 'editorial',
      },
      {
        id: 'necklace-centre-macro',
        label: 'Centrepiece',
        src: '/images/products/heritage-necklace-closeup.jpg',
        alt: 'Close-up of the graduated floral rosettes leading to the removable pear halo drop',
        surface: 'editorial',
      },
      {
        id: 'necklace-studio-arc',
        label: 'Full Arc',
        src: '/images/products/heritage-necklace-silhouette.jpg',
        alt: 'Symmetrical top-down collar profile staged on champagne studio light',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Motif Architecture', value: 'Graduated Floral Vines with Pear Halo Centre' },
      { label: 'Clasp Mechanism', value: 'Concealed Box Clasp with Dual Safety Catch' },
      { label: 'Diamond Quality', value: 'Individually Sorted VVS–EF Natural Stones' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Collar Try-On' },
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
    image: '/images/products/bridal-necklace-front.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: 'procedural://bridal-pear-necklace',
    tryOnConfig: {
      mode: 'necklace',
      modelUrl: 'procedural://bridal-pear-necklace',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 1.44,
      dorsalOffsetFactor: 0.06,
    },
    metalOptions: ['18K White Gold', '18K Yellow Gold', '950 Platinum'],
    metalImages: {
      '18K White Gold': '/images/products/bridal-necklace-front.jpg',
      '18K Yellow Gold': '/images/products/variants/bridal-pear-drop-necklace__18k-yellow-gold.jpg',
      '950 Platinum': '/images/products/variants/bridal-pear-drop-necklace__950-platinum.jpg',
    },
    sizeLabel: 'Collar Fit Length',
    sizeOptions: ['16.5" Wedding Collar', '18" Draped Reception Fit'],
    certification: 'IGI Certified Bridal Suite · BIS Hallmarked',
    craftHighlight:
      'Multi-pivot micro-hinges let each leaf segment contour evenly across movement without bunching.',
    gallery: [
      {
        id: 'bridal-pear-front',
        label: 'Salon Hero',
        src: '/images/products/bridal-necklace-front.jpg',
        alt: 'Bridal diamond necklace with marquise leaf motifs and pear solitaire drop on travertine',
        surface: 'editorial',
      },
      {
        id: 'bridal-pear-closeup',
        label: 'Rosette Macro',
        src: '/images/products/bridal-necklace-closeup.jpg',
        alt: 'Macro focus on the floral diamond rosette and swinging teardrop solitaire diamond',
        surface: 'editorial',
      },
      {
        id: 'bridal-pear-drape',
        label: '3D Collar Arc',
        src: '/images/products/bridal-necklace-drape.jpg',
        alt: 'Three-quarter architectural view of the articulated bridal diamond collar',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Drop Centrepiece', value: 'Articulated Teardrop Pear Solitaire' },
      { label: 'Leaf Cluster Work', value: 'Hand-Matched Marquise & Round Brilliants' },
      { label: 'Metal Purity', value: 'BIS 750 Hallmarked 18K Gold or Platinum' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Collar Try-On' },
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
    image: '/images/products/pendant-studio-hero.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: 'procedural://five-petal-pendant',
    tryOnConfig: {
      mode: 'necklace',
      modelUrl: 'procedural://five-petal-pendant',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.94,
      dorsalOffsetFactor: 0.05,
    },
    metalOptions: ['18K Yellow Gold', '18K Rose Gold'],
    metalImages: {
      '18K Yellow Gold': '/images/products/pendant-studio-hero.jpg',
      '18K Rose Gold': '/images/products/variants/five-petal-diamond-pendant__18k-rose-gold.jpg',
    },
    sizeLabel: 'Chain Styling',
    sizeOptions: ['Pendant Only', 'With 18" 18K Box Chain'],
    certification: 'IGI Certified · BIS 750 Hallmarked 18K Gold',
    craftHighlight:
      'Open-cut inner petals keep the silhouette feather-light while hand-beaded rims intensify diamond reflection.',
    gallery: [
      {
        id: 'pendant-finished-studio',
        label: 'Studio Hero',
        src: '/images/products/pendant-studio-hero.jpg',
        alt: 'Finished five-petal 18K yellow gold and diamond floral pendant staged on warm champagne silk',
        surface: 'editorial',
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
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Neck Try-On' },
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
    description: 'Continuous brilliance along a fluid four-prong articulated line.',
    longDescription:
      'An unbroken ribbon of closely color-matched round brilliant natural diamonds, individually hinged in low four-prong baskets that drape seamlessly around the wrist without twisting.',
    specs: 'Individually matched round brilliant diamonds set in a flexible four-prong line.',
    image: '/images/products/tennis-bracelet-hero.jpg',
    sectionId: 'shop-diamonds',
    modelUrl: 'procedural://tennis-bracelet',
    tryOnConfig: {
      mode: 'bracelet',
      modelUrl: 'procedural://tennis-bracelet',
      orientationCorrectionRad: [0, 0, 0],
      scaleCalibration: 0.8,
      dorsalOffsetFactor: 0.03,
      localShankCenterOffsetY: 0,
      localShankDiameter: 2.12,
    },
    metalOptions: ['18K White Gold', '950 Platinum', '18K Yellow Gold'],
    metalImages: {
      '18K White Gold': '/images/products/tennis-bracelet-hero.jpg',
      '950 Platinum': '/images/products/variants/diamond-tennis-bracelet__950-platinum.jpg',
      '18K Yellow Gold': '/images/products/variants/diamond-tennis-bracelet__18k-yellow-gold.jpg',
    },
    sizeLabel: 'Wrist Fit Length',
    sizeOptions: ['6.5 inches (Petite)', '7.0 inches (Standard)', '7.5 inches (Custom Fit)'],
    certification: 'IGI Certified · Color/Cut Uniformity Sorted',
    craftHighlight:
      'Balanced low-center-of-gravity links ensure every facet remains oriented upward even during active wear.',
    gallery: [
      {
        id: 'bracelet-silk-hero',
        label: 'Salon Hero',
        src: '/images/products/tennis-bracelet-hero.jpg',
        alt: 'Classic diamond tennis bracelet with continuous four-prong round links on champagne silk',
        surface: 'editorial',
      },
      {
        id: 'bracelet-clasp-closeup',
        label: 'Clasp & Links',
        src: '/images/products/tennis-bracelet-closeup.jpg',
        alt: 'Macro view showing the dual-safety box clasp and precision matched diamond settings',
        surface: 'editorial',
      },
      {
        id: 'bracelet-profile-view',
        label: '3D Basket Profile',
        src: '/images/products/tennis-bracelet-profile.jpg',
        alt: 'Angled studio view displaying low-profile open link baskets',
        surface: 'editorial',
      },
    ],
    specRows: [
      { label: 'Diamond Matching', value: 'Precision Calibrated VVS–EF Round Brilliants' },
      { label: 'Setting Style', value: 'Low-Profile Four-Prong Articulated Links' },
      { label: 'Security Clasp', value: 'Push-Tongue Box Clasp + Dual Figure-Eight Locks' },
      { label: 'Interactive Options', value: '360° 3D Viewer & Camera Wrist Try-On' },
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
