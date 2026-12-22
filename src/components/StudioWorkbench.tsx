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
  Camera,
  SwitchCamera,
  Square,
  Circle,
  Smartphone,
  Share2,
  ArrowRight,
  FlipHorizontal2,
} from 'lucide-react';
import { ContactSheet } from '@/components/ContactSheet';
import {
  DoraPocketCharacterArt,
  GothamCapedArt,
  InstagramIcon,
  PixelCatStamp,
  PokeOrbCharacterArt,
  SaiyanScouterArt,
  SpiderCamHeroArt,
  StrawHatWantedArt,
  WhatsAppIcon,
} from '@/components/PopIllustrations';
import { AESTHETIC_LIST, AESTHETICS, ASPECT_FORMATS, FRAME_OVERLAYS } from '@/lib/aesthetics';
import {
  copyCanvasPngToClipboard,
  downloadBlob,
  exportAnimatedGifFromVideo,
  exportCanvasPng,
  exportGifFromFrames,
  exportWebmFromVideo,
  shareOrDownloadCanvas,
} from '@/lib/exporter';
import { decodeAnimatedGif, type DecodedGifSequence } from '@/lib/gif-frames';
import { composeAspectSource, renderPixelGreyscale } from '@/lib/pixel-engine';
import { SAMPLE_SCENES } from '@/lib/sample-scenes';
import type {
  AestheticId,
  AspectFormatId,
  LoadedMedia,
  RenderMetrics,
  RenderSettings,
} from '@/types/pixel';

