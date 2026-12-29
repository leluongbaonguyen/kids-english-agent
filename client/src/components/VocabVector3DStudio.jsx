import { memo, useId } from 'react';

/**
 * VocabVector3DStudio — Infinite-DPI Studio-Lit 3D Vector Icon Renderer
 * Renders ultra-crisp, zero-fringe, studio-shaded 3D SVGs for:
 *  - Geometric Shapes (square, circle, triangle, rectangle, star, heart, oval, diamond, line, dot)
 *  - Colors (exact hex crystal paint-drop gemstones + metallic/neon/prism/pastel/gradient/pearl/transparent shaders)
 *  - Cardinal Numbers (glossy 3D studio ceramic keycaps 0..100, 1K..1T, ∞)
 *  - Ordinal Numbers (3D ribbon medals 1st..100th, 1Kth, 1Mth)
 *  - Fractions (3D glowing mathematical pie charts with exact lit slice angle + fraction pill)
 *  - Roman Numerals (3D sculpted classical marble & burnished-gold tablets I..M)
 *  - Math Operators & Multipliers (+, −, ×, ÷, =, ≈, %, 1×..10×)
 *  - Bespoke Objects (3D Split Air Conditioner, 3D Oak Bookshelf)
 *
 * Strictly static (zero infinite animations, zero CSS filter blur) for silky 60fps across mobile & desktop.
 */

const PALETTES = {
  sky:     { hi: '#7DD3FC', mid: '#0EA5E9', lo: '#0369A1', rim: '#BAE6FD', glow: '#38BDF8' },
  emerald: { hi: '#6EE7B7', mid: '#10B981', lo: '#047857', rim: '#A7F3D0', glow: '#34D399' },
  amber:   { hi: '#FDE68A', mid: '#F59E0B', lo: '#B45309', rim: '#FEF3C7', glow: '#FBBF24' },
  rose:    { hi: '#FDA4AF', mid: '#F43F5E', lo: '#BE123C', rim: '#FECDD3', glow: '#FB7185' },
  violet:  { hi: '#DDD6FE', mid: '#8B5CF6', lo: '#5B21B6', rim: '#EDE9FE', glow: '#A78BFA' },
  cyan:    { hi: '#67E8F9', mid: '#06B6D4', lo: '#0E7490', rim: '#CFFAFE', glow: '#22D3EE' },
  orange:  { hi: '#FDBA74', mid: '#F97316', lo: '#C2410C', rim: '#FFEDD5', glow: '#FB923C' },
  pink:    { hi: '#F9A8D4', mid: '#EC4899', lo: '#BE185D', rim: '#FCE7F3', glow: '#F472B6' },
  teal:    { hi: '#5EEAD4', mid: '#14B8A6', lo: '#0F766E', rim: '#CCFBF1', glow: '#2DD4BF' },
  indigo:  { hi: '#A5B4FC', mid: '#6366F1', lo: '#3730A3', rim: '#E0E7FF', glow: '#818CF8' },
  gold:    { hi: '#FEF08A', mid: '#EAB308', lo: '#A16207', rim: '#FEF9C3', glow: '#FACC15' },
  silver:  { hi: '#F1F5F9', mid: '#94A3B8', lo: '#475569', rim: '#FFFFFF', glow: '#CBD5E1' },
  bronze:  { hi: '#FED7AA', mid: '#D97706', lo: '#78350F', rim: '#FFEDD5', glow: '#F59E0B' },
  slate:   { hi: '#CBD5E1', mid: '#64748B', lo: '#1E293B', rim: '#E2E8F0', glow: '#94A3B8' }
};

