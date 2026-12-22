import { AESTHETICS, ASPECT_FORMATS } from '@/lib/aesthetics';
import type { RenderMetrics, RenderSettings, ShadeStat } from '@/types/pixel';

const BAYER_4X4 = [
  [-0.46875, 0.03125, -0.34375, 0.15625],
  [0.28125, -0.21875, 0.40625, -0.09375],
  [-0.28125, 0.21875, -0.40625, 0.09375],
  [0.46875, -0.03125, 0.34375, -0.15625],
];

let sampleCanvas: HTMLCanvasElement | null = null;
let sampleCtx: CanvasRenderingContext2D | null = null;
let composeCanvas: HTMLCanvasElement | null = null;
let composeCtx: CanvasRenderingContext2D | null = null;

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

function drawWithOptionalMirror(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  mirror: boolean
) {
  ctx.save();
  if (mirror) {
    ctx.translate(dx * 2 + dw, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, dx, dy, dw, dh);
  ctx.restore();
}

export function composeAspectSource(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  settings: RenderSettings,
  maxRenderWidth = 960
): {
  canvas: HTMLCanvasElement | HTMLImageElement | HTMLVideoElement;
  outW: number;
  outH: number;
} {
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

  if (!srcW || !srcH) {
    return { canvas: source, outW: 640, outH: 480 };
  }

  const mirror = Boolean(settings.mirrorSource);

  if (settings.aspectFormat === 'original') {
    const scale = srcW > maxRenderWidth ? maxRenderWidth / srcW : 1;
    const outW = Math.max(64, Math.round(srcW * scale));
    const outH = Math.max(64, Math.round(srcH * scale));
    if (!mirror) {
      return { canvas: source, outW, outH };
    }
    if (!composeCanvas) {
      composeCanvas = document.createElement('canvas');
      composeCtx = composeCanvas.getContext('2d');
    }
    if (composeCanvas.width !== outW || composeCanvas.height !== outH) {
      composeCanvas.width = outW;
      composeCanvas.height = outH;
    }
    if (!composeCtx) return { canvas: source, outW, outH };
    drawWithOptionalMirror(composeCtx, source, 0, 0, outW, outH, true);
    return { canvas: composeCanvas, outW, outH };
  }

  const fmt = ASPECT_FORMATS.find((f) => f.id === settings.aspectFormat)!;
  const scale = fmt.width > maxRenderWidth ? maxRenderWidth / fmt.width : 1;
  const outW = Math.max(64, Math.round(fmt.width * scale));
  const outH = Math.max(64, Math.round(fmt.height * scale));

  if (!composeCanvas) {
    composeCanvas = document.createElement('canvas');
    composeCtx = composeCanvas.getContext('2d');
  }
  if (composeCanvas.width !== outW || composeCanvas.height !== outH) {
    composeCanvas.width = outW;
    composeCanvas.height = outH;
  }
  if (!composeCtx) return { canvas: source, outW, outH };

  composeCtx.fillStyle = '#111111';
  composeCtx.fillRect(0, 0, outW, outH);

  const srcAspect = srcW / srcH;
  const dstAspect = outW / outH;

  if (settings.fitMode === 'crop') {
    let drawW = outW;
    let drawH = outH;
    let dx = 0;
    let dy = 0;
    if (srcAspect > dstAspect) {
      drawW = outH * srcAspect;
      dx = (outW - drawW) / 2;
    } else {
      drawH = outW / srcAspect;
      dy = (outH - drawH) / 2;
    }
    drawWithOptionalMirror(composeCtx, source, dx, dy, drawW, drawH, mirror);
  } else {
    const padX = Math.round(outW * 0.05);
    const availW = outW - padX * 2;
    const availH = outH - padX * 2;
    let drawW = availW;
    let drawH = availW / srcAspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = availH * srcAspect;
    }
    const dx = Math.round((outW - drawW) / 2);
    const dy = Math.round((outH - drawH) / 2);
    drawWithOptionalMirror(composeCtx, source, dx, dy, drawW, drawH, mirror);
  }

  return { canvas: composeCanvas, outW, outH };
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

  const preset = AESTHETICS[settings.aesthetic];

  if (mode === 'cinema_bars') {
    const barH = Math.max(20, Math.round(outH * 0.09));
    ctx.fillStyle = '#0B0B0C';
    ctx.fillRect(0, 0, outW, barH);
    ctx.fillRect(0, outH - barH, outW, barH);

    ctx.fillStyle = 'rgba(244,243,238,0.65)';
    ctx.font = `600 ${Math.max(9, Math.round(barH * 0.28))}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${preset.filmRef.toUpperCase()} (${preset.year}) // ${preset.moodTag}`,
      outW / 2,
      outH - barH / 2
    );
    return;
  }

  if (mode === 'manga_speed') {
    const border = Math.max(5, Math.round(outW * 0.014));
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = border * 2;
    ctx.strokeRect(0, 0, outW, outH);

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

    const tagW = Math.max(88, Math.round(outW * 0.16));
    const tagH = Math.max(24, Math.round(outH * 0.055));
    ctx.fillStyle = '#141414';
    ctx.fillRect(border + 8, border + 8, tagW, tagH);
    ctx.fillStyle = '#F4F3EF';
    ctx.font = `700 ${Math.max(10, Math.round(tagH * 0.52))}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ゴゴゴ // FX', border + 8 + tagW / 2, border + 8 + tagH / 2);
    return;
  }

  if (mode === 'pocket_dex') {
    const barH = Math.max(28, Math.round(outH * 0.07));
    ctx.fillStyle = '#1A1A19';
    ctx.fillRect(0, outH - barH, outW, barH);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, outW - 4, outH - 4);
    ctx.fillStyle = '#FF3B1D';
    ctx.fillRect(14, outH - barH / 2 - 4, 8, 8);
    ctx.fillStyle = '#E5E3DB';
    ctx.font = `700 ${Math.max(10, Math.round(barH * 0.38))}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`4D-DEX // #${preset.dexNo}`, 30, outH - barH / 2);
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

    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(pad, outH - pad - footerH, outW - pad * 2, footerH);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, outH - pad - footerH);
    ctx.lineTo(outW - pad, outH - pad - footerH);
    ctx.stroke();

    const title = (settings.cardTitle || 'HERO // 001').toUpperCase().slice(0, 22);
    const lvl = (settings.cardLevel || 'LVL 9001').toUpperCase().slice(0, 14);

    ctx.fillStyle = '#141414';
    ctx.font = `700 ${Math.max(12, Math.round(footerH * 0.35))}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, pad + 12, outH - pad - footerH * 0.56);

    ctx.fillStyle = '#66645E';
    ctx.font = `600 ${Math.max(9, Math.round(footerH * 0.22))}px monospace`;
    ctx.fillText(`${preset.filmRef.toUpperCase()} • GREYSCALE EDITION`, pad + 12, outH - pad - footerH * 0.22);

    const pillW = Math.max(80, Math.round(outW * 0.18));
    const pillH = Math.round(footerH * 0.56);
    ctx.fillStyle = '#141414';
    ctx.fillRect(outW - pad - pillW - 10, outH - pad - footerH / 2 - pillH / 2, pillW, pillH);
    ctx.fillStyle = '#F4F3EF';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(10, Math.round(pillH * 0.44))}px monospace`;
    ctx.fillText(lvl, outW - pad - pillW / 2 - 10, outH - pad - footerH / 2);
    return;
  }

  if (mode === 'crt_rec') {
    const fontSize = Math.max(11, Math.round(outH * 0.03));
    ctx.fillStyle = 'rgba(16, 16, 16, 0.78)';
    ctx.fillRect(14, 14, fontSize * 8.4, fontSize * 1.8);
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
  const { canvas: composedSrc, outW, outH } = composeAspectSource(source, settings, maxRenderWidth);

  if (targetCanvas.width !== outW || targetCanvas.height !== outH) {
    targetCanvas.width = outW;
    targetCanvas.height = outH;
  }

  const outCtx = targetCanvas.getContext('2d');
  if (!outCtx) return null;

  const px = Math.max(1, Math.min(28, Math.round(settings.pixelSize)));
  const cols = Math.max(16, Math.floor(outW / px));
  const rows = Math.max(16, Math.floor(outH / px));

  const sCtx = getSampleBuffer(cols, rows);
  if (!sCtx) return null;

  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = 'medium';
  sCtx.drawImage(composedSrc, 0, 0, cols, rows);

  const imgData = sCtx.getImageData(0, 0, cols, rows);
  const data = imgData.data;

  const preset = AESTHETICS[settings.aesthetic];
  const palette = settings.invert ? [...preset.palette].reverse() : preset.palette;
  const shadeCounts = collectMetrics ? new Uint32Array(palette.length) : null;
  const weights = preset.channelWeights || [0.2126, 0.7152, 0.0722];

  const contrastFactor =
    (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));

  const lumGrid = new Float32Array(cols * rows);
  const redMask = preset.selectiveCrimson ? new Uint8Array(cols * rows) : null;

  const cx = cols / 2;
  const cy = rows / 2;
  const maxDistSq = cx * cx + cy * cy;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      // Sin City selective crimson detector
      if (redMask) {
        const redDiff = r - Math.max(g, b);
        if (r > 92 && redDiff > 38 && r > g * 1.4 && r > b * 1.4) {
          redMask[idx] = 1;
        }
      }

      let lum = weights[0] * r + weights[1] * g + weights[2] * b;
      lum = contrastFactor * (lum - 128) + 128 + settings.brightness * 1.4;

      // Subtle cinematic vignette baked into luminance for surreal depth
      if (preset.vignette > 0) {
        const dx = x - cx;
        const dy = y - cy;
        const distNorm = (dx * dx + dy * dy) / maxDistSq;
        lum *= 1 - distNorm * preset.vignette;
      }

      if (settings.grain > 0) {
        lum += hashNoise(x, y) * settings.grain * 1.5;
      }
      lumGrid[idx] = clamp255(lum);
    }
  }

  // Spider-Verse Ben-Day Screentone Dot Shader
  if (settings.aesthetic === 'spider_screentone') {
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
        const darkness = settings.invert ? l / 255 : 1 - l / 255;
        const r = darkness * maxRadius;
        if (r > 0.45) {
          const offsetX = y % 2 === 0 ? 0.5 : 0.78;
          outCtx.beginPath();
          outCtx.arc((x + offsetX) * cellW, (y + 0.5) * cellH, r, 0, Math.PI * 2);
          outCtx.fill();
        }
      }
    }
  } else {
    const levels = palette.length - 1;
    const stepSpread = 255 / Math.max(levels, 1);

    if (settings.aesthetic === 'atkinson_84' || settings.aesthetic === 'sin_city') {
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
          if (redMask && redMask[idx] === 1) {
            // Vivid Sin City selective crimson ink
            const origR = data[p];
            data[p] = clamp255(Math.round(origR * 1.15));
            data[p + 1] = 22;
            data[p + 2] = 36;
          } else {
            data[p] = rgb[0];
            data[p + 1] = rgb[1];
            data[p + 2] = rgb[2];
          }
          data[p + 3] = 255;
        }
      }
    } else {
      const bayerAmp =
        settings.aesthetic === 'dune_giedi' || settings.aesthetic === 'lighthouse_1919'
          ? stepSpread * 0.42
          : settings.aesthetic === 'oppenheimer_23' || settings.aesthetic === 'casablanca_42'
          ? stepSpread * 0.35
          : stepSpread * 0.55;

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

    // Optional pixel grid lines (only when cell size >= 4px so cinema 2px mode stays pure!)
    if ((settings.showGrid || settings.blueprintCoords) && px >= 4) {
      outCtx.fillStyle = settings.invert ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.15)';
      const cellW = outW / cols;
      const cellH = outH / rows;
      for (let x = 1; x < cols; x++) outCtx.fillRect(Math.round(x * cellW), 0, 1, outH);
      for (let y = 1; y < rows; y++) outCtx.fillRect(0, Math.round(y * cellH), outW, 1);
    }

    // Matrix / CRT fine phosphor scanlines
    if (preset.hasScanlines) {
      outCtx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      const ribStep = Math.max(3, Math.round(px * 0.75));
      for (let y = 0; y < outH; y += ribStep) outCtx.fillRect(0, y, outW, 1);
    }
  }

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
    for (let x = 0; x < cols; x += colStep) outCtx.fillText(String(x + 1), (x + 0.5) * cellW, 8);
    for (let y = 0; y < rows; y += rowStep) outCtx.fillText(String(y + 1), 11, (y + 0.5) * cellH);
  }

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
