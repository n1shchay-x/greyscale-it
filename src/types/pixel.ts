export type AestheticId =
  | 'mac_atkinson'
  | 'dmg_pocket'
  | 'bayer_riso'
  | 'playdate_crank'
  | 'trinitron_crt'
  | 'ascii_glyph'
  | 'noir_stipple';

export interface AestheticPreset {
  id: AestheticId;
  code: string;
  name: string;
  eraTag: string;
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
  contrast: number; // -50..60
  brightness: number; // -40..40
  grain: number; // 0..40
  invert: boolean;
  showGrid: boolean;
}

export type MediaKind = 'image' | 'video' | 'sample';

export interface LoadedMedia {
  kind: MediaKind;
  name: string;
  width: number;
  height: number;
  durationSec?: number; // For videos
  objectUrl?: string;
}
