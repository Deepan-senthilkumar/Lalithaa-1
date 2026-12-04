import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { HeroProductKey } from './JewelleryProductPage';
import type { HeroStageMetrics } from './HeroRing3DStage';
import {
  computeHeroChoreography,
  getHeroTransitionDurationMs,
  GIFT_REVEAL_COPY,
  HERO_PLAYBACK_CONFIG,
  HERO_STAGES,
  type HeroStageKey,
} from './heroScrollData';

const LazyHeroRing3DStage = lazy(() => import('./HeroRing3DStage'));

interface HeroSectionProps {
  onEnquire?: () => void;
  onOpenProduct: (key: HeroProductKey) => void;
  onShopRings?: () => void;
  onExploreCollection?: () => void;
}

const STUDIO_BG_SRC = '/images/hero-champagne-studio.jpg';
const BACKDROP_SRC = '/images/hero-backdrop.webp';
const POSTER_SRC = '/images/hero-poster.webp';
const LAST_SCENE_INDEX = HERO_STAGES.length - 1;

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ??
      probeCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function isModalOrEditableFocused(target: EventTarget | null): boolean {
  if (document.body.style.overflow === 'hidden') return true;
  if (document.querySelector('[role="dialog"]')) return true;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('#mega-menu-panel'));
}

