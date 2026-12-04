import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Pause, Play } from 'lucide-react';

export interface ShowcaseVideoSlot {
  id: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  label: string;
  /** Populate with '/videos/...' once the 4 video files are added */
  videoSrc?: string;
  posterSrc: string;
  alt: string;
  objectPosition?: string;
  clipPath: string;
  /** Inner frame anchored to the quadrant's visible bounds so each video centers naturally */
  frameStyle: CSSProperties;
}

/**
 * Four-panel diagonal editorial collage slots.
 * Add `videoSrc` (e.g. '/videos/look-1.mp4') to any slot to activate live looping video.
 */
export const SHOWCASE_VIDEO_SLOTS: ShowcaseVideoSlot[] = [
  {
    id: 'top-left',
    label: 'Necklaces & Suites',
    posterSrc: '/images/categories/heritage-necklace-studio.png',
    alt: 'Bridal diamond necklace craftsmanship showcase preview',
    objectPosition: '50% 48%',
    clipPath: 'polygon(0% 0%, 51.5% 0%, 48.44% 48.57%, 0% 43%)',
    frameStyle: { top: 0, left: 0, width: '52%', height: '49%' },
  },
  {
    id: 'top-right',
    label: 'Solitaire & Rings',
    posterSrc: '/images/halo-engagement-rings.jpg',
    alt: 'Yellow-gold and platinum diamond engagement rings preview',
    objectPosition: '52% 48%',
    clipPath: 'polygon(51.5% 0%, 100% 0%, 100% 54.5%, 48.44% 48.57%)',
    frameStyle: { top: 0, right: 0, width: '52%', height: '55%' },
  },
  {
    id: 'bottom-left',
    label: 'Sculpted Earrings',
    posterSrc: '/images/categories/floral-earrings-studio.png',
    alt: 'Floral diamond drop earrings showcase preview',
    objectPosition: '50% 48%',
    clipPath: 'polygon(0% 43%, 48.44% 48.57%, 45.2% 100%, 0% 100%)',
    frameStyle: { bottom: 0, left: 0, width: '49%', height: '58%' },
  },
  {
    id: 'bottom-right',
    label: 'In-Store Styling',
    posterSrc: '/images/categories/editorial-closeup.png',
    alt: 'Close-up editorial styling with fine diamond jewellery',
    objectPosition: '50% 34%',
    clipPath: 'polygon(48.44% 48.57%, 100% 54.5%, 100% 100%, 45.2% 100%)',
    frameStyle: { bottom: 0, right: 0, width: '55%', height: '52%' },
  },
];

