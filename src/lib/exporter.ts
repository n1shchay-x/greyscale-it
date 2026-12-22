import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import { renderPixelGreyscale } from '@/lib/pixel-engine';
import type { DecodedGifSequence } from '@/lib/gif-frames';
import type { RenderSettings } from '@/types/pixel';

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCanvasPng(canvas: HTMLCanvasElement, baseName: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Unable to encode PNG.');
  downloadBlob(blob, `${baseName}.png`);
}

export async function shareOrDownloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  title: string
): Promise<'shared' | 'downloaded'> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Unable to encode image.');

  const file = new File([blob], filename, { type: 'image/png' });
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title,
        text: 'Made with greyscale it.',
      });
      return 'shared';
    } catch {
      // User dismissed share sheet -> fall back to direct download
    }
  }

  downloadBlob(blob, filename);
  return 'downloaded';
}

export async function copyCanvasPngToClipboard(canvas: HTMLCanvasElement): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.write) return false;
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

export async function exportGifFromFrames(
  gifSeq: DecodedGifSequence,
  settings: RenderSettings,
  clipStartSec: number,
  clipEndSec: number,
  onProgress: (pct: number) => void
): Promise<Blob> {
  const targetCanvas = document.createElement('canvas');
  const gif = GIFEncoder();

  // Filter frames within [clipStartSec, clipEndSec]
  let elapsed = 0;
  const selectedFrames = gifSeq.frames.filter((f) => {
    const start = elapsed;
    elapsed += f.durationMs / 1000;
    return elapsed >= clipStartSec && start <= clipEndSec;
  });

  const framesToRender = selectedFrames.length > 0 ? selectedFrames : gifSeq.frames.slice(0, 1);

  for (let i = 0; i < framesToRender.length; i++) {
    const frame = framesToRender[i];
    renderPixelGreyscale(frame.canvas, targetCanvas, settings, 540);
    const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) continue;

    const { data, width, height } = ctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
    const palette = quantize(data, 32);
    const indexed = applyPalette(data, palette);

    gif.writeFrame(indexed, width, height, {
      palette,
      delay: frame.durationMs,
      repeat: 0,
    });

    onProgress(Math.round(((i + 1) / framesToRender.length) * 100));
    if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
  }

  gif.finish();
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'image/gif' });
}

export async function exportAnimatedGifFromVideo(
  video: HTMLVideoElement,
  settings: RenderSettings,
  clipStartSec: number,
  clipEndSec: number,
  onProgress: (pct: number) => void
): Promise<Blob> {
  const duration = Math.min(Math.max(clipEndSec - clipStartSec, 1), 10);
  const fps = 12;
  const totalFrames = Math.max(12, Math.round(duration * fps));
  const delayMs = Math.round(1000 / fps);

  const wasPaused = video.paused;
  video.pause();

  const targetCanvas = document.createElement('canvas');
  const gif = GIFEncoder();

  for (let i = 0; i < totalFrames; i++) {
    const targetTime = Math.min(
      clipStartSec + (i / totalFrames) * duration,
      Math.max(0, (video.duration || duration) - 0.02)
    );

    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        resolve();
      };
      video.addEventListener('seeked', onSeeked);
      video.currentTime = targetTime;
    });

    renderPixelGreyscale(video, targetCanvas, settings, 480);
    const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) continue;

    const { data, width, height } = ctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
    const palette = quantize(data, 32);
    const indexed = applyPalette(data, palette);

    gif.writeFrame(indexed, width, height, {
      palette,
      delay: delayMs,
      repeat: 0,
    });

    onProgress(Math.round(((i + 1) / totalFrames) * 100));
  }

  gif.finish();
  if (!wasPaused) {
    video.play().catch(() => {});
  }
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'image/gif' });
}

export async function exportWebmFromVideo(
  video: HTMLVideoElement,
  settings: RenderSettings,
  clipStartSec: number,
  clipEndSec: number,
  onProgress: (pct: number) => void
): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser; try Animated GIF export.');
  }

  const recordCanvas = document.createElement('canvas');
  renderPixelGreyscale(video, recordCanvas, settings, 720);

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm')
    ? 'video/webm'
    : '';

  if (!mimeType) {
    throw new Error('WebM recording unsupported here; use Animated GIF export instead.');
  }

  const stream = recordCanvas.captureStream(24);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const durationMs = Math.min(Math.max((clipEndSec - clipStartSec) * 1000, 1000), 10000);

  video.pause();
  await new Promise<void>((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = clipStartSec;
  });

  return new Promise<Blob>((resolve, reject) => {
    let rafId = 0;
    const startTime = performance.now();

    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      stream.getTracks().forEach((t) => t.stop());
      resolve(new Blob(chunks, { type: 'video/webm' }));
    };

    recorder.onerror = () => {
      cancelAnimationFrame(rafId);
      stream.getTracks().forEach((t) => t.stop());
      reject(new Error('Failed during WebM encoding.'));
    };

    recorder.start(100);
    video.play().catch(() => {});

    const tick = () => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      onProgress(pct);
      renderPixelGreyscale(video, recordCanvas, settings, 720);

      if (elapsed >= durationMs || video.currentTime >= clipEndSec) {
        video.pause();
        if (recorder.state === 'recording') recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });
}
