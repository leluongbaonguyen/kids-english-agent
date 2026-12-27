/**
 * visualEffectsStudioService.js — User & Admin 20-Backdrop + Entrance FX Studio (v115)
 *
 * Fixes the root cause where users could not switch the 20 Kawaii Backdrops or Visual Effects:
 *  - Persists user-selected backdropId (all 20 presets!), effectsMode ('vivid' | 'balanced' | 'calm'),
 *    and backdropClarity ('crisp' | 'dreamy') in localStorage & syncs live across App + KawaiiStaticBackdrop.
 *  - Enforces the clean Blush-Rose Pink hairline border system (zero animated borders!).
 */

import { hasWindow } from '../utils/commonHelpers.js';
import {
  KAWAII_BACKDROPS_CATALOG,
  DEFAULT_KAWAII_BACKDROP_ID,
  resolveKawaiiBackdrop
} from '../constants/kawaiiBackdropsCatalog.js';

export const USER_BACKDROP_KEY = 'kids_user_kawaii_backdrop_v115';
export const USER_VISUAL_FX_KEY = 'kids_user_visual_fx_v115';
export const VISUAL_STUDIO_EVENT = 'kids-visual-studio-updated';

export const VISUAL_FX_MODES = Object.freeze([
  { id: 'vivid', icon: '✨', label: 'Nổi Bật', desc: 'Hiệu ứng vào trang, tên phát sáng & lấp lánh chạm siêu mượt' },
  { id: 'balanced', icon: '🌸', label: 'Tinh Tế', desc: 'Hiệu ứng vào nhẹ nhàng, sang trọng chuẩn app cao cấp' },
  { id: 'calm', icon: '🍃', label: 'Tối Giản', desc: 'Tắt hiệu ứng chuyển động phụ, tiết kiệm pin tối đa' }
]);

export const BACKDROP_CLARITY_MODES = Object.freeze([
  { id: 'crisp', icon: '💎', label: 'Nền Sắc Nét', desc: 'Hiển thị rõ 100% họa tiết 20 bộ nền nghệ thuật' },
  { id: 'dreamy', icon: '☁️', label: 'Nền Mờ Dịu', desc: 'Phủ mờ nhẹ nghệ thuật phía sau khung kính trong suốt' }
]);

const VALID_FX_MODES = new Set(VISUAL_FX_MODES.map((m) => m.id));
const VALID_CLARITY_MODES = new Set(BACKDROP_CLARITY_MODES.map((m) => m.id));

const listeners = new Set();

export function getSavedUserVisualConfig(adminFallbackBackdropId = DEFAULT_KAWAII_BACKDROP_ID) {
  let userBackdropId = '';
  let fxMode = 'vivid';
  let backdropClarity = 'crisp';

  if (hasWindow()) {
    try {
      const savedBg = window.localStorage?.getItem(USER_BACKDROP_KEY) || '';
      if (savedBg && KAWAII_BACKDROPS_CATALOG.some((b) => b.id === savedBg)) {
        userBackdropId = savedBg;
      }
      const rawFx = window.localStorage?.getItem(USER_VISUAL_FX_KEY);
      if (rawFx) {
        const parsed = JSON.parse(rawFx);
        if (VALID_FX_MODES.has(parsed?.fxMode)) fxMode = parsed.fxMode;
        if (VALID_CLARITY_MODES.has(parsed?.backdropClarity)) backdropClarity = parsed.backdropClarity;
      }
    } catch {}
  }

  const effectiveBackdropId = resolveKawaiiBackdrop(userBackdropId || adminFallbackBackdropId).id;
  return {
    userBackdropId,
    effectiveBackdropId,
    fxMode,
    backdropClarity
  };
}

export function applyVisualStudioToDocument(configInput = {}, { persistUser = true, emit = true } = {}) {
  const prev = getSavedUserVisualConfig();
  const nextBackdrop =
    configInput.userBackdropId !== undefined
      ? (configInput.userBackdropId ? resolveKawaiiBackdrop(configInput.userBackdropId).id : '')
      : prev.userBackdropId;
  const nextFx = VALID_FX_MODES.has(configInput.fxMode) ? configInput.fxMode : prev.fxMode;
  const nextClarity = VALID_CLARITY_MODES.has(configInput.backdropClarity)
    ? configInput.backdropClarity
    : prev.backdropClarity;

  if (hasWindow()) {
    if (persistUser) {
      try {
        if (nextBackdrop) window.localStorage?.setItem(USER_BACKDROP_KEY, nextBackdrop);
        else window.localStorage?.removeItem(USER_BACKDROP_KEY);
        window.localStorage?.setItem(
          USER_VISUAL_FX_KEY,
          JSON.stringify({ fxMode: nextFx, backdropClarity: nextClarity })
        );
      } catch {}
    }

    const root = document.documentElement;
    if (root) {
      root.dataset.visualFx = nextFx;
      root.dataset.backdropClarity = nextClarity;
      root.dataset.rosePinkBorders = 'true';
    }
  }

  const snap = {
    userBackdropId: nextBackdrop,
    effectiveBackdropId: resolveKawaiiBackdrop(nextBackdrop || configInput.adminFallbackBackdropId || DEFAULT_KAWAII_BACKDROP_ID).id,
    fxMode: nextFx,
    backdropClarity: nextClarity
  };

  if (emit) {
    if (hasWindow()) {
      try {
        window.dispatchEvent(new CustomEvent(VISUAL_STUDIO_EVENT, { detail: snap }));
      } catch {}
    }
    for (const cb of listeners) {
      try {
        cb(snap);
      } catch {}
    }
  }
  return snap;
}

export function subscribeVisualStudio(callback) {
  if (typeof callback !== 'function') return () => {};
  listeners.add(callback);
  callback(getSavedUserVisualConfig());
  return () => listeners.delete(callback);
}