export function ShowcaseVideosSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Partial<Record<ShowcaseVideoSlot['id'], HTMLVideoElement | null>>>({});

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion);
  const [isInViewport, setIsInViewport] = useState<boolean>(false);
  const [videoReadyMap, setVideoReadyMap] = useState<Record<string, boolean>>({});
  const [videoErrorMap, setVideoErrorMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Synchronize playback across all populated video panels
  useEffect(() => {
    const shouldPlay = isPlaying && isInViewport && !prefersReducedMotion;
    for (const slot of SHOWCASE_VIDEO_SLOTS) {
      const vid = videoRefs.current[slot.id];
      if (!vid) continue;
      if (shouldPlay) {
        vid.play().catch(() => {
          // Ignore autoplay restriction errors on muted fallback cleanly
        });
      } else {
        vid.pause();
      }
    }
  }, [isPlaying, isInViewport, prefersReducedMotion]);

  const togglePlayback = () => {
    setIsPlaying((prev) => !prev);
  };

  return (
    <section
      ref={sectionRef}
      id="in-store-showcase"
      aria-labelledby="in-store-showcase-heading"
      data-showcase-playing={isPlaying ? 'true' : 'false'}
      className="relative w-full bg-[#F8F3E9] text-[#0E1B38] py-7 sm:py-9 lg:py-12 border-t border-[#E6D9C7]/80"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[5%]">
        <h2 id="in-store-showcase-heading" className="sr-only">
          See diamond jewellery inside our showroom
        </h2>

        {/* Rounded Asymmetric 4-Panel Collage Card */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[1920/980] rounded-[18px] sm:rounded-[22px] overflow-hidden bg-[#EFE3D2] shadow-[0_18px_48px_rgba(14,27,56,0.09)] border border-[#E5D7C3]">
          {SHOWCASE_VIDEO_SLOTS.map((slot) => {
            const hasVideo =
              Boolean(slot.videoSrc) && !videoErrorMap[slot.id];
            const showVideoEl = hasVideo && videoReadyMap[slot.id];

            return (
              <div
                key={slot.id}
                data-showcase-slot={slot.id}
                style={{ clipPath: slot.clipPath }}
                className="group absolute inset-0 w-full h-full overflow-hidden bg-[#EADBC8]"
              >
                <div style={slot.frameStyle} className="absolute overflow-hidden">
                  {/* Poster / pre-video fallback layer */}
                  <img
                    src={slot.posterSrc}
                    alt={slot.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: slot.objectPosition ?? 'center' }}
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                      showVideoEl ? 'opacity-0' : 'opacity-100'
                    }`}
                  />

                  {/* Video slot ready for user-supplied MP4/WebM streams */}
                  {hasVideo && (
                    <video
                      ref={(el) => {
                        videoRefs.current[slot.id] = el;
                      }}
                      src={slot.videoSrc}
                      poster={slot.posterSrc}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={slot.alt}
                      onCanPlay={() =>
                        setVideoReadyMap((prev) =>
                          prev[slot.id] ? prev : { ...prev, [slot.id]: true }
                        )
                      }
                      onError={() =>
                        setVideoErrorMap((prev) =>
                          prev[slot.id] ? prev : { ...prev, [slot.id]: true }
                        )
                      }
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                        showVideoEl ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}

                  {/* Subtle warm vignette polish */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#19120B]/15 via-transparent to-transparent pointer-events-none"
                  />
                </div>
              </div>
            );
          })}

          {/* Crisp Non-Scaling Diagonal Divider Lines Matching Collage Polygons */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none z-[15]"
          >
            <line
              x1="51.5"
              y1="0"
              x2="45.2"
              y2="100"
              stroke="#FAF6EE"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1="43"
              x2="100"
              y2="54.5"
              stroke="#FAF6EE"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Center Circular Medallion Badge */}
          <div
            style={{ left: '48.44%', top: '48.57%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-[20] w-[108px] h-[108px] sm:w-[144px] sm:h-[144px] lg:w-[170px] lg:h-[170px] rounded-full bg-[#FAF6EE] shadow-[0_12px_32px_rgba(14,27,56,0.16)] border border-[#EFE4D3] flex flex-col items-center justify-center text-center px-3 pointer-events-none select-none"
          >
            <span className="font-serif italic font-medium text-[20px] sm:text-[26px] lg:text-[31px] leading-[1.0] tracking-[-0.01em] text-[#7D5324]">
              Timeless
              <br />
              Elegance
            </span>
            <span className="mt-1.5 sm:mt-2 font-sans-clean font-medium text-[9px] sm:text-[10.5px] lg:text-[11.5px] tracking-[0.22em] uppercase text-[#7D5324]/90">
              IN STORE
            </span>
          </div>

          {/* Bottom-Left Frosted Play / Pause Control Pill */}
          <button
            type="button"
            onClick={togglePlayback}
            aria-pressed={!isPlaying}
            aria-label={isPlaying ? 'Pause showcase videos' : 'Play showcase videos'}
            data-showcase-toggle="true"
            className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-[30] w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1C1612]/55 hover:bg-[#0E1B38]/85 backdrop-blur-xs text-[#FAF6EE] inline-flex items-center justify-center transition-colors shadow-[0_4px_14px_rgba(0,0,0,0.22)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
