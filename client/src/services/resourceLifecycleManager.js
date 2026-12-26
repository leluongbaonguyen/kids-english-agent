/**
 * resourceLifecycleManager.js — Smart 4-Layer Auto-Sleep, Layout Freeze, Data Eviction & Clean Shutdown Engine (V31.0)
 *
 * Automatically hibernates unused:
 *   1. Functions (AudioContexts, Speech, BGM, Video, AI RAG, P2P/Timers)
 *   2. Layouts & Rendering (CSS animations, GPU blur/shadows, 3D Tilt, Cursor FX, off-screen content-visibility)
 *   3. Heavy Data Caches (SuperArena 3,830 pool, Universal 2,000 bank, HSK 11K shards, 20-examples, Hanzi strokes, Cloud TTS MP3 blobs)
 *   4. Background / Window-Blur / Tab-Close Shutdown (`visibilitychange`, `window.blur`, `pagehide`, `freeze`, `beforeunload`)
 *
 * Zero-cost wake: any tap, click, keypress, wheel or mouse movement wakes the active screen in <1ms!
 */

const STORAGE_KEY_ECO_MODE = 'kids_eco_performance_mode_v1'; // 'auto' | 'eco' | 'always_on'
const STORAGE_KEY_SLEEP_POLICY = 'kids_auto_sleep_policy_v2';

export const ECO_MODES = {
  auto: {
    id: 'auto',
    label: '🌿 Tự Động Ngủ Đông',
    shortLabel: 'Auto-Eco',
    desc: 'Mượt tối đa khi dùng • Ngủ nhẹ sau 35s rảnh, ngủ sâu & xả RAM sau 90s hoặc khi ẩn tab / đổi cửa sổ',
    idlePauseMs: 35000,
    deepSleepMs: 90000,
    routeEvictMs: 0,
    blurSleepMs: 20000
  },
  eco: {
    id: 'eco',
    label: '🔋 Siêu Tiết Kiệm RAM',
    shortLabel: 'Siêu Nhẹ',
    desc: 'Đóng băng layout nặng GPU, xả sạch cache dữ liệu NGAY LẬP TỨC khi rời trang & ngủ sâu chỉ sau 25s rảnh',
    idlePauseMs: 12000,
    deepSleepMs: 25000,
    routeEvictMs: 0,
    blurSleepMs: 6000
  },
  always_on: {
    id: 'always_on',
    label: '⚡ Hiệu Năng Tối Đa',
    shortLabel: 'Tối Đa',
    desc: 'Giữ ấm khi đang mở màn hình hiện tại (vẫn ngủ ngay giao diện cũ & xả sạch khi ẩn tab)',
    idlePauseMs: 180000,
    deepSleepMs: 600000,
    routeEvictMs: 0,
    blurSleepMs: 90000
  }
};

export const DEFAULT_SLEEP_POLICY = {
  sleepFunctions: true,      // Tầng 1: Tự ngủ Chức năng (Audio, Video, AI, P2P, Timer nền)
  sleepLayout: true,         // Tầng 2: Tự ngủ Layout & GPU (CSS animations, 3D tilt, Cursor FX, content-visibility)
  sleepData: true,           // Tầng 3: Tự xả Dữ liệu & Cache RAM nặng khi rời trang / rảnh
  sleepOnTabHidden: true,    // Tầng 4A: Ngủ tức thì khi ẩn tab trình duyệt
  sleepOnWindowBlur: true,   // Tầng 4B: Tự ngủ khi chuyển sang ứng dụng/cửa sổ khác
  cleanOnPageClose: true,    // Tầng 4C: Giải phóng sạch Blob/Audio/Cache/Timer khi tắt web (pagehide/freeze)
  showSleepBanner: true,     // Hiện thanh thông báo mini khi đang Ngủ Đông (tự biến mất ngay khi chạm/di chuột)
  idlePauseSec: 35,
  deepSleepSec: 90,
  routeEvictSec: 0,
  blurSleepSec: 20
};