function parseHex(hex = '#EC4899') {
  const clean = String(hex || '#EC4899').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [236, 72, 153];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(rgb, target, t) {
  const r = Math.round(rgb[0] + (target[0] - rgb[0]) * t);
  const g = Math.round(rgb[1] + (target[1] - rgb[1]) * t);
  const b = Math.round(rgb[2] + (target[2] - rgb[2]) * t);
  return `rgb(${r},${g},${b})`;
}

function rgbLum(rgb) {
  return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
}

// ============================================================================
// A. 3D FACETED CRYSTAL COLOR DROP / GEMSTONE
// ============================================================================
function renderColorCrystal(spec, uid) {
  const rgb = parseHex(spec.hex);
  const lum = rgbLum(rgb);
  const hi = mixRgb(rgb, [255, 255, 255], lum > 220 ? 0.35 : 0.52);
  const base = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  const lo = mixRgb(rgb, [10, 14, 28], lum < 40 ? 0.25 : 0.42);
  const rimStroke = lum < 55 ? 'rgba(226,232,240,0.68)' : lum > 210 ? 'rgba(148,163,184,0.62)' : 'rgba(255,255,255,0.58)';
  const finish = spec.finish || 'glossy';

  const dropPath = 'M 50 11 C 53 11 81 44 81 62 C 81 79.7 67.1 91 50 91 C 32.9 91 19 79.7 19 62 C 19 44 47 11 50 11 Z';

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-body`} cx="36%" cy="32%" r="70%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="48%" stopColor={base} />
          <stop offset="100%" stopColor={lo} />
        </radialGradient>
        <linearGradient id={`${uid}-prism`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="22%" stopColor="#F59E0B" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="68%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id={`${uid}-grad`} x1="15%" y1="15%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={`${uid}-pastel`} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="50%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id={`${uid}-metal`} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="30%" stopColor={lo} />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="72%" stopColor={base} />
          <stop offset="100%" stopColor={lo} />
        </linearGradient>
        <linearGradient id={`${uid}-shine`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={dropPath} />
        </clipPath>
      </defs>

      {/* Soft studio pedestal shadow */}
      <ellipse cx="50" cy="94" rx="23" ry="4.5" fill="rgba(2,6,23,0.45)" />

      {/* Neon outer halo ring for neon/fluorescent */}
      {finish === 'neon' && (
        <path d={dropPath} fill="none" stroke={base} strokeWidth="6" strokeOpacity="0.34" />
      )}

      {/* Main 3D Crystal Paint-Drop Body */}
      {finish === 'transparent' ? (
        <g clipPath={`url(#${uid}-clip)`}>
          <rect x="16" y="8" width="68" height="86" fill="#0F172A" fillOpacity="0.35" />
          {[0, 1, 2, 3, 4, 5].map((r) =>
            [0, 1, 2, 3, 4].map((c) =>
              (r + c) % 2 === 0 ? (
                <rect key={`${r}-${c}`} x={18 + c * 13} y={12 + r * 13} width="13" height="13" fill="#E2E8F0" fillOpacity="0.24" />
              ) : null
            )
          )}
          <path d={dropPath} fill="#BAE6FD" fillOpacity="0.28" />
        </g>
      ) : finish === 'monochrome' ? (
        <g clipPath={`url(#${uid}-clip)`}>
          <rect x="16" y="8" width="34" height="86" fill="#F8FAFC" />
          <rect x="50" y="8" width="34" height="86" fill="#0F172A" />
          <circle cx="50" cy="48" r="11" fill="#0F172A" />
          <circle cx="50" cy="70" r="11" fill="#F8FAFC" />
          <circle cx="50" cy="48" r="3.6" fill="#F8FAFC" />
          <circle cx="50" cy="70" r="3.6" fill="#0F172A" />
        </g>
      ) : (
        <path
          d={dropPath}
          fill={
            finish === 'prism' ? `url(#${uid}-prism)` :
            finish === 'gradient' ? `url(#${uid}-grad)` :
            finish === 'pastel' ? `url(#${uid}-pastel)` :
            finish === 'metallic' ? `url(#${uid}-metal)` :
            `url(#${uid}-body)`
          }
        />
      )}

      {/* Subtle 3D Facet Planes for Gem Depth */}
      {finish !== 'opaque' && finish !== 'monochrome' && (
        <g clipPath={`url(#${uid}-clip)`} opacity={lum > 220 ? '0.28' : '0.22'}>
          <polygon points="50,11 76,56 50,62" fill="#FFFFFF" opacity="0.45" />
          <polygon points="50,11 24,56 50,62" fill="#FFFFFF" opacity="0.18" />
          <polygon points="24,56 50,62 50,91 20,74" fill="#020617" opacity="0.32" />
          <polygon points="76,56 50,62 50,91 80,74" fill="#020617" opacity="0.16" />
        </g>
      )}

      {/* Crisp Studio Specular Meniscus Highlight */}
      {finish !== 'opaque' && (
        <>
          <path
            d="M 44 26 C 34 39 27 52 28 63 C 28.6 69 33 71 36 67 C 37 56 41 43 47 31 C 48.5 27.5 46 24.5 44 26 Z"
            fill={`url(#${uid}-shine)`}
          />
          <circle cx="38" cy="76" r="3.4" fill="#FFFFFF" fillOpacity="0.65" />
        </>
      )}

      {/* Clean high-contrast studio bevel rim (zero jagged edges on dark OR light cards) */}
      <path d={dropPath} fill="none" stroke={rimStroke} strokeWidth="2.4" strokeLinejoin="round" />

      {/* Tiny 4-point sparkle star at top-right */}
      {(finish === 'prism' || finish === 'metallic' || finish === 'neon' || finish === 'pearl') && (
        <path d="M 79 18 L 81.2 24.2 L 87.5 26.5 L 81.2 28.8 L 79 35 L 76.8 28.8 L 70.5 26.5 L 76.8 24.2 Z" fill="#FFFFFF" fillOpacity="0.92" />
      )}
    </svg>
  );
}