export function HeroSection({
  onEnquire: _onEnquire,
  onOpenProduct: _onOpenProduct,
  onShopRings,
  onExploreCollection,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const backdropSlotRef = useRef<HTMLDivElement>(null);
  const backdropImgRef = useRef<HTMLDivElement>(null);
  const heroCopyPanelRef = useRef<HTMLDivElement>(null);
  const giftCopyPanelRef = useRef<HTMLDivElement>(null);
  const centerPoolRef = useRef<HTMLDivElement>(null);
  const invalidateTriggerRef = useRef<(() => void) | null>(null);

  const initialReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const scrollProgressRef = useRef(0);
  const pointerYawRef = useRef(0);
  const sceneIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const animTokenRef = useRef(0);
  const settledAtRef = useRef(0);

  // Gesture coalescing refs for wheel / trackpad inertia suppression
  const lastWheelEventAtRef = useRef(0);
  const lastWheelAbsDeltaRef = useRef(0);
  const lastConsumedDirRef = useRef(0);
  const wasBelowHeroRef = useRef(false);
  const gestureConsumedRef = useRef(false);

  // Touch swipe tracking for mobile navigation
  const touchStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startScrollY: number;
    consumed: boolean;
    horizontalCancelled: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startScrollY: 0,
    consumed: false,
    horizontalCancelled: false,
  });

  const metricsRef = useRef<HeroStageMetrics>({
    hostWidth: 1440,
    hostHeight: 765,
    slotLeft: 0,
    slotTop: 0,
    slotWidth: 797,
    slotHeight: 548,
    isMobile: false,
  });

  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    captured: boolean;
  } | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(initialReducedMotion);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [webGLSupported] = useState<boolean>(() => detectWebGLSupport());
  const [hasEnteredNearViewport, setHasEnteredNearViewport] = useState(true);
  const [isInViewport, setIsInViewport] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [uiState, setUiState] = useState<{
    stage: HeroStageKey;
    activeDotIndex: number;
    ctaVisible: boolean;
    showDragControls: boolean;
    pearLift: number;
    haloLift: number;
    shoulderLift: number;
    boxVisible: boolean;
    ringIntoBox: number;
    lidClose: number;
    ribbonWrap: number;
    bowForm: number;
    giftReveal: number;
  }>(() => ({
    stage: 'assembled',
    activeDotIndex: 0,
    ctaVisible: false,
    showDragControls: false,
    pearLift: 0,
    haloLift: 0,
    shoulderLift: 0,
    boxVisible: false,
    ringIntoBox: 0,
    lidClose: 0,
    ribbonWrap: 0,
    bowForm: 0,
    giftReveal: 0,
  }));

  // Crossfade copy cleanly while holding text height stable
  const [copyTransition, setCopyTransition] = useState<{
    current: HeroStageKey;
    previous: HeroStageKey | null;
    fadingIn: boolean;
  }>({
    current: 'assembled',
    previous: null,
    fadingIn: true,
  });

  const currentCopyRef = useRef<HeroStageKey>('assembled');
  const fadeRaf1Ref = useRef<number | null>(null);
  const fadeRaf2Ref = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const nextStage: HeroStageKey =
      uiState.stage === 'pear' ||
      uiState.stage === 'halo' ||
      uiState.stage === 'shoulder'
        ? uiState.stage
        : 'assembled';
    if (nextStage === currentCopyRef.current) return;

    const prevStage = currentCopyRef.current;
    currentCopyRef.current = nextStage;

    if (fadeRaf1Ref.current !== null) cancelAnimationFrame(fadeRaf1Ref.current);
    if (fadeRaf2Ref.current !== null) cancelAnimationFrame(fadeRaf2Ref.current);
    if (fadeTimerRef.current !== null) clearTimeout(fadeTimerRef.current);

    if (prefersReducedMotion) {
      setCopyTransition({ current: nextStage, previous: null, fadingIn: true });
      return;
    }

    setCopyTransition({ current: nextStage, previous: prevStage, fadingIn: false });
    fadeRaf1Ref.current = requestAnimationFrame(() => {
      fadeRaf2Ref.current = requestAnimationFrame(() => {
        setCopyTransition((s) =>
          s.current === nextStage ? { ...s, fadingIn: true } : s
        );
      });
    });
    fadeTimerRef.current = window.setTimeout(() => {
      setCopyTransition((s) =>
        s.current === nextStage ? { current: nextStage, previous: null, fadingIn: true } : s
      );
    }, 220);
  }, [uiState.stage, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (fadeRaf1Ref.current !== null) cancelAnimationFrame(fadeRaf1Ref.current);
      if (fadeRaf2Ref.current !== null) cancelAnimationFrame(fadeRaf2Ref.current);
      if (fadeTimerRef.current !== null) clearTimeout(fadeTimerRef.current);
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      setPrefersReducedMotion(Boolean(mq?.matches));
    };
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    mq?.addEventListener('change', onMotionChange);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq?.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const hostEl = canvasHostRef.current;
    const slotEl = backdropSlotRef.current;
    if (!hostEl || !slotEl || typeof window === 'undefined') return;

    const syncMetrics = () => {
      const hRect = hostEl.getBoundingClientRect();
      const sRect = slotEl.getBoundingClientRect();
      metricsRef.current = {
        hostWidth: hRect.width,
        hostHeight: hRect.height,
        slotLeft: sRect.left - hRect.left,
        slotTop: sRect.top - hRect.top,
        slotWidth: sRect.width,
        slotHeight: sRect.height,
        isMobile: window.innerWidth < 768,
      };
      invalidateTriggerRef.current?.();
    };

    syncMetrics();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncMetrics);
      ro.observe(hostEl);
      ro.observe(slotEl);
    }
    window.addEventListener('resize', syncMetrics, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncMetrics);
    };
  }, []);

  useEffect(() => {
    const heroEl = sectionRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') {
      setHasEnteredNearViewport(true);
      setIsInViewport(true);
      return;
    }

    const activeObserver = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.01 }
    );

    activeObserver.observe(heroEl);
    return () => {
      activeObserver.disconnect();
    };
  }, []);

  const applyProgressState = useCallback(
    (p: number, settledSceneIndex?: number) => {
      const clamped = Math.min(1, Math.max(0, p));
      scrollProgressRef.current = clamped;

      const chor = computeHeroChoreography(clamped);

      if (backdropImgRef.current) {
        backdropImgRef.current.style.opacity = String(chor.backdropOpacity);
      }
      if (centerPoolRef.current) {
        centerPoolRef.current.style.opacity =
          prefersReducedMotion && settledSceneIndex === LAST_SCENE_INDEX
            ? '0.8'
            : prefersReducedMotion
            ? '0'
            : String(chor.boxGlideLeftT * 0.85);
      }
      if (heroCopyPanelRef.current) {
        heroCopyPanelRef.current.style.opacity = String(
          prefersReducedMotion && settledSceneIndex === LAST_SCENE_INDEX
            ? 0
            : chor.heroCopyOpacity
        );
      }
      if (giftCopyPanelRef.current) {
        const gOp =
          prefersReducedMotion && settledSceneIndex === LAST_SCENE_INDEX
            ? 1
            : prefersReducedMotion
            ? 0
            : chor.giftCopyRevealT;
        const gDy = prefersReducedMotion ? 0 : Math.round((1 - gOp) * 160) / 10;
        giftCopyPanelRef.current.style.opacity = String(gOp);
        giftCopyPanelRef.current.style.transform = `translate3d(0, ${gDy}px, 0)`;
      }

      if (!chor.showDragControls && pointerYawRef.current !== 0) {
        pointerYawRef.current = 0;
        setHasInteracted(false);
        setIsDragging(false);
      }
      invalidateTriggerRef.current?.();

      const haloMax = chor.haloLifts.length > 0 ? Math.max(...chor.haloLifts) : 0;
      const shoulderMax =
        chor.shoulderLifts.length > 0 ? Math.max(...chor.shoulderLifts) : 0;

      const isSettledGift = settledSceneIndex === LAST_SCENE_INDEX;
      const qPear = Math.round(chor.pearLift * 100) / 100;
      const qHalo = Math.round(haloMax * 100) / 100;
      const qShoulder = Math.round(shoulderMax * 100) / 100;
      const qRingBox = Math.round(chor.ringIntoBoxT * 100) / 100;
      const qLid = Math.round(chor.lidCloseT * 100) / 100;
      const qRibbon = Math.round(chor.ribbonWrapT * 100) / 100;
      const qBow = Math.round(chor.bowFormT * 100) / 100;
      const qGift = isSettledGift ? 1 : Math.round(chor.giftCopyRevealT * 100) / 100;

      setUiState((prev) => {
        const nextDot =
          settledSceneIndex !== undefined
            ? HERO_STAGES[settledSceneIndex].dotIndex
            : chor.activeDotIndex;
        const nextStage =
          settledSceneIndex !== undefined
            ? HERO_STAGES[settledSceneIndex].id
            : chor.stage;
        const nextCta = isSettledGift || chor.ctaVisible;

        if (
          prev.stage === nextStage &&
          prev.activeDotIndex === nextDot &&
          prev.ctaVisible === nextCta &&
          prev.showDragControls === chor.showDragControls &&
          prev.boxVisible === chor.boxVisible &&
          Math.abs(prev.pearLift - qPear) < 0.04 &&
          Math.abs(prev.haloLift - qHalo) < 0.04 &&
          Math.abs(prev.shoulderLift - qShoulder) < 0.04 &&
          Math.abs(prev.ringIntoBox - qRingBox) < 0.04 &&
          Math.abs(prev.lidClose - qLid) < 0.04 &&
          Math.abs(prev.ribbonWrap - qRibbon) < 0.04 &&
          Math.abs(prev.bowForm - qBow) < 0.04 &&
          Math.abs(prev.giftReveal - qGift) < 0.04
        ) {
          return prev;
        }

        return {
          stage: nextStage,
          activeDotIndex: nextDot,
          ctaVisible: nextCta,
          showDragControls: chor.showDragControls,
          pearLift: qPear,
          haloLift: qHalo,
          shoulderLift: qShoulder,
          boxVisible: chor.boxVisible,
          ringIntoBox: qRingBox,
          lidClose: qLid,
          ribbonWrap: qRibbon,
          bowForm: qBow,
          giftReveal: qGift,
        };
      });
    },
    [prefersReducedMotion]
  );

  // Sync visual DOM refs on initial mount
  useEffect(() => {
    applyProgressState(scrollProgressRef.current, sceneIndexRef.current);
  }, [applyProgressState]);

  /**
   * Play a single fixed-duration transition between settled scene stops.
   * Never speeds up on fast wheel flicks or restarts mid-flight.
   */
  const playToScene = useCallback(
    (targetIndex: number, opts?: { instant?: boolean }) => {
      const clampedTarget = Math.max(0, Math.min(LAST_SCENE_INDEX, targetIndex));
      if (isAnimatingRef.current && !opts?.instant) {
        return;
      }

      const fromIndex = sceneIndexRef.current;
      if (fromIndex === clampedTarget && !isAnimatingRef.current) {
        return;
      }

      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      const endProgress = HERO_STAGES[clampedTarget].snapProgress;
      const durationMs =
        opts?.instant || prefersReducedMotion
          ? 0
          : getHeroTransitionDurationMs(fromIndex, clampedTarget);

      if (durationMs <= 0) {
        ++animTokenRef.current;
        sceneIndexRef.current = clampedTarget;
        isAnimatingRef.current = false;
        settledAtRef.current = performance.now();
        setActiveSceneIndex(clampedTarget);
        setIsTransitioning(false);
        applyProgressState(endProgress, clampedTarget);
        return;
      }

      const startProgress = scrollProgressRef.current;
      let startTime: number | null = null;
      const token = ++animTokenRef.current;

      isAnimatingRef.current = true;
      setIsTransitioning(true);

      const step = (now: number) => {
        if (animTokenRef.current !== token) return;
        if (startTime === null) {
          startTime = now;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, Math.max(0, elapsed / durationMs));
        const nextProgress = startProgress + (endProgress - startProgress) * t;

        if (t < 1) {
          applyProgressState(nextProgress);
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          sceneIndexRef.current = clampedTarget;
          isAnimatingRef.current = false;
          settledAtRef.current = performance.now();
          setActiveSceneIndex(clampedTarget);
          setIsTransitioning(false);
          applyProgressState(endProgress, clampedTarget);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [applyProgressState, prefersReducedMotion]
  );

  // Listen to explicit reset events when visitor clicks brand logo / Home / New Arrivals
  useEffect(() => {
    const onResetHero = () => {
      playToScene(0, { instant: true });
    };
    window.addEventListener('lalithaa:hero-reset', onResetHero);
    return () => window.removeEventListener('lalithaa:hero-reset', onResetHero);
  }, [playToScene]);

  // Unified Wheel, Touch & Keyboard Controller scoped to the opening 5-scene Hero when docked at top
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      if (window.scrollY > 6) {
        wasBelowHeroRef.current = true;
      }
    };

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const absDy = Math.abs(e.deltaY);
      const dt = now - lastWheelEventAtRef.current;
      const prevAbs = lastWheelAbsDeltaRef.current;

      lastWheelEventAtRef.current = now;
      lastWheelAbsDeltaRef.current = absDy;

      // Never interfere with scrollable lower sections or open modals/drawers
      if (isModalOrEditableFocused(e.target) || window.scrollY > 6) {
        if (window.scrollY > 6) {
          wasBelowHeroRef.current = true;
        }
        return;
      }

      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      if (dir === 0) return;

      // When returning to top via continuous scroll inertia from lower sections,
      // absorb the residual momentum tail on Scene 5 before reversing scenes.
      if (wasBelowHeroRef.current) {
        wasBelowHeroRef.current = false;
        if (dt < HERO_PLAYBACK_CONFIG.trackpadIdleGapMs) {
          gestureConsumedRef.current = true;
          lastConsumedDirRef.current = dir;
          settledAtRef.current = now;
        }
      }

      // Drop any events while a transition is in progress — never queue or accelerate
      if (isAnimatingRef.current) {
        e.preventDefault();
        gestureConsumedRef.current = true;
        lastConsumedDirRef.current = dir;
        return;
      }

      // Reset gesture lock after an idle gap (defeats trackpad inertia tail),
      // an intentional direction reversal past settle cooldown, or a clear fresh spike.
      // Guard against frame-stalled decaying tail ticks right after settle.
      const pastCooldown =
        now - settledAtRef.current >= HERO_PLAYBACK_CONFIG.postTransitionSettleMs;
      if (gestureConsumedRef.current) {
        const isDecayingTail =
          now - settledAtRef.current < 450 &&
          dir === lastConsumedDirRef.current &&
          absDy <= 12 &&
          absDy <= prevAbs;
        const idleReset = dt >= HERO_PLAYBACK_CONFIG.trackpadIdleGapMs && !isDecayingTail;
        const directionReversed =
          pastCooldown &&
          lastConsumedDirRef.current !== 0 &&
          dir !== lastConsumedDirRef.current &&
          absDy >= 14;
        const deliberateSpike =
          pastCooldown && absDy >= 22 && absDy > Math.max(12, prevAbs * 2.4);
        if (idleReset || directionReversed || deliberateSpike) {
          gestureConsumedRef.current = false;
        }
      }

      // Suppress residual inertia from the gesture that just completed Scene 5 before releasing
      if (gestureConsumedRef.current || !pastCooldown) {
        if ((dir > 0 && sceneIndexRef.current <= LAST_SCENE_INDEX) || dir < 0) {
          // If still within same momentum stream on Scene 5, keep Hero docked momentarily
          if (!(sceneIndexRef.current === LAST_SCENE_INDEX && dir > 0 && pastCooldown && dt >= HERO_PLAYBACK_CONFIG.trackpadIdleGapMs)) {
            e.preventDefault();
            return;
          }
        }
      }

      if (absDy < HERO_PLAYBACK_CONFIG.minWheelDeltaPx) {
        if (sceneIndexRef.current < LAST_SCENE_INDEX || dir < 0) {
          e.preventDefault();
        }
        return;
      }

      if (dir > 0) {
        if (sceneIndexRef.current < LAST_SCENE_INDEX) {
          e.preventDefault();
          gestureConsumedRef.current = true;
          lastConsumedDirRef.current = 1;
          playToScene(sceneIndexRef.current + 1);
          return;
        }
        // Scene 5 settled and cooldown + gesture gap passed: allow normal scroll into Shop by Occasion
        return;
      }

      // Backward (dir < 0)
      if (sceneIndexRef.current > 0) {
        e.preventDefault();
        gestureConsumedRef.current = true;
        lastConsumedDirRef.current = -1;
        playToScene(sceneIndexRef.current - 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (isModalOrEditableFocused(e.target) || window.scrollY > 6) {
        touchStateRef.current.active = false;
        return;
      }
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('[data-hero-skip="true"]')
      ) {
        touchStateRef.current.active = false;
        return;
      }
      const touch = e.touches[0];
      touchStateRef.current = {
        active: true,
        startX: touch.clientX,
        startY: touch.clientY,
        startScrollY: window.scrollY,
        consumed: false,
        horizontalCancelled: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const ts = touchStateRef.current;
      if (!ts.active || ts.startScrollY > 6 || isModalOrEditableFocused(e.target)) {
        return;
      }
      if (e.touches.length !== 1) return;

      const touch = e.touches[0];
      const dy = ts.startY - touch.clientY; // positive = swipe up (forward)
      const dx = touch.clientX - ts.startX;

      if (!ts.consumed && Math.abs(dx) > Math.abs(dy) * 1.1 && Math.abs(dx) > 10) {
        ts.horizontalCancelled = true;
        return;
      }
      if (ts.horizontalCancelled) return;

      const dir = dy > 0 ? 1 : dy < 0 ? -1 : 0;
      if (dir === 0) return;

      // Once Scene 5 has settled, allow normal forward touch swipe straight into Shop by Occasion
      if (
        !isAnimatingRef.current &&
        sceneIndexRef.current === LAST_SCENE_INDEX &&
        dir > 0 &&
        !ts.consumed
      ) {
        return;
      }

      // Allow normal pull-to-refresh at Scene 1 upward swipe
      if (!isAnimatingRef.current && sceneIndexRef.current === 0 && dir < 0) {
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      if (isAnimatingRef.current || ts.consumed) {
        return;
      }

      const now = performance.now();
      if (now - settledAtRef.current < HERO_PLAYBACK_CONFIG.postTransitionSettleMs) {
        return;
      }

      if (Math.abs(dy) >= HERO_PLAYBACK_CONFIG.touchSwipeThresholdPx) {
        ts.consumed = true;
        const target = sceneIndexRef.current + dir;
        if (target >= 0 && target <= LAST_SCENE_INDEX) {
          playToScene(target);
        }
      }
    };

    const onTouchEnd = () => {
      touchStateRef.current.active = false;
    };

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (isModalOrEditableFocused(e.target) || window.scrollY > 6) {
        return;
      }

      // Do not intercept Enter/Space when focused on interactive buttons or links
      const targetEl = e.target instanceof HTMLElement ? e.target : null;
      const isInteractiveControl = Boolean(targetEl?.closest('button, a, [role="tab"]'));

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !isInteractiveControl)) {
        if (isAnimatingRef.current) {
          e.preventDefault();
          return;
        }
        if (sceneIndexRef.current < LAST_SCENE_INDEX) {
          e.preventDefault();
          playToScene(sceneIndexRef.current + 1);
        }
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (isAnimatingRef.current) {
          e.preventDefault();
          return;
        }
        if (sceneIndexRef.current > 0) {
          e.preventDefault();
          playToScene(sceneIndexRef.current - 1);
        }
        return;
      }

      if (e.key === 'Home' && !isInteractiveControl) {
        e.preventDefault();
        playToScene(0);
        return;
      }

      if (e.key === 'End' && !isInteractiveControl && sceneIndexRef.current < LAST_SCENE_INDEX) {
        e.preventDefault();
        playToScene(LAST_SCENE_INDEX);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [playToScene]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
    invalidateTriggerRef.current?.();
  }, []);

  const handleSceneError = useCallback(() => {
    setSceneFailed(true);
    setSceneReady(false);
  }, []);

  const useKeyframeStillsMode =
    prefersReducedMotion || sceneFailed || !webGLSupported;
  const shouldMount3D = !useKeyframeStillsMode && hasEnteredNearViewport;
  const showInteractive3D = !useKeyframeStillsMode && sceneReady && !sceneFailed;
  const canRotateFinale = showInteractive3D && uiState.showDragControls;

  const handleSkipToCollections = () => {
    // Settle Hero cleanly at Scene 5 so scrolling back up starts from finished Gift Finale
    playToScene(LAST_SCENE_INDEX, { instant: true });
    const target =
      document.getElementById('shop-diamonds') ?? document.getElementById('stone-shape');
    if (target) {
      const headerEl = document.querySelector('header');
      const headerH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 135;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - (headerH + 16));
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!canRotateFinale) return;
    dragSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      captured: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId || !canRotateFinale) return;

    if (!session.captured) {
      const dx = Math.abs(e.clientX - session.startX);
      const dy = Math.abs(e.clientY - session.startY);
      if (dx < 6 && dy < 6) return;

      if (dy > dx * 1.15) {
        dragSessionRef.current = null;
        return;
      }

      session.captured = true;
      session.lastX = e.clientX;
      setIsDragging(true);
      setHasInteracted(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      return;
    }

    const deltaX = e.clientX - session.lastX;
    session.lastX = e.clientX;
    pointerYawRef.current += deltaX * 0.011;
    invalidateTriggerRef.current?.();
  };

  const endDragSession = (e: PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (session?.captured && e.currentTarget.hasPointerCapture?.(session.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(session.pointerId);
      } catch {
        // Ignore
      }
    }
    dragSessionRef.current = null;
    setIsDragging(false);
  };

  const stepRotate = (radians: number) => {
    if (!canRotateFinale) return;
    setHasInteracted(true);
    pointerYawRef.current += radians;
    invalidateTriggerRef.current?.();
  };

  const resetRotation = () => {
    pointerYawRef.current = 0;
    invalidateTriggerRef.current?.();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!canRotateFinale) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepRotate(0.24);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepRotate(-0.24);
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      resetRotation();
    }
  };

  const handleExploreCollection = () => {
    if (onExploreCollection) {
      onExploreCollection();
      return;
    }
    if (onShopRings) {
      onShopRings();
      return;
    }
    const targetEl = document.getElementById('shop-diamonds');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const effectiveFallbackStage: HeroStageKey = prefersReducedMotion
    ? HERO_STAGES[activeSceneIndex]?.id ?? 'assembled'
    : uiState.stage;

  const activeStageMeta =
    HERO_STAGES.find((s) => s.id === copyTransition.current) ?? HERO_STAGES[0];
  const fallbackStillMeta =
    HERO_STAGES.find((s) => s.id === effectiveFallbackStage) ?? HERO_STAGES[0];
  const previousStageMeta = copyTransition.previous
    ? HERO_STAGES.find((s) => s.id === copyTransition.previous) ?? null
    : null;
  const isGiftRevealFocused = prefersReducedMotion
    ? activeSceneIndex === LAST_SCENE_INDEX
    : uiState.giftReveal >= 0.4;

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      data-hero-3d-ready={showInteractive3D ? 'true' : 'false'}
      data-hero-3d-fallback={sceneFailed || !webGLSupported ? 'true' : 'false'}
      data-hero-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-hero-scene={String(activeSceneIndex)}
      data-hero-animating={isTransitioning ? 'true' : 'false'}
      data-hero-stage={prefersReducedMotion ? effectiveFallbackStage : uiState.stage}
      data-hero-pear={String(uiState.pearLift)}
      data-hero-halo={String(uiState.haloLift)}
      data-hero-shoulder={String(uiState.shoulderLift)}
      data-hero-box-visible={uiState.boxVisible ? 'true' : 'false'}
      data-hero-ring-in-box={String(uiState.ringIntoBox)}
      data-hero-lid-close={String(uiState.lidClose)}
      data-hero-ribbon-wrap={String(uiState.ribbonWrap)}
      data-hero-bow-form={String(uiState.bowForm)}
      data-hero-gift-reveal={String(uiState.giftReveal)}
      data-hero-cta-visible={uiState.ctaVisible ? 'true' : 'false'}
      data-hero-drag-visible={canRotateFinale ? 'true' : 'false'}
      style={{
        height: 'calc(100svh - var(--header-height, 135px))',
      }}
      className="relative w-full min-h-[460px] md:min-h-[480px] bg-[#F6EFE4] text-[#0E1B38] select-none overflow-hidden"
    >
      {/* Active Viewport-Fitted Animation Canvas Stage */}
      <div
        ref={canvasHostRef}
        className="relative w-full h-full overflow-hidden flex items-start md:items-center bg-[#F6EFE4]"
      >
        {/* Layer 1: Continuous Desktop Warm Champagne Plaster Base (#E9D9C8 shade -> #F6EFE4 quiet ivory) */}
        <div
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(106deg, #E9D9C8 0%, #EFE2D2 26%, #F6EFE4 56%, #F6EFE4 100%)',
          }}
          className="hidden md:block absolute inset-0 pointer-events-none select-none z-[0]"
        />

        {/* Layer 2: Fixed Matte Champagne Plaster Texture Asset (faded out across right typography zone) */}
        <img
          src={STUDIO_BG_SRC}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          style={{
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.84) 42%, rgba(0,0,0,0.32) 64%, transparent 86%)',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.84) 42%, rgba(0,0,0,0.32) 64%, transparent 86%)',
          }}
          className="hidden md:block absolute inset-0 w-full h-full object-cover object-center opacity-[0.68] pointer-events-none select-none z-[1]"
        />

        {/* Layer 3: Fixed Broad Curved Window Shadow Grazing Left Edge + Restrained Pool Behind Jewellery */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 68% 84% at 28% 53%, rgba(252,247,239,0.56) 0%, rgba(246,239,228,0.16) 50%, rgba(222,201,180,0.22) 76%, rgba(233,217,200,0.28) 100%)',
            WebkitMaskImage:
              'linear-gradient(90deg, #000 0%, #000 48%, transparent 74%)',
            maskImage:
              'linear-gradient(90deg, #000 0%, #000 48%, transparent 74%)',
          }}
          className="hidden md:block absolute inset-0 pointer-events-none select-none z-[2]"
        />

        {/* Luminous Warm Studio Separation Halo Behind Resting Gift Box Silhouette */}
        <div
          ref={centerPoolRef}
          aria-hidden="true"
          style={{
            opacity: 0,
            background:
              'radial-gradient(closest-side, rgba(254,250,244,0.68) 0%, rgba(246,239,228,0.22) 56%, rgba(246,239,228,0) 100%)',
          }}
          className="hidden md:block absolute left-[27%] top-[53%] -translate-x-1/2 -translate-y-1/2 w-[420px] h-[340px] pointer-events-none select-none z-[3]"
        />

        {/* Continuous 3D Canvas overlay */}
        {shouldMount3D && (
          <div
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full z-[10] pointer-events-none transition-opacity ease-out duration-300 ${
              showInteractive3D ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Suspense fallback={null}>
              <LazyHeroRing3DStage
                scrollProgressRef={scrollProgressRef}
                pointerYawRef={pointerYawRef}
                metricsRef={metricsRef}
                invalidateTriggerRef={invalidateTriggerRef}
                prefersReducedMotion={prefersReducedMotion}
                isInViewport={isInViewport}
                isMobileViewport={isMobileViewport}
                onSceneReady={handleSceneReady}
                onSceneError={handleSceneError}
              />
            </Suspense>
          </div>
        )}

        <div className="relative w-full max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-[1.24fr_1fr] items-center">
          {/* Left / Top Ring Showcase Slot */}
          <div className="relative w-full flex items-center justify-center md:justify-start">
            <div
              ref={backdropSlotRef}
              role="region"
              tabIndex={canRotateFinale ? 0 : -1}
              aria-roledescription={
                canRotateFinale ? 'interactive 3D jewellery showcase' : undefined
              }
              aria-label={
                canRotateFinale
                  ? 'Pear halo engagement ring. Drag horizontally or use the left and right arrow keys to rotate.'
                  : isGiftRevealFocused
                  ? useKeyframeStillsMode
                    ? fallbackStillMeta.stillAlt
                    : GIFT_REVEAL_COPY.stillAlt
                  : activeStageMeta.stillAlt
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDragSession}
              onPointerCancel={endDragSession}
              onKeyDown={handleKeyDown}
              style={{ touchAction: 'pan-y' }}
              className={`relative w-full max-w-[939px] aspect-[4/3] md:aspect-[939/646] min-h-[240px] max-h-[275px] md:max-h-none md:min-h-0 overflow-hidden focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#B8925A]/75 ${
                canRotateFinale
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-default'
              }`}
            >
              {/* Mobile Top Lit Champagne Studio Pool centred squarely behind ring */}
              <div
                aria-hidden="true"
                className="md:hidden absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#E9D9C8] z-[2]"
              >
                <img
                  src={STUDIO_BG_SRC}
                  alt=""
                  loading="eager"
                  decoding="sync"
                  style={{
                    width: '215%',
                    maxWidth: 'none',
                    height: 'auto',
                    aspectRatio: '16 / 9',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-35%, -47%)',
                  }}
                  className="absolute opacity-80 pointer-events-none select-none"
                />
                <div
                  style={{
                    background:
                      'radial-gradient(circle 66% at 50% 48%, rgba(252,247,239,0.44) 0%, rgba(246,239,228,0.08) 58%, rgba(233,217,200,0.28) 100%)',
                  }}
                  className="absolute inset-0 pointer-events-none"
                />
              </div>
              <div
                aria-hidden="true"
                className="md:hidden absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-transparent to-[#F6EFE4] pointer-events-none z-[3]"
              />

              {/* Chapter 1 Champagne + Gold Oval Ring Intro Backdrop */}
              {!useKeyframeStillsMode && (
                <div
                  ref={backdropImgRef}
                  className="absolute inset-0 w-full h-full pointer-events-none select-none z-[4]"
                >
                  <img
                    src={BACKDROP_SRC}
                    alt=""
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(90deg, #000 0%, #000 66%, transparent 98%), linear-gradient(180deg, #000 0%, #000 76%, transparent 99%)',
                      WebkitMaskComposite: 'source-in',
                      maskImage:
                        'linear-gradient(90deg, #000 0%, #000 66%, transparent 98%), linear-gradient(180deg, #000 0%, #000 76%, transparent 99%)',
                      maskComposite: 'intersect',
                    }}
                    className="w-full h-full object-fill block"
                  />
                </div>
              )}

              {/* Matched Static Keyframe Stills for Reduced Motion & WebGL Fallback */}
              {useKeyframeStillsMode && (
                <img
                  key={fallbackStillMeta.id}
                  src={fallbackStillMeta.stillSrc}
                  alt={fallbackStillMeta.stillAlt}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith(POSTER_SRC)) {
                      img.src = POSTER_SRC;
                    }
                  }}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  style={
                    effectiveFallbackStage === 'gift'
                      ? undefined
                      : {
                          WebkitMaskImage:
                            'linear-gradient(90deg, #000 0%, #000 78%, transparent 99%), linear-gradient(180deg, #000 0%, #000 80%, transparent 99%)',
                          WebkitMaskComposite: 'source-in',
                          maskImage:
                            'linear-gradient(90deg, #000 0%, #000 78%, transparent 99%), linear-gradient(180deg, #000 0%, #000 80%, transparent 99%)',
                          maskComposite: 'intersect',
                        }
                  }
                  className="absolute inset-0 w-full h-full pointer-events-none select-none z-[20] opacity-100 object-cover object-center transition-opacity duration-150"
                />
              )}

              {canRotateFinale && (
                <div
                  data-hero-orbit-controls="true"
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex absolute bottom-2.5 right-3 sm:bottom-4 sm:right-5 z-[30] items-center gap-0.5 sm:gap-1 rounded-full border border-[#DFCEB8] bg-[#FAF4EC]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-[0_4px_14px_rgba(14,27,56,0.08)]"
                >
                  <button
                    type="button"
                    onClick={() => stepRotate(-0.32)}
                    aria-label="Rotate ring left"
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#0E1B38] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                  >
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  </button>

                  <span className="px-1 font-sans-clean text-[10.5px] tracking-wide text-[#3A3026] select-none">
                    {hasInteracted ? 'Rotate the ring' : 'Drag to rotate'}
                  </span>

                  <button
                    type="button"
                    onClick={() => stepRotate(0.32)}
                    aria-label="Rotate ring right"
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#0E1B38] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                  >
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>

                  {hasInteracted && (
                    <button
                      type="button"
                      onClick={resetRotation}
                      aria-label="Reset ring view"
                      title="Reset ring view"
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#7D5B2B] hover:bg-[#0E1B38] hover:text-[#FAF6EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right-Side Desktop / Below-Box Mobile Copy Column */}
          <div className="relative z-20 w-full bg-[#F6EFE4] md:bg-transparent px-5 sm:px-8 md:pl-5 md:pr-12 lg:pl-10 lg:pr-14 xl:px-14 pt-3 pb-12 sm:py-6 md:py-8 md:min-h-[340px] flex flex-col justify-center">
            <div className="relative max-w-[540px] min-h-[210px] sm:min-h-[230px] md:min-h-[245px]">
              {/* Layer A: Scenes 1-4 Craftsmanship Copy */}
              <div
                ref={heroCopyPanelRef}
                aria-hidden={isGiftRevealFocused}
                className={isGiftRevealFocused ? 'pointer-events-none' : ''}
              >
                <div
                  className="w-10 sm:w-12 lg:w-14 h-[1.5px] bg-[#C8A265] mb-3.5 lg:mb-4"
                  aria-hidden="true"
                />

                <div className="relative min-h-[124px] sm:min-h-[144px] md:min-h-[136px] lg:min-h-[158px] xl:min-h-[172px]">
                  {previousStageMeta && (
                    <div
                      aria-hidden="true"
                      style={{
                        transitionDuration: prefersReducedMotion ? '0ms' : '210ms',
                      }}
                      className={`absolute inset-0 transition-opacity ease-out pointer-events-none ${
                        copyTransition.fadingIn ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <p className="font-serif font-normal text-[25px] sm:text-[32px] md:text-[26px] lg:text-[36px] xl:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38] max-w-[18ch]">
                        {previousStageMeta.heading}
                      </p>
                      <p className="mt-2.5 lg:mt-3 font-sans-clean font-normal text-[13px] sm:text-[14px] md:text-[12.5px] lg:text-[14.5px] xl:text-[15.5px] leading-[1.5] text-[#283148]/90 whitespace-pre-line max-w-[38ch]">
                        {previousStageMeta.subtitle}
                      </p>
                    </div>
                  )}

                  <div
                    key={activeStageMeta.id}
                    style={{
                      transitionDuration: prefersReducedMotion ? '0ms' : '220ms',
                    }}
                    className={`relative transition-opacity ease-out ${
                      copyTransition.fadingIn ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {!isGiftRevealFocused ? (
                      <h1
                        id="hero-heading"
                        className="font-serif font-normal text-[25px] sm:text-[32px] md:text-[26px] lg:text-[36px] xl:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38] max-w-[18ch]"
                      >
                        {activeStageMeta.heading}
                      </h1>
                    ) : (
                      <p className="font-serif font-normal text-[25px] sm:text-[32px] md:text-[26px] lg:text-[36px] xl:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38] max-w-[18ch]">
                        {activeStageMeta.heading}
                      </p>
                    )}

                    <p
                      aria-live="polite"
                      className="mt-2.5 lg:mt-3 font-sans-clean font-normal text-[13px] sm:text-[14px] md:text-[12.5px] lg:text-[14.5px] xl:text-[15.5px] leading-[1.5] text-[#283148]/90 whitespace-pre-line max-w-[38ch]"
                    >
                      {activeStageMeta.subtitle}
                    </p>
                  </div>
                </div>

                {/* Scene 1 Opening CTA */}
                <div className="mt-4 lg:mt-5 h-[44px] flex items-center">
                  <button
                    type="button"
                    onClick={handleExploreCollection}
                    tabIndex={!isGiftRevealFocused && activeStageMeta.id === 'assembled' ? 0 : -1}
                    aria-hidden={isGiftRevealFocused || activeStageMeta.id !== 'assembled'}
                    data-hero-opening-cta={
                      !isGiftRevealFocused && activeStageMeta.id === 'assembled' ? 'true' : undefined
                    }
                    className={`group inline-flex items-center gap-2.5 px-5 sm:px-6 lg:px-7 py-2.5 rounded-[2px] border border-[#0E1B38] bg-[#FAF4EC]/80 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[13px] sm:text-[13.5px] md:text-[12.5px] lg:text-[13.5px] font-sans-clean font-medium tracking-[0.02em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                      !isGiftRevealFocused && activeStageMeta.id === 'assembled'
                        ? 'opacity-100 pointer-events-auto cursor-pointer'
                        : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <span>Explore Diamond Jewellery</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              {/* Layer B: Scene 5 Gift Reveal Ending */}
              <div
                ref={giftCopyPanelRef}
                aria-hidden={!isGiftRevealFocused}
                style={{
                  opacity: prefersReducedMotion && isGiftRevealFocused ? 1 : 0,
                  transform: 'translate3d(0, 0px, 0)',
                }}
                className={`absolute inset-x-0 top-0 ${
                  uiState.ctaVisible ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div
                  className="w-10 sm:w-12 lg:w-14 h-[1.5px] bg-[#C8A265] mb-3.5 lg:mb-4"
                  aria-hidden="true"
                />

                {isGiftRevealFocused ? (
                  <h1
                    id="hero-heading"
                    className="font-serif font-normal text-[25px] sm:text-[32px] md:text-[26px] lg:text-[36px] xl:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38]"
                  >
                    {GIFT_REVEAL_COPY.heading}
                  </h1>
                ) : (
                  <p className="font-serif font-normal text-[25px] sm:text-[32px] md:text-[26px] lg:text-[36px] xl:text-[42px] leading-[1.08] tracking-[-0.015em] text-[#0E1B38]">
                    {GIFT_REVEAL_COPY.heading}
                  </p>
                )}

                <p className="mt-2.5 lg:mt-3 font-sans-clean font-normal text-[13px] sm:text-[14px] md:text-[12.5px] lg:text-[14.5px] xl:text-[15.5px] leading-[1.52] text-[#283148]/90 max-w-[39ch]">
                  {GIFT_REVEAL_COPY.subtitle}
                </p>

                <div className="mt-4 lg:mt-5 h-[44px] flex items-center">
                  <a
                    href={GIFT_REVEAL_COPY.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={uiState.ctaVisible ? 0 : -1}
                    aria-hidden={!uiState.ctaVisible}
                    data-hero-engagement-cta={uiState.ctaVisible ? 'true' : undefined}
                    style={{
                      transitionDuration: prefersReducedMotion ? '0ms' : '240ms',
                    }}
                    className={`group inline-flex items-center gap-2.5 px-5 sm:px-6 lg:px-7 py-2.5 rounded-[2px] border border-[#0E1B38] bg-[#FAF4EC]/80 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[13px] sm:text-[13.5px] md:text-[12.5px] lg:text-[13.5px] font-sans-clean font-medium tracking-[0.02em] transition-all ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] ${
                      uiState.ctaVisible
                        ? 'opacity-100 pointer-events-auto cursor-pointer'
                        : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <span>{GIFT_REVEAL_COPY.ctaLabel}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop 5-Scene Progress Dots */}
        <div
          role="tablist"
          aria-label="Diamond ring showcase steps"
          className="hidden sm:flex flex-col items-center gap-2.5 absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-[30]"
        >
          {HERO_STAGES.map((item) => {
            const active = uiState.activeDotIndex === item.dotIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-label={item.shortLabel}
                aria-selected={active}
                aria-current={active ? 'step' : undefined}
                onClick={() => playToScene(item.dotIndex)}
                className="group p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38] rounded-full"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    active
                      ? 'w-2.5 h-2.5 bg-[#0E1B38]'
                      : 'w-1.5 h-1.5 bg-[#B8925A]/55 group-hover:bg-[#0E1B38]/75'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Desktop Accessible Skip Action */}
        <button
          type="button"
          data-hero-skip="true"
          onClick={handleSkipToCollections}
          className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-5 right-6 z-[30] px-3.5 py-1.5 rounded-full border border-[#C8B28E]/80 bg-[#FAF6EE]/85 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[12px] font-sans-clean font-medium tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
        >
          <span>Skip to collections</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        {/* Mobile Bottom Controls Row: 5 Scene Dots + Accessible Skip Action */}
        <div className="sm:hidden flex items-center justify-between absolute inset-x-0 bottom-3.5 px-5 z-[30]">
          <div
            role="tablist"
            aria-label="Diamond ring showcase steps"
            className="flex items-center gap-2.5"
          >
            {HERO_STAGES.map((item) => {
              const active = uiState.activeDotIndex === item.dotIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-label={item.shortLabel}
                  aria-selected={active}
                  onClick={() => playToScene(item.dotIndex)}
                  className="p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E1B38]"
                >
                  <span
                    className={`block rounded-full transition-all ${
                      active ? 'w-5 h-1.5 bg-[#0E1B38]' : 'w-1.5 h-1.5 bg-[#B8925A]/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-hero-skip="true"
            onClick={handleSkipToCollections}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C8B28E]/80 bg-[#FAF6EE]/90 hover:bg-[#0E1B38] text-[#0E1B38] hover:text-[#FAF6EE] text-[11.5px] font-sans-clean font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1B38]"
          >
            <span>Skip to collections</span>
            <ArrowDown className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
