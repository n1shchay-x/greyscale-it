export interface DecodedGifFrame {
  canvas: HTMLCanvasElement;
  durationMs: number;
}

export interface DecodedGifSequence {
  frames: DecodedGifFrame[];
  totalDurationSec: number;
  width: number;
  height: number;
}

interface ImageDecoderTrack {
  frameCount: number;
  repetitionCount?: number;
}

interface ImageDecoderResult {
  image: VideoFrame & { duration?: number | null };
}

interface ImageDecoderLike {
  tracks: {
    ready: Promise<void>;
    selectedTrack?: ImageDecoderTrack | null;
  };
  decode(options?: { frameIndex: number }): Promise<ImageDecoderResult>;
  close(): void;
}

type ImageDecoderCtor = new (init: {
  data: BufferSource;
  type: string;
}) => ImageDecoderLike;

export async function decodeAnimatedGif(file: File): Promise<DecodedGifSequence | null> {
  if (typeof window === 'undefined') return null;
  const Ctor = (window as unknown as { ImageDecoder?: ImageDecoderCtor }).ImageDecoder;
  if (!Ctor) return null;

  let decoder: ImageDecoderLike | null = null;
  try {
    const buffer = await file.arrayBuffer();
    decoder = new Ctor({ data: buffer, type: 'image/gif' });
    await decoder.tracks.ready;

    const frameCount = decoder.tracks.selectedTrack?.frameCount ?? 1;
    if (frameCount <= 1) return null; // Single-frame GIF handled as standard image

    const maxFrames = Math.min(frameCount, 240);
    const frames: DecodedGifFrame[] = [];
    let totalMs = 0;
    let width = 0;
    let height = 0;

    for (let i = 0; i < maxFrames; i++) {
      const res = await decoder.decode({ frameIndex: i });
      const vf = res.image;
      const w = vf.displayWidth || vf.codedWidth;
      const h = vf.displayHeight || vf.codedHeight;
      width = w;
      height = h;

      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (ctx) ctx.drawImage(vf, 0, 0, w, h);

      const durUs = typeof vf.duration === 'number' && vf.duration > 0 ? vf.duration : 80000;
      const durationMs = Math.max(20, Math.round(durUs / 1000));
      vf.close();

      frames.push({ canvas: c, durationMs });
      totalMs += durationMs;
    }

    return {
      frames,
      totalDurationSec: totalMs / 1000,
      width,
      height,
    };
  } catch {
    return null;
  } finally {
    decoder?.close();
  }
}
