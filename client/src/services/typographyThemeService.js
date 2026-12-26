/**
 * typographyThemeService.js — Ultra-Luxury Native Vietnamese Typography System (v103)
 * - 6 curated 100%-Vietnamese-native font pairings applied globally via `html[data-font-preset]`
 * - 6 refined Vietnamese font presets for the locked Live Broadcast Marquee Banner
 * - Zero fallback to non-Vietnamese Latin fonts (`Outfit`), zero diacritic clipping or stroke blobbing
 */

export const FONT_PRESET_EVENT = 'kids-font-preset-changed';
export const USER_FONT_STORAGE_KEY = 'kids_font_preset_user_v103';
export const DEFAULT_SYSTEM_FONT_PRESET = 'vietnam_luxury';

export const SYSTEM_FONT_PRESETS = Object.freeze([
  {
    id: 'vietnam_luxury',
    icon: '✨',
    name: 'Ngọc Việt Hiện Đại',
    fontsLabel: 'Bricolage Grotesque + Be Vietnam Pro',
    preview: 'Học Viện Song Ngữ — Sắc nét từng dấu tiếng Việt',
    desc: 'Tiêu đề nghệ thuật hiện đại kết hợp thân chữ Be Vietnam Pro chuẩn mực'
  },
  {
    id: 'royal_editorial',
    icon: '👑',
    name: 'Hoàng Gia Cổ Việt',
    fontsLabel: 'Playfair Display + Lora',
    preview: 'Tinh hoa học thuật — Thanh lịch sang trọng',
    desc: 'Phong cách báo chí & học viện hoàng gia có chân mềm mại, tôn dấu tiếng Việt'
  },
  {
    id: 'kawaii_silk',
    icon: '🌸',
    name: 'Lụa Mềm Dễ Thương',
    fontsLabel: 'Quicksand + Nunito',
    preview: 'Êm dịu bo tròn — Thân thiện cho mọi lứa tuổi',
    desc: 'Nét bo tròn thanh thoát, dịu mắt và cực dễ thương cho góc học tập & game'
  },
  {
    id: 'crystal_clean',
    icon: '💎',
    name: 'Pha Lê Siêu Dễ Đọc',
    fontsLabel: 'Lexend + Be Vietnam Pro',
    preview: 'Thoáng mắt tối đa — Học lâu không mỏi',
    desc: 'Thiết kế khoa học giãn nhịp chữ chuẩn xác giúp đọc đề thi & bài dài siêu êm'
  },
  {
    id: 'modern_pro',
    icon: '⚡',
    name: 'Be Vietnam Chuẩn Mực',
    fontsLabel: 'Be Vietnam Pro Full Stack',
    preview: 'Tối giản sắc sảo — Chuẩn thiết kế Việt Nam',
    desc: 'Đồng nhất toàn hệ thống bằng bộ font thiết kế riêng cho chữ Quốc ngữ Việt Nam'
  },
  {
    id: 'calligraphy_zen',
    icon: '🪷',
    name: 'Thư Pháp Học Viện',
    fontsLabel: 'Lora + Be Vietnam Pro',
    preview: 'Nhã nhặn, sâu lắng & đầy cảm hứng đọc sách',
    desc: 'Tiêu đề serif ấm áp hài hòa với thân chữ hiện đại rõ nét trên mọi màn hình'
  }
]);

export const VALID_SYSTEM_FONT_PRESETS = new Set(SYSTEM_FONT_PRESETS.map((p) => p.id));

export const BANNER_FONT_PRESETS = Object.freeze([
  { id: 'vietnam_modern', label: '✨ Be Vietnam Pro — Chuẩn dấu sắc nét' },
  { id: 'bricolage_luxe', label: '🌟 Bricolage Grotesque — Hiện đại sang chảnh' },
  { id: 'editorial_serif', label: '👑 Playfair Display — Hoàng gia cổ điển' },
  { id: 'lora_royal', label: '🪷 Lora — Thanh lịch mềm mại' },
  { id: 'kawaii_rounded', label: '🌸 Quicksand & Nunito — Bo tròn dễ thương' },
  { id: 'lexend_crystal', label: '💎 Lexend — Pha lê thoáng mắt dễ đọc' }
]);

export const VALID_BANNER_FONT_IDS = new Set(BANNER_FONT_PRESETS.map((p) => p.id));

export function resolveSystemFontPreset(id) {
  const clean = String(id || '').trim();
  return VALID_SYSTEM_FONT_PRESETS.has(clean) ? clean : DEFAULT_SYSTEM_FONT_PRESET;
}

export function resolveBannerFontId(id) {
  const clean = String(id || '').trim();
  return VALID_BANNER_FONT_IDS.has(clean) ? clean : 'vietnam_modern';
}

export function getSavedUserFontPreset() {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.localStorage.getItem(USER_FONT_STORAGE_KEY);
    return raw && VALID_SYSTEM_FONT_PRESETS.has(raw) ? raw : '';
  } catch {
    return '';
  }
}

export function getActiveFontPreset(serverDefault = DEFAULT_SYSTEM_FONT_PRESET) {
  const userPick = getSavedUserFontPreset();
  if (userPick) return userPick;
  return resolveSystemFontPreset(serverDefault);
}

export function applyTypographyPresetToDocument(presetId, { persistUser = false } = {}) {
  const resolved = resolveSystemFontPreset(presetId);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.fontPreset = resolved;
  }
  if (persistUser && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(USER_FONT_STORAGE_KEY, resolved);
    } catch { }
  }
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(FONT_PRESET_EVENT, { detail: { presetId: resolved } }));
    } catch { }
  }
  return resolved;
}

export function clearUserFontOverride(serverDefault = DEFAULT_SYSTEM_FONT_PRESET) {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(USER_FONT_STORAGE_KEY);
    } catch { }
  }
  return applyTypographyPresetToDocument(serverDefault, { persistUser: false });
}

export function subscribeFontPreset(cb) {
  if (typeof window === 'undefined' || typeof cb !== 'function') return () => {};
  const handler = (ev) => cb(resolveSystemFontPreset(ev?.detail?.presetId));
  window.addEventListener(FONT_PRESET_EVENT, handler);
  return () => window.removeEventListener(FONT_PRESET_EVENT, handler);
}
