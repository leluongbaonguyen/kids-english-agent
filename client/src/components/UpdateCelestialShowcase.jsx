import React, { useId } from 'react';

/**
 * UpdateCelestialShowcase.jsx — Super-detailed animated celestial centerpiece,
 * 5 bespoke multi-layer animated SVG milestone icons, corner filigree brackets,
 * and rich ambient sky backdrop for Kids Academy Pro's update & loading sanctuary.
 *
 * 100% GPU-composited (transform + opacity only), zero backdrop-filter, zero animate-pulse,
 * zero external image requests (mascot uses existing `/mascots/astral_moon_fox.webp`).
 */

export const STAGE_PALETTES = [
  {
    id: 'vault',
    shortLabel: 'Lưu dữ liệu',
    title: 'Cất Giữ Dữ Liệu',
    accent: '#fde68a',
    accentSoft: 'rgba(253, 230, 138, 0.24)',
    auraInner: 'rgba(253, 224, 71, 0.28)',
    auraMid: 'rgba(167, 139, 250, 0.20)',
    ringA: '#fcd34d',
    ringB: '#c084fc',
    ringC: '#7dd3fc',
    pillBg: 'rgba(253, 224, 71, 0.14)',
    pillBorder: 'rgba(253, 230, 138, 0.42)',
    pillText: '#fef08a'
  },
  {
    id: 'refresh',
    shortLabel: 'Làm mới',
    title: 'Làm Mới Bộ Nhớ',
    accent: '#7dd3fc',
    accentSoft: 'rgba(125, 211, 252, 0.24)',
    auraInner: 'rgba(56, 189, 248, 0.30)',
    auraMid: 'rgba(196, 181, 253, 0.20)',
    ringA: '#38bdf8',
    ringB: '#a78bfa',
    ringC: '#f9a8d4',
    pillBg: 'rgba(56, 189, 248, 0.14)',
    pillBorder: 'rgba(125, 211, 252, 0.44)',
    pillText: '#bae6fd'
  },
  {
    id: 'clean',
    shortLabel: 'Dọn cache',
    title: 'Dọn Sạch Cache',
    accent: '#f9a8d4',
    accentSoft: 'rgba(249, 168, 212, 0.26)',
    auraInner: 'rgba(244, 114, 182, 0.30)',
    auraMid: 'rgba(125, 211, 252, 0.20)',
    ringA: '#f472b6',
    ringB: '#c4b5fd',
    ringC: '#fde68a',
    pillBg: 'rgba(244, 114, 182, 0.14)',
    pillBorder: 'rgba(249, 168, 212, 0.44)',
    pillText: '#fbcfe8'
  },
  {
    id: 'verify',
    shortLabel: 'Xác thực',
    title: 'Xác Thực An Toàn',
    accent: '#a5b4fc',
    accentSoft: 'rgba(165, 180, 252, 0.26)',
    auraInner: 'rgba(129, 140, 248, 0.30)',
    auraMid: 'rgba(110, 231, 183, 0.18)',
    ringA: '#818cf8',
    ringB: '#f472b6',
    ringC: '#6ee7b7',
    pillBg: 'rgba(129, 140, 248, 0.16)',
    pillBorder: 'rgba(165, 180, 252, 0.46)',
    pillText: '#c7d2fe'
  },
  {
    id: 'portal',
    shortLabel: 'Mở cổng',
    title: 'Mở Cổng 100%',
    accent: '#6ee7b7',
    accentSoft: 'rgba(110, 231, 183, 0.28)',
    auraInner: 'rgba(52, 211, 153, 0.32)',
    auraMid: 'rgba(253, 224, 71, 0.24)',
    ringA: '#34d399',
    ringB: '#fde047',
    ringC: '#f9a8d4',
    pillBg: 'rgba(52, 211, 153, 0.16)',
    pillBorder: 'rgba(110, 231, 183, 0.50)',
    pillText: '#a7f3d0'
  }
];

export const SHOWCASE_RING_RADIUS = 92;
export const SHOWCASE_RING_CIRCUMFERENCE = 2 * Math.PI * SHOWCASE_RING_RADIUS;

/**
 * 5 bespoke multi-layer animated vector icons for the update milestones.
 * State: 'done' | 'active' | 'pending'
 */
