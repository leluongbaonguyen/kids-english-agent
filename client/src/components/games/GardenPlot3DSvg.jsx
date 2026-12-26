import React from 'react';

/**
 * GardenPlot3DSvg — High-craft 3D Isometric Raised Planter Bed & 8 Botanical Silhouettes × 5 Stages (v86).
 * Pure SVG (zero external images, zero backdrop-filter, zero infinite CSS loops) for instant 60FPS rendering
 * on low-end mobile devices while delivering rich real-garden depth:
 * - Cedar/terracotta 3D raised wooden bed with beveled rim & ambient ground shadow
 * - Soil moisture state: >=60% dark damp loam | 35-59% medium earth | <35% dry cracked soil
 * - Weeds tufts (`hasWeed`), fertilizer golden flecks (`fertilized`), ripe aura (`growth >= 4`)
 * - All 8 shapes: flower, tree, cactus, berry, mushroom, lotus, bonsai, crystal
 */
function renderBotanicalSprite(species, growth) {
  const c1 = species?.colorPrimary || '#fde047';
  const c2 = species?.colorAccent || '#f97316';
  const shape = species?.shape || 'flower';

  if (growth <= 0) {
    return (
      <g opacity="0.65">
        <ellipse cx="60" cy="70" rx="14" ry="4" fill="#1c1108" opacity="0.38" />
        <path d="M52 70 Q60 66 68 70" stroke="#785233" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  // Stage 1: tiny sprouting seed leaves
  if (growth === 1) {
    return (
      <g>
        <path d="M60 72 Q60 64 59 58" stroke="#16a34a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <ellipse cx="53" cy="57" rx="7" ry="4" transform="rotate(-24 53 57)" fill="#4ade80" stroke="#14532d" strokeWidth="0.9" />
        <ellipse cx="66" cy="56" rx="7" ry="4" transform="rotate(24 66 56)" fill="#22c55e" stroke="#14532d" strokeWidth="0.9" />
      </g>
    );
  }

  // Stage 2: sturdy young plant / bud
  if (growth === 2) {
    return (
      <g>
        <path d="M60 73 Q58 58 60 44" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M59 60 Q45 58 43 49 Q52 47 59 55" fill="#22c55e" stroke="#14532d" strokeWidth="0.9" />
        <path d="M60 56 Q74 54 77 45 Q68 43 60 51" fill="#4ade80" stroke="#14532d" strokeWidth="0.9" />
        <ellipse cx="60" cy="40" rx="6.5" ry="9" fill={c1} stroke={c2} strokeWidth="1.3" />
        <path d="M54 44 Q60 49 66 44" fill="#16a34a" />
      </g>
    );
  }

  const s = growth === 3 ? 0.86 : 1.04;
  const ty = growth === 3 ? 8 : 0;

  return (
    <g transform={`translate(${60 * (1 - s)} ${72 * (1 - s) + ty}) scale(${s})`}>
      {/* Ripe golden aura halo at stage 4 */}
      {growth >= 4 && (
        <g opacity="0.9">
          <circle cx="60" cy="36" r="24" fill={c1} opacity="0.2" />
          <circle cx="60" cy="36" r="18" fill="none" stroke="#fde047" strokeWidth="1.4" strokeDasharray="4 4" />
        </g>
      )}

      {shape === 'flower' && (
        <g>
          <path d="M60 73 Q56 54 60 36" stroke="#15803d" strokeWidth="4.6" fill="none" strokeLinecap="round" />
          <path d="M58 60 Q41 59 38 48 Q49 45 58 55" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
          <path d="M61 55 Q79 53 82 42 Q71 40 61 50" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
            <ellipse
              key={ang}
              cx="60"
              cy="20"
              rx="6.2"
              ry="11"
              fill={ang % 90 === 0 ? c1 : c2}
              stroke="#ffffff"
              strokeWidth="0.6"
              strokeOpacity="0.45"
              transform={`rotate(${ang} 60 33)`}
            />
          ))}
          <circle cx="60" cy="33" r="8.2" fill="#78350f" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="57.5" cy="30.5" r="2.2" fill="#fde047" opacity="0.7" />
        </g>
      )}

      {shape === 'tree' && (
        <g>
          <path d="M56 73 Q58 58 55 44 L65 44 Q62 58 64 73 Z" fill="#78350f" stroke="#451a03" strokeWidth="1" />
          <circle cx="46" cy="38" r="14" fill="#15803d" />
          <circle cx="74" cy="38" r="14" fill="#16a34a" />
          <circle cx="60" cy="24" r="17" fill="#22c55e" />
          <circle cx="55" cy="20" r="8" fill="#4ade80" opacity="0.6" />
          <circle cx="47" cy="37" r="4" fill={c1} stroke="#fff" strokeWidth="0.6" />
          <circle cx="67" cy="25" r="4.5" fill={c2} stroke="#fff" strokeWidth="0.6" />
          <circle cx="71" cy="40" r="3.6" fill={c1} stroke="#fff" strokeWidth="0.6" />
          <circle cx="54" cy="28" r="3.4" fill={c2} stroke="#fff" strokeWidth="0.6" />
        </g>
      )}

      {shape === 'cactus' && (
        <g>
          <path d="M51 73 L51 32 A9 9 0 0 1 69 32 L69 73 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
          <path d="M51 54 L41 54 A5 5 0 0 1 36 49 L36 39 A4.5 4.5 0 0 1 45 39 L45 47 L51 47" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
          <path d="M69 49 L79 49 A5 5 0 0 0 84 44 L84 35 A4.5 4.5 0 0 0 75 35 L75 42 L69 42" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
          <line x1="57" y1="27" x2="57" y2="71" stroke="#4ade80" strokeWidth="1.4" opacity="0.5" />
          <line x1="63" y1="27" x2="63" y2="71" stroke="#14532d" strokeWidth="1.2" opacity="0.45" />
          <circle cx="60" cy="20" r="6" fill={c1} stroke={c2} strokeWidth="1.3" />
          <circle cx="60" cy="20" r="2.2" fill="#fff" />
        </g>
      )}

      {shape === 'berry' && (
        <g>
          <path d="M42 66 Q44 46 60 44 Q76 46 78 66 Q60 75 42 66 Z" fill="#15803d" stroke="#14532d" strokeWidth="1.1" />
          <circle cx="50" cy="52" r="10" fill="#16a34a" />
          <circle cx="69" cy="50" r="11" fill="#22c55e" />
          <circle cx="60" cy="41" r="10" fill="#4ade80" />
          <circle cx="49" cy="58" r="4.6" fill={c1} stroke="#fff" strokeWidth="0.6" />
          <circle cx="61" cy="53" r="5" fill={c2} stroke="#fff" strokeWidth="0.6" />
          <circle cx="71" cy="57" r="4.4" fill={c1} stroke="#fff" strokeWidth="0.6" />
          <circle cx="56" cy="43" r="3.8" fill={c2} stroke="#fff" strokeWidth="0.6" />
          <circle cx="66" cy="40" r="3.6" fill={c1} stroke="#fff" strokeWidth="0.6" />
        </g>
      )}

      {shape === 'mushroom' && (
        <g>
          <path d="M51 73 Q53 58 52 46 L68 46 Q67 58 69 73 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="1" />
          <path d="M34 48 Q35 20 60 20 Q85 20 86 48 Q60 55 34 48 Z" fill={c1} stroke="#450a0a" strokeWidth="1.1" />
          <circle cx="48" cy="35" r="4.6" fill={c2} opacity="0.92" />
          <circle cx="65" cy="29" r="5.2" fill="#fff" opacity="0.9" />
          <circle cx="74" cy="40" r="3.8" fill={c2} opacity="0.88" />
          <circle cx="54" cy="42" r="2.8" fill="#fff" opacity="0.8" />
        </g>
      )}

      {shape === 'lotus' && (
        <g>
          <ellipse cx="60" cy="69" rx="28" ry="8" fill="#0d9488" stroke="#0f766e" strokeWidth="1" />
          <ellipse cx="60" cy="68" rx="22" ry="6" fill="#2dd4bf" opacity="0.45" />
          <path d="M60 66 L50 61 L55 58 Z" fill="#134e4a" />
          {[-42, -22, 0, 22, 42].map((ang) => (
            <path
              key={ang}
              d="M60 64 Q49 48 60 32 Q71 48 60 64 Z"
              fill={ang === 0 ? c1 : c2}
              stroke="#fff"
              strokeWidth="0.7"
              strokeOpacity="0.65"
              transform={`rotate(${ang} 60 64)`}
            />
          ))}
          <circle cx="60" cy="54" r="5.2" fill="#fde047" />
        </g>
      )}

      {shape === 'crystal' && (
        <g>
          <polygon points="44,72 38,44 49,33 55,72" fill={c2} stroke="#e0f2fe" strokeWidth="0.9" opacity="0.92" />
          <polygon points="65,72 72,40 82,48 75,72" fill={c2} stroke="#e0f2fe" strokeWidth="0.9" opacity="0.92" />
          <polygon points="49,73 53,27 60,15 67,27 71,73" fill={c1} stroke="#ffffff" strokeWidth="1.2" />
          <polygon points="60,15 67,27 60,73" fill="#ffffff" opacity="0.28" />
        </g>
      )}

      {shape === 'bonsai' && (
        <g>
          <path d="M58 73 Q48 62 56 48 Q67 36 56 26" stroke="#78350f" strokeWidth="5.4" fill="none" strokeLinecap="round" />
          <path d="M55 51 L41 44" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M60 40 L75 37" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="40" cy="40" rx="14" ry="8" fill={c2} stroke="#fde047" strokeWidth="0.8" />
          <ellipse cx="76" cy="34" rx="13" ry="7.5" fill={c1} stroke="#fde047" strokeWidth="0.8" />
          <ellipse cx="58" cy="23" rx="17" ry="9.5" fill={c1} stroke="#fff" strokeWidth="0.8" />
        </g>
      )}

      {/* Stage 4 sparkle glints */}
      {growth >= 4 && (
        <g fill="#fef08a">
          <path d="M35 28 L37 22 L39 28 L45 30 L39 32 L37 38 L35 32 L29 30 Z" opacity="0.9" />
          <path d="M84 20 L85.5 16 L87 20 L91 21.5 L87 23 L85.5 27 L84 23 L80 21.5 Z" opacity="0.85" />
        </g>
      )}
    </g>
  );
}