export const SLEEP_LAYER_GROUPS = {
  functions: {
    id: 'functions',
    label: '⚡ Chức Năng & Dịch Vụ Nền',
    desc: 'Audio WebAudio, Giọng đọc, Nhạc nền, Video HD, AI RAG, P2P & Tác vụ nền',
    categories: ['audio', 'ai', 'timer', 'function', 'network']
  },
  layout: {
    id: 'layout',
    label: '🎨 Layout & Đồ Họa GPU',
    desc: 'Đóng băng CSS keyframes, 3D Tilt, hạt Con Trỏ Cute, blur GPU & vùng ngoài màn hình',
    categories: ['render', 'layout']
  },
  data: {
    id: 'data',
    label: '📚 Dữ Liệu & Bộ Nhớ Đệm RAM',
    desc: 'Kho Arena 3,830, Ngân hàng 2,000 câu, HSK 11K, 20 ví dụ sâu, Nét chữ Hán & MP3 Cache',
    categories: ['data']
  }
};

const subsystems = new Map();
const subscribers = new Set();
const sleepEventsLog = [];
const MAX_SLEEP_LOG = 24;

let installed = false;
let currentMode = loadInitialMode();
let currentSleepPolicy = loadInitialSleepPolicy();
let globalActivityState = 'active'; // 'active' | 'idle' | 'sleeping'
let lastInteractionAt = Date.now();
let currentActiveRoute = 'home';
let totalReclaimedCount = 0;
let totalCleanShutdowns = 0;
let totalEstimatedMBReclaimedEver = 0;
let lastRouteTransition = null;
let lastSleepReason = null;
let idleCheckTimer = null;
let blurSleepTimer = null;
let isWindowBlurred = false;
let routeCleanupTimers = new Map();

function hasWindow() {
  return typeof window !== 'undefined';
}

function isMobileViewport() {
  return hasWindow() && (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
}

function loadInitialMode() {
  if (!hasWindow()) return 'auto';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_ECO_MODE);
    if (saved && ECO_MODES[saved]) return saved;
  } catch {}
  return 'auto';
}

export function sanitizeSleepPolicy(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const idlePauseSec = Math.max(8, Math.min(300, Math.round(Number(src.idlePauseSec ?? DEFAULT_SLEEP_POLICY.idlePauseSec) || 35)));
  const deepSleepRaw = Math.max(15, Math.min(600, Math.round(Number(src.deepSleepSec ?? DEFAULT_SLEEP_POLICY.deepSleepSec) || 90)));
  const deepSleepSec = Math.max(idlePauseSec + 5, deepSleepRaw);
  const rawRouteEvict = src.routeEvictSec ?? DEFAULT_SLEEP_POLICY.routeEvictSec;
  const routeEvictSec = Math.max(0, Math.min(60, Math.round(Number.isFinite(Number(rawRouteEvict)) ? Number(rawRouteEvict) : 0)));
  const blurSleepSec = Math.max(3, Math.min(180, Math.round(Number(src.blurSleepSec ?? DEFAULT_SLEEP_POLICY.blurSleepSec) || 20)));

  return {
    sleepFunctions: src.sleepFunctions !== false,
    sleepLayout: src.sleepLayout !== false,
    sleepData: src.sleepData !== false,
    sleepOnTabHidden: src.sleepOnTabHidden !== false,
    sleepOnWindowBlur: src.sleepOnWindowBlur !== false,
    cleanOnPageClose: src.cleanOnPageClose !== false,
    showSleepBanner: src.showSleepBanner !== false,
    idlePauseSec,
    deepSleepSec,
    routeEvictSec,
    blurSleepSec
  };
}

function loadInitialSleepPolicy() {
  if (!hasWindow()) return { ...DEFAULT_SLEEP_POLICY };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SLEEP_POLICY);
    if (!raw) return { ...DEFAULT_SLEEP_POLICY };
    return sanitizeSleepPolicy(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SLEEP_POLICY };
  }
}

function getLayerGroupForCategory(category) {
  if (category === 'render' || category === 'layout') return 'layout';
  if (category === 'data') return 'data';
  return 'functions';
}

function isSubsystemAllowedToSleep(entry, forceShutdown = false) {
  if (!entry || !entry.canHibernate) return false;
  if (forceShutdown) return true;
  const layer = getLayerGroupForCategory(entry.category);
  if (layer === 'layout' && !currentSleepPolicy.sleepLayout) return false;
  if (layer === 'data' && !currentSleepPolicy.sleepData) return false;
  if (layer === 'functions' && !currentSleepPolicy.sleepFunctions) return false;
  return true;
}

