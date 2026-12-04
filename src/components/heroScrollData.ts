export type HeroStageKey =
  | 'assembled'
  | 'pear'
  | 'halo'
  | 'shoulder'
  | 'finale'
  | 'box-enter'
  | 'box-close'
  | 'ribbon-tie'
  | 'gift';

export interface HeroStageMeta {
  id: HeroStageKey;
  dotIndex: number;
  shortLabel: string;
  heading: string;
  subtitle: string;
  stillSrc: string;
  stillAlt: string;
  snapProgress: number;
}

/**
 * Central timing settings for time-based 5-scene Hero playback.
 * Wheel speed, trackpad velocity, and swipe speed only request a step;
 * transitions always play at these fixed durations.
 */
export const HERO_PLAYBACK_CONFIG = {
  /** Ordinary scene transitions (0.9–1.2 s) */
  standardTransitionMs: 1050,
  /** Full multi-action gifting reveal (reassemble -> box -> seat ring -> close lid -> ribbon -> bow -> glide left) */
  giftSequenceTransitionMs: 2400,
  /** Reverse playback from settled gift box back to side-profile shoulder stones */
  giftSequenceReverseMs: 2100,
  /** Minimum idle gap (ms) before trackpad/wheel momentum counts as a fresh gesture */
  trackpadIdleGapMs: 145,
  /** Brief quiet buffer (ms) after a transition finishes before releasing Scene 5 or starting next step */
  postTransitionSettleMs: 110,
  /** Vertical touch swipe distance (CSS px) required to request one scene step */
  touchSwipeThresholdPx: 26,
  /** Minimum wheel delta magnitude per isolated click/tick to avoid palm/jitter micro-ticks */
  minWheelDeltaPx: 10,
} as const;

export function getHeroTransitionDurationMs(fromIndex: number, toIndex: number): number {
  const diff = Math.abs(toIndex - fromIndex);
  if (diff === 0) return 0;

  if (fromIndex === 3 && toIndex === 4) {
    return HERO_PLAYBACK_CONFIG.giftSequenceTransitionMs;
  }
  if (fromIndex === 4 && toIndex === 3) {
    return HERO_PLAYBACK_CONFIG.giftSequenceReverseMs;
  }
  if (diff === 1) {
    return HERO_PLAYBACK_CONFIG.standardTransitionMs;
  }

  // Multi-scene direct jump (e.g., dot navigation) scaled calmly without rushing the gift finale
  const includesGift = toIndex === 4 || fromIndex === 4;
  return includesGift
    ? Math.min(2800, HERO_PLAYBACK_CONFIG.giftSequenceTransitionMs + (diff - 1) * 180)
    : Math.min(1800, HERO_PLAYBACK_CONFIG.standardTransitionMs + (diff - 1) * 320);
}

export const HERO_STAGES: HeroStageMeta[] = [
  {
    id: 'assembled',
    dotIndex: 0,
    shortLabel: 'Diamond Jewellery',
    heading: 'Diamonds for the moments you’ll remember',
    subtitle:
      'Explore diamond rings, earrings and necklaces for celebrations and everyday wear.',
    stillSrc: '/images/hero-poster.webp',
    stillAlt:
      'Oval halo ring in yellow gold beside a silver-toned pear halo ring on champagne silk.',
    snapProgress: 0.0,
  },
  {
    id: 'pear',
    dotIndex: 1,
    shortLabel: 'Centre Diamond',
    heading: 'The Pear-Cut Diamond',
    subtitle:
      'See the pear-shaped diamond lift from its setting, revealing the details of its cut.',
    stillSrc: '/images/hero-stage-pear.webp',
    stillAlt: 'Pear-shaped centre diamond lifted above its setting.',
    snapProgress: 0.2,
  },
  {
    id: 'halo',
    dotIndex: 2,
    shortLabel: 'Diamond Halo',
    heading: 'A Halo of Diamonds',
    subtitle:
      'The small diamonds lift to reveal the settings that hold them around the centre stone.',
    stillSrc: '/images/hero-stage-halo.webp',
    stillAlt:
      'Small halo diamonds lifted above their settings around the pear-shaped centre.',
    snapProgress: 0.385,
  },
  {
    id: 'shoulder',
    dotIndex: 3,
    shortLabel: 'Band Diamonds',
    heading: 'Diamonds Along the Band',
    subtitle:
      'See how small diamonds line both sides of the band as it curves towards the centre stone.',
    stillSrc: '/images/hero-stage-shoulder.webp',
    stillAlt:
      'Side view of the ring with small diamonds raised above both sides of the band.',
    snapProgress: 0.5,
  },
  {
    id: 'gift',
    dotIndex: 4,
    shortLabel: 'Gift Box',
    heading: 'A Gift Worth Opening',
    subtitle:
      'Find diamond jewellery for a proposal, an anniversary or a surprise you’ve been waiting to share.',
    stillSrc: '/images/hero-stage-gift.webp',
    stillAlt:
      'Round navy velvet ring box wrapped in champagne satin ribbon on silk.',
    snapProgress: 0.992,
  },
];

