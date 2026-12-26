import React from 'react';

/**
 * ExclusiveBroadcastIcons.jsx — 8 System-Exclusive Multi-Layered Vector SVG Emblems (v98)
 * Crafted uniquely for Kids Academy Pro live broadcast / ad tickers (0 KB network, crisp 4K).
 */

export const EXCLUSIVE_BROADCAST_ICONS = Object.freeze([
  { id: 'celestial_megaphone', name: 'Loa Thiên Hà', desc: 'Loa phát sóng ngôi sao độc quyền' },
  { id: 'crown_lotus', name: 'Vương Miện Sen', desc: 'Hoàng kim sen cổ Việt Nam' },
  { id: 'phoenix_crest', name: 'Phượng Hoàng Lửa', desc: 'Huy hiệu cánh lửa tri thức' },
  { id: 'moon_fox_seal', name: 'Ấn Cáo Trăng', desc: 'Biểu tượng Cáo Mặt Trăng' },
  { id: 'emerald_dragon', name: 'Ngọc Long', desc: 'Ấn rồng ngọc bích thăng hoa' },
  { id: 'diamond_alert', name: 'Kim Cương Báo Hiệu', desc: 'Đèn hiệu pha lê nổi bật' },
  { id: 'sakura_ribbon', name: 'Anh Đào Hoàng Kim', desc: 'Dải hoa anh đào & nơ vàng' },
  { id: 'star_trophy', name: 'Cúp Sao Vô Cực', desc: 'Cúp quán quân song ngữ' }
]);

export const VALID_BROADCAST_ICON_IDS = new Set(EXCLUSIVE_BROADCAST_ICONS.map((i) => i.id));

export function ExclusiveBroadcastIcon({ id = 'celestial_megaphone', size = 28, className = '' }) {
  const safeId = VALID_BROADCAST_ICON_IDS.has(id) ? id : 'celestial_megaphone';

  if (safeId === 'crown_lotus') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiGoldLotus" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="0.5" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#fb7185" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#1e1538" stroke="url(#ebiGoldLotus)" strokeWidth="2.4" />
        <path d="M12 31L9 19l9 6 6-12 6 12 9-6-3 12H12z" fill="url(#ebiGoldLotus)" stroke="#fef9c3" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M14 34c4-3 16-3 20 0-3 4-17 4-20 0z" fill="#f472b6" opacity="0.9" />
        <circle cx="24" cy="23" r="3.4" fill="#34d399" stroke="#ecfdf5" strokeWidth="1.2" />
        <circle cx="24" cy="9" r="2" fill="#fef08a" />
      </svg>
    );
  }

  if (safeId === 'phoenix_crest') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiPhoenix" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fde047" />
            <stop offset="0.5" stopColor="#fb7185" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#230e24" stroke="url(#ebiPhoenix)" strokeWidth="2.4" />
        <path d="M24 9c5 7 12 6 16 4-2 8-7 13-13 15 5 1 8 3 9 6-5 0-9-2-12-5-3 3-7 5-12 5 1-3 4-5 9-6-6-2-11-7-13-15 4 2 11 3 16-4z" fill="url(#ebiPhoenix)" stroke="#fef9c3" strokeWidth="1.1" />
        <circle cx="24" cy="21" r="3.6" fill="#fffbeb" />
        <path d="M24 30v8" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (safeId === 'moon_fox_seal') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiFox" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="0.55" stopColor="#f9a8d4" />
            <stop offset="1" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#141033" stroke="url(#ebiFox)" strokeWidth="2.4" />
        <path d="M13 14l7 7h8l7-7-2 14c-1 6-6 9-9 10-3-1-8-4-9-10l-2-14z" fill="#fff7ed" stroke="url(#ebiFox)" strokeWidth="1.4" />
        <path d="M15 16l4 5h-4zM33 16l-4 5h4z" fill="#f472b6" />
        <circle cx="20" cy="26" r="1.8" fill="#1e1b4b" />
        <circle cx="28" cy="26" r="1.8" fill="#1e1b4b" />
        <path d="M22.5 30l1.5 1.8 1.5-1.8" stroke="#fb7185" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M35 11a6 6 0 0 1-5 8 6 6 0 0 0 5-8z" fill="#fde047" />
      </svg>
    );
  }

  if (safeId === 'emerald_dragon') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiDragon" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#6ee7b7" />
            <stop offset="0.55" stopColor="#14b8a6" />
            <stop offset="1" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#0b2220" stroke="url(#ebiDragon)" strokeWidth="2.4" />
        <path d="M14 31c2-9 9-16 18-17-3 5-2 9 2 11-5 1-8 4-9 8-4-1-8-1-11-2z" fill="url(#ebiDragon)" stroke="#ecfdf5" strokeWidth="1.2" />
        <circle cx="31" cy="22" r="4.2" fill="#fde047" stroke="#fef9c3" strokeWidth="1.2" />
        <circle cx="24" cy="18" r="1.5" fill="#064e3b" />
      </svg>
    );
  }

  if (safeId === 'diamond_alert') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiDiamond" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#bae6fd" />
            <stop offset="0.5" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#0c1530" stroke="url(#ebiDiamond)" strokeWidth="2.4" />
        <polygon points="24,9 37,24 24,39 11,24" fill="url(#ebiDiamond)" stroke="#f8fafc" strokeWidth="1.3" />
        <line x1="24" y1="16" x2="24" y2="26" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="24" cy="31.5" r="2" fill="#0f172a" />
      </svg>
    );
  }

  if (safeId === 'sakura_ribbon') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#29122d" stroke="#f9a8d4" strokeWidth="2.4" />
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="15.5"
            rx="4.6"
            ry="7.2"
            fill="#fbcfe8"
            stroke="#f472b6"
            strokeWidth="1.1"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
        <circle cx="24" cy="24" r="4.6" fill="#fde047" stroke="#f59e0b" strokeWidth="1.2" />
      </svg>
    );
  }

  if (safeId === 'star_trophy') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ebiTrophy" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="0.6" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#171535" stroke="url(#ebiTrophy)" strokeWidth="2.4" />
        <path d="M16 14h16v9c0 5-3.6 9-8 9s-8-4-8-9v-9z" fill="url(#ebiTrophy)" stroke="#fef9c3" strokeWidth="1.2" />
        <path d="M16 16h-4c0 5 2 8 4 8M32 16h4c0 5-2 8-4 8" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
        <rect x="21" y="32" width="6" height="4" fill="#fde047" />
        <rect x="17" y="36" width="14" height="3.2" rx="1.6" fill="#fb7185" />
        <polygon points="24,17 25.6,20.8 29.6,21.2 26.6,23.8 27.5,27.8 24,25.6 20.5,27.8 21.4,23.8 18.4,21.2 22.4,20.8" fill="#ffffff" />
      </svg>
    );
  }

  // Default: celestial_megaphone
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ebiMega" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="0.5" stopColor="#f472b6" />
          <stop offset="1" stopColor="#fde047" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="21" fill="#171238" stroke="url(#ebiMega)" strokeWidth="2.4" />
      <path d="M11 22l20-9v22l-20-9v-4z" fill="url(#ebiMega)" stroke="#fef9c3" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="14" y="28" width="4.5" height="8" rx="2" fill="#f9a8d4" stroke="#ffffff" strokeWidth="1" />
      <path d="M35 18c2.2 2 2.2 10 0 12" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
      <path d="M38.5 14.5c3.5 3.6 3.5 15.4 0 19" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="15" cy="14" r="1.7" fill="#fef08a" />
    </svg>
  );
}

export default ExclusiveBroadcastIcon;