function recordSleepEvent(type, detail, freedMB = 0, affectedCount = 0) {
  sleepEventsLog.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
    type, // 'sleep' | 'idle' | 'wake' | 'route_evict' | 'shutdown' | 'policy'
    detail,
    freedMB: Number((Number(freedMB) || 0).toFixed(1)),
    affectedCount: Number(affectedCount) || 0
  });
  if (sleepEventsLog.length > MAX_SLEEP_LOG) {
    sleepEventsLog.length = MAX_SLEEP_LOG;
  }
}

function applyHtmlEcoAttributes() {
  if (!hasWindow() || typeof document === 'undefined') return;
  try {
    const root = document.documentElement;
    root.setAttribute('data-eco-mode', currentMode);
    root.setAttribute('data-sleep-state', globalActivityState);
    root.setAttribute('data-sleep-layout', currentSleepPolicy.sleepLayout ? 'on' : 'off');
    root.setAttribute('data-window-blurred', isWindowBlurred ? 'true' : 'false');
  } catch {}
}

function notifySubscribers() {
  applyHtmlEcoAttributes();
  const snap = getLifecycleSnapshot();
  subscribers.forEach((cb) => {
    try {
      cb(snap);
    } catch {}
  });
}

export function getEcoMode() {
  return currentMode;
}

export function getSleepPolicy() {
  return { ...currentSleepPolicy };
}

export function updateSleepPolicy(patch = {}, { persist = true } = {}) {
  currentSleepPolicy = sanitizeSleepPolicy({ ...currentSleepPolicy, ...(patch || {}) });
  if (persist && hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_SLEEP_POLICY, JSON.stringify(currentSleepPolicy));
    } catch {}
  }
  recordSleepEvent('policy', 'Cập nhật cấu hình Tự Động Ngủ Đông');
  notifySubscribers();
  return { ...currentSleepPolicy };
}

export function resetSleepPolicy() {
  currentSleepPolicy = { ...DEFAULT_SLEEP_POLICY };
  if (hasWindow()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY_SLEEP_POLICY);
    } catch {}
  }
  recordSleepEvent('policy', 'Khôi phục cấu hình Tự Động Ngủ mặc định');
  notifySubscribers();
  return { ...currentSleepPolicy };
}

export function setEcoMode(nextMode) {
  const valid = ECO_MODES[nextMode] ? nextMode : 'auto';
  const preset = ECO_MODES[valid];
  currentMode = valid;
  // Sync preset timing smoothly onto sleep policy
  currentSleepPolicy = sanitizeSleepPolicy({
    ...currentSleepPolicy,
    idlePauseSec: Math.round(preset.idlePauseMs / 1000),
    deepSleepSec: Math.round(preset.deepSleepMs / 1000),
    routeEvictSec: Math.max(0, Math.round(preset.routeEvictMs / 1000)),
    blurSleepSec: Math.round(preset.blurSleepMs / 1000)
  });
  if (hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_ECO_MODE, valid);
      window.localStorage.setItem(STORAGE_KEY_SLEEP_POLICY, JSON.stringify(currentSleepPolicy));
    } catch {}
  }
  if (valid === 'eco') {
    hibernateNonEssentialNow('Bật chế độ Siêu Tiết Kiệm RAM');
  } else {
    wakeActivity('eco_mode_change');
  }
  notifySubscribers();
  return valid;
}

/**
 * Register any resource, feature, layout loop, or data cache so it participates in Auto-Sleep & Memory Reclamation.
 */
export function registerSubsystem({
  id,
  name,
  category = 'data', // 'render' | 'layout' | 'data' | 'audio' | 'ai' | 'timer' | 'function' | 'network'
  routeScope = null, // optional tab id or array of tab ids
  estMemoryMB = 1.0,
  canHibernate = true,
  initialState = 'active',
  onIdle = null,
  onSleep = null,
  onWake = null,
  onShutdown = null
}) {
  if (!id) return () => {};
  const existing = subsystems.get(id);
  const entry = {
    id,
    name: name || id,
    category,
    layerGroup: getLayerGroupForCategory(category),
    routeScope: Array.isArray(routeScope) ? routeScope : routeScope ? [routeScope] : null,
    estMemoryMB: Number(estMemoryMB) || 0,
    canHibernate,
    state: existing ? existing.state : initialState, // 'active' | 'idle' | 'sleeping'
    lastActiveAt: Date.now(),
    sleepReason: existing ? existing.sleepReason : null,
    onIdle,
    onSleep,
    onWake,
    onShutdown
  };
  subsystems.set(id, entry);
  notifySubscribers();

  return () => {
    subsystems.delete(id);
    const t = routeCleanupTimers.get(id);
    if (t) {
      clearTimeout(t);
      routeCleanupTimers.delete(id);
    }
    notifySubscribers();
  };
}