export function StageMilestoneAnimatedIcon({ kind = 'vault', state = 'pending', size = 24 }) {
  const uid = useId().replace(/:/g, '');
  const isDone = state === 'done';
  const isActive = state === 'active';
  const dimOpacity = state === 'pending' ? 0.55 : 1;

  if (kind === 'vault') {
    const cloudFill = isDone ? '#6ee7b7' : isActive ? '#fde68a' : '#94a3b8';
    const cloudDeep = isDone ? '#059669' : isActive ? '#d97706' : '#475569';
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ opacity: dimOpacity }} aria-hidden="true">
        <defs>
          <linearGradient id={`mv-cloud-${uid}`} x1="6" y1="10" x2="30" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor={cloudFill} />
            <stop offset="100%" stopColor={cloudDeep} />
          </linearGradient>
        </defs>
        {/* Falling golden data star entering the cloud vault when active */}
        <g className={isActive ? 'silk-icon-drop' : ''}>
          <path d="M18 3L19.4 6.1L22.5 7.5L19.4 8.9L18 12L16.6 8.9L13.5 7.5L16.6 6.1L18 3Z" fill={isDone ? '#a7f3d0' : '#fef08a'} />
        </g>
        {/* Fluffy cloud body */}
        <path
          d="M10.5 28H26C29 28 31.2 25.8 31.2 23C31.2 20.5 29.4 18.5 27 18.1C26.4 14.4 23.2 11.8 19.3 11.8C15.9 11.8 13.1 13.8 12 16.8C9.1 17 6.8 19.4 6.8 22.4C6.8 25.5 8.5 28 10.5 28Z"
          fill={`url(#mv-cloud-${uid})`}
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.2"
        />
        {/* Golden lock / checkmark badge */}
        <rect x="14.2" y="19.5" width="7.6" height="6.2" rx="1.8" fill={isDone ? '#064e3b' : '#451a03'} fillOpacity="0.82" stroke="#ffffff" strokeWidth="1" />
        <path d="M15.8 19.5V17.9C15.8 16.7 16.8 15.8 18 15.8C19.2 15.8 20.2 16.7 20.2 17.9V19.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
        {isDone ? (
          <path d="M16.1 22.6L17.4 23.9L19.9 21.3" stroke="#6ee7b7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <circle cx="18" cy="22.5" r="1.1" fill="#fde047" />
        )}
      </svg>
    );
  }

  if (kind === 'refresh') {
    const strokeA = isDone ? '#6ee7b7' : isActive ? '#38bdf8' : '#94a3b8';
    const strokeB = isDone ? '#a7f3d0' : isActive ? '#f9a8d4' : '#64748b';
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ opacity: dimOpacity }} aria-hidden="true">
        <g className={isActive ? 'silk-spin-medium' : ''} style={{ transformOrigin: '18px 18px' }}>
          <path
            d="M8.5 18C8.5 12.75 12.75 8.5 18 8.5C21.3 8.5 24.2 10.2 25.9 12.8"
            stroke={strokeA}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M26.6 8.8L26.2 13.4L21.7 12.7" stroke={strokeA} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M27.5 18C27.5 23.25 23.25 27.5 18 27.5C14.7 27.5 11.8 25.8 10.1 23.2"
            stroke={strokeB}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M9.4 27.2L9.8 22.6L14.3 23.3" stroke={strokeB} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Faceted star-crystal core */}
        <path
          d="M18 12.5L20 16L23.5 18L20 20L18 23.5L16 20L12.5 18L16 16L18 12.5Z"
          fill={isDone ? '#6ee7b7' : isActive ? '#fde047' : '#cbd5e1'}
          stroke="#ffffff"
          strokeWidth="0.9"
          className={isActive ? 'silk-twinkle-fast' : ''}
          style={{ transformOrigin: '18px 18px' }}
        />
      </svg>
    );
  }

  if (kind === 'clean') {
    const wandTop = isDone ? '#6ee7b7' : isActive ? '#f9a8d4' : '#cbd5e1';
    const wandBot = isDone ? '#059669' : isActive ? '#a78bfa' : '#64748b';
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ opacity: dimOpacity }} aria-hidden="true">
        <defs>
          <linearGradient id={`mv-wand-${uid}`} x1="8" y1="28" x2="28" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={wandBot} />
            <stop offset="100%" stopColor={wandTop} />
          </linearGradient>
        </defs>
        {/* Floating translucent bubbles */}
        <circle cx="11" cy="11" r="2.6" fill="rgba(186,230,253,0.45)" stroke="#e0f2fe" strokeWidth="1" className={isActive ? 'silk-bubble-a' : ''} />
        <circle cx="26.5" cy="24" r="2.1" fill="rgba(251,207,232,0.48)" stroke="#fce7f3" strokeWidth="1" className={isActive ? 'silk-bubble-b' : ''} />
        <circle cx="19" cy="7.5" r="1.5" fill="rgba(254,240,138,0.65)" className={isActive ? 'silk-bubble-a' : ''} />
        {/* Magic sparkle wand */}
        <g className={isActive ? 'silk-wand-sway' : ''} style={{ transformOrigin: '17px 20px' }}>
          <path d="M9.5 26.5L22.5 13.5" stroke={`url(#mv-wand-${uid})`} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M10.5 25.5L22 14" stroke="rgba(255,255,255,0.65)" strokeWidth="1" strokeLinecap="round" />
          {/* Starlight wand head */}
          <path
            d="M24.5 7.2L26.1 10.6L29.5 12.2L26.1 13.8L24.5 17.2L22.9 13.8L19.5 12.2L22.9 10.6L24.5 7.2Z"
            fill={isDone ? '#6ee7b7' : '#fef08a'}
            stroke="#ffffff"
            strokeWidth="0.8"
          />
        </g>
        {/* Sakura sparkle dot */}
        <path d="M10 18.5L10.9 20.1L12.5 21L10.9 21.9L10 23.5L9.1 21.9L7.5 21L9.1 20.1L10 18.5Z" fill={isDone ? '#a7f3d0' : '#f9a8d4'} className={isActive ? 'silk-twinkle-fast' : ''} style={{ transformOrigin: '10px 21px' }} />
      </svg>
    );
  }

  if (kind === 'verify') {
    const shA = isDone ? '#6ee7b7' : isActive ? '#a5b4fc' : '#94a3b8';
    const shB = isDone ? '#059669' : isActive ? '#6366f1' : '#475569';
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ opacity: dimOpacity }} aria-hidden="true">
        <defs>
          <linearGradient id={`mv-shield-${uid}`} x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={shA} />
            <stop offset="100%" stopColor={shB} />
          </linearGradient>
          <clipPath id={`mv-shield-clip-${uid}`}>
            <path d="M18 4.8L28.5 9V17.4C28.5 23.8 23.9 28.9 18 31C12.1 28.9 7.5 23.8 7.5 17.4V9L18 4.8Z" />
          </clipPath>
        </defs>
        <path
          d="M18 4.8L28.5 9V17.4C28.5 23.8 23.9 28.9 18 31C12.1 28.9 7.5 23.8 7.5 17.4V9L18 4.8Z"
          fill={`url(#mv-shield-${uid})`}
          stroke="rgba(255,255,255,0.86)"
          strokeWidth="1.4"
        />
        {/* Inner crystal facet */}
        <path d="M18 6.5V29.2" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        {/* Laser verification scan line when active */}
        {isActive && (
          <g clipPath={`url(#mv-shield-clip-${uid})`}>
            <rect x="6" y="10" width="24" height="3.2" fill="rgba(255,255,255,0.68)" className="silk-scan-beam" />
          </g>
        )}
        {/* Checkmark or keyhole star */}
        <path
          d="M13 18.2L16.4 21.6L23.2 14.5"
          stroke={isDone ? '#ecfdf5' : isActive ? '#fef08a' : '#e2e8f0'}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 'portal' — Academy luminous archway opening with crowning star
  const pGlow = isDone ? '#6ee7b7' : isActive ? '#fde047' : '#94a3b8';
  const pFrame = isDone ? '#fef08a' : isActive ? '#f9a8d4' : '#cbd5e1';
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ opacity: dimOpacity }} aria-hidden="true">
      {/* Radiating light rays behind archway when active/done */}
      <g className={isActive || isDone ? 'silk-ray-pulse' : ''} style={{ transformOrigin: '18px 20px' }}>
        <path d="M18 6V10M9 12L11.5 14M27 12L24.5 14" stroke={pGlow} strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* Glowing portal threshold */}
      <path d="M11 29V17.5C11 13.6 14.1 10.5 18 10.5C21.9 10.5 25 13.6 25 17.5V29Z" fill={isDone ? 'rgba(52,211,153,0.45)' : 'rgba(253,224,71,0.28)'} />
      {/* Twin luminous parting doors */}
      <rect x="12.2" y="16" width="5.2" height="12.5" rx="1" fill={isDone ? '#a7f3d0' : '#bae6fd'} fillOpacity="0.82" className={isActive || isDone ? 'silk-door-left' : ''} />
      <rect x="18.6" y="16" width="5.2" height="12.5" rx="1" fill={isDone ? '#fef08a' : '#fbcfe8'} fillOpacity="0.82" className={isActive || isDone ? 'silk-door-right' : ''} />
      {/* Ornate archway rim */}
      <path d="M9 29V17.2C9 12.2 13 8.2 18 8.2C23 8.2 27 12.2 27 17.2V29" stroke={pFrame} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M6.5 29H29.5" stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round" />
      {/* Crowning star */}
      <path
        d="M18 2.2L19.1 4.8L21.7 5.9L19.1 7L18 9.6L16.9 7L14.3 5.9L16.9 4.8L18 2.2Z"
        fill={isDone ? '#fef08a' : '#fde68a'}
        stroke="#ffffff"
        strokeWidth="0.6"
        className={isActive || isDone ? 'silk-twinkle-fast' : ''}
        style={{ transformOrigin: '18px 5.9px' }}
      />
    </svg>
  );
}

