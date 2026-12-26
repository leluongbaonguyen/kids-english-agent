/**
 * themeEngine.js — Dual-Mode Theme Manager (V41.0):
 *   - 'daylight': Sáng Dịu Ngọc Trai (Soft Daylight Pearl — anti-glare warm ivory & pastel)
 *   - 'cosmic':   Nền Tối Cosmic Cũ (Original Cosmic Dark Velvet — #0b071c deep galaxy)
 *
 * Zero-lag instant DOM attribute switching (`html[data-theme="daylight" | "cosmic"]`)
 * synced across all tabs, backdrops, headers, login screens, and Admin Studio.
 */

import { useState, useEffect, useCallback } from 'react';

export const THEME_STORAGE_KEY = 'kids_ui_theme_v41';
export const THEME_USER_OVERRIDE_KEY = 'kids_ui_theme_user_pinned_v41';
export const THEME_DARK_DEFAULT_MIGRATION_KEY = 'kids_ui_theme_dark_v61';
export const THEME_CHANGED_EVENT = 'kids-ui-theme-changed';
export const DEFAULT_UI_THEME = 'cosmic';

export const UI_THEMES = {
  daylight: {
    id: 'daylight',
    label: 'Sáng Dịu Ngọc Trai',
    shortLabel: 'Sáng Dịu',
    icon: '☀️',
    themeColor: '#f5f3ee',
    bgHex: '#f5f3ee',
    statusBarStyle: 'default'
  },
  cosmic: {
    id: 'cosmic',
    label: 'Nền Tối Cosmic',
    shortLabel: 'Nền Tối',
    icon: '🌌',
    themeColor: '#0b071c',
    bgHex: '#0b071c',
    statusBarStyle: 'black-translucent'
  }
};

export function sanitizeUiThemeId(raw, fallback = DEFAULT_UI_THEME) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'cosmic' || val === 'dark') return 'cosmic';
  if (val === 'daylight' || val === 'light') return 'daylight';
  return fallback === 'cosmic' ? 'cosmic' : 'daylight';
}

export function hasUserPinnedUiTheme() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(THEME_USER_OVERRIDE_KEY) === '1';
  } catch {
    return false;
  }
}

export function getSavedUiTheme() {
  if (typeof window === 'undefined') return DEFAULT_UI_THEME;
  try {
    if (window.localStorage.getItem(THEME_DARK_DEFAULT_MIGRATION_KEY) !== '1') {
      window.localStorage.setItem(THEME_STORAGE_KEY, DEFAULT_UI_THEME);
      window.localStorage.removeItem(THEME_USER_OVERRIDE_KEY);
      window.localStorage.setItem(THEME_DARK_DEFAULT_MIGRATION_KEY, '1');
      return DEFAULT_UI_THEME;
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'cosmic' || stored === 'daylight') return stored;
  } catch {}
  return DEFAULT_UI_THEME;
}

export function getActiveUiTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement?.dataset?.theme;
    if (attr === 'cosmic' || attr === 'daylight') return attr;
  }
  return getSavedUiTheme();
}

export function applyUiTheme(themeId = DEFAULT_UI_THEME, persist = true, { userInitiated = false } = {}) {
  const safeTheme = sanitizeUiThemeId(themeId, DEFAULT_UI_THEME);
  const metaCfg = UI_THEMES[safeTheme];

  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    if (root.dataset.theme !== safeTheme) {
      root.dataset.theme = safeTheme;
    }
    root.style.colorScheme = safeTheme === 'cosmic' ? 'dark' : 'light';

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', metaCfg.themeColor);
    }
    const statusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (statusBar) {
      statusBar.setAttribute('content', metaCfg.statusBarStyle);
    }
  }

  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
      if (userInitiated) {
        window.localStorage.setItem(THEME_USER_OVERRIDE_KEY, '1');
      }
    } catch {}
  }

  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(THEME_CHANGED_EVENT, { detail: { theme: safeTheme } }));
    } catch {}
  }
  return safeTheme;
}

/**
 * Applies Admin-published global default theme ONLY if the current device user
 * hasn't explicitly pinned their own preference via the toggle switch.
 */
export function syncSystemDefaultUiTheme(adminDefaultTheme) {
  if (!adminDefaultTheme) return getActiveUiTheme();
  if (hasUserPinnedUiTheme()) return getActiveUiTheme();
  return applyUiTheme(sanitizeUiThemeId(adminDefaultTheme), true, { userInitiated: false });
}

export function toggleUiTheme() {
  const current = getActiveUiTheme();
  const next = current === 'cosmic' ? 'daylight' : 'cosmic';
  return applyUiTheme(next, true, { userInitiated: true });
}

export function subscribeUiTheme(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = (ev) => {
    const next = sanitizeUiThemeId(ev?.detail?.theme || getActiveUiTheme());
    callback(next);
  };
  const onStorage = (ev) => {
    if (ev.key === THEME_STORAGE_KEY && ev.newValue) {
      const next = sanitizeUiThemeId(ev.newValue);
      applyUiTheme(next, false);
      callback(next);
    }
  };
  window.addEventListener(THEME_CHANGED_EVENT, handler);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_CHANGED_EVENT, handler);
    window.removeEventListener('storage', onStorage);
  };
}

export function useUiTheme() {
  const [theme, setThemeState] = useState(() => getActiveUiTheme());

  useEffect(() => {
    setThemeState(getActiveUiTheme());
    return subscribeUiTheme((next) => setThemeState(next));
  }, []);

  const setTheme = useCallback((nextId) => {
    const applied = applyUiTheme(nextId, true, { userInitiated: true });
    setThemeState(applied);
    return applied;
  }, []);

  const toggle = useCallback(() => {
    const applied = toggleUiTheme();
    setThemeState(applied);
    return applied;
  }, []);

  return {
    theme,
    isDark: theme === 'cosmic',
    isLight: theme === 'daylight',
    meta: UI_THEMES[theme] || UI_THEMES.cosmic,
    setTheme,
    toggleTheme: toggle
  };
}
