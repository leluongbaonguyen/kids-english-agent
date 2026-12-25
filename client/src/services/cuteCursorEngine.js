/**
 * CUTE CURSOR ENGINE — Runtime CSS Injection, User Preferences & Effective Policy Resolver
 * - Applies crisp OS-hardware-accelerated inline SVG cursors with 0ms input lag
 * - Enforces Admin live policy (enabled, forceGlobalCursor, allowUserCustomization, disabledCursorIds, roleDefaultCursors)
 * - Syncs user personal choice via localStorage & CustomEvent (`kids-cute-cursor-changed`)
 */

import {
  DEFAULT_CUTE_CURSOR_ID,
  DEFAULT_CUTE_CURSOR_CONFIG,
  VALID_CUTE_CURSOR_IDS,
  resolveCuteCursor,
  getCursorPixelSize,
  buildCuteCursorDataUri,
  getScaledHotspot,
  sanitizeCuteCursorConfig
} from '../constants/cuteCursorsCatalog.js';

export const USER_CURSOR_PREF_KEY = 'kids_user_cute_cursor_pref_v1';
export const CUTE_CURSOR_EVENT = 'kids-cute-cursor-changed';
export const OPEN_CURSOR_PICKER_EVENT = 'kids-open-cursor-picker';

const STYLE_TAG_ID = 'kids-cute-cursor-style';

const DEFAULT_USER_PREF = {
  cursorId: '', // '' = follow Academy/Admin default for role
  enabled: true, // user personal quick mute toggle (when allowed by Admin)
  size: '', // '' = follow Admin size
  trailDensity: '', // '' = follow Admin density ('soft' | 'medium' | 'rich')
  trailEnabled: null, // null = follow Admin
  clickBurstEnabled: null,
  hoverGlowEnabled: null
};

const listeners = new Set();

export function getUserCursorPreference() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { ...DEFAULT_USER_PREF };
  }
  try {
    const raw = localStorage.getItem(USER_CURSOR_PREF_KEY);
    if (!raw) return { ...DEFAULT_USER_PREF };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER_PREF,
      cursorId: VALID_CUTE_CURSOR_IDS.has(parsed?.cursorId) ? parsed.cursorId : '',
      enabled: parsed?.enabled !== false,
      size: ['sm', 'md', 'lg'].includes(parsed?.size) ? parsed.size : '',
      trailDensity: ['soft', 'medium', 'rich'].includes(parsed?.trailDensity) ? parsed.trailDensity : '',
      trailEnabled: typeof parsed?.trailEnabled === 'boolean' ? parsed.trailEnabled : null,
      clickBurstEnabled: typeof parsed?.clickBurstEnabled === 'boolean' ? parsed.clickBurstEnabled : null,
      hoverGlowEnabled: typeof parsed?.hoverGlowEnabled === 'boolean' ? parsed.hoverGlowEnabled : null
    };
  } catch {
    return { ...DEFAULT_USER_PREF };
  }
}

export function saveUserCursorPreference(patch = {}) {
  const next = {
    ...getUserCursorPreference(),
    ...(patch || {})
  };
  if (next.cursorId && !VALID_CUTE_CURSOR_IDS.has(next.cursorId)) {
    next.cursorId = '';
  }
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(USER_CURSOR_PREF_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(CUTE_CURSOR_EVENT, { detail: next }));
    } catch {}
  }
  listeners.forEach((fn) => {
    try { fn(next); } catch {}
  });
  return next;
}

export function resetUserCursorPreference() {
  return saveUserCursorPreference({ ...DEFAULT_USER_PREF });
}

export function subscribeUserCursorPreference(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  const onWin = () => cb(getUserCursorPreference());
  if (typeof window !== 'undefined') {
    window.addEventListener(CUTE_CURSOR_EVENT, onWin);
    window.addEventListener('storage', onWin);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== 'undefined') {
      window.removeEventListener(CUTE_CURSOR_EVENT, onWin);
      window.removeEventListener('storage', onWin);
    }
  };
}

export function openCuteCursorPicker() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CURSOR_PICKER_EVENT));
  }
}

