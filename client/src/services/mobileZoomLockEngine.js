/**
 * mobileZoomLockEngine.js — Native Mobile App Zoom Lock & Standalone PWA Runtime (v114)
 *
 * Guarantees a rock-solid, zero-accidental-zoom native mobile app feel on:
 *  - iOS Safari & iOS Home Screen Standalone PWA (`gesturestart`/`gesturechange`/`gestureend`)
 *  - Android Chrome & Samsung Internet (multi-touch pinch `touches.length > 1`)
 *  - Rapid double-tap zoom prevention on UI chrome (preserves smooth 1-finger scroll & inputs)
 *  - Pinch-trackpad / Ctrl+Wheel zoom prevention inside mobile app mode
 *  - Dynamic `data-mobile-app`, `data-pwa-standalone`, `data-zoom-locked` & `data-ios-device` sync
 *  - Native `beforeinstallprompt` PWA installation hook for 1-tap Home Screen install
 */

import { hasWindow } from '../utils/commonHelpers.js';

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';
const STANDALONE_MEDIA_QUERY = '(display-mode: standalone)';
const DOUBLE_TAP_WINDOW_MS = 310;
const DOUBLE_TAP_MAX_DIST_PX = 28;

let installed = false;
let deferredInstallPrompt = null;
const runtimeSubscribers = new Set();

const runtimeState = {
  zoomLocked: true,
  isMobileApp: false,
  isStandalonePwa: false,
  isIos: false,
  canInstallPwa: false,
  installedPwa: false
};

function detectIsIos() {
  if (!hasWindow()) return false;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1)
  );
}

function detectStandalone() {
  if (!hasWindow()) return false;
  try {
    return (
      Boolean(window.matchMedia?.(STANDALONE_MEDIA_QUERY)?.matches) ||
      window.navigator?.standalone === true
    );
  } catch {
    return false;
  }
}

function detectMobileViewport() {
  if (!hasWindow()) return false;
  try {
    if (window.matchMedia) return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  } catch {}
  return window.innerWidth <= 767;
}

function emitRuntimeState() {
  const snap = { ...runtimeState };
  for (const cb of runtimeSubscribers) {
    try {
      cb(snap);
    } catch {}
  }
}

function syncDocumentFlags() {
  if (!hasWindow() || !document?.documentElement) return;
  runtimeState.isMobileApp = detectMobileViewport();
  runtimeState.isStandalonePwa = detectStandalone();
  runtimeState.isIos = detectIsIos();
  runtimeState.zoomLocked = true;

  const root = document.documentElement;
  root.dataset.zoomLocked = 'true';
  root.dataset.mobileApp = runtimeState.isMobileApp ? 'true' : 'false';
  root.dataset.pwaStandalone = runtimeState.isStandalonePwa ? 'true' : 'false';
  root.dataset.iosDevice = runtimeState.isIos ? 'true' : 'false';
  emitRuntimeState();
}

function isEditableElement(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [data-allow-double-tap="true"]'));
}

/**
 * Installs global non-passive zoom-lock guards & mobile app runtime observers.
 * Idempotent — safe to call on frame 0 in `main.jsx`.
 */
