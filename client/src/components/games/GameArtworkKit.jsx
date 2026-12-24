import React, { useId } from 'react';

/**
 * GameArtworkKit.jsx — Unified Bespoke Kawaii AAA Vector Graphics Engine (V26.0)
 *
 * Pure inline SVG artwork with unique gradient IDs (`useId()`), zero network fetches,
 * zero heavy CSS blur filters, razor-sharp on Retina/4K & silky 60 FPS on mobile.
 */

/* ============================================================================
   1. TOWER ARENA: 10 BESPOKE ILLUSTRATED GUARDIANS & BOSSES
   ============================================================================ */
export function TowerGuardianArt({ floor = 1, state = 'idle', size = 84 }) {
  const uid = useId().replace(/:/g, '');
  const f = Math.max(1, Math.min(10, Number(floor) || 1));
  const isHurt = state === 'hurt';
  const isRage = state === 'rage';

  const palettes = {
    1: { bg1: '#10b981', bg2: '#0f766e', body: '#fef08a', accent: '#fb923c', aura: '#34d399' },
    2: { bg1: '#06b6d4', bg2: '#0369a1', body: '#4ade80', accent: '#38bdf8', aura: '#22d3ee' },
    3: { bg1: '#f59e0b', bg2: '#b45309', body: '#fb923c', accent: '#fef3c7', aura: '#fbbf24' },
    4: { bg1: '#6366f1', bg2: '#1e3a8a', body: '#818cf8', accent: '#fde047', aura: '#a5b4fc' },
    5: { bg1: '#8b5cf6', bg2: '#4c1d95', body: '#c4b5fd', accent: '#facc15', aura: '#a78bfa' },
    6: { bg1: '#eab308', bg2: '#9a3412', body: '#fcd34d', accent: '#ea580c', aura: '#fde047' },
    7: { bg1: '#d946ef', bg2: '#581c87', body: '#e879f9', accent: '#38bdf8', aura: '#f0abfc' },
    8: { bg1: '#ec4899', bg2: '#881337', body: '#fdf2f8', accent: '#f472b6', aura: '#f9a8d4' },
    9: { bg1: '#f43f5e', bg2: '#7f1d1d', body: '#fb7185', accent: '#fde047', aura: '#fda4af' },
    10: { bg1: '#f59e0b', bg2: '#4c1d95', body: '#f43f5e', accent: '#22d3ee', aura: '#fde047' }
  };
  const pal = palettes[f] || palettes[1];

  const renderEyes = (y = 54, spread = 13) => {
    const lx = 50 - spread;
    const rx = 50 + spread;
    if (isHurt) {
      return (
        <g stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round">
          <path d={`M${lx - 4},${y - 3} L${lx + 4},${y + 3} M${lx + 4},${y - 3} L${lx - 4},${y + 3}`} />
          <path d={`M${rx - 4},${y - 3} L${rx + 4},${y + 3} M${rx + 4},${y - 3} L${rx - 4},${y + 3}`} />
        </g>
      );
    }
    return (
      <g>
        <circle cx={lx} cy={y} r="5.2" fill="#0f172a" />
        <circle cx={lx - 1.6} cy={y - 1.8} r="2" fill="#ffffff" />
        <circle cx={rx} cy={y} r="5.2" fill="#0f172a" />
        <circle cx={rx - 1.6} cy={y - 1.8} r="2" fill="#ffffff" />
        {(isRage || f >= 5) && (
          <g stroke="#1e1b4b" strokeWidth="2.6" strokeLinecap="round">
            <path d={`M${lx - 6},${y - 8} L${lx + 5},${y - 5}`} />
            <path d={`M${rx + 6},${y - 8} L${rx - 5},${y - 5}`} />
          </g>
        )}
      </g>
    );
  };

  const renderCreature = () => {
    if (f === 1) {
      // Cloud Chick Apprentice
      return (
        <g>
          <ellipse cx="50" cy="60" rx="26" ry="23" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <path d="M44,37 Q48,26 53,36 Q59,28 57,39" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="24" cy="60" rx="8" ry="12" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" transform="rotate(-15 24 60)" />
          <ellipse cx="76" cy="60" rx="8" ry="12" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" transform="rotate(15 76 60)" />
          {renderEyes(56, 11)}
          <polygon points="46,61 54,61 50,67" fill="#f97316" stroke="#1e1b4b" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="34" cy="62" r="3.5" fill="#fb7185" opacity="0.65" />
          <circle cx="66" cy="62" r="3.5" fill="#fb7185" opacity="0.65" />
        </g>
      );
    }
    if (f === 2) {
      // Starlight Frog
      return (
        <g>
          <circle cx="34" cy="38" r="10" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <circle cx="66" cy="38" r="10" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <ellipse cx="50" cy="60" rx="28" ry="21" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <ellipse cx="50" cy="67" rx="18" ry="11" fill="#dcfce7" />
          {renderEyes(39, 16)}
          <path d="M38,60 Q50,69 62,60" fill="none" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" />
          <text x="50" y="54" textAnchor="middle" fontSize="10" fill="#fde047">★</text>
        </g>
      );
    }
    if (f === 3) {
      // Scholar Fox
      return (
        <g>
          <polygon points="24,48 20,20 42,36" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="76,48 80,20 58,36" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="26,42 24,26 37,36" fill="#fef3c7" />
          <polygon points="74,42 76,26 63,36" fill="#fef3c7" />
          <ellipse cx="50" cy="58" rx="27" ry="23" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <path d="M26,64 Q50,82 74,64 Q62,56 50,62 Q38,56 26,64 Z" fill="#fff7ed" />
          {renderEyes(54, 12)}
          <polygon points="47,62 53,62 50,66" fill="#1e1b4b" />
          <rect x="33" y="48" width="13" height="10" rx="3" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <rect x="54" y="48" width="13" height="10" rx="3" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <line x1="46" y1="53" x2="54" y2="53" stroke="#38bdf8" strokeWidth="2" />
        </g>
      );
    }
    if (f === 4) {
      // Night Scholar Owl
      return (
        <g>
          <polygon points="26,38 22,22 38,32" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.2" />
          <polygon points="74,38 78,22 62,32" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.2" />
          <ellipse cx="50" cy="58" rx="27" ry="25" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <ellipse cx="50" cy="68" rx="16" ry="13" fill="#e0e7ff" />
          <circle cx="38" cy="50" r="10.5" fill="#fef9c3" stroke="#1e1b4b" strokeWidth="2" />
          <circle cx="62" cy="50" r="10.5" fill="#fef9c3" stroke="#1e1b4b" strokeWidth="2" />
          {renderEyes(50, 12)}
          <polygon points="46,57 54,57 50,64" fill="#fbbf24" stroke="#1e1b4b" strokeWidth="1.6" />
        </g>
      );
    }
    if (f === 5) {
      // Thunder Wolf
      return (
        <g>
          <polygon points="25,48 22,18 42,35" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2.4" />
          <polygon points="75,48 78,18 58,35" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2.4" />
          <ellipse cx="50" cy="58" rx="27" ry="23" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <polygon points="50,30 43,43 51,43 47,54 58,40 50,40" fill="#fde047" stroke="#1e1b4b" strokeWidth="1.4" />
          {renderEyes(56, 13)}
          <path d="M40,68 L44,64 L48,68 L52,64 L56,68 L60,64" fill="none" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }
    if (f === 6) {
      // Golden Lion
      return (
        <g>
          <circle cx="50" cy="54" r="32" fill="#ea580c" stroke="#1e1b4b" strokeWidth="2.4" strokeDasharray="9 4" />
          <circle cx="50" cy="55" r="24" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <polygon points="39,28 44,18 50,26 56,18 61,28" fill="#fde047" stroke="#1e1b4b" strokeWidth="1.8" />
          {renderEyes(53, 11)}
          <polygon points="46,60 54,60 50,65" fill="#9a3412" />
          <path d="M44,68 Q50,73 56,68" fill="none" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }
    if (f === 7) {
      // Cosmic Octopus
      return (
        <g>
          <path d="M24,68 Q20,84 32,80 M38,72 Q36,88 46,82 M62,72 Q64,88 54,82 M76,68 Q80,84 68,80" fill="none" stroke="#c026d3" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="50" cy="50" rx="27" ry="24" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <circle cx="33" cy="36" r="4" fill="#f5d0fe" opacity="0.65" />
          <circle cx="67" cy="38" r="3" fill="#67e8f9" opacity="0.7" />
          {renderEyes(52, 12)}
          <circle cx="50" cy="63" r="4" fill="#701a75" />
        </g>
      );
    }
    if (f === 8) {
      // Starlight Unicorn
      return (
        <g>
          <polygon points="45,32 50,10 55,32" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="28,44 24,24 38,36" fill="#f472b6" stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="72,44 76,24 62,36" fill="#f472b6" stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="50" cy="58" rx="26" ry="23" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          <path d="M28,46 Q42,32 58,38 Q72,42 74,52" fill="none" stroke="#ec4899" strokeWidth="5" strokeLinecap="round" />
          {renderEyes(56, 12)}
          <ellipse cx="50" cy="67" rx="11" ry="6" fill="#fbcfe8" />
          <circle cx="46" cy="67" r="1.4" fill="#9d174d" />
          <circle cx="54" cy="67" r="1.4" fill="#9d174d" />
        </g>
      );
    }
    if (f === 9) {
      // Flame Phoenix
      return (
        <g>
          <path d="M12,56 Q24,34 38,52 L24,72 Z" fill="#f97316" stroke="#1e1b4b" strokeWidth="2" />
          <path d="M88,56 Q76,34 62,52 L76,72 Z" fill="#f97316" stroke="#1e1b4b" strokeWidth="2" />
          <path d="M40,34 L45,15 L50,29 L55,15 L60,34 Z" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="50" cy="56" rx="24" ry="23" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.4" />
          {renderEyes(54, 11)}
          <polygon points="45,60 55,60 50,68" fill="#facc15" stroke="#1e1b4b" strokeWidth="1.8" />
        </g>
      );
    }
    // Floor 10: Cosmic Dragon Sovereign BOSS
    return (
      <g>
        <path d="M10,50 L28,36 L34,64 L14,72 Z" fill="#7c3aed" stroke="#fde047" strokeWidth="1.8" />
        <path d="M90,50 L72,36 L66,64 L86,72 Z" fill="#7c3aed" stroke="#fde047" strokeWidth="1.8" />
        <path d="M32,34 L24,14 L40,28" fill="#fbbf24" stroke="#1e1b4b" strokeWidth="2" />
        <path d="M68,34 L76,14 L60,28" fill="#fbbf24" stroke="#1e1b4b" strokeWidth="2" />
        <polygon points="36,28 42,15 50,24 58,15 64,28" fill="#fde047" stroke="#1e1b4b" strokeWidth="2" />
        <ellipse cx="50" cy="58" rx="27" ry="24" fill={pal.body} stroke="#1e1b4b" strokeWidth="2.6" />
        <ellipse cx="50" cy="68" rx="17" ry="11" fill="#fef08a" />
        {renderEyes(53, 12)}
        <path d="M40,65 Q50,74 60,65" fill="#7f1d1d" stroke="#1e1b4b" strokeWidth="2" />
        <polygon points="43,66 46,71 48,66" fill="#ffffff" />
        <polygon points="52,66 54,71 57,66" fill="#ffffff" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="select-none drop-shadow-md mx-auto"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}_aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.aura} stopOpacity={isRage ? '0.58' : '0.32'} />
          <stop offset="100%" stopColor={pal.bg2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="54" r="46" fill={`url(#${uid}_aura)`} />
      {f === 10 && (
        <circle cx="50" cy="54" r="42" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="6 4" opacity="0.7" />
      )}
      {renderCreature()}
    </svg>
  );
}

/* ============================================================================
   2. MAZE ARENA: BESPOKE 3D CRYSTAL RUNE TILES, PORTALS & WARP PADS
   ============================================================================ */
export function MazeTileArt({ kind = 'wall', size = 28 }) {
  const uid = useId().replace(/:/g, '');
  if (kind === 'wall') {
    return (
      <svg viewBox="0 0 40 40" width="100%" height="100%" className="block" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}_w`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="38" height="38" rx="6" fill={`url(#${uid}_w)`} stroke="#6366f1" strokeOpacity="0.5" strokeWidth="1.5" />
        <path d="M5,7 H35 V12 H5 Z" fill="#818cf8" opacity="0.22" />
        <path d="M12,20 L20,14 L28,20 L20,26 Z" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>
    );
  }
  if (kind === 'exit') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="#064e3b" stroke="#34d399" strokeWidth="2.4" />
        <circle cx="20" cy="20" r="10.5" fill="#10b981" opacity="0.45" stroke="#a7f3d0" strokeWidth="1.6" strokeDasharray="5 3" />
        <polygon points="20,9 23,17 31,20 23,23 20,31 17,23 9,20 17,17" fill="#fef08a" />
      </svg>
    );
  }
  if (kind === 'gate') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <rect x="6" y="16" width="28" height="19" rx="5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
        <path d="M13,16 V11 A7,7 0 0 1 27,11 V16" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="20" cy="24" r="3" fill="#451a03" />
        <rect x="18.8" y="25" width="2.4" height="5" rx="1" fill="#451a03" />
      </svg>
    );
  }
  if (kind === 'gem') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <polygon points="20,4 34,16 20,36 6,16" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="20,4 27,16 20,24 13,16" fill="#bae6fd" opacity="0.7" />
        <polygon points="20,24 34,16 20,36" fill="#0284c7" opacity="0.75" />
      </svg>
    );
  }
  if (kind === 'warp') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <circle cx="20" cy="20" r="15" fill="#3b0764" stroke="#e879f9" strokeWidth="2.2" />
        <circle cx="20" cy="20" r="9.5" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="6 3" />
        <circle cx="20" cy="20" r="4" fill="#fde047" />
      </svg>
    );
  }
  return null;
}

