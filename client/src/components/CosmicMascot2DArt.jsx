import { memo, useId } from 'react';
import { resolveCosmicMascot50 } from '../constants/cosmicFairytaleMascots50.js';

/**
 * CosmicMascot2DArt (v124) — Ultra-Detailed 50-of-50 Visually Distinct Animated 2D Mascot Renderer
 *
 * Every single one of the 50 mascots renders with its OWN unmistakable:
 *  - Bespoke species anatomy (ears, horns, trunk, mane, shell, fins, feathers, nine tails, whiskers, lotus petals, antennas...)
 *  - Bespoke body/face markings (tiger stripes, panda eye patches, bee stripes, dragon scales, sakura petals, galaxy swirl, frost runes...)
 *  - Bespoke wings / peacock tail fan / bat wings / cyber wings / koi fins
 *  - Bespoke magical handheld/orbiting relic (lantern, wand, telescope, sakura fan, honey jar, bamboo, trophy, red envelope, gold ingot...)
 *  - Bespoke glossy anime expression (starry, sparkle, happy_arc, wink, dreamy, calm, fierce_cute, scholar, mystic)
 *  - Pure GPU CSS transform/opacity animations (auto-paused on lite/calm performance tier!)
 */
export const CosmicMascot2DArt = memo(function CosmicMascot2DArt({
  mascotId = 'astral_moon_fox',
  size = 48,
  animated = true,
  festiveAccent = false,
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

  const sp = m.species;

  const renderWings = () => {
    if (m.wings === 'none') return null;
    if (m.wings === 'butterfly' || m.wings === 'moth_wing') {
      const isMoth = m.wings === 'moth_wing';
      return (
        <g opacity="0.94">
          <g className={wingLCls}>
            <path d="M46 58 C20 28, 4 42, 14 63 C19 73, 36 74, 46 65 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.5" />
            <path d="M46 65 C25 68, 16 83, 28 90 C37 93, 45 82, 48 71 Z" fill={c2} opacity="0.9" stroke={c3} strokeWidth="1.3" />
            <circle cx="24" cy="54" r={isMoth ? 4.2 : 3} fill={isMoth ? c3 : '#fff'} opacity="0.9" />
            {isMoth && <circle cx="24" cy="54" r="1.8" fill={m.eyeColor} />}
          </g>
          <g className={wingRCls}>
            <path d="M74 58 C100 28, 116 42, 106 63 C101 73, 84 74, 74 65 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.5" />
            <path d="M74 65 C95 68, 104 83, 92 90 C83 93, 75 82, 72 71 Z" fill={c2} opacity="0.9" stroke={c3} strokeWidth="1.3" />
            <circle cx="96" cy="54" r={isMoth ? 4.2 : 3} fill={isMoth ? c3 : '#fff'} opacity="0.9" />
            {isMoth && <circle cx="96" cy="54" r="1.8" fill={m.eyeColor} />}
          </g>
        </g>
      );
    }
    if (m.wings === 'peacock_fan') {
      return (
        <g className={auraCls}>
          {[-48, -28, -10, 10, 28, 48].map((deg, idx) => (
            <g key={idx} transform={`rotate(${deg} 60 66)`}>
              <path d="M60 66 L54 16 Q60 10, 66 16 Z" fill={idx % 2 === 0 ? c1 : c2} opacity="0.82" stroke={c3} strokeWidth="1" />
              <circle cx="60" cy="19" r="3.6" fill={c3} />
              <circle cx="60" cy="19" r="1.8" fill={m.eyeColor} />
            </g>
          ))}
        </g>
      );
    }
    if (m.wings === 'bat_wing') {
      return (
        <g>
          <g className={wingLCls}>
            <path d="M44 60 L10 38 Q16 54, 12 68 Q24 62, 30 74 Q38 66, 46 70 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
          <g className={wingRCls}>
            <path d="M76 60 L110 38 Q104 54, 108 68 Q96 62, 90 74 Q82 66, 74 70 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        </g>
      );
    }
    if (m.wings === 'cyber_wing') {
      return (
        <g>
          <g className={wingLCls}>
            <polygon points="44,58 10,44 18,58 8,68 44,70" fill="none" stroke={c1} strokeWidth="2.2" />
            <polygon points="42,60 16,50 22,60 14,66 42,68" fill={c3} opacity="0.55" />
          </g>
          <g className={wingRCls}>
            <polygon points="76,58 110,44 102,58 112,68 76,70" fill="none" stroke={c1} strokeWidth="2.2" />
            <polygon points="78,60 104,50 98,60 106,66 78,68" fill={c3} opacity="0.55" />
          </g>
        </g>
      );
    }
    if (m.wings === 'koi_fin') {
      return (
        <g opacity="0.9">
          <g className={wingLCls}>
            <path d="M36 66 C16 60, 12 78, 28 84 C36 86, 40 76, 42 70 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.2" />
          </g>
          <g className={wingRCls}>
            <path d="M84 66 C104 60, 108 78, 92 84 C84 86, 80 76, 78 70 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.2" />
          </g>
        </g>
      );
    }
    if (m.wings === 'dragon' || m.wings === 'phoenix') {
      return (
        <g>
          <g className={wingLCls}>
            <path d="M44 60 L12 36 L22 55 L10 64 L28 69 L20 80 L46 72 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
          <g className={wingRCls}>
            <path d="M76 60 L108 36 L98 55 L110 64 L92 69 L100 80 L74 72 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        </g>
      );
    }
    // angel / fairy gossamer wings
    return (
      <g opacity="0.92">
        <g className={wingLCls}>
          <path d="M45 58 C22 38, 8 52, 16 69 C23 79, 38 76, 46 68 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.4" />
          <path d="M40 62 C27 54, 20 62, 25 69" stroke={c3} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </g>
        <g className={wingRCls}>
          <path d="M75 58 C98 38, 112 52, 104 69 C97 79, 82 76, 74 68 Z" fill={`url(#${gWing})`} stroke="#fff" strokeWidth="1.4" />
          <path d="M80 62 C93 54, 100 62, 95 69" stroke={c3} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </g>
      </g>
    );
  };

  const renderTail = () => {
    if (sp === 'nine_tails') {
      return (
        <g className={tailCls}>
          {[-38, -22, -8, 8, 22, 38].map((deg, idx) => (
            <path
              key={idx}
              d="M60 88 C74 68, 84 48, 72 34 C65 44, 64 60, 56 84 Z"
              transform={`rotate(${deg} 60 88)`}
              fill={idx % 2 === 0 ? '#ffffff' : c2}
              stroke={c1}
              strokeWidth="1.1"
              opacity="0.92"
            />
          ))}
        </g>
      );
    }
    if (sp === 'squirrel') {
      return (
        <g className={tailCls}>
          <path d="M76 86 C106 88, 114 48, 92 38 C78 32, 74 52, 84 62 C90 68, 82 78, 74 80 Z" fill={`url(#${gBody})`} stroke={c3} strokeWidth="1.5" />
          <path d="M96 48 C98 58, 90 64, 86 58" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (sp === 'chameleon') {
      return (
        <g className={tailCls}>
          <path d="M78 88 C98 88, 106 72, 96 64 C88 58, 82 68, 88 74 C92 77, 96 72, 93 69" fill="none" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M78 88 C98 88, 106 72, 96 64 C88 58, 82 68, 88 74" fill="none" stroke={c3} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (sp === 'monkey') {
      return (
        <g className={tailCls}>
          <path d="M76 88 C98 92, 106 74, 96 60 C92 54, 84 58, 88 64" fill="none" stroke={c1} strokeWidth="4.2" strokeLinecap="round" />
        </g>
      );
    }
    if (sp === 'whale' || sp === 'koi') {
      return (
        <g className={tailCls}>
          <path d="M80 78 C98 68, 110 58, 105 78 C112 90, 98 96, 82 86 Z" fill={`url(#${gWing})`} stroke={c3} strokeWidth="1.4" />
        </g>
      );
    }
    if (['fox', 'kitsune_star', 'chrono_fox', 'shiba', 'puppy', 'witch_cat', 'cyber_cat', 'scholar_cat', 'cloud_dragon', 'saturn_dragon', 'lore_dragon', 'azure_dragon', 'lion', 'tiger', 'otter', 'pixiu', 'qilin'].includes(sp)) {
      return (
        <g className={tailCls}>
          <path d="M75 88 C98 86, 109 67, 98 54 C92 48, 83 56, 86 67 C87 74, 80 80, 73 82 Z" fill={`url(#${gBody})`} stroke={c3} strokeWidth="1.4" />
          <path d="M98 54 C96 61, 91 63, 89 60" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" opacity="0.88" />
        </g>
      );
    }
    return null;
  };

  const renderEarsOrCrest = () => {
    if (sp === 'bunny' || sp === 'quill_bunny') {
      return (
        <g>
          <ellipse cx="43" cy="23" rx="8.5" ry="20" transform="rotate(-15 43 23)" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="43" cy="24" rx="4.2" ry="13" transform="rotate(-15 43 24)" fill="#fbcfe8" />
          <ellipse cx="77" cy="23" rx="8.5" ry="20" transform="rotate(15 77 23)" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="77" cy="24" rx="4.2" ry="13" transform="rotate(15 77 24)" fill="#fbcfe8" />
        </g>
      );
    }
    if (sp === 'elephant') {
      return (
        <g>
          <ellipse cx="26" cy="58" rx="14" ry="19" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="27" cy="59" rx="8" ry="12" fill="#fbcfe8" opacity="0.7" />
          <ellipse cx="94" cy="58" rx="14" ry="19" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="93" cy="59" rx="8" ry="12" fill="#fbcfe8" opacity="0.7" />
        </g>
      );
    }
    if (sp === 'hedgehog') {
      return (
        <g>
          {[28, 38, 49, 60, 71, 82, 92].map((x, idx) => (
            <polygon
              key={idx}
              points={`${x - 6},42 ${x},${idx % 2 === 0 ? 18 : 22} ${x + 6},42`}
              fill={idx % 2 === 0 ? c2 : c3}
              stroke="#fff"
              strokeWidth="1"
            />
          ))}
        </g>
      );
    }
    if (sp === 'puppy') {
      return (
        <g>
          <ellipse cx="31" cy="52" rx="9" ry="17" transform="rotate(16 31 52)" fill={c2} stroke="#fff" strokeWidth="1.4" />
          <ellipse cx="89" cy="52" rx="9" ry="17" transform="rotate(-16 89 52)" fill={c2} stroke="#fff" strokeWidth="1.4" />
        </g>
      );
    }
    if (sp === 'monkey') {
      return (
        <g>
          <circle cx="30" cy="54" r="10" fill={c1} stroke="#fff" strokeWidth="1.4" />
          <circle cx="30" cy="54" r="5.5" fill="#fde68a" />
          <circle cx="90" cy="54" r="10" fill={c1} stroke="#fff" strokeWidth="1.4" />
          <circle cx="90" cy="54" r="5.5" fill="#fde68a" />
        </g>
      );
    }
    if (sp === 'bee' || sp === 'butterfly_fairy' || sp === 'moth') {
      return (
        <g stroke={c3} strokeWidth="2.1" fill="none" strokeLinecap="round">
          <path d="M51 35 C46 22, 39 18, 36 22" />
          <path d="M69 35 C74 22, 81 18, 84 22" />
          <circle cx="36" cy="22" r="3.2" fill={c3} />
          <circle cx="84" cy="22" r="3.2" fill={c3} />
        </g>
      );
    }
    if (sp === 'lotus_spirit') {
      return (
        <g>
          {[-42, -20, 0, 20, 42].map((deg, idx) => (
            <ellipse
              key={idx}
              cx="60"
              cy="30"
              rx="8"
              ry="16"
              transform={`rotate(${deg} 60 58)`}
              fill={idx % 2 === 0 ? c1 : '#fbcfe8'}
              stroke="#fff"
              strokeWidth="1.2"
              opacity="0.92"
            />
          ))}
        </g>
      );
    }
    if (sp === 'unicorn' || sp === 'qilin' || sp === 'pixiu') {
      return (
        <g>
          <path d="M35 42 L29 22 L48 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
          <path d="M85 42 L91 22 L72 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
          <path d="M60 7 L52 34 L68 34 Z" fill={`url(#${gGem})`} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M56 26 L64 23 M57 19 L63 17" stroke="#fff" strokeWidth="1.3" opacity="0.9" />
        </g>
      );
    }
    if (sp === 'stag' || sp === 'baize') {
      return (
        <g>
          <path d="M43 35 C37 22, 27 17, 22 11 M33 22 L38 11 M29 26 L19 23" stroke={c3} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M77 35 C83 22, 93 17, 98 11 M87 22 L82 11 M91 26 L101 23" stroke={c3} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <circle cx="22" cy="11" r="3.2" fill="#fff" />
          <circle cx="98" cy="11" r="3.2" fill="#fff" />
        </g>
      );
    }
    if (['cloud_dragon', 'saturn_dragon', 'lore_dragon', 'azure_dragon'].includes(sp)) {
      return (
        <g>
          <path d="M41 36 C35 21, 30 15, 24 14 C31 22, 33 29, 35 39 Z" fill={c3} stroke="#fff" strokeWidth="1.2" />
          <path d="M79 36 C85 21, 90 15, 96 14 C89 22, 87 29, 85 39 Z" fill={c3} stroke="#fff" strokeWidth="1.2" />
          <path d="M29 48 L18 42 L27 56 Z M91 48 L102 42 L93 56 Z" fill={c2} opacity="0.92" />
        </g>
      );
    }
    if (sp === 'lion') {
      return (
        <g>
          <circle cx="60" cy="58" r="36" fill={c2} opacity="0.72" stroke={c3} strokeWidth="2.6" strokeDasharray="8 4" />
          <circle cx="36" cy="34" r="9.5" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
          <circle cx="84" cy="34" r="9.5" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.4" />
        </g>
      );
    }
    if (sp === 'bear' || sp === 'panda' || sp === 'otter') {
      const earFill = sp === 'panda' ? '#1e1b4b' : `url(#${gBody})`;
      return (
        <g>
          <circle cx="35" cy="34" r="11" fill={earFill} stroke="#fff" strokeWidth="1.5" />
          <circle cx="35" cy="34" r="5.2" fill={c3} opacity="0.72" />
          <circle cx="85" cy="34" r="11" fill={earFill} stroke="#fff" strokeWidth="1.5" />
          <circle cx="85" cy="34" r="5.2" fill={c3} opacity="0.72" />
        </g>
      );
    }
    if (['owl', 'scholar_owl', 'phoenix', 'vermilion_bird', 'swan', 'dove', 'crane', 'peacock', 'penguin'].includes(sp)) {
      return (
        <g>
          <path d="M40 36 L31 19 L49 32 Z M80 36 L89 19 L71 32 Z" fill={c2} stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M60 17 L54 32 L66 32 Z" fill={c3} stroke="#fff" strokeWidth="1" />
        </g>
      );
    }
    if (['fox', 'kitsune_star', 'chrono_fox', 'nine_tails', 'shiba', 'witch_cat', 'cyber_cat', 'scholar_cat', 'bat', 'tiger', 'squirrel'].includes(sp)) {
      return (
        <g>
          <path d="M31 46 L26 17 L52 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M34 41 L32 24 L47 35 Z" fill={c3} opacity="0.78" />
          <path d="M89 46 L94 17 L68 34 Z" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M86 41 L88 24 L73 35 Z" fill={c3} opacity="0.78" />
        </g>
      );
    }
    return (
      <g>
        <circle cx="42" cy="33" r="5.5" fill={c3} opacity="0.82" />
        <circle cx="78" cy="33" r="5.5" fill={c3} opacity="0.82" />
      </g>
    );
  };

  const renderMarkings = () => {
    switch (m.markings) {
      case 'tiger_stripes':
        return (
          <g stroke={m.eyeColor} strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
            <path d="M54 37 L60 42 L66 37" fill="none" />
            <path d="M34 54 L41 56 M86 54 L79 56" />
          </g>
        );
      case 'panda_patches':
        return (
          <g fill="#1e1b4b" opacity="0.9">
            <ellipse cx="47" cy="58" rx="8.5" ry="6.5" transform="rotate(-16 47 58)" />
            <ellipse cx="73" cy="58" rx="8.5" ry="6.5" transform="rotate(16 73 58)" />
          </g>
        );
      case 'bee_stripes':
        return (
          <g stroke="#1e1b4b" strokeWidth="3.2" opacity="0.82" strokeLinecap="round">
            <path d="M44 82 Q60 87, 76 82" fill="none" />
            <path d="M46 90 Q60 94, 74 90" fill="none" />
          </g>
        );
      case 'dragon_scales':
        return (
          <g stroke={c3} strokeWidth="1.2" fill="none" opacity="0.75">
            <path d="M51 82 Q55 86, 60 82 Q65 86, 69 82" />
            <path d="M54 88 Q60 92, 66 88" />
          </g>
        );
      case 'cyber_lines':
        return (
          <g stroke={c3} strokeWidth="1.5" fill="none" opacity="0.85">
            <path d="M35 62 H42 L44 65 M85 62 H78 L76 65" />
          </g>
        );
      case 'sakura_petals':
        return (
          <g fill="#fda4af" opacity="0.85">
            <circle cx="38" cy="64" r="2.2" />
            <circle cx="82" cy="64" r="2.2" />
          </g>
        );
      case 'galaxy_swirl':
        return (
          <g fill="#fff" opacity="0.75">
            <circle cx="42" cy="44" r="1.4" />
            <circle cx="79" cy="45" r="1.6" />
            <circle cx="60" cy="84" r="1.8" fill={c3} />
          </g>
        );
      case 'whisker_stars':
        return (
          <g stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
            <path d="M32 62 L40 63 M33 67 L40 66 M88 62 L80 63 M87 67 L80 66" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderHeadpiece = () => {
    switch (m.headpiece) {
      case 'crescent':
        return <path d="M63 35 A6.5 6.5 0 1 1 56 43 A4.8 4.8 0 1 0 63 35 Z" fill={c3} stroke="#fff" strokeWidth="0.9" />;
      case 'crown':
      case 'star_crown':
      case 'tiara':
        return (
          <g transform="translate(46 16)">
            <path d="M2 16 L6 4 L14 11 L22 4 L26 16 Z" fill={c3} stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="14" cy="11" r="2.4" fill={c1} />
          </g>
        );
      case 'grad_cap':
        return (
          <g>
            <polygon points="60,12 84,23 60,34 36,23" fill="#1e1b4b" stroke={c3} strokeWidth="1.4" />
            <path d="M82 24 V35" stroke={c3} strokeWidth="1.8" />
            <circle cx="82" cy="36" r="2.4" fill={c3} />
          </g>
        );
      case 'planet_ring':
        return (
          <g>
            <ellipse cx="60" cy="23" rx="26" ry="6.5" fill="none" stroke={c3} strokeWidth="2.3" transform="rotate(-11 60 23)" />
            <circle cx="84" cy="19" r="3.4" fill="#fff" />
          </g>
        );
      case 'halo':
        return <ellipse cx="60" cy="17" rx="18" ry="4.5" fill="none" stroke={c3} strokeWidth="2.5" opacity="0.96" />;
      case 'glasses':
        return (
          <g stroke={c3} strokeWidth="2.1" fill="rgba(255,255,255,0.2)">
            <circle cx="48" cy="58" r="9.2" />
            <circle cx="72" cy="58" r="9.2" />
            <path d="M57 58 H63" />
          </g>
        );
      case 'star_hat':
        return (
          <g>
            <path d="M35 35 Q60 30, 85 35 Q60 39, 35 35 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.2" />
            <path d="M44 34 L60 7 L76 34 Z" fill={m.eyeColor} stroke={c3} strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="60" cy="22" r="3.2" fill={c3} />
          </g>
        );
      case 'flower':
        return (
          <g transform="translate(60 33)">
            <circle cx="0" cy="-4.2" r="3.6" fill="#fbcfe8" />
            <circle cx="4.2" cy="0" r="3.6" fill="#fbcfe8" />
            <circle cx="-4.2" cy="0" r="3.6" fill="#fbcfe8" />
            <circle cx="0" cy="4.2" r="3.6" fill="#fbcfe8" />
            <circle cx="0" cy="0" r="2.6" fill={c3} />
          </g>
        );
      case 'lightning':
        return <path d="M62 27 L55 38 H61 L58 46 L67 35 H61 Z" fill={c3} stroke="#fff" strokeWidth="0.9" />;
      case 'sun':
        return (
          <g transform="translate(60 22)">
            <circle cx="0" cy="0" r="6" fill={c3} stroke="#fff" strokeWidth="1.2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="0" y1="-8" x2="0" y2="-11" stroke={c3} strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        );
      case 'diamond':
      case 'crystal':
      case 'horn_gem':
        return <polygon points="60,29 65.5,36.5 60,44 54.5,36.5" fill={c3} stroke="#fff" strokeWidth="1.2" />;
      default:
        return <circle cx="60" cy="35" r="4.2" fill={c3} stroke="#fff" strokeWidth="1.1" />;
    }
  };

  // Every mascot holds / orbits its own signature magical relic on bottom-right!
  const renderRelic = () => {
    const r = m.relic || 'star_orb';
    return (
      <g transform="translate(92 86)" className={starCls}>
        <circle cx="0" cy="0" r="10.5" fill="rgba(15, 10, 35, 0.55)" stroke={c3} strokeWidth="1.2" />
        {r === 'moon_lantern' || r === 'ruby_lantern' || r === 'lotus_lamp' ? (
          <g>
            <ellipse cx="0" cy="0" rx="5.5" ry="6.5" fill={r === 'ruby_lantern' ? '#ef4444' : c1} stroke={c3} strokeWidth="1.2" />
            <line x1="0" y1="6.5" x2="0" y2="10" stroke={c3} strokeWidth="1.4" />
          </g>
        ) : r === 'red_envelope' ? (
          <g>
            <rect x="-5" y="-6.5" width="10" height="13" rx="2" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
            <circle cx="0" cy="-1" r="2.3" fill="#fde047" />
          </g>
        ) : r === 'gold_ingot' || r === 'lucky_coin' || r === 'gold_medal' || r === 'golden_trophy' ? (
          <g>
            <path d="M-6 2 Q0 7, 6 2 L4 -4 H-4 Z" fill="#facc15" stroke="#fff" strokeWidth="1" />
            <circle cx="0" cy="-4" r="2.4" fill="#fef08a" />
          </g>
        ) : r === 'spell_book' || r === 'ancient_scroll' || r === 'notebook_pen' || r === 'wisdom_scroll' || r === 'letter_scroll' ? (
          <g>
            <rect x="-5.5" y="-5" width="11" height="10" rx="1.8" fill={c2} stroke="#fff" strokeWidth="1.1" />
            <line x1="0" y1="-5" x2="0" y2="5" stroke={c3} strokeWidth="1.2" />
          </g>
        ) : r === 'crystal_wand' || r === 'flower_scepter' || r === 'magic_broom' || r === 'quill_feather' ? (
          <g>
            <line x1="-5" y1="5" x2="4" y2="-4" stroke={c3} strokeWidth="2" strokeLinecap="round" />
            <polygon points="4,-7 5.5,-4.5 8,-4 5.5,-2.5 4,0 2.5,-2.5 0,-4 2.5,-4.5" fill="#fff" />
          </g>
        ) : r === 'mini_planet' || r === 'snow_globe' || r === 'jade_orb' || r === 'dragon_pearl' ? (
          <g>
            <circle cx="0" cy="0" r="5" fill={c1} stroke="#fff" strokeWidth="1" />
            <ellipse cx="0" cy="0" rx="8.5" ry="2.4" fill="none" stroke={c3} strokeWidth="1.2" transform="rotate(-18)" />
          </g>
        ) : r === 'honey_jar' || r === 'golden_acorn' || r === 'magic_peach' ? (
          <g>
            <circle cx="0" cy="1" r="5.2" fill={c3} stroke="#fff" strokeWidth="1.1" />
            <path d="M-4 -4 H4" stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : r === 'jade_bamboo' || r === 'leaf_harp' ? (
          <g stroke="#34d399" strokeWidth="2.2" strokeLinecap="round">
            <line x1="-2" y1="6" x2="2" y2="-6" />
            <path d="M1 -2 Q6 -4, 5 1" fill="#6ee7b7" stroke="none" />
          </g>
        ) : r === 'sakura_fan' ? (
          <path d="M0 5 L-7 -3 Q0 -8, 7 -3 Z" fill="#f472b6" stroke="#fef08a" strokeWidth="1.1" />
        ) : (
          <polygon points="0,-6 2,-2 6,0 2,2 0,6 -2,2 -6,0 -2,-2" fill={c3} stroke="#fff" strokeWidth="0.9" />
        )}
      </g>
    );
  };

  const renderEyesAndMouth = () => {
    const isBird = ['owl', 'scholar_owl', 'phoenix', 'vermilion_bird', 'swan', 'dove', 'crane', 'peacock', 'penguin'].includes(sp);
    const expr = m.expression || 'starry';

    return (
      <g>
        {/* Left & Right Eyes */}
        {expr === 'happy_arc' ? (
          <g stroke={m.eyeColor} strokeWidth="2.6" fill="none" strokeLinecap="round">
            <path d="M42 58 Q48 51, 54 58" />
            <path d="M66 58 Q72 51, 78 58" />
          </g>
        ) : expr === 'wink' ? (
          <g>
            <ellipse cx="48" cy="58" rx="5.6" ry="6.6" fill={m.eyeColor} />
            <circle cx="46.2" cy="55.4" r="2.3" fill="#fff" />
            <circle cx="50.2" cy="60.4" r="1.1" fill={c3} />
            <path d="M66 58 Q72 52, 78 58" stroke={m.eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <ellipse cx="48" cy="58" rx="5.6" ry={expr === 'mystic' ? 5.2 : 6.6} fill={m.eyeColor} />
            <circle cx="46.2" cy="55.4" r="2.3" fill="#fff" />
            <circle cx="50.2" cy="60.4" r="1.1" fill={c3} />
            <ellipse cx="72" cy="58" rx="5.6" ry={expr === 'mystic' ? 5.2 : 6.6} fill={m.eyeColor} />
            <circle cx="70.2" cy="55.4" r="2.3" fill="#fff" />
            <circle cx="74.2" cy="60.4" r="1.1" fill={c3} />
            {expr === 'fierce_cute' && (
              <g stroke={m.eyeColor} strokeWidth="1.9" strokeLinecap="round">
                <line x1="43" y1="50" x2="53" y2="52.5" />
                <line x1="77" y1="50" x2="67" y2="52.5" />
              </g>
            )}
          </g>
        )}

        {/* Rosy Blush */}
        <ellipse cx="38.5" cy="65" rx="4.4" ry="2.5" fill="#fb7185" opacity="0.58" />
        <ellipse cx="81.5" cy="65" rx="4.4" ry="2.5" fill="#fb7185" opacity="0.58" />

        {/* Nose / Beak / Trunk / Smile */}
        {sp === 'elephant' ? (
          <path d="M57 63 C57 74, 65 77, 68 72" fill="none" stroke={c1} strokeWidth="5.2" strokeLinecap="round" />
        ) : isBird ? (
          <polygon points="56.5,63 63.5,63 60,69.5" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
        ) : expr === 'joyful' ? (
          <g>
            <ellipse cx="60" cy="63" rx="2.4" ry="1.8" fill={m.eyeColor} />
            <path d="M55 66 Q60 72, 65 66 Z" fill="#fb7185" stroke={m.eyeColor} strokeWidth="1.2" />
          </g>
        ) : (
          <g>
            <ellipse cx="60" cy="63" rx="2.5" ry="1.8" fill={m.eyeColor} />
            <path d="M55 66.5 Q57.5 69.5, 60 66.5 Q62.5 69.5, 65 66.5" fill="none" stroke={m.eyeColor} strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  };

  const renderBodyAndFace = () => {
    const isJelly = sp === 'jellyfish' || sp === 'octopus';
    const isWhale = sp === 'whale' || sp === 'koi';
    const isTurtle = sp === 'turtle' || sp === 'xuanwu';

    return (
      <g>
        {isJelly ? (
          <g stroke={c2} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.88">
            <path d="M43 74 C40 86, 46 92, 42 103" />
            <path d="M54 76 C52 88, 57 95, 54 106" />
            <path d="M66 76 C68 88, 63 95, 66 106" />
            <path d="M77 74 C80 86, 74 92, 78 103" />
          </g>
        ) : isTurtle ? (
          <g>
            <ellipse cx="60" cy="83" rx="26" ry="16" fill={c2} stroke={c3} strokeWidth="2.1" />
            <path d="M44 82 L60 74 L76 82 M52 88 L60 82 L68 88" stroke={c3} strokeWidth="1.4" fill="none" opacity="0.82" />
          </g>
        ) : (
          <g>
            <ellipse cx="60" cy="85" rx={isWhale ? 28 : 20} ry="15" fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.5" />
            <ellipse cx="60" cy="86" rx="11.5" ry="9" fill="#fff" opacity="0.48" />
            {/* Cute front paws */}
            {!isWhale && (
              <g fill={`url(#${gBody})`} stroke="#fff" strokeWidth="1.2">
                <ellipse cx="47" cy="94" rx="5.2" ry="4" />
                <ellipse cx="73" cy="94" rx="5.2" ry="4" />
              </g>
            )}
          </g>
        )}

        {/* Chibi Head */}
        <ellipse
          cx="60"
          cy="56"
          rx={isWhale ? 30 : 26}
          ry={isJelly ? 22 : 24}
          fill={`url(#${gBody})`}
          stroke="#fff"
          strokeWidth="1.7"
        />
        {/* Specular gloss arc */}
        <ellipse cx="52" cy="41" rx="12" ry="5" fill="#fff" opacity="0.34" transform="rotate(-12 52 41)" />

        {renderMarkings()}
        {renderEyesAndMouth()}
        {renderHeadpiece()}
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`cosmic-mascot-2d-svg select-none shrink-0 ${className}`}
      role="img"
      aria-label={`${m.name} (${m.nameEn})`}
      data-mascot-50-id={m.id}
      data-mascot-realm={m.realm}
      data-mascot-relic={m.relic}
    >
      <defs>
        <radialGradient id={gHalo} cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.46" />
          <stop offset="58%" stopColor={c2} stopOpacity="0.2" />
          <stop offset="100%" stopColor={c3} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gBody} x1="12%" y1="8%" x2="88%" y2="94%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="56%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <linearGradient id={gWing} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="50%" stopColor={c1} stopOpacity="0.88" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={gGem} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor={c3} />
          <stop offset="100%" stopColor={c1} />
        </linearGradient>
      </defs>

      {/* Luminous Cosmic Aura */}
      <circle cx="60" cy="60" r="54" fill={`url(#${gHalo})`} className={auraCls} />
      <circle cx="60" cy="60" r="46" stroke={c3} strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="4 5" />

      {/* Twinkling Starlight Motes */}
      <g className={starCls} fill={c3}>
        <path d="M18 26 L20 21 L22 26 L27 28 L22 30 L20 35 L18 30 L13 28 Z" opacity="0.92" />
        <path d="M100 24 L101.5 20 L103 24 L107 25.5 L103 27 L101.5 31 L100 27 L96 25.5 Z" opacity="0.85" />
        <circle cx="20" cy="92" r="2.3" fill="#fff" opacity="0.78" />
      </g>

      {/* Floating Animated Creature */}
      <g className={bobCls}>
        {renderTail()}
        {renderWings()}
        {renderEarsOrCrest()}
        {renderBodyAndFace()}
        {renderRelic()}
        {festiveAccent && (
          <g transform="translate(24 22)">
            <ellipse cx="0" cy="0" rx="5.5" ry="6.8" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
            <line x1="0" y1="6.8" x2="0" y2="11" stroke="#fde047" strokeWidth="1.4" />
          </g>
        )}
      </g>
    </svg>
  );
});

export default CosmicMascot2DArt;