export default function GardenPlot3DSvg({
  species,
  growth = 0,
  moisture = 65,
  hasWeed = false,
  fertilized = false,
  size = 112
}) {
  const isDry = moisture < 35;
  const isWet = moisture >= 60;
  const soilTop = isDry ? '#8c6239' : isWet ? '#3b2416' : '#5e3c23';
  const soilRim = isDry ? '#6b4728' : isWet ? '#26160d' : '#422917';
  const bedId = `bed_${species?.id || 'empty'}_${isWet ? 'w' : isDry ? 'd' : 'm'}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 0.92)}
      viewBox="0 0 120 110"
      className="select-none pointer-events-none shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${bedId}_wood_l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b4693a" />
          <stop offset="100%" stopColor="#6f391b" />
        </linearGradient>
        <linearGradient id={`${bedId}_wood_r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8d4d27" />
          <stop offset="100%" stopColor="#4f260f" />
        </linearGradient>
      </defs>

      {/* Soft ground drop shadow */}
      <ellipse cx="60" cy="96" rx="48" ry="11" fill="#020617" opacity="0.45" />

      {/* 3D Raised Cedar Planter Sides */}
      <polygon points="10,74 60,94 60,104 10,84" fill={`url(#${bedId}_wood_l)`} stroke="#3b1d0b" strokeWidth="1" />
      <polygon points="110,74 60,94 60,104 110,84" fill={`url(#${bedId}_wood_r)`} stroke="#3b1d0b" strokeWidth="1" />

      {/* Wooden rim corner posts */}
      <line x1="12" y1="74" x2="12" y2="85" stroke="#fde68a" strokeWidth="0.9" opacity="0.35" />
      <line x1="60" y1="94" x2="60" y2="104" stroke="#451a03" strokeWidth="1.2" />

      {/* Planter outer lip + inner soil mound */}
      <polygon points="60,52 112,72 60,92 8,72" fill="#d48954" stroke="#451a03" strokeWidth="1.1" />
      <polygon points="60,56 102,72 60,87 18,72" fill={soilTop} stroke={soilRim} strokeWidth="1" />
      <ellipse cx="60" cy="72" rx="28" ry="10" fill={soilRim} opacity="0.35" />

      {/* Dry soil crack marks */}
      {isDry && (
        <g stroke="#3e2715" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.75">
          <path d="M36 72 L45 70 L49 74" />
          <path d="M74 68 L81 71 L86 69" />
          <path d="M52 80 L61 78 L66 82" />
        </g>
      )}

      {/* Wet soil glistening drops */}
      {isWet && growth > 0 && (
        <g fill="#38bdf8" opacity="0.82">
          <circle cx="38" cy="71" r="1.8" />
          <circle cx="79" cy="74" r="2.1" />
          <circle cx="52" cy="79" r="1.5" />
        </g>
      )}

      {/* Fertilizer golden organic sparkles in soil */}
      {fertilized && (
        <g fill="#fde047" opacity="0.9">
          <circle cx="32" cy="69" r="1.7" />
          <circle cx="44" cy="78" r="1.5" />
          <circle cx="76" cy="67" r="1.8" />
          <circle cx="88" cy="73" r="1.6" />
        </g>
      )}

      {/* Main Botanical Plant Sprite */}
      {renderBotanicalSprite(species, growth)}

      {/* Invasive green weed clusters when `hasWeed` */}
      {hasWeed && (
        <g stroke="#14532d" strokeWidth="0.9" fill="#65a30d">
          <path d="M27 72 Q22 61 19 60 Q25 63 29 70" />
          <path d="M29 72 Q28 57 31 54 Q33 61 32 71" />
          <path d="M89 72 Q91 59 95 57 Q95 65 92 71" />
          <path d="M92 73 Q98 63 102 64 Q97 68 95 73" />
        </g>
      )}
    </svg>
  );
}