/* ============================================================================
   3. TREASURE ARENA: ILLUSTRATED ISLAND TERRAINS, KEYS & MYTHIC VAULT
   ============================================================================ */
export function TreasureTileArt({ kind = 'terrain', terrainId = 'sand', size = 28 }) {
  const uid = useId().replace(/:/g, '');
  if (kind === 'key') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <circle cx="14" cy="20" r="8" fill="#fbbf24" stroke="#fef9c3" strokeWidth="2" />
        <circle cx="14" cy="20" r="3" fill="#451a03" />
        <rect x="21" y="17.5" width="15" height="5" rx="2" fill="#facc15" stroke="#fef9c3" strokeWidth="1.2" />
        <rect x="28" y="22" width="3" height="5" rx="1" fill="#fbbf24" />
        <rect x="33" y="22" width="3" height="6" rx="1" fill="#fbbf24" />
      </svg>
    );
  }
  if (kind === 'mythic') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <rect x="5" y="15" width="30" height="19" rx="4" fill="#b45309" stroke="#fde047" strokeWidth="2.2" />
        <path d="M5,18 Q20,8 35,18 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.8" />
        <rect x="17" y="18" width="6" height="8" rx="2" fill="#fef08a" />
        <polygon points="14,10 17,4 20,8 23,4 26,10" fill="#fde047" />
      </svg>
    );
  }
  if (kind === 'trap') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <circle cx="20" cy="20" r="15" fill="#4c0519" stroke="#fb7185" strokeWidth="2" />
        <path d="M12,15 Q20,10 28,15 Q32,22 25,28 Q18,32 13,25 Q11,20 18,18 Q23,18 22,22" fill="none" stroke="#fda4af" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'pearl') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <path d="M6,26 Q20,10 34,26 Q20,34 6,26 Z" fill="#be185d" stroke="#fbcfe8" strokeWidth="1.8" />
        <circle cx="20" cy="21" r="6.5" fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="1.5" />
        <circle cx="18" cy="19" r="2" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === 'coin') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <circle cx="20" cy="20" r="13" fill="#facc15" stroke="#fef9c3" strokeWidth="2.2" />
        <circle cx="20" cy="20" r="8.5" fill="none" stroke="#b45309" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="20" y="24" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350f">★</text>
      </svg>
    );
  }
  if (kind === 'shovel') {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
        <line x1="11" y1="29" x2="27" y2="13" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
        <path d="M23,9 L33,19 L27,22 L20,15 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="11" cy="29" r="3" fill="#fde047" />
      </svg>
    );
  }
  // Hidden nautical terrain art
  const terrainColors = {
    sand: ['#78350f', '#fbbf24', '#fef08a'],
    palm: ['#064e3b', '#10b981', '#fde047'],
    rock: ['#334155', '#64748b', '#cbd5e1'],
    coral: ['#831843', '#f472b6', '#67e8f9'],
    temple: ['#312e81', '#818cf8', '#fde68a']
  };
  const [c1, c2, c3] = terrainColors[terrainId] || terrainColors.sand;
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className="block" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}_t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c2} stopOpacity="0.45" />
          <stop offset="100%" stopColor={c1} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="22" r="15" fill={`url(#${uid}_t)`} stroke={c3} strokeOpacity="0.45" strokeWidth="1.5" />
      {terrainId === 'palm' ? (
        <g>
          <path d="M20,31 Q21,22 20,15" stroke="#b45309" strokeWidth="3" fill="none" />
          <path d="M20,16 Q11,11 9,17 M20,16 Q29,11 31,17 M20,16 Q15,7 22,8" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </g>
      ) : terrainId === 'rock' ? (
        <polygon points="8,30 18,12 25,21 29,15 34,30" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.3" strokeLinejoin="round" />
      ) : terrainId === 'temple' ? (
        <g fill="#fde68a" opacity="0.9">
          <polygon points="10,17 20,10 30,17" />
          <rect x="12" y="18" width="3" height="10" rx="1" />
          <rect x="18.5" y="18" width="3" height="10" rx="1" />
          <rect x="25" y="18" width="3" height="10" rx="1" />
          <rect x="9" y="28" width="22" height="3" rx="1" />
        </g>
      ) : terrainId === 'coral' ? (
        <path d="M20,30 V19 M20,24 L13,17 M20,22 L27,16 M13,22 L10,18 M27,21 L30,17" stroke="#f9a8d4" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M7,27 Q16,18 24,24 Q30,27 34,24 V31 H7 Z" fill="#fbbf24" opacity="0.85" />
      )}
    </svg>
  );
}