// ============================================================================
// B. 3D STUDIO GEOMETRIC SHAPES (REPLACES BLURRY square.webp & ALL SHAPES)
// ============================================================================
function renderGeometricShape(spec, uid) {
  const s = spec.shape;

  if (s === 'square') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sq`} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#FF968A" />
            <stop offset="48%" stopColor="#FB5E54" />
            <stop offset="100%" stopColor="#D62C3B" />
          </linearGradient>
          <linearGradient id={`${uid}-sq-in`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0.24" />
          </linearGradient>
        </defs>
        <rect x="14" y="84" width="72" height="10" rx="5" fill="rgba(2,6,23,0.42)" />
        {/* 3D Extruded Bottom Rim */}
        <rect x="13" y="16" width="74" height="74" rx="16" fill="#9F1239" />
        {/* Main Glossy Square Face */}
        <rect x="13" y="11" width="74" height="74" rx="16" fill={`url(#${uid}-sq)`} stroke="rgba(255,228,230,0.72)" strokeWidth="2.4" />
        {/* Geometric Inner Bevel Frame */}
        <rect x="22" y="20" width="56" height="56" rx="10" fill={`url(#${uid}-sq-in)`} stroke="rgba(255,255,255,0.34)" strokeWidth="1.5" />
        {/* Specular Top Highlight Pill */}
        <rect x="23" y="16" width="38" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.5" />
        {/* Subtle Corner Right-Angle Precision Markers */}
        <path d="M 27 33 L 27 27 L 33 27 M 67 27 L 73 27 L 73 33 M 27 63 L 27 69 L 33 69 M 67 69 L 73 69 L 73 63" fill="none" stroke="#FFF1F2" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.88" />
      </svg>
    );
  }

  if (s === 'circle') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-ci`} cx="34%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="42%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="92" rx="28" ry="5" fill="rgba(2,6,23,0.44)" />
        <circle cx="50" cy="52" r="37" fill="#1E3A8A" />
        <circle cx="50" cy="48" r="37" fill={`url(#${uid}-ci)`} stroke="rgba(224,242,254,0.78)" strokeWidth="2.5" />
        <circle cx="50" cy="48" r="24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="4 4" />
        <ellipse cx="37" cy="30" rx="15" ry="7.5" transform="rotate(-24 37 30)" fill="#FFFFFF" fillOpacity="0.58" />
      </svg>
    );
  }

  if (s === 'triangle') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-tr`} x1="18%" y1="10%" x2="82%" y2="90%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="91" rx="33" ry="5" fill="rgba(2,6,23,0.44)" />
        <path d="M 50 15 L 87 83 Q 89 87 84 87 L 16 87 Q 11 87 13 83 Z" fill="#064E3B" />
        <path d="M 50 11 L 87 79 Q 89 83 84 83 L 16 83 Q 11 83 13 79 Z" fill={`url(#${uid}-tr)`} stroke="rgba(209,250,229,0.78)" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="50,14 50,82 15,82" fill="#FFFFFF" fillOpacity="0.14" />
        <path d="M 50 26 L 74 73 L 26 73 Z" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }

  if (s === 'rectangle') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-rc`} x1="10%" y1="15%" x2="90%" y2="85%">
            <stop offset="0%" stopColor="#A5B4FC" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>
        </defs>
        <rect x="11" y="75" width="78" height="9" rx="4.5" fill="rgba(2,6,23,0.42)" />
        <rect x="8" y="25" width="84" height="54" rx="12" fill="#312E81" />
        <rect x="8" y="20" width="84" height="54" rx="12" fill={`url(#${uid}-rc)`} stroke="rgba(224,231,255,0.78)" strokeWidth="2.4" />
        <rect x="16" y="28" width="68" height="38" rx="7" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="1.8" />
        <rect x="18" y="24" width="44" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.46" />
      </svg>
    );
  }

  if (s === 'oval') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-ov`} cx="36%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="48%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6B21A8" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="86" rx="32" ry="5" fill="rgba(2,6,23,0.42)" />
        <ellipse cx="50" cy="53" rx="41" ry="27" fill="#581C87" />
        <ellipse cx="50" cy="49" rx="41" ry="27" fill={`url(#${uid}-ov)`} stroke="rgba(243,232,255,0.78)" strokeWidth="2.4" />
        <ellipse cx="50" cy="49" rx="30" ry="18" fill="none" stroke="rgba(255,255,255,0.36)" strokeWidth="1.8" />
        <ellipse cx="36" cy="36" rx="16" ry="5.5" transform="rotate(-14 36 36)" fill="#FFFFFF" fillOpacity="0.54" />
      </svg>
    );
  }

  if (s === 'diamond') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-dm`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="93" rx="22" ry="4.5" fill="rgba(2,6,23,0.42)" />
        <polygon points="50,12 87,52 50,91 13,52" fill="#78350F" />
        <polygon points="50,8 87,48 50,88 13,48" fill={`url(#${uid}-dm)`} stroke="rgba(254,249,195,0.82)" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="50,8 87,48 50,48" fill="#FFFFFF" fillOpacity="0.28" />
        <polygon points="50,8 13,48 50,48" fill="#FFFFFF" fillOpacity="0.44" />
        <polygon points="50,24 72,48 50,72 28,48" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" />
      </svg>
    );
  }

  if (s === 'star') {
    const pts = '50,9 62.2,34.5 90,38.4 69.8,57.8 74.8,85.4 50,72.2 25.2,85.4 30.2,57.8 10,38.4 37.8,34.5';
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-st`} cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="48%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="92" rx="25" ry="4.5" fill="rgba(2,6,23,0.42)" />
        <polygon points={pts} transform="translate(0,4)" fill="#854D0E" strokeLinejoin="round" />
        <polygon points={pts} fill={`url(#${uid}-st)`} stroke="rgba(254,252,232,0.85)" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="50,9 50,50 37.8,34.5" fill="#FFFFFF" fillOpacity="0.45" />
        <polygon points="50,9 62.2,34.5 50,50" fill="#FFFFFF" fillOpacity="0.22" />
      </svg>
    );
  }

  if (s === 'heart') {
    const d = 'M 50 86 C 47 84 14 62 14 36 C 14 21 25.5 12 37.5 12 C 44.5 12 48.8 16.2 50 20.5 C 51.2 16.2 55.5 12 62.5 12 C 74.5 12 86 21 86 36 C 86 62 53 84 50 86 Z';
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-ht`} cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="45%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#BE123C" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="92" rx="22" ry="4.5" fill="rgba(2,6,23,0.42)" />
        <path d={d} transform="translate(0,4)" fill="#881337" />
        <path d={d} fill={`url(#${uid}-ht)`} stroke="rgba(255,228,230,0.8)" strokeWidth="2.4" strokeLinejoin="round" />
        <ellipse cx="31" cy="29" rx="10" ry="5.5" transform="rotate(-32 31 29)" fill="#FFFFFF" fillOpacity="0.56" />
      </svg>
    );
  }

  if (s === 'line') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ln`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <rect x="12" y="22" width="76" height="56" rx="16" fill="#0F172A" fillOpacity="0.72" stroke="rgba(148,163,184,0.42)" strokeWidth="2" />
        <line x1="20" y1="64" x2="80" y2="36" stroke="rgba(56,189,248,0.35)" strokeWidth="14" strokeLinecap="round" />
        <line x1="20" y1="64" x2="80" y2="36" stroke={`url(#${uid}-ln)`} strokeWidth="7" strokeLinecap="round" />
        <line x1="21" y1="62.5" x2="79" y2="34.5" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        <circle cx="20" cy="64" r="7.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.4" />
        <circle cx="80" cy="36" r="7.5" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2.4" />
      </svg>
    );
  }

  // dot
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-dt`} cx="36%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="40%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(56,189,248,0.32)" strokeWidth="2.5" strokeDasharray="6 5" />
      <circle cx="50" cy="50" r="24" fill="rgba(56,189,248,0.16)" />
      <circle cx="50" cy="50" r="16" fill={`url(#${uid}-dt)`} stroke="#E0F2FE" strokeWidth="2.4" />
      <circle cx="44" cy="44" r="4.5" fill="#FFFFFF" fillOpacity="0.72" />
    </svg>
  );
}

