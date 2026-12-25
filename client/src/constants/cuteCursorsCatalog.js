/**
 * CUTE CURSORS CATALOG — 30 CON TRỎ CHUỘT SIÊU CUTE VECTOR HD (6 Chủ Đề × 5 Mẫu = 30 Mẫu)
 * - 100% crisp inline SVG data-URIs (0 network requests, 100% offline, zero GPU lag)
 * - Every cursor features a distinct Default pose & Interactive Hover/Pointer pose
 * - Exact pixel-aligned hotspots so every click is 100% accurate across buttons, games & inputs
 * - Custom themed move-trail particles & click-burst colors for each of the 30 cursors
 */

export const DEFAULT_CUTE_CURSOR_ID = 'unicorn_rainbow';

export const CUTE_CURSOR_SIZES = [
  { id: 'sm', label: 'Nhỏ gọn (28px)', px: 28 },
  { id: 'md', label: 'Chuẩn nét (32px)', px: 32 },
  { id: 'lg', label: 'To rõ (40px)', px: 40 }
];

export const CUTE_CURSOR_TRAIL_DENSITIES = [
  { id: 'soft', label: 'Nhẹ nhàng', throttleMs: 75, maxMoveParticles: 1 },
  { id: 'medium', label: 'Cân bằng', throttleMs: 48, maxMoveParticles: 1 },
  { id: 'rich', label: 'Rực rỡ', throttleMs: 32, maxMoveParticles: 2 }
];

export const CUTE_CURSOR_CATEGORIES = [
  { id: 'all', label: '✨ Tất Cả (30)', icon: '✨' },
  { id: 'pets', label: '🐾 Thú Cưng (5)', icon: '🐾' },
  { id: 'magic', label: '🦄 Phép Thuật (5)', icon: '🦄' },
  { id: 'sweets', label: '🍓 Đồ Ngọt (5)', icon: '🍓' },
  { id: 'nature', label: '🌸 Thiên Nhiên & Noel (5)', icon: '🌸' },
  { id: 'academy', label: '🚀 Học Viện & Vũ Trụ (5)', icon: '🚀' },
  { id: 'gamer', label: '🎮 Game & Thần Thú (5)', icon: '🎮' }
];

export const DEFAULT_CUTE_CURSOR_CONFIG = {
  enabled: true,
  defaultCursorId: DEFAULT_CUTE_CURSOR_ID,
  forceGlobalCursor: false,
  allowUserCustomization: true,
  size: 'md',
  trailEnabled: true,
  trailDensity: 'soft',
  clickBurstEnabled: true,
  hoverGlowEnabled: true,
  applyOnAdminPanel: true,
  disabledCursorIds: [],
  featuredCursorIds: [
    'unicorn_rainbow',
    'kitty_mochi',
    'cat_paw_pink',
    'boba_milk_tea',
    'sakura_blossom',
    'reindeer_noel'
  ],
  roleDefaultCursors: {
    student: 'unicorn_rainbow',
    parent: 'sakura_blossom',
    admin: 'royal_crown'
  }
};

// Shared SVG wrapper with crisp high-contrast kawaii outline & hover sparkle badge
function wrapSvg(inner, size = 32, { hoverGlow = '', isPointer = false } = {}) {
  const sparkle = isPointer
    ? `<g opacity="0.98">
        <path d="M26 3l1 2.6L29.6 6.6 27 7.6 26 10.2 25 7.6 22.4 6.6 25 5.6Z" fill="#fde047" stroke="#92400e" stroke-width="0.7"/>
        <circle cx="28.5" cy="13" r="1.4" fill="${hoverGlow || '#f472b6'}"/>
      </g>`
    : '';
  // Tiny luminous pointer tip dot at (2, 2) on pointer pose for unmistakable precision
  const tipBadge = isPointer
    ? `<circle cx="3" cy="3" r="2.1" fill="#fde047" stroke="#1e1b4b" stroke-width="0.9"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none">${inner}${sparkle}${tipBadge}</svg>`;
}

