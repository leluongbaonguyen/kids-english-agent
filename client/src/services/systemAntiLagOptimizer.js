/**
 * systemAntiLagOptimizer.js — Real-Time Multi-Device Anti-Lag & Memory Reclamation Engine (V25.1)
 *
 * Applies Admin's 1-tap Deep Anti-Lag Optimization across BOTH the Admin panel and EVERY
 * connected student/parent device in real time (<1s via WebSocket push + LiveConfig fallback).
 *
 * Safety Guarantee:
 *  - NEVER deletes auth tokens, user profiles, stars, attendance, SRS/Hanzi mastery, or Vault state.
 *  - Only reclaims dormant runtime subsystems, legacy disposable temp keys, GPU blur/shadow layers,
 *    and outdated Service Worker runtime caches while keeping offline shell intact.
 */

import { setPerfTierOverride, getDevicePerfSnapshot } from './devicePerformanceEngine.js';
import {
  setEcoMode,
  hibernateNonEssentialNow,
  reclaimInactiveRouteCachesNow,
  getLifecycleSnapshot
} from './resourceLifecycleManager.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  refreshLiveSystemSnapshot
} from './liveSystemConfig.js';

export const ANTI_LAG_EVENT = 'kids-system-optimize-boost';
const STORAGE_KEY_LAST_SEQ = 'kids_antilag_applied_seq_v1';

export const ANTI_LAG_PRESETS = {
  ultra_smooth: {
    id: 'ultra_smooth',
    label: 'Siêu Mượt & Nhẹ Nhất',
    shortLabel: 'Siêu Nhẹ 60+ FPS',
    emoji: '🪶',
    perfTier: 'lite',
    ecoMode: 'eco',
    desc: 'Tắt hoàn toàn blur GPU nặng, bỏ bóng đa tầng, đóng băng phân hệ ẩn & xả cache thừa. Nhẹ nhất trên mọi máy yếu & mobile!'
  },
  balanced: {
    id: 'balanced',
    label: 'Cân Bằng Mượt 60 FPS',
    shortLabel: 'Cân Bằng 60 FPS',
    emoji: '⚖️',
    perfTier: 'balanced',
    ecoMode: 'auto',
    desc: 'Giữ hiệu ứng kawaii sắc nét nhưng giới hạn blur nặng và tự ngủ đông phân hệ sau 35s rảnh.'
  },
  standard: {
    id: 'standard',
    label: 'Tự Động Theo Cấu Hình Máy',
    shortLabel: 'Tự Động Chuẩn',
    emoji: '✨',
    perfTier: 'auto',
    ecoMode: 'auto',
    desc: 'Tự động đo CPU/RAM & FPS thực tế của từng thiết bị để chọn mức hiển thị phù hợp nhất.'
  }
};

function hasWindow() {
  return typeof window !== 'undefined';
}

export function normalizeAntiLagMode(mode) {
  const clean = String(mode || '').trim();
  return ANTI_LAG_PRESETS[clean] ? clean : 'ultra_smooth';
}

export function applyAntiLagVisualProfile(mode = 'ultra_smooth') {
  const valid = normalizeAntiLagMode(mode);
  const preset = ANTI_LAG_PRESETS[valid];
  if (hasWindow() && typeof document !== 'undefined') {
    const root = document.documentElement;
    if (valid === 'standard') {
      root.removeAttribute('data-antilag-boost');
    } else {
      root.setAttribute('data-antilag-boost', valid);
    }
  }
  setPerfTierOverride(preset.perfTier);
  setEcoMode(preset.ecoMode);
  return preset;
}

async function purgeDisposableBrowserCaches() {
  let clearedCachesCount = 0;
  if (!hasWindow() || !('caches' in window)) return clearedCachesCount;
  try {
    const keys = await window.caches.keys();
    let maxVersion = -1;
    const versionRegex = /-v(\d+)$/i;
    keys.forEach((k) => {
      const m = k.match(versionRegex);
      if (m) maxVersion = Math.max(maxVersion, Number(m[1]));
    });

    for (const key of keys) {
      const lower = key.toLowerCase();
      const m = key.match(versionRegex);
      const ver = m ? Number(m[1]) : -1;
      const isOldVersion = maxVersion > 0 && ver > 0 && ver < maxVersion;
      const isRuntimeCache = lower.includes('runtime');
      // Always preserve the latest static offline shell cache; purge older versions & bloated runtime caches
      if (isOldVersion || isRuntimeCache) {
        const deleted = await window.caches.delete(key);
        if (deleted) clearedCachesCount += 1;
      }
    }
  } catch {}
  return clearedCachesCount;
}

function purgeDisposableTempStorageKeys() {
  let clearedTempKeys = 0;
  if (!hasWindow()) return clearedTempKeys;
  try {
    const EXACT_LEGACY_KEYS = ['system_bg_config_v1', 'kids_legacy_3d_bg_cache'];
    const SAFE_TEMP_PREFIXES = ['kids_temp_', 'kids_perf_cache_', 'kids_debug_'];
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (EXACT_LEGACY_KEYS.includes(k) || SAFE_TEMP_PREFIXES.some((p) => k.startsWith(p))) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => {
      try {
        window.localStorage.removeItem(k);
        clearedTempKeys += 1;
      } catch {}
    });
  } catch {}
  return clearedTempKeys;
}

