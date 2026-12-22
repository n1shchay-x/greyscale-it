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
  code: string;
  name: string;
  active: boolean;
  baseSettings: RenderSettings;
  onSelect: () => void;
}> = ({ sourceRef, sourceVersion, presetId, code, name, active, baseSettings, onSelect }) => {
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
        pixelSize: Math.max(3, Math.round(baseSettings.pixelSize * 0.7)),
      },
      220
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
      className={`group text-left border transition-transform shrink-0 w-36 sm:w-40 p-2 bg-[#F4F3EF] ${
        active
          ? 'border-[#141414] bg-[#E8E6DE] shadow-[3px_3px_0_#141414] -translate-y-0.5'
          : 'border-[#C9C6BC] hover:border-[#141414]'
      }`}
    >
      <div className="aspect-[4/3] w-full bg-[#161615] overflow-hidden border border-[#141414]/20 mb-2 flex items-center justify-center">
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
      </div>
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className={active ? 'text-[#FF3B1D] font-semibold' : 'text-[#66645E]'}>{code}</span>
        {active && <span className="w-1.5 h-1.5 bg-[#FF3B1D]" />}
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
    <section className="border-t border-[#141414] pt-5 mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] font-semibold">
            Darkroom Contact Sheet
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#141414] text-[#F4F3EF]">
            7 ROLLS
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#66645E] hidden sm:inline">
          Click any strip to swap aesthetic
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {AESTHETIC_LIST.map((preset) => (
          <SheetThumb
            key={preset.id}
            sourceRef={sourceRef}
            sourceVersion={sourceVersion}
            presetId={preset.id}
            code={preset.code}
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