// Crisp universal pointer tip + kawaii medallion helper or custom shaped vector art
const SVG_ART = {
  // ── 1. PETS (5) ────────────────────────────────────────────────────────────
  kitty_mochi: (isPtr) => `
    <path d="M2 2 L14 6 L9 14 Z" fill="#fbcfe8" stroke="#831843" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9 12 L11 6.5 L15.5 10.5 L20.5 10.5 L25 6.5 L27 12 C29 14.5 29.5 20.5 27 24.5 C24.5 28 11.5 28 9 24.5 C6.5 20.5 7 14.5 9 12Z" fill="#fff7fb" stroke="#831843" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M11.3 8.8 L13.8 11 L10.7 11.7Z" fill="#f9a8d4"/>
    <path d="M24.7 8.8 L22.2 11 L25.3 11.7Z" fill="#f9a8d4"/>
    <circle cx="14.5" cy="18" r="1.45" fill="#1e1b4b"/>
    <circle cx="14.1" cy="17.5" r="0.45" fill="#fff"/>
    ${isPtr ? `<path d="M20.3 18 C21 17 22.3 17 23 18" stroke="#1e1b4b" stroke-width="1.5" stroke-linecap="round"/>` : `<circle cx="21.5" cy="18" r="1.45" fill="#1e1b4b"/><circle cx="21.1" cy="17.5" r="0.45" fill="#fff"/>`}
    <ellipse cx="11.8" cy="20.4" rx="1.9" ry="1.1" fill="#f472b6" opacity="0.65"/>
    <ellipse cx="24.2" cy="20.4" rx="1.9" ry="1.1" fill="#f472b6" opacity="0.65"/>
    <path d="M16.5 20.2 Q18 21.8 19.5 20.2" stroke="#9d174d" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="18" cy="19.4" r="0.9" fill="#fb7185"/>
    ${isPtr ? `<path d="M18 11.2 C17.3 10.3 15.8 10.7 16.3 11.9 L18 13.5 L19.7 11.9 C20.2 10.7 18.7 10.3 18 11.2Z" fill="#f43f5e"/>` : ''}
  `,
  cat_paw_pink: (isPtr) => `
    <g transform="rotate(-24 16 16)">
      <ellipse cx="16" cy="21" rx="8.8" ry="7.2" fill="#ffe4ef" stroke="#9d174d" stroke-width="1.6"/>
      <ellipse cx="8.6" cy="13.2" rx="3.1" ry="4" fill="#ffe4ef" stroke="#9d174d" stroke-width="1.5"/>
      <ellipse cx="15.8" cy="9.2" rx="3.3" ry="4.3" fill="#ffe4ef" stroke="#9d174d" stroke-width="1.5"/>
      <ellipse cx="22.8" cy="12.8" rx="3.1" ry="4" fill="#ffe4ef" stroke="#9d174d" stroke-width="1.5"/>
      <ellipse cx="8.8" cy="13.4" rx="1.5" ry="2.1" fill="#f472b6"/>
      <ellipse cx="15.8" cy="9.4" rx="1.6" ry="2.3" fill="${isPtr ? '#fb7185' : '#f472b6'}"/>
      <ellipse cx="22.6" cy="13" rx="1.5" ry="2.1" fill="#f472b6"/>
      <path d="M16 18.2 C14.4 16.2 11.2 17.5 11.8 20.5 C12.4 23 16 25.2 16 25.2 C16 25.2 19.6 23 20.2 20.5 C20.8 17.5 17.6 16.2 16 18.2Z" fill="${isPtr ? '#f43f5e' : '#f472b6'}"/>
    </g>
    <path d="M2 2 L10 5 L6 10 Z" fill="#f472b6" stroke="#831843" stroke-width="1.3" stroke-linejoin="round"/>
  `,
  corgi_chubby: (isPtr) => `
    <path d="M2 2 L12.5 5.5 L7.5 12.5 Z" fill="#fbbf24" stroke="#78350f" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M9 12.5 L8.5 5.2 L15 9.5 L21 9.5 L27.5 5.2 L27 12.5 C29.5 15.5 29.5 22 26 25.5 C22.5 28.5 13.5 28.5 10 25.5 C6.5 22 6.5 15.5 9 12.5Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M10.5 7.8 L13.8 10.2 L10.6 11.5Z" fill="#fde68a"/>
    <path d="M25.5 7.8 L22.2 10.2 L25.4 11.5Z" fill="#fde68a"/>
    <path d="M10 19.5 C12.5 17 15.2 16.5 18 13.5 C20.8 16.5 23.5 17 26 19.5 C27.2 22.8 25 27 18 27 C11 27 8.8 22.8 10 19.5Z" fill="#fffbeb"/>
    <circle cx="14.2" cy="18.2" r="1.4" fill="#1e1b4b"/>
    <circle cx="21.8" cy="18.2" r="1.4" fill="#1e1b4b"/>
    <ellipse cx="18" cy="20.4" rx="1.7" ry="1.2" fill="#451a03"/>
    <path d="M16.2 22.2 Q18 24.8 19.8 22.2" fill="${isPtr ? '#fb7185' : '#f472b6'}" stroke="#78350f" stroke-width="1"/>
    <ellipse cx="11.5" cy="21" rx="1.6" ry="0.9" fill="#fb7185" opacity="0.6"/>
    <ellipse cx="24.5" cy="21" rx="1.6" ry="0.9" fill="#fb7185" opacity="0.6"/>
  `,
  bunny_berry: (isPtr) => `
    <path d="M2 2 L12 6 L7 12 Z" fill="#fda4af" stroke="#881337" stroke-width="1.4" stroke-linejoin="round"/>
    <ellipse cx="14.5" cy="9.2" rx="2.7" ry="6.2" transform="rotate(-12 14.5 9.2)" fill="#fff" stroke="#881337" stroke-width="1.5"/>
    <ellipse cx="21.8" cy="9.2" rx="2.7" ry="6.2" transform="rotate(14 21.8 9.2)" fill="#fff" stroke="#881337" stroke-width="1.5"/>
    <ellipse cx="14.5" cy="9.4" rx="1.2" ry="3.8" transform="rotate(-12 14.5 9.4)" fill="#fda4af"/>
    <ellipse cx="21.8" cy="9.4" rx="1.2" ry="3.8" transform="rotate(14 21.8 9.4)" fill="#fda4af"/>
    <ellipse cx="18" cy="20.5" rx="9.2" ry="7.8" fill="#fff" stroke="#881337" stroke-width="1.6"/>
    <circle cx="14.6" cy="19.6" r="1.4" fill="#1e1b4b"/>
    <circle cx="21.4" cy="19.6" r="1.4" fill="#1e1b4b"/>
    <ellipse cx="12" cy="21.8" rx="1.8" ry="1.1" fill="#fb7185" opacity="0.6"/>
    <ellipse cx="24" cy="21.8" rx="1.8" ry="1.1" fill="#fb7185" opacity="0.6"/>
    <path d="M16.8 21.5 Q18 23 19.2 21.5" stroke="#9f1239" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="18" cy="13.5" r="${isPtr ? 2.1 : 1.7}" fill="#f43f5e" stroke="#881337" stroke-width="0.9"/>
  `,
  panda_bamboo: (isPtr) => `
    <path d="M2 2 L12.5 5.5 L7.5 12.5 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="11.2" cy="11.2" r="3.4" fill="#1e293b" stroke="#0f172a" stroke-width="1.3"/>
    <circle cx="24.8" cy="11.2" r="3.4" fill="#1e293b" stroke="#0f172a" stroke-width="1.3"/>
    <ellipse cx="18" cy="19.5" rx="9.4" ry="8.4" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
    <ellipse cx="13.8" cy="18.6" rx="2.8" ry="2.3" transform="rotate(-18 13.8 18.6)" fill="#1e293b"/>
    <ellipse cx="22.2" cy="18.6" rx="2.8" ry="2.3" transform="rotate(18 22.2 18.6)" fill="#1e293b"/>
    <circle cx="14.1" cy="18.2" r="0.95" fill="#fff"/>
    <circle cx="21.9" cy="18.2" r="0.95" fill="#fff"/>
    <ellipse cx="18" cy="21" rx="1.5" ry="1" fill="#0f172a"/>
    <ellipse cx="11.3" cy="21.8" rx="1.7" ry="1" fill="#f472b6" opacity="0.6"/>
    <ellipse cx="24.7" cy="21.8" rx="1.7" ry="1" fill="#f472b6" opacity="0.6"/>
    <path d="M22.5 24.5 L28 21.5 C27 25 25 26.5 22.5 24.5Z" fill="${isPtr ? '#22c55e' : '#4ade80'}" stroke="#14532d" stroke-width="1"/>
  `,

  // ── 2. MAGIC & UNICORN (5) ─────────────────────────────────────────────────
  unicorn_rainbow: (isPtr) => `
    <path d="M2 2 L13.8 10.2 L9.5 14.5 Z" fill="#fde047" stroke="#854d0e" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5.5 5.5 L10 8.5 M7.8 8.2 L11.8 11" stroke="#f59e0b" stroke-width="1"/>
    <path d="M12.5 11 C15 7.5 22 7 26 11 C28.5 13.5 29 19.5 26.5 23.5 C24 27.5 14 28.5 10.5 25 C7.5 22 8.5 15.5 12.5 11Z" fill="#ffffff" stroke="#6b21a8" stroke-width="1.6"/>
    <path d="M14.5 9.2 C18.5 8.2 24 9.5 26.5 13.5 C23 13 20.5 13.5 18 11.5Z" fill="#f472b6"/>
    <path d="M18.5 11.5 C22 12 26 13.5 27.2 16.8 C23.5 16 21 15 18.5 11.5Z" fill="#38bdf8"/>
    <path d="M21 14.8 C24.5 15.5 27 17.5 27 20.5 C24 19 22 17.5 21 14.8Z" fill="#a78bfa"/>
    <circle cx="15.5" cy="18.2" r="1.55" fill="#1e1b4b"/>
    <circle cx="15" cy="17.6" r="0.55" fill="#fff"/>
    <ellipse cx="13.2" cy="21" rx="2" ry="1.1" fill="#f472b6" opacity="0.65"/>
    <path d="M16.8 21.8 Q19 23.3 20.8 21.6" stroke="#7e22ce" stroke-width="1.3" stroke-linecap="round"/>
    ${isPtr ? `<circle cx="19" cy="15.5" r="1.4" fill="#fde047"/>` : ''}
  `,
  magic_wand_star: (isPtr) => `
    <path d="M14 14 L27.5 27.5" stroke="#ec4899" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M14 14 L27.5 27.5" stroke="#fbcfe8" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 2.5"/>
    <path d="M11 2 L13.8 7.8 L20.2 8.6 L15.5 13 L16.7 19.3 L11 16.2 L5.3 19.3 L6.5 13 L1.8 8.6 L8.2 7.8 Z" fill="${isPtr ? '#fef08a' : '#fde047'}" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="11" cy="11.2" r="2.3" fill="#f472b6"/>
    <circle cx="10.4" cy="10.6" r="0.7" fill="#fff"/>
  `,
  cloud_rainbow: (isPtr) => `
    <path d="M2 2 L12.5 6 L7.5 12.5 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M10 15 A8.5 8.5 0 0 1 26.5 15" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M12.2 15.5 A6.2 6.2 0 0 1 24.3 15.5" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M14.4 16 A4 4 0 0 1 22.1 16" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    <path d="M10.5 26 H24.5 C27.2 26 29 24.1 29 21.7 C29 19.5 27.4 17.8 25.2 17.5 C24.4 14.8 21.8 13.5 19.2 14.3 C17.5 12.8 14 13.2 12.8 15.8 C10 16 8 18 8 20.8 C8 23.8 9.2 26 10.5 26Z" fill="#ffffff" stroke="#0369a1" stroke-width="1.5"/>
    <circle cx="15.2" cy="20.6" r="1.25" fill="#0f172a"/>
    <circle cx="21.8" cy="20.6" r="1.25" fill="#0f172a"/>
    <path d="M17.2 22.4 Q18.5 23.6 19.8 22.4" stroke="${isPtr ? '#f43f5e' : '#0284c7'}" stroke-width="1.25" stroke-linecap="round"/>
  `,
  angel_wing: (isPtr) => `
    <ellipse cx="14" cy="5.2" rx="6.2" ry="2.2" fill="none" stroke="#fde047" stroke-width="2.1"/>
    <path d="M3 4 C9 6.5 23 7.5 28 13.5 C24 15.5 21 15 18 14.5 C23 17.5 25.5 19.5 24.5 22 C20.5 22 18 20.5 15.5 19.5 C19.5 23 20.5 25.5 18 27.5 C12.5 26.5 7 21 5.5 13 C4.5 9 3.8 6.5 3 4Z" fill="${isPtr ? '#fff1f2' : '#ffffff'}" stroke="#be185d" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M7.5 10.5 C12 11.5 16.5 13 21 15.5 M9 15.5 C13 17 16.5 19 19 21.5" stroke="#f9a8d4" stroke-width="1.4" stroke-linecap="round"/>
  `,
  moon_crystal: (isPtr) => `
    <path d="M12.5 3.5 C6 5.5 3.5 13.5 6.8 20.2 C10.2 27 18.8 29.2 25.2 25.2 C19.2 25.5 14 21.2 13.4 15.2 C12.8 10.5 15.2 6.2 19 4.2 C16.8 3.2 14.5 3 12.5 3.5Z" fill="${isPtr ? '#fef08a' : '#fde047'}" stroke="#6b21a8" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="21,10 24.5,14.5 21,19 17.5,14.5" fill="#c084fc" stroke="#4c1d95" stroke-width="1.3"/>
    <polygon points="21,11.5 23,14.5 21,17.5 19,14.5" fill="#e9d5ff"/>
    <path d="M2 2 L9.5 5.5 L5.5 9.5 Z" fill="#c084fc" stroke="#4c1d95" stroke-width="1.2" stroke-linejoin="round"/>
  `,

  // ── 3. KAWAII SWEETS (5) ───────────────────────────────────────────────────
  boba_milk_tea: (isPtr) => `
    <path d="M5 2 L11.5 2 L15 11.5 L11.5 11.5 Z" fill="#f472b6" stroke="#831843" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M9.5 11.5 H25.5 L23.5 27.5 C23.2 28.8 22 29.5 20.5 29.5 H14.5 C13 29.5 11.8 28.8 11.5 27.5 Z" fill="#fde68a" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M8.5 11.5 C8.5 9.5 10 8.5 17.5 8.5 C25 8.5 26.5 9.5 26.5 11.5 Z" fill="#fff7ed" stroke="#78350f" stroke-width="1.5"/>
    <circle cx="14.2" cy="17.2" r="1.25" fill="#1e1b4b"/>
    <circle cx="20.8" cy="17.2" r="1.25" fill="#1e1b4b"/>
    <path d="M16.2 18.8 Q17.5 20 18.8 18.8" stroke="#78350f" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="14" cy="25.5" r="1.8" fill="#451a03"/>
    <circle cx="18" cy="26.2" r="1.8" fill="#451a03"/>
    <circle cx="21.5" cy="24.8" r="1.8" fill="#451a03"/>
    <circle cx="16.2" cy="23" r="1.5" fill="${isPtr ? '#fb7185' : '#78350f'}"/>
  `,
  strawberry_icecream: (isPtr) => `
    <path d="M2 2 L11 6 L6.5 11.5 Z" fill="#fb7185" stroke="#881337" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M11 16.5 L23 16.5 L17 29.5 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M13 20.5 L21 20.5 M14.8 24.5 L19.2 24.5" stroke="#b45309" stroke-width="1"/>
    <path d="M10.5 17 C8.5 17 8 14 10.5 13 C9.5 10.5 12 8.5 14.5 9 C15 6 19.5 6 20 9 C22.5 8.8 24.5 11 23.5 13 C26 14 25.5 17 23.5 17 Z" fill="${isPtr ? '#fda4af' : '#f9a8d4'}" stroke="#9d174d" stroke-width="1.5"/>
    <circle cx="17.2" cy="6.2" r="2.2" fill="#e11d48" stroke="#881337" stroke-width="1.1"/>
    <circle cx="14.5" cy="13.8" r="1.15" fill="#1e1b4b"/>
    <circle cx="19.5" cy="13.8" r="1.15" fill="#1e1b4b"/>
    <path d="M16 15.1 Q17 16 18 15.1" stroke="#881337" stroke-width="1.1" stroke-linecap="round"/>
  `,
  pink_donut: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#f472b6" stroke="#831843" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="17.5" cy="18" r="10.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.6"/>
    <path d="M8.5 15.5 C9.5 9.5 14 7.5 17.5 7.5 C22 7.5 27 10.5 27.5 16.5 C26 19 24.5 17 22.8 18.8 C21 20.5 19.5 18 17.5 19.2 C15.2 20.5 13.8 18 11.8 19 C9.8 19.8 8.2 18 8.5 15.5Z" fill="${isPtr ? '#fb7185' : '#f472b6'}" stroke="#9d174d" stroke-width="1.3"/>
    <circle cx="17.5" cy="18" r="3.4" fill="#0f172a" stroke="#78350f" stroke-width="1.4"/>
    <rect x="13" y="10.5" width="2.8" height="1.2" rx="0.6" transform="rotate(-25 13 10.5)" fill="#fde047"/>
    <rect x="20.5" y="10.2" width="2.8" height="1.2" rx="0.6" transform="rotate(28 20.5 10.2)" fill="#38bdf8"/>
    <rect x="23" y="14.5" width="2.6" height="1.2" rx="0.6" transform="rotate(-15 23 14.5)" fill="#4ade80"/>
    <circle cx="13.5" cy="22.8" r="1.1" fill="#1e1b4b"/>
    <circle cx="21.5" cy="22.8" r="1.1" fill="#1e1b4b"/>
  `,
  mint_macaron: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#34d399" stroke="#065f46" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M8.5 16 C8.5 10.8 12.5 8.5 18 8.5 C23.5 8.5 27.5 10.8 27.5 16 Z" fill="#6ee7b7" stroke="#065f46" stroke-width="1.5"/>
    <rect x="8.2" y="16" width="19.6" height="4.2" rx="2.1" fill="${isPtr ? '#fbcfe8' : '#fef3c7'}" stroke="#065f46" stroke-width="1.3"/>
    <path d="M8.5 20.2 H27.5 C27.5 25.2 23.5 27.5 18 27.5 C12.5 27.5 8.5 25.2 8.5 20.2 Z" fill="#34d399" stroke="#065f46" stroke-width="1.5"/>
    <circle cx="14.8" cy="13.2" r="1.25" fill="#0f172a"/>
    <circle cx="21.2" cy="13.2" r="1.25" fill="#0f172a"/>
    <path d="M16.8 14.4 Q18 15.5 19.2 14.4" stroke="#064e3b" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="12.5" cy="14.2" r="1.1" fill="#f472b6" opacity="0.65"/>
    <circle cx="23.5" cy="14.2" r="1.1" fill="#f472b6" opacity="0.65"/>
  `,
  chubby_strawberry: (isPtr) => `
    <path d="M2 2 L11 6 L6.5 11.5 Z" fill="#f43f5e" stroke="#881337" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M10 13.5 C10 10.5 13.5 9.5 18 9.5 C22.5 9.5 26 10.5 26 13.5 C26.5 20 22.5 28 18 28.5 C13.5 28 9.5 20 10 13.5Z" fill="${isPtr ? '#fb7185' : '#f43f5e'}" stroke="#881337" stroke-width="1.6"/>
    <path d="M12.5 10.5 L15.5 7 L18 10 L20.5 7 L23.5 10.5 L20.2 12 L18 10.8 L15.8 12 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="14.8" cy="17.8" r="1.35" fill="#1e1b4b"/>
    <circle cx="21.2" cy="17.8" r="1.35" fill="#1e1b4b"/>
    <path d="M16.6 19.6 Q18 21 19.4 19.6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="13" cy="22.8" r="0.9" fill="#fde047"/>
    <circle cx="18" cy="24.6" r="0.9" fill="#fde047"/>
    <circle cx="23" cy="22.8" r="0.9" fill="#fde047"/>
  `,

  // ── 4. NATURE & FESTIVE NOEL (5) ───────────────────────────────────────────
  sakura_blossom: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.3" stroke-linejoin="round"/>
    <g transform="translate(17.5 17.5)">
      <path d="M0 -10 C3 -9 5 -5 0 -1 C-5 -5 -3 -9 0 -10Z" fill="#fbcfe8" stroke="#be185d" stroke-width="1.3"/>
      <path d="M9.5 -3 C9.5 0.5 6 3.5 1 0 C4 -5 8 -5.5 9.5 -3Z" fill="#f9a8d4" stroke="#be185d" stroke-width="1.3"/>
      <path d="M6 8.5 C2.5 9.5 -1 7.2 0 1 C5.5 2.5 7.5 6 6 8.5Z" fill="#fbcfe8" stroke="#be185d" stroke-width="1.3"/>
      <path d="M-6 8.5 C-7.5 6 -5.5 2.5 0 1 C1 7.2 -2.5 9.5 -6 8.5Z" fill="#f9a8d4" stroke="#be185d" stroke-width="1.3"/>
      <path d="M-9.5 -3 C-8 -5.5 -4 -5 -1 0 C-6 3.5 -9.5 0.5 -9.5 -3Z" fill="#fbcfe8" stroke="#be185d" stroke-width="1.3"/>
      <circle cx="0" cy="0" r="${isPtr ? 3.2 : 2.7}" fill="#fde047" stroke="#b45309" stroke-width="1.2"/>
    </g>
  `,
  cyan_butterfly: (isPtr) => `
    <path d="M2 2 L11 6 L6.5 11.5 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M17.5 16 C14 9 7 9.5 8 15.5 C8.5 18.5 13 19.5 17.5 18 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5"/>
    <path d="M17.5 16 C21 9 28 9.5 27 15.5 C26.5 18.5 22 19.5 17.5 18 Z" fill="#818cf8" stroke="#312e81" stroke-width="1.5"/>
    <path d="M17.5 18.5 C12.5 19.5 9.5 23.5 12 26.5 C14.5 28.5 17 25 17.5 21 Z" fill="#67e8f9" stroke="#0c4a6e" stroke-width="1.4"/>
    <path d="M17.5 18.5 C22.5 19.5 25.5 23.5 23 26.5 C20.5 28.5 18 25 17.5 21 Z" fill="#c084fc" stroke="#312e81" stroke-width="1.4"/>
    <ellipse cx="17.5" cy="18.5" rx="1.6" ry="5.5" fill="#1e1b4b"/>
    <circle cx="12.5" cy="14.5" r="${isPtr ? 1.8 : 1.3}" fill="#fef08a"/>
    <circle cx="22.5" cy="14.5" r="${isPtr ? 1.8 : 1.3}" fill="#fef08a"/>
  `,
  lucky_clover: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M17.5 19.5 Q18.5 25.5 22.5 28.5" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="17.5" cy="11.5" r="4.8" fill="#4ade80" stroke="#14532d" stroke-width="1.4"/>
    <circle cx="23.5" cy="17.5" r="4.8" fill="#22c55e" stroke="#14532d" stroke-width="1.4"/>
    <circle cx="17.5" cy="23.2" r="4.6" fill="#4ade80" stroke="#14532d" stroke-width="1.4"/>
    <circle cx="11.5" cy="17.5" r="4.8" fill="#22c55e" stroke="#14532d" stroke-width="1.4"/>
    <circle cx="17.5" cy="17.5" r="${isPtr ? 3 : 2.3}" fill="#fde047" stroke="#14532d" stroke-width="1.1"/>
  `,
  reindeer_noel: (isPtr) => `
    <path d="M2 2 L11 6 L6.5 11.5 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M13 11 L10.5 5.5 M11.5 8 L8.5 7.5 M23 11 L25.5 5.5 M24.5 8 L27.5 7.5" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="18" cy="19.5" rx="8.8" ry="8" fill="#b45309" stroke="#451a03" stroke-width="1.6"/>
    <ellipse cx="18" cy="22.5" rx="5.5" ry="3.8" fill="#fde68a"/>
    <circle cx="14.5" cy="17.5" r="1.4" fill="#0f172a"/>
    <circle cx="21.5" cy="17.5" r="1.4" fill="#0f172a"/>
    <circle cx="18" cy="21" r="${isPtr ? 2.8 : 2.3}" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.1"/>
    <circle cx="17.2" cy="20.2" r="0.7" fill="#fff"/>
    <circle cx="18" cy="11.5" r="1.7" fill="#22c55e" stroke="#14532d" stroke-width="0.9"/>
  `,
  crystal_snowflake: (isPtr) => `
    <path d="M2 2 L10.5 5.5 L6 10.5 Z" fill="#7dd3fc" stroke="#0c4a6e" stroke-width="1.3" stroke-linejoin="round"/>
    <g stroke="#0369a1" stroke-width="3.6" stroke-linecap="round">
      <line x1="17.5" y1="7" x2="17.5" y2="28"/>
      <line x1="8.5" y1="12.2" x2="26.5" y2="22.8"/>
      <line x1="26.5" y1="12.2" x2="8.5" y2="22.8"/>
    </g>
    <g stroke="${isPtr ? '#e0f2fe' : '#7dd3fc'}" stroke-width="2" stroke-linecap="round">
      <line x1="17.5" y1="7" x2="17.5" y2="28"/>
      <line x1="8.5" y1="12.2" x2="26.5" y2="22.8"/>
      <line x1="26.5" y1="12.2" x2="8.5" y2="22.8"/>
    </g>
    <circle cx="17.5" cy="17.5" r="4.2" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.4"/>
    <circle cx="16.2" cy="17.2" r="0.85" fill="#0f172a"/>
    <circle cx="18.8" cy="17.2" r="0.85" fill="#0f172a"/>
  `,

  // ── 5. ACADEMY & SPACE (5) ─────────────────────────────────────────────────
  mini_rocket: (isPtr) => `
    <path d="M3 3 C9.5 3 18 7.5 23 15 L15 23 C7.5 18 3 9.5 3 3 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M3 3 C6 3 9.5 4.2 12 6 L6 12 C4.2 9.5 3 6 3 3 Z" fill="#f43f5e" stroke="#881337" stroke-width="1.3"/>
    <circle cx="12.5" cy="12.5" r="3.1" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.4"/>
    <circle cx="11.8" cy="11.8" r="1" fill="#fff"/>
    <path d="M19 19 L27.5 21.5 L21.5 27.5 Z" fill="${isPtr ? '#fde047' : '#fb923c'}" stroke="#9a3412" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M15 21 L12 26.5 L17.5 24 Z" fill="#f43f5e" stroke="#881337" stroke-width="1.2"/>
    <path d="M21 15 L26.5 12 L24 17.5 Z" fill="#f43f5e" stroke="#881337" stroke-width="1.2"/>
  `,
  tiny_astronaut: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.3" stroke-linejoin="round"/>
    <line x1="18" y1="6.5" x2="18" y2="10.5" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="18" cy="5.5" r="2" fill="#fde047" stroke="#92400e" stroke-width="1"/>
    <circle cx="18" cy="18.8" r="9.2" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/>
    <rect x="11.5" y="13.8" width="13" height="9.2" rx="4.5" fill="#1e1b4b" stroke="#38bdf8" stroke-width="1.3"/>
    <circle cx="15.2" cy="18.4" r="1.4" fill="${isPtr ? '#fde047' : '#38bdf8'}"/>
    <circle cx="20.8" cy="18.4" r="1.4" fill="${isPtr ? '#fde047' : '#38bdf8'}"/>
    <path d="M16.8 20.4 Q18 21.6 19.2 20.4" stroke="#67e8f9" stroke-width="1.2" stroke-linecap="round"/>
  `,
  rainbow_pencil: (isPtr) => `
    <path d="M2.5 2.5 L11.5 6.2 L6.2 11.5 Z" fill="#fde68a" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M2.5 2.5 L6.2 4.2 L4.2 6.2 Z" fill="#1e1b4b"/>
    <path d="M11.5 6.2 L24.5 19.2 L19.2 24.5 L6.2 11.5 Z" fill="#f472b6" stroke="#831843" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M14.5 9.2 L21.5 16.2 L18.8 18.8 L11.8 11.8 Z" fill="#fde047"/>
    <path d="M17.2 11.8 L22.5 17.2 L20.5 19.2 L15.2 13.8 Z" fill="#38bdf8"/>
    <path d="M24.5 19.2 L27.8 22.5 C29 23.7 29 25.5 27.8 26.7 L26.7 27.8 C25.5 29 23.7 29 22.5 27.8 L19.2 24.5 Z" fill="${isPtr ? '#fda4af' : '#fb7185'}" stroke="#881337" stroke-width="1.5"/>
  `,
  star_scholar: (isPtr) => `
    <path d="M2 2 L10.5 5.5 L6 10.5 Z" fill="#fde047" stroke="#854d0e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M18 7.5 L21.2 13.8 L28.2 14.8 L23 19.6 L24.3 26.6 L18 23.2 L11.7 26.6 L13 19.6 L7.8 14.8 L14.8 13.8 Z" fill="${isPtr ? '#fef08a' : '#facc15'}" stroke="#854d0e" stroke-width="1.5" stroke-linejoin="round"/>
    <polygon points="18,4 25,7 18,10 11,7" fill="#312e81" stroke="#c7d2fe" stroke-width="1"/>
    <circle cx="15.8" cy="17.8" r="1.25" fill="#1e1b4b"/>
    <circle cx="20.2" cy="17.8" r="1.25" fill="#1e1b4b"/>
    <path d="M16.8 19.8 Q18 21 19.2 19.8" stroke="#854d0e" stroke-width="1.2" stroke-linecap="round"/>
  `,
  royal_crown: (isPtr) => `
    <path d="M2 2 L10.5 5.5 L6 10.5 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M7.5 24 L6.5 12 L13 16.5 L18 8.5 L23 16.5 L29.5 12 L28.5 24 C28.5 26 26.5 27 18 27 C9.5 27 7.5 26 7.5 24 Z" fill="${isPtr ? '#fef08a' : '#facc15'}" stroke="#854d0e" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="18" cy="20.5" r="2.2" fill="#f43f5e" stroke="#881337" stroke-width="1"/>
    <circle cx="12" cy="21" r="1.6" fill="#38bdf8" stroke="#0c4a6e" stroke-width="0.9"/>
    <circle cx="24" cy="21" r="1.6" fill="#38bdf8" stroke="#0c4a6e" stroke-width="0.9"/>
    <circle cx="18" cy="7.5" r="1.5" fill="#fb7185"/>
  `,

  // ── 6. GAMER & MYTHICAL CUTIES (5) ─────────────────────────────────────────
  pastel_gamepad: (isPtr) => `
    <path d="M2 2 L10.5 5.5 L6 10.5 Z" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M10 13.5 H25 C28 13.5 29.8 16.5 29.2 21.5 C28.8 24.8 26.5 26.8 24.2 26 C22.5 25.4 21.5 23.2 20.5 22.2 H14.5 C13.5 23.2 12.5 25.4 10.8 26 C8.5 26.8 6.2 24.8 5.8 21.5 C5.2 16.5 7 13.5 10 13.5 Z" fill="#c4b5fd" stroke="#4c1d95" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M11.5 16.8 V20.8 M9.5 18.8 H13.5" stroke="#1e1b4b" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="22.5" cy="17.2" r="1.35" fill="${isPtr ? '#fde047' : '#f472b6'}"/>
    <circle cx="25" cy="19.5" r="1.35" fill="#38bdf8"/>
    <circle cx="20.2" cy="19.5" r="1.35" fill="#4ade80"/>
  `,
  mini_dino: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M10.5 13 C10.5 8.5 15 7 20 8 C24.5 9 27 12.5 26.5 17.5 C26 22.5 23.5 27.5 18 27.5 C12.5 27.5 9.5 24 9.5 19.5 C9.5 17.5 10.5 15.5 10.5 13 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.6"/>
    <path d="M24 10 L27.5 9.5 L26 13 M25.8 14.5 L29 15 L26.5 17.8" fill="#fde047" stroke="#14532d" stroke-width="1.1" stroke-linejoin="round"/>
    <ellipse cx="17.5" cy="23" rx="5.2" ry="3.8" fill="#dcfce7"/>
    <circle cx="14.6" cy="14.5" r="1.45" fill="#0f172a"/>
    <circle cx="14.1" cy="14" r="0.45" fill="#fff"/>
    <ellipse cx="12.2" cy="17.2" rx="1.6" ry="0.9" fill="#fb7185" opacity="0.65"/>
    <path d="M15.5 17.5 Q18 19.2 20.2 17.2" stroke="${isPtr ? '#e11d48' : '#14532d'}" stroke-width="1.3" stroke-linecap="round"/>
  `,
  buddy_robot: (isPtr) => `
    <path d="M2 2 L11 5.8 L6.2 11.2 Z" fill="#22d3ee" stroke="#164e63" stroke-width="1.3" stroke-linejoin="round"/>
    <line x1="18" y1="6.5" x2="18" y2="10.2" stroke="#38bdf8" stroke-width="1.8"/>
    <circle cx="18" cy="5.5" r="2" fill="${isPtr ? '#f43f5e' : '#f472b6'}" stroke="#831843" stroke-width="1"/>
    <rect x="8.8" y="10.5" width="18.4" height="16.2" rx="6.5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
    <rect x="11.2" y="13.2" width="13.6" height="10.8" rx="4.5" fill="#1e293b"/>
    <circle cx="15" cy="18.2" r="2.1" fill="#22d3ee"/>
    <circle cx="21" cy="18.2" r="2.1" fill="#22d3ee"/>
    <circle cx="14.4" cy="17.6" r="0.65" fill="#fff"/>
    <circle cx="20.4" cy="17.6" r="0.65" fill="#fff"/>
    <path d="M16.5 21.5 Q18 22.8 19.5 21.5" stroke="#f472b6" stroke-width="1.3" stroke-linecap="round"/>
  `,
  kawaii_fox: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M9.5 13 L9 5.5 L15.5 10 L20.5 10 L27 5.5 L26.5 13 C29 16.5 27.5 23 18 28 C8.5 23 7 16.5 9.5 13 Z" fill="#f97316" stroke="#7c2d12" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M10.8 8 L14 10.6 L10.8 11.8Z" fill="#fef3c7"/>
    <path d="M25.2 8 L22 10.6 L25.2 11.8Z" fill="#fef3c7"/>
    <path d="M9.5 18.8 C12.5 19.5 15.5 20.5 18 27.2 C20.5 20.5 23.5 19.5 26.5 18.8 C25 23.2 21.5 26.5 18 27.6 C14.5 26.5 11 23.2 9.5 18.8Z" fill="#fffbeb"/>
    <circle cx="14.5" cy="17.5" r="1.4" fill="#1e1b4b"/>
    <circle cx="21.5" cy="17.5" r="1.4" fill="#1e1b4b"/>
    <circle cx="18" cy="21" r="1.4" fill="#1e1b4b"/>
    <polygon points="18,11.8 19.6,13.6 18,15.4 16.4,13.6" fill="${isPtr ? '#fde047' : '#34d399'}"/>
  `,
  baby_dragon: (isPtr) => `
    <path d="M2 2 L11.5 5.5 L6.5 11.5 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M12 10 L10 5.5 L14.5 8.5 M24 10 L26 5.5 L21.5 8.5" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="18" cy="18.8" rx="9" ry="8.2" fill="#10b981" stroke="#064e3b" stroke-width="1.6"/>
    <ellipse cx="18" cy="22.8" rx="5.5" ry="3.5" fill="#fef08a"/>
    <circle cx="14.5" cy="17.2" r="1.5" fill="#0f172a"/>
    <circle cx="21.5" cy="17.2" r="1.5" fill="#0f172a"/>
    <circle cx="14.1" cy="16.7" r="0.5" fill="#fff"/>
    <circle cx="21.1" cy="16.7" r="0.5" fill="#fff"/>
    <ellipse cx="11.8" cy="19.8" rx="1.6" ry="0.95" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="24.2" cy="19.8" rx="1.6" ry="0.95" fill="#fb7185" opacity="0.7"/>
    <circle cx="18" cy="12" r="${isPtr ? 2.2 : 1.7}" fill="#fde047" stroke="#b45309" stroke-width="1"/>
  `
};

export const CUTE_CURSORS_CATALOG = [
  // ── GROUP 1: THÚ CƯNG SIÊU CUTE (5) ──
  {
    id: 'kitty_mochi',
    number: 1,
    category: 'pets',
    name: 'Mèo Mochi Hồng',
    englishName: 'Pink Mochi Kitty',
    emoji: '🐱',
    badge: 'Bán chạy #1',
    description: 'Bé mèo trắng má hồng mũm mĩm nháy mắt tim khi rê chuột vào nút bấm.',
    accentColor: '#f472b6',
    secondaryColor: '#fbcfe8',
    glowColor: 'rgba(244, 114, 182, 0.55)',
    hotspot: [2, 2],
    particles: ['🐾', '💖', '✨']
  },
  {
    id: 'cat_paw_pink',
    number: 2,
    category: 'pets',
    name: 'Bàn Chân Mèo Hồng',
    englishName: 'Fluffy Cat Paw',
    emoji: '🐾',
    badge: 'Cưng xỉu',
    description: 'Đệm chân mèo màu hồng phấn hình trái tim mềm mại, bấm chuột bung dấu chân.',
    accentColor: '#fb7185',
    secondaryColor: '#ffe4ef',
    glowColor: 'rgba(251, 113, 133, 0.55)',
    hotspot: [2, 2],
    particles: ['🐾', '🌸', '💗']
  },
  {
    id: 'corgi_chubby',
    number: 3,
    category: 'pets',
    name: 'Cún Corgi Mập Ú',
    englishName: 'Chubby Corgi',
    emoji: '🐶',
    badge: 'Năng lượng',
    description: 'Cún Corgi vàng tươi tai vểnh lè lưỡi vui vẻ, mang cảm giác hào hứng khi học.',
    accentColor: '#f59e0b',
    secondaryColor: '#fde68a',
    glowColor: 'rgba(245, 158, 11, 0.52)',
    hotspot: [2, 2],
    particles: ['🐶', '💛', '🦴']
  },
  {
    id: 'bunny_berry',
    number: 4,
    category: 'pets',
    name: 'Thỏ Bông Tai Dài',
    englishName: 'Berry Bunny',
    emoji: '🐰',
    badge: 'Dịu ngọt',
    description: 'Bé thỏ trắng tai hồng cài nơ dâu tây siêu đáng yêu với hiệu ứng hạt dâu.',
    accentColor: '#fb7185',
    secondaryColor: '#fecdd3',
    glowColor: 'rgba(251, 113, 133, 0.5)',
    hotspot: [2, 2],
    particles: ['🐰', '🍓', '✨']
  },
  {
    id: 'panda_bamboo',
    number: 5,
    category: 'pets',
    name: 'Gấu Trúc Nhai Trúc',
    englishName: 'Bamboo Panda',
    emoji: '🐼',
    badge: 'Song ngữ',
    description: 'Gấu trúc tròn vo ôm lá trúc xanh tươi — cực hợp khi học Tiếng Trung & HSK.',
    accentColor: '#4ade80',
    secondaryColor: '#bbf7d0',
    glowColor: 'rgba(74, 222, 128, 0.5)',
    hotspot: [2, 2],
    particles: ['🐼', '🎋', '💚']
  },

  // ── GROUP 2: PHÉP THUẬT & KỲ LÂN (5) ──
  {
    id: 'unicorn_rainbow',
    number: 6,
    category: 'magic',
    name: 'Kỳ Lân Cầu Vồng',
    englishName: 'Rainbow Unicorn',
    emoji: '🦄',
    badge: 'Biểu tượng',
    description: 'Linh vật Kỳ Lân sừng vàng bờm cầu vồng rắc bụi sao phép thuật mỗi cú chạm.',
    accentColor: '#c084fc',
    secondaryColor: '#f472b6',
    glowColor: 'rgba(192, 132, 252, 0.58)',
    hotspot: [2, 2],
    particles: ['🦄', '🌈', '⭐']
  },
  {
    id: 'magic_wand_star',
    number: 7,
    category: 'magic',
    name: 'Đũa Thần Sao Băng',
    englishName: 'Star Magic Wand',
    emoji: '🪄',
    badge: 'Phép thuật',
    description: 'Đũa phép ngôi sao vàng lấp lánh vẽ dải ngân hà bụi sao theo từng nét di chuột.',
    accentColor: '#facc15',
    secondaryColor: '#f472b6',
    glowColor: 'rgba(250, 204, 21, 0.58)',
    hotspot: [11, 2],
    particles: ['🪄', '✨', '🌟']
  },
  {
    id: 'cloud_rainbow',
    number: 8,
    category: 'magic',
    name: 'Đám Mây Cầu Vồng',
    englishName: 'Rainbow Cloud',
    emoji: '☁️',
    badge: 'Mơ mộng',
    description: 'Đám mây trắng mỉm cười đội vòm cầu vồng 3 sắc êm ái, dịu mắt cả ngày dài.',
    accentColor: '#38bdf8',
    secondaryColor: '#fde047',
    glowColor: 'rgba(56, 189, 248, 0.52)',
    hotspot: [2, 2],
    particles: ['☁️', '🌈', '💫']
  },
  {
    id: 'angel_wing',
    number: 9,
    category: 'magic',
    name: 'Cánh Thiên Thần Hồng',
    englishName: 'Angel Wing',
    emoji: '🪽',
    badge: 'Thanh thoát',
    description: 'Đôi cánh lông vũ hồng ngọc đội vòng hào quang vàng dịu nhẹ khi lướt web.',
    accentColor: '#f472b6',
    secondaryColor: '#fde047',
    glowColor: 'rgba(244, 114, 182, 0.52)',
    hotspot: [3, 4],
    particles: ['🪽', '✨', '💛']
  },
  {
    id: 'moon_crystal',
    number: 10,
    category: 'magic',
    name: 'Pha Lê Ánh Trăng',
    englishName: 'Moon Crystal',
    emoji: '🌙',
    badge: 'Huyền ảo',
    description: 'Trăng lưỡi liềm vàng ôm viên pha lê tím cực hợp giao diện Cosmic Dark.',
    accentColor: '#a855f7',
    secondaryColor: '#fde047',
    glowColor: 'rgba(168, 85, 247, 0.56)',
    hotspot: [2, 2],
    particles: ['🌙', '💎', '💜']
  },

  // ── GROUP 3: ẨM THỰC & ĐỒ NGỌT KAWAII (5) ──
  {
    id: 'boba_milk_tea',
    number: 11,
    category: 'sweets',
    name: 'Trà Sữa Trân Châu',
    englishName: 'Kawaii Boba Tea',
    emoji: '🧋',
    badge: 'Hot Trend',
    description: 'Ly trà sữa mặt cười ống hút hồng đầy ắp trân châu đường đen siêu dễ thương.',
    accentColor: '#f59e0b',
    secondaryColor: '#f472b6',
    glowColor: 'rgba(245, 158, 11, 0.52)',
    hotspot: [6, 2],
    particles: ['🧋', '🤎', '✨']
  },
  {
    id: 'strawberry_icecream',
    number: 12,
    category: 'sweets',
    name: 'Kem Ốc Quế Dâu',
    englishName: 'Strawberry Cone',
    emoji: '🍦',
    badge: 'Mát lạnh',
    description: 'Ốc quế giòn rụm kèm kem dâu tươi gắn trái cherry đỏ mọng siêu ngọt ngào.',
    accentColor: '#f472b6',
    secondaryColor: '#fbbf24',
    glowColor: 'rgba(244, 114, 182, 0.5)',
    hotspot: [2, 2],
    particles: ['🍦', '🍓', '💗']
  },
  {
    id: 'pink_donut',
    number: 13,
    category: 'sweets',
    name: 'Bánh Donut Sốt Dâu',
    englishName: 'Pink Glaze Donut',
    emoji: '🍩',
    badge: 'Ngọt ngào',
    description: 'Bánh donut phủ sốt dâu hồng rắc cốm ngũ sắc vui mắt mỗi lần nhấp chuột.',
    accentColor: '#ec4899',
    secondaryColor: '#fde047',
    glowColor: 'rgba(236, 72, 153, 0.55)',
    hotspot: [2, 2],
    particles: ['🍩', '🍬', '💖']
  },
  {
    id: 'mint_macaron',
    number: 14,
    category: 'sweets',
    name: 'Bánh Macaron Bạc Hà',
    englishName: 'Mint Macaron',
    emoji: '🧁',
    badge: 'Pastel',
    description: 'Bánh macaron xanh bạc hà kem vani phong cách tiệm bánh Paris dịu nhẹ.',
    accentColor: '#34d399',
    secondaryColor: '#a7f3d0',
    glowColor: 'rgba(52, 211, 153, 0.52)',
    hotspot: [2, 2],
    particles: ['🧁', '💚', '✨']
  },
  {
    id: 'chubby_strawberry',
    number: 15,
    category: 'sweets',
    name: 'Dâu Tây Mũm Mĩm',
    englishName: 'Chubby Strawberry',
    emoji: '🍓',
    badge: 'Tươi tắn',
    description: 'Quả dâu tây đỏ hồng tròn trĩnh đội lá xanh mỉm cười rạng rỡ đầy sức sống.',
    accentColor: '#f43f5e',
    secondaryColor: '#4ade80',
    glowColor: 'rgba(244, 63, 94, 0.55)',
    hotspot: [2, 2],
    particles: ['🍓', '❤️', '🌿']
  },

  // ── GROUP 4: THIÊN NHIÊN & MÙA LỄ HỘI (5) ──
  {
    id: 'sakura_blossom',
    number: 16,
    category: 'nature',
    name: 'Hoa Anh Đào Rơi',
    englishName: 'Sakura Blossom',
    emoji: '🌸',
    badge: 'Tinh tế',
    description: 'Bông hoa anh đào 5 cánh nhụy vàng tung cánh hoa mềm mại theo con trỏ.',
    accentColor: '#f472b6',
    secondaryColor: '#fbcfe8',
    glowColor: 'rgba(244, 114, 182, 0.55)',
    hotspot: [2, 2],
    particles: ['🌸', '🩷', '✨']
  },
  {
    id: 'cyan_butterfly',
    number: 17,
    category: 'nature',
    name: 'Bướm Ngọc Lam 3D',
    englishName: 'Crystal Butterfly',
    emoji: '🦋',
    badge: 'Lấp lánh',
    description: 'Chú bướm pha lê xanh ngọc lam viền tím rực sáng mỗi khi lướt qua thẻ từ vựng.',
    accentColor: '#38bdf8',
    secondaryColor: '#c084fc',
    glowColor: 'rgba(56, 189, 248, 0.56)',
    hotspot: [2, 2],
    particles: ['🦋', '🩵', '✨']
  },
  {
    id: 'lucky_clover',
    number: 18,
    category: 'nature',
    name: 'Cỏ 4 Lá May Mắn',
    englishName: 'Lucky Clover',
    emoji: '🍀',
    badge: 'Điểm 10',
    description: 'Cỏ 4 lá ngọc lục bảo đem lại may mắn và điểm tối đa trong mọi bài thi Quiz.',
    accentColor: '#22c55e',
    secondaryColor: '#fde047',
    glowColor: 'rgba(34, 197, 94, 0.52)',
    hotspot: [2, 2],
    particles: ['🍀', '💚', '🌟']
  },
  {
    id: 'reindeer_noel',
    number: 19,
    category: 'nature',
    name: 'Tuần Lộc Mũi Đỏ Noel',
    englishName: 'Rudolph Reindeer',
    emoji: '🦌',
    badge: 'Mùa Lễ Hội',
    description: 'Tuần lộc Rudolph mũi đỏ phát sáng đồng bộ hoàn hảo với chủ đề Giáng Sinh Noel.',
    accentColor: '#ef4444',
    secondaryColor: '#22c55e',
    glowColor: 'rgba(239, 68, 68, 0.55)',
    hotspot: [2, 2],
    particles: ['🦌', '🎄', '❄️']
  },
  {
    id: 'crystal_snowflake',
    number: 20,
    category: 'nature',
    name: 'Bông Tuyết Pha Lê',
    englishName: 'Ice Snowflake',
    emoji: '❄️',
    badge: 'Mùa Đông',
    description: 'Tinh thể bông tuyết 6 cánh mặt cười xanh băng long lanh tinh khiết.',
    accentColor: '#7dd3fc',
    secondaryColor: '#e0f2fe',
    glowColor: 'rgba(125, 211, 252, 0.56)',
    hotspot: [2, 2],
    particles: ['❄️', '🩵', '✨']
  },

  // ── GROUP 5: HỌC VIỆN & VŨ TRỤ 3D (5) ──
  {
    id: 'mini_rocket',
    number: 21,
    category: 'academy',
    name: 'Tên Lửa Vũ Trụ Mini',
    englishName: 'Mini Space Rocket',
    emoji: '🚀',
    badge: 'Siêu tốc',
    description: 'Tên lửa mini nghiêng 45° mũi nhọn chính xác tuyệt đối, bùng lửa sao khi click.',
    accentColor: '#f43f5e',
    secondaryColor: '#38bdf8',
    glowColor: 'rgba(244, 63, 94, 0.56)',
    hotspot: [3, 3],
    particles: ['🚀', '🔥', '⭐']
  },
  {
    id: 'tiny_astronaut',
    number: 22,
    category: 'academy',
    name: 'Phi Hành Gia Nhí',
    englishName: 'Tiny Astronaut',
    emoji: '👨‍🚀',
    badge: 'Khám phá',
    description: 'Mũ phi hành gia nhí kính ngân hà cùng ăng-ten sao khám phá bầu trời tri thức.',
    accentColor: '#38bdf8',
    secondaryColor: '#fde047',
    glowColor: 'rgba(56, 189, 248, 0.55)',
    hotspot: [2, 2],
    particles: ['🪐', '✨', '🌟']
  },
  {
    id: 'rainbow_pencil',
    number: 23,
    category: 'academy',
    name: 'Bút Chì Cầu Vồng',
    englishName: 'Rainbow Pencil',
    emoji: '✏️',
    badge: 'Học tập',
    description: 'Cây bút chì cầu vồng ngòi nhọn cực chuẩn để làm bài tập & tập viết chữ Hán.',
    accentColor: '#f472b6',
    secondaryColor: '#fde047',
    glowColor: 'rgba(244, 114, 182, 0.52)',
    hotspot: [2, 2],
    particles: ['✏️', '🌈', '💡']
  },
  {
    id: 'star_scholar',
    number: 24,
    category: 'academy',
    name: 'Ngôi Sao Tri Thức',
    englishName: 'Scholar Star',
    emoji: '⭐',
    badge: 'Xuất sắc',
    description: 'Ngôi sao vàng tươi đội mũ cử nhân truyền cảm hứng đạt điểm 100% mọi vòng thi.',
    accentColor: '#facc15',
    secondaryColor: '#818cf8',
    glowColor: 'rgba(250, 204, 21, 0.58)',
    hotspot: [2, 2],
    particles: ['⭐', '🎓', '✨']
  },
  {
    id: 'royal_crown',
    number: 25,
    category: 'academy',
    name: 'Vương Miện Hoàng Gia',
    englishName: 'Royal Crown',
    emoji: '👑',
    badge: 'VIP Admin',
    description: 'Vương miện vàng nạm ruby & sapphire sang trọng — chuẩn phong thái Quản Trị Viên.',
    accentColor: '#facc15',
    secondaryColor: '#f43f5e',
    glowColor: 'rgba(250, 204, 21, 0.6)',
    hotspot: [2, 2],
    particles: ['👑', '💎', '✨']
  },

  // ── GROUP 6: GAME THỦ & THẦN THÚ ĐÁNG YÊU (5) ──
  {
    id: 'pastel_gamepad',
    number: 26,
    category: 'gamer',
    name: 'Tay Cầm Game Pastel',
    englishName: 'Pastel Gamepad',
    emoji: '🎮',
    badge: 'Đấu trường',
    description: 'Tay cầm chơi game tím pastel phát sáng phím bấm — cực đã khi chơi 8 Siêu Game 3D.',
    accentColor: '#a78bfa',
    secondaryColor: '#38bdf8',
    glowColor: 'rgba(167, 139, 250, 0.56)',
    hotspot: [2, 2],
    particles: ['🎮', '💜', '⚡']
  },
  {
    id: 'mini_dino',
    number: 27,
    category: 'gamer',
    name: 'Khủng Long Xanh Nhí',
    englishName: 'Baby Green Dino',
    emoji: '🦖',
    badge: 'Dino Game',
    description: 'Bé khủng long xanh bụng kem siêu lém lỉnh — cặp bài trùng với Đấu Trường Khủng Long.',
    accentColor: '#4ade80',
    secondaryColor: '#fde047',
    glowColor: 'rgba(74, 222, 128, 0.54)',
    hotspot: [2, 2],
    particles: ['🦖', '💚', '⭐']
  },
  {
    id: 'buddy_robot',
    number: 28,
    category: 'gamer',
    name: 'Robot Bạn Thân AI',
    englishName: 'AI Buddy Bot',
    emoji: '🤖',
    badge: 'Siêu AI',
    description: 'Chú robot mắt xanh ngọc ăng-ten trái tim đồng bộ cùng Gia Sư AI Song Ngữ.',
    accentColor: '#22d3ee',
    secondaryColor: '#f472b6',
    glowColor: 'rgba(34, 211, 238, 0.58)',
    hotspot: [2, 2],
    particles: ['🤖', '🩵', '⚡']
  },
  {
    id: 'kawaii_fox',
    number: 29,
    category: 'gamer',
    name: 'Cáo Nhí Cửu Vĩ',
    englishName: 'Kawaii Spirit Fox',
    emoji: '🦊',
    badge: 'Tinh anh',
    description: 'Bé cáo cam má trắng gắn ngọc bích trên trán mang nét thần thoại siêu đáng yêu.',
    accentColor: '#f97316',
    secondaryColor: '#34d399',
    glowColor: 'rgba(249, 115, 22, 0.54)',
    hotspot: [2, 2],
    particles: ['🦊', '🧡', '✨']
  },
  {
    id: 'baby_dragon',
    number: 30,
    category: 'gamer',
    name: 'Rồng Con Hạt Tiêu',
    englishName: 'Jade Baby Dragon',
    emoji: '🐉',
    badge: 'Di sản VN',
    description: 'Rồng con ngọc bích ngậm châu vàng đồng điệu cùng họa tiết Rồng Thời Lý Việt Nam.',
    accentColor: '#10b981',
    secondaryColor: '#facc15',
    glowColor: 'rgba(16, 185, 129, 0.56)',
    hotspot: [2, 2],
    particles: ['🐉', '✨', '💛']
  }
];

export const VALID_CUTE_CURSOR_IDS = new Set(CUTE_CURSORS_CATALOG.map((c) => c.id));
const CURSOR_BY_ID = new Map(CUTE_CURSORS_CATALOG.map((c) => [c.id, c]));

export function resolveCuteCursor(id) {
  const key = String(id || '').trim();
  return CURSOR_BY_ID.get(key) || CURSOR_BY_ID.get(DEFAULT_CUTE_CURSOR_ID) || CUTE_CURSORS_CATALOG[0];
}

export function getCursorPixelSize(sizeId = 'md') {
  const found = CUTE_CURSOR_SIZES.find((s) => s.id === sizeId);
  return found ? found.px : 32;
}

export function getCuteCursorSvgMarkup(cursorOrId, { mode = 'default', size = 32 } = {}) {
  const cursor = typeof cursorOrId === 'string' ? resolveCuteCursor(cursorOrId) : (cursorOrId || resolveCuteCursor(DEFAULT_CUTE_CURSOR_ID));
  const renderer = SVG_ART[cursor.id] || SVG_ART[DEFAULT_CUTE_CURSOR_ID];
  const isPointer = mode === 'pointer';
  return wrapSvg(renderer(isPointer), size, {
    hoverGlow: cursor.accentColor,
    isPointer
  });
}

export function buildCuteCursorDataUri(cursorOrId, { mode = 'default', size = 32 } = {}) {
  const svg = getCuteCursorSvgMarkup(cursorOrId, { mode, size })
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function getScaledHotspot(cursorOrId, sizePx = 32) {
  const cursor = typeof cursorOrId === 'string' ? resolveCuteCursor(cursorOrId) : cursorOrId;
  const [hx = 2, hy = 2] = Array.isArray(cursor?.hotspot) ? cursor.hotspot : [2, 2];
  const scale = sizePx / 32;
  return [
    Math.max(0, Math.min(sizePx - 1, Math.round(hx * scale))),
    Math.max(0, Math.min(sizePx - 1, Math.round(hy * scale)))
  ];
}

export function sanitizeCuteCursorConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const defaultCursorId = VALID_CUTE_CURSOR_IDS.has(String(src.defaultCursorId || '').trim())
    ? String(src.defaultCursorId).trim()
    : DEFAULT_CUTE_CURSOR_ID;
  const size = ['sm', 'md', 'lg'].includes(src.size) ? src.size : 'md';
  const trailDensity = ['soft', 'medium', 'rich'].includes(src.trailDensity) ? src.trailDensity : 'soft';

  const rawDisabled = Array.isArray(src.disabledCursorIds) ? src.disabledCursorIds : [];
  const disabledSet = new Set(
    rawDisabled
      .map((id) => String(id || '').trim())
      .filter((id) => VALID_CUTE_CURSOR_IDS.has(id) && id !== defaultCursorId)
  );
  // Guarantee at least 1 cursor always remains enabled
  if (disabledSet.size >= CUTE_CURSORS_CATALOG.length) {
    disabledSet.delete(defaultCursorId);
  }

  const rawFeatured = Array.isArray(src.featuredCursorIds)
    ? src.featuredCursorIds
    : DEFAULT_CUTE_CURSOR_CONFIG.featuredCursorIds;
  const featuredCursorIds = Array.from(
    new Set(rawFeatured.map((id) => String(id || '').trim()).filter((id) => VALID_CUTE_CURSOR_IDS.has(id)))
  ).slice(0, 12);

  const rawRoles = src.roleDefaultCursors && typeof src.roleDefaultCursors === 'object' ? src.roleDefaultCursors : {};
  const roleDefaultCursors = {
    student: VALID_CUTE_CURSOR_IDS.has(rawRoles.student) ? rawRoles.student : defaultCursorId,
    parent: VALID_CUTE_CURSOR_IDS.has(rawRoles.parent) ? rawRoles.parent : 'sakura_blossom',
    admin: VALID_CUTE_CURSOR_IDS.has(rawRoles.admin) ? rawRoles.admin : 'royal_crown'
  };

  return {
    enabled: src.enabled !== false,
    defaultCursorId,
    forceGlobalCursor: Boolean(src.forceGlobalCursor),
    allowUserCustomization: src.allowUserCustomization !== false,
    size,
    trailEnabled: src.trailEnabled !== false,
    trailDensity,
    clickBurstEnabled: src.clickBurstEnabled !== false,
    hoverGlowEnabled: src.hoverGlowEnabled !== false,
    applyOnAdminPanel: src.applyOnAdminPanel !== false,
    disabledCursorIds: Array.from(disabledSet),
    featuredCursorIds,
    roleDefaultCursors
  };
}