function readLocalTelemetry() {
  const perf = getDevicePerfSnapshot();
  const life = getLifecycleSnapshot();
  const domNodes = hasWindow() && typeof document !== 'undefined' ? document.getElementsByTagName('*').length : 0;
  return {
    perfTier: perf.effectiveTier,
    liveFps: perf.liveFps,
    ecoMode: life.ecoMode,
    activeSubsystems: life.activeCount,
    sleepingSubsystems: life.sleepingCount,
    estSavedMB: life.estSavedMB,
    heapUsedMB: life.heapUsedMB,
    heapLimitMB: life.heapLimitMB,
    domNodes
  };
}

/**
 * Executes a real, measurable local anti-lag optimization sweep on the current browser device.
 */
export async function runLocalAntiLagCleanup({ mode = 'ultra_smooth', activeTab = 'home', seq = 0 } = {}) {
  const startedMs = hasWindow() && window.performance ? window.performance.now() : Date.now();
  const validMode = normalizeAntiLagMode(mode);
  const before = readLocalTelemetry();

  // 1. Apply lightweight GPU/DOM profile + Eco memory mode
  const preset = applyAntiLagVisualProfile(validMode);

  // 2. Evict inactive route caches & put non-essential background subsystems to sleep
  const evictedRoutes = reclaimInactiveRouteCachesNow(activeTab);
  const hibernatedSubsystems =
    validMode === 'ultra_smooth'
      ? hibernateNonEssentialNow('Admin kích hoạt Siêu Tối Ưu Chống Lag 1 chạm')
      : 0;

  // 3. Purge disposable legacy temp keys & stale SW runtime caches (safe: never touches auth/progress/vault)
  const clearedTempKeys = purgeDisposableTempStorageKeys();
  const clearedCachesCount = await purgeDisposableBrowserCaches();

  if (seq > 0 && hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_LAST_SEQ, String(seq));
    } catch {}
  }

  const after = readLocalTelemetry();
  const elapsedMs = Math.max(
    1,
    Math.round((hasWindow() && window.performance ? window.performance.now() : Date.now()) - startedMs)
  );

  return {
    mode: validMode,
    presetLabel: preset.label,
    elapsedMs,
    evictedRoutes,
    hibernatedSubsystems,
    reclaimedSubsystemsTotal: evictedRoutes + hibernatedSubsystems,
    clearedTempKeys,
    clearedCachesCount,
    before,
    after
  };
}

/**
 * Installs global multi-device listener so whenever Admin presses "Tối Ưu Chống Lag",
 * every online student/parent browser optimizes itself in <1s without reloading.
 */
export function installGlobalAntiLagSync({ getActiveTab = () => 'home', onApplied = null } = {}) {
  if (!hasWindow()) return () => {};

  let lastAppliedSeq = 0;
  try {
    lastAppliedSeq = Number(window.localStorage.getItem(STORAGE_KEY_LAST_SEQ) || 0) || 0;
  } catch {}

  const applyFromRemote = (mode, seq, source) => {
    const validMode = normalizeAntiLagMode(mode);
    const numericSeq = Number(seq) || 0;

    if (numericSeq > lastAppliedSeq) {
      lastAppliedSeq = numericSeq;
      runLocalAntiLagCleanup({
        mode: validMode,
        activeTab: typeof getActiveTab === 'function' ? getActiveTab() : 'home',
        seq: numericSeq
      })
        .then((localReport) => {
          if (typeof onApplied === 'function') {
            onApplied({ mode: validMode, seq: numericSeq, source, localReport });
          }
        })
        .catch(() => {});
    } else if (validMode === 'ultra_smooth') {
      // Ensure attribute & eco mode stay synced on fresh boot if Admin previously locked ultra_smooth
      applyAntiLagVisualProfile(validMode);
    }
  };

  // Initial sync from cached/live system config on boot
  const bootCfg = getLiveSystemSnapshot()?.systemConfig;
  if (bootCfg?.performanceOptimizeMode && (Number(bootCfg.performanceOptimizeSeq) || 0) > 0) {
    applyFromRemote(bootCfg.performanceOptimizeMode, bootCfg.performanceOptimizeSeq, 'boot_config');
  }

  // LiveConfig subscription (catches HTTP bootstrap polls & ETag updates)
  const unsubLive = subscribeLiveSystemConfig((snap) => {
    const cfg = snap?.systemConfig;
    if (!cfg) return;
    const remoteSeq = Number(cfg.performanceOptimizeSeq) || 0;
    if (remoteSeq > lastAppliedSeq && cfg.performanceOptimizeMode) {
      applyFromRemote(cfg.performanceOptimizeMode, remoteSeq, 'live_config');
    }
  });

  // Real-time WebSocket push (<1s across all active devices!)
  const onWsOptimize = (ev) => {
    const detail = ev?.detail || {};
    applyFromRemote(detail.mode || 'ultra_smooth', detail.seq || lastAppliedSeq + 1, 'ws_push');
    refreshLiveSystemSnapshot(true).catch(() => {});
  };

  window.addEventListener(ANTI_LAG_EVENT, onWsOptimize);

  return () => {
    unsubLive();
    window.removeEventListener(ANTI_LAG_EVENT, onWsOptimize);
  };
}
