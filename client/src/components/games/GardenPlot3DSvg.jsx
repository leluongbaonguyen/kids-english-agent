import React from 'react';

/**
 * GardenPlot3DSvg — Studio-Grade 3D Isometric Raised Cedar Planter Bed & 8 Lush Botanical Silhouettes × 5 Stages (v89).
 * Crisp dark ink outlines, multi-stop radial/linear shading, wood plank grain, turf skirt under every bed,
 * moisture/weed/fertilizer soil cues, and lush oversized stage-4 blooms filling the planter richly!
 */
const INK = '#162417';

function renderBotanicalSprite(species, growth) {
  const c1 = species?.colorPrimary || '#fde047';
  const c2 = species?.colorAccent || '#f97316';
  const shape = species?.shape || 'flower';

  // Stage 0: fertile tilled furrows with cute tiny wooden seed marker sign
  if (growth <= 0) {
    return (
      <g>
        <path d="M36 74 Q60 69 84 74" stroke="#2d1a0d" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.55" />
        <path d="M30 80 Q60 75 90 80" stroke="#2d1a0d" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d="M40 86 Q60 82 80 86" stroke="#2d1a0d" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.45" />
        {/* Wooden seed marker */}
        <rect x="78" y="54" width="3.5" height="22" rx="1" fill="#78350f" stroke={INK} strokeWidth="0.9" />
        <rect x="70" y="45" width="20" height="12" rx="2.5" fill="#fef3c7" stroke="#78350f" strokeWidth="1.2" />
        <circle cx="80" cy="51" r="2.6" fill={c1} stroke={INK} strokeWidth="0.8" />
      </g>
    );
  }

  // Stage 1: lush plump twin sprouts with glossy morning dewdrop
  if (growth === 1) {
    return (
      <g>
        <ellipse cx="60" cy="79" rx="14" ry="5" fill="#1a0f08" opacity="0.4" />
        <path d="M60 79 Q58 63 60 52" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M60 79 Q58 63 60 52" stroke="#16a34a" strokeWidth="3.6" fill="none" strokeLinecap="round" />
        <path d="M59 60 Q40 58 37 44 Q51 42 59 55 Z" fill="#4ade80" stroke={INK} strokeWidth="1.4" />
        <path d="M61 58 Q80 56 83 42 Q69 40 61 53 Z" fill="#22c55e" stroke={INK} strokeWidth="1.4" />
        <circle cx="48" cy="49" r="2" fill="#bae6fd" stroke="#0284c7" strokeWidth="0.6" />
      </g>
    );
  }

  // Stage 2: vigorous leafy rosette with plump swelling bud
  if (growth === 2) {
    return (
      <g>
        <ellipse cx="60" cy="79" rx="19" ry="6" fill="#1a0f08" opacity="0.42" />
        <path d="M60 79 Q57 58 60 39" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M60 79 Q57 58 60 39" stroke="#15803d" strokeWidth="4.4" fill="none" strokeLinecap="round" />
        <path d="M58 66 Q34 66 28 50 Q46 47 58 60 Z" fill="#22c55e" stroke={INK} strokeWidth="1.5" />
        <path d="M62 63 Q86 63 92 47 Q74 44 62 57 Z" fill="#4ade80" stroke={INK} strokeWidth="1.5" />
        <path d="M58 53 Q42 46 44 35 Q54 39 58 49 Z" fill="#16a34a" stroke={INK} strokeWidth="1.2" />
        <path d="M62 50 Q78 44 76 33 Q66 37 62 47 Z" fill="#4ade80" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="60" cy="34" rx="10" ry="13" fill={c1} stroke={INK} strokeWidth="1.6" />
        <ellipse cx="57" cy="29" rx="3.5" ry="5.5" fill="#ffffff" opacity="0.42" />
        <path d="M50 38 Q60 46 70 38 L66 44 Q60 48 54 44 Z" fill="#16a34a" stroke={INK} strokeWidth="1.1" />
      </g>
    );
  }

  const s = growth === 3 ? 0.94 : 1.12;
  const ty = growth === 3 ? 6 : -3;

  return (
    <g transform={`translate(${60 * (1 - s)} ${78 * (1 - s) + ty}) scale(${s})`}>
      {/* Ripe Golden Aura Halo at Stage 4 */}
      {growth >= 4 && (
        <g>
          <circle cx="60" cy="34" r="32" fill={c1} opacity="0.22" />
          <circle cx="60" cy="34" r="24" fill="none" stroke="#fde047" strokeWidth="1.8" strokeDasharray="5 4" />
        </g>
      )}

      <ellipse cx="60" cy="79" rx="23" ry="7" fill="#0f0a06" opacity="0.42" />

      {shape === 'flower' && (
        <g>
          <path d="M60 79 Q55 56 60 32" stroke={INK} strokeWidth="8.2" fill="none" strokeLinecap="round" />
          <path d="M60 79 Q55 56 60 32" stroke="#16a34a" strokeWidth="5.2" fill="none" strokeLinecap="round" />
          <path d="M58 64 Q31 64 26 47 Q45 45 58 58 Z" fill="#22c55e" stroke={INK} strokeWidth="1.6" />
          <path d="M62 60 Q89 60 94 43 Q75 41 62 54 Z" fill="#4ade80" stroke={INK} strokeWidth="1.6" />
          {/* Back petal ring */}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((ang) => (
            <ellipse
              key={`b${ang}`}
              cx="60"
              cy="15"
              rx="7.5"
              ry="14.5"
              fill={c2}
              stroke={INK}
              strokeWidth="1.2"
              transform={`rotate(${ang} 60 33)`}
            />
          ))}
          {/* Front petal ring */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
            <ellipse
              key={`f${ang}`}
              cx="60"
              cy="17"
              rx="7"
              ry="13.5"
              fill={c1}
              stroke={INK}
              strokeWidth="1.2"
              transform={`rotate(${ang} 60 33)`}
            />
          ))}
          {/* Lush shaded center */}
          <circle cx="60" cy="33" r="11" fill="#78350f" stroke={INK} strokeWidth="1.7" />
          <circle cx="60" cy="33" r="8" fill="#92400e" />
          <circle cx="56" cy="29" r="3" fill="#fde047" opacity="0.72" />
          <circle cx="64" cy="36" r="1.4" fill="#451a03" />
          <circle cx="57" cy="37" r="1.2" fill="#451a03" />
        </g>
      )}

      {shape === 'tree' && (
        <g>
          <path d="M52 79 Q55 60 52 44 L68 44 Q65 60 68 79 Z" fill="#78350f" stroke={INK} strokeWidth="1.8" />
          <path d="M56 79 L57 48" stroke="#92400e" strokeWidth="2.4" opacity="0.6" />
          <circle cx="38" cy="40" r="18" fill="#15803d" stroke={INK} strokeWidth="1.6" />
          <circle cx="82" cy="40" r="18" fill="#16a34a" stroke={INK} strokeWidth="1.6" />
          <circle cx="60" cy="24" r="22" fill="#22c55e" stroke={INK} strokeWidth="1.7" />
          <circle cx="52" cy="18" r="10" fill="#4ade80" opacity="0.75" />
          {/* Glossy fruits */}
          {[[40, 42, c1], [67, 25, c2], [79, 44, c1], [52, 31, c2], [62, 43, c1]].map(([fx, fy, fc], i) => (
            <g key={i}>
              <circle cx={fx} cy={fy} r="5.5" fill={fc} stroke={INK} strokeWidth="1.2" />
              <circle cx={fx - 1.7} cy={fy - 1.8} r="1.6" fill="#fff" opacity="0.85" />
            </g>
          ))}
        </g>
      )}

      {shape === 'cactus' && (
        <g>
          <path d="M47 79 L47 28 A13 13 0 0 1 73 28 L73 79 Z" fill="#16a34a" stroke={INK} strokeWidth="1.8" />
          <path d="M47 54 L34 54 A7 7 0 0 1 27 47 L27 36 A6.5 6.5 0 0 1 40 36 L40 46 L47 46" fill="#22c55e" stroke={INK} strokeWidth="1.6" />
          <path d="M73 48 L86 48 A7 7 0 0 0 93 41 L93 31 A6.5 6.5 0 0 0 80 31 L80 40 L73 40" fill="#22c55e" stroke={INK} strokeWidth="1.6" />
          <line x1="55" y1="22" x2="55" y2="77" stroke="#4ade80" strokeWidth="2" opacity="0.6" />
          <line x1="65" y1="22" x2="65" y2="77" stroke="#14532d" strokeWidth="1.8" opacity="0.55" />
          <circle cx="60" cy="14" r="9" fill={c1} stroke={INK} strokeWidth="1.4" />
          <circle cx="60" cy="14" r="3.8" fill={c2} />
        </g>
      )}

      {shape === 'berry' && (
        <g>
          <path d="M32 72 Q35 43 60 40 Q85 43 88 72 Q60 85 32 72 Z" fill="#15803d" stroke={INK} strokeWidth="1.8" />
          <circle cx="44" cy="54" r="14" fill="#16a34a" />
          <circle cx="75" cy="52" r="15" fill="#22c55e" />
          <circle cx="60" cy="40" r="14" fill="#4ade80" />
          {[[44, 62, c1], [62, 56, c2], [77, 60, c1], [54, 43, c2], [68, 41, c1], [52, 68, c1]].map(([bx, by, bc], i) => (
            <g key={i}>
              <circle cx={bx} cy={by} r="6.2" fill={bc} stroke={INK} strokeWidth="1.2" />
              <circle cx={bx - 1.8} cy={by - 1.9} r="1.8" fill="#fff" opacity="0.88" />
            </g>
          ))}
        </g>
      )}

      {shape === 'mushroom' && (
        <g>
          <path d="M47 79 Q50 60 48 44 L72 44 Q70 60 73 79 Z" fill="#fef3c7" stroke={INK} strokeWidth="1.8" />
          <path d="M26 48 Q27 12 60 12 Q93 12 94 48 Q60 58 26 48 Z" fill={c1} stroke={INK} strokeWidth="1.9" />
          <circle cx="44" cy="31" r="6" fill={c2} stroke={INK} strokeWidth="1" />
          <circle cx="66" cy="24" r="7" fill="#fff" opacity="0.95" />
          <circle cx="78" cy="38" r="5" fill={c2} stroke={INK} strokeWidth="1" />
          <circle cx="52" cy="41" r="3.8" fill="#fff" opacity="0.88" />
        </g>
      )}

      {shape === 'lotus' && (
        <g>
          <ellipse cx="60" cy="75" rx="34" ry="10.5" fill="#0d9488" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="60" cy="74" rx="27" ry="7.5" fill="#2dd4bf" opacity="0.55" />
          {[-56, -34, -14, 14, 34, 56].map((ang) => (
            <path
              key={`lp${ang}`}
              d="M60 70 Q43 47 60 23 Q77 47 60 70 Z"
              fill={Math.abs(ang) > 30 ? c2 : c1}
              stroke={INK}
              strokeWidth="1.4"
              transform={`rotate(${ang} 60 70)`}
            />
          ))}
          <path d="M60 70 Q47 43 60 18 Q73 43 60 70 Z" fill={c1} stroke={INK} strokeWidth="1.6" />
          <circle cx="60" cy="56" r="7" fill="#fde047" stroke={INK} strokeWidth="1.2" />
        </g>
      )}

      {shape === 'crystal' && (
        <g>
          <polygon points="36,78 28,42 44,28 53,78" fill={c2} stroke={INK} strokeWidth="1.5" />
          <polygon points="67,78 76,36 92,46 82,78" fill={c2} stroke={INK} strokeWidth="1.5" />
          <polygon points="44,79 50,22 60,8 70,22 76,79" fill={c1} stroke={INK} strokeWidth="1.8" />
          <polygon points="60,8 70,22 60,79" fill="#ffffff" opacity="0.34" />
        </g>
      )}

      {shape === 'bonsai' && (
        <g>
          <path d="M56 79 Q42 62 55 46 Q68 33 54 20" stroke={INK} strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d="M56 79 Q42 62 55 46 Q68 33 54 20" stroke="#78350f" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M54 52 L34 42" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M60 39 L82 34" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="34" cy="39" rx="18" ry="10.5" fill={c2} stroke={INK} strokeWidth="1.6" />
          <ellipse cx="82" cy="32" rx="17" ry="10" fill={c1} stroke={INK} strokeWidth="1.6" />
          <ellipse cx="56" cy="18" rx="22" ry="12" fill={c1} stroke={INK} strokeWidth="1.7" />
        </g>
      )}

      {shape === 'rose' && (
        <g>
          <path d="M60 79 Q58 58 60 35" stroke={INK} strokeWidth="7.5" fill="none" strokeLinecap="round" />
          <path d="M60 79 Q58 58 60 35" stroke="#15803d" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M58 62 Q36 58 32 45 Q47 45 58 56 Z" fill="#22c55e" stroke={INK} strokeWidth="1.5" />
          <path d="M62 58 Q84 54 88 41 Q73 41 62 52 Z" fill="#4ade80" stroke={INK} strokeWidth="1.5" />
          {/* Layered velvet rose spiral petals */}
          <circle cx="60" cy="30" r="19" fill={c2} stroke={INK} strokeWidth="1.6" />
          <circle cx="51" cy="24" r="11" fill={c1} stroke={INK} strokeWidth="1.3" />
          <circle cx="69" cy="24" r="11" fill={c1} stroke={INK} strokeWidth="1.3" />
          <circle cx="60" cy="36" r="12" fill={c1} stroke={INK} strokeWidth="1.3" />
          <circle cx="60" cy="29" r="9.5" fill={c2} stroke={INK} strokeWidth="1.2" />
          <path d="M55 28 Q60 22 65 28 Q61 34 57 30" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {shape === 'tulip' && (
        <g>
          <path d="M60 79 L60 36" stroke={INK} strokeWidth="7.5" fill="none" strokeLinecap="round" />
          <path d="M60 79 L60 36" stroke="#16a34a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M58 78 Q36 58 34 38 Q48 52 58 68 Z" fill="#22c55e" stroke={INK} strokeWidth="1.5" />
          <path d="M62 78 Q84 58 86 38 Q72 52 62 68 Z" fill="#4ade80" stroke={INK} strokeWidth="1.5" />
          {/* Cupped tulip petals */}
          <path d="M60 46 Q41 44 42 18 Q52 24 60 12 Q68 24 78 18 Q79 44 60 46 Z" fill={c1} stroke={INK} strokeWidth="1.7" />
          <path d="M60 46 Q49 38 51 20 Q60 27 69 20 Q71 38 60 46 Z" fill={c2} stroke={INK} strokeWidth="1.2" opacity="0.85" />
          <ellipse cx="52" cy="26" rx="3" ry="7" fill="#fff" opacity="0.4" />
        </g>
      )}

      {shape === 'cloud_tree' && (
        <g>
          <path d="M54 79 Q58 58 54 44 L66 44 Q62 58 66 79 Z" fill="#e2e8f0" stroke={INK} strokeWidth="1.7" />
          <circle cx="39" cy="39" r="15" fill={c2} stroke={INK} strokeWidth="1.5" />
          <circle cx="81" cy="39" r="15" fill={c2} stroke={INK} strokeWidth="1.5" />
          <circle cx="52" cy="26" r="16" fill={c1} stroke={INK} strokeWidth="1.5" />
          <circle cx="69" cy="25" r="15" fill={c1} stroke={INK} strokeWidth="1.5" />
          <ellipse cx="60" cy="34" rx="22" ry="12" fill="#ffffff" opacity="0.48" />
          <circle cx="60" cy="18" r="5" fill="#fde047" stroke={INK} strokeWidth="1.1" />
        </g>
      )}

      {shape === 'star_flower' && (
        <g>
          <path d="M60 79 Q58 58 60 36" stroke={INK} strokeWidth="7.2" fill="none" strokeLinecap="round" />
          <path d="M60 79 Q58 58 60 36" stroke="#312e81" strokeWidth="4.2" fill="none" strokeLinecap="round" />
          <ellipse cx="60" cy="30" rx="28" ry="8" transform="rotate(-18 60 30)" fill="none" stroke="#fde047" strokeWidth="2.2" />
          <polygon points="60,8 66,23 82,23 69,32 74,47 60,38 46,47 51,32 38,23 54,23" fill={c1} stroke={INK} strokeWidth="1.6" />
          <circle cx="60" cy="28" r="8" fill={c2} stroke="#fff" strokeWidth="1.3" />
          <circle cx="58" cy="26" r="2.6" fill="#fef9c3" />
        </g>
      )}

      {/* Stage 4 golden sparkle glints */}
      {growth >= 4 && (
        <g fill="#fef08a" stroke="#b45309" strokeWidth="0.6">
          <path d="M26 24 L29 15 L32 24 L41 27 L32 30 L29 39 L26 30 L17 27 Z" />
          <path d="M89 15 L91 9 L93 15 L99 17 L93 19 L91 25 L89 19 L83 17 Z" />
        </g>
      )}
    </g>
  );
}

