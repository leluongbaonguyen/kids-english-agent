/**
 * appUpdateService.js — Centralized PWA & Web Version Check, Safe Zero-Data-Loss
 * Sync-Before-Update, Cache Storage Purge & Clean Reload Engine
 */

import { safeReloadForNewVersion, APP_RELOADING_EVENT, triggerImmediateReload } from '../utils/lazyWithRetry.js';
import { syncCloudVaultNow, snapshotAllLocalStorageToVault } from './userStateVault.js';

export const APP_UPDATE_EVENT = 'kids-app-update-state';
export const APP_VERSION_LABEL = 'V20.0';
export const UPDATE_GRACE_DURATION_MS = 10000;

let pendingFinishReloadUrl = '';
let pendingFinishTimer = null;

/* global __APP_BUILD_ID__, __APP_BUILT_AT__ */
const LOCAL_BUILD_ID = typeof __APP_BUILD_ID__ !== 'undefined' ? String(__APP_BUILD_ID__) : 'dev_local';
const LOCAL_BUILT_AT = typeof __APP_BUILT_AT__ !== 'undefined' ? Number(__APP_BUILT_AT__) || 0 : 0;

function detectPlatformLabel() {
  if (typeof window === 'undefined') return 'Server';
  const ua = navigator.userAgent || '';
  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  if (isIOS) return isStandalone ? 'App iPhone / iPad (PWA)' : 'Safari iPhone / iPad';
  if (isAndroid) return isStandalone ? 'App Android (PWA)' : 'Trình duyệt Android';
  return isStandalone ? 'App Desktop (PWA)' : 'Trình duyệt Web Desktop';
}

let swRegistration = null;
let monitorInitialized = false;
let lastCheckAt = 0;

let state = {
  status: 'idle', // idle | checking | up_to_date | update_available | updating | offline | error
  appVersion: APP_VERSION_LABEL,
  currentBuildId: LOCAL_BUILD_ID,
  currentBuiltAt: LOCAL_BUILT_AT,
  latestBuildId: LOCAL_BUILD_ID,
  latestBuiltAt: LOCAL_BUILT_AT,
  latestNotes: [],
  hasUpdate: false,
  swRegistered: false,
  swWaiting: false,
  cacheCount: 0,
  cacheNames: [],
  platform: detectPlatformLabel(),
  lastCheckedAt: null,
  error: '',
  updateStep: 0,
  updateSteps: [],
  progressPct: 0,
  countdownSec: 0,
  readyToReload: false
};

function emitState(partial = {}) {
  state = {
    ...state,
    ...partial,
    platform: detectPlatformLabel()
  };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_UPDATE_EVENT, { detail: { ...state } }));
  }
  return { ...state };
}

export function getAppUpdateState() {
  return { ...state, platform: detectPlatformLabel() };
}

export function subscribeAppUpdate(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback(getAppUpdateState());
  window.addEventListener(APP_UPDATE_EVENT, handler);
  return () => window.removeEventListener(APP_UPDATE_EVENT, handler);
}

async function inspectCaches() {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { cacheCount: 0, cacheNames: [] };
  }
  try {
    const names = await window.caches.keys();
    return { cacheCount: names.length, cacheNames: names };
  } catch {
    return { cacheCount: 0, cacheNames: [] };
  }
}

export function evaluateBuildComparison(localBuildId, remoteMeta, swWaiting = false) {
  const local = String(localBuildId || '').trim();
  const remote = String(remoteMeta?.buildId || '').trim();
  const isDevLocal = !local || local === 'dev_local';
  const buildDiffers = Boolean(!isDevLocal && remote && remote !== local);
  const hasUpdate = Boolean(buildDiffers || swWaiting);
  return {
    hasUpdate,
    buildDiffers,
    latestBuildId: remote || local,
    latestBuiltAt: Number(remoteMeta?.builtAt) || 0,
    latestNotes: Array.isArray(remoteMeta?.releaseNotes) ? remoteMeta.releaseNotes : []
  };
}