/**
 * Resolves the exact effective cursor state from:
 *   1. Admin live preview override (if Admin is testing a cursor in Admin Studio)
 *   2. Admin global config & policy (`systemConfig.cuteCursorConfig`)
 *   3. User's personal preference (`localStorage`), honoring Admin lock & disabledCursorIds
 */
export function resolveEffectiveCursorState({
  adminConfig = DEFAULT_CUTE_CURSOR_CONFIG,
  userPref = null,
  role = 'student',
  isAdminView = false,
  previewCursorId = ''
} = {}) {
  const cfg = sanitizeCuteCursorConfig(adminConfig);
  const pref = userPref || getUserCursorPreference();
  const disabledSet = new Set(cfg.disabledCursorIds || []);

  // Admin Live Test Preview inside Admin Dashboard always previews cleanly
  if (previewCursorId && VALID_CUTE_CURSOR_IDS.has(previewCursorId)) {
    const cursor = resolveCuteCursor(previewCursorId);
    return {
      active: true,
      isPreview: true,
      isLockedByAdmin: false,
      canUserCustomize: true,
      cursor,
      size: cfg.size,
      sizePx: getCursorPixelSize(cfg.size),
      trailEnabled: cfg.trailEnabled,
      trailDensity: cfg.trailDensity,
      clickBurstEnabled: cfg.clickBurstEnabled,
      hoverGlowEnabled: cfg.hoverGlowEnabled,
      adminConfig: cfg
    };
  }

  if (!cfg.enabled) {
    return {
      active: false,
      isPreview: false,
      isLockedByAdmin: true,
      canUserCustomize: false,
      cursor: resolveCuteCursor(cfg.defaultCursorId),
      size: cfg.size,
      sizePx: getCursorPixelSize(cfg.size),
      trailEnabled: false,
      trailDensity: cfg.trailDensity,
      clickBurstEnabled: false,
      hoverGlowEnabled: false,
      adminConfig: cfg
    };
  }

  if (isAdminView && !cfg.applyOnAdminPanel) {
    return {
      active: false,
      isPreview: false,
      isLockedByAdmin: false,
      canUserCustomize: cfg.allowUserCustomization && !cfg.forceGlobalCursor,
      cursor: resolveCuteCursor(cfg.defaultCursorId),
      size: cfg.size,
      sizePx: getCursorPixelSize(cfg.size),
      trailEnabled: false,
      trailDensity: cfg.trailDensity,
      clickBurstEnabled: false,
      hoverGlowEnabled: false,
      adminConfig: cfg
    };
  }

  const canUserCustomize = Boolean(cfg.allowUserCustomization && !cfg.forceGlobalCursor);
  if (canUserCustomize && pref.enabled === false) {
    return {
      active: false,
      isPreview: false,
      isLockedByAdmin: false,
      canUserCustomize: true,
      cursor: resolveCuteCursor(pref.cursorId || cfg.defaultCursorId),
      size: pref.size || cfg.size,
      sizePx: getCursorPixelSize(pref.size || cfg.size),
      trailEnabled: false,
      trailDensity: cfg.trailDensity,
      clickBurstEnabled: false,
      hoverGlowEnabled: false,
      adminConfig: cfg
    };
  }

  // Pick cursor ID respecting Admin forceGlobalCursor + role default + disabledCursorIds
  const roleKey = role === 'admin' ? 'admin' : role === 'parent' ? 'parent' : 'student';
  const roleDefaultId = cfg.roleDefaultCursors?.[roleKey] || cfg.defaultCursorId;
  let chosenId = cfg.defaultCursorId;

  if (cfg.forceGlobalCursor) {
    chosenId = cfg.defaultCursorId;
  } else if (canUserCustomize && pref.cursorId && !disabledSet.has(pref.cursorId)) {
    chosenId = pref.cursorId;
  } else if (!disabledSet.has(roleDefaultId)) {
    chosenId = roleDefaultId;
  } else {
    chosenId = cfg.defaultCursorId || DEFAULT_CUTE_CURSOR_ID;
  }

  const effectiveSize = (canUserCustomize && pref.size) ? pref.size : cfg.size;
  const effectiveDensity = (canUserCustomize && pref.trailDensity) ? pref.trailDensity : cfg.trailDensity;
  const effectiveTrail = (canUserCustomize && typeof pref.trailEnabled === 'boolean')
    ? (cfg.trailEnabled && pref.trailEnabled)
    : cfg.trailEnabled;
  const effectiveBurst = (canUserCustomize && typeof pref.clickBurstEnabled === 'boolean')
    ? (cfg.clickBurstEnabled && pref.clickBurstEnabled)
    : cfg.clickBurstEnabled;
  const effectiveHoverGlow = (canUserCustomize && typeof pref.hoverGlowEnabled === 'boolean')
    ? (cfg.hoverGlowEnabled && pref.hoverGlowEnabled)
    : cfg.hoverGlowEnabled;

  return {
    active: true,
    isPreview: false,
    isLockedByAdmin: Boolean(cfg.forceGlobalCursor || !cfg.allowUserCustomization),
    canUserCustomize,
    cursor: resolveCuteCursor(chosenId),
    size: effectiveSize,
    sizePx: getCursorPixelSize(effectiveSize),
    trailEnabled: Boolean(effectiveTrail),
    trailDensity: effectiveDensity,
    clickBurstEnabled: Boolean(effectiveBurst),
    hoverGlowEnabled: Boolean(effectiveHoverGlow),
    adminConfig: cfg
  };
}