function GardenPlot3DSvg({
  species,
  growth = 0,
  moisture = 65,
  hasWeed = false,
  fertilized = false,
  size = 136
}) {
  const isDry = moisture < 35;
  const isWet = moisture >= 60;
  const soilTop = isDry ? '#9c6b3f' : isWet ? '#362013' : '#5e3c23';
  const soilRim = isDry ? '#6b4728' : isWet ? '#1f1109' : '#422917';
  const bedId = `bed_${species?.id || 'e'}_${isWet ? 'w' : isDry ? 'd' : 'm'}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.12)}
      viewBox="0 -24 120 138"
      className="select-none pointer-events-none shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${bedId}_wood_l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97736" />
          <stop offset="100%" stopColor="#7c3a14" />
        </linearGradient>
        <linearGradient id={`${bedId}_wood_r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a85525" />
          <stop offset="100%" stopColor="#54230a" />
        </linearGradient>
        <radialGradient id={`${bedId}_turf`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#166534" stopOpacity="0.2" />
        </radialGradient>
      </defs>

      {/* Lush grassy courtyard base pad underneath the raised planter bed */}
      <ellipse cx="60" cy="96" rx="58" ry="15" fill={`url(#${bedId}_turf)`} />
      <ellipse cx="60" cy="98" rx="50" ry="11" fill="#052e16" opacity="0.55" />

      {/* 3D Raised Cedar Planter Bed Sides with plank bevels */}
      <polygon points="8,74 60,96 60,108 8,86" fill={`url(#${bedId}_wood_l)`} stroke={INK} strokeWidth="1.4" />
      <polygon points="112,74 60,96 60,108 112,86" fill={`url(#${bedId}_wood_r)`} stroke={INK} strokeWidth="1.4" />
      {/* Horizontal wood grain groove */}
      <line x1="8" y1="80" x2="60" y2="102" stroke="#451a03" strokeWidth="1" opacity="0.65" />
      <line x1="112" y1="80" x2="60" y2="102" stroke="#291206" strokeWidth="1" opacity="0.65" />

      {/* Brass corner rivets */}
      <circle cx="14" cy="79" r="1.4" fill="#fde68a" />
      <circle cx="106" cy="79" r="1.4" fill="#fde68a" />
      <circle cx="60" cy="101" r="1.6" fill="#fde68a" />

      {/* Planter outer lip + inner rich soil mound */}
      <polygon points="60,50 114,72 60,94 6,72" fill="#e59a5e" stroke={INK} strokeWidth="1.5" />
      <polygon points="60,55 104,72 60,89 16,72" fill={soilTop} stroke={soilRim} strokeWidth="1.2" />
      <ellipse cx="60" cy="72" rx="30" ry="11" fill={soilRim} opacity="0.38" />

      {/* Dry soil cracks */}
      {isDry && (
        <g stroke="#3e2715" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.82">
          <path d="M33 72 L45 69 L50 75" />
          <path d="M74 67 L84 71 L89 68" />
          <path d="M51 82 L61 79 L68 83" />
        </g>
      )}

      {/* Wet glistening droplets */}
      {isWet && growth > 0 && (
        <g fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.4" opacity="0.9">
          <circle cx="34" cy="71" r="2.1" />
          <circle cx="82" cy="74" r="2.3" />
          <circle cx="51" cy="82" r="1.8" />
        </g>
      )}

      {/* Fertilizer organic golden sparkles in soil */}
      {fertilized && (
        <g fill="#fde047">
          <circle cx="29" cy="69" r="2" />
          <circle cx="42" cy="80" r="1.8" />
          <circle cx="78" cy="66" r="2.1" />
          <circle cx="91" cy="74" r="1.8" />
        </g>
      )}

      {/* Main Botanical Plant Sprite */}
      {renderBotanicalSprite(species, growth)}

      {/* Invasive lush weed clusters when `hasWeed` */}
      {hasWeed && (
        <g stroke={INK} strokeWidth="1.1" fill="#84cc16">
          <path d="M23 73 Q17 59 13 58 Q20 62 26 70 Z" />
          <path d="M26 73 Q25 54 29 50 Q31 59 30 71 Z" />
          <path d="M90 73 Q92 57 98 54 Q97 64 93 71 Z" />
          <path d="M94 74 Q102 62 106 63 Q100 68 97 74 Z" />
        </g>
      )}
    </svg>
  );
}

export default React.memo(GardenPlot3DSvg);