/**
 * Animated micro-icon for the top ribbon pill & stage story strip.
 */
export function UpdateHeaderMicroIcon({ stageIdx = 0 }) {
  const pal = STAGE_PALETTES[Math.min(4, Math.max(0, stageIdx))];
  return <StageMilestoneAnimatedIcon kind={pal.id} state={stageIdx >= 4 ? 'done' : 'active'} size={20} />;
}

/**
 * Delicate 4-corner celestial filigree brackets inside the waiting card.
 */
export function CelestialCardCorners({ color = 'rgba(253, 230, 138, 0.55)' }) {
  const baseCls = 'pointer-events-none absolute w-7 h-7 sm:w-8 sm:h-8 opacity-80';
  const bracket = (
    <svg viewBox="0 0 32 32" fill="none" className="w-full h-full" aria-hidden="true">
      <path d="M3 26V9C3 5.7 5.7 3 9 3H26" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M7.5 19V10C7.5 8.6 8.6 7.5 10 7.5H19" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="9" cy="9" r="1.8" fill={color} />
    </svg>
  );
  return (
    <>
      <span className={`${baseCls} top-2.5 left-2.5`}>{bracket}</span>
      <span className={`${baseCls} top-2.5 right-2.5 -scale-x-100`}>{bracket}</span>
      <span className={`${baseCls} bottom-2.5 left-2.5 -scale-y-100`}>{bracket}</span>
      <span className={`${baseCls} bottom-2.5 right-2.5 -scale-x-100 -scale-y-100`}>{bracket}</span>
    </>
  );
}

