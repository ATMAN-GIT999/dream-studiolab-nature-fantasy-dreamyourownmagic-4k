export type AspectRatioMode = '16:9' | '21:9';

export type ExportFormat = 'image/jpeg' | 'image/png';

export interface ResolutionPreset {
  id: string;
  label: string;
  aspect: AspectRatioMode;
  width: number;
  height: number;
  note: string;
}

export interface WallpaperItem {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  src: string;
  isOriginal: boolean;
  mood: string;
  lensWideMm: number;
  lensTightMm: number;
  recommendedAspect: AspectRatioMode;
  /** Focal anchor in percentages (0-100) for zoom-out & 21:9 cropping */
  focusX: number;
  focusY: number;
  /** Vertical anchor (0-1) specifically for 21:9 crop extraction */
  crop21x9Y: number;
  /** Base scale factor so the zoomed-in frame matches the reference perspective */
  matchZoomScale: number;
  filenameSlug: string;
}

export const ORIGINAL_IMAGE_PATH = '/assets/aistudio/Download__4__2d99eecc.jpeg';

export const WALLPAPERS: WallpaperItem[] = [
  {
    id: 'karst-hero',
    title: 'Eckpavillon · Blaue Stunde',
    shortTitle: 'Eckpavillon',
    subtitle: 'Weitwinkel-Panorama mit umlaufender Glasfront',
    description:
      'Öffnet den Raum zu beiden Seiten mit durchgehenden Glasfronten. Links steile bewachsene Felswände, rechts auslaufende Karstketten und kühler Talnebel unter gedämpfter Abenddämmerung.',
    src: '/src/assets/images/karst_dusk_hero_1797630978052.jpg',
    isOriginal: false,
    mood: 'Kühles Kobalt · Horizonthauch',
    lensWideMm: 16,
    lensTightMm: 34,
    recommendedAspect: '16:9',
    focusX: 50,
    focusY: 56,
    crop21x9Y: 0.56,
    matchZoomScale: 1.95,
    filenameSlug: 'karst-dusk-eckpavillon',
  },
  {
    id: 'karst-ultrawide',
    title: 'Horizont · Ultrawide 21:9',
    shortTitle: 'Horizont',
    subtitle: 'Extremes Kino-Panorama mit Flussverlauf im Tal',
    description:
      'Speziell auf breite Monitore komponiert: Schreibtisch, Stuhl und Zentralgipfel ruhen sauber im mittleren Bildband, während sich das Karsttal links und rechts bis zum fernen Dämmerungsfluss erstreckt.',
    src: '/src/assets/images/karst_dusk_ultrawide_1797630979216.jpg',
    isOriginal: false,
    mood: 'Indigo · Warmes Bildschirmlicht',
    lensWideMm: 14,
    lensTightMm: 35,
    recommendedAspect: '21:9',
    focusX: 50,
    focusY: 52,
    crop21x9Y: 0.52,
    matchZoomScale: 2.1,
    filenameSlug: 'karst-dusk-horizont-ultrawide',
  },
  {
    id: 'karst-deep-mist',
    title: 'Nebelmeer · Tiefe Dämmerung',
    shortTitle: 'Nebelmeer',
    subtitle: 'Späte Blaue Stunde über dichtem Talnebel',
    description:
      'Ein Stück tiefer in die Nacht gezogen: Saphirblauer Himmel mit ersten schwachen Sternen, seidiger Hochnebel zwischen den Felsen und ein ruhiger warmer Lichtkegel der Schreibtischlampe.',
    src: '/src/assets/images/karst_dusk_deep_mist_1797630980216.jpg',
    isOriginal: false,
    mood: 'Saphir · Stille Nachtdämmerung',
    lensWideMm: 15,
    lensTightMm: 34,
    recommendedAspect: '16:9',
    focusX: 50,
    focusY: 56,
    crop21x9Y: 0.56,
    matchZoomScale: 1.98,
    filenameSlug: 'karst-dusk-nebelmeer',
  },
];

export const ORIGINAL_ITEM: WallpaperItem = {
  id: 'original-source',
  title: 'Originalvorlage',
  shortTitle: 'Original',
  subtitle: 'Ausgangsaufnahme im Hochformat',
  description:
    'Das bereitgestellte Referenzfoto dient als exakter Anker für Schreibtisch, Drehstuhl, Ottoman, Rahmengeometrie und die charakteristische Silhouette des Hauptgipfels.',
  src: ORIGINAL_IMAGE_PATH,
  isOriginal: true,
  mood: 'Sanftes Morgengrauen',
  lensWideMm: 35,
  lensTightMm: 35,
  recommendedAspect: '16:9',
  focusX: 50,
  focusY: 54,
  crop21x9Y: 0.5,
  matchZoomScale: 1,
  filenameSlug: 'karst-original',
};

export const ALL_MEDIA_ITEMS: WallpaperItem[] = [...WALLPAPERS, ORIGINAL_ITEM];

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  {
    id: 'uhd-16-9',
    label: '4K Standard',
    aspect: '16:9',
    width: 3840,
    height: 2160,
    note: 'Desktop & TV · 16:9',
  },
  {
    id: 'uhd-21-9',
    label: '4K Ultrawide',
    aspect: '21:9',
    width: 3840,
    height: 1646,
    note: 'Kinoformat · 21:9',
  },
  {
    id: 'uwqhd-21-9',
    label: 'UWQHD Ultrawide',
    aspect: '21:9',
    width: 3440,
    height: 1440,
    note: '34-Zoll-Monitore · 21:9',
  },
];
