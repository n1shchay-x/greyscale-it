import type { AestheticId, AestheticPreset, AspectFormatId, FrameOverlayId } from '@/types/pixel';

export const AESTHETICS: Record<AestheticId, AestheticPreset> = {
  sin_city: {
    id: 'sin_city',
    dexNo: '01',
    filmRef: 'Sin City',
    year: '2005',
    name: 'Noir Crimson',
    moodTag: 'B&W + RED SPOT',
    description:
      'Razor-sharp graphic-novel ink that isolates vivid reds while turning everything else pure monochrome.',
    palette: [
      [13, 13, 13],
      [244, 243, 238],
    ],
    defaultPixelSize: 3,
    defaultContrast: 32,
    vignette: 0.25,
    selectiveCrimson: true,
  },
  dune_giedi: {
    id: 'dune_giedi',
    dexNo: '02',
    filmRef: 'Dune: Part Two',
    year: '2024',
    name: 'Giedi Infrared',
    moodTag: 'BLACK-SUN IR',
    description:
      'Inspired by the Harkonnen arena — porcelain highlights against deep obsidian shadows.',
    palette: [
      [9, 9, 10],
      [44, 43, 42],
      [112, 110, 104],
      [194, 191, 182],
      [243, 241, 234],
    ],
    defaultPixelSize: 2,
    defaultContrast: 30,
    vignette: 0.35,
    channelWeights: [0.52, 0.14, 0.34],
  },
  matrix_1999: {
    id: 'matrix_1999',
    dexNo: '03',
    filmRef: 'The Matrix',
    year: '1999',
    name: 'Silver Jade CRT',
    moodTag: 'PHOSPHOR SCAN',
    description:
      'Muted obsidian-jade shadows and cool silver highlights with subtle CRT scanline texture.',
    palette: [
      [7, 13, 10],
      [34, 52, 42],
      [74, 102, 85],
      [130, 158, 140],
      [186, 206, 193],
      [228, 238, 231],
    ],
    defaultPixelSize: 4,
    defaultContrast: 16,
    vignette: 0.28,
    hasScanlines: true,
  },
  blade_runner_2049: {
    id: 'blade_runner_2049',
    dexNo: '04',
    filmRef: 'Blade Runner 2049',
    year: '2017',
    name: 'Ash & Dust Haze',
    moodTag: 'MUTED OCHRE',
    description:
      'Roger Deakins desert haze — warm charcoal shadows fading into desaturated sand-ash silver.',
    palette: [
      [24, 21, 18],
      [62, 54, 46],
      [108, 95, 80],
      [158, 142, 121],
      [204, 189, 165],
      [236, 226, 208],
    ],
    defaultPixelSize: 3,
    defaultContrast: 12,
    vignette: 0.3,
  },
  spider_screentone: {
    id: 'spider_screentone',
    dexNo: '05',
    filmRef: 'Spider-Verse',
    year: '2018',
    name: 'Comic Screentone',
    moodTag: 'BEN-DAY DOTS',
    description:
      'Hand-printed Ben-Day halftone dots on archival zine paper with dynamic shadow dot sizing.',
    palette: [
      [16, 16, 15],
      [84, 83, 79],
      [165, 163, 155],
      [244, 243, 238],
    ],
    defaultPixelSize: 7,
    defaultContrast: 22,
    vignette: 0.1,
  },
  oppenheimer_23: {
    id: 'oppenheimer_23',
    dexNo: '06',
    filmRef: 'Oppenheimer',
    year: '2023',
    name: 'IMAX Double-X',
    moodTag: '65MM MONO',
    description:
      'Crisp Kodak 5222 Double-X monochrome — deep silver blacks and clean midtone separation.',
    palette: [
      [11, 11, 12],
      [34, 34, 36],
      [62, 62, 65],
      [94, 94, 98],
      [130, 130, 134],
      [166, 166, 169],
      [202, 201, 202],
      [234, 233, 230],
    ],
    defaultPixelSize: 2,
    defaultContrast: 20,
    vignette: 0.22,
  },
  lighthouse_1919: {
    id: 'lighthouse_1919',
    dexNo: '07',
    filmRef: 'The Lighthouse',
    year: '2019',
    name: 'Orthochromatic Slate',
    moodTag: 'STORMY SALT',
    description:
      '1910s blue-sensitive film look — darkens warm skin tones while skies and eyes stay luminous.',
    palette: [
      [12, 14, 16],
      [42, 46, 50],
      [88, 94, 99],
      [148, 154, 158],
      [212, 217, 219],
      [238, 241, 241],
    ],
    defaultPixelSize: 3,
    defaultContrast: 26,
    vignette: 0.45,
    channelWeights: [0.08, 0.56, 0.36],
  },
  in_the_mood: {
    id: 'in_the_mood',
    dexNo: '08',
    filmRef: 'In the Mood for Love',
    year: '2000',
    name: 'Velvet Dusk',
    moodTag: 'TUNGSTEN FILM',
    description:
      'Moody plum-charcoal shadows and warm ivory skin highlights inspired by Wong Kar-wai.',
    palette: [
      [22, 17, 19],
      [62, 51, 54],
      [114, 98, 98],
      [168, 151, 146],
      [216, 202, 193],
      [242, 233, 224],
    ],
    defaultPixelSize: 3,
    defaultContrast: 14,
    vignette: 0.34,
  },
  casablanca_42: {
    id: 'casablanca_42',
    dexNo: '09',
    filmRef: 'Casablanca',
    year: '1942',
    name: 'Silver Nitrate',
    moodTag: 'VINTAGE 35MM',
    description:
      'Classic 1940s warm silver-nitrate emulsion with soft studio highlights and light vignette.',
    palette: [
      [17, 16, 14],
      [52, 49, 45],
      [96, 91, 84],
      [144, 138, 129],
      [194, 187, 175],
      [236, 231, 220],
    ],
    defaultPixelSize: 3,
    defaultContrast: 10,
    vignette: 0.25,
  },
  atkinson_84: {
    id: 'atkinson_84',
    dexNo: '10',
    filmRef: 'Pocket & Mac',
    year: '1984',
    name: 'Pocket 1-Bit',
    moodTag: 'PURE PIXEL ART',
    description:
      'Bill Atkinson’s crisp 1-bit pixel dithering — ideal for GameBoy sprites & zine prints.',
    palette: [
      [18, 18, 17],
      [244, 243, 238],
    ],
    defaultPixelSize: 5,
    defaultContrast: 16,
    vignette: 0,
    hasGrid: true,
  },
};

