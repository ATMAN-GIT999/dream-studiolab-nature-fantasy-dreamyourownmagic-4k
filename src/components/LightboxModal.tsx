import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import type { AspectRatioMode, WallpaperItem } from '../data/wallpapers';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  items: WallpaperItem[];
  activeItem: WallpaperItem | null;
  aspect: AspectRatioMode;
  onClose: () => void;
  onNavigate: (item: WallpaperItem) => void;
  onDownload: (item: WallpaperItem) => void;
}

export function LightboxModal({
  items,
  activeItem,
  aspect,
  onClose,
  onNavigate,
  onDownload,
}: LightboxModalProps) {
  useEffect(() => {
    if (!activeItem) return;

    const currentIndex = items.findIndex((i) => i.id === activeItem.id);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onNavigate(items[(currentIndex + 1) % items.length]);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onNavigate(items[(currentIndex - 1 + items.length) % items.length]);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeItem, items, onClose, onNavigate]);

  if (!activeItem) return null;

  const currentIndex = items.findIndex((i) => i.id === activeItem.id);
  const goPrev = () => onNavigate(items[(currentIndex - 1 + items.length) % items.length]);
  const goNext = () => onNavigate(items[(currentIndex + 1) % items.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vollbildansicht: ${activeItem.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <h2 className="truncate font-display text-base font-semibold text-white">
            {activeItem.title}
          </h2>
          <p className="text-xs text-zinc-400">
            {currentIndex + 1} / {items.length} <span aria-hidden="true">·</span> {activeItem.mood}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!activeItem.isOriginal && (
            <button
              type="button"
              onClick={() => onDownload(activeItem)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export ({aspect})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Vollbild schließen"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-zinc-200 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Media Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-8 sm:px-14">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Vorheriges Bild"
          className="absolute left-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-200 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white sm:left-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <SafeImage
          src={activeItem.src}
          alt={activeItem.title}
          className="max-h-[82vh] max-w-full rounded-lg object-contain shadow-2xl"
        />

        <button
          type="button"
          onClick={goNext}
          aria-label="Nächstes Bild"
          className="absolute right-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-200 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white sm:right-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