// ============================================================================
// C. 3D STUDIO CERAMIC NUMBER & MATH KEYCAP TILE
// ============================================================================
function renderNumberOrMathTile(spec, uid) {
  const pal = PALETTES[spec.theme] || PALETTES.indigo;
  const text = String(spec.text || spec.symbol || '');
  const len = text.length;
  const fontSize = len <= 1 ? 48 : len === 2 ? 40 : len === 3 ? 31 : 25;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-tile`} x1="12%" y1="6%" x2="88%" y2="94%">
          <stop offset="0%" stopColor={pal.hi} />
          <stop offset="48%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.lo} />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <rect x="13" y="84" width="74" height="10" rx="5" fill="rgba(2,6,23,0.46)" />
      {/* 3D Keycap Extrusion Base */}
      <rect x="11" y="16" width="78" height="75" rx="20" fill={pal.lo} />
      {/* Top Glossy Face */}
      <rect x="11" y="9" width="78" height="75" rx="20" fill={`url(#${uid}-tile)`} stroke={pal.rim} strokeWidth="2.4" />
      {/* Soft Glass Top Reflection */}
      <path d="M 24 13 L 76 13 Q 84 13 84 22 L 84 34 Q 50 42 16 34 L 16 22 Q 16 13 24 13 Z" fill={`url(#${uid}-gloss)`} />
      {/* Crisp Embossed Numeral / Symbol */}
      <text
        x="50"
        y={spec.sub ? '49' : '54'}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize={fontSize}
        fill="rgba(2,6,23,0.34)"
        transform="translate(0,2.5)"
      >
        {text}
      </text>
      <text
        x="50"
        y={spec.sub ? '49' : '54'}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize={fontSize}
        fill="#FFFFFF"
      >
        {text}
      </text>
      {spec.sub && (
        <text
          x="50"
          y="73"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="11.5"
          fill="rgba(255,255,255,0.9)"
        >
          {spec.sub}
        </text>
      )}
    </svg>
  );
}

