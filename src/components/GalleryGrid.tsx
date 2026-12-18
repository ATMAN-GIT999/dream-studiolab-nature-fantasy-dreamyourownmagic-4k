import { Check, Maximize2 } from 'lucide-react';
import type { WallpaperItem } from '../data/wallpapers';
import { SafeImage } from './SafeImage';

interface GalleryGridProps {
  wallpapers: WallpaperItem[];
  original: WallpaperItem;
  activeId: string;
  onSelectWallpaper: (item: WallpaperItem) => void;
  onOpenLightbox: (item: WallpaperItem) => void;
}

export function GalleryGrid({
  wallpapers,
  original,
  activeId,
  onSelectWallpaper,
  onOpenLightbox,
}: GalleryGridProps) {
  const [heroItem, ultrawideItem, mistItem] = wallpapers;

  return (
    <section
      id="galerie"
      className="mx-auto max-w-[1440px] border-t border-white/[0.08] px-5 py-14 sm:px-8 lg:px-10 lg:py-20"
    >
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs text-zinc-400">
            Kollektion <span aria-hidden="true">·</span> 3 Blaue-Stunde-Panoramen <span aria-hidden="true">·</span> 1 Referenzfoto
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Alle Panorama-Varianten
          </h2>
        </div>
        <p className="max-w-sm text-sm text-zinc-400">
          Wähle eine Aufnahme für Bühne, Vergleich und 4K-Export oder öffne sie in voller Bildschirmgröße.
        </p>
      </div>

      {/* Asymmetric Media-First Bento Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Primary Lead Card */}
        {heroItem && (
          <GalleryCard
            item={heroItem}
            isActive={activeId === heroItem.id}
            onSelect={() => onSelectWallpaper(heroItem)}
            onOpenLightbox={() => onOpenLightbox(heroItem)}
            containerClass="lg:col-span-8"
            mediaAspectClass="aspect-[16/9]"
          />
        )}

        {/* Original Reference Portrait Card */}
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0e13] lg:col-span-4">
          <div className="relative flex-1 overflow-hidden bg-black min-h-[280px]">
            <SafeImage
              src={original.src}
              alt={original.title}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
            <button
              type="button"
              onClick={() => onOpenLightbox(original)}
              aria-label="Originalfoto in Vollbild ansehen"
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-zinc-200 backdrop-blur-md transition-colors duration-150 hover:bg-black/80 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-start justify-between gap-4 p-5">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                {original.title}
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Referenz <span aria-hidden="true">·</span> Hochformat <span aria-hidden="true">·</span> {original.mood}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLightbox(original)}
              className="text-xs font-medium text-zinc-400 underline-offset-4 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ansehen
            </button>
          </div>
        </article>

        {/* Secondary Wide Cards */}
        {ultrawideItem && (
          <GalleryCard
            item={ultrawideItem}
            isActive={activeId === ultrawideItem.id}
            onSelect={() => onSelectWallpaper(ultrawideItem)}
            onOpenLightbox={() => onOpenLightbox(ultrawideItem)}
            containerClass="lg:col-span-6"
            mediaAspectClass="aspect-[16/9]"
          />
        )}

        {mistItem && (
          <GalleryCard
            item={mistItem}
            isActive={activeId === mistItem.id}
            onSelect={() => onSelectWallpaper(mistItem)}
            onOpenLightbox={() => onOpenLightbox(mistItem)}
            containerClass="lg:col-span-6"
            mediaAspectClass="aspect-[16/9]"
          />
        )}
      </div>
    </section>
  );
}

interface GalleryCardProps {
  item: WallpaperItem;
  isActive: boolean;
  onSelect: () => void;
  onOpenLightbox: () => void;
  containerClass: string;
  mediaAspectClass: string;
}

function GalleryCard({
  item,
  isActive,
  onSelect,
  onOpenLightbox,
  containerClass,
  mediaAspectClass,
}: GalleryCardProps) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#0c0e13] transition-colors duration-200 ${containerClass} ${
        isActive ? 'border-blue-500/70' : 'border-white/[0.08] hover:border-white/20'
      }`}
    >
      <div className={`relative w-full overflow-hidden bg-black ${mediaAspectClass}`}>
        <button
          type="button"
          onClick={onSelect}
          aria-label={`${item.title} auswählen`}
          className="block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
        >
          <SafeImage
            src={item.src}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={onOpenLightbox}
          aria-label={`${item.title} in Vollbild öffnen`}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-zinc-200 backdrop-blur-md transition-colors duration-150 hover:bg-black/80 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-white">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            {item.recommendedAspect} empfohlen <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">{item.lensWideMm} mm</span>{' '}
            <span aria-hidden="true">·</span> {item.mood}
          </p>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            isActive
              ? 'bg-blue-600/20 text-blue-300'
              : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          {isActive ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Aktiv</span>
            </>
          ) : (
            <span>Auswählen</span>
          )}
        </button>
      </div>
    </article>
  );
}
