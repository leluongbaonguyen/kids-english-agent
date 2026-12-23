/**
 * themeEngine.js — Cosmic Dark-Only Flagship Theme Manager
 *
 * Daylight / light theme has been removed permanently per user requirement.
 * All devices are locked to Cosmic Dark Mode (`data-theme="cosmic"`),
 * paired with Admin-managed 20 static Kawaii dark backdrops.
 */

export const THEME_STORAGE_KEY = 'kids_ui_theme_v20';
export const THEME_CHANGED_EVENT = 'kids-ui-theme-changed';

export const UI_THEMES = {
  cosmic: {
    id: 'cosmic',
    label: 'Cosmic Dark',
    icon: '🌌',
    themeColor: '#0b071c'
  }
};

export function getSavedUiTheme() {
  return 'cosmic';
}

export function applyUiTheme(_themeId = 'cosmic', persist = true) {
  const safeTheme = 'cosmic';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = safeTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', UI_THEMES.cosmic.themeColor);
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
  return applyUiTheme('cosmic', true);
}

export function subscribeUiTheme(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback('cosmic');
  window.addEventListener(THEME_CHANGED_EVENT, handler);
  return () => window.removeEventListener(THEME_CHANGED_EVENT, handler);
}
