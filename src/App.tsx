import { useState } from 'react';
import {
  ALL_MEDIA_ITEMS,
  ORIGINAL_ITEM,
  WALLPAPERS,
  type AspectRatioMode,
  type WallpaperItem,
} from './data/wallpapers';
import { Header } from './components/Header';
import { CinemaStage } from './components/CinemaStage';
import { BeforeAfterCompare } from './components/BeforeAfterCompare';
import { GalleryGrid } from './components/GalleryGrid';
import { ExportStudio } from './components/ExportStudio';
import { LightboxModal } from './components/LightboxModal';

export default function App() {
  const [activeWallpaper, setActiveWallpaper] = useState<WallpaperItem>(WALLPAPERS[0]);
  const [aspect, setAspect] = useState<AspectRatioMode>('16:9');
  const [cropOffsetY, setCropOffsetY] = useState<number>(WALLPAPERS[0].crop21x9Y);
  const [lightboxItem, setLightboxItem] = useState<WallpaperItem | null>(null);

  const handleSelectWallpaper = (item: WallpaperItem) => {
    setActiveWallpaper(item);
    setCropOffsetY(item.crop21x9Y);
  };

  const scrollToExport = () => {
    document.getElementById('export')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLightboxDownload = (item: WallpaperItem) => {
    if (!item.isOriginal) {
      handleSelectWallpaper(item);
    }
    setLightboxItem(null);
    window.setTimeout(scrollToExport, 80);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100">
      <Header onDownloadClick={scrollToExport} />

      <main>
        <CinemaStage
          wallpaper={activeWallpaper}
          aspect={aspect}
          onAspectChange={setAspect}
          onOpenLightbox={setLightboxItem}
          wallpapers={WALLPAPERS}
          onSelectWallpaper={handleSelectWallpaper}
          cropOffsetY={cropOffsetY}
        />

        <BeforeAfterCompare
          original={ORIGINAL_ITEM}
          activeWallpaper={activeWallpaper}
          aspect={aspect}
          cropOffsetY={cropOffsetY}
        />

        <GalleryGrid
          wallpapers={WALLPAPERS}
          original={ORIGINAL_ITEM}
          activeId={activeWallpaper.id}
          onSelectWallpaper={(item) => {
            handleSelectWallpaper(item);
            document.getElementById('panorama')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenLightbox={setLightboxItem}
        />

        <ExportStudio
          wallpaper={activeWallpaper}
          aspect={aspect}
          onAspectChange={setAspect}
          cropOffsetY={cropOffsetY}
          onCropOffsetYChange={setCropOffsetY}
        />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#050505]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-5 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <span className="font-display text-sm font-medium text-zinc-300">
            Karst Dusk
          </span>
          <span>
            16:9 &amp; 21:9 Panorama-Wallpaper <span aria-hidden="true">·</span> Blaue Stunde Edition
          </span>
        </div>
      </footer>

      <LightboxModal
        items={ALL_MEDIA_ITEMS}
        activeItem={lightboxItem}
        aspect={aspect}
        onClose={() => setLightboxItem(null)}
        onNavigate={setLightboxItem}
        onDownload={handleLightboxDownload}
      />
    </div>
  );
}