const DEFAULT_SETTINGS: RenderSettings = {
  aesthetic: 'sin_city',
  pixelSize: 3,
  contrast: 30,
  brightness: 0,
  grain: 5,
  invert: false,
  mirrorSource: false,
  showGrid: false,
  blueprintCoords: false,
  frameOverlay: 'none',
  aspectFormat: 'original',
  fitMode: 'matte',
  cardTitle: 'HERO // 001',
  cardLevel: 'LVL 9001',
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const UNIVERSE_PORTALS = [
  { id: 'gotham', title: 'Gotham Noir', sub: 'Sin City Crimson', Art: GothamCapedArt },
  { id: 'dora', title: '4D Pocket Portal', sub: 'Upload Photo / Clip', Art: DoraPocketCharacterArt },
  { id: 'spider', title: 'Spider Lens', sub: 'Selfie + Halftone', Art: SpiderCamHeroArt },
  { id: 'poke', title: 'Pocket Catch', sub: '1-Bit Sprite Mode', Art: PokeOrbCharacterArt },
  { id: 'saiyan', title: 'Scouter Visor', sub: 'Matrix Scanline', Art: SaiyanScouterArt },
  { id: 'bounty', title: 'Bounty Card', sub: 'Dune Infrared + Card', Art: StrawHatWantedArt },
] as const;

export const StudioWorkbench: React.FC = () => {
  const [settings, setSettings] = useState<RenderSettings>(DEFAULT_SETTINGS);
  const [media, setMedia] = useState<LoadedMedia | null>(null);
  const [sourceVersion, setSourceVersion] = useState(0);
  const [statusNotice, setStatusNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [metrics, setMetrics] = useState<RenderMetrics | null>(null);

  // Guided 3-step studio deck + bottom explorer tabs
  const [activeStep, setActiveStep] = useState<'look' | 'tune' | 'export'>('look');
  const [exploreTab, setExploreTab] = useState<'universes' | 'sheet'>('universes');

  // Split compare, mobile sticky size, loupe & snap transition
  const [splitPercent, setSplitPercent] = useState(100);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [inspectedPixel, setInspectedPixel] = useState<{ hex: string; lum: number } | null>(null);
  const [snapPulse, setSnapPulse] = useState(false);

  // Live Camera & Live Recording state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('user');
  const [isRecordingCam, setIsRecordingCam] = useState(false);
  const [camRecordSeconds, setCamRecordSeconds] = useState(0);

  // PWA Install Prompt state
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstallHint, setShowIosInstallHint] = useState(false);

  // Video & Animated GIF playback / trim states
  const [isPlaying, setIsPlaying] = useState(true);
  const [isGifAnimated, setIsGifAnimated] = useState(false);
  const [clipStartSec, setClipStartSec] = useState(0);
  const [clipDurationSec, setClipDurationSec] = useState(5);
  const [exportState, setExportState] = useState<{ active: boolean; label: string; pct: number }>({
    active: false,
    label: '',
    pct: 0,
  });
  const [copiedPng, setCopiedPng] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const rawCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeSourceRef = useRef<HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const camRecorderRef = useRef<MediaRecorder | null>(null);
  const gifSeqRef = useRef<DecodedGifSequence | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const preset = AESTHETICS[settings.aesthetic];

  const clearObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const stopCameraStream = useCallback(() => {
    if (camRecorderRef.current && camRecorderRef.current.state === 'recording') {
      camRecorderRef.current.stop();
    }
    camRecorderRef.current = null;
    setIsRecordingCam(false);
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    if (videoElRef.current && videoElRef.current.srcObject) {
      videoElRef.current.srcObject = null;
    }
    setCameraActive(false);
    setSettings((s) => (s.mirrorSource ? { ...s, mirrorSource: false } : s));
  }, []);

  const triggerSnapPulse = useCallback(() => {
    setSnapPulse(true);
    setTimeout(() => setSnapPulse(false), 180);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const loadSampleScene = useCallback(
    (sceneId: string) => {
      stopCameraStream();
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
    },
    [stopCameraStream]
  );

  useEffect(() => {
    const t = setTimeout(() => loadSampleScene('gotham_roof'), 0);
    return () => {
      clearTimeout(t);
      clearObjectUrl();
      stopCameraStream();
      if (videoElRef.current) videoElRef.current.pause();
    };
  }, [loadSampleScene, stopCameraStream]);

  const renderFrameNow = useCallback(
    (src: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null, collectStats = false) => {
      if (!src || !outputCanvasRef.current) return;
      const result = renderPixelGreyscale(src, outputCanvasRef.current, settings, 960, collectStats);
      if (result) setMetrics(result);

      if (rawCanvasRef.current) {
        const { canvas: composedRaw, outW, outH } = composeAspectSource(src, settings, 960);
        if (rawCanvasRef.current.width !== outW || rawCanvasRef.current.height !== outH) {
          rawCanvasRef.current.width = outW;
          rawCanvasRef.current.height = outH;
        }
        const rCtx = rawCanvasRef.current.getContext('2d');
        if (rCtx) {
          rCtx.drawImage(composedRaw, 0, 0, outW, outH);
        }
      }
    },
    [settings]
  );

  useEffect(() => {
    if (!media) return;
    if (media.kind === 'image' || media.kind === 'sample') {
      const t = setTimeout(() => renderFrameNow(activeSourceRef.current, true), 0);
      return () => clearTimeout(t);
    }
  }, [media, sourceVersion, settings, renderFrameNow]);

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
    if ((media.kind === 'video' || media.kind === 'camera') && video) {
      let rafId = 0;
      let frameTick = 0;
      const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);

      const drawVideoTick = () => {
        if (video.readyState >= 2) {
          if (media.kind === 'video' && isPlaying && video.currentTime >= clipEnd) {
            video.currentTime = clipStartSec;
          }
          renderFrameNow(video, frameTick % 20 === 0);
          frameTick++;
        }
        rafId = requestAnimationFrame(drawVideoTick);
      };

      if (media.kind === 'video') {
        if (isPlaying && video.paused) {
          if (video.currentTime < clipStartSec || video.currentTime >= clipEnd) {
            video.currentTime = clipStartSec;
          }
          video.play().catch(() => {});
        } else if (!isPlaying && !video.paused) {
          video.pause();
        }
      }

      rafId = requestAnimationFrame(drawVideoTick);
      return () => cancelAnimationFrame(rafId);
    }
  }, [media, isGifAnimated, isPlaying, clipStartSec, clipDurationSec, renderFrameNow]);

  const startLiveCamera = async (facing: 'user' | 'environment' = cameraFacing) => {
    setErrorMsg('');
    setStatusNotice('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Live Camera requires HTTPS or localhost in a modern browser.');
      return;
    }

    stopCameraStream();
    clearObjectUrl();
    gifSeqRef.current = null;
    setIsGifAnimated(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      cameraStreamRef.current = stream;

      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();

      videoElRef.current = video;
      activeSourceRef.current = video;
      setCameraFacing(facing);
      setCameraActive(true);
      setIsPlaying(true);
      // Mirror front selfie camera by default so movement feels natural!
      setSettings((s) => ({ ...s, mirrorSource: facing === 'user' }));
      setMedia({
        kind: 'camera',
        name: facing === 'user' ? 'Front Camera' : 'Rear Camera',
        width: video.videoWidth || 1280,
        height: video.videoHeight || 720,
      });
      setSourceVersion((v) => v + 1);
      triggerSnapPulse();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera permission denied.';
      setErrorMsg(`Camera unavailable: ${msg}`);
    }
  };

  const snapCameraStill = () => {
    const src = videoElRef.current;
    if (!src) return;
    const freeze = document.createElement('canvas');
    freeze.width = src.videoWidth || 1280;
    freeze.height = src.videoHeight || 720;
    const ctx = freeze.getContext('2d');
    if (ctx) {
      ctx.save();
      if (settings.mirrorSource) {
        ctx.translate(freeze.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(src, 0, 0, freeze.width, freeze.height);
      ctx.restore();
    }

    stopCameraStream();
    activeSourceRef.current = freeze;
    setMedia({
      kind: 'image',
      name: `Camera Snap (${preset.filmRef})`,
      width: freeze.width,
      height: freeze.height,
    });
    setSourceVersion((v) => v + 1);
    triggerSnapPulse();
    setStatusNotice('Photo captured! Tweak or jump to Export.');
    setTimeout(() => setStatusNotice(''), 3000);
  };

  const toggleRecordCameraClip = () => {
    if (isRecordingCam && camRecorderRef.current) {
      camRecorderRef.current.stop();
      return;
    }
    const canvas = outputCanvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setErrorMsg('Video recording is not supported in this browser.');
      return;
    }

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : '';
    if (!mimeType) {
      setErrorMsg('WebM recording unsupported here; use Snap Photo instead.');
      return;
    }

    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    let tickTimer: ReturnType<typeof setInterval> | null = null;
    let autoStopTimer: ReturnType<typeof setTimeout> | null = null;

    recorder.onstop = () => {
      if (tickTimer) clearInterval(tickTimer);
      if (autoStopTimer) clearTimeout(autoStopTimer);
      stream.getTracks().forEach((t) => t.stop());
      setIsRecordingCam(false);
      setCamRecordSeconds(0);
      const blob = new Blob(chunks, { type: 'video/webm' });
      downloadBlob(blob, `greyscale-live-${preset.id}.webm`);
      setStatusNotice('Live clip saved (.webm)!');
      setTimeout(() => setStatusNotice(''), 3000);
    };

    camRecorderRef.current = recorder;
    recorder.start(100);
    setIsRecordingCam(true);
    setCamRecordSeconds(0);

    tickTimer = setInterval(() => setCamRecordSeconds((s) => s + 1), 1000);
    autoStopTimer = setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, 10000);
  };

  const handleFileUpload = async (file: File) => {
    setErrorMsg('');
    setStatusNotice('');
    stopCameraStream();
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
      setErrorMsg('Please upload a photo (PNG, JPG, WebP), animated GIF, or video.');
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
        setErrorMsg('Could not decode this video format. Try MP4, WebM, or GIF.');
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
    const px = Math.floor(Math.random() * 6) + 2;
    const contrast = Math.floor(Math.random() * 34) + 8;
    setSettings((prev) => ({
      ...prev,
      aesthetic: pick.id,
      pixelSize: px,
      contrast,
      invert: Math.random() > 0.8,
      showGrid: Boolean(pick.hasGrid),
    }));
    triggerSnapPulse();
  };

  const handleUniversePortalClick = (id: (typeof UNIVERSE_PORTALS)[number]['id']) => {
    switch (id) {
      case 'gotham':
        loadSampleScene('gotham_roof');
        applyPreset('sin_city');
        break;
      case 'dora':
        fileInputRef.current?.click();
        break;
      case 'spider':
        applyPreset('spider_screentone');
        startLiveCamera('user');
        break;
      case 'poke':
        loadSampleScene('capsule_desk');
        applyPreset('atkinson_84');
        break;
      case 'saiyan':
        loadSampleScene('shibuya');
        applyPreset('matrix_1999');
        break;
      case 'bounty':
        loadSampleScene('manga_moon');
        setSettings((s) => ({
          ...s,
          aesthetic: 'dune_giedi',
          pixelSize: 2,
          contrast: 30,
          frameOverlay: 'trading_card',
        }));
        break;
    }
  };

  const handleInstallPwa = async () => {
    if (installPromptEvent) {
      await installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;
      if (choice.outcome === 'accepted') setInstallPromptEvent(null);
      return;
    }
    setShowIosInstallHint((v) => !v);
  };

  const inspectCanvasPixel = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(
      canvas.width - 1,
      Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width))
    );
    const y = Math.min(
      canvas.height - 1,
      Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height))
    );
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const px = ctx.getImageData(x, y, 1, 1).data;
    const hex =
      '#' + [px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0').toUpperCase()).join('');
    const lum = Math.round(((px[0] + px[1] + px[2]) / (3 * 255)) * 100);
    setInspectedPixel({ hex, lum });
  };

  const exportForSocialFormat = async (format: AspectFormatId, label: string) => {
    const src = activeSourceRef.current;
    if (!src) return;
    const tempCanvas = document.createElement('canvas');
    const customSettings: RenderSettings = { ...settings, aspectFormat: format };
    renderPixelGreyscale(src, tempCanvas, customSettings, 1080, false);
    const outcome = await shareOrDownloadCanvas(
      tempCanvas,
      `greyscale-${format}-${preset.id}.png`,
      `greyscale it. — ${label}`
    );
    setStatusNotice(
      outcome === 'shared'
        ? `Opened share sheet for ${label}!`
        : `Saved ${label} (${tempCanvas.width}×${tempCanvas.height})!`
    );
    setTimeout(() => setStatusNotice(''), 3000);
  };

  const handleDownloadPng = async () => {
    if (!outputCanvasRef.current) return;
    await exportCanvasPng(outputCanvasRef.current, `greyscale-${preset.id}`);
  };

  const handleCopyPng = async () => {
    if (!outputCanvasRef.current) return;
    const ok = await copyCanvasPngToClipboard(outputCanvasRef.current);
    if (ok) {
      setCopiedPng(true);
      setTimeout(() => setCopiedPng(false), 1800);
    } else {
      setErrorMsg('Clipboard copy unavailable here; use Save PNG.');
    }
  };

  const handleExportAnimatedGif = async () => {
    if (!media || media.kind !== 'video') return;
    const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);
    setExportState({ active: true, label: 'Building Animated GIF...', pct: 0 });
    try {
      let blob: Blob;
      if (isGifAnimated && gifSeqRef.current) {
        blob = await exportGifFromFrames(gifSeqRef.current, settings, clipStartSec, clipEnd, (pct) =>
          setExportState({ active: true, label: 'Building Animated GIF...', pct })
        );
      } else if (videoElRef.current) {
        blob = await exportAnimatedGifFromVideo(
          videoElRef.current,
          settings,
          clipStartSec,
          clipEnd,
          (pct) => setExportState({ active: true, label: 'Building Animated GIF...', pct })
        );
      } else {
        throw new Error('No animated source ready.');
      }
      downloadBlob(blob, `greyscale-${preset.id}.gif`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'GIF export failed.');
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  const handleExportWebm = async () => {
    if (!videoElRef.current || !media) return;
    const clipEnd = Math.min(media.durationSec || 10, clipStartSec + clipDurationSec);
    setExportState({ active: true, label: 'Saving Clip (.WebM)...', pct: 0 });
    try {
      const blob = await exportWebmFromVideo(
        videoElRef.current,
        settings,
        clipStartSec,
        clipEnd,
        (pct) => setExportState({ active: true, label: 'Saving Clip (.WebM)...', pct })
      );
      downloadBlob(blob, `greyscale-${preset.id}.webm`);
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
    const cols = Math.max(16, Math.floor(w / settings.pixelSize));
    const rows = Math.max(16, Math.floor(h / settings.pixelSize));
    return { cols, rows, total: cols * rows };
  }, [metrics, media, settings.pixelSize]);

  const activePalette = settings.invert ? [...preset.palette].reverse() : preset.palette;
  const isOver9000 = gridDimensions.total > 9000;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Top Editorial Masthead + Clear Primary Source Actions */}
      <header className="border-b-2 border-[#141414] pb-4 mb-4 sm:mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#5E5D58] mb-1">
            <span className="px-2 py-0.5 bg-[#141414] text-[#F4F3EF]">STUDIO</span>
            <span>CINEMA MONOCHROME &amp; PIXEL ART</span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-6xl tracking-tight leading-[0.95] text-[#141414]">
            greyscale <span className="italic">it.</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#5E5D58] mt-1">
            1. Open your camera or drop media → 2. Pick a film look → 3. Export for Stories or Status.
          </p>
        </div>

        {/* Top Primary Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (cameraActive ? stopCameraStream() : startLiveCamera())}
            className={`px-3.5 py-2 border-2 border-[#141414] font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              cameraActive
                ? 'bg-[#141414] text-[#F4F3EF]'
                : 'bg-[#FF3B1D] text-[#F4F3EF] hover:bg-[#141414]'
            }`}
          >
            <Camera size={14} /> {cameraActive ? 'Stop Camera' : 'Live Camera'}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 border-2 border-[#141414] bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload size={14} /> Upload Photo / Clip
          </button>

          <select
            aria-label="Choose starter sample scene"
            value={media?.kind === 'sample' ? SAMPLE_SCENES.find((s) => s.label === media.name)?.id || '' : ''}
            onChange={(e) => {
              if (e.target.value) loadSampleScene(e.target.value);
            }}
            className="px-3 py-2 border-2 border-[#141414] bg-[#EAE8E1] font-mono text-xs text-[#141414] outline-none cursor-pointer"
          >
            <option value="" disabled>
              Sample Scenes...
            </option>
            {SAMPLE_SCENES.map((s) => (
              <option key={s.id} value={s.id}>
                Sample: {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleInstallPwa}
            className="px-3 py-2 border-2 border-[#141414] bg-[#F4F3EF] hover:bg-[#141414] hover:text-[#F4F3EF] font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Smartphone size={14} /> Install
          </button>
        </div>
      </header>

      {showIosInstallHint && (
        <div className="mb-4 p-3 border-2 border-[#141414] bg-[#EAE8E1] font-mono text-xs flex items-center justify-between gap-3">
          <span>
            To install on your phone or desktop: open browser menu and tap{' '}
            <strong>Add to Home Screen</strong> or <strong>Install App</strong>.
          </span>
          <button type="button" onClick={() => setShowIosInstallHint(false)} className="underline shrink-0">
            Dismiss
          </button>
        </div>
      )}

      {(errorMsg || statusNotice) && (
        <div className="mb-4 border-2 border-[#141414] bg-[#EAE8E1] px-4 py-2.5 font-mono text-xs flex items-center justify-between">
          <div>
            {errorMsg && <span className="text-[#FF3B1D] font-semibold">{errorMsg}</span>}
            {statusNotice && <span className="text-[#141414] font-semibold">{statusNotice}</span>}
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setStatusNotice('');
            }}
            className="text-[#66645E] hover:text-[#141414] ml-3"
          >
            Clear
          </button>
        </div>
      )}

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

      {/* Main 2-Column Studio: Sticky Viewfinder + Guided 3-Step Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* LEFT: STICKY LIVE VIEWFINDER */}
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
            {/* Viewfinder Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15 font-mono text-[10px] sm:text-[11px] text-[#E5E3DB]">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`inline-block w-2 h-2 shrink-0 bg-[#FF3B1D] ${
                    cameraActive ? 'animate-pulse' : ''
                  }`}
                />
                <span className="truncate font-semibold">
                  {preset.filmRef.toUpperCase()} ({preset.year}) {'//'} {preset.name}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[#A09E95]">
                <span className={isOver9000 ? 'text-[#FF3B1D] font-bold' : ''}>
                  {isOver9000 ? 'OVER 9000 PX' : `${gridDimensions.cols}×${gridDimensions.rows}`}
                </span>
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

            {/* Canvas Viewport */}
            <div
              className={`w-full flex items-center justify-center bg-[#0B0B0C] overflow-hidden select-none relative p-1.5 sm:p-2 transition-all ${
                mobileExpanded
                  ? 'min-h-[250px] max-h-[55vh]'
                  : 'min-h-[165px] max-h-[30vh] sm:min-h-[250px] sm:max-h-[40vh]'
              } lg:min-h-[400px] lg:max-h-[64vh]`}
            >
              <div
                className={`relative inline-flex items-center justify-center max-w-full transition-opacity duration-150 ${
                  snapPulse ? 'opacity-65' : 'opacity-100'
                }`}
              >
                <canvas
                  ref={rawCanvasRef}
                  className={`block max-w-full w-auto h-auto object-contain ${
                    mobileExpanded ? 'max-h-[52vh]' : 'max-h-[27vh] sm:max-h-[37vh]'
                  } lg:max-h-[60vh]`}
                />

                <canvas
                  ref={outputCanvasRef}
                  onMouseMove={inspectCanvasPixel}
                  onMouseLeave={() => setInspectedPixel(null)}
                  style={{ clipPath: `inset(0 0 0 ${100 - splitPercent}%)` }}
                  className="absolute inset-0 w-full h-full object-contain cursor-crosshair"
                />

                {splitPercent > 0 && splitPercent < 100 && (
                  <div
                    style={{ left: `${100 - splitPercent}%` }}
                    className="absolute top-0 bottom-0 w-[2px] bg-[#FF3B1D] pointer-events-none"
                  >
                    <span className="absolute top-1.5 -translate-x-1/2 bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[9px] px-1 py-0.5 uppercase whitespace-nowrap">
                      BEFORE | AFTER
                    </span>
                  </div>
                )}
              </div>

              {inspectedPixel && (
                <div className="hidden sm:flex absolute bottom-2 left-2 bg-[#141414]/90 border border-white/25 px-2 py-1 font-mono text-[10px] text-[#F4F3EF] items-center gap-2 pointer-events-none">
                  <span
                    className="w-3 h-3 border border-white/40"
                    style={{ backgroundColor: inspectedPixel.hex }}
                  />
                  <span>{inspectedPixel.hex}</span>
                  <span className="text-[#A09E95]">{inspectedPixel.lum}%</span>
                </div>
              )}

              <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-white/40 pointer-events-none" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-white/40 pointer-events-none" />
              <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-white/40 pointer-events-none" />
              <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-white/40 pointer-events-none" />
            </div>

            {/* Live Camera Controls Strip */}
            {cameraActive && (
              <div className="mt-2.5 p-2 bg-[#222220] border border-[#FF3B1D]/60 flex flex-wrap items-center justify-between gap-2 text-[#F4F3EF] font-mono text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={snapCameraStill}
                    className="px-3 py-1.5 bg-[#FF3B1D] text-[#F4F3EF] font-semibold flex items-center gap-1.5"
                  >
                    <Camera size={13} /> Snap Photo
                  </button>
                  <button
                    type="button"
                    onClick={toggleRecordCameraClip}
                    className={`px-3 py-1.5 border flex items-center gap-1.5 ${
                      isRecordingCam
                        ? 'bg-[#F4F3EF] text-[#141414] border-[#F4F3EF]'
                        : 'border-white/30 text-[#F4F3EF]'
                    }`}
                  >
                    {isRecordingCam ? <Square size={11} /> : <Circle size={11} className="text-[#FF3B1D]" />}
                    {isRecordingCam ? `Stop (${camRecordSeconds}s/10s)` : 'Record Clip'}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, mirrorSource: !s.mirrorSource }))}
                    title="Mirror Horizontal"
                    className={`px-2.5 py-1.5 border flex items-center gap-1 ${
                      settings.mirrorSource
                        ? 'bg-[#F4F3EF] text-[#141414] border-[#F4F3EF]'
                        : 'border-white/25 text-[#A09E95]'
                    }`}
                  >
                    <FlipHorizontal2 size={13} /> {settings.mirrorSource ? 'Mirrored' : 'Normal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startLiveCamera(cameraFacing === 'user' ? 'environment' : 'user')}
                    title="Flip Front/Rear Camera"
                    className="px-2.5 py-1.5 border border-white/25 text-[#F4F3EF] flex items-center gap-1"
                  >
                    <SwitchCamera size={13} /> Flip
                  </button>
                </div>
              </div>
            )}

            {/* Split Compare + Video Play */}
            <div className="pt-2.5 mt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[#E5E3DB]">
              <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                <Eye size={13} className="text-[#A09E95] shrink-0" />
                <span className="font-mono text-[10px] text-[#A09E95] shrink-0">Before / After</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Original vs filtered split slider"
                  className="zine-slider w-full"
                />
                <span className="font-mono text-[10px] w-8 text-right">{splitPercent}%</span>
              </div>

              {media?.kind === 'video' && (
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-2.5 py-1 bg-[#F4F3EF] text-[#141414] font-mono text-[10px] font-semibold flex items-center gap-1"
                >
                  {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
              )}
            </div>

            {/* 1s - 10s Capture Window Trimmer */}
            {media?.kind === 'video' && (media.durationSec || 0) > 10 && (
              <div className="mt-2.5 p-2.5 bg-[#222220] border border-white/15 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#E5E3DB]">
                  <span className="flex items-center gap-1.5">
                    <Scissors size={12} className="text-[#FF3B1D]" />
                    {(media.durationSec || 0).toFixed(1)}s clip — Select 10s loop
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
        </div>

        {/* RIGHT: GUIDED 3-STEP STUDIO DECK */}
        <aside className="lg:col-span-5">
          <div className="border-2 border-[#141414] bg-[#F4F3EF] shadow-[5px_5px_0_#141414]">
            {/* 3-Step Tab Switcher */}
            <div className="grid grid-cols-3 border-b-2 border-[#141414] font-mono text-[11px]">
              {[
                { id: 'look' as const, label: '1. Look' },
                { id: 'tune' as const, label: '2. Tune & Frame' },
                { id: 'export' as const, label: '3. Export' },
              ].map((step, idx) => {
                const active = activeStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStep(step.id)}
                    className={`py-3 px-2 font-semibold transition-colors cursor-pointer ${
                      idx < 2 ? 'border-r border-[#141414]' : ''
                    } ${
                      active
                        ? 'bg-[#141414] text-[#F4F3EF]'
                        : 'bg-[#EAE8E1] text-[#5E5D58] hover:text-[#141414]'
                    }`}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 space-y-4">
              {/* STEP 1: PICK A CINEMA / PIXEL LOOK */}
              {activeStep === 'look' && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-semibold text-sm text-[#141414]">
                        Choose a Film &amp; Pixel Aesthetic
                      </h2>
                      <p className="text-xs text-[#5E5D58]">
                        Inspired by iconic monochrome cinematography &amp; retro pixels.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={randomizeVibe}
                      className="font-mono text-[11px] flex items-center gap-1 px-2.5 py-1.5 border border-[#141414] bg-[#EAE8E1] hover:bg-[#141414] hover:text-[#F4F3EF] transition-colors shrink-0"
                    >
                      <Shuffle size={12} /> Random
                    </button>
                  </div>

                  {/* 3 Quick Texture Pills */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: 'Fine Film (2px)', size: 2 },
                      { label: 'Crisp Pixel (5px)', size: 5 },
                      { label: '8-Bit Retro (10px)', size: 10 },
                    ].map((t) => (
                      <button
                        key={t.size}
                        type="button"
                        onClick={() => setSettings((s) => ({ ...s, pixelSize: t.size }))}
                        className={`py-1.5 px-2 font-mono text-[10px] border transition-colors ${
                          settings.pixelSize === t.size
                            ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                            : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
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
                            <span className={active ? 'text-[#FF3B1D] font-bold' : 'text-[#66645E]'}>
                              {item.filmRef}
                            </span>
                            <span className="opacity-65">{item.year}</span>
                          </div>
                          <div className="font-semibold text-xs sm:text-sm mt-0.5 truncate">
                            {item.name}
                          </div>
                          <div className="font-mono text-[9px] opacity-70 truncate mt-0.5">
                            {item.moodTag}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-3 bg-[#EAE8E1] border border-[#C9C6BC] text-xs text-[#5E5D58]">
                    <strong className="text-[#141414]">{preset.filmRef}:</strong> {preset.description}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveStep('tune')}
                    className="w-full py-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Next: Fine-Tune &amp; Pick Frame <ArrowRight size={14} />
                  </button>
                </>
              )}

              {/* STEP 2: FINE-TUNE DETAIL, SOCIAL RATIO & FRAME STAMPS */}
              {activeStep === 'tune' && (
                <>
                  <div className="flex items-center justify-between border-b border-[#D4D1C7] pb-2">
                    <div>
                      <h2 className="font-semibold text-sm text-[#141414]">Detail &amp; Framing</h2>
                      <p className="text-xs text-[#5E5D58]">Adjust pixel crispness, aspect crop, and stamp.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...DEFAULT_SETTINGS, mirrorSource: s.mirrorSource }))}
                      className="font-mono text-[10px] text-[#66645E] hover:text-[#141414] flex items-center gap-1"
                    >
                      <RotateCcw size={11} /> Reset
                    </button>
                  </div>

                  {[
                    {
                      label: 'Pixel Size',
                      value: settings.pixelSize,
                      unit: 'px',
                      min: 1,
                      max: 24,
                      onChange: (v: number) => setSettings((s) => ({ ...s, pixelSize: v })),
                    },
                    {
                      label: 'Shadow Depth',
                      value: settings.contrast,
                      unit: '',
                      min: -40,
                      max: 60,
                      onChange: (v: number) => setSettings((s) => ({ ...s, contrast: v })),
                    },
                    {
                      label: 'Brightness',
                      value: settings.brightness,
                      unit: '',
                      min: -35,
                      max: 35,
                      onChange: (v: number) => setSettings((s) => ({ ...s, brightness: v })),
                    },
                    {
                      label: 'Film Grain',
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

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, invert: !s.invert }))}
                      className={`py-2 px-2 font-mono text-[11px] border transition-colors ${
                        settings.invert
                          ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                          : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414]'
                      }`}
                    >
                      Invert: {settings.invert ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, showGrid: !s.showGrid }))}
                      className={`py-2 px-2 font-mono text-[11px] border transition-colors ${
                        settings.showGrid
                          ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                          : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414]'
                      }`}
                    >
                      Grid: {settings.showGrid ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, blueprintCoords: !s.blueprintCoords }))}
                      className={`py-2 px-2 font-mono text-[11px] border flex items-center justify-center gap-1 transition-colors ${
                        settings.blueprintCoords
                          ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                          : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414]'
                      }`}
                    >
                      <Grid3X3 size={11} /> Ruler
                    </button>
                  </div>

                  {/* Social Crop */}
                  <div className="pt-2 border-t border-[#D4D1C7] space-y-2">
                    <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                      <span>Output Aspect Ratio</span>
                      {settings.aspectFormat !== 'original' && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings((s) => ({
                              ...s,
                              fitMode: s.fitMode === 'matte' ? 'crop' : 'matte',
                            }))
                          }
                          className="text-[10px] px-2 py-0.5 border border-[#141414] bg-[#EAE8E1]"
                        >
                          Fit: {settings.fitMode === 'matte' ? 'Cinema Matte' : 'Fill Crop'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {ASPECT_FORMATS.map((fmt) => {
                        const active = settings.aspectFormat === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => setSettings((s) => ({ ...s, aspectFormat: fmt.id }))}
                            className={`p-2 font-mono text-[11px] border flex items-center justify-between transition-colors ${
                              active
                                ? 'border-[#141414] bg-[#141414] text-[#F4F3EF]'
                                : 'border-[#C9C6BC] bg-[#EAE8E1] text-[#141414] hover:border-[#141414]'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              {(fmt.id === 'ig_story' || fmt.id === 'ig_post') && (
                                <InstagramIcon className="w-3.5 h-3.5 shrink-0" />
                              )}
                              {fmt.id === 'wa_status' && <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />}
                              {fmt.id === 'original' && <ImageIcon className="w-3.5 h-3.5 shrink-0" />}
                              <span className="truncate">{fmt.label}</span>
                            </span>
                            <span className={active ? 'text-[#FF3B1D] text-[10px]' : 'text-[#66645E] text-[10px]'}>
                              {fmt.ratioText}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Frame Stamps */}
                  <div className="pt-2 border-t border-[#D4D1C7] space-y-2">
                    <div className="font-mono text-[11px] font-semibold">Frame Overlay</div>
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
                      <div className="grid grid-cols-2 gap-2 pt-2">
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
                            LEVEL / BADGE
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

                  <button
                    type="button"
                    onClick={() => setActiveStep('export')}
                    className="w-full py-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Next: Share &amp; Export <ArrowRight size={14} />
                  </button>
                </>
              )}

              {/* STEP 3: EXPORT & SHARE */}
              {activeStep === 'export' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm text-[#141414]">Export &amp; Share</h2>
                    <p className="text-xs text-[#5E5D58]">
                      Save in exact Instagram or WhatsApp dimensions, or download raw files.
                    </p>
                  </div>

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

                  {/* Quick 1-Tap Social Ready Exports */}
                  <div className="space-y-2 p-3 bg-[#EAE8E1] border border-[#C9C6BC]">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E5D58] flex items-center gap-1">
                      <Share2 size={11} /> Social Media Variations
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => exportForSocialFormat('ig_story', 'Instagram Story')}
                        className="py-2.5 px-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <InstagramIcon className="w-3.5 h-3.5" /> IG Story
                      </button>
                      <button
                        type="button"
                        onClick={() => exportForSocialFormat('ig_post', 'Instagram Post')}
                        className="py-2.5 px-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <InstagramIcon className="w-3.5 h-3.5" /> IG Post
                      </button>
                      <button
                        type="button"
                        onClick={() => exportForSocialFormat('wa_status', 'WhatsApp Status')}
                        className="py-2.5 px-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" /> WA Status
                      </button>
                    </div>
                  </div>

                  {/* Direct Downloads */}
                  {media?.kind === 'video' ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={exportState.active}
                          onClick={handleExportAnimatedGif}
                          className="py-3 px-3 bg-[#141414] hover:bg-[#FF3B1D] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Film size={14} /> Save GIF
                        </button>
                        {!isGifAnimated && (
                          <button
                            type="button"
                            disabled={exportState.active}
                            onClick={handleExportWebm}
                            className="py-3 px-3 bg-[#F4F3EF] hover:bg-[#141414] hover:text-[#F4F3EF] border-2 border-[#141414] text-[#141414] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Download size={14} /> Save Video
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadPng}
                        className="w-full py-2.5 border border-[#141414] font-mono text-xs flex items-center justify-center gap-1.5 hover:bg-[#141414] hover:text-[#F4F3EF] transition-colors cursor-pointer"
                      >
                        <ImageIcon size={13} /> Save Current Frame (.PNG)
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPng}
                        className="py-3 px-3 bg-[#FF3B1D] hover:bg-[#141414] text-[#F4F3EF] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download size={14} /> Save PNG
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyPng}
                        className="py-3 px-3 bg-[#EAE8E1] hover:bg-[#141414] hover:text-[#F4F3EF] border-2 border-[#141414] text-[#141414] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedPng ? <Check size={14} /> : <Copy size={14} />}
                        {copiedPng ? 'Copied!' : 'Copy Image'}
                      </button>
                    </div>
                  )}

                  {/* Shade Blueprint / Palette Spec */}
                  <div className="pt-3 border-t border-[#D4D1C7] space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#5E5D58]">
                      <span className="flex items-center gap-1">
                        <Crosshair size={11} /> SHADE BREAKDOWN ({activePalette.length} TONES)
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

                    {metrics && metrics.shades.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5 bg-[#EAE8E1] border border-[#C9C6BC] p-2 font-mono text-[10px]">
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
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Unified Tabbed Bottom Explorer: Universe Shortcuts OR Cinema Contact Sheet */}
      <section className="mt-8 border-t-2 border-[#141414] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setExploreTab('universes')}
              className={`px-3 py-1.5 font-mono text-xs font-semibold border border-[#141414] transition-colors cursor-pointer ${
                exploreTab === 'universes'
                  ? 'bg-[#141414] text-[#F4F3EF]'
                  : 'bg-[#EAE8E1] text-[#141414]'
              }`}
            >
              Universe Presets (6)
            </button>
            <button
              type="button"
              onClick={() => setExploreTab('sheet')}
              className={`px-3 py-1.5 font-mono text-xs font-semibold border border-[#141414] transition-colors cursor-pointer ${
                exploreTab === 'sheet'
                  ? 'bg-[#141414] text-[#F4F3EF]'
                  : 'bg-[#EAE8E1] text-[#141414]'
              }`}
            >
              All 10 Film Previews
            </button>
          </div>
          <span className="font-mono text-[11px] text-[#66645E]">
            {exploreTab === 'universes'
              ? 'Tap any character portal to load its scene + look'
              : 'Live thumbnails of your media across every look'}
          </span>
        </div>

        {exploreTab === 'universes' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {UNIVERSE_PORTALS.map((card) => {
              const Art = card.Art;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleUniversePortalClick(card.id)}
                  className="group text-left border-2 border-[#141414] bg-[#F4F3EF] hover:bg-[#EAE8E1] p-3 flex flex-col justify-between gap-2 transition-transform hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#141414] cursor-pointer"
                >
                  <div className="h-20 flex items-center justify-center">
                    <Art className="max-h-full w-auto" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-[#141414] group-hover:text-[#FF3B1D] transition-colors">
                      {card.title}
                    </div>
                    <div className="font-mono text-[10px] text-[#66645E] truncate">{card.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <ContactSheet
            sourceRef={activeSourceRef}
            sourceVersion={sourceVersion}
            settings={settings}
            onSelectAesthetic={(id) => {
              applyPreset(id);
              setActiveStep('look');
            }}
          />
        )}
      </section>

      {/* Footer */}
      <footer className="mt-10 pt-6 border-t border-[#C9C6BC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E5D58]">
        <div className="flex items-center gap-3">
          <PixelCatStamp className="w-9 h-9 shrink-0" />
          <div className="font-mono text-[11px]">
            <div className="text-[#141414] font-semibold">greyscale it. {'//'} cinema &amp; pixel lab</div>
            <div>Installable PWA • Zero server uploads • 100% in-browser</div>
          </div>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-wider text-center sm:text-right space-y-0.5">
          <div>Live Camera • IG Story • IG Post • WhatsApp Status</div>
          <div className="normal-case tracking-normal text-[11px] text-[#5E5D58]">
            crafted in frames by{' '}
            <a
              href="https://github.com/n1shchay-x"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141414] font-semibold underline decoration-[#FF3B1D] underline-offset-2 hover:text-[#FF3B1D] transition-colors"
            >
              nishchay.js
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
