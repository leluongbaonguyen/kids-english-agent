/**
 * themeEngine.js — Soft Daylight Pearl Eye-Comfort Theme Manager (V40.0)
 *
 * All devices use the calibrated anti-glare Soft Daylight Pearl palette (`data-theme="daylight"`),
 * paired with Admin-managed 20 static eye-comfort pastel backdrops and 20 mystical 3D mascots.
 */

export const THEME_STORAGE_KEY = 'kids_ui_theme_v40';
export const THEME_CHANGED_EVENT = 'kids-ui-theme-changed';

export const UI_THEMES = {
  daylight: {
    id: 'daylight',
    label: 'Sáng Dịu Ngọc Trai',
    icon: '☀️',
    themeColor: '#f5f3ee'
  }
};

export function getSavedUiTheme() {
  return 'daylight';
}

export function applyUiTheme(_themeId = 'daylight', persist = true) {
  const safeTheme = 'daylight';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = safeTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', UI_THEMES.daylight.themeColor);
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
  return applyUiTheme('daylight', true);
}

export function subscribeUiTheme(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback('daylight');
  window.addEventListener(THEME_CHANGED_EVENT, handler);
  return () => window.removeEventListener(THEME_CHANGED_EVENT, handler);
}