// ============================================================================
// D. 3D OLYMPIC RIBBON MEDAL FOR ORDINALS (1st..100th, 1Mth)
// ============================================================================
function renderOrdinalMedal(spec, uid) {
  const pal = PALETTES[spec.medal] || PALETTES.gold;
  const numStr = String(spec.num || '1');
  const supStr = String(spec.sup || '');
  const full = `${numStr}${supStr}`;
  const fontSize = full.length <= 3 ? 28 : full.length === 4 ? 23 : 19;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-med`} cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={pal.hi} />
          <stop offset="52%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.lo} />
        </radialGradient>
      </defs>
      {/* Top Dual Ribbons */}
      <polygon points="31,6 47,6 52,32 38,32" fill="#E11D48" stroke="#FDA4AF" strokeWidth="1.2" />
      <polygon points="53,6 69,6 62,32 48,32" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.2" />
      <ellipse cx="50" cy="93" rx="22" ry="4" fill="rgba(2,6,23,0.44)" />
      {/* Medal 3D Rim */}
      <circle cx="50" cy="60" r="32" fill={pal.lo} />
      <circle cx="50" cy="56" r="32" fill={`url(#${uid}-med)`} stroke={pal.rim} strokeWidth="2.6" />
      <circle cx="50" cy="56" r="25.5" fill="none" stroke="rgba(255,255,255,0.46)" strokeWidth="1.6" />
      {/* Specular shine */}
      <path d="M 30 39 Q 50 28 70 39 Q 50 45 30 39 Z" fill="#FFFFFF" fillOpacity="0.34" />
      {/* Rank Text */}
      <text
        x="50"
        y="58"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="900"
        fontSize={fontSize}
        fill="rgba(2,6,23,0.34)"
        transform="translate(0,2)"
      >
        {full}
      </text>
      <text
        x="50"
        y="58"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="900"
        fontSize={fontSize}
        fill="#FFFFFF"
      >
        {numStr}
        {supStr ? <tspan fontSize={Math.round(fontSize * 0.62)} dy="-5">{supStr}</tspan> : null}
      </text>
    </svg>
  );
}