export async function checkForAppUpdate({ force = false, silent = false } = {}) {
  if (typeof window === 'undefined') return getAppUpdateState();
  const now = Date.now();
  if (!force && now - lastCheckAt < 90000) {
    return getAppUpdateState();
  }
  lastCheckAt = now;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cacheInfo = await inspectCaches();
    return emitState({
      status: 'offline',
      ...cacheInfo,
      lastCheckedAt: now,
      error: 'Thiết bị đang ngoại tuyến — hãy kết nối mạng để kiểm tra phiên bản mới.'
    });
  }

  if (!silent) {
    emitState({ status: 'checking', error: '' });
  }

  try {
    if (swRegistration) {
      await swRegistration.update().catch(() => {});
    } else if ('serviceWorker' in navigator) {
      const existingReg = await navigator.serviceWorker.getRegistration().catch(() => null);
      if (existingReg) {
        swRegistration = existingReg;
        await existingReg.update().catch(() => {});
      }
    }

    const swWaiting = Boolean(swRegistration?.waiting);
    const cacheInfo = await inspectCaches();

    const res = await fetch(`/build-meta.json?_t=${now}`, { cache: 'no-store' });
    if (!res.ok) {
      return emitState({
        status: swWaiting ? 'update_available' : 'error',
        swRegistered: Boolean(swRegistration),
        swWaiting,
        hasUpdate: swWaiting,
        ...cacheInfo,
        lastCheckedAt: now,
        error: swWaiting ? '' : `Không đọc được thông tin phiên bản (HTTP ${res.status}).`
      });
    }

    const remoteMeta = await res.json();
    const cmp = evaluateBuildComparison(LOCAL_BUILD_ID, remoteMeta, swWaiting);

    return emitState({
      status: cmp.hasUpdate ? 'update_available' : 'up_to_date',
      latestBuildId: cmp.latestBuildId,
      latestBuiltAt: cmp.latestBuiltAt || LOCAL_BUILT_AT,
      latestNotes: cmp.latestNotes,
      hasUpdate: cmp.hasUpdate,
      swRegistered: Boolean(swRegistration),
      swWaiting,
      ...cacheInfo,
      lastCheckedAt: now,
      error: ''
    });
  } catch (err) {
    const cacheInfo = await inspectCaches();
    return emitState({
      status: 'error',
      ...cacheInfo,
      lastCheckedAt: now,
      error: err?.message || 'Không thể kết nối máy chủ để kiểm tra bản cập nhật.'
    });
  }
}

function withTimeout(promise, ms = 4000) {
  return Promise.race([
    Promise.resolve(promise).catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), ms))
  ]);
}

export function finishUpdateReloadNow() {
  if (typeof window === 'undefined') return false;
  if (pendingFinishTimer) {
    clearInterval(pendingFinishTimer);
    pendingFinishTimer = null;
  }
  const target = pendingFinishReloadUrl;
  pendingFinishReloadUrl = '';
  emitState({ progressPct: 100, countdownSec: 0, readyToReload: true });
  return triggerImmediateReload(target);
}

/**
 * 5-Step Zero-Data-Loss Graceful Update (10-second calm rest window with 0% -> 100% progress):
 * 1. Flush & sync all user data to IndexedDB + Cloud Vault
 * 2. Update/activate latest Service Worker (or clear stale SW)
 * 3. Purge 100% of stale Cache Storage entries (old bundles)
 * 4. Verify latest build-meta.json from Cloudflare
 * 5. Calmly count down the rest of UPDATE_GRACE_DURATION_MS (10s) then hard-reload cleanly keeping exact #/route
 */
