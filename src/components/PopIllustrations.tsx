import React from 'react';

export const HandheldConsoleArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 148"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="14" y="8" width="92" height="132" rx="6" fill="#E9E7E0" stroke="#141414" strokeWidth="2.5" />
    <path d="M90 140 L106 124" stroke="#141414" strokeWidth="2" />
    <rect x="24" y="20" width="72" height="58" rx="3" fill="#2A2B29" stroke="#141414" strokeWidth="2" />
    <rect x="33" y="29" width="54" height="40" fill="#B9BCB4" stroke="#141414" strokeWidth="1.5" />
    {/* Tiny pixel mountain & sun inside pocket LCD */}
    <rect x="42" y="36" width="8" height="8" fill="#141414" />
    <path d="M35 67 L52 49 L64 60 L74 51 L85 67 Z" fill="#464844" />
    <circle cx="29" cy="44" r="2" fill="#FF3B1D" />
    {/* D-pad */}
    <path d="M34 94 H42 V86 H50 V94 H58 V102 H50 V110 H42 V102 H34 Z" fill="#141414" />
    {/* A/B buttons */}
    <circle cx="86" cy="94" r="6" fill="#141414" />
    <circle cx="72" cy="103" r="6" fill="#FF3B1D" stroke="#141414" strokeWidth="1.5" />
    {/* Speaker vents */}
    <line x1="72" y1="122" x2="90" y2="116" stroke="#141414" strokeWidth="2" />
    <line x1="76" y1="128" x2="94" y2="122" stroke="#141414" strokeWidth="2" />
  </svg>
);

export const CassetteLoopArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 160 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="8" y="10" width="144" height="84" rx="5" fill="#181817" stroke="#141414" strokeWidth="2.5" />
    <rect x="18" y="20" width="124" height="44" rx="2" fill="#F4F3EF" stroke="#141414" strokeWidth="1.5" />
    <rect x="18" y="20" width="124" height="10" fill="#FF3B1D" />
    <rect x="42" y="36" width="76" height="20" rx="10" fill="#222220" stroke="#141414" strokeWidth="1.5" />
    <circle cx="54" cy="46" r="6" fill="#F4F3EF" />
    <circle cx="106" cy="46" r="6" fill="#F4F3EF" />
    <rect x="64" y="41" width="32" height="10" fill="#777670" />
    {/* Tape bottom trapezoid */}
    <path d="M38 94 L46 74 H114 L122 94 Z" fill="#2D2D2B" stroke="#141414" strokeWidth="1.5" />
    <circle cx="54" cy="84" r="3" fill="#F4F3EF" />
    <circle cx="106" cy="84" r="3" fill="#F4F3EF" />
  </svg>
);

export const DisposableCamArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 148 98"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="10" y="18" width="128" height="70" rx="4" fill="#242422" stroke="#141414" strokeWidth="2.5" />
    <rect x="10" y="28" width="128" height="46" fill="#E6E4DC" stroke="#141414" strokeWidth="2" />
    {/* Flash + Viewfinder */}
    <rect x="20" y="24" width="24" height="14" rx="1.5" fill="#F4F3EF" stroke="#141414" strokeWidth="1.5" />
    <rect x="54" y="24" width="14" height="10" fill="#141414" />
    {/* Shutter button */}
    <rect x="108" y="10" width="18" height="8" rx="1.5" fill="#FF3B1D" stroke="#141414" strokeWidth="2" />
    {/* Lens barrel */}
    <circle cx="80" cy="52" r="20" fill="#141414" />
    <circle cx="80" cy="52" r="13" fill="#464643" stroke="#F4F3EF" strokeWidth="1.5" />
    <circle cx="80" cy="52" r="6" fill="#111111" />
    <rect x="77" y="47" width="3" height="3" fill="#F4F3EF" />
    {/* Film stripe */}
    <rect x="18" y="48" width="30" height="5" fill="#141414" />
    <rect x="18" y="56" width="20" height="4" fill="#FF3B1D" />
  </svg>
);

export const PixelCatStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* 8-bit sitting cat */}
    <rect x="16" y="12" width="4" height="8" fill="#141414" />
    <rect x="40" y="12" width="4" height="8" fill="#141414" />
    <rect x="16" y="20" width="28" height="20" fill="#141414" />
    <rect x="20" y="24" width="4" height="4" fill="#F4F3EF" />
    <rect x="36" y="24" width="4" height="4" fill="#F4F3EF" />
    <rect x="28" y="30" width="4" height="2" fill="#FF3B1D" />
    <rect x="20" y="40" width="20" height="14" fill="#141414" />
    <rect x="40" y="46" width="8" height="4" fill="#141414" />
    <rect x="46" y="38" width="4" height="8" fill="#141414" />
  </svg>
);