export const GIFT_REVEAL_COPY = {
  heading: 'A Gift Worth Opening',
  subtitle:
    'Find diamond jewellery for a proposal, an anniversary or a surprise you’ve been waiting to share.',
  ctaLabel: 'Enquire on WhatsApp',
  whatsappHref:
    'https://wa.me/914428141177?text=Hello%20Lalithaa%20Jewellery%2C%20I%27d%20like%20to%20enquire%20about%20a%20diamond%20gift%20piece.',
  stillSrc: '/images/hero-stage-gift.webp',
  stillAlt: 'Navy velvet ring box tied with a champagne satin bow.',
};

export const HALO_STONE_COUNT = 26;
export const SHOULDER_STONE_COUNT = 18;

/** Target apparent outer circular box base diameter (in CSS px) across viewports */
export function computeGiftTargetBoxWidthPx(viewportWidth: number): number {
  if (viewportWidth <= 390) return 164;
  if (viewportWidth <= 768) {
    const t = (viewportWidth - 390) / (768 - 390);
    return 164 + t * (190 - 164);
  }
  if (viewportWidth <= 1280) {
    const t = (viewportWidth - 768) / (1280 - 768);
    return 190 + t * (210 - 190);
  }
  const t = Math.min(1, (viewportWidth - 1280) / (1440 - 1280));
  return 210 + t * (234 - 210);
}

export interface HeroChoreographyState {
  progress: number;
  stage: HeroStageKey;
  activeDotIndex: number;
  anchorLerp: number;
  /** 0 = left visual slot; 1 = stage center for steps 1-3 of gifting */
  showcaseCenterBlend: number;
  /** 0 = ring-craft zoom; 1 = compact box camera framing */
  giftFrameBlend: number;
  backdropOpacity: number;
  cameraAzimuthRad: number;
  cameraElevationRad: number;
  ringRollRad: number;
  pearLift: number;
  haloLifts: number[];
  shoulderLifts: number[];
  shadowOpacity: number;
  showDragControls: boolean;

  /** Gift reveal sequence controls */
  boxVisible: boolean;
  boxOpacity: number;
  boxOffsetY: number;
  ringAlignT: number;
  ringIntoBoxT: number;
  ringParentedToBox: boolean;
  ringVisible: boolean;
  lidCloseT: number;
  ribbonWrapT: number;
  bowFormT: number;
  bowTightenT: number;
  boxGlideLeftT: number;
  boxShadowOpacity: number;