export function markSubsystemActive(id, updatedEstMB = null) {
  const entry = subsystems.get(id);
  if (!entry) return;
  const wasSleeping = entry.state === 'sleeping';
  entry.state = 'active';
  entry.lastActiveAt = Date.now();
  entry.sleepReason = null;
  if (updatedEstMB !== null) entry.estMemoryMB = Number(updatedEstMB) || 0;
  if (wasSleeping && typeof entry.onWake === 'function') {
    try {
      entry.onWake();
    } catch {}
  }
  notifySubscribers();
}

export function putSubsystemToSleep(id, reason = 'Tạm ngủ tiết kiệm tài nguyên', { force = false, silent = false } = {}) {
  const entry = subsystems.get(id);
  if (!entry || !isSubsystemAllowedToSleep(entry, force)) return false;
  if (entry.state === 'sleeping') return false;

  entry.state = 'sleeping';
  entry.sleepReason = reason;
  totalReclaimedCount += 1;
  totalEstimatedMBReclaimedEver = Number((totalEstimatedMBReclaimedEver + (entry.estMemoryMB || 0)).toFixed(1));

  if (typeof entry.onSleep === 'function') {
    try {
      entry.onSleep(reason, { force });
    } catch {}
  }
  if (!silent) {
    notifySubscribers();
  }
  return true;
}

/**
 * Put all subsystems inside a specific layer ('functions' | 'layout' | 'data') to sleep immediately!
 */
export function sleepLayerNow(layerId, reason = '') {
  const group = SLEEP_LAYER_GROUPS[layerId];
  if (!group) return { count: 0, freedMB: 0 };
  let count = 0;
  let freedMB = 0;
  const finalReason = reason || `Ngủ đông tầng ${group.label}`;
  subsystems.forEach((entry) => {
    if (entry.layerGroup !== layerId) return;
    if (putSubsystemToSleep(entry.id, finalReason, { force: true, silent: true })) {
      count += 1;
      freedMB += entry.estMemoryMB || 0;
    }
  });
  if (count > 0) {
    recordSleepEvent('sleep', `${finalReason} (${count} thành phần)`, freedMB, count);
  }
  notifySubscribers();
  return { count, freedMB: Number(freedMB.toFixed(1)) };
}

export function wakeLayerNow(layerId) {
  let count = 0;
  subsystems.forEach((entry) => {
    if (entry.layerGroup !== layerId || entry.state === 'active') return;
    entry.state = 'active';
    entry.lastActiveAt = Date.now();
    entry.sleepReason = null;
    count += 1;
    if (typeof entry.onWake === 'function') {
      try { entry.onWake('manual_layer_wake'); } catch {}
    }
  });
  if (count > 0) {
    recordSleepEvent('wake', `Đánh thức tầng ${SLEEP_LAYER_GROUPS[layerId]?.label || layerId}`, 0, count);
  }
  notifySubscribers();
  return count;
}

export function hibernateNonEssentialNow(reason = 'Giải phóng bộ nhớ thủ công', { forceAll = false } = {}) {
  let count = 0;
  let freedMB = 0;
  const isTabHidden = hasWindow() && typeof document !== 'undefined' && Boolean(document.hidden);
  subsystems.forEach((entry) => {
    if (!isSubsystemAllowedToSleep(entry, forceAll)) return;
    // Unless forceAll or hidden, keep active route's visible interactive UI alive
    if (!forceAll && !isTabHidden && Array.isArray(entry.routeScope) && entry.routeScope.includes(currentActiveRoute)) {
      return;
    }
    if (putSubsystemToSleep(entry.id, reason, { force: forceAll, silent: true })) {
      count += 1;
      freedMB += entry.estMemoryMB || 0;
    }
  });
  if (isTabHidden || forceAll) {
    globalActivityState = 'sleeping';
    lastSleepReason = reason;
  }
  if (count > 0) {
    recordSleepEvent('sleep', reason, freedMB, count);
  }
  notifySubscribers();
  return count;
}

