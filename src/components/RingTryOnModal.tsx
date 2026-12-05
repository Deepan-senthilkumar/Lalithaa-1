import { useEffect, useRef, useState } from 'react';
import { Box, CameraOff, Minus, Plus, RefreshCw, X } from 'lucide-react';
import type { DiamondCatalogItem, TryOnModality } from '../data/diamondCatalog';
import type {
  RingTryOnSessionHandle,
  TryOnTrackingStatus,
} from './ring-tryon-engine';

interface RingTryOnModalProps {
  product: DiamondCatalogItem;
  selectedMetal?: string;
  onSelectMetal?: (metal: string) => void;
  onClose: () => void;
  onOpen3DViewer: () => void;
}

const MODAL_COPY: Record<
  TryOnModality,
  {
    eyebrow: string;
    guide: string;
    lost: string;
    locked: string;
    disclaimer: string;
  }
> = {
  ring: {
    eyebrow: 'On-Device Ring Try-On',
    guide: 'Hold your hand steady with the back of your hand facing the camera.',
    lost: 'Move your hand into view.',
    locked: 'Ring placed on your ring finger · Hold steady to inspect',
    disclaimer: 'Visual preview. Ring size may vary.',
  },
  bracelet: {
    eyebrow: 'On-Device Wrist Try-On',
    guide: 'Hold your wrist gently open with your forearm facing the camera.',
    lost: 'Move your hand into view.',
    locked: 'Bracelet aligned along your wrist · Turn gently to inspect',
    disclaimer: 'Visual preview. Wrist sizing may vary.',
  },
  earrings: {
    eyebrow: 'On-Device Ear Try-On',
    guide: 'Center your face gently in good light with both ears visible.',
    lost: 'Move your face into view.',
    locked: 'Earrings aligned to your earlobes · Move gently to inspect',
    disclaimer: 'Visual preview. Drop proportion may vary.',
  },
  necklace: {
    eyebrow: 'On-Device Collar Try-On',
    guide: 'Keep your chin slightly raised with your neckline clearly visible.',
    lost: 'Move your face into view.',
    locked: 'Necklace draped along your collarbone · Turn gently to inspect',
    disclaimer: 'Visual preview. Collar drape may vary.',
  },
};

function swatchFill(metalLabel: string): string {
  const m = metalLabel.toLowerCase();
  if (m.includes('rose')) return '#DFA18F';
  if (m.includes('two-tone')) return 'linear-gradient(135deg, #E3E8F0 50%, #DEB059 50%)';
  if (m.includes('yellow') || (m.includes('gold') && !m.includes('white'))) return '#DEB059';
  return '#E3E8F0';
}