  heroCopyOpacity: number;
  giftCopyRevealT: number;
  ctaVisible: boolean;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const DEG2RAD = Math.PI / 180;

export function computeHeroChoreography(rawProgress: number): HeroChoreographyState {
  const p = clamp01(rawProgress);

  let stage: HeroStageKey = 'assembled';
  let activeDotIndex = 0;
  if (p >= 0.895) {
    stage = 'gift';
    activeDotIndex = 4;
  } else if (p >= 0.82) {
    stage = 'ribbon-tie';
    activeDotIndex = 4;
  } else if (p >= 0.74) {
    stage = 'box-close';
    activeDotIndex = 4;
  } else if (p >= 0.562) {
    stage = 'box-enter';
    activeDotIndex = 4;
  } else if (p >= 0.525) {
    stage = 'finale';
    activeDotIndex = 4;
  } else if (p >= 0.40) {
    stage = 'shoulder';
    activeDotIndex = 3;
  } else if (p >= 0.24) {
    stage = 'halo';
    activeDotIndex = 2;
  } else if (p >= 0.10) {
    stage = 'pear';
    activeDotIndex = 1;
  }

  const anchorLerp = smoothstep(0.02, 0.085, p);
  const backdropOpacity = 1 - smoothstep(0.025, 0.08, p);

  const reassembleOut = smoothstep(0.505, 0.56, p);
  const activeEnvelope = 1 - reassembleOut;

  const pearLift = smoothstep(0.10, 0.195, p) * activeEnvelope;

  const haloLifts = new Array<number>(HALO_STONE_COUNT);
  for (let i = 0; i < HALO_STONE_COUNT; i++) {
    const waveStart = 0.24 + (i / Math.max(HALO_STONE_COUNT - 1, 1)) * 0.075;
    const waveEnd = waveStart + 0.055;
    haloLifts[i] = smoothstep(waveStart, waveEnd, p) * activeEnvelope;
  }

  const shoulderLifts = new Array<number>(SHOULDER_STONE_COUNT);
  for (let i = 0; i < SHOULDER_STONE_COUNT; i++) {
    const pairIndex = i % 9;
    const waveStart = 0.40 + (pairIndex / 8) * 0.05;
    const waveEnd = waveStart + 0.045;
    shoulderLifts[i] = smoothstep(waveStart, waveEnd, p) * activeEnvelope;
  }

  // Gift Step 1 (0.56..0.64): Frame open compact navy velvet box & settle briefly before ring lowers
  const giftFrameBlend = smoothstep(0.56, 0.62, p);
  const boxVisible = p >= 0.56;
  const boxOpacity = smoothstep(0.56, 0.595, p);
  const boxOffsetY = lerp(-1.25, 0.0, easeOutCubic((p - 0.56) / 0.048));

  // Gift Step 2 (0.625..0.74): Align ring with slit first, ease smoothly down into slot, settle
  const ringAlignT = smoothstep(0.62, 0.668, p);
  const ringIntoBoxT = easeOutQuart((p - 0.64) / 0.076);
  const ringParentedToBox = p >= 0.716;

  // Gift Step 3a (0.74..0.82): Close dome lid gently around rear hinge; ring safely occluded inside
  const lidCloseT = easeOutCubic((p - 0.74) / 0.08);
  const ringVisible = lidCloseT < 0.96;

  // Gift Step 3b (0.82..0.90): Wrap champagne satin ribbon snugly onto curved shell and tighten bow
  const ribbonWrapT = clamp01((p - 0.82) / 0.042);
  const bowFormT = clamp01((p - 0.852) / 0.036);
  const bowTightenT = smoothstep(0.88, 0.90, p);

  // Gift Step 4 (0.89..0.992): Glide closed box left as one object, settle, then resolve copy cleanly
  const boxGlideLeftT = smoothstep(0.89, 0.955, p);
  const showcaseCenterBlend = smoothstep(0.56, 0.615, p) * (1 - boxGlideLeftT);

  const heroCopyOpacity = 1 - smoothstep(0.54, 0.585, p);
  const giftCopyRevealT = smoothstep(0.935, 0.99, p);
  const ctaVisible = giftCopyRevealT >= 0.45;

  // Continuous camera angles synced with the 5 scenes
  let azDeg = 14.7;
  let elDeg = 45.4;

  if (p < 0.24) {
    const t = smoothstep(0.04, 0.19, p);
    azDeg = lerp(14.7, 24.0, t);
    elDeg = lerp(45.4, 35.0, t);
  } else if (p < 0.395) {
    const t = smoothstep(0.24, 0.36, p);
    azDeg = lerp(24.0, -10.0, t);
    elDeg = lerp(35.0, 58.0, t);
  } else if (p < 0.505) {
    const t = smoothstep(0.395, 0.49, p);
    azDeg = lerp(-10.0, 64.0, t);
    elDeg = lerp(58.0, 28.0, t);
  } else if (p < 0.56) {
    const t = smoothstep(0.505, 0.558, p);
    azDeg = lerp(64.0, 14.7, t);
    elDeg = lerp(28.0, 45.4, t);
  } else if (p < 0.74) {
    const t = smoothstep(0.56, 0.635, p);
    azDeg = lerp(14.7, 13.5, t);
    elDeg = lerp(45.4, 24.5, t);
  } else if (p < 0.82) {
    const t = smoothstep(0.74, 0.82, p);
    azDeg = lerp(13.5, 16.5, t);
    elDeg = lerp(24.5, 22.5, t);
  } else if (p < 0.90) {
    const t = smoothstep(0.82, 0.88, p);
    azDeg = lerp(16.5, 19.0, t);
    elDeg = lerp(22.5, 26.0, t);
  } else {
    const t = smoothstep(0.88, 0.95, p);
    azDeg = lerp(19.0, 15.0, t);
    elDeg = lerp(26.0, 22.5, t);
  }

  let ringRollRad = -0.14;
  if (p < 0.505) {
    ringRollRad = lerp(-0.20, 0.0, smoothstep(0.03, 0.12, p));
  } else if (p < 0.565) {
    ringRollRad = lerp(0.0, -0.14, smoothstep(0.505, 0.56, p));
  } else {
    ringRollRad = lerp(-0.14, 0.0, ringAlignT);
  }

  const ch1ShadowOut = 1 - smoothstep(0.025, 0.08, p);
  const step4ShadowWindow =
    smoothstep(0.525, 0.555, p) * (1 - smoothstep(0.565, 0.60, p));
  const shadowOpacity = Math.max(0.78 * ch1ShadowOut, 0.72 * step4ShadowWindow);
  const boxShadowOpacity = 0.88 * smoothstep(0.57, 0.615, p);

  const showDragControls = p >= 0.545 && p <= 0.57;

  return {
    progress: p,
    stage,
    activeDotIndex,
    anchorLerp,
    showcaseCenterBlend,
    giftFrameBlend,
    backdropOpacity,
    cameraAzimuthRad: azDeg * DEG2RAD,
    cameraElevationRad: elDeg * DEG2RAD,
    ringRollRad,
    pearLift,
    haloLifts,
    shoulderLifts,
    shadowOpacity,
    showDragControls,
    boxVisible,
    boxOpacity,
    boxOffsetY,
    ringAlignT,
    ringIntoBoxT,
    ringParentedToBox,
    ringVisible,
    lidCloseT,
    ribbonWrapT,
    bowFormT,
    bowTightenT,
    boxGlideLeftT,
    boxShadowOpacity,
    heroCopyOpacity,
    giftCopyRevealT,
    ctaVisible,
  };
}
