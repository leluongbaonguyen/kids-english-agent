import { memo, useId } from 'react';
import { resolveCosmicMascot50 } from '../constants/cosmicFairytaleMascots50.js';

/**
 * CosmicMascot2DArt — Bespoke Multi-Layered Animated 2D Fairytale & Cosmic-Mystical Creature Renderer
 * Renders ALL 50 unique named mascots with:
 *  - Luminous cosmic backdrop halo + twinkling starlight motes
 *  - 14 distinct species anatomies (fox, unicorn, dragon, owl, cat, bunny, whale, jellyfish,
 *    phoenix, stag, panda, bear, koi, lion, turtle, spirit)
 *  - Animated fairy / butterfly / angel / dragon / phoenix wings (`mascot-2d-wing-l/r`)
 *  - Animated cosmic tail (`mascot-2d-tail`)
 *  - Glossy starry anime eyes with dual specular catchlights + rosy kawaii blush
 *  - Mystical headpieces (crescent moon, planet ring, tiara, crown, star hat, glasses, flower,
 *    antler stars, crystal, lightning, sun, diamond gem)
 *  - Pure GPU-composited `transform`/`opacity` CSS motion (auto-pauses on `lite` / `calm` tier!)
 */
export const CosmicMascot2DArt = memo(function CosmicMascot2DArt({
  mascotId = 'astral_moon_fox',
  size = 48,
  animated = true,
  className = ''
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = resolveCosmicMascot50(mascotId);
  const [c1, c2, c3] = m.palette;
  const gBody = `m50b_${uid}`;
  const gHalo = `m50h_${uid}`;
  const gWing = `m50w_${uid}`;
  const gGem = `m50g_${uid}`;
  const bobCls = animated ? 'mascot-2d-bob' : '';
  const wingLCls = animated ? 'mascot-2d-wing-l' : '';
  const wingRCls = animated ? 'mascot-2d-wing-r' : '';
  const auraCls = animated ? 'mascot-2d-aura' : '';
  const starCls = animated ? 'mascot-2d-twinkle' : '';
  const tailCls = animated ? 'mascot-2d-tail' : '';

  const renderWings = () => {
    if (m.wings === 'none') return null;
    if (m.wings === 'butterfly') {
      return (
        <g opacity="0.92">
          <g className={wingLCls}>
            <path d="M46 58 C24 34, 8 44, 16 62 C20 71, 36 72, 46 64 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.4" />
            <path d="M46 64 C28 66, 18 79, 28 86 C36 90, 44 80, 48 70 Z" fill={c2} opacity="0.88" stroke={c3} strokeWidth="1.2" />
            <circle cx="24" cy="56" r="3" fill="#fff" opacity="0.82" />
          </g>
          <g className={wingRCls}>
            <path d="M74 58 C96 34, 112 44, 104 62 C100 71, 84 72, 74 64 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.4" />
            <path d="M74 64 C92 66, 102 79, 92 86 C84 90, 76 80, 72 70 Z" fill={c2} opacity="0.88" stroke={c3} strokeWidth="1.2" />
            <circle cx="96" cy="56" r="3" fill="#fff" opacity="0.82" />
          </g>
        </g>
      );
    }
    if (m.wings === 'dragon' || m.wings === 'phoenix') {
      return (
        <g>
          <g className={wingLCls}>
            <path d="M44 60 L14 38 L22 56 L12 64 L28 68 L22 78 L46 72 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.3" strokeLinejoin="round" />
          </g>
          <g className={wingRCls}>
            <path d="M76 60 L106 38 L98 56 L108 64 L92 68 L98 78 L74 72 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        </g>
      );
    }
    // angel / fairy gossamer wings
    return (
      <g opacity="0.9">
        <g className={wingLCls}>
          <path d="M45 60 C24 42, 10 54, 18 68 C25 78, 38 75, 46 68 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.3" />
          <path d="M40 63 C28 56, 22 62, 26 68" stroke={c3} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
        <g className={wingRCls}>
          <path d="M75 60 C96 42, 110 54, 102 68 C95 78, 82 75, 74 68 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.3" />
          <path d="M80 63 C92 56, 98 62, 94 68" stroke={c3} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
      </g>
    );
  };

  const renderTail = () => {
    if (m.species === 'fox' || m.species === 'cat' || m.species === 'dragon' || m.species === 'lion') {
      return (
        <g className={tailCls}>
          <path d="M76 88 C98 86, 108 68, 98 56 C92 50, 84 58, 86 68 C87 74, 80 80, 74 82 Z" fill={`url(#${gBody})`} stroke={c3} strokeWidth="1.3" />
          <path d="M98 56 C96 62, 92 64, 90 61" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    }
    if (m.species === 'whale' || m.species === 'koi') {
      return (
        <g className={tailCls}>
          <path d="M82 78 C98 70, 108 62, 104 78 C110 88, 98 94, 84 86 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.3" />
        </g>
      );
    }
    return null;
  };

  const renderEarsOrCrest = () => {
    switch (m.species) {
      case 'bunny':
        return (
          <g>
            <ellipse cx="44" cy="24" rx="8.5" ry="20" transform="rotate(-14 44 24)" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
            <ellipse cx="44" cy="25" rx="4.2" ry="13" transform="rotate(-14 44 25)" fill="#fbcfe8" />
            <ellipse cx="76" cy="24" rx="8.5" ry="20" transform="rotate(14 76 24)" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
            <ellipse cx="76" cy="25" rx="4.2" ry="13" transform="rotate(14 76 25)" fill="#fbcfe8" />
          </g>
        );
      case 'fox':
      case 'cat':
        return (
          <g>
            <path d="M32 46 L28 18 L52 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M35 41 L33 25 L47 35 Z" fill={c3} opacity="0.72" />
            <path d="M88 46 L92 18 L68 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M85 41 L87 25 L73 35 Z" fill={c3} opacity="0.72" />
          </g>
        );
      case 'unicorn':
        return (
          <g>
            <path d="M36 42 L31 23 L48 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.3" />
            <path d="M84 42 L89 23 L72 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.3" />
            <path d="M60 8 L53 34 L67 34 Z" fill={`url(#${gGem})`} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M56 26 L64 23 M57 19 L63 17" stroke="#fff" strokeWidth="1.2" opacity="0.85" />
          </g>
        );
      case 'stag':
        return (
          <g>
            <path d="M44 35 C38 22, 28 18, 24 12 M34 22 L38 12 M30 26 L21 24" stroke={c3} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M76 35 C82 22, 92 18, 96 12 M86 22 L82 12 M90 26 L99 24" stroke={c3} strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="24" cy="12" r="3" fill="#fff" />
            <circle cx="96" cy="12" r="3" fill="#fff" />
          </g>
        );
      case 'dragon':
        return (
          <g>
            <path d="M42 36 C36 22, 32 16, 26 15 C32 22, 34 29, 36 39 Z" fill={c3} stroke="#fff" strokeWidth="1.1" />
            <path d="M78 36 C84 22, 88 16, 94 15 C88 22, 86 29, 84 39 Z" fill={c3} stroke="#fff" strokeWidth="1.1" />
            <path d="M30 48 L20 43 L28 55 Z M90 48 L100 43 L92 55 Z" fill={c2} opacity="0.9" />
          </g>
        );
      case 'bear':
      case 'panda':
        return (
          <g>
            <circle cx="36" cy="34" r="11" fill={m.species === 'panda' ? '#1e1b4b' : `url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
            <circle cx="36" cy="34" r="5.5" fill={c3} opacity="0.65" />
            <circle cx="84" cy="34" r="11" fill={m.species === 'panda' ? '#1e1b4b' : `url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
            <circle cx="84" cy="34" r="5.5" fill={c3} opacity="0.65" />
          </g>
        );
      case 'lion':
        return (
          <g>
            <circle cx="60" cy="58" r="35" fill={c2} opacity="0.55" stroke={c3} strokeWidth="2" strokeDasharray="7 5" />
            <circle cx="37" cy="34" r="9.5" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.3" />
            <circle cx="83" cy="34" r="9.5" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.3" />
          </g>
        );
      case 'owl':
      case 'phoenix':
        return (
          <g>
            <path d="M40 36 L32 20 L49 32 Z M80 36 L88 20 L71 32 Z" fill={c2} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M60 20 L55 32 L65 32 Z" fill={c3} />
          </g>
        );
      default:
        return (
          <g>
            <circle cx="42" cy="33" r="6" fill={c3} opacity="0.7" />
            <circle cx="78" cy="33" r="6" fill={c3} opacity="0.7" />
          </g>
        );
    }
  };

  const renderHeadpiece = () => {
    switch (m.headpiece) {
      case 'crescent':
        return (
          <path d="M63 36 A6.5 6.5 0 1 1 56 44 A4.8 4.8 0 1 0 63 36 Z" fill={c3} stroke="#fff" strokeWidth="0.9" />
        );
      case 'crown':
      case 'star_crown':
      case 'tiara':
        return (
          <g transform="translate(46 18)">
            <path d="M2 16 L6 4 L14 11 L22 4 L26 16 Z" fill={c3} stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="14" cy="11" r="2.3" fill={c1} />
          </g>
        );
      case 'planet_ring':
        return (
          <g>
            <ellipse cx="60" cy="24" rx="26" ry="6.5" fill="none" stroke={c3} strokeWidth="2.2" transform="rotate(-11 60 24)" />
            <circle cx="83" cy="20" r="3.4" fill="#fff" />
          </g>
        );
      case 'halo':
        return (
          <ellipse cx="60" cy="18" rx="18" ry="4.5" fill="none" stroke={c3} strokeWidth="2.4" opacity="0.95" />
        );
      case 'glasses':
        return (
          <g stroke={c3} strokeWidth="2" fill="rgba(255,255,255,0.18)">
            <circle cx="48" cy="58" r="9" />
            <circle cx="72" cy="58" r="9" />
            <path d="M57 58 H63" />
          </g>
        );
      case 'star_hat':
        return (
          <g>
            <path d="M36 36 Q60 31, 84 36 Q60 40, 36 36 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.2" />
            <path d="M44 35 L60 8 L76 35 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="60" cy="23" r="3" fill={c3} />
          </g>
        );
      case 'flower':
        return (
          <g transform="translate(60 34)">
            <circle cx="0" cy="-4" r="3.5" fill="#fbcfe8" />
            <circle cx="4" cy="0" r="3.5" fill="#fbcfe8" />
            <circle cx="-4" cy="0" r="3.5" fill="#fbcfe8" />
            <circle cx="0" cy="4" r="3.5" fill="#fbcfe8" />
            <circle cx="0" cy="0" r="2.5" fill={c3} />
          </g>
        );
      case 'lightning':
        return (
          <path d="M62 28 L55 39 H61 L58 47 L67 36 H61 Z" fill={c3} stroke="#fff" strokeWidth="0.9" />
        );
      case 'diamond':
      case 'crystal':
      case 'horn_gem':
        return (
          <polygon points="60,30 65,37 60,44 55,37" fill={c3} stroke="#fff" strokeWidth="1.1" />
        );
      default:
        return (
          <circle cx="60" cy="36" r="4.2" fill={c3} stroke="#fff" strokeWidth="1.1" />
        );
    }
  };

  const renderBodyAndFace = () => {
    const isJelly = m.species === 'jellyfish';
    const isWhale = m.species === 'whale' || m.species === 'koi';
    const isTurtle = m.species === 'turtle';

    return (
      <g>
        {/* Lower cute chibi body / shell / tentacles */}
        {isJelly ? (
          <g stroke={c2} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.88">
            <path d="M44 76 Q40 90, 46 100" />
            <path d="M55 78 Q53 93, 58 104" />
            <path d="M66 78 Q68 93, 63 104" />
            <path d="M76 76 Q80 90, 74 100" />
          </g>
        ) : isTurtle ? (
          <g>
            <ellipse cx="60" cy="84" rx="28" ry="18" fill={c2} stroke={c3} strokeWidth="1.8" />
            <polygon points="60,72 70,80 65,92 55,92 50,80" fill={c3} opacity="0.45" />
          </g>
        ) : !isWhale ? (
          <g>
            <ellipse cx="60" cy="86" rx="21" ry="16" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
            <ellipse cx="60" cy="87" rx="12" ry="10" fill="#ffffff" opacity="0.62" />
            <circle cx="44" cy="96" r="5" fill={c1} stroke="#fff" strokeWidth="1.2" />
            <circle cx="76" cy="96" r="5" fill={c1} stroke="#fff" strokeWidth="1.2" />
          </g>
        ) : null}

        {/* Main Kawaii Luminous Head */}
        <ellipse
          cx="60"
          cy={isWhale ? 64 : 58}
          rx={isWhale ? 31 : 27}
          ry={isWhale ? 22 : 24}
          fill={`url(#${gBody})`}
          stroke="#ffffff"
          strokeWidth="1.8"
        />

        {/* Soft luminous forehead highlight */}
        <ellipse cx="52" cy={isWhale ? 52 : 45} rx="12" ry="6" fill="#ffffff" opacity="0.28" />

        {/* Panda eye patches */}
        {m.species === 'panda' && (
          <g fill="#1e1b4b" opacity="0.88">
            <ellipse cx="48" cy="58" rx="8.2" ry="7" transform="rotate(-14 48 58)" />
            <ellipse cx="72" cy="58" rx="8.2" ry="7" transform="rotate(14 72 58)" />
          </g>
        )}

        {/* Glossy Starry Anime Eyes with Dual Catchlights */}
        <g>
          <ellipse cx="48" cy={isWhale ? 63 : 58} rx="5.4" ry="6.2" fill={m.eyeColor} />
          <ellipse cx="48" cy={isWhale ? 65 : 60} rx="3.4" ry="2.4" fill={c2} opacity="0.72" />
          <circle cx="46.2" cy={isWhale ? 60.8 : 55.8} r="2.1" fill="#ffffff" />
          <circle cx="49.8" cy={isWhale ? 64.5 : 59.5} r="1.0" fill="#ffffff" />

          <ellipse cx="72" cy={isWhale ? 63 : 58} rx="5.4" ry="6.2" fill={m.eyeColor} />
          <ellipse cx="72" cy={isWhale ? 65 : 60} rx="3.4" ry="2.4" fill={c2} opacity="0.72" />
          <circle cx="70.2" cy={isWhale ? 60.8 : 55.8} r="2.1" fill="#ffffff" />
          <circle cx="73.8" cy={isWhale ? 64.5 : 59.5} r="1.0" fill="#ffffff" />
        </g>

        {/* Rosy Fairytale Cheeks */}
        <ellipse cx="38" cy={isWhale ? 68 : 64} rx="5" ry="2.8" fill="#fb7185" opacity="0.58" />
        <ellipse cx="82" cy={isWhale ? 68 : 64} rx="5" ry="2.8" fill="#fb7185" opacity="0.58" />

        {/* Cute Mouth / Beak */}
        {m.species === 'owl' || m.species === 'phoenix' ? (
          <polygon points="57,62 63,62 60,67" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
        ) : (
          <path
            d={isWhale ? 'M54 70 Q60 75, 66 70' : 'M55 65 Q57.5 68.5, 60 65.5 Q62.5 68.5, 65 65'}
            stroke={m.eyeColor}
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </g>
    );
  };

  return (
    <span
      className={`mascot-2d-stage select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${m.name} (${m.nameEn})`}
      data-mascot-2d-id={m.id}
      data-mascot-2d-realm={m.realm}
    >
      <svg viewBox="0 0 120 120" className="mascot-2d-svg" aria-hidden="true">
        <defs>
          <linearGradient id={gBody} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="55%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
          <radialGradient id={gHalo} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c1} stopOpacity="0.46" />
            <stop offset="62%" stopColor={c2} stopOpacity="0.18" />
            <stop offset="100%" stopColor={c3} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={gWing} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="48%" stopColor={c1} stopOpacity="0.88" />
            <stop offset="100%" stopColor={c2} stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={gGem} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={c3} />
            <stop offset="100%" stopColor={c1} />
          </linearGradient>
        </defs>

        {/* Cosmic Luminous Aura Circle */}
        <circle cx="60" cy="60" r="54" fill={`url(#${gHalo})`} className={auraCls} />
        <circle cx="60" cy="60" r="48" fill="none" stroke={c1} strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="4 4" />

        {/* Animated Floating Creature */}
        <g className={bobCls}>
          {renderTail()}
          {renderWings()}
          {renderEarsOrCrest()}
          {renderBodyAndFace()}
          {renderHeadpiece()}
        </g>

        {/* Twinkling Cosmic Sparkle Stars */}
        <g className={starCls} fill={c3}>
          <path d="M18 24 L19.8 28.2 L24 30 L19.8 31.8 L18 36 L16.2 31.8 L12 30 L16.2 28.2 Z" />
          <path d="M101 26 L102.4 29.4 L106 30.8 L102.4 32.2 L101 35.6 L99.6 32.2 L96 30.8 L99.6 29.4 Z" fill="#ffffff" />
          <circle cx="96" cy="92" r="2.6" fill={c1} />
          <circle cx="23" cy="88" r="2.2" fill="#ffffff" />
        </g>
      </svg>
    </span>
  );
});

export default CosmicMascot2DArt;