/* ============================================================================
   4. PET SANCTUARY: 4 FULL-BLEED ILLUSTRATED HABITAT SCENES
   ============================================================================ */
export function PetHabitatSceneSvg({ habitatId = 'galaxy' }) {
  const uid = useId().replace(/:/g, '');
  if (habitatId === 'sakura') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-full object-cover opacity-50 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}_sk`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#831843" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="360" height="150" fill={`url(#${uid}_sk)`} />
        <circle cx="295" cy="36" r="24" fill="#fde68a" opacity="0.7" />
        <path d="M0,120 Q90,90 180,115 T360,110 V150 H0 Z" fill="#4a044e" opacity="0.75" />
        {/* Stylized Torii & Blossom Petals */}
        <g fill="#f43f5e" opacity="0.65">
          <rect x="44" y="64" width="66" height="6" rx="3" />
          <rect x="52" y="75" width="50" height="4" rx="2" />
          <rect x="56" y="70" width="6" height="46" />
          <rect x="92" y="70" width="6" height="46" />
        </g>
        <circle cx="150" cy="32" r="4" fill="#fbcfe8" />
        <circle cx="215" cy="48" r="3.5" fill="#f9a8d4" />
        <circle cx="248" cy="26" r="3" fill="#fbcfe8" />
        <circle cx="122" cy="56" r="3" fill="#f9a8d4" />
      </svg>
    );
  }
  if (habitatId === 'rainbow_cloud') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-full object-cover opacity-50 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}_rc`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
        </defs>
        <rect width="360" height="150" fill={`url(#${uid}_rc)`} />
        <path d="M30,135 A150,120 0 0 1 330,135" fill="none" stroke="#f472b6" strokeWidth="7" opacity="0.4" />
        <path d="M42,135 A138,108 0 0 1 318,135" fill="none" stroke="#fde047" strokeWidth="7" opacity="0.4" />
        <path d="M54,135 A126,96 0 0 1 306,135" fill="none" stroke="#38bdf8" strokeWidth="7" opacity="0.45" />
        <ellipse cx="72" cy="120" rx="52" ry="22" fill="#e0f2fe" opacity="0.28" />
        <ellipse cx="290" cy="118" rx="58" ry="24" fill="#fbcfe8" opacity="0.28" />
        <text x="176" y="34" fontSize="14" fill="#fef08a">✦</text>
      </svg>
    );
  }
  if (habitatId === 'emerald_forest' || habitatId === 'forest') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-full object-cover opacity-50 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="150" fill="#064e3b" />
        <circle cx="180" cy="30" r="28" fill="#fde047" opacity="0.22" />
        <polygon points="30,140 60,64 90,140" fill="#047857" />
        <polygon points="270,140 302,58 334,140" fill="#047857" />
        <path d="M0,122 Q180,96 360,124 V150 H0 Z" fill="#065f46" />
        <circle cx="120" cy="54" r="3" fill="#fde047" />
        <circle cx="242" cy="48" r="3" fill="#6ee7b7" />
      </svg>
    );
  }
  // Default: Cosmic Galaxy
  return (
    <svg viewBox="0 0 360 150" className="w-full h-full object-cover opacity-55 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}_gx`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#082f49" />
        </linearGradient>
      </defs>
      <rect width="360" height="150" fill={`url(#${uid}_gx)`} />
      <circle cx="292" cy="40" r="18" fill="#a855f7" opacity="0.65" />
      <ellipse cx="292" cy="40" rx="34" ry="8" fill="none" stroke="#67e8f9" strokeWidth="2.5" transform="rotate(-14 292 40)" opacity="0.7" />
      <circle cx="52" cy="34" r="2.2" fill="#fde047" />
      <circle cx="110" cy="22" r="1.8" fill="#ffffff" />
      <circle cx="176" cy="36" r="2.4" fill="#f9a8d4" />
      <circle cx="235" cy="26" r="2" fill="#67e8f9" />
      <path d="M0,126 Q180,104 360,126 V150 H0 Z" fill="#0f172a" opacity="0.75" />
    </svg>
  );
}