/**
 * Rich full-viewport animated celestial backdrop replacing the 4 plain Unicode emojis.
 */
export function AmbientCelestialBackdrop({ stageIdx = 0 }) {
  const pal = STAGE_PALETTES[Math.min(4, Math.max(0, stageIdx))];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle shooting star gliding across deep twilight */}
      <div className="silk-shooting-star absolute top-[14%] left-[12%] w-28 h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 78%, ${pal.accent} 100%)` }} />
      <div className="silk-shooting-star-delayed absolute top-[32%] left-[55%] w-24 h-[1.5px] rounded-full" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(249,168,212,0.8) 80%, #ffffff 100%)' }} />

      {/* Layered animated Sakura Blossom — Top Left */}
      <div className="silk-float-soft absolute top-[10%] left-[6%] sm:left-[11%] w-10 h-10 sm:w-12 sm:h-12 opacity-85">
        <svg viewBox="0 0 48 48" fill="none" className="w-full h-full silk-sakura-spin">
          <defs>
            <radialGradient id="amb-sakura-1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff1f2" />
              <stop offset="55%" stopColor="#fbcfe8" />
              <stop offset="100%" stopColor="#f472b6" />
            </radialGradient>
          </defs>
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M24 23C19 16 17 8 22 5.5C23.5 4.8 24 7.5 24 7.5C24 7.5 24.5 4.8 26 5.5C31 8 29 16 24 23Z"
              fill="url(#amb-sakura-1)"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="0.6"
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
          <circle cx="24" cy="24" r="3.4" fill="#fde047" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx={24 + Math.cos((deg * Math.PI) / 180) * 5.2} cy={24 + Math.sin((deg * Math.PI) / 180) * 5.2} r="1" fill="#fef08a" />
          ))}
        </svg>
      </div>

      {/* Layered animated Pastel Cloud — Top Right */}
      <div className="silk-cloud-drift-a absolute top-[15%] right-[6%] sm:right-[11%] w-16 h-10 sm:w-20 sm:h-12 opacity-70">
        <svg viewBox="0 0 80 48" fill="none" className="w-full h-full">
          <defs>
            <linearGradient id="amb-cloud-1" x1="0" y1="8" x2="0" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <path d="M18 38H62C70 38 75 33 75 26.5C75 20.5 70 15.8 64 15.2C61.8 8.2 55 3.5 47 3.5C39.6 3.5 33.4 7.7 30.8 14C28.5 13 25.8 12.6 23 13C14 14 7 20.2 7 28C7 34.2 12 38 18 38Z" fill="url(#amb-cloud-1)" stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" />
          <path d="M18 28C22 22 30 20 38 22" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Golden Crescent Moon Cradle with hanging pendulum star — Bottom Right */}
      <div className="silk-moon-sway absolute bottom-[11%] right-[5%] sm:right-[10%] w-14 h-20 sm:w-18 sm:h-24 opacity-85" style={{ transformOrigin: '50% 0%' }}>
        <svg viewBox="0 0 72 96" fill="none" className="w-full h-full">
          <defs>
            <linearGradient id="amb-moon-grad" x1="12" y1="10" x2="54" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path
            d="M44 12C28 14 16 28 16 44C16 61.7 30.3 76 48 76C54.5 76 60.5 74 65.5 70.6C58.6 72.5 50.8 71.2 44.3 66.8C32.2 58.6 29 42.1 37.2 30C40.1 25.8 44 22.6 48.4 20.6C46.9 17.5 45.4 14.7 44 12Z"
            fill="url(#amb-moon-grad)"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="0.9"
          />
          <line x1="48" y1="42" x2="48" y2="64" stroke="rgba(254,240,138,0.65)" strokeWidth="0.9" strokeDasharray="2 2" />
          <path d="M48 61L50 65.4L54.4 67.4L50 69.4L48 73.8L46 69.4L41.6 67.4L46 65.4L48 61Z" fill="#fef08a" stroke="#ffffff" strokeWidth="0.6" className="silk-twinkle-fast" style={{ transformOrigin: '48px 67.4px' }} />
        </svg>
      </div>

      {/* Floating Origami Crystal Lantern — Bottom Left */}
      <div className="silk-float-soft-alt absolute bottom-[12%] left-[5%] sm:left-[11%] w-10 h-14 sm:w-12 sm:h-16 opacity-80">
        <svg viewBox="0 0 48 64" fill="none" className="w-full h-full">
          <defs>
            <linearGradient id="amb-lantern" x1="12" y1="14" x2="36" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          <path d="M24 3V13" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" />
          <path d="M24 13L38 28L24 47L10 28L24 13Z" fill="url(#amb-lantern)" fillOpacity="0.82" stroke="rgba(255,255,255,0.72)" strokeWidth="1.1" />
          <path d="M24 13V47M10 28H38" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
          <circle cx="24" cy="28" r="4" fill="#ffffff" fillOpacity="0.85" className="silk-twinkle-slow" style={{ transformOrigin: '24px 28px' }} />
          <path d="M24 47L21 57M24 47L27 57" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Secondary Small Sakura — Mid Left */}
      <div className="silk-cloud-drift-b absolute top-[48%] left-[4%] sm:left-[8%] w-7 h-7 opacity-65">
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
          <path d="M16 4L18.4 12.6L27 15L18.4 17.4L16 26L13.6 17.4L5 15L13.6 12.6L16 4Z" fill="#f9a8d4" className="silk-twinkle-slow" style={{ transformOrigin: '16px 15px' }} />
        </svg>
      </div>

      {/* Staggered Crisp 4-Point Diamond Stars across the sky */}
      {[
        { top: '26%', left: '22%', size: 18, color: '#fde68a', cls: 'silk-twinkle-fast' },
        { top: '34%', right: '20%', size: 15, color: '#7dd3fc', cls: 'silk-twinkle-slow' },
        { top: '62%', right: '19%', size: 16, color: '#f9a8d4', cls: 'silk-twinkle-fast' },
        { top: '76%', left: '23%', size: 13, color: '#c4b5fd', cls: 'silk-twinkle-slow' },
        { top: '12%', left: '46%', size: 11, color: '#fef9c3', cls: 'silk-twinkle-fast' },
        { top: '86%', left: '52%', size: 12, color: '#6ee7b7', cls: 'silk-twinkle-slow' }
      ].map((st, idx) => (
        <svg
          key={idx}
          width={st.size}
          height={st.size}
          viewBox="0 0 24 24"
          fill="none"
          className={`absolute ${st.cls}`}
          style={{
            top: st.top,
            left: st.left,
            right: st.right,
            transformOrigin: 'center center',
            animationDelay: `${idx * 0.45}s`
          }}
        >
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" fill={st.color} opacity="0.88" />
        </svg>
      ))}

      {/* Soft translucent pastel bokeh dots */}
      <span className="absolute top-[42%] left-[15%] w-2 h-2 rounded-full bg-pink-300/45 silk-twinkle-slow" />
      <span className="absolute top-[52%] right-[11%] w-2.5 h-2.5 rounded-full bg-sky-300/40 silk-twinkle-fast" />
      <span className="absolute top-[22%] right-[30%] w-1.5 h-1.5 rounded-full bg-amber-200/55 silk-twinkle-slow" />
      <span className="absolute top-[68%] left-[13%] w-1.5 h-1.5 rounded-full bg-violet-300/55 silk-twinkle-fast" />
    </div>
  );
}