export function RingTryOnModal({
  product,
  selectedMetal,
  onSelectMetal,
  onClose,
  onOpen3DViewer,
}: RingTryOnModalProps) {
  const tryOnConfig = product.tryOnConfig;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<RingTryOnSessionHandle | null>(null);

  const [status, setStatus] = useState<TryOnTrackingStatus>('initializing');
  const [isMirrored, setIsMirrored] = useState(true);
  const [canFlipCamera, setCanFlipCamera] = useState(false);
  const [activeMetal, setActiveMetal] = useState<string>(
    selectedMetal ?? product.metalOptions[0] ?? '950 Platinum'
  );
  const [activeFinger, setActiveFinger] = useState<'ring' | 'middle' | 'index'>(
    tryOnConfig?.intendedFinger ?? 'ring'
  );
  const [fitScale, setFitScale] = useState(1.0);
  const [cameraError, setCameraError] = useState<{
    code: 'permission-denied' | 'unavailable' | 'tracker-failed';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (selectedMetal) {
      setActiveMetal(selectedMetal);
      sessionRef.current?.setMetalFinish(selectedMetal);
    }
  }, [selectedMetal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const videoEl = videoRef.current;
    const canvasHostEl = canvasHostRef.current;
    if (!tryOnConfig || !videoEl || !canvasHostEl) return;

    const controller = new AbortController();
    let cancelled = false;
    setStatus('initializing');
    setCameraError(null);

    const isLikelyMobile =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)')?.matches || window.innerWidth < 768);
    const initialFacingMode: 'user' | 'environment' =
      tryOnConfig.mode === 'earrings' || tryOnConfig.mode === 'necklace'
        ? 'user'
        : isLikelyMobile
          ? 'environment'
          : 'user';

    import('./ring-tryon-engine')
      .then(({ startRingTryOnSession }) => {
        if (cancelled || controller.signal.aborted) return;
        return startRingTryOnSession({
          videoEl,
          canvasHostEl,
          config: tryOnConfig,
          initialFacingMode,
          initialMetalFinish: activeMetal,
          abortSignal: controller.signal,
          onStatusChange: (next) => {
            if (!cancelled) setStatus(next);
          },
          onCameraMeta: (meta) => {
            if (!cancelled) {
              setIsMirrored(meta.isMirrored);
              setCanFlipCamera(meta.canFlip);
            }
          },
          onError: (err) => {
            if (!cancelled) setCameraError(err);
          },
        });
      })
      .then((handle) => {
        if (!handle) return;
        if (cancelled || controller.signal.aborted) {
          handle.dispose();
          return;
        }
        sessionRef.current = handle;
        handle.setScaleMultiplier(fitScale);
        handle.setIntendedFinger(activeFinger);
        if (activeMetal) handle.setMetalFinish(activeMetal);
      })
      .catch((err) => {
        console.error('[RingTryOnModal] Failed to start session:', err);
        if (!cancelled) {
          setCameraError({
            code: 'tracker-failed',
            message: 'Unable to initialize camera try-on on this browser.',
          });
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
      sessionRef.current?.dispose();
      sessionRef.current = null;
    };
  }, [product.id, tryOnConfig]);

  if (!tryOnConfig) return null;

  const copy = MODAL_COPY[tryOnConfig.mode] ?? MODAL_COPY.ring;
  const statusGuidance = status === 'lost' ? copy.lost : copy.guide;
  const lockedMessage =
    tryOnConfig.mode === 'ring' && activeFinger !== 'ring'
      ? `Ring placed on your ${activeFinger} finger · Hold steady to inspect`
      : copy.locked;

  const handleMetalClick = (metal: string) => {
    setActiveMetal(metal);
    sessionRef.current?.setMetalFinish(metal);
    onSelectMetal?.(metal);
  };

  const handleFingerSwitch = (finger: 'ring' | 'middle' | 'index') => {
    setActiveFinger(finger);
    sessionRef.current?.setIntendedFinger(finger);
  };

  const adjustScale = (delta: number) => {
    setFitScale((prev) => {
      const next = Math.min(1.28, Math.max(0.75, +(prev + delta).toFixed(2)));
      sessionRef.current?.setScaleMultiplier(next);
      return next;
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Camera try-on for ${product.title}`}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#060E20]/82 backdrop-blur-sm p-3 sm:p-6"
    >
      <div className="relative w-full max-w-[920px] rounded-[6px] border border-[#C8A265]/40 bg-[#FAF5EB] text-[#0E1B38] shadow-2xl overflow-hidden flex flex-col">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0C1838] text-[#FAF6EE] flex items-center justify-between gap-4 border-b border-white/10">
          <div className="min-w-0">
            <p className="font-sans-clean text-[10px] uppercase tracking-[0.2em] text-[#D8B67A]">
              {copy.eyebrow}
            </p>
            <h2 className="font-serif text-[20px] sm:text-[24px] leading-tight truncate">
              {product.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canFlipCamera && !cameraError && (
              <button
                type="button"
                onClick={() => sessionRef.current?.flipCamera()}
                aria-label="Flip camera"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[12px] font-sans-clean font-medium text-[#FAF6EE] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Flip Camera</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close camera try-on"
              className="p-2 rounded-[2px] hover:bg-white/10 text-[#FAF6EE] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live Video + Transparent Three.js Overlay Stage */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[68vh] bg-[#131926] overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            style={isMirrored ? { transform: 'scaleX(-1)' } : undefined}
            className="w-full h-full object-cover block"
          />

          {/* Three.js Overlay */}
          <div
            ref={canvasHostRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          />

          {/* Top Live Tracking Guidance Overlay */}
          {!cameraError && (
            <div className="pointer-events-none absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-20 flex justify-center">
              <div
                role="status"
                aria-live="polite"
                className={`px-4 py-2 rounded-[3px] text-center text-[12.5px] sm:text-[13.5px] font-sans-clean font-medium backdrop-blur-md border shadow-md max-w-[92%] ${
                  status === 'lost'
                    ? 'bg-[#2C1814]/86 text-[#FDE8E4] border-[#E08A79]/45'
                    : 'bg-[#0C1838]/82 text-[#FAF6EE] border-[#D8B67A]/35'
                }`}
              >
                {status === 'initializing'
                  ? `Starting camera and ${tryOnConfig.mode === 'earrings' || tryOnConfig.mode === 'necklace' ? 'face' : 'hand'} tracking…`
                  : status === 'tracking'
                    ? lockedMessage
                    : statusGuidance}
              </div>
            </div>
          )}

          {/* Camera Permission Denied or Unavailable Fallback */}
          {cameraError && (
            <div
              role="alert"
              className="absolute inset-0 z-30 bg-[#FBF6EC] flex flex-col items-center justify-center text-center px-6 py-8"
            >
              <div className="w-12 h-12 rounded-full bg-[#EFE2CC] border border-[#D8B67A]/50 flex items-center justify-center mb-4">
                <CameraOff className="w-6 h-6 text-[#8A6836]" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-[26px] text-[#0E1B38] leading-tight">
                {cameraError.code === 'permission-denied'
                  ? 'Camera Access Was Declined'
                  : 'Camera Try-On Unavailable'}
              </h3>
              <p className="mt-2 font-sans-clean text-[14px] text-[#28334A] max-w-md leading-relaxed">
                {cameraError.message}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpen3DViewer}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#0E1B38] bg-[#0E1B38] hover:bg-[#192852] text-[#FAF6EE] px-5 py-2.5 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer"
                >
                  <Box className="w-4 h-4 text-[#E6C792]" aria-hidden="true" />
                  <span>View in 3D</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-[2px] border border-[#D4C3AA] bg-white hover:border-[#0E1B38] text-[#0E1B38] px-5 py-2.5 text-[13px] font-sans-clean font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Live Controls Strip: Finish Color · Finger Target · Fit Size Trim */}
        {!cameraError && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#F5ECDC] border-t border-[#E2D4BF] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] font-sans-clean uppercase tracking-[0.14em] text-[#7D5B2B] font-medium">
                Finish:
              </span>
              {product.metalOptions.map((metal) => {
                const selected = activeMetal === metal;
                return (
                  <button
                    key={metal}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleMetalClick(metal)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-sans-clean border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                        : 'bg-[#FFFDF8] text-[#0E1B38] border-[#D8CBB8] hover:border-[#8A6836]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{ background: swatchFill(metal) }}
                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                    />
                    <span>{metal}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {tryOnConfig.mode === 'ring' && (
                <div className="flex items-center gap-1" role="group" aria-label="Target finger">
                  {(['ring', 'middle', 'index'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={activeFinger === f}
                      onClick={() => handleFingerSwitch(f)}
                      className={`px-2 py-0.5 rounded-[2px] text-[11px] font-sans-clean capitalize border cursor-pointer transition-colors ${
                        activeFinger === f
                          ? 'bg-[#0E1B38] text-[#FAF6EE] border-[#0E1B38]'
                          : 'bg-[#FFFDF8] text-[#5E5247] border-[#D8CBB8] hover:border-[#0E1B38]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}

              <div className="inline-flex items-center gap-1 rounded-[2px] border border-[#D8CBB8] bg-[#FFFDF8] px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => adjustScale(-0.07)}
                  aria-label="Decrease virtual size"
                  className="p-0.5 hover:text-[#7D5B2B] cursor-pointer"
                >
                  <Minus className="w-3 h-3" aria-hidden="true" />
                </button>
                <span className="text-[11px] font-sans-clean text-[#5E5247] px-1">
                  Fit {Math.round(fitScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustScale(0.07)}
                  aria-label="Increase virtual size"
                  className="p-0.5 hover:text-[#7D5B2B] cursor-pointer"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Disclaimer & Switch to 3D Action */}
        <div className="px-4 sm:px-6 py-3 bg-[#FFFDF8] border-t border-[#E2D4BF] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] font-sans-clean text-[#5E5247]">{copy.disclaimer}</p>

          <button
            type="button"
            onClick={onOpen3DViewer}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-sans-clean font-medium text-[#0E1B38] hover:text-[#7D5B2B] transition-colors cursor-pointer"
          >
            <Box className="w-3.5 h-3.5 text-[#8A6836]" aria-hidden="true" />
            <span>Switch to 3D View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