/* ============================================================================
   5. KNOWLEDGE GARDEN: ILLUSTRATED 6 SPECIES × 4 GROWTH STAGES + WEATHER SKY
   ============================================================================ */
export function GardenWeatherSceneSvg({ weatherId = 'sunny' }) {
  const uid = useId().replace(/:/g, '');
  if (weatherId === 'rainbow') {
    return (
      <svg viewBox="0 0 480 86" className="w-full h-full object-cover opacity-50 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M50,86 A190,115 0 0 1 430,86" fill="none" stroke="#f472b6" strokeWidth="8" opacity="0.55" />
        <path d="M60,86 A180,105 0 0 1 420,86" fill="none" stroke="#fde047" strokeWidth="8" opacity="0.55" />
        <path d="M70,86 A170,95 0 0 1 410,86" fill="none" stroke="#34d399" strokeWidth="8" opacity="0.55" />
        <path d="M80,86 A160,85 0 0 1 400,86" fill="none" stroke="#38bdf8" strokeWidth="8" opacity="0.55" />
        <text x="120" y="26" fontSize="14" fill="#fef08a">✦</text>
        <text x="360" y="24" fontSize="14" fill="#f9a8d4">★</text>
      </svg>
    );
  }
  if (weatherId === 'rain') {
    return (
      <svg viewBox="0 0 480 86" className="w-full h-full object-cover opacity-45 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="#94a3b8" opacity="0.5">
          <ellipse cx="90" cy="24" rx="44" ry="16" />
          <ellipse cx="240" cy="20" rx="54" ry="18" />
          <ellipse cx="390" cy="24" rx="46" ry="16" />
        </g>
        <g stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" opacity="0.65">
          <line x1="80" y1="42" x2="72" y2="66" />
          <line x1="140" y1="38" x2="132" y2="62" />
          <line x1="220" y1="44" x2="212" y2="68" />
          <line x1="280" y1="40" x2="272" y2="64" />
          <line x1="360" y1="42" x2="352" y2="66" />
          <line x1="420" y1="38" x2="412" y2="62" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 480 86" className="w-full h-full object-cover opacity-45 pointer-events-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}_sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="420" cy="26" r="46" fill={`url(#${uid}_sun)`} />
      <circle cx="420" cy="26" r="16" fill="#fef08a" />
      <ellipse cx="110" cy="28" rx="34" ry="11" fill="#ffffff" opacity="0.28" />
      <ellipse cx="265" cy="22" rx="40" ry="12" fill="#ffffff" opacity="0.24" />
    </svg>
  );
}

