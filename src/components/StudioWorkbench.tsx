'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Download,
  Copy,
  Check,
  Shuffle,
  Play,
  Pause,
  Film,
  Image as ImageIcon,
  Scissors,
  RotateCcw,
  Eye,
  Maximize2,
  Minimize2,
  Grid3X3,
  Crosshair,
  Layers,
} from 'lucide-react';
import { ContactSheet } from '@/components/ContactSheet';
import {
  AnywhereDoorStamp,
  CapsuleOrbStamp,
  CassetteLoopArt,
  DisposableCamArt,
  GothamSignalStamp,
  HandheldConsoleArt,
  PixelCatStamp,
  ScouterVisorStamp,
  SpiderMaskStamp,
} from '@/components/PopIllustrations';
import { AESTHETIC_LIST, AESTHETICS, FRAME_OVERLAYS } from '@/lib/aesthetics';
import {
  copyCanvasPngToClipboard,
  downloadBlob,
  exportAnimatedGifFromVideo,
  exportCanvasPng,
  exportGifFromFrames,
  exportWebmFromVideo,
} from '@/lib/exporter';
import { decodeAnimatedGif, type DecodedGifSequence } from '@/lib/gif-frames';
import { renderPixelGreyscale } from '@/lib/pixel-engine';
import { SAMPLE_SCENES } from '@/lib/sample-scenes';
import type { AestheticId, LoadedMedia, RenderMetrics, RenderSettings } from '@/types/pixel';

const DEFAULT_SETTINGS: RenderSettings = {
  aesthetic: 'mac_atkinson',
  pixelSize: 4,
  contrast: 14,
  brightness: 0,
  grain: 6,
  invert: false,
  showGrid: false,
  blueprintCoords: false,
  frameOverlay: 'none',
  cardTitle: 'HERO // 001',
  cardLevel: 'LVL 9001',
};

