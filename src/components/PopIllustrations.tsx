import React from 'react';

/* Doraemon & 4D Anywhere Door — Upload / Portal illustration */
export const DoraPocketCharacterArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 156 116"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Anywhere Door (Left) */}
    <rect x="10" y="14" width="54" height="88" fill="#FF3B1D" stroke="#141414" strokeWidth="2.5" />
    <rect x="15" y="20" width="44" height="82" fill="#161615" />
    <polygon points="15,20 47,28 47,96 15,102" fill="#F4F3EF" stroke="#141414" strokeWidth="2" />
    <rect x="20" y="29" width="18" height="22" stroke="#141414" strokeWidth="1.5" />
    <rect x="20" y="58" width="18" height="22" stroke="#141414" strokeWidth="1.5" />
    <circle cx="41" cy="59" r="2.2" fill="#141414" />

    {/* Earless Robot Cat Character beside Door (Right) */}
    <circle cx="110" cy="48" r="26" fill="#F4F3EF" stroke="#141414" strokeWidth="2.5" />
    <ellipse cx="110" cy="53" rx="20" ry="18" fill="#EAE8E1" stroke="#141414" strokeWidth="1.5" />
    {/* Eyes */}
    <ellipse cx="104" cy="39" rx="4.5" ry="6" fill="#F4F3EF" stroke="#141414" strokeWidth="1.8" />
    <ellipse cx="116" cy="39" rx="4.5" ry="6" fill="#F4F3EF" stroke="#141414" strokeWidth="1.8" />
    <circle cx="105" cy="40" r="1.8" fill="#141414" />
    <circle cx="115" cy="40" r="1.8" fill="#141414" />
    {/* Nose & Smile */}
    <circle cx="110" cy="47" r="3.5" fill="#FF3B1D" stroke="#141414" strokeWidth="1.5" />
    <line x1="110" y1="50.5" x2="110" y2="59" stroke="#141414" strokeWidth="1.5" />
    <path d="M97 56 Q110 66 123 56" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" />
    {/* Whiskers */}
    <line x1="87" y1="45" x2="98" y2="48" stroke="#141414" strokeWidth="1.4" />
    <line x1="86" y1="52" x2="98" y2="52" stroke="#141414" strokeWidth="1.4" />
    <line x1="122" y1="48" x2="133" y2="45" stroke="#141414" strokeWidth="1.4" />
    <line x1="122" y1="52" x2="134" y2="52" stroke="#141414" strokeWidth="1.4" />
    {/* Collar, Bell & 4D Belly Pocket */}
    <rect x="92" y="72" width="36" height="5" rx="2.5" fill="#FF3B1D" stroke="#141414" strokeWidth="1.5" />
    <path d="M92 77 H128 L131 102 H89 Z" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <path d="M98 84 A12 12 0 0 0 122 84 Z" fill="#EAE8E1" stroke="#141414" strokeWidth="1.6" />
    <circle cx="110" cy="76" r="4" fill="#F4F3EF" stroke="#141414" strokeWidth="1.5" />
  </svg>
);

/* Pokemon-nod: Electric Mouse Silhouette + Capture Orb */
export const PokeOrbCharacterArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 144 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Lightning Tail */}
    <polygon
      points="98,74 114,56 106,52 126,28 134,36 118,54 126,58 106,80"
      fill="#141414"
      stroke="#141414"
      strokeWidth="1.5"
    />
    {/* Pointed Ears with dark tips */}
    <polygon points="74,36 62,10 82,28" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <polygon points="66,18 62,10 71,16" fill="#141414" />
    <polygon points="96,36 108,10 88,28" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <polygon points="104,18 108,10 99,16" fill="#141414" />
    {/* Head & Body */}
    <rect x="66" y="30" width="38" height="32" rx="14" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <rect x="68" y="58" width="34" height="32" rx="12" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    {/* Eyes & Rosy Vermilion Cheeks */}
    <circle cx="77" cy="43" r="2.8" fill="#141414" />
    <circle cx="93" cy="43" r="2.8" fill="#141414" />
    <circle cx="73" cy="50" r="3.5" fill="#FF3B1D" />
    <circle cx="97" cy="50" r="3.5" fill="#FF3B1D" />
    <path d="M82 49 Q85 52 88 49" stroke="#141414" strokeWidth="1.5" strokeLinecap="round" />

    {/* Capture Orb beside character */}
    <circle cx="34" cy="68" r="22" fill="#F4F3EF" stroke="#141414" strokeWidth="2.5" />
    <path d="M12 68 A22 22 0 0 1 56 68 Z" fill="#FF3B1D" stroke="#141414" strokeWidth="2.5" />
    <line x1="12" y1="68" x2="56" y2="68" stroke="#141414" strokeWidth="3.5" />
    <circle cx="34" cy="68" r="6.5" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <circle cx="34" cy="68" r="2.5" fill="#141414" />
  </svg>
);

