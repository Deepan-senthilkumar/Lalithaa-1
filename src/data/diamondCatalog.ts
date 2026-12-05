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
  intendedFinger?: 'ring' | 'index' | 'middle';
  orientationCorrectionRad: [number, number, number];
  scaleCalibration: number;
  dorsalOffsetFactor: number;
  localShankCenterOffsetY?: number;
  localShankDiameter?: number;
  fingerSegmentT?: number;
}

export type RingTryOnConfig = JewelleryTryOnConfig;

export interface ProductGalleryMedia {
  id: string;
  label: string;
  src: string;
  sourceUrl: string;
  alt: string;
}

export interface ProductVariantRecord {
  metalLabel: string;
  purityDisplay: string;
  availabilityLabel: string;
  inStock: boolean;
  price?: string;
  gallery: ProductGalleryMedia[];
  modelUrl?: string;
  note?: string;
}

export interface ProductSpecificationRow {
  label: string;
  value: string;
}

export interface DiamondCatalogItem {
  id: string;
  slug: string;
  productCode: string;
  officialName: string;
  sourcePageUrl: string;
  sourceImageUrls: string[];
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
  /** Only set when a verified matching 3D geometry exists for this exact item */
  modelUrl?: string;
  /** Only set when a verified matching camera try-on asset exists for this exact item */
  tryOnConfig?: JewelleryTryOnConfig;
  metalOptions: string[];
  defaultMetal: string;
  variants: Record<string, ProductVariantRecord>;
  metalImages?: Record<string, string>;
  sizeLabel: string;
  sizeOptions: string[];
  hasPublishedSizes: boolean;
  publishedSizeNote: string;
  isResizable: boolean;
  /** Present only when official catalogue publishes an explicit price */
  price?: string;
  /** Present only when official catalogue publishes weight */
  weight?: string;
  netWeight?: string;
  grossWeight?: string;
  diamondWeight?: string;
  diamondCount?: string;
  diamondClarity?: string;
  colorStoneWeight?: string;
  certification: string;
  craftHighlight: string;
  gallery: ProductGalleryMedia[];
  specRows: ProductSpecificationRow[];
  careGuidance: string[];
  deliveryReturnsGuidance: string[];
}

export const LALITHAA_OFFICIAL_CARE_NOTES: string[] = [
  'Keep jewellery wrapped in a soft cotton cloth or a plain plastic pouch; avoid velvet boxes for long-term storage.',
  'Ensure perfumes, hairsprays, lotions, and cosmetics never contact diamonds or metal mountings directly.',
  'Avoid exposure to chlorinated or salted water; gently buff clean with a soft lint-free cloth after each wear.',
  'Store 18K gold and 950 platinum diamond pieces individually, away from silverware to prevent surface tarnish.',
];

export const LALITHAA_OFFICIAL_DELIVERY_NOTES: string[] = [
  'Collection or insured courier dispatch is confirmed with our Panagal Park salon team after your WhatsApp or callback enquiry.',
  'Backed by Lalithaa’s transparent diamond buyback policy: 85% against cash and 100% against exchange on diamond jewellery.',
  'All 18K diamond creations carry BIS hallmark standards and internationally accredited gemmological certification (IGI / BIS where issued).',
  'Complimentary ring sizing checks and custom order scheduling are coordinated directly through our salon specialists.',
];