export function installMobileZoomLock() {
  if (!hasWindow()) return () => {};
  syncDocumentFlags();
  if (installed) return () => {};
  installed = true;

  // 1. iOS Safari pinch-gesture lock
  const blockGesture = (ev) => {
    if (ev && typeof ev.preventDefault === 'function') {
      ev.preventDefault();
    }
  };
  document.addEventListener('gesturestart', blockGesture, { passive: false });
  document.addEventListener('gesturechange', blockGesture, { passive: false });
  document.addEventListener('gestureend', blockGesture, { passive: false });

  // 2. Multi-finger pinch zoom lock (Android Chrome + iOS Safari)
  const blockMultiTouch = (ev) => {
    if (ev.touches && ev.touches.length > 1) {
      ev.preventDefault();
    }
  };
  document.addEventListener('touchstart', blockMultiTouch, { passive: false });
  document.addEventListener('touchmove', blockMultiTouch, { passive: false });

  // 3. Double-tap zoom guard on touch devices (preserves normal click & 1-finger scroll)
  let lastTouchEndTime = 0;
  let lastTouchX = 0;
  let lastTouchY = 0;
  const blockDoubleTapZoom = (ev) => {
    if (!ev || (ev.touches && ev.touches.length > 0)) return;
    if (isEditableElement(ev.target)) return;
    const now = Date.now();
    const changed = ev.changedTouches && ev.changedTouches[0];
    const x = changed ? changed.clientX : 0;
    const y = changed ? changed.clientY : 0;
    const dist = Math.hypot(x - lastTouchX, y - lastTouchY);

    if (now - lastTouchEndTime <= DOUBLE_TAP_WINDOW_MS && dist <= DOUBLE_TAP_MAX_DIST_PX) {
      ev.preventDefault();
      // Keep fast rapid tapping on buttons/cards responsive without triggering browser zoom
      const interactive = ev.target && typeof ev.target.closest === 'function'
        ? ev.target.closest('button, a, [role="button"]')
        : null;
      if (interactive && typeof interactive.click === 'function') {
        interactive.click();
      }
    }
    lastTouchEndTime = now;
    lastTouchX = x;
    lastTouchY = y;
  };
  document.addEventListener('touchend', blockDoubleTapZoom, { passive: false });

  // 4. Ctrl+Wheel / Trackpad pinch lock when running in mobile app or standalone PWA mode
  const blockCtrlWheelZoom = (ev) => {
    if (ev.ctrlKey && (runtimeState.isMobileApp || runtimeState.isStandalonePwa)) {
      ev.preventDefault();
    }
  };
  window.addEventListener('wheel', blockCtrlWheelZoom, { passive: false });

  // 5. Keyboard Ctrl/Cmd +/-/0 zoom lock inside mobile/standalone app mode
  const blockKeyZoom = (ev) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    if (!runtimeState.isMobileApp && !runtimeState.isStandalonePwa) return;
    if (ev.key === '+' || ev.key === '-' || ev.key === '=' || ev.key === '0') {
      ev.preventDefault();
    }
  };
  window.addEventListener('keydown', blockKeyZoom, { passive: false });

  // 6. Media query & orientation live sync
  const mqMobile = window.matchMedia?.(MOBILE_MEDIA_QUERY);
  const mqStandalone = window.matchMedia?.(STANDALONE_MEDIA_QUERY);
  const onMediaChange = () => syncDocumentFlags();

  mqMobile?.addEventListener?.('change', onMediaChange);
  mqStandalone?.addEventListener?.('change', onMediaChange);
  window.addEventListener('resize', onMediaChange, { passive: true });
  window.addEventListener('orientationchange', onMediaChange, { passive: true });

  // 7. Native PWA install prompt capture
  const onBeforeInstall = (ev) => {
    ev.preventDefault();
    deferredInstallPrompt = ev;
    runtimeState.canInstallPwa = true;
    emitRuntimeState();
  };
  const onAppInstalled = () => {
    deferredInstallPrompt = null;
    runtimeState.canInstallPwa = false;
    runtimeState.installedPwa = true;
    runtimeState.isStandalonePwa = true;
    syncDocumentFlags();
  };
  window.addEventListener('beforeinstallprompt', onBeforeInstall);
  window.addEventListener('appinstalled', onAppInstalled);

  return () => {
    installed = false;
    document.removeEventListener('gesturestart', blockGesture);
    document.removeEventListener('gesturechange', blockGesture);
    document.removeEventListener('gestureend', blockGesture);
    document.removeEventListener('touchstart', blockMultiTouch);
    document.removeEventListener('touchmove', blockMultiTouch);
    document.removeEventListener('touchend', blockDoubleTapZoom);
    window.removeEventListener('wheel', blockCtrlWheelZoom);
    window.removeEventListener('keydown', blockKeyZoom);
    mqMobile?.removeEventListener?.('change', onMediaChange);
    mqStandalone?.removeEventListener?.('change', onMediaChange);
    window.removeEventListener('resize', onMediaChange);
    window.removeEventListener('orientationchange', onMediaChange);
    window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    window.removeEventListener('appinstalled', onAppInstalled);
  };
}

export function getMobileAppRuntimeState() {
  return { ...runtimeState };
}

export function subscribeMobileAppRuntime(callback) {
  if (typeof callback !== 'function') return () => {};
  runtimeSubscribers.add(callback);
  callback({ ...runtimeState });
  return () => runtimeSubscribers.delete(callback);
}

export async function triggerNativePwaInstall() {
  if (!deferredInstallPrompt) {
    return {
      ok: false,
      reason: runtimeState.isIos ? 'ios_manual_guide' : 'not_available'
    };
  }
  try {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    runtimeState.canInstallPwa = false;
    if (choice?.outcome === 'accepted') {
      runtimeState.installedPwa = true;
    }
    emitRuntimeState();
    return { ok: choice?.outcome === 'accepted', outcome: choice?.outcome || 'dismissed' };
  } catch {
    return { ok: false, reason: 'prompt_failed' };
  }
}