/* Spider-Hero + Vintage Press SLR Camera (perfect for Live Camera & Screentone!) */
export const SpiderCamHeroArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 144 108"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Web Line */}
    <line x1="72" y1="0" x2="72" y2="18" stroke="#141414" strokeWidth="2" />
    {/* Masked Head */}
    <ellipse cx="72" cy="40" rx="22" ry="25" fill="#FF3B1D" stroke="#141414" strokeWidth="2.5" />
    {/* Subtle Web Lines */}
    <line x1="72" y1="15" x2="72" y2="65" stroke="#141414" strokeWidth="1" opacity="0.45" />
    <line x1="50" y1="40" x2="94" y2="40" stroke="#141414" strokeWidth="1" opacity="0.45" />
    {/* Expressive Mask Eyes */}
    <path d="M55 34 Q65 28 69 44 Q58 47 55 34 Z" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    <path d="M89 34 Q79 28 75 44 Q86 47 89 34 Z" fill="#F4F3EF" stroke="#141414" strokeWidth="2.2" />
    {/* Vintage SLR Camera Held at Chest */}
    <path d="M54 64 L44 76 M90 64 L100 76" stroke="#141414" strokeWidth="2" />
    <rect x="40" y="72" width="64" height="30" rx="3" fill="#222220" stroke="#141414" strokeWidth="2.2" />
    <rect x="58" y="66" width="28" height="8" fill="#EAE8E1" stroke="#141414" strokeWidth="2" />
    <circle cx="72" cy="87" r="11" fill="#F4F3EF" stroke="#141414" strokeWidth="2" />
    <circle cx="72" cy="87" r="6" fill="#141414" />
    <circle cx="94" cy="78" r="2.5" fill="#FF3B1D" />
  </svg>
);

/* Gotham Detective Cowl + Searchlight Signal */
export const GothamCapedArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 144 108"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Searchlight Circle */}
    <circle cx="98" cy="40" r="30" fill="#EAE8E1" stroke="#141414" strokeWidth="2.2" />
    <path
      d="M78 40 C82 32 88 33 92 36 L94 28 L98 33 L102 28 L104 36 C108 33 114 32 118 40 C112 38 108 40 105 45 C102 41 99 44 98 48 C97 44 94 41 91 45 C88 40 84 38 78 40 Z"
      fill="#141414"
    />
    {/* Caped Cowl Silhouette (Left) */}
    <path
      d="M28 20 L34 38 H50 L56 20 L58 46 L68 98 H16 L26 46 Z"
      fill="#141414"
    />
    {/* Sharp White Cowl Eyes */}
    <polygon points="32,45 40,48 33,51" fill="#F4F3EF" />
    <polygon points="52,45 44,48 51,51" fill="#F4F3EF" />
    {/* Ledge */}
    <rect x="8" y="96" width="128" height="8" fill="#141414" />
  </svg>
);

/* DBZ Saiyan Silhouette + Scouter Visor */
export const SaiyanScouterArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 132 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Spiky Hair Silhouette */}
    <polygon
      points="36,56 18,44 34,36 22,18 44,24 56,6 66,24 88,10 82,30 102,26 88,44 98,56"
      fill="#141414"
    />
    {/* Face */}
    <path d="M40 52 H84 L78 82 L62 92 L46 82 Z" fill="#F4F3EF" stroke="#141414" strokeWidth="2.4" />
    {/* Scouter Eyepiece */}
    <rect x="64" y="54" width="38" height="16" rx="2" fill="#FF3B1D" stroke="#141414" strokeWidth="2" />
    <circle cx="80" cy="62" r="4" stroke="#F4F3EF" strokeWidth="1.5" />
    <line x1="74" y1="62" x2="86" y2="62" stroke="#F4F3EF" strokeWidth="1.2" />
    {/* Smirk */}
    <path d="M55 76 Q63 79 70 74" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/* One Piece Straw Hat + Wanted Frame / Den Den Cam */
export const StrawHatWantedArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 136 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Wanted Poster Backdrop */}
    <rect x="52" y="10" width="68" height="78" fill="#EAE8E1" stroke="#141414" strokeWidth="2.2" />
    <text x="86" y="24" textAnchor="middle" fill="#141414" fontSize="9" fontFamily="monospace" fontWeight="700">
      WANTED
    </text>
    <rect x="62" y="29" width="48" height="36" fill="#161615" />
    <circle cx="86" cy="45" r="9" fill="#F4F3EF" />
    <text x="86" y="79" textAnchor="middle" fill="#141414" fontSize="8" fontFamily="monospace" fontWeight="700">
      DEAD/ALIVE
    </text>

    {/* Straw Hat Overlapping Left */}
    <ellipse cx="44" cy="58" rx="34" ry="10" fill="#F4F3EF" stroke="#141414" strokeWidth="2.4" />
    <path d="M22 55 C22 30 66 30 66 55 Z" fill="#F4F3EF" stroke="#141414" strokeWidth="2.4" />
    <path d="M23 49 H65 V55 H23 Z" fill="#FF3B1D" stroke="#141414" strokeWidth="1.8" />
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

/* Clean Social Brand Icons */
export const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1zm0 0a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);