export const SITE_CATALOG_ENTRIES: DiamondCatalogItem[] = [
  {
    id: 'diamond-ring-24',
    slug: 'diamond-ring-24',
    productCode: 'GDI11081',
    officialName: 'Diamond Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-ring-24',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/250e11d5-1b5c-4059-afbd-bcc354f84f5f_2033.jpg',
      'https://media.lalithaajewellery.com/uploads/products/7b4bc47b-fe69-4ca0-990f-f3d557090f35_2033-1.jpg',
    ],
    title: 'Pear-Cluster Diamond Ring',
    editorialTitleLines: ['Pear-Cluster', 'Diamond Ring'],
    category: 'rings',
    categoryDisplay: 'Diamond Rings',
    occasions: ['engagement', 'anniversary'],
    stoneShapes: ['pear', 'round'],
    stoneShapeDisplay: 'Pear Cluster · 74 Diamonds',
    description: 'Stunning pear-shaped diamond ring radiating sparkle through 18K rose gold.',
    longDescription:
      'Stunning pear-shaped diamond ring crafted in 18K rose gold (Purity 75) with an openwork lattice gallery set with 74 VVS–EF natural diamonds totalling 1.11 carats.',
    specs: '18K Rose Gold · 1.11 CTS (74 Diamonds, VVS–EF) · Net 5.56 g · Size 13',
    image: '/images/official/diamond-ring-24-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 1,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold', '18K White Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-ring-24-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Available via Panagal Park Salon · Published Size 13 (Resizable)',
        inStock: true,
        gallery: [
          {
            id: 'dr24-front',
            label: 'Front',
            src: '/images/official/diamond-ring-24-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/250e11d5-1b5c-4059-afbd-bcc354f84f5f_2033.jpg',
            alt: 'Front studio view of GDI11081 Pear-Cluster 18K rose gold diamond ring with scalloped diamond border',
          },
          {
            id: 'dr24-side',
            label: 'Side',
            src: '/images/official/diamond-ring-24-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/7b4bc47b-fe69-4ca0-990f-f3d557090f35_2033-1.jpg',
            alt: 'Three-quarter side view of GDI11081 Pear-Cluster diamond ring showing open lattice shoulder gallery',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
        note: 'Bespoke finish option quoted through our Panagal Park showroom.',
      },
      '18K White Gold': {
        metalLabel: '18K White Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
        note: 'Bespoke finish option quoted through our Panagal Park showroom.',
      },
    },
    sizeLabel: 'Published Ring Size',
    sizeOptions: ['13 (Published Size)', '11 (Resizable)', '12 (Resizable)', '14 (Resizable)', '16 (Resizable)'],
    hasPublishedSizes: true,
    publishedSizeNote: 'Published at Size 13 (Resizable)',
    isResizable: true,
    weight: 'Net 5.56 g · Gross 5.78 g',
    netWeight: '5.56 g (5.558 g)',
    grossWeight: '5.78 g',
    diamondWeight: '1.11 CTS',
    diamondCount: '74 Diamonds',
    diamondClarity: 'VVS – EF',
    certification: 'IGI Certified',
    craftHighlight: 'Openwork teardrop cluster framed by a full beaded diamond halo',
    gallery: [
      {
        id: 'dr24-front',
        label: 'Front',
        src: '/images/official/diamond-ring-24-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/250e11d5-1b5c-4059-afbd-bcc354f84f5f_2033.jpg',
        alt: 'Front studio view of GDI11081 Pear-Cluster 18K rose gold diamond ring with scalloped diamond border',
      },
      {
        id: 'dr24-side',
        label: 'Side',
        src: '/images/official/diamond-ring-24-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/7b4bc47b-fe69-4ca0-990f-f3d557090f35_2033-1.jpg',
        alt: 'Three-quarter side view of GDI11081 Pear-Cluster diamond ring showing open lattice shoulder gallery',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'GDI11081' },
      { label: 'Purity & Metal', value: 'Gold · Purity 75 (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '1.11 CTS' },
      { label: 'Diamond Count', value: '74 Diamonds' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '5.558 g Net · 5.78 g Gross' },
      { label: 'Ring Size', value: 'Size 13 (Resizable)' },
      { label: 'Certification', value: 'IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-ring-6',
    slug: 'diamond-ring-6',
    productCode: 'DRI0240007',
    officialName: 'Diamond Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-ring-6',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/d4c8f7ec-25ae-4ebc-addb-d246b3da997f_1046.jpg',
      'https://media.lalithaajewellery.com/uploads/products/5ff3cccf-3742-4a6a-9ee2-d152e47f4466_1046-1.jpg',
    ],
    title: 'Hexagonal Halo Diamond Ring',
    editorialTitleLines: ['Hexagonal Halo', 'Diamond Ring'],
    category: 'rings',
    categoryDisplay: 'Diamond Rings',
    occasions: ['engagement', 'anniversary'],
    stoneShapes: ['round', 'oval'],
    stoneShapeDisplay: 'Hexagonal Cluster · 49 Diamonds',
    description: "A luxurious ladies' fancy ring showcasing intricate diamond work and pavé shoulders.",
    longDescription:
      'Set in 18KT rose gold, this hexagonal cluster ring gathers 49 VVS–EF round diamonds totalling 0.50 carats across a geometric raised head and micro-pavé shank.',
    specs: '18KT Rose Gold · 0.50 CTS (49 Diamonds, VVS–EF) · Net 2.70 g',
    image: '/images/official/diamond-ring-6-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 2,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold', '950 Platinum'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-ring-6-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon · Resizable',
        inStock: true,
        gallery: [
          {
            id: 'dr6-front',
            label: 'Front',
            src: '/images/official/diamond-ring-6-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/d4c8f7ec-25ae-4ebc-addb-d246b3da997f_1046.jpg',
            alt: 'Front view of DRI0240007 Hexagonal Halo 18K rose gold diamond ring with pavé shoulders',
          },
          {
            id: 'dr6-side',
            label: 'Side',
            src: '/images/official/diamond-ring-6-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/5ff3cccf-3742-4a6a-9ee2-d152e47f4466_1046-1.jpg',
            alt: 'Side elevation of DRI0240007 Hexagonal Halo diamond ring showing under-gallery height and band pavé',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
      '950 Platinum': {
        metalLabel: '950 Platinum',
        purityDisplay: '950 Platinum',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Ring Size',
    sizeOptions: ['Custom Fit via Callback', '10 (Resizable)', '12 (Resizable)', '14 (Resizable)', '16 (Resizable)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Resizable on salon confirmation',
    isResizable: true,
    weight: 'Net 2.70 g · Gross 2.80 g',
    netWeight: '2.70 g',
    grossWeight: '2.80 g',
    diamondWeight: '0.50 CTS',
    diamondCount: '49 Diamonds',
    diamondClarity: 'VVS – EF',
    certification: 'IGI & BIS Certified',
    craftHighlight: 'Geometric hexagonal bezel halo above dual-row pavé shoulders',
    gallery: [
      {
        id: 'dr6-front',
        label: 'Front',
        src: '/images/official/diamond-ring-6-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/d4c8f7ec-25ae-4ebc-addb-d246b3da997f_1046.jpg',
        alt: 'Front view of DRI0240007 Hexagonal Halo 18K rose gold diamond ring with pavé shoulders',
      },
      {
        id: 'dr6-side',
        label: 'Side',
        src: '/images/official/diamond-ring-6-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/5ff3cccf-3742-4a6a-9ee2-d152e47f4466_1046-1.jpg',
        alt: 'Side elevation of DRI0240007 Hexagonal Halo diamond ring showing under-gallery height and band pavé',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DRI0240007' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '0.50 CTS' },
      { label: 'Diamond Count', value: '49 Diamonds' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '2.70 g Net · 2.80 g Gross' },
      { label: 'Sizing', value: 'Resizable on request' },
      { label: 'Certification', value: 'IGI & BIS Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-ring-22',
    slug: 'diamond-ring-22',
    productCode: 'GDI11081',
    officialName: 'Diamond Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-ring-22',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/68e5dc84-83f0-439b-aaff-d5df290529a0_2031.jpg',
      'https://media.lalithaajewellery.com/uploads/products/437bf513-5ebf-4bef-9241-4e5cd6a41a57_2031-1.jpg',
    ],
    title: 'Cushion Lattice Diamond Ring',
    editorialTitleLines: ['Cushion Lattice', 'Diamond Ring'],
    category: 'rings',
    categoryDisplay: 'Diamond Rings',
    occasions: ['engagement', 'wedding'],
    stoneShapes: ['emerald', 'round'],
    stoneShapeDisplay: 'Cushion Lattice · 101 Diamonds',
    description: 'Rose gold wide-band ring accented by 101 brilliant cut diamonds.',
    longDescription:
      'Constructed in 18K rose gold (Purity 75) with multi-row pavé rails framing a cushion-silhouette center cluster, set with 101 VVS–EF natural diamonds totalling 1.40 carats.',
    specs: '18K Rose Gold · 1.40 CTS (101 Diamonds, VVS–EF) · Net 4.77 g · Size 14',
    image: '/images/official/diamond-ring-22-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 3,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold', '18K White Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-ring-22-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Available via Panagal Park Salon · Published Size 14 (Resizable)',
        inStock: true,
        gallery: [
          {
            id: 'dr22-front',
            label: 'Front',
            src: '/images/official/diamond-ring-22-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/68e5dc84-83f0-439b-aaff-d5df290529a0_2031.jpg',
            alt: 'Front view of GDI11081 Cushion Lattice 18K rose gold diamond ring with wide grid band',
          },
          {
            id: 'dr22-side',
            label: 'Side',
            src: '/images/official/diamond-ring-22-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/437bf513-5ebf-4bef-9241-4e5cd6a41a57_2031-1.jpg',
            alt: 'Side elevation of GDI11081 Cushion Lattice diamond ring showing raised crown and lattice shoulders',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
      '18K White Gold': {
        metalLabel: '18K White Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Published Ring Size',
    sizeOptions: ['14 (Published Size)', '12 (Resizable)', '13 (Resizable)', '15 (Resizable)'],
    hasPublishedSizes: true,
    publishedSizeNote: 'Published at Size 14 (Resizable)',
    isResizable: true,
    weight: 'Net 4.77 g · Gross 5.05 g',
    netWeight: '4.77 g',
    grossWeight: '5.05 g',
    diamondWeight: '1.40 CTS',
    diamondCount: '101 Diamonds',
    diamondClarity: 'VVS – EF',
    certification: 'IGI Certified',
    craftHighlight: 'Four-tier open lattice band centering a cushion-profile diamond crown',
    gallery: [
      {
        id: 'dr22-front',
        label: 'Front',
        src: '/images/official/diamond-ring-22-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/68e5dc84-83f0-439b-aaff-d5df290529a0_2031.jpg',
        alt: 'Front view of GDI11081 Cushion Lattice 18K rose gold diamond ring with wide grid band',
      },
      {
        id: 'dr22-side',
        label: 'Side',
        src: '/images/official/diamond-ring-22-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/437bf513-5ebf-4bef-9241-4e5cd6a41a57_2031-1.jpg',
        alt: 'Side elevation of GDI11081 Cushion Lattice diamond ring showing raised crown and lattice shoulders',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'GDI11081' },
      { label: 'Purity & Metal', value: 'Gold · Purity 75 (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '1.40 CTS' },
      { label: 'Diamond Count', value: '101 Diamonds' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '4.77 g Net · 5.05 g Gross' },
      { label: 'Ring Size', value: 'Size 14 (Resizable)' },
      { label: 'Certification', value: 'IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-ring-17',
    slug: 'diamond-ring-17',
    productCode: 'GDI08746',
    officialName: 'Diamond Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-ring-17',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/9b7da966-9a8d-4cef-b650-0ee923ba8742_2026.jpg',
      'https://media.lalithaajewellery.com/uploads/products/97724502-465c-4a50-b515-3aad79568d29_2026-1.jpg',
    ],
    title: 'Heart-Motif Petal Diamond Ring',
    editorialTitleLines: ['Heart-Motif', 'Diamond Ring'],
    category: 'rings',
    categoryDisplay: 'Diamond Rings',
    occasions: ['engagement', 'anniversary'],
    stoneShapes: ['heart', 'marquise'],
    stoneShapeDisplay: 'Heart Cluster · 122 Diamonds',
    description: 'Exquisite heart-shaped diamond ring adorned with shimmering petal accents.',
    longDescription:
      'Set in 18K rose gold (Purity 75), a central heart-shaped cluster is surrounded by marquise-contour petal shoulders totalling 122 VVS–EF natural diamonds (1.38 carats).',
    specs: '18K Rose Gold · 1.38 CTS (122 Diamonds, VVS–EF) · Net 5.91 g · Size 14',
    image: '/images/official/diamond-ring-17-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 4,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-ring-17-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Available via Panagal Park Salon · Published Size 14 (Resizable)',
        inStock: true,
        gallery: [
          {
            id: 'dr17-front',
            label: 'Front',
            src: '/images/official/diamond-ring-17-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/9b7da966-9a8d-4cef-b650-0ee923ba8742_2026.jpg',
            alt: 'Front view of GDI08746 Heart-Motif Petal 18K rose gold diamond ring with leaf-shaped shoulder accents',
          },
          {
            id: 'dr17-side',
            label: 'Side',
            src: '/images/official/diamond-ring-17-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/97724502-465c-4a50-b515-3aad79568d29_2026-1.jpg',
            alt: 'Three-quarter profile of GDI08746 Heart-Motif Petal diamond ring showing raised basket and split shank',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Published Ring Size',
    sizeOptions: ['14 (Published Size)', '12 (Resizable)', '13 (Resizable)', '15 (Resizable)'],
    hasPublishedSizes: true,
    publishedSizeNote: 'Published at Size 14 (Resizable)',
    isResizable: true,
    weight: 'Net 5.91 g · Gross 6.19 g',
    netWeight: '5.914 g',
    grossWeight: '6.19 g',
    diamondWeight: '1.38 CTS',
    diamondCount: '122 Diamonds',
    diamondClarity: 'VVS – EF',
    certification: 'IGI Certified',
    craftHighlight: 'Heart-cluster centerpiece flanked by openwork marquise leaf shoulders',
    gallery: [
      {
        id: 'dr17-front',
        label: 'Front',
        src: '/images/official/diamond-ring-17-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/9b7da966-9a8d-4cef-b650-0ee923ba8742_2026.jpg',
        alt: 'Front view of GDI08746 Heart-Motif Petal 18K rose gold diamond ring with leaf-shaped shoulder accents',
      },
      {
        id: 'dr17-side',
        label: 'Side',
        src: '/images/official/diamond-ring-17-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/97724502-465c-4a50-b515-3aad79568d29_2026-1.jpg',
        alt: 'Three-quarter profile of GDI08746 Heart-Motif Petal diamond ring showing raised basket and split shank',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'GDI08746' },
      { label: 'Purity & Metal', value: 'Gold · Purity 75 (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '1.38 CTS' },
      { label: 'Diamond Count', value: '122 Diamonds' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '5.914 g Net · 6.19 g Gross' },
      { label: 'Ring Size', value: 'Size 14 (Resizable)' },
      { label: 'Certification', value: 'IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'platinum-band-ring-15',
    slug: 'platinum-band-ring-15',
    productCode: 'PRI0390018',
    officialName: 'Platinum Band Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/platinum/platinum-band-ring-15',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/33f27a02-9a76-440a-80ac-13cf99762383_1043-(2).jpg',
      'https://media.lalithaajewellery.com/uploads/products/33b70217-c8fc-420b-80c5-e2d8cc4a9e3b_1043-(1).jpg',
    ],
    title: 'Platinum 21-Diamond Eternity Band',
    editorialTitleLines: ['Platinum Eternity', 'Diamond Band'],
    category: 'rings',
    categoryDisplay: 'Platinum Diamond Rings',
    occasions: ['wedding', 'anniversary', 'engagement'],
    stoneShapes: ['round'],
    stoneShapeDisplay: 'Round Pavé · 21 Diamonds',
    description: '950 Platinum half-eternity band set with 21 brilliant-cut diamonds (0.19 CTS).',
    longDescription:
      'Slim comfort-fit 950 Platinum wedding and stacking band bead-set along the upper arch with 21 matched natural diamonds totalling 0.19 carats.',
    specs: '950 Platinum · 0.19 CTS (21 Diamonds) · Gross 2.21 g · Size 10',
    image: '/images/official/platinum-band-ring-15-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 5,
    defaultMetal: '950 Platinum',
    metalOptions: ['950 Platinum', '18K White Gold'],
    metalImages: {
      '950 Platinum': '/images/official/platinum-band-ring-15-1.jpg',
    },
    variants: {
      '950 Platinum': {
        metalLabel: '950 Platinum',
        purityDisplay: '95 (950 Platinum)',
        availabilityLabel: 'Available via Panagal Park Salon · Published Size 10 (Resizable)',
        inStock: true,
        gallery: [
          {
            id: 'pb15-front',
            label: 'Front',
            src: '/images/official/platinum-band-ring-15-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/33f27a02-9a76-440a-80ac-13cf99762383_1043-(2).jpg',
            alt: 'Front view of PRI0390018 950 Platinum half-eternity band with 21 round diamonds',
          },
          {
            id: 'pb15-side',
            label: 'Side',
            src: '/images/official/platinum-band-ring-15-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/33b70217-c8fc-420b-80c5-e2d8cc4a9e3b_1043-(1).jpg',
            alt: 'Three-quarter view of PRI0390018 950 Platinum diamond band showing smooth lower shank and azures',
          },
        ],
      },
      '18K White Gold': {
        metalLabel: '18K White Gold',
        purityDisplay: '18K White Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Published Ring Size',
    sizeOptions: ['10 (Published Size)', '9 (Resizable)', '11 (Resizable)', '12 (Resizable)'],
    hasPublishedSizes: true,
    publishedSizeNote: 'Published at Size 10 (Resizable)',
    isResizable: true,
    weight: 'Gross 2.21 g',
    grossWeight: '2.21 g',
    diamondWeight: '0.19 CTS',
    diamondCount: '21 Diamonds',
    certification: 'Pt950 Platinum Assured',
    craftHighlight: 'Slim low-profile platinum half-eternity rail crafted for effortless stacking',
    gallery: [
      {
        id: 'pb15-front',
        label: 'Front',
        src: '/images/official/platinum-band-ring-15-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/33f27a02-9a76-440a-80ac-13cf99762383_1043-(2).jpg',
        alt: 'Front view of PRI0390018 950 Platinum half-eternity band with 21 round diamonds',
      },
      {
        id: 'pb15-side',
        label: 'Side',
        src: '/images/official/platinum-band-ring-15-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/33b70217-c8fc-420b-80c5-e2d8cc4a9e3b_1043-(1).jpg',
        alt: 'Three-quarter view of PRI0390018 950 Platinum diamond band showing smooth lower shank and azures',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'PRI0390018' },
      { label: 'Purity & Metal', value: 'Platinum · Purity 95 (Pt950)' },
      { label: 'Diamond Weight', value: '0.19 CTS' },
      { label: 'Diamond Count', value: '21 Diamonds' },
      { label: 'Gross Weight', value: '2.21 g' },
      { label: 'Ring Size', value: 'Size 10 (Resizable)' },
      { label: 'Certification', value: 'Pt950 Hallmarked' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'platinum-band-ring-18',
    slug: 'platinum-band-ring-18',
    productCode: 'PRI0390021',
    officialName: 'Platinum Band Ring',
    sourcePageUrl: 'https://www.lalithaajewellery.com/platinum/platinum-band-ring-18',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/04898e61-e194-4e23-bea9-11b7bfc6a8a1_1046.jpg',
    ],
    title: 'Two-Tone Platinum Sculpted Band',
    editorialTitleLines: ['Two-Tone', 'Platinum Band'],
    category: 'rings',
    categoryDisplay: 'Platinum Bands',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['round'],
    stoneShapeDisplay: 'Two-Tone Pt950 & Rose Gold',
    description: 'Bold two-tone platinum and rose gold brushed band presenting modern tonal contrast.',
    longDescription:
      'Dual-metal wedding band pairing brushed 950 Platinum along the upper rail with warm 18K rose gold beneath and crisp architectural vertical grooves.',
    specs: '950 Platinum · Net 2.71 g · Gross 4.65 g · Size 19 (Single Official Angle)',
    image: '/images/official/platinum-band-ring-18-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 6,
    defaultMetal: 'Two-Tone 950 Platinum',
    metalOptions: ['Two-Tone 950 Platinum', 'Full 950 Platinum'],
    metalImages: {
      'Two-Tone 950 Platinum': '/images/official/platinum-band-ring-18-1.jpg',
    },
    variants: {
      'Two-Tone 950 Platinum': {
        metalLabel: 'Two-Tone 950 Platinum',
        purityDisplay: '95 (950 Platinum)',
        availabilityLabel: 'Available via Panagal Park Salon · Published Size 19 (Resizable)',
        inStock: true,
        gallery: [
          {
            id: 'pb18-front',
            label: 'Front',
            src: '/images/official/platinum-band-ring-18-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/04898e61-e194-4e23-bea9-11b7bfc6a8a1_1046.jpg',
            alt: 'Studio view of PRI0390021 Two-Tone 950 Platinum and rose gold grooved wedding band',
          },
        ],
      },
      'Full 950 Platinum': {
        metalLabel: 'Full 950 Platinum',
        purityDisplay: '95 (950 Platinum)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Published Ring Size',
    sizeOptions: ['19 (Published Size)', '17 (Resizable)', '18 (Resizable)', '20 (Resizable)'],
    hasPublishedSizes: true,
    publishedSizeNote: 'Published at Size 19 (Resizable)',
    isResizable: true,
    weight: 'Net 2.71 g · Gross 4.65 g',
    netWeight: '2.71 g',
    grossWeight: '4.65 g',
    certification: 'Pt950 Hallmarked',
    craftHighlight: 'Dual-tone satin brush contrasting Pt950 platinum against rose gold',
    gallery: [
      {
        id: 'pb18-front',
        label: 'Front',
        src: '/images/official/platinum-band-ring-18-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/04898e61-e194-4e23-bea9-11b7bfc6a8a1_1046.jpg',
        alt: 'Studio view of PRI0390021 Two-Tone 950 Platinum and rose gold grooved wedding band',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'PRI0390021' },
      { label: 'Purity & Metal', value: 'Platinum · Purity 95 (Two-Tone Finish)' },
      { label: 'Net Weight', value: '2.71 g' },
      { label: 'Gross Weight', value: '4.65 g' },
      { label: 'Ring Size', value: 'Size 19 (Resizable)' },
      { label: 'Certification', value: 'Pt950 Hallmarked' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'rose-gold-diamond-stud-2',
    slug: 'rose-gold-diamond-stud-2',
    productCode: 'DEA0650003',
    officialName: 'Rose Gold Diamond Stud',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/rose-gold-diamond-stud-2',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/c8b4da39-661d-4f51-bfaf-3cb4cf244575_1005.jpg',
      'https://media.lalithaajewellery.com/uploads/products/0a401878-142a-42fa-8011-aeee6d0b3a07_1005-1.jpg',
      'https://media.lalithaajewellery.com/uploads/products/29225a58-2eaa-464f-b250-9064c763023f_1005-2.jpg',
    ],
    title: 'Chevron Amethyst & Diamond Drops',
    editorialTitleLines: ['Chevron Diamond', 'Drop Studs'],
    category: 'earrings',
    categoryDisplay: 'Diamond Earrings',
    occasions: ['anniversary', 'wedding'],
    stoneShapes: ['round', 'oval'],
    stoneShapeDisplay: 'Articulated Chevron · 290 Diamonds',
    description: 'Brilliant-cut diamond chevron drops suspended beneath floral oval colour-stone tops.',
    longDescription:
      'Articulated 18KT rose gold drop studs fitted with Bombay screw backs, combining 290 VVS–EF natural diamonds (0.97 CTS) with 6 amethyst-hue oval colour stones (1.96 CTS).',
    specs: '18KT Rose Gold · 0.97 CTS Diamonds (290 pcs) + 1.96 CTS Stones · Net 8.20 g',
    image: '/images/official/rose-gold-diamond-stud-2-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 7,
    productRouteKey: 'earring',
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/rose-gold-diamond-stud-2-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon · Pair',
        inStock: true,
        gallery: [
          {
            id: 'rgs2-front',
            label: 'Front',
            src: '/images/official/rose-gold-diamond-stud-2-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/c8b4da39-661d-4f51-bfaf-3cb4cf244575_1005.jpg',
            alt: 'Front pair view of DEA0650003 18K rose gold chevron diamond drop earrings',
          },
          {
            id: 'rgs2-detail',
            label: 'Detail',
            src: '/images/official/rose-gold-diamond-stud-2-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/0a401878-142a-42fa-8011-aeee6d0b3a07_1005-1.jpg',
            alt: 'Dual front and side view of DEA0650003 earrings illustrating articulation and backing post',
          },
          {
            id: 'rgs2-side',
            label: 'Side',
            src: '/images/official/rose-gold-diamond-stud-2-3.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/29225a58-2eaa-464f-b250-9064c763023f_1005-2.jpg',
            alt: 'Side profile of DEA0650003 earrings highlighting tiered diamond bars and screw-back clasp',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Drop Length & Fit',
    sizeOptions: ['Bombay Screw Back (Standard)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Fitted with secure Bombay screw backs',
    isResizable: false,
    weight: 'Net 8.204 g · Gross 8.79 g',
    netWeight: '8.204 g',
    grossWeight: '8.79 g',
    diamondWeight: '0.97 CTS',
    diamondCount: '290 Diamonds',
    colorStoneWeight: '1.96 CTS (6 Stones)',
    diamondClarity: 'VVS – EF',
    certification: 'IGI & BIS Certified',
    craftHighlight: 'Articulated kite-shaped chevron tiers that shimmer with movement',
    gallery: [
      {
        id: 'rgs2-front',
        label: 'Front',
        src: '/images/official/rose-gold-diamond-stud-2-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/c8b4da39-661d-4f51-bfaf-3cb4cf244575_1005.jpg',
        alt: 'Front pair view of DEA0650003 18K rose gold chevron diamond drop earrings',
      },
      {
        id: 'rgs2-detail',
        label: 'Detail',
        src: '/images/official/rose-gold-diamond-stud-2-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/0a401878-142a-42fa-8011-aeee6d0b3a07_1005-1.jpg',
        alt: 'Dual front and side view of DEA0650003 earrings illustrating articulation and backing post',
      },
      {
        id: 'rgs2-side',
        label: 'Side',
        src: '/images/official/rose-gold-diamond-stud-2-3.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/29225a58-2eaa-464f-b250-9064c763023f_1005-2.jpg',
        alt: 'Side profile of DEA0650003 earrings highlighting tiered diamond bars and screw-back clasp',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DEA0650003' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '0.97 CTS (290 Diamonds)' },
      { label: 'Colour Stone', value: '1.96 CTS (6 Oval Stones)' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '8.204 g Net · 8.79 g Gross' },
      { label: 'Certification', value: 'IGI & BIS Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-drops-1',
    slug: 'diamond-drops-1',
    productCode: 'GDI02513',
    officialName: 'Diamond Drops',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-drops-1',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/1c800dd3-4194-4074-863e-ba0f3f7f4cd1_2010.jpg',
      'https://media.lalithaajewellery.com/uploads/products/ac7badd6-a6c4-4bcf-8184-1bd70bb88ddd_2010-1.jpg',
      'https://media.lalithaajewellery.com/uploads/products/0b133a0b-78d7-4966-b9a3-fb832030e681_2010-2.jpg',
    ],
    title: 'Emerald-Cut Gemstone & Diamond Drops',
    editorialTitleLines: ['Emerald & Diamond', 'Petal Drops'],
    category: 'earrings',
    categoryDisplay: 'Diamond Earrings',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['emerald', 'pear'],
    stoneShapeDisplay: 'Emerald Center · 126 Diamonds',
    description: 'Exquisite rose gold diamond drops adorned with emerald-cut gemstone centers.',
    longDescription:
      'Sculptural floral petal cluster drop earrings in 18K rose gold (Purity 75), set with 126 VVS–EF diamonds (1.15 CTS) radiating around rectangular emerald-cut colour stones (3.01 CTS).',
    specs: '18K Rose Gold · 1.15 CTS Diamonds (126 pcs) + 3.01 CTS Stones · Net 6.94 g',
    image: '/images/official/diamond-drops-1-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 8,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-drops-1-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Available via Panagal Park Salon · Pair',
        inStock: true,
        gallery: [
          {
            id: 'dd1-front',
            label: 'Front',
            src: '/images/official/diamond-drops-1-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/1c800dd3-4194-4074-863e-ba0f3f7f4cd1_2010.jpg',
            alt: 'Front view of GDI02513 18K rose gold floral diamond drops with rectangular green stones',
          },
          {
            id: 'dd1-detail',
            label: 'Detail',
            src: '/images/official/diamond-drops-1-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/ac7badd6-a6c4-4bcf-8184-1bd70bb88ddd_2010-1.jpg',
            alt: 'Front and profile pair angle of GDI02513 earrings displaying depth of petal mountings',
          },
          {
            id: 'dd1-side',
            label: 'Side',
            src: '/images/official/diamond-drops-1-3.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/0b133a0b-78d7-4966-b9a3-fb832030e681_2010-2.jpg',
            alt: 'Side elevation of GDI02513 diamond drops showing filigree gallery basket and screw post',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '75 (18K Gold)',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Earring Closure',
    sizeOptions: ['Bombay Screw Back (Standard)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Fitted with secure Bombay screw backs',
    isResizable: false,
    weight: 'Net 6.938 g · Gross 7.77 g',
    netWeight: '6.938 g',
    grossWeight: '7.77 g',
    diamondWeight: '1.15 CTS',
    diamondCount: '126 Diamonds',
    colorStoneWeight: '3.01 CTS (2 Stones)',
    diamondClarity: 'VVS – EF',
    certification: 'IGI Certified',
    craftHighlight: 'Four-prong emerald-cut center stone encircled by articulated pear clusters',
    gallery: [
      {
        id: 'dd1-front',
        label: 'Front',
        src: '/images/official/diamond-drops-1-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/1c800dd3-4194-4074-863e-ba0f3f7f4cd1_2010.jpg',
        alt: 'Front view of GDI02513 18K rose gold floral diamond drops with rectangular green stones',
      },
      {
        id: 'dd1-detail',
        label: 'Detail',
        src: '/images/official/diamond-drops-1-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/ac7badd6-a6c4-4bcf-8184-1bd70bb88ddd_2010-1.jpg',
        alt: 'Front and profile pair angle of GDI02513 earrings displaying depth of petal mountings',
      },
      {
        id: 'dd1-side',
        label: 'Side',
        src: '/images/official/diamond-drops-1-3.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/0b133a0b-78d7-4966-b9a3-fb832030e681_2010-2.jpg',
        alt: 'Side elevation of GDI02513 diamond drops showing filigree gallery basket and screw post',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'GDI02513' },
      { label: 'Purity & Metal', value: 'Gold · Purity 75 (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '1.15 CTS (126 Diamonds)' },
      { label: 'Colour Stone', value: '3.01 CTS (2 Emerald-Cut Stones)' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '6.938 g Net · 7.77 g Gross' },
      { label: 'Certification', value: 'IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'choker',
    slug: 'choker',
    productCode: 'DNE0170008',
    officialName: 'Choker',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/choker',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/aa1b20a5-bf46-4512-9435-8375c0c8ca51_1150.jpg',
      'https://media.lalithaajewellery.com/uploads/products/b16f843e-74b1-4bee-a448-04db2f7622f1_1150-1.jpg',
    ],
    title: 'Bridal Lattice Diamond & Pearl Choker',
    editorialTitleLines: ['Bridal Diamond', '& Pearl Choker'],
    category: 'necklaces',
    categoryDisplay: 'Bridal Diamond Chokers',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['pear', 'oval', 'round'],
    stoneShapeDisplay: 'Bridal Lattice · 3,184 Diamonds',
    description: 'Grand 18KT gold bridal choker micro-set with 3,184 diamonds, ruby-hue centers, and pearl drops.',
    longDescription:
      'Heirloom bridal collar in 18KT yellow gold uniting 3,184 pavé-set diamonds (15.44 CTS), oval and pear crimson colour stones (16.43 CTS), and suspended lustre pearls along a woven gold mesh back.',
    specs: '18KT Yellow Gold · 15.44 CTS (3,184 Diamonds) + 16.43 CTS Stones · Net 152.93 g',
    image: '/images/official/choker-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 9,
    productRouteKey: 'necklace',
    defaultMetal: '18K Yellow Gold',
    metalOptions: ['18K Yellow Gold', '18K Rose Gold'],
    metalImages: {
      '18K Yellow Gold': '/images/official/choker-1.jpg',
    },
    variants: {
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available for Private Bridal Viewing · Panagal Park Salon',
        inStock: true,
        gallery: [
          {
            id: 'chk-front',
            label: 'Front',
            src: '/images/official/choker-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/aa1b20a5-bf46-4512-9435-8375c0c8ca51_1150.jpg',
            alt: 'Front view of DNE0170008 Bridal Lattice 18K yellow gold diamond and pearl choker with crimson center stones',
          },
          {
            id: 'chk-side',
            label: 'Side',
            src: '/images/official/choker-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/b16f843e-74b1-4bee-a448-04db2f7622f1_1150-1.jpg',
            alt: 'Oblique side view of DNE0170008 Bridal Lattice choker showing articulated filigree curvature and pearl drops',
          },
        ],
      },
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom bridal commission',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Collar Adjustment',
    sizeOptions: ['Adjustable Gold Mesh Back'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Includes integrated adjustable gold mesh strap',
    isResizable: false,
    weight: 'Net 152.928 g · Gross 169.64 g',
    netWeight: '152.928 g',
    grossWeight: '169.64 g',
    diamondWeight: '15.44 CTS',
    diamondCount: '3,184 Diamonds',
    colorStoneWeight: '16.43 CTS (4 Stones)',
    certification: 'BIS 18KT Hallmarked',
    craftHighlight: 'Articulated scalloped filigree collar finished with hand-strung pearl drops',
    gallery: [
      {
        id: 'chk-front',
        label: 'Front',
        src: '/images/official/choker-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/aa1b20a5-bf46-4512-9435-8375c0c8ca51_1150.jpg',
        alt: 'Front view of DNE0170008 Bridal Lattice 18K yellow gold diamond and pearl choker with crimson center stones',
      },
      {
        id: 'chk-side',
        label: 'Side',
        src: '/images/official/choker-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/b16f843e-74b1-4bee-a448-04db2f7622f1_1150-1.jpg',
        alt: 'Oblique side view of DNE0170008 Bridal Lattice choker showing articulated filigree curvature and pearl drops',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DNE0170008' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Yellow Gold)' },
      { label: 'Diamond Weight', value: '15.44 CTS (3,184 Diamonds)' },
      { label: 'Colour Stones', value: '16.43 CTS (4 Stones) + Pearl Drops' },
      { label: 'Net / Gross Weight', value: '152.928 g Net · 169.64 g Gross' },
      { label: 'Fit', value: 'Adjustable woven gold mesh strap' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'rose-gold-diamond-necklace-2',
    slug: 'rose-gold-diamond-necklace-2',
    productCode: 'DNE0170007',
    officialName: 'Rose Gold Diamond Necklace',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/rose-gold-diamond-necklace-2',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/8426e3fc-50d4-4c53-875b-6ccf470e1a3a_1013.jpg',
      'https://media.lalithaajewellery.com/uploads/products/757be306-8e13-45a5-be23-8baa4df3aed8_1013-1.jpg',
    ],
    title: 'Architectural Rose Gold Diamond Collar',
    editorialTitleLines: ['Architectural', 'Diamond Collar'],
    category: 'necklaces',
    categoryDisplay: 'Diamond Necklaces',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['pear', 'marquise'],
    stoneShapeDisplay: 'Pear Fan Drop · 733 Diamonds',
    description: 'Linear ray-set rose gold diamond collar centering a pear-shaped green stone fan drop.',
    longDescription:
      'Engineered from hinged ladder-link rose gold panels set with 733 VVS–EF natural diamonds (6.74 CTS), converging at a radial fan centerpiece with a pear green gemstone (2.53 CTS).',
    specs: '18KT Rose Gold · 6.74 CTS (733 Diamonds, VVS–EF) · Net 48.43 g',
    image: '/images/official/rose-gold-diamond-necklace-2-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 10,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/rose-gold-diamond-necklace-2-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon',
        inStock: true,
        gallery: [
          {
            id: 'rgn2-front',
            label: 'Front',
            src: '/images/official/rose-gold-diamond-necklace-2-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/8426e3fc-50d4-4c53-875b-6ccf470e1a3a_1013.jpg',
            alt: 'Front view of DNE0170007 Architectural 18K rose gold diamond collar with emerald pear center drop',
          },
          {
            id: 'rgn2-side',
            label: 'Side',
            src: '/images/official/rose-gold-diamond-necklace-2-4.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/757be306-8e13-45a5-be23-8baa4df3aed8_1013-1.jpg',
            alt: 'Oblique side view of DNE0170007 Architectural diamond collar revealing structural depth',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Necklace Fit',
    sizeOptions: ['Adjustable Rose Gold Mesh Chain'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Includes integrated adjustable rose gold chain',
    isResizable: false,
    weight: 'Net 48.426 g · Gross 50.28 g',
    netWeight: '48.426 g',
    grossWeight: '50.28 g',
    diamondWeight: '6.74 CTS',
    diamondCount: '733 Diamonds',
    colorStoneWeight: '2.53 CTS (2 Stones)',
    diamondClarity: 'VVS – EF',
    certification: 'IGI & BIS Certified',
    craftHighlight: 'Articulated linear diamond louvers terminating in a fan-set pear pendant',
    gallery: [
      {
        id: 'rgn2-front',
        label: 'Front',
        src: '/images/official/rose-gold-diamond-necklace-2-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/8426e3fc-50d4-4c53-875b-6ccf470e1a3a_1013.jpg',
        alt: 'Front view of DNE0170007 Architectural 18K rose gold diamond collar with emerald pear center drop',
      },
      {
        id: 'rgn2-side',
        label: 'Side',
        src: '/images/official/rose-gold-diamond-necklace-2-4.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/757be306-8e13-45a5-be23-8baa4df3aed8_1013-1.jpg',
        alt: 'Oblique side view of DNE0170007 Architectural diamond collar revealing structural depth',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DNE0170007' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '6.74 CTS (733 Diamonds)' },
      { label: 'Colour Stones', value: '2.53 CTS (2 Stones)' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '48.426 g Net · 50.28 g Gross' },
      { label: 'Certification', value: 'IGI & BIS Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-fancy-pendant-4',
    slug: 'diamond-fancy-pendant-4',
    productCode: 'DPE0700011',
    officialName: 'Diamond Fancy Pendant',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-fancy-pendant-4',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/3472246a-9cca-4dd4-a001-07092847f71d_1143.jpg',
      'https://media.lalithaajewellery.com/uploads/products/f19e8f98-1c3d-40ef-9504-3e06276421aa_1143-1.jpg',
    ],
    title: 'Heritage Chandelier Diamond Pendant',
    editorialTitleLines: ['Heritage Chandelier', 'Diamond Pendant'],
    category: 'necklaces',
    categoryDisplay: 'Diamond Pendants',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['oval', 'pear'],
    stoneShapeDisplay: 'Chandelier Drop · 88 Diamonds',
    description: 'Artistic 18KT gold chandelier pendant set with 88 VVS–EF diamonds and vivid colour stones.',
    longDescription:
      'South-Indian inspired chandelier pendant in 18KT gold uniting 88 VVS–EF diamonds (1.02 CTS), crimson and emerald-green focal stones (3.64 CTS), and delicate gold drop beads.',
    specs: '18KT Rose Gold · 1.02 CTS (88 Diamonds, VVS–EF) · Net 11.22 g',
    image: '/images/official/diamond-fancy-pendant-4-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 11,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-fancy-pendant-4-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon',
        inStock: true,
        gallery: [
          {
            id: 'dfp4-front',
            label: 'Front',
            src: '/images/official/diamond-fancy-pendant-4-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/3472246a-9cca-4dd4-a001-07092847f71d_1143.jpg',
            alt: 'Front view of DPE0700011 Heritage Chandelier diamond pendant with emerald and ruby colour stones',
          },
          {
            id: 'dfp4-side',
            label: 'Side',
            src: '/images/official/diamond-fancy-pendant-4-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/f19e8f98-1c3d-40ef-9504-3e06276421aa_1143-1.jpg',
            alt: 'Three-quarter view of DPE0700011 Heritage Chandelier pendant showing hidden chain bail',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Chain Compatibility',
    sizeOptions: ['Hidden Bail (Pendant Only)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Compatible with 18K gold box or Singapore chains (available separately)',
    isResizable: false,
    weight: 'Net 11.218 g · Gross 12.15 g',
    netWeight: '11.218 g',
    grossWeight: '12.15 g',
    diamondWeight: '1.02 CTS',
    diamondCount: '88 Diamonds',
    colorStoneWeight: '3.64 CTS (6 Stones)',
    diamondClarity: 'VVS – EF',
    certification: 'IGI & BIS Certified',
    craftHighlight: 'Articulated side drops and gold bead tassels around multi-gem medallions',
    gallery: [
      {
        id: 'dfp4-front',
        label: 'Front',
        src: '/images/official/diamond-fancy-pendant-4-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/3472246a-9cca-4dd4-a001-07092847f71d_1143.jpg',
        alt: 'Front view of DPE0700011 Heritage Chandelier diamond pendant with emerald and ruby colour stones',
      },
      {
        id: 'dfp4-side',
        label: 'Side',
        src: '/images/official/diamond-fancy-pendant-4-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/f19e8f98-1c3d-40ef-9504-3e06276421aa_1143-1.jpg',
        alt: 'Three-quarter view of DPE0700011 Heritage Chandelier pendant showing hidden chain bail',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DPE0700011' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '1.02 CTS (88 Diamonds)' },
      { label: 'Colour Stones', value: '3.64 CTS (6 Stones)' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '11.218 g Net · 12.15 g Gross' },
      { label: 'Certification', value: 'IGI & BIS Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-bracelet-5',
    slug: 'diamond-bracelet-5',
    productCode: 'DBR0690006',
    officialName: 'Diamond Bracelet',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-bracelet-5',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/51edcd4f-0357-4601-a27b-5fdcbf66e1cf_1029.jpg',
      'https://media.lalithaajewellery.com/uploads/products/268c16c2-044f-4dfe-8245-a40a8f6291c2_1029-2.jpg',
      'https://media.lalithaajewellery.com/uploads/products/01dd4c87-daeb-490e-a6ec-4a22557471d2_1029-1.jpg',
    ],
    title: 'Box-Link Rose Gold Diamond Bracelet',
    editorialTitleLines: ['Box-Link', 'Diamond Bracelet'],
    category: 'bracelets',
    categoryDisplay: 'Diamond Bracelets',
    occasions: ['anniversary', 'wedding'],
    stoneShapes: ['round', 'emerald'],
    stoneShapeDisplay: 'Box-Link Pavé · 120 Diamonds',
    description: 'Wrap your wrist in alternating rose gold architectural links and pavé diamond bars.',
    longDescription:
      'Constructed from satin-polished 18KT rose gold block links alternating with white-rhodium pavé diamond plates containing 120 VVS–EF natural diamonds (2.48 CTS).',
    specs: '18KT Rose Gold · 2.48 CTS (120 Diamonds, VVS–EF) · Net 16.41 g',
    image: '/images/official/diamond-bracelet-5-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 12,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K White Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-bracelet-5-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon',
        inStock: true,
        gallery: [
          {
            id: 'db5-front',
            label: 'Front',
            src: '/images/official/diamond-bracelet-5-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/51edcd4f-0357-4601-a27b-5fdcbf66e1cf_1029.jpg',
            alt: 'Full-length studio view of DBR0690006 18K rose gold box-link diamond bracelet',
          },
          {
            id: 'db5-detail',
            label: 'Detail',
            src: '/images/official/diamond-bracelet-5-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/268c16c2-044f-4dfe-8245-a40a8f6291c2_1029-2.jpg',
            alt: 'Macro detail of DBR0690006 bracelet links showing twin rows of pavé diamonds',
          },
          {
            id: 'db5-side',
            label: 'Side',
            src: '/images/official/diamond-bracelet-5-3.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/01dd4c87-daeb-490e-a6ec-4a22557471d2_1029-1.jpg',
            alt: 'Side articulation view of DBR0690006 bracelet displaying hinged link thickness',
          },
        ],
      },
      '18K White Gold': {
        metalLabel: '18K White Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Wrist Fit',
    sizeOptions: ['Standard Salon Length (Custom Sizing Available)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Custom length adjustments available at our Panagal Park salon',
    isResizable: true,
    weight: 'Net 16.414 g · Gross 16.91 g',
    netWeight: '16.414 g',
    grossWeight: '16.91 g',
    diamondWeight: '2.48 CTS',
    diamondCount: '120 Diamonds',
    diamondClarity: 'VVS – EF',
    certification: 'BIS & IGI Certified',
    craftHighlight: 'Alternating rose gold stirrup links and double-row micro-pavé plaques',
    gallery: [
      {
        id: 'db5-front',
        label: 'Front',
        src: '/images/official/diamond-bracelet-5-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/51edcd4f-0357-4601-a27b-5fdcbf66e1cf_1029.jpg',
        alt: 'Full-length studio view of DBR0690006 18K rose gold box-link diamond bracelet',
      },
      {
        id: 'db5-detail',
        label: 'Detail',
        src: '/images/official/diamond-bracelet-5-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/268c16c2-044f-4dfe-8245-a40a8f6291c2_1029-2.jpg',
        alt: 'Macro detail of DBR0690006 bracelet links showing twin rows of pavé diamonds',
      },
      {
        id: 'db5-side',
        label: 'Side',
        src: '/images/official/diamond-bracelet-5-3.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/01dd4c87-daeb-490e-a6ec-4a22557471d2_1029-1.jpg',
        alt: 'Side articulation view of DBR0690006 bracelet displaying hinged link thickness',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DBR0690006' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '2.48 CTS' },
      { label: 'Diamond Count', value: '120 Diamonds' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '16.414 g Net · 16.91 g Gross' },
      { label: 'Certification', value: 'BIS & IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
  {
    id: 'diamond-fancy-bracelet-6',
    slug: 'diamond-fancy-bracelet-6',
    productCode: 'DBR0690017',
    officialName: 'Diamond Fancy Bracelet',
    sourcePageUrl: 'https://www.lalithaajewellery.com/diamond/diamond-fancy-bracelet-6',
    sourceImageUrls: [
      'https://media.lalithaajewellery.com/uploads/products/4533d107-4c84-4ead-9b09-795ffb927318_1119.jpg',
      'https://media.lalithaajewellery.com/uploads/products/baa7ebac-76bc-4f92-9a7d-8fd0b151699b_1119-1.jpg',
    ],
    title: 'Openwork Filigree Diamond Oval Bracelet',
    editorialTitleLines: ['Openwork Filigree', 'Diamond Bracelet'],
    category: 'bracelets',
    categoryDisplay: 'Diamond Bracelets',
    occasions: ['wedding', 'anniversary'],
    stoneShapes: ['oval', 'marquise', 'round'],
    stoneShapeDisplay: 'Filigree Halo · 294 Diamonds',
    description: 'Hinged oval filigree diamond bangle-bracelet crowned with an emerald-green oval stone.',
    longDescription:
      'Hinged 18KT rose and white-tone diamond bracelet woven with marquise leaf fretwork and 294 VVS–EF natural diamonds (3.53 CTS) around an oval green color stone (1.65 CTS).',
    specs: '18KT Rose Gold · 3.53 CTS (294 Diamonds, VVS–EF) · Net 21.65 g',
    image: '/images/official/diamond-fancy-bracelet-6-1.jpg',
    sectionId: 'shop-diamonds',
    featuredInAllOrder: 13,
    defaultMetal: '18K Rose Gold',
    metalOptions: ['18K Rose Gold', '18K Yellow Gold'],
    metalImages: {
      '18K Rose Gold': '/images/official/diamond-fancy-bracelet-6-1.jpg',
    },
    variants: {
      '18K Rose Gold': {
        metalLabel: '18K Rose Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Available via Panagal Park Salon',
        inStock: true,
        gallery: [
          {
            id: 'dfb6-front',
            label: 'Front',
            src: '/images/official/diamond-fancy-bracelet-6-1.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/4533d107-4c84-4ead-9b09-795ffb927318_1119.jpg',
            alt: 'Front view of DBR0690017 Openwork Filigree 18K rose gold diamond oval bracelet with green center stone',
          },
          {
            id: 'dfb6-side',
            label: 'Side',
            src: '/images/official/diamond-fancy-bracelet-6-2.jpg',
            sourceUrl:
              'https://media.lalithaajewellery.com/uploads/products/baa7ebac-76bc-4f92-9a7d-8fd0b151699b_1119-1.jpg',
            alt: 'Three-quarter profile of DBR0690017 bracelet showing side leaf filigree and hinged latch',
          },
        ],
      },
      '18K Yellow Gold': {
        metalLabel: '18K Yellow Gold',
        purityDisplay: '18KT Gold',
        availabilityLabel: 'Custom finish by salon order',
        inStock: false,
        gallery: [],
      },
    },
    sizeLabel: 'Oval Bangle Fit',
    sizeOptions: ['Hinged Oval Clasp (Standard)'],
    hasPublishedSizes: false,
    publishedSizeNote: 'Hinged spring clasp with safety catch',
    isResizable: false,
    weight: 'Net 21.654 g · Gross 22.69 g',
    netWeight: '21.654 g',
    grossWeight: '22.69 g',
    diamondWeight: '3.53 CTS',
    diamondCount: '294 Diamonds',
    colorStoneWeight: '1.65 CTS (1 Stone)',
    diamondClarity: 'VVS – EF',
    certification: 'BIS & IGI Certified',
    craftHighlight: 'Leaf-cut filigree gallery inside an oval hinged diamond bangle',
    gallery: [
      {
        id: 'dfb6-front',
        label: 'Front',
        src: '/images/official/diamond-fancy-bracelet-6-1.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/4533d107-4c84-4ead-9b09-795ffb927318_1119.jpg',
        alt: 'Front view of DBR0690017 Openwork Filigree 18K rose gold diamond oval bracelet with green center stone',
      },
      {
        id: 'dfb6-side',
        label: 'Side',
        src: '/images/official/diamond-fancy-bracelet-6-2.jpg',
        sourceUrl:
          'https://media.lalithaajewellery.com/uploads/products/baa7ebac-76bc-4f92-9a7d-8fd0b151699b_1119-1.jpg',
        alt: 'Three-quarter profile of DBR0690017 bracelet showing side leaf filigree and hinged latch',
      },
    ],
    specRows: [
      { label: 'Product Code', value: 'DBR0690017' },
      { label: 'Purity & Metal', value: 'Gold · 18KT (18K Rose Gold)' },
      { label: 'Diamond Weight', value: '3.53 CTS (294 Diamonds)' },
      { label: 'Colour Stone', value: '1.65 CTS (1 Oval Stone)' },
      { label: 'Colour & Clarity', value: 'VVS – EF' },
      { label: 'Net / Gross Weight', value: '21.654 g Net · 22.69 g Gross' },
      { label: 'Certification', value: 'BIS & IGI Certified' },
    ],
    careGuidance: LALITHAA_OFFICIAL_CARE_NOTES,
    deliveryReturnsGuidance: LALITHAA_OFFICIAL_DELIVERY_NOTES,
  },
];

export const DIAMOND_CATALOG_BY_ID: Record<string, DiamondCatalogItem> = Object.fromEntries(
  SITE_CATALOG_ENTRIES.map((item) => [item.id, item])
);

export const DIAMOND_CATALOG_BY_SLUG: Record<string, DiamondCatalogItem> = Object.fromEntries(
  SITE_CATALOG_ENTRIES.map((item) => [item.slug, item])
);

const LEGACY_SLUG_ALIASES: Record<string, string> = {
  earring: 'rose-gold-diamond-stud-2',
  'floral-diamond-earrings': 'rose-gold-diamond-stud-2',
  'diamond-drop-earring': 'rose-gold-diamond-stud-2',
  necklace: 'choker',
  'heritage-diamond-necklace': 'choker',
  'floral-diamond-choker': 'choker',
  'pear-halo-engagement-ring': 'diamond-ring-24',
  'classic-solitaire-ring': 'diamond-ring-6',
  'solitaire-ring': 'diamond-ring-6',
  'halo-engagement-rings': 'diamond-ring-22',
  'platinum-solitaire-band': 'platinum-band-ring-15',
  'bridal-pear-drop-necklace': 'rose-gold-diamond-necklace-2',
  'five-petal-diamond-pendant': 'diamond-fancy-pendant-4',
  'celestial-diamond-tennis-bracelet': 'diamond-bracelet-5',
};

export function getCatalogItemBySlugOrKey(slugOrKey: string): DiamondCatalogItem | undefined {
  const normalized = slugOrKey.trim().toLowerCase();
  const aliasedId = LEGACY_SLUG_ALIASES[normalized];
  if (aliasedId && DIAMOND_CATALOG_BY_ID[aliasedId]) {
    return DIAMOND_CATALOG_BY_ID[aliasedId];
  }
  return DIAMOND_CATALOG_BY_SLUG[slugOrKey] ?? DIAMOND_CATALOG_BY_ID[slugOrKey];
}
