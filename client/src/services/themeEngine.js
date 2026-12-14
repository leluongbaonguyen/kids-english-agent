/**
 * themeEngine.js — Flagship Dual Theme Manager (Cosmic Night 3D <-> Daylight Paper Pro)
 */

export const THEME_STORAGE_KEY = 'kids_ui_theme_v20';
export const THEME_CHANGED_EVENT = 'kids-ui-theme-changed';

export const UI_THEMES = {
  cosmic: {
    id: 'cosmic',
    label: 'Cosmic 3D',
    icon: '🌌',
    themeColor: '#0b0817'
  },
  daylight: {
    id: 'daylight',
    label: 'Sáng Học Tập',
    icon: '☀️',
    themeColor: '#f6f3ff'
  }
};

export function getSavedUiTheme() {
  if (typeof window === 'undefined') return 'cosmic';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'daylight' || saved === 'cosmic') return saved;
  } catch {}
  return 'cosmic';
}

export function applyUiTheme(themeId = 'cosmic', persist = true) {
  const safeTheme = themeId === 'daylight' ? 'daylight' : 'cosmic';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = safeTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', UI_THEMES[safeTheme].themeColor);
    }
  }
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch {}
    try {
      window.dispatchEvent(new CustomEvent(THEME_CHANGED_EVENT, { detail: { theme: safeTheme } }));
    } catch {}
  }
  return safeTheme;
}

export function toggleUiTheme() {
  const next = getSavedUiTheme() === 'daylight' ? 'cosmic' : 'daylight';
  return applyUiTheme(next, true);
}

export function subscribeUiTheme(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = (ev) => callback(ev?.detail?.theme || getSavedUiTheme());
  window.addEventListener(THEME_CHANGED_EVENT, handler);
  return () => window.removeEventListener(THEME_CHANGED_EVENT, handler);
}