// ============================================================================
// E. 3D VISUAL PIE-CHART FRACTIONS (1/2, 1/3, 2/3, 1/4, 3/4, 1/10...)
// ============================================================================
function renderFractionPie(spec, uid) {
  const num = Math.max(1, Number(spec.num || 1));
  const den = Math.max(2, Number(spec.den || 2));
  const color = spec.color || '#38BDF8';
  const cx = 50;
  const cy = 42;
  const r = 32;
  const angle = Math.min(359.5, (num / den) * 360);
  const rad = ((angle - 90) * Math.PI) / 180;
  const x2 = cx + r * Math.cos(rad);
  const y2 = cy + r * Math.sin(rad);
  const largeArc = angle > 180 ? 1 : 0;
  const wedgePath = `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

  // Slice divider lines for pedagogical clarity
  const dividers = [];
  for (let i = 0; i < den; i++) {
    const a = ((i * (360 / den) - 90) * Math.PI) / 180;
    dividers.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-pie`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      {/* 3D Base Disc */}
      <circle cx={cx} cy={cy + 4} r={r} fill="#0F172A" />
      <circle cx={cx} cy={cy} r={r} fill="#1E293B" stroke="rgba(148,163,184,0.55)" strokeWidth="2.2" />
      {/* Active Fraction Lit Wedge */}
      <path d={wedgePath} fill={color} />
      <path d={wedgePath} fill={`url(#${uid}-pie)`} />
      {/* Slice Dividers */}
      {dividers.map((pt, i) => (
        <line key={i} x1={cx} y1={cy} x2={pt.x.toFixed(1)} y2={pt.y.toFixed(1)} stroke="rgba(255,255,255,0.68)" strokeWidth="1.6" />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r="3.4" fill="#FFFFFF" />
      {/* Crisp Readout Pill */}
      <rect x="20" y="71" width="60" height="23" rx="11.5" fill="#0F172A" stroke={color} strokeWidth="2.2" />
      <text
        x="50"
        y="83"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="14.5"
        fill="#FFFFFF"
      >
        {spec.label || `${num}/${den}`}
      </text>
    </svg>
  );
}

// ============================================================================
// F. 3D CLASSICAL MARBLE & GOLD ROMAN NUMERAL TABLET (I..M)
// ============================================================================
function renderRomanTablet(spec, uid) {
  const glyph = String(spec.glyph || 'I');
  const fs = glyph.length <= 1 ? 44 : glyph.length <= 3 ? 32 : 25;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-mb`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEFCE8" />
          <stop offset="55%" stopColor="#F5E6C4" />
          <stop offset="100%" stopColor="#D4B47C" />
        </linearGradient>
        <linearGradient id={`${uid}-au`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>
      <rect x="14" y="87" width="72" height="8" rx="4" fill="rgba(2,6,23,0.44)" />
      {/* Pedestal & Architrave */}
      <rect x="12" y="10" width="76" height="10" rx="4" fill="#B45309" stroke="#FEF08A" strokeWidth="1.6" />
      <rect x="12" y="80" width="76" height="10" rx="4" fill="#92400E" stroke="#FDE68A" strokeWidth="1.6" />
      {/* Sculpted Marble Tablet */}
      <rect x="17" y="19" width="66" height="62" rx="6" fill={`url(#${uid}-mb)`} stroke="#F59E0B" strokeWidth="2.2" />
      <rect x="22" y="24" width="56" height="52" rx="3" fill="none" stroke="rgba(180,83,9,0.35)" strokeWidth="1.4" />
      <text
        x="50"
        y={spec.sub ? '47' : '52'}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="900"
        fontSize={fs}
        fill={`url(#${uid}-au)`}
      >
        {glyph}
      </text>
      {spec.sub && (
        <text
          x="50"
          y="69"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="800"
          fontSize="11"
          fill="#92400E"
        >
          {spec.sub}
        </text>
      )}
    </svg>
  );
}

// ============================================================================
// G. BESPOKE 3D VECTOR OBJECTS (AIR CONDITIONER, BOOKSHELF)
// ============================================================================
function renderBespokeObject(spec, uid) {
  if (spec.kind === 'air_conditioner') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ac`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        {/* Cool Air Breeze Waves */}
        <path d="M 26 62 Q 22 74 28 84" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        <path d="M 50 64 Q 46 77 52 89" fill="none" stroke="#67E8F9" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 74 62 Q 70 74 76 84" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        {/* Split Unit Body */}
        <rect x="8" y="18" width="84" height="39" rx="11" fill="#475569" />
        <rect x="8" y="14" width="84" height="38" rx="11" fill={`url(#${uid}-ac)`} stroke="#F8FAFC" strokeWidth="2" />
        {/* Vent & LED Display */}
        <rect x="16" y="40" width="68" height="8" rx="3.5" fill="#1E293B" />
        <line x1="20" y1="44" x2="80" y2="44" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        <rect x="64" y="22" width="18" height="9" rx="3.5" fill="#0F172A" />
        <text x="73" y="27" textAnchor="middle" dominantBaseline="central" fontFamily="monospace" fontWeight="900" fontSize="7" fill="#38BDF8">22°</text>
        <circle cx="20" cy="26" r="2.6" fill="#10B981" />
      </svg>
    );
  }

  // bookshelf
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-wd`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>
      <rect x="13" y="88" width="74" height="7" rx="3.5" fill="rgba(2,6,23,0.42)" />
      {/* Oak Cabinet Frame */}
      <rect x="14" y="10" width="72" height="80" rx="8" fill={`url(#${uid}-wd)`} stroke="#FDE68A" strokeWidth="2" />
      <rect x="20" y="16" width="60" height="31" rx="3" fill="#451A03" />
      <rect x="20" y="53" width="60" height="31" rx="3" fill="#451A03" />
      {/* Top Shelf Books */}
      <rect x="23" y="21" width="10" height="26" rx="2" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" />
      <rect x="34" y="19" width="11" height="28" rx="2" fill="#3B82F6" stroke="#93C5FD" strokeWidth="1" />
      <rect x="46" y="23" width="9" height="24" rx="2" fill="#10B981" stroke="#6EE7B7" strokeWidth="1" />
      <rect x="56" y="20" width="11" height="27" rx="2" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1" />
      <rect x="68" y="24" width="9" height="23" rx="2" fill="#A855F7" stroke="#DDD6FE" strokeWidth="1" />
      {/* Bottom Shelf Books */}
      <rect x="23" y="57" width="12" height="27" rx="2" fill="#EC4899" stroke="#F9A8D4" strokeWidth="1" />
      <rect x="36" y="60" width="10" height="24" rx="2" fill="#06B6D4" stroke="#67E8F9" strokeWidth="1" />
      <rect x="47" y="56" width="11" height="28" rx="2" fill="#F97316" stroke="#FDBA74" strokeWidth="1" />
      <rect x="60" y="62" width="17" height="22" rx="2" fill="#6366F1" stroke="#A5B4FC" strokeWidth="1" transform="rotate(-8 68 73)" />
    </svg>
  );
}

const VocabVector3DStudio = memo(function VocabVector3DStudio({ spec }) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  if (!spec) return null;
  if (spec.type === 'color') return renderColorCrystal(spec, uid);
  if (spec.type === 'shape') return renderGeometricShape(spec, uid);
  if (spec.type === 'number' || spec.type === 'math') return renderNumberOrMathTile(spec, uid);
  if (spec.type === 'ordinal') return renderOrdinalMedal(spec, uid);
  if (spec.type === 'fraction') return renderFractionPie(spec, uid);
  if (spec.type === 'roman') return renderRomanTablet(spec, uid);
  if (spec.type === 'object') return renderBespokeObject(spec, uid);
  return null;
});

export default VocabVector3DStudio;
