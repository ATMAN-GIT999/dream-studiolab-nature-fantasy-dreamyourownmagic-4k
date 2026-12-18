import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { AspectRatioMode, WallpaperItem } from '../data/wallpapers';
import { SafeImage } from './SafeImage';

interface BeforeAfterCompareProps {
  original: WallpaperItem;
  activeWallpaper: WallpaperItem;
  aspect: AspectRatioMode;
  cropOffsetY: number;
}

type AlignMode = 'fit' | 'match-center';

export function BeforeAfterCompare({
  original,
  activeWallpaper,
  aspect,
  cropOffsetY,
}: BeforeAfterCompareProps) {
  const [splitPercent, setSplitPercent] = useState(50);
  const [alignMode, setAlignMode] = useState<AlignMode>('match-center');
  const [isDragging, setIsDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, raw));
    setSplitPercent(clamped);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPercent((prev) => Math.max(0, prev - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPercent((prev) => Math.min(100, prev + 4));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPercent(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPercent(100);
    }
  };

  const objectPosY = Math.round(cropOffsetY * 100);

  return (
    <section
      id="vergleich"
      className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-10 lg:py-20"
    >
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="mb-2 text-xs text-zinc-400">
            Vorher / Nachher <span aria-hidden="true">·</span> Direkter Bildvergleich
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Vom Morgengrauen in die Blaue Stunde
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Vergleichsansicht"
            className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#0e1015] p-1"
          >
            <button
              type="button"
              onClick={() => setAlignMode('match-center')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                alignMode === 'match-center'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Motive angleichen
            </button>
            <button
              type="button"
              onClick={() => setAlignMode('fit')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                alignMode === 'fit'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Vollbild-Original
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => setSplitPercent(100)}
              className="rounded-md px-2.5 py-1.5 text-zinc-400 hover:bg-white/[0.05] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Original
            </button>
            <button
              type="button"
              onClick={() => setSplitPercent(50)}
              className="rounded-md px-2.5 py-1.5 font-mono text-zinc-400 tabular-nums hover:bg-white/[0.05] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              50 / 50
            </button>
            <button
              type="button"
              onClick={() => setSplitPercent(0)}
              className="rounded-md px-2.5 py-1.5 text-zinc-400 hover:bg-white/[0.05] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panorama
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Split Frame */}
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Vergleichsschieber zwischen Original und Blaue-Stunde-Panorama"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(splitPercent)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={`relative w-full select-none overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08090c] cursor-ew-resize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          aspect === '21:9' ? 'aspect-[21/9]' : 'aspect-[16/9]'
        }`}
        style={{ touchAction: 'none' }}
      >
        {/* Right / Base Layer: New Blue Hour Panorama */}
        <SafeImage
          src={activeWallpaper.src}
          alt={`${activeWallpaper.title} (Panorama)`}
          className="h-full w-full object-cover"
          style={{
            objectPosition: `${activeWallpaper.focusX}% ${objectPosY}%`,
          }}
        />

        {/* Left / Clipped Layer: Original Photo */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#070709]"
          style={{
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
          }}
        >
          {alignMode === 'match-center' ? (
            <div className="flex h-full w-full items-center justify-center bg-black">
              <SafeImage
                src={original.src}
                alt={original.title}
                className="h-full w-auto max-w-full object-contain"
              />
            </div>
          ) : (
            <SafeImage
              src={original.src}
              alt={original.title}
              className="h-full w-full object-cover object-center"
            />
          )}
        </div>

        {/* Crisp Corner Labels with contrast scrim */}
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-black/65 px-2.5 py-1 text-xs font-medium text-zinc-100 backdrop-blur-sm">
          Original · Hochformat
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 rounded-md bg-black/65 px-2.5 py-1 text-xs font-medium text-zinc-100 backdrop-blur-sm">
          {activeWallpaper.shortTitle} · {aspect}
        </div>

        {/* Divider Line & Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-white/85 shadow-[0_0_16px_rgba(0,0,0,0.75)]"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#08090c]/85 text-white shadow-xl backdrop-blur-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-zinc-500">
        Ziehe den Trennbalken mit Maus, Touch oder den Pfeiltasten, um die Erweiterung der Landschaft und den Dämmerungswechsel zu prüfen.
      </p>
    </section>
  );
}
