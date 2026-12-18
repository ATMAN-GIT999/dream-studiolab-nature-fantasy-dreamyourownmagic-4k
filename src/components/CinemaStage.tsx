import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { AspectRatioMode, WallpaperItem } from '../data/wallpapers';
import { SafeImage } from './SafeImage';

interface CinemaStageProps {
  wallpaper: WallpaperItem;
  aspect: AspectRatioMode;
  onAspectChange: (mode: AspectRatioMode) => void;
  onOpenLightbox: (item: WallpaperItem) => void;
  wallpapers: WallpaperItem[];
  onSelectWallpaper: (item: WallpaperItem) => void;
  cropOffsetY: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CinemaStage({
  wallpaper,
  aspect,
  onAspectChange,
  onOpenLightbox,
  wallpapers,
  onSelectWallpaper,
  cropOffsetY,
}: CinemaStageProps) {
  // 0 = full wide panorama (1.0x), 1 = tight original framing (~2.0x)
  const [zoomProgress, setZoomProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDesktopMock, setShowDesktopMock] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const rafRef = useRef<number | null>(null);
  const cycleStartRef = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Gentle automatic pullback on first entry when reduced motion is not requested
  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    const timer = window.setTimeout(() => {
      cycleStartRef.current = null;
      setIsPlaying(true);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      cycleStartRef.current = null;
      return;
    }

    const cycleMs = 9000;

    const tick = (now: number) => {
      if (cycleStartRef.current === null) {
        cycleStartRef.current = now;
      }
      const elapsed = (now - cycleStartRef.current) % cycleMs;
      const normalized = elapsed / cycleMs;

      // Smooth cinematic pullback: start close (1.0) -> pull far back (0.0) -> hold -> gentle return
      let nextProgress: number;
      if (normalized < 0.48) {
        nextProgress = 1 - easeInOutCubic(normalized / 0.48);
      } else if (normalized < 0.68) {
        nextProgress = 0;
      } else {
        nextProgress = easeInOutCubic((normalized - 0.68) / 0.32);
      }

      setZoomProgress(nextProgress);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  const currentScale = 1 + zoomProgress * (wallpaper.matchZoomScale - 1);
  const currentLensMm = Math.round(
    wallpaper.lensWideMm + zoomProgress * (wallpaper.lensTightMm - wallpaper.lensWideMm),
  );
  const activePercent = Math.round(currentScale * 100);

  const objectPositionY = Math.round(cropOffsetY * 100);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleManualZoom = (val: number) => {
    setIsPlaying(false);
    setZoomProgress(val);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setZoomProgress(0);
  };

  const currentTime = new Intl.DateTimeFormat('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  return (
    <section id="panorama" className="mx-auto max-w-[1440px] px-5 pt-8 pb-16 sm:px-8 lg:px-10 lg:pt-10 lg:pb-24">
      {/* Editorial Header Row */}
      <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs tracking-wide text-zinc-400">
            Kino-Panorama <span aria-hidden="true">·</span> Blaue Stunde <span aria-hidden="true">·</span> 3840 × 2160 / 3840 × 1646
          </p>
          <h1
            className="font-display text-[clamp(2.1rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            {wallpaper.title}
          </h1>
        </div>

        {/* Aspect Ratio & Variant Controls (in Workspace Toolbar, never in Header) */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Seitenverhältnis wählen"
            className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#0e1015] p-1"
          >
            <button
              type="button"
              onClick={() => onAspectChange('16:9')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                aspect === '16:9'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              16:9 · 4K
            </button>
            <button
              type="button"
              onClick={() => onAspectChange('21:9')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                aspect === '21:9'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              21:9 · Ultrawide
            </button>
          </div>
        </div>
      </div>

      {/* Main Cinema Viewport */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08090c]">
        <div
          className={`relative mx-auto w-full overflow-hidden bg-black transition-all duration-300 ease-out ${
            aspect === '21:9' ? 'aspect-[21/9]' : 'aspect-[16/9]'
          }`}
        >
          <SafeImage
            src={wallpaper.src}
            alt={wallpaper.title}
            className="h-full w-full object-cover will-change-transform"
            style={{
              objectPosition: `${wallpaper.focusX}% ${objectPositionY}%`,
              transformOrigin: `${wallpaper.focusX}% ${wallpaper.focusY}%`,
              transform: `scale(${currentScale.toFixed(4)})`,
            }}
          />

          {/* Subtle optical vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(0,0,0,0.42)_100%)]"
          />

          {/* Optional Minimal Desktop Wallpaper Preview Overlay */}
          {showDesktopMock && (
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              <div className="flex items-center justify-between bg-black/25 px-5 py-2 text-[11px] font-medium text-white/85 backdrop-blur-sm">
                <div className="flex items-center gap-4">
                  <span>Schreibtisch</span>
                  <span className="text-white/60">Vorschau</span>
                </div>
                <span className="font-mono tabular-nums">{currentTime}</span>
              </div>

              <div className="flex flex-col items-center pb-5 sm:pb-7">
                <div className="mb-auto mt-10 hidden sm:block text-center drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
                  <div className="font-display text-6xl font-semibold tracking-tight text-white/90 tabular-nums lg:text-7xl">
                    {currentTime}
                  </div>
                  <div className="mt-1 text-sm text-white/75">Freitag, 18. Dezember</div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-black/35 px-4 py-2.5 backdrop-blur-md">
                  <span className="h-7 w-7 rounded-lg bg-white/20" />
                  <span className="h-7 w-7 rounded-lg bg-blue-500/45" />
                  <span className="h-7 w-7 rounded-lg bg-zinc-400/35" />
                  <span className="h-7 w-7 rounded-lg bg-sky-400/35" />
                  <span className="mx-1 h-5 w-px bg-white/20" />
                  <span className="h-7 w-7 rounded-lg bg-white/15" />
                </div>
              </div>
            </div>
          )}

          {/* Top-right Quick Actions on Stage */}
          <div className="absolute right-3 top-3 flex items-center gap-2 sm:right-4 sm:top-4">
            <button
              type="button"
              onClick={() => setShowDesktopMock((prev) => !prev)}
              aria-pressed={showDesktopMock}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                showDesktopMock
                  ? 'border-blue-400/60 bg-blue-600/85 text-white'
                  : 'border-white/15 bg-black/55 text-zinc-200 hover:bg-black/75 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desktop-Test</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLightbox(wallpaper)}
              aria-label="In Vollbild öffnen"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/55 text-zinc-200 backdrop-blur-md transition-colors duration-150 hover:bg-black/75 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Precision Camera Pullback Control Bar */}
        <div className="border-t border-white/[0.08] bg-[#0c0e13] px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Zoom Playback & Slider */}
            <div className="flex flex-1 items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-[#151821] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1c212e] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Rauszoomen</span>
                  </>
                )}
              </button>

              <div className="flex flex-1 items-center gap-3">
                <span className="hidden text-xs text-zinc-400 whitespace-nowrap sm:inline">
                  Panorama
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={zoomProgress}
                  aria-label="Zoom-Stufe simulieren"
                  onChange={(e) => handleManualZoom(Number(e.target.value))}
                  className="studio-range"
                />
                <span className="hidden text-xs text-zinc-400 whitespace-nowrap sm:inline">
                  Nahansicht
                </span>
              </div>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Zoom auf volles Panorama zurücksetzen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition-colors duration-150 hover:border-white/20 hover:text-white shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Clean Unboxed Telemetry & Variant Switch */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-3 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
              <div className="flex items-center gap-2 font-mono text-xs text-zinc-400 tabular-nums whitespace-nowrap">
                <span>{currentLensMm} mm</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-200">{activePercent}%</span>
              </div>

              <div className="flex items-center gap-1" role="group" aria-label="Variante wählen">
                {wallpapers.map((item) => {
                  const isActive = item.id === wallpaper.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectWallpaper(item)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isActive
                          ? 'bg-blue-600/20 text-blue-300'
                          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      {item.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Context Line & Specs Row below Stage */}
      <div className="mt-6 grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-10 md:grid-cols-12 md:items-start">
        <p className="text-[15px] leading-relaxed text-zinc-400 md:col-span-7 max-w-[65ch]">
          {wallpaper.description}
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:col-span-5 md:justify-items-end">
          <div>
            <div className="text-xs text-zinc-500">Lichtstimmung</div>
            <div className="mt-0.5 text-sm text-zinc-200">{wallpaper.mood}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">Empfohlenes Format</div>
            <div className="mt-0.5 font-mono text-sm text-zinc-200 tabular-nums">
              {wallpaper.recommendedAspect} · {wallpaper.lensWideMm} mm
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