export function GardenPlantArt({ speciesId = 'mcq', growth = 0, size = 56 }) {
  const g = Math.max(0, Math.min(4, Number(growth) || 0));
  if (g === 0) {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} className="mx-auto block" aria-hidden="true">
        <ellipse cx="32" cy="48" rx="22" ry="9" fill="#5c3a21" stroke="#92400e" strokeWidth="1.8" />
        <ellipse cx="32" cy="46" rx="15" ry="5" fill="#78350f" />
        <circle cx="26" cy="46" r="1.5" fill="#d97706" opacity="0.65" />
        <circle cx="38" cy="47" r="1.5" fill="#d97706" opacity="0.65" />
      </svg>
    );
  }

  const bloomMap = {
    mcq: { petal: '#facc15', center: '#78350f', glow: '#fef08a' },
    scramble: { petal: '#34d399', center: '#065f46', glow: '#a7f3d0' },
    translate: { petal: '#f472b6', center: '#fde047', glow: '#fbcfe8' },
    write_hanzi: { petal: '#4ade80', center: '#facc15', glow: '#bbf7d0' },
    vi_to_build: { petal: '#38bdf8', center: '#e0f2fe', glow: '#7dd3fc' },
    image_guess: { petal: '#fb7185', center: '#fef08a', glow: '#fda4af' }
  };
  const pal = bloomMap[speciesId] || bloomMap.mcq;

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className="mx-auto block" aria-hidden="true">
      {/* Rich Soil Mound */}
      <ellipse cx="32" cy="54" rx="22" ry="7" fill="#5c3a21" stroke="#92400e" strokeWidth="1.6" />
      {g === 4 && <circle cx="32" cy="24" r="22" fill={pal.glow} opacity="0.22" />}

      {/* Stem */}
      <path
        d={g === 1 ? 'M32,52 V41' : g === 2 ? 'M32,52 Q30,42 32,31' : 'M32,52 Q29,39 32,24'}
        stroke={speciesId === 'write_hanzi' ? '#22c55e' : '#10b981'}
        strokeWidth={speciesId === 'write_hanzi' ? '5' : '3.8'}
        strokeLinecap="round"
        fill="none"
      />

      {/* Leaves */}
      <ellipse cx="24" cy={g === 1 ? 42 : 39} rx={g >= 2 ? 9 : 6} ry={g >= 2 ? 4.5 : 3.2} fill="#34d399" transform={`rotate(-28 24 ${g === 1 ? 42 : 39})`} />
      <ellipse cx="40" cy={g === 1 ? 42 : 37} rx={g >= 2 ? 9 : 6} ry={g >= 2 ? 4.5 : 3.2} fill="#10b981" transform={`rotate(28 40 ${g === 1 ? 42 : 37})`} />

      {/* Stage 3 Bud */}
      {g === 3 && (
        <circle cx="32" cy="22" r="8" fill={pal.petal} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.6" />
      )}

      {/* Stage 4 Full Mature Radiant Bloom */}
      {g === 4 && (
        speciesId === 'vi_to_build' ? (
          <g>
            <polygon points="32,6 45,20 32,36 19,20" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
            <polygon points="32,11 39,20 32,29 25,20" fill="#bae6fd" />
            <text x="48" y="14" fontSize="9" fill="#fde047">✦</text>
          </g>
        ) : speciesId === 'scramble' ? (
          <g fill={pal.petal} stroke="#d1fae5" strokeWidth="1.4">
            <circle cx="25" cy="18" r="8" />
            <circle cx="39" cy="18" r="8" />
            <circle cx="25" cy="29" r="8" />
            <circle cx="39" cy="29" r="8" />
            <circle cx="32" cy="23.5" r="4" fill="#fde047" />
          </g>
        ) : (
          <g>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="32"
                cy="12"
                rx="6"
                ry="9"
                fill={pal.petal}
                stroke="#ffffff"
                strokeOpacity="0.45"
                strokeWidth="1.1"
                transform={`rotate(${deg} 32 22)`}
              />
            ))}
            <circle cx="32" cy="22" r="7.5" fill={pal.center} stroke="#fef08a" strokeWidth="1.5" />
            <text x="12" y="15" fontSize="9" fill="#fde047">✦</text>
            <text x="48" y="14" fontSize="8" fill="#ffffff">★</text>
          </g>
        )
      )}
    </svg>
  );
}

