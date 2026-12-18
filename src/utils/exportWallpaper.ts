import type { ExportFormat, ResolutionPreset, WallpaperItem } from '../data/wallpapers';

export interface ExportResult {
  filename: string;
  width: number;
  height: number;
  bytes: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Bildquelle konnte nicht geladen werden.'));
    img.src = src;
  });
}

/**
 * Progressive multi-step draw prevents aliasing when upscaling to 3840px wide.
 */
function drawUpscaled(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetWidth: number,
  targetHeight: number,
): HTMLCanvasElement {
  let currentCanvas = document.createElement('canvas');
  let cw = Math.max(1, Math.round(sw));
  let ch = Math.max(1, Math.round(sh));
  currentCanvas.width = cw;
  currentCanvas.height = ch;

  const firstCtx = currentCanvas.getContext('2d');
  if (!firstCtx) {
    throw new Error('Canvas-Kontext nicht verfügbar.');
  }
  firstCtx.imageSmoothingEnabled = true;
  firstCtx.imageSmoothingQuality = 'high';
  firstCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);

  while (cw * 1.6 < targetWidth) {
    const nw = Math.min(targetWidth, Math.round(cw * 1.55));
    const nh = Math.min(targetHeight, Math.round(ch * 1.55));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nw;
    stepCanvas.height = nh;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) {
      throw new Error('Canvas-Zwischenschritt fehlgeschlagen.');
    }
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(currentCanvas, 0, 0, cw, ch, 0, 0, nw, nh);
    currentCanvas = stepCanvas;
    cw = nw;
    ch = nh;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext('2d');
  if (!finalCtx) {
    throw new Error('Ziel-Canvas konnte nicht initialisiert werden.');
  }
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(currentCanvas, 0, 0, cw, ch, 0, 0, targetWidth, targetHeight);

  return finalCanvas;
}

export async function exportWallpaperImage(
  wallpaper: WallpaperItem,
  preset: ResolutionPreset,
  format: ExportFormat,
  cropOffsetYOverride?: number,
): Promise<ExportResult> {
  const img = await loadImage(wallpaper.src);
  const srcRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = preset.width / preset.height;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  const anchorY =
    cropOffsetYOverride !== undefined
      ? cropOffsetYOverride
      : preset.aspect === '21:9'
        ? wallpaper.crop21x9Y
        : 0.5;

  if (srcRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = Math.max(0, Math.min(img.naturalWidth - sw, (img.naturalWidth - sw) * (wallpaper.focusX / 100)));
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = Math.max(0, Math.min(img.naturalHeight - sh, (img.naturalHeight - sh) * anchorY));
  }

  const canvas = drawUpscaled(img, sx, sy, sw, sh, preset.width, preset.height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Datei konnte nicht erstellt werden.'));
        }
      },
      format,
      format === 'image/jpeg' ? 0.94 : undefined,
    );
  });

  const ext = format === 'image/png' ? 'png' : 'jpg';
  const filename = `${wallpaper.filenameSlug}-${preset.width}x${preset.height}.${ext}`;
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);

  return {
    filename,
    width: preset.width,
    height: preset.height,
    bytes: blob.size,
  };
}

export function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1).replace('.', ',')} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