/**
 * Deep Clean Shutdown — Executed automatically when closing/freezing the browser tab (`pagehide`, `freeze`, `beforeunload`)
 * or triggered manually to purge ALL caches, close AudioContexts, revoke Blob URLs, and clear background timers cleanly.
 */
export function executeCleanShutdown(reason = 'Đóng / ẩn sâu trang web — xả sạch tài nguyên') {
  let count = 0;
  let freedMB = 0;

  // Cancel all pending route eviction & blur timers immediately
  routeCleanupTimers.forEach((t) => clearTimeout(t));
  routeCleanupTimers.clear();
  if (blurSleepTimer) {
    clearTimeout(blurSleepTimer);
    blurSleepTimer = null;
  }

  subsystems.forEach((entry) => {
    if (!entry.canHibernate) return;
    const wasActive = entry.state !== 'sleeping';
    entry.state = 'sleeping';
    entry.sleepReason = reason;
    if (wasActive) {
      count += 1;
      freedMB += entry.estMemoryMB || 0;
      totalReclaimedCount += 1;
      totalEstimatedMBReclaimedEver = Number((totalEstimatedMBReclaimedEver + (entry.estMemoryMB || 0)).toFixed(1));
    }
    if (typeof entry.onShutdown === 'function') {
      try { entry.onShutdown(reason); } catch {}
    } else if (typeof entry.onSleep === 'function') {
      try { entry.onSleep(reason, { force: true, shutdown: true }); } catch {}
    }
  });

  globalActivityState = 'sleeping';
  lastSleepReason = reason;
  totalCleanShutdowns += 1;
  recordSleepEvent('shutdown', reason, freedMB, count);
  notifySubscribers();
  return { count, freedMB: Number(freedMB.toFixed(1)) };
}

export function wakeSubsystem(id) {
  const entry = subsystems.get(id);
  if (!entry) return;
  const prevState = entry.state;
  entry.state = 'active';
  entry.lastActiveAt = Date.now();
  entry.sleepReason = null;
  if (prevState !== 'active' && typeof entry.onWake === 'function') {
    try {
      entry.onWake('manual_wake');
    } catch {}
  }
  notifySubscribers();
}

export function notifyActiveRouteChange(nextTab) {
  const prevTab = currentActiveRoute;
  currentActiveRoute = nextTab || 'home';

  if (prevTab && prevTab !== currentActiveRoute) {
    // Immediate 0ms silence for any speech left over from the previous screen
    if (hasWindow()) {
      try { window.speechSynthesis?.cancel?.(); } catch {}
    }

    // Instant zero-delay hibernation by default (routeEvictSec === 0) so old screens & data free RAM immediately!
    const policyMs = Math.max(0, (Number(currentSleepPolicy.routeEvictSec) || 0) * 1000);
    const delayMs = currentMode === 'eco' ? 0 : policyMs;

    lastRouteTransition = {
      from: prevTab,
      to: currentActiveRoute,
      at: Date.now(),
      evictDelayMs: delayMs
    };

    let evictedCount = 0;
    let freedMB = 0;

    subsystems.forEach((entry) => {
      if (!entry.routeScope || !isSubsystemAllowedToSleep(entry)) return;
      const stillVisible = entry.routeScope.includes(currentActiveRoute);
      if (!stillVisible && entry.state !== 'sleeping') {
        const existingTimer = routeCleanupTimers.get(entry.id);
        if (existingTimer) {
          clearTimeout(existingTimer);
          routeCleanupTimers.delete(entry.id);
        }
        if (delayMs === 0) {
          if (putSubsystemToSleep(entry.id, `Ngủ đông tức thì khi rời trang ${prevTab}`, { silent: true })) {
            evictedCount += 1;
            freedMB += entry.estMemoryMB || 0;
          }
        } else {
          const timer = setTimeout(() => {
            routeCleanupTimers.delete(entry.id);
            const fresh = subsystems.get(entry.id);
            if (fresh && fresh.routeScope && !fresh.routeScope.includes(currentActiveRoute)) {
              if (putSubsystemToSleep(entry.id, `Tự ngủ & xả RAM sau khi rời trang ${prevTab}`)) {
                recordSleepEvent('route_evict', `Xả RAM trang "${prevTab}" (${fresh.name})`, fresh.estMemoryMB, 1);
              }
            }
          }, delayMs);
          routeCleanupTimers.set(entry.id, timer);
        }
      } else if (stillVisible) {
        const existingTimer = routeCleanupTimers.get(entry.id);
        if (existingTimer) {
          clearTimeout(existingTimer);
          routeCleanupTimers.delete(entry.id);
        }
        if (entry.state !== 'active') {
          wakeSubsystem(entry.id);
        }
      }
    });

    if (evictedCount > 0) {
      recordSleepEvent('route_evict', `Ngủ ngay ${evictedCount} giao diện/dữ liệu cũ ngoài "${currentActiveRoute}"`, freedMB, evictedCount);
      if (hasWindow()) {
        try {
          window.dispatchEvent(new CustomEvent('kids-route-slept', {
            detail: { from: prevTab, to: currentActiveRoute, evictedCount, freedMB: Number(freedMB.toFixed(1)) }
          }));
        } catch {}
      }
      notifySubscribers();
    }
  }
}