export const AESTHETIC_LIST: AestheticPreset[] = Object.values(AESTHETICS);

export interface FrameOverlayMeta {
  id: FrameOverlayId;
  label: string;
  badge: string;
}

export const FRAME_OVERLAYS: FrameOverlayMeta[] = [
  { id: 'none', label: 'Clean', badge: 'RAW' },
  { id: 'cinema_bars', label: '2.39:1 Cinema', badge: 'IMAX' },
  { id: 'manga_speed', label: 'Manga Panel', badge: 'ゴゴゴ' },
  { id: 'pocket_dex', label: '4D Pocket', badge: 'DEX' },
  { id: 'trading_card', label: 'Hero Card', badge: 'CARD' },
  { id: 'crt_rec', label: 'Camcorder', badge: 'REC' },
];

export interface AspectFormatMeta {
  id: AspectFormatId;
  label: string;
  ratioText: string;
  width: number;
  height: number;
}

export const ASPECT_FORMATS: AspectFormatMeta[] = [
  { id: 'original', label: 'Original', ratioText: 'AUTO', width: 0, height: 0 },
  { id: 'ig_story', label: 'Instagram Story', ratioText: '9:16', width: 720, height: 1280 },
  { id: 'ig_post', label: 'Instagram Post', ratioText: '4:5', width: 864, height: 1080 },
  { id: 'wa_status', label: 'WhatsApp Status', ratioText: '9:16', width: 720, height: 1280 },
];
