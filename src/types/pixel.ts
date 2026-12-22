export type AestheticId =
  | 'sin_city'
  | 'dune_giedi'
  | 'matrix_1999'
  | 'blade_runner_2049'
  | 'spider_screentone'
  | 'oppenheimer_23'
  | 'lighthouse_1919'
  | 'in_the_mood'
  | 'casablanca_42'
  | 'atkinson_84';

export type FrameOverlayId =
  | 'none'
  | 'cinema_bars'
  | 'manga_speed'
  | 'pocket_dex'
  | 'trading_card'
  | 'crt_rec';

export type AspectFormatId = 'original' | 'ig_story' | 'ig_post' | 'wa_status';
export type FitModeId = 'matte' | 'crop';

export interface AestheticPreset {
  id: AestheticId;
  dexNo: string;
  filmRef: string;
  year: string;
  name: string;
  moodTag: string;
  description: string;
  palette: [number, number, number][];
  defaultPixelSize: number;
  defaultContrast: number;
  vignette: number; // 0..0.6
  channelWeights?: [number, number, number];
  selectiveCrimson?: boolean;
  hasGrid?: boolean;
  hasScanlines?: boolean;
}

export interface RenderSettings {
  aesthetic: AestheticId;
  pixelSize: number; // 1..24
  contrast: number; // -40..60
  brightness: number; // -35..35
  grain: number; // 0..35
  invert: boolean;
  mirrorSource?: boolean;
  showGrid: boolean;
  blueprintCoords: boolean;
  frameOverlay: FrameOverlayId;
  aspectFormat: AspectFormatId;
  fitMode: FitModeId;
  cardTitle: string;
  cardLevel: string;
}

export interface ShadeStat {
  hex: string;
  rgb: [number, number, number];
  count: number;
  percent: number;
}

export interface RenderMetrics {
  cols: number;
  rows: number;
  totalBlocks: number;
  shades: ShadeStat[];
}

export type MediaKind = 'image' | 'video' | 'camera' | 'sample';

export interface LoadedMedia {
  kind: MediaKind;
  name: string;
  width: number;
  height: number;
  durationSec?: number;
  objectUrl?: string;
}