export function reclaimInactiveRouteCachesNow(activeTab = currentActiveRoute) {
  let evicted = 0;
  let freedMB = 0;
  subsystems.forEach((entry) => {
    if (!entry.routeScope || !isSubsystemAllowedToSleep(entry)) return;
    if (!entry.routeScope.includes(activeTab) && entry.state !== 'sleeping') {
      const existingTimer = routeCleanupTimers.get(entry.id);
      if (existingTimer) {
        clearTimeout(existingTimer);
        routeCleanupTimers.delete(entry.id);
      }
      if (putSubsystemToSleep(entry.id, `Xả bộ nhớ tức thì (ngoài trang ${activeTab})`, { silent: true })) {
        evicted += 1;
        freedMB += entry.estMemoryMB || 0;
      }
    }
  });
  if (evicted > 0) {
    recordSleepEvent('route_evict', `Xả nhanh ${evicted} cache ngoài trang ${activeTab}`, freedMB, evicted);
    notifySubscribers();
  }
  return evicted;
}

export function wakeActivity(source = 'user') {
  lastInteractionAt = Date.now();
  isWindowBlurred = false;
  if (blurSleepTimer) {
    clearTimeout(blurSleepTimer);
    blurSleepTimer = null;
  }

  let wokeCount = 0;
  const prevGlobal = globalActivityState;
  if (globalActivityState !== 'active') {
    globalActivityState = 'active';
    lastSleepReason = null;
  }

  subsystems.forEach((entry) => {
    const isOnActiveRoute = Array.isArray(entry.routeScope) && entry.routeScope.includes(currentActiveRoute);
    const shouldWake =
      entry.state === 'idle' ||
      (entry.state === 'sleeping' && (isOnActiveRoute || ((entry.category === 'render' || entry.category === 'layout') && currentMode !== 'eco')));
    if (shouldWake) {
      entry.state = 'active';
      entry.lastActiveAt = lastInteractionAt;
      entry.sleepReason = null;
      wokeCount += 1;
      if (typeof entry.onWake === 'function') {
        try {
          entry.onWake(source);
        } catch {}
      }
    }
  });

  if (prevGlobal !== 'active' || wokeCount > 0) {
    if (prevGlobal === 'sleeping') {
      recordSleepEvent('wake', `Đánh thức tức thì (${source})`, 0, wokeCount);
    }
    notifySubscribers();
  }
}