let lastAppliedSignature = '';

/**
 * Injects/updates the crisp native SVG hardware cursor stylesheet on `document`.
 * Safe no-op in Node/SSR environments and automatically cleans up when disabled.
 */
export function applyCuteCursorToDocument(effectiveState) {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  if (!effectiveState || !effectiveState.active || !effectiveState.cursor) {
    if (lastAppliedSignature !== 'OFF') {
      lastAppliedSignature = 'OFF';
      root.removeAttribute('data-cute-cursor');
      root.removeAttribute('data-cute-cursor-fx');
      const existing = document.getElementById(STYLE_TAG_ID);
      if (existing) existing.remove();
    }
    return false;
  }

  const hasFx = Boolean(effectiveState.trailEnabled || effectiveState.clickBurstEnabled || effectiveState.hoverGlowEnabled);
  if (hasFx) root.setAttribute('data-cute-cursor-fx', 'on');
  else root.removeAttribute('data-cute-cursor-fx');

  const { cursor, sizePx } = effectiveState;
  const sig = `${cursor.id}:${sizePx}`;
  if (sig === lastAppliedSignature) return true;
  lastAppliedSignature = sig;

  const defaultUri = buildCuteCursorDataUri(cursor, { mode: 'default', size: sizePx });
  const pointerUri = buildCuteCursorDataUri(cursor, { mode: 'pointer', size: sizePx });
  const [hx, hy] = getScaledHotspot(cursor, sizePx);

  const cssText = `
html[data-cute-cursor="${cursor.id}"],
html[data-cute-cursor="${cursor.id}"] body {
  cursor: url("${defaultUri}") ${hx} ${hy}, auto;
}
html[data-cute-cursor="${cursor.id}"] a,
html[data-cute-cursor="${cursor.id}"] button:not(:disabled),
html[data-cute-cursor="${cursor.id}"] [role="button"],
html[data-cute-cursor="${cursor.id}"] summary,
html[data-cute-cursor="${cursor.id}"] select,
html[data-cute-cursor="${cursor.id}"] label[for],
html[data-cute-cursor="${cursor.id}"] .cursor-pointer {
  cursor: url("${pointerUri}") ${hx} ${hy}, pointer !important;
}
html[data-cute-cursor="${cursor.id}"] input[type="text"],
html[data-cute-cursor="${cursor.id}"] input[type="search"],
html[data-cute-cursor="${cursor.id}"] input[type="email"],
html[data-cute-cursor="${cursor.id}"] input[type="password"],
html[data-cute-cursor="${cursor.id}"] input[type="number"],
html[data-cute-cursor="${cursor.id}"] textarea,
html[data-cute-cursor="${cursor.id}"] [contenteditable="true"] {
  cursor: text !important;
}
html[data-cute-cursor="${cursor.id}"] button:disabled,
html[data-cute-cursor="${cursor.id}"] [aria-disabled="true"] {
  cursor: not-allowed !important;
}
`;

  let styleEl = document.getElementById(STYLE_TAG_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_TAG_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = cssText;
  root.setAttribute('data-cute-cursor', cursor.id);
  return true;
}
