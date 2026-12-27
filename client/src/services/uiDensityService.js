/**
 * uiDensityService.js — System-Wide Eye-Friendly Compact & Decluttered Layout Controller (V107.0)
 *
 * Default: 'compact' — Shrinks oversized cards, paddings, headers & buttons across the ENTIRE app
 * to a comfortable, crisp eye-level scale and hides rarely-used decorative/secondary layout blocks
 * (while keeping 100% of learning features accessible on demand).
 *
 * Users can toggle between 'compact' (Gọn Vừa Mắt) and 'full' (Đầy Đủ Rộng) in 1 click inside Header → Tiện Ích.
 */

export const UI_DENSITY_STORAGE_KEY = 'kids_ui_density_mode_v107';
export const UI_DENSITY_EVENT = 'kids-ui-density-updated';
export const DEFAULT_UI_DENSITY = 'compact';

export const UI_DENSITY_OPTIONS = [
  {
    id: 'compact',
    label: 'Gọn Vừa Mắt',
    fullLabel: 'Gọn Vừa Mắt • Ẩn Rườm Rà (Mặc định)',
    icon: '🫧',
    desc: 'Thu nhỏ gọn các khung chức năng vừa tầm mắt nhìn, ẩn bớt widget/mô tả ít dùng để tập trung học.'
  },
  {
    id: 'full',
    label: 'Đầy Đủ Rộng',
    fullLabel: 'Hiển Thị Đầy Đủ & Chi Tiết',
    icon: '📐',
    desc: 'Mở rộng kích thước thẻ lớn hơn và hiện toàn bộ mô tả phụ trợ trên giao diện.'
  }
];

const VALID_MODES = new Set(UI_DENSITY_OPTIONS.map((o) => o.id));
let currentDensity = DEFAULT_UI_DENSITY;

export function sanitizeUiDensity(value) {
  const v = String(value || '').trim().toLowerCase();
  return VALID_MODES.has(v) ? v : DEFAULT_UI_DENSITY;
}

export function getSavedUiDensity() {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(UI_DENSITY_STORAGE_KEY);
      if (saved && VALID_MODES.has(saved)) {
        currentDensity = saved;
        return currentDensity;
      }
    } catch {}
  }
  return currentDensity || DEFAULT_UI_DENSITY;
}

export function applyUiDensityToDocument(mode, { persistUser = false, emit = true } = {}) {
  const clean = sanitizeUiDensity(mode);
  currentDensity = clean;

  if (persistUser && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(UI_DENSITY_STORAGE_KEY, clean);
    } catch {}
  }

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-ui-density', clean);
  }

  if (emit && typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(UI_DENSITY_EVENT, { detail: clean }));
    } catch {}
  }
  return clean;
}

export function subscribeUiDensity(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = (ev) => callback(sanitizeUiDensity(ev?.detail || getSavedUiDensity()));
  window.addEventListener(UI_DENSITY_EVENT, handler);
  return () => window.removeEventListener(UI_DENSITY_EVENT, handler);
}
