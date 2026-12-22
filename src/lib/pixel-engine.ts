import { AESTHETICS } from '@/lib/aesthetics';
import type { RenderSettings } from '@/types/pixel';

// 4x4 normalized Bayer threshold matrix (-0.5 .. +0.5)
const BAYER_4X4 = [
  [-0.46875, 0.03125, -0.34375, 0.15625],
  [0.28125, -0.21875, 0.40625, -0.09375],
  [-0.28125, 0.21875, -0.40625, 0.09375],
  [0.46875, -0.03125, 0.34375, -0.15625],
];

// Reusable offscreen downsample buffer so 60fps video loops stay allocation-light
let sampleCanvas: HTMLCanvasElement | null = null;
let sampleCtx: CanvasRenderingContext2D | null = null;

function getSampleBuffer(cols: number, rows: number): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!sampleCanvas) {
    sampleCanvas = document.createElement('canvas');
    sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (sampleCanvas.width !== cols || sampleCanvas.height !== rows) {
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
  }
  return sampleCtx;
}

function clamp255(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

function hashNoise(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n) - 0.5;
}

function quantizeToPalette(lum: number, palette: [number, number, number][]): {
  rgb: [number, number, number];
  idx: number;
} {
  const levels = palette.length - 1;
  const idx = Math.min(levels, Math.max(0, Math.round((clamp255(lum) / 255) * levels)));
  return { rgb: palette[idx], idx };
}

export function renderPixelGreyscale(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  settings: RenderSettings,
  maxRenderWidth = 960
): void {
  const srcW =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
      ? source.naturalWidth || source.width
      : source.width;
  const srcH =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
      ? source.naturalHeight || source.height
      : source.height;

  if (!srcW || !srcH) return;

  const scale = srcW > maxRenderWidth ? maxRenderWidth / srcW : 1;
  const outW = Math.max(64, Math.round(srcW * scale));
  const outH = Math.max(64, Math.round(srcH * scale));

  if (targetCanvas.width !== outW || targetCanvas.height !== outH) {
    targetCanvas.width = outW;
    targetCanvas.height = outH;
  }

  const outCtx = targetCanvas.getContext('2d');
  if (!outCtx) return;

  const px = Math.max(2, Math.min(32, Math.round(settings.pixelSize)));
  const cols = Math.max(12, Math.floor(outW / px));
  const rows = Math.max(12, Math.floor(outH / px));

  const sCtx = getSampleBuffer(cols, rows);
  if (!sCtx) return;

  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = 'medium';
  sCtx.drawImage(source, 0, 0, cols, rows);

  const imgData = sCtx.getImageData(0, 0, cols, rows);
  const data = imgData.data;

  const preset = AESTHETICS[settings.aesthetic];
  const palette = settings.invert ? [...preset.palette].reverse() : preset.palette;

  const contrastFactor =
    (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));

  // Build luminance float grid
  const lumGrid = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      // Rec.709 perceptual luminance
      let lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      lum = contrastFactor * (lum - 128) + 128 + settings.brightness * 1.4;
      if (settings.grain > 0) {
        lum += hashNoise(x, y) * settings.grain * 1.6;
      }
      lumGrid[y * cols + x] = clamp255(lum);
    }
  }

  // ASCII / Micro-Glyph direct tile rendering path
  if (settings.aesthetic === 'ascii_glyph') {
    const bg = palette[0];
    outCtx.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
    outCtx.fillRect(0, 0, outW, outH);

    const cellW = outW / cols;
    const cellH = outH / rows;
    const glyphs = [' ', '·', ':', '+', '*', '#', '█'];
    outCtx.font = `700 ${Math.max(7, Math.floor(Math.min(cellW, cellH) * 0.95))}px monospace`;
    outCtx.textAlign = 'center';
    outCtx.textBaseline = 'middle';

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const l = lumGrid[y * cols + x];
        const bayerShift = BAYER_4X4[y & 3][x & 3] * 26;
        const v = clamp255(l + bayerShift);
        const gIdx = Math.min(glyphs.length - 1, Math.floor((v / 256) * glyphs.length));
        const { rgb } = quantizeToPalette(v, palette);
        if (glyphs[gIdx] !== ' ') {
          outCtx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
          outCtx.fillText(glyphs[gIdx], (x + 0.5) * cellW, (y + 0.5) * cellH);
        }
      }
    }
    return;
  }

  // Dither & quantize onto cell buffer
  const levels = palette.length - 1;
  const stepSpread = 255 / levels;

  if (settings.aesthetic === 'mac_atkinson') {
    // Bill Atkinson 1-bit dithering (diffuses 6/8 of error -> crisp high-contrast whites & blacks)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        const oldVal = lumGrid[idx];
        const { rgb } = quantizeToPalette(oldVal, palette);
        const newVal = (rgb[0] + rgb[1] + rgb[2]) / 3;
        const err = (oldVal - newVal) / 8;

        if (x + 1 < cols) lumGrid[idx + 1] += err;
        if (x + 2 < cols) lumGrid[idx + 2] += err;
        if (y + 1 < rows) {
          if (x - 1 >= 0) lumGrid[idx + cols - 1] += err;
          lumGrid[idx + cols] += err;
          if (x + 1 < cols) lumGrid[idx + cols + 1] += err;
        }
        if (y + 2 < rows) lumGrid[idx + cols * 2] += err;

        const p = idx * 4;
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      }
    }
  } else {
    const bayerAmp =
      settings.aesthetic === 'bayer_riso'
        ? stepSpread * 0.92
        : settings.aesthetic === 'playdate_crank'
        ? stepSpread * 0.72
        : settings.aesthetic === 'dmg_pocket'
        ? stepSpread * 0.65
        : settings.aesthetic === 'noir_stipple'
        ? stepSpread * 0.55
        : stepSpread * 0.45;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        const threshold = BAYER_4X4[y & 3][x & 3] * bayerAmp;
        const { rgb } = quantizeToPalette(lumGrid[idx] + threshold, palette);
        const p = idx * 4;
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      }
    }
  }

  sCtx.putImageData(imgData, 0, 0);

  // Upscale crisply with nearest-neighbor pixel blocks
  outCtx.imageSmoothingEnabled = false;
  outCtx.drawImage(sCtx.canvas, 0, 0, cols, rows, 0, 0, outW, outH);

  // Optional LCD pixel grid lines
  if ((settings.showGrid || preset.hasGrid) && px >= 4) {
    outCtx.fillStyle = settings.invert ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.16)';
    const cellW = outW / cols;
    const cellH = outH / rows;
    for (let x = 1; x < cols; x++) {
      outCtx.fillRect(Math.round(x * cellW), 0, 1, outH);
    }
    for (let y = 1; y < rows; y++) {
      outCtx.fillRect(0, Math.round(y * cellH), outW, 1);
    }
  }

  // Optional Trinitron horizontal scanline ribs
  if (preset.hasScanlines) {
    outCtx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    const ribStep = Math.max(3, Math.round(px * 0.6));
    for (let y = 0; y < outH; y += ribStep) {
      outCtx.fillRect(0, y, outW, 1);
    }
  }
}
