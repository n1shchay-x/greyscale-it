'use client';

import React, { useEffect, useRef } from 'react';
import { AESTHETIC_LIST } from '@/lib/aesthetics';
import { renderPixelGreyscale } from '@/lib/pixel-engine';
import type { AestheticId, RenderSettings } from '@/types/pixel';

interface ContactSheetProps {
  sourceRef: React.RefObject<HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null>;
  sourceVersion: number;
  settings: RenderSettings;
  onSelectAesthetic: (id: AestheticId) => void;
}

const SheetThumb: React.FC<{
  sourceRef: React.RefObject<HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null>;
  sourceVersion: number;
  presetId: AestheticId;
  filmRef: string;
  year: string;
  name: string;
  active: boolean;
  baseSettings: RenderSettings;
  onSelect: () => void;
}> = ({ sourceRef, sourceVersion, presetId, filmRef, year, name, active, baseSettings, onSelect }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const src = sourceRef.current;
    const canvas = canvasRef.current;
    if (!src || !canvas) return;
    if (src instanceof HTMLVideoElement && src.readyState < 2) return;

    renderPixelGreyscale(
      src,
      canvas,
      {
        ...baseSettings,
        aesthetic: presetId,
        pixelSize: Math.max(2, Math.round(baseSettings.pixelSize * 0.7)),
        blueprintCoords: false,
        frameOverlay: 'none',
        aspectFormat: 'original',
      },
      220,
      false
    );
  }, [
    sourceRef,
    sourceVersion,
    presetId,
    baseSettings.pixelSize,
    baseSettings.contrast,
    baseSettings.brightness,
    baseSettings.grain,
    baseSettings.invert,
    baseSettings,
  ]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group text-left border transition-transform shrink-0 w-36 sm:w-44 p-2 bg-[#F4F3EF] ${
        active
          ? 'border-[#141414] bg-[#E8E6DE] shadow-[3px_3px_0_#141414] -translate-y-0.5'
          : 'border-[#C9C6BC] hover:border-[#141414]'
      }`}
    >
      <div className="aspect-[4/3] w-full bg-[#161615] overflow-hidden border border-[#141414]/20 mb-2 flex items-center justify-center">
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
      </div>
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className={active ? 'text-[#FF3B1D] font-semibold truncate' : 'text-[#66645E] truncate'}>
          {filmRef} ({year})
        </span>
        {active && <span className="w-1.5 h-1.5 bg-[#FF3B1D] shrink-0" />}
      </div>
      <div className="text-xs font-semibold text-[#141414] truncate mt-0.5">{name}</div>
    </button>
  );
};

export const ContactSheet: React.FC<ContactSheetProps> = ({
  sourceRef,
  sourceVersion,
  settings,
  onSelectAesthetic,
}) => {
  return (
    <section className="border-t-2 border-[#141414] pt-5 mt-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] font-semibold">
            Cinema Contact Sheet
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#141414] text-[#F4F3EF]">
            {AESTHETIC_LIST.length} FILM STOCKS
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#66645E]">
          Click any strip to switch look
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {AESTHETIC_LIST.map((preset) => (
          <SheetThumb
            key={preset.id}
            sourceRef={sourceRef}
            sourceVersion={sourceVersion}
            presetId={preset.id}
            filmRef={preset.filmRef}
            year={preset.year}
            name={preset.name}
            active={settings.aesthetic === preset.id}
            baseSettings={settings}
            onSelect={() => onSelectAesthetic(preset.id)}
          />
        ))}
      </div>
    </section>
  );
};
