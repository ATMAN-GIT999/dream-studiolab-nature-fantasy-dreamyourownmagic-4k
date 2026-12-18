import { useState } from 'react';
import { Check, Download, Loader2 } from 'lucide-react';
import {
  RESOLUTION_PRESETS,
  type AspectRatioMode,
  type ExportFormat,
  type ResolutionPreset,
  type WallpaperItem,
} from '../data/wallpapers';
import {
  exportWallpaperImage,
  formatFileSize,
  type ExportResult,
} from '../utils/exportWallpaper';
import { SafeImage } from './SafeImage';

interface ExportStudioProps {
  wallpaper: WallpaperItem;
  aspect: AspectRatioMode;
  onAspectChange: (aspect: AspectRatioMode) => void;
  cropOffsetY: number;
  onCropOffsetYChange: (val: number) => void;
}

export function ExportStudio({
  wallpaper,
  aspect,
  onAspectChange,
  cropOffsetY,
  onCropOffsetYChange,
}: ExportStudioProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    aspect === '21:9' ? 'uhd-21-9' : 'uhd-16-9',
  );
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [status, setStatus] = useState<'idle' | 'rendering' | 'done' | 'error'>('idle');
  const [lastResult, setLastResult] = useState<ExportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync preset cleanly if the user switched aspect globally in Cinema Stage
  const activePreset: ResolutionPreset = (() => {
    const matched = RESOLUTION_PRESETS.find((p) => p.id === selectedPresetId);
    if (matched && matched.aspect === aspect) {
      return matched;
    }
    return (
      RESOLUTION_PRESETS.find((p) => p.aspect === aspect) ?? RESOLUTION_PRESETS[0]
    );
  })();

  const handleSelectPreset = (preset: ResolutionPreset) => {
    setSelectedPresetId(preset.id);
    if (preset.aspect !== aspect) {
      onAspectChange(preset.aspect);
    }
    setStatus('idle');
  };

  const handleExport = async () => {
    setStatus('rendering');
    setErrorMessage(null);
    try {
      const result = await exportWallpaperImage(
        wallpaper,
        activePreset,
        format,
        cropOffsetY,
      );
      setLastResult(result);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Export fehlgeschlagen. Bitte öffne das Bild direkt.',
      );
    }
  };

  // Show the exact 21:9 crop band visually over the 16:9 source image
  const cropHeightPercent = activePreset.aspect === '21:9' ? (16 / 9) / (21 / 9) * 100 : 100;
  const maxTopPercent = Math.max(0, 100 - cropHeightPercent);
  const cropTopPercent = maxTopPercent * cropOffsetY;

  return (
    <section
      id="export"
      className="mx-auto max-w-[1440px] border-t border-white/[0.08] px-5 py-14 sm:px-8 lg:px-10 lg:py-24"
    >
      <div className="mb-10">
        <p className="mb-2 text-xs text-zinc-400">
          4K Ausgabe <span aria-hidden="true">·</span> Lokaler Browser-Export
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Wallpaper in Wunschauflösung speichern
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Live Framing Preview */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0c0e13] p-5 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between text-xs text-zinc-400">
              <span>Ausschnitt-Vorschau · {wallpaper.shortTitle}</span>
              <span className="font-mono tabular-nums text-zinc-200">
                {activePreset.width} × {activePreset.height}
              </span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-black">
              <SafeImage
                src={wallpaper.src}
                alt={`Zuschnitt-Vorschau für ${wallpaper.title}`}
                className="h-full w-full object-cover"
              />

              {/* Darkened excluded top/bottom bands for 21:9 framing */}
              {activePreset.aspect === '21:9' && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 bg-black/70 transition-all duration-150"
                    style={{ height: `${cropTopPercent}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/70 transition-all duration-150"
                    style={{ height: `${100 - cropTopPercent - cropHeightPercent}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 border-y border-blue-400/80 transition-all duration-150"
                    style={{
                      top: `${cropTopPercent}%`,
                      height: `${cropHeightPercent}%`,
                    }}
                  />
                </>
              )}
            </div>
          </div>

          {activePreset.aspect === '21:9' ? (
            <div className="mt-5 flex items-center gap-4">
              <label
                htmlFor="crop-offset-slider"
                className="text-xs text-zinc-400 whitespace-nowrap shrink-0"
              >
                21:9 Bildhöhe
              </label>
              <input
                id="crop-offset-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={cropOffsetY}
                onChange={(e) => onCropOffsetYChange(Number(e.target.value))}
                className="studio-range"
              />
              <button
                type="button"
                onClick={() => onCropOffsetYChange(wallpaper.crop21x9Y)}
                className="text-xs text-zinc-400 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Standard
              </button>
            </div>
          ) : (
            <p className="mt-5 text-xs text-zinc-500">
              Im Format 16:9 wird die gesamte Bildfläche verlustfrei ohne Beschnitt auf 3840 × 2160 skaliert.
            </p>
          )}
        </div>

        {/* Right: Resolution, Format & Download Trigger */}
        <div className="flex flex-col justify-between gap-8 rounded-2xl border border-white/[0.08] bg-[#0c0e13] p-6 lg:col-span-5">
          <div className="space-y-7">
            <div>
              <h3 className="mb-3 text-sm font-medium text-white">Zielauflösung</h3>
              <div className="space-y-2">
                {RESOLUTION_PRESETS.map((preset) => {
                  const selected = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        selected
                          ? 'border-blue-500/80 bg-blue-600/15 text-white'
                          : 'border-white/[0.08] bg-[#11141c] text-zinc-300 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium">{preset.label}</div>
                        <div className="mt-0.5 text-xs text-zinc-400">{preset.note}</div>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-zinc-300">
                        {preset.width} × {preset.height}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-medium text-white">Dateiformat</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormat('image/jpeg');
                    setStatus('idle');
                  }}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    format === 'image/jpeg'
                      ? 'border-blue-500/80 bg-blue-600/15 text-white'
                      : 'border-white/[0.08] bg-[#11141c] text-zinc-300 hover:border-white/20'
                  }`}
                >
                  <div className="font-mono text-xs font-medium">JPG</div>
                  <div className="mt-0.5 text-xs text-zinc-400">Kompakt · 94 %</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormat('image/png');
                    setStatus('idle');
                  }}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    format === 'image/png'
                      ? 'border-blue-500/80 bg-blue-600/15 text-white'
                      : 'border-white/[0.08] bg-[#11141c] text-zinc-300 hover:border-white/20'
                  }`}
                >
                  <div className="font-mono text-xs font-medium">PNG</div>
                  <div className="mt-0.5 text-xs text-zinc-400">Verlustfrei</div>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-6">
            <button
              type="button"
              onClick={handleExport}
              disabled={status === 'rendering'}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0e13]"
            >
              {status === 'rendering' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Wird in 4K gerendert …</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>4K Wallpaper speichern</span>
                </>
              )}
            </button>

            {status === 'done' && lastResult && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-emerald-400">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  {lastResult.width} × {lastResult.height} · {formatFileSize(lastResult.bytes)}
                </span>
                <span>gespeichert</span>
              </p>
            )}

            {status === 'error' && (
              <div className="text-center text-xs text-red-400">
                <p>{errorMessage}</p>
                <a
                  href={wallpaper.src}
                  download={`${wallpaper.filenameSlug}.jpg`}
                  className="mt-1 inline-block text-zinc-200 underline hover:text-white"
                >
                  Originaldatei direkt herunterladen
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