function evaluateIdleAndSleep() {
  if (!hasWindow() || typeof document === 'undefined') return;
  const now = Date.now();
  const idlePauseMs = (currentSleepPolicy.idlePauseSec || 35) * 1000;
  const deepSleepMs = (currentSleepPolicy.deepSleepSec || 90) * 1000;

  if (document.hidden) {
    if (currentSleepPolicy.sleepOnTabHidden && globalActivityState !== 'sleeping') {
      globalActivityState = 'sleeping';
      lastSleepReason = 'Tab trình duyệt đang ẩn';
      let count = 0;
      let freedMB = 0;
      subsystems.forEach((entry) => {
        if (isSubsystemAllowedToSleep(entry) && entry.state !== 'sleeping') {
          if (putSubsystemToSleep(entry.id, 'Tab trình duyệt đang ẩn', { silent: true })) {
            count += 1;
            freedMB += entry.estMemoryMB || 0;
          }
        }
      });
      if (count > 0) recordSleepEvent('sleep', 'Tự ngủ toàn diện khi ẩn tab', freedMB, count);
      notifySubscribers();
    }
    return;
  }

  const idleFor = now - lastInteractionAt;
  if (idleFor >= deepSleepMs) {
    if (globalActivityState !== 'sleeping') {
      globalActivityState = 'sleeping';
      const reason = `Ngủ đông tự động (rảnh ${Math.round(idleFor / 1000)}s)`;
      lastSleepReason = reason;
      let count = 0;
      let freedMB = 0;
      subsystems.forEach((entry) => {
        const isActiveVisibleRouteRender =
          entry.category === 'render' &&
          Array.isArray(entry.routeScope) &&
          entry.routeScope.includes(currentActiveRoute);
        if (isSubsystemAllowedToSleep(entry) && entry.state !== 'sleeping' && !isActiveVisibleRouteRender) {
          if (putSubsystemToSleep(entry.id, reason, { silent: true })) {
            count += 1;
            freedMB += entry.estMemoryMB || 0;
          }
        }
      });
      recordSleepEvent('sleep', reason, freedMB, count);
      notifySubscribers();
    }
  } else if (idleFor >= idlePauseMs) {
    if (globalActivityState === 'active') {
      globalActivityState = 'idle';
      lastSleepReason = `Tạm nghỉ nhẹ (rảnh ${Math.round(idleFor / 1000)}s)`;
      let idleCount = 0;
      subsystems.forEach((entry) => {
        if (isSubsystemAllowedToSleep(entry) && entry.state === 'active') {
          entry.state = 'idle';
          entry.sleepReason = 'Tạm dừng khi không thao tác';
          idleCount += 1;
          if (typeof entry.onIdle === 'function') {
            try { entry.onIdle(); } catch {}
          }
        }
      });
      if (idleCount > 0) recordSleepEvent('idle', lastSleepReason, 0, idleCount);
      notifySubscribers();
    }
  }
}

export function installResourceLifecycleHooks() {
  if (!hasWindow() || installed) return () => {};
  installed = true;
  applyHtmlEcoAttributes();

  let throttleTs = 0;
  const onUserActivity = () => {
    const now = Date.now();
    if (now - throttleTs < 1200 && globalActivityState === 'active') return;
    throttleTs = now;
    wakeActivity('interaction');
  };

  // Wake smoothly on pointermove ONLY when already idle/sleeping (0 CPU cost while active!)
  const onPointerMoveWake = () => {
    if (globalActivityState !== 'active') {
      wakeActivity('pointer_move');
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      evaluateIdleAndSleep();
    } else {
      wakeActivity('tab_visible');
    }
  };

  const onWindowBlur = () => {
    isWindowBlurred = true;
    applyHtmlEcoAttributes();
    if (!currentSleepPolicy.sleepOnWindowBlur) return;
    if (blurSleepTimer) clearTimeout(blurSleepTimer);
    const delayMs = Math.max(3000, (currentSleepPolicy.blurSleepSec || 20) * 1000);
    blurSleepTimer = window.setTimeout(() => {
      blurSleepTimer = null;
      if (!isWindowBlurred) return;
      const reason = `Ngủ đông tự động (rời cửa sổ ${Math.round(delayMs / 1000)}s)`;
      hibernateNonEssentialNow(reason, { forceAll: false });
      globalActivityState = 'sleeping';
      lastSleepReason = reason;
      notifySubscribers();
    }, delayMs);
  };

  const onWindowFocus = () => {
    isWindowBlurred = false;
    if (blurSleepTimer) {
      clearTimeout(blurSleepTimer);
      blurSleepTimer = null;
    }
    wakeActivity('window_focus');
  };

  const onPageShutdown = (ev) => {
    if (!currentSleepPolicy.cleanOnPageClose) return;
    const evType = ev?.type || 'pagehide';
    executeCleanShutdown(`Xả sạch RAM & tài nguyên khi đóng/đóng băng trang (${evType})`);
  };

  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  events.forEach((ev) => window.addEventListener(ev, onUserActivity, { passive: true }));
  window.addEventListener('pointermove', onPointerMoveWake, { passive: true });
  window.addEventListener('blur', onWindowBlur, { passive: true });
  window.addEventListener('focus', onWindowFocus, { passive: true });
  window.addEventListener('pagehide', onPageShutdown);
  window.addEventListener('beforeunload', onPageShutdown);
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('freeze', onPageShutdown);

  // Lightweight 6-second supervisor tick
  idleCheckTimer = window.setInterval(() => {
    evaluateIdleAndSleep();
  }, 6000);

  return () => {
    installed = false;
    events.forEach((ev) => window.removeEventListener(ev, onUserActivity));
    window.removeEventListener('pointermove', onPointerMoveWake);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('focus', onWindowFocus);
    window.removeEventListener('pagehide', onPageShutdown);
    window.removeEventListener('beforeunload', onPageShutdown);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    document.removeEventListener('freeze', onPageShutdown);
    if (idleCheckTimer) clearInterval(idleCheckTimer);
    if (blurSleepTimer) clearTimeout(blurSleepTimer);
  };
}