/**
 * Super-detailed 8-layer animated celestial centerpiece surrounding the Lunar Fox mascot.
 * Explicitly sized (fixing the previous Tailwind v3 nonexistent w-30/w-21 bug!).
 */
export function UpdateCelestialCenterpiece({
  stageIdx = 0,
  mascotSrc = '/mascots/astral_moon_fox.webp',
  ringCircleRef,
  cometGroupRef,
  satARef,
  satBRef,
  pctBadgeRef,
  initialRounded = 4
}) {
  const pal = STAGE_PALETTES[Math.min(4, Math.max(0, stageIdx))];
  const initAngle = (initialRounded / 100) * Math.PI * 2 - Math.PI / 2;
  const initCometX = 120 + SHOWCASE_RING_RADIUS * Math.cos(initAngle);
  const initCometY = 120 + SHOWCASE_RING_RADIUS * Math.sin(initAngle);
  const isComplete = stageIdx >= 4;

  // 36 engraved clock ticks on outer astrolabe
  const ticks = Array.from({ length: 36 }, (_, i) => {
    const angle = (i * 10 * Math.PI) / 180;
    const isMajor = i % 3 === 0;
    const r1 = isMajor ? 105 : 109;
    const r2 = 114;
    return {
      x1: 120 + r1 * Math.cos(angle),
      y1: 120 + r1 * Math.sin(angle),
      x2: 120 + r2 * Math.cos(angle),
      y2: 120 + r2 * Math.sin(angle),
      isMajor
    };
  });

  // 12 constellation star beads around outer dial
  const nodes = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    return {
      cx: 120 + 102 * Math.cos(angle),
      cy: 120 + 102 * Math.sin(angle),
      isCardinal: i % 3 === 0
    };
  });

  return (
    <div
      data-celestial-centerpiece="true"
      className="relative w-[208px] h-[208px] sm:w-[244px] sm:h-[244px] flex items-center justify-center shrink-0 mx-auto"
    >
      {/* Layer 1: Multi-tone rotating Aurora Nebula Glow */}
      <div
        className="silk-mascot-halo pointer-events-none absolute inset-1 rounded-full transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, ${pal.auraInner} 0%, ${pal.auraMid} 44%, transparent 72%)`
        }}
        aria-hidden="true"
      />
      <div
        className="silk-spin-slow pointer-events-none absolute inset-5 rounded-full opacity-55"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${pal.auraInner} 60deg, transparent 130deg, ${pal.auraMid} 210deg, transparent 300deg)`
        }}
        aria-hidden="true"
      />

      {/* Layers 2–6: Multi-layer SVG Astrolabe, Orbits, 60fps Progress Arc & Stage Diorama */}
      <svg
        className="absolute inset-0 w-full h-full overflow-visible"
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="celestialProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={pal.ringC} />
            <stop offset="50%" stopColor={pal.ringB} />
            <stop offset="100%" stopColor={pal.ringA} />
          </linearGradient>
          <linearGradient id="celestialOrbitA" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(125,211,252,0.08)" />
            <stop offset="50%" stopColor="rgba(125,211,252,0.55)" />
            <stop offset="100%" stopColor="rgba(249,168,212,0.12)" />
          </linearGradient>
          <linearGradient id="celestialOrbitB" x1="240" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(253,230,138,0.08)" />
            <stop offset="50%" stopColor="rgba(249,168,212,0.52)" />
            <stop offset="100%" stopColor="rgba(196,181,253,0.10)" />
          </linearGradient>
        </defs>

        {/* Layer 6 (Behind mascot): Celebratory Rays on Stage 4 */}
        {isComplete && (
          <g className="silk-spin-slow" style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="120"
                y1="14"
                x2="120"
                y2="34"
                stroke={i % 2 === 0 ? '#fef08a' : '#6ee7b7'}
                strokeWidth={i % 2 === 0 ? '2' : '1.2'}
                strokeLinecap="round"
                opacity="0.72"
                transform={`rotate(${i * 30} 120 120)`}
              />
            ))}
          </g>
        )}

        {/* Layer 2: Outer Engraved Celestial Astrolabe Dial (CW 30s) */}
        <g className="silk-spin-slow" style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
          <circle cx="120" cy="120" r="114" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" strokeDasharray="3 5" />
          <circle cx="120" cy="120" r="102" stroke="rgba(253,230,138,0.22)" strokeWidth="0.8" />
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isMajor ? pal.accent : 'rgba(255,255,255,0.26)'}
              strokeWidth={t.isMajor ? '1.35' : '0.8'}
              strokeLinecap="round"
            />
          ))}
          {nodes.map((n, i) =>
            n.isCardinal ? (
              <path
                key={i}
                d={`M${n.cx} ${n.cy - 4.2}L${n.cx + 3} ${n.cy}L${n.cx} ${n.cy + 4.2}L${n.cx - 3} ${n.cy}Z`}
                fill={pal.accent}
                stroke="#ffffff"
                strokeWidth="0.5"
              />
            ) : (
              <circle key={i} cx={n.cx} cy={n.cy} r="1.4" fill="rgba(255,255,255,0.58)" />
            )
          )}
        </g>

        {/* Layer 3: Counter-Rotating Sacred Geometry / Lotus Filigree Ring (CCW 22s) */}
        <g className="silk-spin-ccw" style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
          <circle cx="120" cy="120" r="78" stroke="rgba(249,168,212,0.28)" strokeWidth="1" strokeDasharray="6 6" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d="M120 42 Q128 54 120 66 Q112 54 120 42 Z"
              fill={i % 2 === 0 ? pal.accentSoft : 'rgba(255,255,255,0.08)'}
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="0.6"
              transform={`rotate(${i * 45} 120 120)`}
            />
          ))}
        </g>

        {/* Layer 4: Dual Tilted 3D Orbital Ellipses + Crisp Un-Squashed Jewel Satellites (rAF-driven!) */}
        <g transform="rotate(-24 120 120)">
          <ellipse cx="120" cy="120" rx="108" ry="42" stroke="url(#celestialOrbitA)" strokeWidth="1.25" />
          <g ref={satARef} transform="translate(228 120)">
            <circle cx="0" cy="0" r="7" fill="rgba(125,211,252,0.26)" />
            <circle cx="0" cy="0" r="3.6" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.1" />
          </g>
        </g>
        <g transform="rotate(28 120 120)">
          <ellipse cx="120" cy="120" rx="106" ry="38" stroke="url(#celestialOrbitB)" strokeWidth="1.1" strokeDasharray="5 4" />
          <g ref={satBRef} transform="translate(14 120)">
            <circle cx="0" cy="0" r="7.5" fill="rgba(249,168,212,0.26)" />
            <path d="M0 -6.4L1.7 -1.7L6.4 0L1.7 1.7L0 6.4L-1.7 1.7L-6.4 0L-1.7 -1.7Z" fill="#fbcfe8" stroke="#ffffff" strokeWidth="0.6" />
          </g>
        </g>

        {/* Layer 5: 60fps rAF Precision Progress Ring */}
        <circle
          cx="120"
          cy="120"
          r={SHOWCASE_RING_RADIUS}
          stroke="rgba(255,255,255,0.11)"
          strokeWidth="6.5"
        />
        <circle
          cx="120"
          cy="120"
          r="86"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="0.9"
          strokeDasharray="2 5"
        />
        <g transform="rotate(-90 120 120)">
          <circle
            ref={ringCircleRef}
            cx="120"
            cy="120"
            r={SHOWCASE_RING_RADIUS}
            stroke="url(#celestialProgressGrad)"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={SHOWCASE_RING_CIRCUMFERENCE}
            strokeDashoffset={SHOWCASE_RING_CIRCUMFERENCE * (1 - initialRounded / 100)}
          />
        </g>

        {/* Live 60fps Orbiting Comet Star riding exact tip of the SVG progress ring! */}
        <g ref={cometGroupRef} transform={`translate(${initCometX.toFixed(2)} ${initCometY.toFixed(2)})`}>
          <circle cx="0" cy="0" r="9.5" fill={pal.accent} opacity="0.28" />
          <circle cx="0" cy="0" r="5.2" fill="#ffffff" opacity="0.92" />
          <path d="M0 -8.2L2.1 -2.1L8.2 0L2.1 2.1L0 8.2L-2.1 2.1L-8.2 0L-2.1 -2.1L0 -8.2Z" fill={pal.accent} stroke="#ffffff" strokeWidth="0.7" />
        </g>

        {/* Stage-reactive decorative floating vector accents around the medallion */}
        {stageIdx === 0 && (
          <g>
            <circle cx="62" cy="70" r="3" fill="#fde047" className="silk-bubble-a" />
            <circle cx="180" cy="76" r="2.4" fill="#c4b5fd" className="silk-bubble-b" />
          </g>
        )}
        {stageIdx === 1 && (
          <g className="silk-spin-medium" style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
            <path d="M68 62 Q120 46 172 62" stroke="#7dd3fc" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
            <path d="M172 178 Q120 194 68 178" stroke="#f9a8d4" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
          </g>
        )}
        {stageIdx === 2 && (
          <g>
            <ellipse cx="58" cy="84" rx="5.5" ry="3.2" transform="rotate(-30 58 84)" fill="#fbcfe8" className="silk-bubble-a" />
            <ellipse cx="182" cy="96" rx="4.5" ry="2.6" transform="rotate(26 182 96)" fill="#f9a8d4" className="silk-bubble-b" />
            <circle cx="72" cy="176" r="4.2" fill="rgba(186,230,253,0.4)" stroke="#e0f2fe" strokeWidth="1" className="silk-bubble-a" />
            <circle cx="172" cy="166" r="3.4" fill="rgba(251,207,232,0.45)" stroke="#fce7f3" strokeWidth="0.9" className="silk-bubble-b" />
          </g>
        )}
        {stageIdx === 3 && (
          <g className="silk-spin-slow" style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
            <polygon points="120,44 186,82 186,158 120,196 54,158 54,82" stroke="rgba(165,180,252,0.48)" strokeWidth="1.2" strokeDasharray="4 4" fill="none" />
          </g>
        )}
      </svg>

      {/* Layer 7: Living Animated Lunar Fox Velvet Medallion (EXPLICIT responsive size!) */}
      <div
        className="silk-mascot-live relative w-[108px] h-[108px] sm:w-[126px] sm:h-[126px] rounded-full p-[3px] flex items-center justify-center"
        style={{
          background: `linear-gradient(145deg, #ffffff 0%, ${pal.ringB} 46%, ${pal.ringA} 100%)`,
          boxShadow: '0 16px 38px rgba(5, 8, 28, 0.62), inset 0 1px 0 rgba(255,255,255,0.9)'
        }}
      >
        <div
          className="relative w-full h-full rounded-full overflow-hidden border-2 border-white/85"
          style={{
            background: 'radial-gradient(circle at 35% 22%, #fff7ff 0%, #e0e7ff 58%, #bae6fd 100%)'
          }}
        >
          <img
            src={mascotSrc}
            alt="Cáo Mặt Trăng Kids Academy"
            className="w-full h-full object-cover scale-[1.04]"
          />
          {/* Glossy diagonal sheen gliding periodically across the glass medallion */}
          <div className="silk-sheen-sweep pointer-events-none absolute inset-0" aria-hidden="true" />
        </div>
      </div>

      {/* Layer 8A: Floating Animated Stage Icon Jewel Badge (Top-Right) */}
      <div
        className="silk-float-soft absolute top-2 right-2 sm:top-3 sm:right-3 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border border-white/65"
        style={{
          background: 'linear-gradient(145deg, rgba(30,24,68,0.94) 0%, rgba(16,20,52,0.96) 100%)',
          boxShadow: '0 10px 24px rgba(5, 8, 26, 0.56), inset 0 1px 0 rgba(255,255,255,0.4)'
        }}
        aria-hidden="true"
      >
        <StageMilestoneAnimatedIcon kind={pal.id} state={isComplete ? 'done' : 'active'} size={28} />
      </div>

      {/* Layer 8B: Floating Mini Crescent Charm (Top-Left) */}
      <div
        className="silk-float-soft-alt absolute top-5 left-2 sm:left-3 w-8 h-8 rounded-full flex items-center justify-center border border-amber-200/50"
        style={{
          background: 'linear-gradient(145deg, rgba(34,26,64,0.92), rgba(18,20,48,0.96))',
          boxShadow: '0 8px 18px rgba(5,8,24,0.5)'
        }}
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M15.8 3.5C11 4.4 7.5 8.6 7.5 13.6C7.5 19 11.9 23.4 17.3 23.4C19 23.4 20.6 22.9 22 22.1C19.6 22.5 17 21.8 15 20C11.4 16.9 11 11.4 14.1 7.8C15.1 6.7 16.3 5.8 17.6 5.2C17 4.6 16.4 4 15.8 3.5Z" fill="#fde047" stroke="#ffffff" strokeWidth="0.6" transform="translate(-2 -2)" />
          <path d="M18 4L18.8 6L20.8 6.8L18.8 7.6L18 9.6L17.2 7.6L15.2 6.8L17.2 6L18 4Z" fill="#fef9c3" className="silk-twinkle-fast" style={{ transformOrigin: '18px 6.8px' }} />
        </svg>
      </div>

      {/* Layer 8C: 60fps Metallic Pastel % Badge (Bottom-Right) */}
      <span
        ref={pctBadgeRef}
        className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 px-3 py-1 rounded-full bg-gradient-to-r from-pink-200 via-rose-100 to-amber-200 text-slate-950 font-black text-xs sm:text-[13px] tabular-nums border-2 border-white/90 shadow-lg tracking-tight"
        aria-hidden="true"
      >
        {initialRounded}%
      </span>
    </div>
  );
}

/**
 * Tiny glowing 4-point comet star riding the exact leading edge of the bottom progress bar.
 */
export function CelestialStarTipIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="silk-twinkle-fast drop-shadow-[0_0_6px_rgba(254,240,138,0.9)]" aria-hidden="true">
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z" fill="#fef9c3" stroke="#ffffff" strokeWidth="0.8" />
      <circle cx="12" cy="12" r="2.6" fill="#ffffff" />
    </svg>
  );
}
