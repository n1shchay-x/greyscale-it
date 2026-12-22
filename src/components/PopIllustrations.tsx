import React from 'react';

/* Doraemon-nod: The Anywhere Portal Door (slightly ajar) */
export const AnywhereDoorStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 88 112"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer Door Frame */}
    <rect x="14" y="10" width="60" height="92" fill="#FF3B1D" stroke="#141414" strokeWidth="2.5" />
    {/* Open Void Inside */}
    <rect x="20" y="16" width="48" height="86" fill="#161615" />
    {/* Pixelated Horizon Cloud inside Doorway */}
    <rect x="26" y="42" width="16" height="6" fill="#F4F3EF" />
    <rect x="30" y="38" width="8" height="4" fill="#F4F3EF" />
    <rect x="20" y="72" width="48" height="30" fill="#464643" />
    {/* Ajar Door Leaf */}
    <polygon points="20,16 54,24 54,96 20,102" fill="#F4F3EF" stroke="#141414" strokeWidth="2" />
    <rect x="26" y="26" width="20" height="24" stroke="#141414" strokeWidth="1.5" />
    <rect x="26" y="58" width="20" height="24" stroke="#141414" strokeWidth="1.5" />
    <circle cx="48" cy="59" r="2.5" fill="#141414" />
  </svg>
);

/* Pokemon-nod: Geometric Capture Capsule Orb */
export const CapsuleOrbStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="25" fill="#F4F3EF" stroke="#141414" strokeWidth="2.5" />
    <path d="M7 32 A25 25 0 0 1 57 32 Z" fill="#FF3B1D" stroke="#141414" strokeWidth="2.5" />
    <line x1="7" y1="32" x2="57" y2="32" stroke="#141414" strokeWidth="3.5" />
    <circle cx="32" cy="32" r="8" fill="#F4F3EF" stroke="#141414" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="3.5" fill="#141414" />
  </svg>
);

/* Superhero-nod: Gotham Searchlight Reticle */
export const GothamSignalStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 72 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="36" cy="36" r="28" fill="#E6E4DC" stroke="#141414" strokeWidth="2.5" />
    <circle cx="36" cy="36" r="22" fill="#F4F3EF" stroke="#141414" strokeWidth="1.5" strokeDasharray="3 3" />
    {/* Angular Bat Wing Silhouette */}
    <path
      d="M18 36 C21 28 28 29 31 32 L33 25 L36 29 L39 25 L41 32 C44 29 51 28 54 36 C49 34 45 36 43 40 C40 37 37 39 36 43 C35 39 32 37 29 40 C27 36 23 34 18 36 Z"
      fill="#141414"
    />
  </svg>
);

/* DBZ-nod: Scouter Visor Grid Reticle */
export const ScouterVisorStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 96 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 10 H72 L86 24 L76 38 H18 L8 28 Z" fill="#EAE8E1" stroke="#141414" strokeWidth="2" />
    <polygon points="14,14 68,14 78,24 70,34 20,34 14,26" fill="#161615" />
    <circle cx="46" cy="24" r="7" stroke="#FF3B1D" strokeWidth="1.5" />
    <line x1="34" y1="24" x2="58" y2="24" stroke="#FF3B1D" strokeWidth="1" />
    <line x1="46" y1="15" x2="46" y2="33" stroke="#FF3B1D" strokeWidth="1" />
    <rect x="64" y="18" width="6" height="3" fill="#F4F3EF" />
    <rect x="64" y="24" width="4" height="3" fill="#FF3B1D" />
  </svg>
);

/* Spider-Verse / Comic-nod: Halftone Mask Eyes */
export const SpiderMaskStamp: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 80 56"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="72" height="48" rx="24" fill="#141414" />
    <path d="M16 20 Q28 16 34 32 Q22 36 16 20 Z" fill="#F4F3EF" stroke="#FF3B1D" strokeWidth="1.5" />
    <path d="M64 20 Q52 16 46 32 Q58 36 64 20 Z" fill="#F4F3EF" stroke="#FF3B1D" strokeWidth="1.5" />
  </svg>
);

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
    <rect x="42" y="36" width="8" height="8" fill="#141414" />
    <path d="M35 67 L52 49 L64 60 L74 51 L85 67 Z" fill="#464844" />
    <circle cx="29" cy="44" r="2" fill="#FF3B1D" />
    <path d="M34 94 H42 V86 H50 V94 H58 V102 H50 V110 H42 V102 H34 Z" fill="#141414" />
    <circle cx="86" cy="94" r="6" fill="#141414" />
    <circle cx="72" cy="103" r="6" fill="#FF3B1D" stroke="#141414" strokeWidth="1.5" />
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
    <rect x="20" y="24" width="24" height="14" rx="1.5" fill="#F4F3EF" stroke="#141414" strokeWidth="1.5" />
    <rect x="54" y="24" width="14" height="10" fill="#141414" />
    <rect x="108" y="10" width="18" height="8" rx="1.5" fill="#FF3B1D" stroke="#141414" strokeWidth="2" />
    <circle cx="80" cy="52" r="20" fill="#141414" />
    <circle cx="80" cy="52" r="13" fill="#464643" stroke="#F4F3EF" strokeWidth="1.5" />
    <circle cx="80" cy="52" r="6" fill="#111111" />
    <rect x="77" y="47" width="3" height="3" fill="#F4F3EF" />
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