export function getLifecycleSnapshot() {
  const list = Array.from(subsystems.values()).map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    layerGroup: s.layerGroup || getLayerGroupForCategory(s.category),
    routeScope: s.routeScope,
    estMemoryMB: s.estMemoryMB,
    state: s.state,
    sleepReason: s.sleepReason,
    canHibernate: s.canHibernate,
    lastActiveAt: s.lastActiveAt
  }));

  const sleepingList = list.filter((s) => s.state === 'sleeping');
  const idleList = list.filter((s) => s.state === 'idle');
  const activeList = list.filter((s) => s.state === 'active');

  const estSavedMB = Number(
    sleepingList.reduce((acc, s) => acc + (s.estMemoryMB || 0), 0).toFixed(1)
  );
  const estActiveMB = Number(
    activeList.reduce((acc, s) => acc + (s.estMemoryMB || 0), 0).toFixed(1)
  );

  const byLayer = {
    functions: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 },
    layout: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 },
    data: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 }
  };
  for (const s of list) {
    const b = byLayer[s.layerGroup] || byLayer.functions;
    b.total += 1;
    if (s.state === 'sleeping') {
      b.sleeping += 1;
      b.savedMB = Number((b.savedMB + (s.estMemoryMB || 0)).toFixed(1));
    } else if (s.state === 'idle') {
      b.idle += 1;
      b.activeMB = Number((b.activeMB + (s.estMemoryMB || 0)).toFixed(1));
    } else {
      b.active += 1;
      b.activeMB = Number((b.activeMB + (s.estMemoryMB || 0)).toFixed(1));
    }
  }

  let heapUsedMB = null;
  let heapLimitMB = null;
  if (hasWindow() && window.performance && window.performance.memory) {
    heapUsedMB = Number((window.performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1));
    heapLimitMB = Number((window.performance.memory.jsHeapSizeLimit / (1024 * 1024)).toFixed(0));
  }

  return {
    ecoMode: currentMode,
    ecoModeMeta: ECO_MODES[currentMode] || ECO_MODES.auto,
    sleepPolicy: { ...currentSleepPolicy },
    globalActivityState,
    isWindowBlurred,
    lastSleepReason,
    activeCount: activeList.length,
    idleCount: idleList.length,
    sleepingCount: sleepingList.length,
    totalCount: list.length,
    estSavedMB,
    estActiveMB,
    totalEstimatedMBReclaimedEver,
    totalCleanShutdowns,
    heapUsedMB,
    heapLimitMB,
    totalReclaimedCount,
    lastRouteTransition,
    byLayer,
    sleepEventsLog: sleepEventsLog.slice(0, 12),
    subsystems: list
  };
}

export function subscribeLifecycle(cb) {
  if (typeof cb !== 'function') return () => {};
  subscribers.add(cb);
  cb(getLifecycleSnapshot());
  return () => subscribers.delete(cb);
}