/* ============================================================================
   6. SUPER BRAIN SHOW: ESPORTS TV STUDIO STAGE BACKDROP
   ============================================================================ */
export function BrainShowStageArt({ roundNum = 1, hypePct = 0 }) {
  const uid = useId().replace(/:/g, '');
  const activeBars = Math.max(2, Math.min(8, Math.round((hypePct / 100) * 8) || 2));
  return (
    <svg viewBox="0 0 420 110" className="w-full h-24 sm:h-28 rounded-2xl border border-fuchsia-400/30" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}_st`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="50%" stopColor="#4a044e" />
          <stop offset="100%" stopColor="#082f49" />
        </linearGradient>
      </defs>
      <rect width="420" height="110" fill={`url(#${uid}_st)`} />
      {/* Crossed Studio Spotlights */}
      <polygon points="40,0 130,110 85,110 15,0" fill="#22d3ee" opacity="0.14" />
      <polygon points="380,0 290,110 335,110 405,0" fill="#f472b6" opacity="0.14" />
      <polygon points="195,0 260,110 160,110 225,0" fill="#fde047" opacity="0.12" />
      {/* Glowing Stage Floor */}
      <ellipse cx="210" cy="98" rx="145" ry="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" opacity="0.85" />
      <ellipse cx="210" cy="96" rx="95" ry="12" fill="none" stroke="#f472b6" strokeWidth="1.6" strokeDasharray="6 4" />
      {/* Center Round Emblem */}
      <circle cx="210" cy="52" r="30" fill="#0f172a" fillOpacity="0.8" stroke="#fde047" strokeWidth="2.4" />
      <text x="210" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill="#67e8f9">ROUND</text>
      <text x="210" y="67" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fde047">{roundNum}/5</text>
      {/* Left & Right Crowd Hype Equalizer Bars */}
      {Array.from({ length: 8 }, (_, idx) => {
        const lit = idx < activeBars;
        const h = 14 + idx * 4.5;
        return (
          <g key={idx}>
            <rect x={24 + idx * 14} y={92 - h} width="8" height={h} rx="3" fill={lit ? '#22d3ee' : '#334155'} opacity={lit ? 0.85 : 0.35} />
            <rect x={388 - idx * 14} y={92 - h} width="8" height={h} rx="3" fill={lit ? '#f472b6' : '#334155'} opacity={lit ? 0.85 : 0.35} />
          </g>
        );
      })}
    </svg>
  );
}
