import { AESTHETICS } from '@/lib/aesthetics';
import type { RenderMetrics, RenderSettings, ShadeStat } from '@/types/pixel';

const BAYER_4X4 = [
  [-0.46875, 0.03125, -0.34375, 0.15625],
  [0.28125, -0.21875, 0.40625, -0.09375],
  [-0.28125, 0.21875, -0.40625, 0.09375],
  [0.46875, -0.03125, 0.34375, -0.15625],
];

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

function rgbToHex(rgb: [number, number, number]): string {
  return (
    '#' +
    rgb
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

function hashNoise(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n) - 0.5;
}

function quantizeToPalette(
  lum: number,
  palette: [number, number, number][]
): { rgb: [number, number, number]; idx: number } {
  const levels = palette.length - 1;
  const idx = Math.min(levels, Math.max(0, Math.round((clamp255(lum) / 255) * levels)));
  return { rgb: palette[idx], idx };
}

function drawFrameOverlay(
  ctx: CanvasRenderingContext2D,
  outW: number,
  outH: number,
  settings: RenderSettings,
  cols: number,
  rows: number
) {
  const mode = settings.frameOverlay;
  if (mode === 'none') return;

  if (mode === 'manga_speed') {
    // Crisp black ink comic frame + radiating monochrome speedlines on corners
    const border = Math.max(6, Math.round(outW * 0.015));
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = border * 2;
    ctx.strokeRect(0, 0, outW, outH);

    // Subtle radial speedlines near outer perimeter
    ctx.save();
    ctx.strokeStyle = settings.invert ? 'rgba(244,243,238,0.42)' : 'rgba(20,20,20,0.42)';
    const cx = outW / 2;
    const cy = outH / 2;
    const diag = Math.hypot(cx, cy);
    for (let i = 0; i < 64; i++) {
      const ang = (i / 64) * Math.PI * 2;
      const innerR = diag * (0.68 + ((i * 7) % 5) * 0.03);
      ctx.lineWidth = (i % 3) + 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
      ctx.lineTo(cx + Math.cos(ang) * diag, cy + Math.sin(ang) * diag);
      ctx.stroke();
    }
    ctx.restore();

    // Corner SFX stamp ("MENACING" katakana ゴゴゴ)
    const tagW = Math.max(92, Math.round(outW * 0.16));
    const tagH = Math.max(26, Math.round(outH * 0.06));
    ctx.fillStyle = '#141414';
    ctx.fillRect(border + 8, border + 8, tagW, tagH);
    ctx.fillStyle = '#F4F3EF';
    ctx.font = `700 ${Math.max(11, Math.round(tagH * 0.55))}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ゴゴゴ // FX', border + 8 + tagW / 2, border + 8 + tagH / 2);
    return;
  }

  if (mode === 'pocket_dex') {
    const barH = Math.max(30, Math.round(outH * 0.075));
    ctx.fillStyle = '#1A1A19';
    ctx.fillRect(0, outH - barH, outW, barH);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, outW - 4, outH - 4);

    // Little battery LED dot
    ctx.fillStyle = '#FF3B1D';
    ctx.fillRect(14, outH - barH / 2 - 4, 8, 8);

    ctx.fillStyle = '#E5E3DB';
    ctx.font = `700 ${Math.max(10, Math.round(barH * 0.4))}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`4D-DEX // ${AESTHETICS[settings.aesthetic].dexNo}`, 30, outH - barH / 2);

    ctx.textAlign = 'right';
    ctx.fillText(`${cols}×${rows} PX`, outW - 14, outH - barH / 2);
    return;
  }

  if (mode === 'trading_card') {
    const pad = Math.max(12, Math.round(outW * 0.025));
    const footerH = Math.max(52, Math.round(outH * 0.13));
    ctx.strokeStyle = '#F4F3EF';
    ctx.lineWidth = pad;
    ctx.strokeRect(pad / 2, pad / 2, outW - pad, outH - pad);

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, outW - pad * 2, outH - pad * 2);

    // Collectible card bottom nameplate
    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(pad, outH - pad - footerH, outW - pad * 2, footerH);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, outH - pad - footerH);
    ctx.lineTo(outW - pad, outH - pad - footerH);
    ctx.stroke();

    const title = (settings.cardTitle || 'PLAYER ONE').toUpperCase().slice(0, 22);
    const lvl = (settings.cardLevel || 'LVL 9001').toUpperCase().slice(0, 14);

    ctx.fillStyle = '#141414';
    ctx.font = `700 ${Math.max(13, Math.round(footerH * 0.36))}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, pad + 12, outH - pad - footerH * 0.56);

    ctx.fillStyle = '#66645E';
    ctx.font = `600 ${Math.max(10, Math.round(footerH * 0.22))}px monospace`;
    ctx.fillText(`EDITION: ${AESTHETICS[settings.aesthetic].code} • GREYSCALE SERIES`, pad + 12, outH - pad - footerH * 0.22);

    // Power pill
    const pillW = Math.max(84, Math.round(outW * 0.18));
    const pillH = Math.round(footerH * 0.56);
    ctx.fillStyle = '#141414';
    ctx.fillRect(outW - pad - pillW - 10, outH - pad - footerH / 2 - pillH / 2, pillW, pillH);
    ctx.fillStyle = '#F4F3EF';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(10, Math.round(pillH * 0.45))}px monospace`;
    ctx.fillText(lvl, outW - pad - pillW / 2 - 10, outH - pad - footerH / 2);
    return;
  }

  if (mode === 'crt_rec') {
    const fontSize = Math.max(11, Math.round(outH * 0.032));
    ctx.fillStyle = 'rgba(20, 20, 20, 0.72)';
    ctx.fillRect(14, 14, fontSize * 8.2, fontSize * 1.8);
    ctx.fillStyle = '#FF3B1D';
    ctx.beginPath();
    ctx.arc(28, 14 + fontSize * 0.9, fontSize * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F4F3EF';
    ctx.font = `700 ${fontSize}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('REC 00:10', 38, 14 + fontSize * 0.9);
  }
}

export function renderPixelGreyscale(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  settings: RenderSettings,
  maxRenderWidth = 960,
  collectMetrics = false
): RenderMetrics | null {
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

  if (!srcW || !srcH) return null;

  const scale = srcW > maxRenderWidth ? maxRenderWidth / srcW : 1;
  const outW = Math.max(64, Math.round(srcW * scale));
  const outH = Math.max(64, Math.round(srcH * scale));

  if (targetCanvas.width !== outW || targetCanvas.height !== outH) {
    targetCanvas.width = outW;
    targetCanvas.height = outH;
  }

  const outCtx = targetCanvas.getContext('2d');
  if (!outCtx) return null;

  const px = Math.max(2, Math.min(32, Math.round(settings.pixelSize)));
  const cols = Math.max(12, Math.floor(outW / px));
  const rows = Math.max(12, Math.floor(outH / px));

  const sCtx = getSampleBuffer(cols, rows);
  if (!sCtx) return null;

  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = 'medium';
  sCtx.drawImage(source, 0, 0, cols, rows);

  const imgData = sCtx.getImageData(0, 0, cols, rows);
  const data = imgData.data;

  const preset = AESTHETICS[settings.aesthetic];
  const palette = settings.invert ? [...preset.palette].reverse() : preset.palette;
  const shadeCounts = collectMetrics ? new Uint32Array(palette.length) : null;

  const contrastFactor =
    (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));

  const lumGrid = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      lum = contrastFactor * (lum - 128) + 128 + settings.brightness * 1.4;
      if (settings.grain > 0) {
        lum += hashNoise(x, y) * settings.grain * 1.6;
      }
      lumGrid[y * cols + x] = clamp255(lum);
    }
  }

  // Path A: Shonen / Spider-Verse Ben-Day Screentone Dot Matrix
  if (settings.aesthetic === 'manga_tone') {
    const paper = palette[palette.length - 1];
    const ink = palette[0];
    outCtx.fillStyle = `rgb(${paper[0]},${paper[1]},${paper[2]})`;
    outCtx.fillRect(0, 0, outW, outH);

    const cellW = outW / cols;
    const cellH = outH / rows;
    const maxRadius = Math.min(cellW, cellH) * 0.56;
    outCtx.fillStyle = `rgb(${ink[0]},${ink[1]},${ink[2]})`;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const l = lumGrid[y * cols + x];
        if (shadeCounts) {
          const { idx } = quantizeToPalette(l, palette);
          shadeCounts[idx]++;
        }
        // Darker luminance -> bigger ink dot (or reversed when inverted)
        const darkness = settings.invert ? l / 255 : 1 - l / 255;
        const r = darkness * maxRadius;
        if (r > 0.45) {
          const offsetX = y % 2 === 0 ? 0.5 : 0.75; // Staggered comic halftone grid
          outCtx.beginPath();
          outCtx.arc((x + offsetX) * cellW, (y + 0.5) * cellH, r, 0, Math.PI * 2);
          outCtx.fill();
        }
      }
    }
  }
  // Path B: Shinobi / Teletext Micro-Glyph Matrix
  else if (settings.aesthetic === 'ascii_glyph') {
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
        const { rgb, idx } = quantizeToPalette(v, palette);
        if (shadeCounts) shadeCounts[idx]++;
        if (glyphs[gIdx] !== ' ') {
          outCtx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
          outCtx.fillText(glyphs[gIdx], (x + 0.5) * cellW, (y + 0.5) * cellH);
        }
      }
    }
  }
  // Path C: Error Diffusion / Bayer Dither / Posterize
  else {
    const levels = palette.length - 1;
    const stepSpread = 255 / levels;

    if (settings.aesthetic === 'mac_atkinson') {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          const oldVal = lumGrid[idx];
          const { rgb, idx: pIdx } = quantizeToPalette(oldVal, palette);
          if (shadeCounts) shadeCounts[pIdx]++;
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
        settings.aesthetic === 'chibi_2bit'
          ? 0 // Pure crisp posterized blocks without dither noise
          : settings.aesthetic === 'gotham_noir'
          ? stepSpread * 0.35
          : settings.aesthetic === 'bayer_riso'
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
          const { rgb, idx: pIdx } = quantizeToPalette(lumGrid[idx] + threshold, palette);
          if (shadeCounts) shadeCounts[pIdx]++;
          const p = idx * 4;
          data[p] = rgb[0];
          data[p + 1] = rgb[1];
          data[p + 2] = rgb[2];
          data[p + 3] = 255;
        }
      }
    }

    sCtx.putImageData(imgData, 0, 0);
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(sCtx.canvas, 0, 0, cols, rows, 0, 0, outW, outH);

    // Optional LCD pixel grid lines
    if ((settings.showGrid || preset.hasGrid || settings.blueprintCoords) && px >= 4) {
      outCtx.fillStyle = settings.invert ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.18)';
      const cellW = outW / cols;
      const cellH = outH / rows;
      for (let x = 1; x < cols; x++) {
        outCtx.fillRect(Math.round(x * cellW), 0, 1, outH);
      }
      for (let y = 1; y < rows; y++) {
        outCtx.fillRect(0, Math.round(y * cellH), outW, 1);
      }
    }

    // Optional Scouter / Trinitron horizontal scanline ribs
    if (preset.hasScanlines) {
      outCtx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      const ribStep = Math.max(3, Math.round(px * 0.6));
      for (let y = 0; y < outH; y += ribStep) {
        outCtx.fillRect(0, y, outW, 1);
      }
    }
  }

  // Blueprint Coordinate Rulers (useful for Perler beads / Minecraft / cross-stitch builders!)
  if (settings.blueprintCoords) {
    outCtx.fillStyle = 'rgba(20,20,20,0.82)';
    outCtx.fillRect(0, 0, outW, 16);
    outCtx.fillRect(0, 0, 22, outH);
    outCtx.fillStyle = '#F4F3EF';
    outCtx.font = '600 9px monospace';
    outCtx.textAlign = 'center';
    outCtx.textBaseline = 'middle';
    const cellW = outW / cols;
    const cellH = outH / rows;
    const colStep = Math.max(1, Math.ceil(cols / 14));
    const rowStep = Math.max(1, Math.ceil(rows / 10));
    for (let x = 0; x < cols; x += colStep) {
      outCtx.fillText(String(x + 1), (x + 0.5) * cellW, 8);
    }
    for (let y = 0; y < rows; y += rowStep) {
      outCtx.fillText(String(y + 1), 11, (y + 0.5) * cellH);
    }
  }

  // Bake selected Frame Stamp directly into canvas so PNG/GIF/WebM exports include it!
  drawFrameOverlay(outCtx, outW, outH, settings, cols, rows);

  if (!shadeCounts) return null;

  const totalBlocks = cols * rows;
  const shades: ShadeStat[] = palette.map((rgb, i) => ({
    hex: rgbToHex(rgb),
    rgb,
    count: shadeCounts[i],
    percent: Math.round((shadeCounts[i] / Math.max(totalBlocks, 1)) * 100),
  }));

  return { cols, rows, totalBlocks, shades };
}