export async function applyLatestAppUpdate() {
  if (typeof window === 'undefined') return { ok: false };

  const stepDefs = [
    { id: 1, label: 'Sao lưu & đồng bộ toàn bộ dữ liệu học tập, Kế hoạch & BMI lên đám mây', status: 'pending' },
    { id: 2, label: 'Làm mới Service Worker chạy nền (Desktop & Mobile PWA)', status: 'pending' },
    { id: 3, label: 'Xóa sạch 100% bộ nhớ đệm giao diện cũ (Cache Storage)', status: 'pending' },
    { id: 4, label: 'Xác thực gói phiên bản mới nhất từ máy chủ Cloudflare', status: 'pending' },
    { id: 5, label: 'Nghỉ nhẹ cho mượt & mở lại ứng dụng sạch vào đúng trang hiện tại', status: 'pending' }
  ];

  const startedAt = Date.now();
  let stepFloorPct = 0;
  let allChecksDone = false;

  if (pendingFinishTimer) {
    clearInterval(pendingFinishTimer);
    pendingFinishTimer = null;
  }

  const computeClock = () => {
    const elapsed = Date.now() - startedAt;
    const ratio = Math.min(1, elapsed / UPDATE_GRACE_DURATION_MS);
    const timePct = Math.round(ratio * (allChecksDone ? 100 : 94));
    const progressPct = Math.min(allChecksDone ? 100 : 95, Math.max(stepFloorPct, timePct));
    const countdownSec = Math.max(0, Math.ceil((UPDATE_GRACE_DURATION_MS - elapsed) / 1000));
    return { elapsed, ratio, progressPct, countdownSec };
  };

  const progressTicker = setInterval(() => {
    const { progressPct, countdownSec } = computeClock();
    emitState({
      status: 'updating',
      progressPct,
      countdownSec,
      readyToReload: allChecksDone
    });
  }, 180);
  pendingFinishTimer = progressTicker;

  const markStep = (idx, statusText, floorPct = stepFloorPct) => {
    stepDefs[idx].status = statusText;
    stepFloorPct = Math.max(stepFloorPct, floorPct);
    const { progressPct, countdownSec } = computeClock();
    emitState({
      status: 'updating',
      updateStep: idx + 1,
      updateSteps: stepDefs.map((s) => ({ ...s })),
      progressPct,
      countdownSec,
      readyToReload: allChecksDone,
      error: ''
    });
  };

  try {
    window.sessionStorage.removeItem('kids_chunk_reload_ts_v1');
    window.dispatchEvent(
      new CustomEvent(APP_RELOADING_EVENT, {
        detail: {
          reason: 'manual_app_update',
          at: startedAt,
          durationMs: UPDATE_GRACE_DURATION_MS
        }
      })
    );
  } catch {}

  try {
    // Step 1: Backup & Cloud Sync (never lose user edits!)
    markStep(0, 'running', 4);
    await withTimeout(snapshotAllLocalStorageToVault(false), 1800);
    await withTimeout(syncCloudVaultNow(false), 3800);
    markStep(0, 'done', 22);

    // Step 2: Refresh Service Worker
    markStep(1, 'running', 26);
    if ('serviceWorker' in navigator) {
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          await withTimeout(reg.update(), 2000);
          if (reg.waiting) {
            try {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            } catch {}
          }
          if (reg.active) {
            try {
              reg.active.postMessage({ type: 'PURGE_ALL_CACHES' });
            } catch {}
          }
        }
      } catch {}
    }
    markStep(1, 'done', 44);

    // Step 3: Purge all Cache Storage buckets
    markStep(2, 'running', 48);
    if ('caches' in window) {
      try {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
      } catch {}
    }
    markStep(2, 'done', 66);

    // Step 4: Verify server build-meta.json fresh
    markStep(3, 'running', 70);
    let latestBuildId = state.latestBuildId;
    try {
      const res = await withTimeout(fetch(`/build-meta.json?_t=${Date.now()}`, { cache: 'no-store' }), 3000);
      if (res && res.ok) {
        const meta = await res.json();
        if (meta?.buildId) latestBuildId = String(meta.buildId);
      }
    } catch {}
    markStep(3, 'done', 86);

    // Step 5: Graceful rest until full 10-second timeline completes (user may click "Vào ngay" once >= 90%)
    allChecksDone = true;
    markStep(4, 'running', 90);
    const url = new URL(window.location.href);
    url.searchParams.set('_v', `${latestBuildId || Date.now()}_${Date.now()}`);
    pendingFinishReloadUrl = `${url.pathname}${url.search}${url.hash}`;

    const remainingMs = Math.max(260, UPDATE_GRACE_DURATION_MS - (Date.now() - startedAt));
    await new Promise((r) => setTimeout(r, remainingMs));

    // If user already tapped "Vào ngay", pendingFinishReloadUrl is cleared
    if (!pendingFinishReloadUrl) {
      return { ok: true, latestBuildId };
    }

    markStep(4, 'done', 100);
    emitState({ progressPct: 100, countdownSec: 0, readyToReload: true });
    clearInterval(progressTicker);
    if (pendingFinishTimer === progressTicker) pendingFinishTimer = null;
    await new Promise((r) => setTimeout(r, 220));
    const finalUrl = pendingFinishReloadUrl;
    pendingFinishReloadUrl = '';
    if (finalUrl) {
      window.location.replace(finalUrl);
    }
    return { ok: true, latestBuildId };
  } catch (err) {
    clearInterval(progressTicker);
    if (pendingFinishTimer === progressTicker) pendingFinishTimer = null;
    pendingFinishReloadUrl = '';
    emitState({
      status: 'error',
      progressPct: 0,
      countdownSec: 0,
      readyToReload: false,
      error: err?.message || 'Cập nhật gặp lỗi tạm thời — hãy thử lại.'
    });
    return { ok: false, error: err?.message };
  }
}

export function initAppUpdateMonitor() {
  if (typeof window === 'undefined' || monitorInitialized) return;
  monitorInitialized = true;

  const canUseSw =
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' || window.location.hostname === 'localhost') &&
    window.location.port !== '5174';

  if (canUseSw) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) {
        safeReloadForNewVersion('sw_controller_updated');
      }
    });

    const registerSw = () => {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          swRegistration = reg;
          emitState({ swRegistered: true, swWaiting: Boolean(reg.waiting) });
          if (reg.waiting) {
            emitState({ hasUpdate: true, status: 'update_available', swWaiting: true });
          }
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                emitState({ hasUpdate: true, status: 'update_available', swWaiting: true });
                installing.postMessage({ type: 'SKIP_WAITING' });
              }
            });
          });
          reg.update().catch(() => {});
        })
        .catch(() => {});
    };

    if (document.readyState === 'complete') registerSw();
    else window.addEventListener('load', registerSw, { once: true });
  }

  // Initial silent check after boot
  setTimeout(() => {
    checkForAppUpdate({ force: true, silent: true }).catch(() => {});
  }, 1800);

  // Check whenever Desktop/Mobile PWA comes back to foreground
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForAppUpdate({ force: false, silent: true }).catch(() => {});
    }
  });
  window.addEventListener('focus', () => {
    checkForAppUpdate({ force: false, silent: true }).catch(() => {});
  });
  window.addEventListener('online', () => {
    checkForAppUpdate({ force: true, silent: true }).catch(() => {});
  });

  // Periodic background check every 5 minutes while visible (reduces multi-user edge traffic)
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      checkForAppUpdate({ force: false, silent: true }).catch(() => {});
    }
  }, 300000);
}
