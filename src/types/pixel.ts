export type AestheticId =
  | 'mac_atkinson'
  | 'manga_tone'
  | 'dmg_pocket'
  | 'gotham_noir'
  | 'crt_scouter'
  | 'bayer_riso'
  | 'playdate_crank'
  | 'ascii_glyph'
  | 'noir_stipple'
  | 'chibi_2bit';

export type FrameOverlayId =
  | 'none'
  | 'manga_speed'
  | 'pocket_dex'
  | 'trading_card'
  | 'crt_rec';

export interface AestheticPreset {
  id: AestheticId;
  dexNo: string;
  code: string;
  name: string;
  eraTag: string;
  nodHint: string;
  description: string;
  palette: [number, number, number][]; // Darkest to lightest RGB tuples
  defaultPixelSize: number;
  defaultContrast: number;
  hasGrid?: boolean;
  hasScanlines?: boolean;
}

export interface RenderSettings {
  aesthetic: AestheticId;
  pixelSize: number; // 2..28
  contrast: number; // -40..60
  brightness: number; // -35..35
  grain: number; // 0..35
  invert: boolean;
  showGrid: boolean;
  blueprintCoords: boolean;
  frameOverlay: FrameOverlayId;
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

export type MediaKind = 'image' | 'video' | 'sample';

export interface LoadedMedia {
  kind: MediaKind;
  name: string;
  width: number;
  height: number;
  durationSec?: number;
  objectUrl?: string;
}