export const StudioWorkbench: React.FC = () => {
  const [settings, setSettings] = useState<RenderSettings>(DEFAULT_SETTINGS);
  const [media, setMedia] = useState<LoadedMedia | null>(null);
  const [sourceVersion, setSourceVersion] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [metrics, setMetrics] = useState<RenderMetrics | null>(null);

  // Split compare, mobile sticky expand, pixel loupe & snap transition
  const [splitPercent, setSplitPercent] = useState(100);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [inspectedPixel, setInspectedPixel] = useState<{ hex: string; lum: number } | null>(null);
  const [snapPulse, setSnapPulse] = useState(false);

  // Video & Animated GIF playback / trim states (1s .. 10s rule)
  const [isPlaying, setIsPlaying] = useState(true);
  const [isGifAnimated, setIsGifAnimated] = useState(false);
  const [clipStartSec, setClipStartSec] = useState(0);
  const [clipDurationSec, setClipDurationSec] = useState(5);
  const [exportState, setExportState] = useState<{
    active: boolean;
    label: string;
    pct: number;
  }>({ active: false, label: '', pct: 0 });
  const [copiedPng, setCopiedPng] = useState(false);

  // Media element refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const rawCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeSourceRef = useRef<HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const gifSeqRef = useRef<DecodedGifSequence | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const preset = AESTHETICS[settings.aesthetic];

  const clearObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const triggerSnapPulse = useCallback(() => {
    setSnapPulse(true);
    setTimeout(() => setSnapPulse(false), 180);
  }, []);

  const loadSampleScene = useCallback((sceneId: string) => {
    const scene = SAMPLE_SCENES.find((s) => s.id === sceneId) || SAMPLE_SCENES[0];
    clearObjectUrl();
    gifSeqRef.current = null;
    setIsGifAnimated(false);
    if (videoElRef.current) {
      videoElRef.current.pause();
      videoElRef.current = null;
    }
    const canvas = scene.draw();
    activeSourceRef.current = canvas;
    setErrorMsg('');
    setMedia({
      kind: 'sample',
      name: scene.label,
      width: canvas.width,
      height: canvas.height,
    });
    setSourceVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadSampleScene('shibuya'), 0);
    return () => {
      clearTimeout(t);
      clearObjectUrl();
      if (videoElRef.current) videoElRef.current.pause();
    };
  }, [loadSampleScene]);

  const renderFrameNow = useCallback(
    (
      src: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null,
      collectStats = false
    ) => {
      if (!src || !outputCanvasRef.current) return;
      const result = renderPixelGreyscale(
        src,
        outputCanvasRef.current,
        settings,
        960,
        collectStats
      );
      if (result) setMetrics(result);

      if (rawCanvasRef.current) {
        const outW = outputCanvasRef.current.width;
        const outH = outputCanvasRef.current.height;
        if (rawCanvasRef.current.width !== outW || rawCanvasRef.current.height !== outH) {
          rawCanvasRef.current.width = outW;
          rawCanvasRef.current.height = outH;
        }
        const rCtx = rawCanvasRef.current.getContext('2d');
        if (rCtx) rCtx.drawImage(src, 0, 0, outW, outH);
      }
    },
    [settings]
  );

  // Static image / sample re-render (collects exact shade breakdown for Blueprint mode)
  useEffect(() => {
    if (!media) return;
    if (media.kind === 'image' || media.kind === 'sample') {
      const t = setTimeout(() => renderFrameNow(activeSourceRef.current, true), 0);
      return () => clearTimeout(t);
    }
  }, [media, sourceVersion, settings, renderFrameNow]);

  // Animated GIF / Video loop renderer
  useEffect(() => {
    if (!media) return;

    if (isGifAnimated && gifSeqRef.current && media.kind === 'video') {
      const seq = gifSeqRef.current;
      let frameIdx = 0;
      let rafId = 0;
      let lastSwitch = performance.now();

      const drawGifTick = (now: number) => {
        const frame = seq.frames[frameIdx];
        if (frame) {
          activeSourceRef.current = frame.canvas;
          renderFrameNow(frame.canvas, frameIdx === 0);
          if (isPlaying && now - lastSwitch >= frame.durationMs) {
            lastSwitch = now;
            frameIdx = (frameIdx + 1) % seq.frames.length;
          }
        }
        rafId = requestAnimationFrame(drawGifTick);
      };

      rafId = requestAnimationFrame(drawGifTick);
      return () => cancelAnimationFrame(rafId);
    }

    const video = videoElRef.current;
    if (media.kind === 'video' && video) {
      let rafId = 0;
      let frameTick = 0;
      const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);

      const drawVideoTick = () => {
        if (video.readyState >= 2) {
          if (isPlaying && video.currentTime >= clipEnd) {
            video.currentTime = clipStartSec;
          }
          renderFrameNow(video, frameTick % 20 === 0);
          frameTick++;
        }
        rafId = requestAnimationFrame(drawVideoTick);
      };

      if (isPlaying && video.paused) {
        if (video.currentTime < clipStartSec || video.currentTime >= clipEnd) {
          video.currentTime = clipStartSec;
        }
        video.play().catch(() => {});
      } else if (!isPlaying && !video.paused) {
        video.pause();
      }

      rafId = requestAnimationFrame(drawVideoTick);
      return () => cancelAnimationFrame(rafId);
    }
  }, [media, isGifAnimated, isPlaying, clipStartSec, clipDurationSec, renderFrameNow]);

  const handleFileUpload = async (file: File) => {
    setErrorMsg('');
    clearObjectUrl();
    gifSeqRef.current = null;
    setIsGifAnimated(false);
    if (videoElRef.current) {
      videoElRef.current.pause();
      videoElRef.current = null;
    }

    const isVideo = file.type.startsWith('video/');
    const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      setErrorMsg('Drop a photo (PNG, JPG, WebP), animated GIF, or short video (MP4/WebM/MOV).');
      return;
    }

    if (isGif) {
      const seq = await decodeAnimatedGif(file);
      if (seq && seq.frames.length > 1) {
        if (seq.totalDurationSec < 1) {
          setErrorMsg(
            `This GIF is ${seq.totalDurationSec.toFixed(2)}s. Animated clips must be at least 1.0s.`
          );
          return;
        }
        gifSeqRef.current = seq;
        setIsGifAnimated(true);
        activeSourceRef.current = seq.frames[0].canvas;
        const clampedDur = Math.min(10, Math.max(1, seq.totalDurationSec));
        setClipStartSec(0);
        setClipDurationSec(clampedDur);
        setIsPlaying(true);
        setMedia({
          kind: 'video',
          name: file.name,
          width: seq.width,
          height: seq.height,
          durationSec: seq.totalDurationSec,
        });
        setSourceVersion((v) => v + 1);
        triggerSnapPulse();
        return;
      }
    }

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    if (isVideo) {
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'auto';

      video.onloadedmetadata = () => {
        const dur = video.duration;
        if (!Number.isFinite(dur) || dur < 1) {
          setErrorMsg(
            `Clip is ${Number.isFinite(dur) ? dur.toFixed(2) : '0'}s — minimum allowed duration is 1 second.`
          );
          clearObjectUrl();
          return;
        }
        videoElRef.current = video;
        activeSourceRef.current = video;
        const windowDur = Math.min(10, dur);
        setClipStartSec(0);
        setClipDurationSec(windowDur);
        setIsPlaying(true);
        setMedia({
          kind: 'video',
          name: file.name,
          width: video.videoWidth || 720,
          height: video.videoHeight || 540,
          durationSec: dur,
          objectUrl: url,
        });
        setSourceVersion((v) => v + 1);
        triggerSnapPulse();
      };

      video.onerror = () => {
        setErrorMsg('Could not decode this video format in your browser. Try MP4, WebM, or GIF.');
        clearObjectUrl();
      };
      return;
    }

    const img = new window.Image();
    img.onload = () => {
      activeSourceRef.current = img;
      setMedia({
        kind: 'image',
        name: file.name,
        width: img.naturalWidth,
        height: img.naturalHeight,
        objectUrl: url,
      });
      setSourceVersion((v) => v + 1);
      triggerSnapPulse();
    };
    img.onerror = () => {
      setErrorMsg('Failed to read this image file.');
      clearObjectUrl();
    };
    img.src = url;
  };

  const applyPreset = (id: AestheticId) => {
    const p = AESTHETICS[id];
    setSettings((prev) => ({
      ...prev,
      aesthetic: id,
      pixelSize: p.defaultPixelSize,
      contrast: p.defaultContrast,
      showGrid: Boolean(p.hasGrid),
    }));
    triggerSnapPulse();
  };

  const randomizeVibe = () => {
    const pick = AESTHETIC_LIST[Math.floor(Math.random() * AESTHETIC_LIST.length)];
    const px = Math.floor(Math.random() * 8) + 3;
    const contrast = Math.floor(Math.random() * 35);
    setSettings((prev) => ({
      ...prev,
      aesthetic: pick.id,
      pixelSize: px,
      contrast,
      invert: Math.random() > 0.78,
      showGrid: Boolean(pick.hasGrid) || Math.random() > 0.7,
    }));
    triggerSnapPulse();
  };

  const inspectCanvasPixel = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const px = ctx.getImageData(x, y, 1, 1).data;
    const hex =
      '#' +
      [px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0').toUpperCase()).join('');
    const lum = Math.round(((px[0] + px[1] + px[2]) / (3 * 255)) * 100);
    setInspectedPixel({ hex, lum });
  };

  const handleDownloadPng = async () => {
    if (!outputCanvasRef.current) return;
    await exportCanvasPng(outputCanvasRef.current, `greyscale-${preset.code.toLowerCase()}`);
  };

  const handleCopyPng = async () => {
    if (!outputCanvasRef.current) return;
    const ok = await copyCanvasPngToClipboard(outputCanvasRef.current);
    if (ok) {
      setCopiedPng(true);
      setTimeout(() => setCopiedPng(false), 1800);
    } else {
      setErrorMsg('Clipboard image copy unavailable on this browser; use Export PNG.');
    }
  };

  const handleExportAnimatedGif = async () => {
    if (!media || media.kind !== 'video') return;
    const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);
    setExportState({ active: true, label: 'Encoding Animated GIF...', pct: 0 });
    try {
      let blob: Blob;
      if (isGifAnimated && gifSeqRef.current) {
        blob = await exportGifFromFrames(gifSeqRef.current, settings, clipStartSec, clipEnd, (pct) =>
          setExportState({ active: true, label: 'Encoding Animated GIF...', pct })
        );
      } else if (videoElRef.current) {
        blob = await exportAnimatedGifFromVideo(
          videoElRef.current,
          settings,
          clipStartSec,
          clipEnd,
          (pct) => setExportState({ active: true, label: 'Encoding Animated GIF...', pct })
        );
      } else {
        throw new Error('No animated source ready.');
      }
      downloadBlob(blob, `greyscale-${preset.code.toLowerCase()}.gif`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'GIF export failed.');
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  const handleExportWebm = async () => {
    if (!videoElRef.current || !media) return;
    const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);
    setExportState({ active: true, label: 'Recording Pixel Video...', pct: 0 });
    try {
      const blob = await exportWebmFromVideo(
        videoElRef.current,
        settings,
        clipStartSec,
        clipEnd,
        (pct) => setExportState({ active: true, label: 'Recording Pixel Video...', pct })
      );
      downloadBlob(blob, `greyscale-${preset.code.toLowerCase()}.webm`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Video export failed.');
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  const gridDimensions = useMemo(() => {
    if (metrics) return { cols: metrics.cols, rows: metrics.rows, total: metrics.totalBlocks };
    if (!media) return { cols: 0, rows: 0, total: 0 };
    const w = Math.min(960, media.width);
    const h = Math.round((media.height / media.width) * w);
    const cols = Math.max(12, Math.floor(w / settings.pixelSize));
    const rows = Math.max(12, Math.floor(h / settings.pixelSize));
    return { cols, rows, total: cols * rows };
  }, [metrics, media, settings.pixelSize]);

  const activePalette = settings.invert ? [...preset.palette].reverse() : preset.palette;
  const isOver9000 = gridDimensions.total > 9000;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Top Editorial Masthead with Balanced Hero & Anime Stamps */}
      <header className="border-b-2 border-[#141414] pb-4 sm:pb-5 mb-4 sm:mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#5E5D58] mb-1.5">
              <span className="px-2 py-0.5 bg-[#141414] text-[#F4F3EF]">VOL. 01</span>
              <span>PIXEL-DEX STUDIO</span>
              <span>/</span>
              <span className="text-[#FF3B1D] font-semibold">IMG + 1S–10S CLIP</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95] text-[#141414]">
              greyscale <span className="italic">it.</span>
            </h1>
          </div>

          {/* Subtle Comic / Anime Corner Badges on Mobile/Desktop */}
          <div className="flex items-center gap-1.5 lg:hidden shrink-0 pt-1">
            <CapsuleOrbStamp className="w-8 h-8" />
            <GothamSignalStamp className="w-8 h-8" />
          </div>
        </div>

        {/* Starter Scenes + Subtle Universe Icons */}
        <div className="flex flex-col sm:items-end gap-2">
          <div className="hidden lg:flex items-center gap-2.5 text-[#5E5D58]">
            <GothamSignalStamp className="w-8 h-8" />
            <CapsuleOrbStamp className="w-7 h-7" />
            <SpiderMaskStamp className="w-9 h-7" />
            <ScouterVisorStamp className="w-12 h-6" />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#66645E] shrink-0 mr-1">
              Rolls:
            </span>
            {SAMPLE_SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => loadSampleScene(s.id)}
                className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap transition-colors shrink-0 ${
                  media?.kind === 'sample' && media.name === s.label
                    ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                    : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main 2-Column Workbench: STICKY Viewfinder on BOTH Mobile (top) AND Desktop (left)! */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* LEFT / MOBILE-STICKY STAGE */}
        <div className="lg:col-span-7 sticky top-0 z-30 lg:top-5 space-y-3 bg-[#F4F3EF] lg:bg-transparent pt-1 pb-2 lg:p-0 border-b-2 border-[#141414] lg:border-b-0">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className={`border-2 border-[#141414] bg-[#161615] p-2.5 sm:p-4 relative lg:shadow-[6px_6px_0_#141414] transition-colors ${
              isDraggingOver ? 'ring-4 ring-[#FF3B1D]' : ''
            }`}
          >
            {/* Viewfinder Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15 font-mono text-[10px] sm:text-[11px] text-[#E5E3DB]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-block w-2 h-2 bg-[#FF3B1D] shrink-0" />
                <span className="truncate">
                  {preset.dexNo} {'//'} {preset.name.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-[#A09E95]">
                <span className={isOver9000 ? 'text-[#FF3B1D] font-bold' : ''}>
                  {isOver9000
                    ? `PWR: ${gridDimensions.total.toLocaleString()} (OVER 9000!)`
                    : `${gridDimensions.cols}×${gridDimensions.rows} PX`}
                </span>
                {/* Mobile Compact/Expand Preview Toggle */}
                <button
                  type="button"
                  onClick={() => setMobileExpanded((v) => !v)}
                  aria-label="Toggle compact or expanded mobile preview"
                  className="lg:hidden px-1.5 py-0.5 border border-white/25 text-[#F4F3EF] flex items-center gap-1"
                >
                  {mobileExpanded ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                  <span className="text-[9px]">{mobileExpanded ? 'COMPACT' : 'ZOOM'}</span>
                </button>
              </div>
            </div>

            {/* Canvas Viewport with Live Split Compare & Pixel Loupe */}
            <div
              className={`w-full flex items-center justify-center bg-[#0F0F0E] overflow-hidden select-none relative p-1.5 sm:p-2 transition-all ${
                mobileExpanded
                  ? 'min-h-[260px] max-h-[58vh]'
                  : 'min-h-[165px] max-h-[30vh] sm:min-h-[250px] sm:max-h-[40vh]'
              } lg:min-h-[380px] lg:max-h-[62vh]`}
            >
              <div
                className={`relative inline-flex items-center justify-center max-w-full transition-opacity duration-150 ${
                  snapPulse ? 'opacity-65' : 'opacity-100'
                }`}
              >
                <canvas
                  ref={rawCanvasRef}
                  className={`block max-w-full w-auto h-auto object-contain ${
                    mobileExpanded ? 'max-h-[54vh]' : 'max-h-[27vh] sm:max-h-[37vh]'
                  } lg:max-h-[58vh]`}
                />

                <canvas
                  ref={outputCanvasRef}
                  onMouseMove={inspectCanvasPixel}
                  onMouseLeave={() => setInspectedPixel(null)}
                  style={{
                    clipPath: `inset(0 0 0 ${100 - splitPercent}%)`,
                  }}
                  className="absolute inset-0 w-full h-full object-contain cursor-crosshair"
                />

                {splitPercent > 0 && splitPercent < 100 && (
                  <div
                    style={{ left: `${100 - splitPercent}%` }}
                    className="absolute top-0 bottom-0 w-[2px] bg-[#FF3B1D] pointer-events-none"
                  >
                    <span className="absolute top-1.5 -translate-x-1/2 bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[9px] px-1 py-0.5 uppercase whitespace-nowrap">
                      RAW | PX
                    </span>
                  </div>
                )}
              </div>

              {/* Pixel Hex Loupe Pill */}
              {inspectedPixel && (
                <div className="hidden sm:flex absolute bottom-2 left-2 bg-[#141414]/90 border border-white/25 px-2 py-1 font-mono text-[10px] text-[#F4F3EF] items-center gap-2 pointer-events-none">
                  <span
                    className="w-3 h-3 border border-white/40"
                    style={{ backgroundColor: inspectedPixel.hex }}
                  />
                  <span>{inspectedPixel.hex}</span>
                  <span className="text-[#A09E95]">{inspectedPixel.lum}% LUM</span>
                </div>
              )}

              {/* Corner Viewfinder Reticles */}
              <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-white/40 pointer-events-none" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-white/40 pointer-events-none" />
              <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-white/40 pointer-events-none" />
              <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-white/40 pointer-events-none" />
            </div>

            {/* Bottom Viewfinder Controls: Split Slider + Instant Upload Shortcut on Mobile + Play */}
            <div className="pt-2.5 mt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-[#E5E3DB]">
              <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                <Eye size={13} className="text-[#A09E95] shrink-0" />
                <span className="font-mono text-[10px] uppercase text-[#A09E95] shrink-0 hidden sm:inline">
                  Split
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Original vs greyscale pixel split slider"
                  className="zine-slider w-full"
                />
                <span className="font-mono text-[10px] w-8 text-right">{splitPercent}%</span>
              </div>

              <div className="flex items-center gap-1.5">
                {media?.kind === 'video' && (
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-2.5 py-1 bg-[#F4F3EF] text-[#141414] font-mono text-[11px] font-semibold flex items-center gap-1 hover:bg-[#FF3B1D] hover:text-[#F4F3EF] transition-colors"
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="lg:hidden px-2.5 py-1 bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[10px] font-semibold uppercase flex items-center gap-1"
                >
                  <Upload size={11} /> Media
                </button>
                <button
                  type="button"
                  onClick={randomizeVibe}
                  title="Shuffle Aesthetic (Capsule Roll)"
                  className="lg:hidden px-2 py-1 border border-white/25 text-[#F4F3EF] font-mono text-[10px] flex items-center gap-1"
                >
                  <Shuffle size={11} />
                </button>
              </div>
            </div>

            {/* 1s - 10s Capture Window Trimmer */}
            {media?.kind === 'video' && (media.durationSec || 0) > 10 && (
              <div className="mt-2.5 p-2.5 bg-[#222220] border border-white/15 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#E5E3DB]">
                  <span className="flex items-center gap-1.5">
                    <Scissors size={12} className="text-[#FF3B1D]" />
                    {(media.durationSec || 0).toFixed(1)}s source — 10s Loop Slice
                  </span>
                  <span>
                    {clipStartSec.toFixed(1)}s →{' '}
                    {Math.min(media.durationSec || 10, clipStartSec + clipDurationSec).toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, (media.durationSec || 10) - 10)}
                  step={0.2}
                  value={clipStartSec}
                  onChange={(e) => {
                    const nextStart = Number(e.target.value);
                    setClipStartSec(nextStart);
                    if (videoElRef.current) videoElRef.current.currentTime = nextStart;
                  }}
                  className="zine-slider w-full"
                />
              </div>
            )}
          </div>

          {/* Desktop Anywhere-Door Upload Portal (shown below viewfinder on lg+, accessible via bottom/top on mobile too) */}
          <div className="hidden lg:flex border-2 border-[#141414] bg-[#EAE8E1] p-4 items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AnywhereDoorStamp className="w-14 h-16 shrink-0" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF3B1D] font-semibold">
                  4D POCKET PORTAL // STEP THROUGH
                </div>
                <h2 className="font-semibold text-sm text-[#141414]">
                  Drop any photo, GIF, or 1–10s clip here
                </h2>
                <p className="text-xs text-[#5E5D58] mt-0.5">
                  100% browser-rendered — zero uploads to any server.
                </p>
                {errorMsg && (
                  <p className="text-xs font-mono text-[#FF3B1D] mt-1 font-medium">{errorMsg}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-2 transition-colors shrink-0 cursor-pointer"
            >
              <Upload size={14} /> Upload Media
            </button>
          </div>
        </div>

        {/* Hidden Shared File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* RIGHT / SCROLLABLE CONTROLS DECK */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Mobile Dropzone Card (underneath sticky viewfinder so user can upload anytime) */}
          <div className="lg:hidden border-2 border-[#141414] bg-[#EAE8E1] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AnywhereDoorStamp className="w-10 h-12 shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-widest text-[#FF3B1D] font-bold">
                  4D POCKET PORTAL
                </div>
                <div className="text-xs font-semibold text-[#141414] truncate">
                  Photo, GIF, or 1–10s clip
                </div>
                {errorMsg && <p className="text-[11px] font-mono text-[#FF3B1D] mt-0.5">{errorMsg}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2.5 bg-[#141414] text-[#F4F3EF] font-mono text-[11px] font-semibold shrink-0 flex items-center gap-1.5"
            >
              <Upload size={13} /> Upload
            </button>
          </div>

          {/* 1. Pixel-Dex Aesthetic Selector */}
          <div className="border-2 border-[#141414] bg-[#F4F3EF] p-4 shadow-[5px_5px_0_#141414]">
            <div className="flex items-center justify-between border-b border-[#D4D1C7] pb-2.5 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-semibold flex items-center gap-2">
                Pixel-Dex ({AESTHETIC_LIST.length} Looks)
              </span>
              <button
                type="button"
                onClick={randomizeVibe}
                className="font-mono text-[11px] flex items-center gap-1 px-2.5 py-1 border border-[#141414] hover:bg-[#141414] hover:text-[#F4F3EF] transition-colors"
              >
                <Shuffle size={12} /> Random
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {AESTHETIC_LIST.map((item) => {
                const active = settings.aesthetic === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyPreset(item.id)}
                    className={`text-left p-2.5 border transition-colors ${
                      active
                        ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                        : 'border-[#D4D1C7] bg-[#EAE8E1]/70 hover:border-[#141414] text-[#141414]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className={active ? 'text-[#FF3B1D]' : 'text-[#66645E]'}>
                        {item.dexNo}
                      </span>
                      <span className="opacity-70">{item.code}</span>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm mt-0.5 truncate">
                      {item.name}
                    </div>
                    <div className="font-mono text-[9px] opacity-65 truncate mt-0.5">
                      {item.nodHint}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#5E5D58] mt-3 pt-2.5 border-t border-[#D4D1C7]">
              {preset.description}
            </p>
          </div>

          {/* 2. Frame Stamp & Collectible Hero Card Builder */}
          <div className="border-2 border-[#141414] bg-[#F4F3EF] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#D4D1C7] pb-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5">
                <Layers size={13} /> Frame Stamp &amp; Card Mode
              </span>
              <span className="font-mono text-[10px] text-[#66645E]">BAKED IN EXPORT</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FRAME_OVERLAYS.map((ov) => {
                const active = settings.frameOverlay === ov.id;
                return (
                  <button
                    key={ov.id}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, frameOverlay: ov.id }))}
                    className={`px-2.5 py-1.5 font-mono text-[11px] border transition-colors ${
                      active
                        ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                        : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    {ov.label}{' '}
                    <span className={active ? 'text-[#FF3B1D]' : 'text-[#66645E]'}>{ov.badge}</span>
                  </button>
                );
              })}
            </div>

            {settings.frameOverlay === 'trading_card' && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#D4D1C7]">
                <div>
                  <label className="block font-mono text-[10px] text-[#5E5D58] mb-1">
                    CARD NAME
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={settings.cardTitle}
                    onChange={(e) => setSettings((s) => ({ ...s, cardTitle: e.target.value }))}
                    className="w-full bg-[#EAE8E1] border border-[#141414] px-2.5 py-1.5 font-mono text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#5E5D58] mb-1">
                    POWER / BADGE
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={settings.cardLevel}
                    onChange={(e) => setSettings((s) => ({ ...s, cardLevel: e.target.value }))}
                    className="w-full bg-[#EAE8E1] border border-[#141414] px-2.5 py-1.5 font-mono text-xs outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Optical Calibration & Symbiote / Blueprint Toggles */}
          <div className="border-2 border-[#141414] bg-[#F4F3EF] p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#D4D1C7] pb-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-semibold">
                Optical Calibration
              </span>
              <button
                type="button"
                onClick={() => setSettings(DEFAULT_SETTINGS)}
                className="font-mono text-[10px] text-[#66645E] hover:text-[#141414] flex items-center gap-1"
              >
                <RotateCcw size={11} /> Reset
              </button>
            </div>

            {[
              {
                label: 'Pixel Scale',
                value: settings.pixelSize,
                unit: 'px',
                min: 2,
                max: 24,
                onChange: (v: number) => setSettings((s) => ({ ...s, pixelSize: v })),
              },
              {
                label: 'Contrast Crush',
                value: settings.contrast,
                unit: '',
                min: -40,
                max: 60,
                onChange: (v: number) => setSettings((s) => ({ ...s, contrast: v })),
              },
              {
                label: 'Exposure',
                value: settings.brightness,
                unit: '',
                min: -35,
                max: 35,
                onChange: (v: number) => setSettings((s) => ({ ...s, brightness: v })),
              },
              {
                label: 'Paper Grain',
                value: settings.grain,
                unit: '',
                min: 0,
                max: 35,
                onChange: (v: number) => setSettings((s) => ({ ...s, grain: v })),
              },
            ].map((ctrl) => (
              <div key={ctrl.label} className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span>{ctrl.label}</span>
                  <span className="font-semibold">
                    {ctrl.value}
                    {ctrl.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.value}
                  onChange={(e) => ctrl.onChange(Number(e.target.value))}
                  className="zine-slider w-full"
                />
              </div>
            ))}

            <div className="grid grid-cols-3 gap-1.5 pt-2">
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, invert: !s.invert }))}
                className={`py-2 px-2 font-mono text-[11px] border transition-colors ${
                  settings.invert
                    ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                    : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                }`}
              >
                Symbiote: {settings.invert ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, showGrid: !s.showGrid }))}
                className={`py-2 px-2 font-mono text-[11px] border transition-colors ${
                  settings.showGrid
                    ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                    : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                }`}
              >
                Grid: {settings.showGrid ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({ ...s, blueprintCoords: !s.blueprintCoords }))
                }
                className={`py-2 px-2 font-mono text-[11px] border transition-colors flex items-center justify-center gap-1 ${
                  settings.blueprintCoords
                    ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                    : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                }`}
              >
                <Grid3X3 size={11} /> Ruler
              </button>
            </div>
          </div>

          {/* 4. Brick / Perler Bead / Shade Blueprint Spec + Export Deck */}
          <div className="border-2 border-[#141414] bg-[#EAE8E1] p-4 space-y-3">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#5E5D58]">
              <span className="flex items-center gap-1">
                <Crosshair size={11} /> SHADE BLUEPRINT ({activePalette.length} TONES)
              </span>
              <div className="flex border border-[#141414]">
                {activePalette.map((rgb, idx) => (
                  <span
                    key={idx}
                    className="w-3.5 h-3.5"
                    style={{ backgroundColor: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` }}
                  />
                ))}
              </div>
            </div>

            {/* Live Block Count per Greyscale Shade (great for beads / Minecraft / sprite makers!) */}
            {metrics && metrics.shades.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 bg-[#F4F3EF] border border-[#C9C6BC] p-2 font-mono text-[10px]">
                {metrics.shades.slice(0, 6).map((sh) => (
                  <div key={sh.hex} className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 border border-[#141414] shrink-0"
                        style={{ backgroundColor: sh.hex }}
                      />
                      {sh.hex}
                    </span>
                    <span className="text-[#5E5D58]">
                      {sh.count} ({sh.percent}%)
                    </span>
                  </div>
                ))}
              </div>
            )}

            {exportState.active && (
              <div className="p-2.5 bg-[#141414] text-[#F4F3EF] font-mono text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>{exportState.label}</span>
                  <span>{exportState.pct}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#333]">
                  <div
                    className="h-full bg-[#FF3B1D] transition-all"
                    style={{ width: `${exportState.pct}%` }}
                  />
                </div>
              </div>
            )}

            {media?.kind === 'video' ? (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={exportState.active}
                    onClick={handleExportAnimatedGif}
                    className="py-3 px-4 bg-[#141414] hover:bg-[#FF3B1D] disabled:opacity-50 text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Film size={14} /> Export GIF
                  </button>
                  {!isGifAnimated && (
                    <button
                      type="button"
                      disabled={exportState.active}
                      onClick={handleExportWebm}
                      className="py-3 px-4 bg-[#F4F3EF] hover:bg-[#141414] hover:text-[#F4F3EF] disabled:opacity-50 border-2 border-[#141414] text-[#141414] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Download size={14} /> Export WebM
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="w-full py-2 border border-[#141414] bg-transparent hover:bg-[#141414] hover:text-[#F4F3EF] font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ImageIcon size={13} /> Grab Current Frame (.PNG)
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="py-3 px-4 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Download size={14} /> Export PNG
                </button>
                <button
                  type="button"
                  onClick={handleCopyPng}
                  className="py-3 px-4 bg-[#F4F3EF] hover:bg-[#141414] hover:text-[#F4F3EF] border-2 border-[#141414] text-[#141414] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {copiedPng ? <Check size={14} /> : <Copy size={14} />}
                  {copiedPng ? 'Copied!' : 'Copy PNG'}
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Live 10-Roll Pixel-Dex Darkroom Contact Sheet */}
      <ContactSheet
        sourceRef={activeSourceRef}
        sourceVersion={sourceVersion}
        settings={settings}
        onSelectAesthetic={applyPreset}
      />

      {/* Tactile Editorial Footer with Subtle Universe Stencils */}
      <footer className="mt-10 pt-6 border-t border-[#C9C6BC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E5D58]">
        <div className="flex items-center gap-3">
          <PixelCatStamp className="w-9 h-9 shrink-0" />
          <div className="font-mono text-[11px]">
            <div className="text-[#141414] font-semibold">greyscale it. {'//'} darkroom zine</div>
            <div>Zero server uploads • Pure canvas pixel shaders</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DisposableCamArt className="w-12 h-8 hidden sm:block" />
          <CassetteLoopArt className="w-12 h-8 hidden sm:block" />
          <HandheldConsoleArt className="w-8 h-10" />
          <div className="font-mono text-[10px] uppercase tracking-wider text-right">
            <div>PNG / JPG / WebP</div>
            <div>Animated GIF &amp; 1s–10s Clip</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
