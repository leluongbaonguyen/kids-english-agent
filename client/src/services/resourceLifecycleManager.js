/**
 * resourceLifecycleManager.js — Smart Auto-Sleep, Lazy Hydration & Memory Reclamation Engine
 *
 * Ensures heavy modules, animations, 3D canvas loops, WebAudio contexts,
 * background intervals, and large JS dictionaries hibernate at 0% CPU/RAM
 * whenever hidden, idle, or navigated away from, waking only on demand.
 */

const STORAGE_KEY_ECO_MODE = 'kids_eco_performance_mode_v1'; // 'auto' | 'eco' | 'always_on'

export const ECO_MODES = {
  auto: {
    id: 'auto',
    label: '🌿 Tự Động Ngủ Đông',
    shortLabel: 'Auto-Eco',
    desc: 'Mượt khi dùng • Ngủ sau 35s rảnh & xả RAM nặng sau 90s hoặc khi ẩn tab',
    idlePauseMs: 35000,
    deepSleepMs: 90000
  },
  eco: {
    id: 'eco',
    label: '🔋 Siêu Tiết Kiệm RAM',
    shortLabel: 'Siêu Nhẹ',
    desc: 'Tắt hiệu ứng nặng GPU, giảm DOM tối đa, xả cache ngay khi chuyển tab',
    idlePauseMs: 12000,
    deepSleepMs: 25000
  },
  always_on: {
    id: 'always_on',
    label: '⚡ Hiệu Năng Tối Đa',
    shortLabel: 'Tối Đa',
    desc: 'Giữ ấm dữ liệu lâu hơn (chỉ tạm dừng đồ họa khi ẩn tab trình duyệt)',
    idlePauseMs: 180000,
    deepSleepMs: 600000
  }
};

const subsystems = new Map();
const subscribers = new Set();

let installed = false;
let currentMode = loadInitialMode();
let globalActivityState = 'active'; // 'active' | 'idle' | 'sleeping'
let lastInteractionAt = Date.now();
let currentActiveRoute = 'home';
let totalReclaimedCount = 0;
let lastRouteTransition = null;
let idleCheckTimer = null;
let routeCleanupTimers = new Map();

function isMobileViewport() {
  return hasWindow() && (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
}

function hasWindow() {
  return typeof window !== 'undefined';
}

function loadInitialMode() {
  if (!hasWindow()) return 'auto';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_ECO_MODE);
    if (saved && ECO_MODES[saved]) return saved;
  } catch {}
  return 'auto';
}

function applyHtmlEcoAttribute(modeId) {
  if (!hasWindow() || typeof document === 'undefined') return;
  try {
    document.documentElement.setAttribute('data-eco-mode', modeId);
  } catch {}
}

function notifySubscribers() {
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

export function setEcoMode(nextMode) {
  const valid = ECO_MODES[nextMode] ? nextMode : 'auto';
  currentMode = valid;
  applyHtmlEcoAttribute(valid);
  if (hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_ECO_MODE, valid);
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
 * Register a resource / module / UI loop so it participates in Auto-Sleep & Memory Reclamation.
 */
export function registerSubsystem({
  id,
  name,
  category = 'data', // 'render' | 'data' | 'audio' | 'ai' | 'timer'
  routeScope = null, // optional tab id or array of tab ids
  estMemoryMB = 1.0,
  canHibernate = true,
  initialState = 'active',
  onIdle = null,
  onSleep = null,
  onWake = null
}) {
  if (!id) return () => {};
  const existing = subsystems.get(id);
  const entry = {
    id,
    name: name || id,
    category,
    routeScope: Array.isArray(routeScope) ? routeScope : routeScope ? [routeScope] : null,
    estMemoryMB: Number(estMemoryMB) || 0,
    canHibernate,
    state: existing ? existing.state : initialState, // 'active' | 'idle' | 'sleeping'
    lastActiveAt: Date.now(),
    sleepReason: null,
    onIdle,
    onSleep,
    onWake
  };
  subsystems.set(id, entry);
  notifySubscribers();

  return () => {
    subsystems.delete(id);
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

export function putSubsystemToSleep(id, reason = 'Tạm ngủ tiết kiệm tài nguyên') {
  const entry = subsystems.get(id);
  if (!entry || !entry.canHibernate) return false;
  if (entry.state === 'sleeping') return false;

  entry.state = 'sleeping';
  entry.sleepReason = reason;
  totalReclaimedCount += 1;

  if (typeof entry.onSleep === 'function') {
    try {
      entry.onSleep(reason);
    } catch {}
  }
  notifySubscribers();
  return true;
}

export function hibernateNonEssentialNow(reason = 'Giải phóng bộ nhớ thủ công') {
  let count = 0;
  const isTabHidden = hasWindow() && typeof document !== 'undefined' && Boolean(document.hidden);
  subsystems.forEach((entry) => {
    if (!entry.canHibernate) return;
    // NEVER hibernate subsystems that belong to the currently visible active route!
    if (!isTabHidden && Array.isArray(entry.routeScope) && entry.routeScope.includes(currentActiveRoute)) {
      return;
    }
    if (putSubsystemToSleep(entry.id, reason)) {
      count += 1;
    }
  });
  if (isTabHidden) {
    globalActivityState = 'sleeping';
  }
  notifySubscribers();
  return count;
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
      entry.onWake();
    } catch {}
  }
  notifySubscribers();
}

export function notifyActiveRouteChange(nextTab) {
  const prevTab = currentActiveRoute;
  currentActiveRoute = nextTab || 'home';

  if (prevTab && prevTab !== currentActiveRoute) {
    // Device-aware route cache eviction: aggressive on mobile (3.5s) & Eco (1.2s) so RAM stays feather-light
    const mobileDevice = isMobileViewport();
    const delayMs = currentMode === 'eco' ? 1200 : mobileDevice ? 3500 : 10000;
    lastRouteTransition = {
      from: prevTab,
      to: currentActiveRoute,
      at: Date.now(),
      evictDelayMs: delayMs
    };
    subsystems.forEach((entry) => {
      if (!entry.routeScope || !entry.canHibernate) return;
      const stillVisible = entry.routeScope.includes(currentActiveRoute);
      if (!stillVisible && entry.state !== 'sleeping') {
        const existingTimer = routeCleanupTimers.get(entry.id);
        if (existingTimer) clearTimeout(existingTimer);
        const timer = setTimeout(() => {
          routeCleanupTimers.delete(entry.id);
          const fresh = subsystems.get(entry.id);
          if (fresh && fresh.routeScope && !fresh.routeScope.includes(currentActiveRoute)) {
            putSubsystemToSleep(entry.id, `Xả RAM sau khi rời trang ${prevTab}`);
          }
        }, delayMs);
        routeCleanupTimers.set(entry.id, timer);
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
  }
}

export function reclaimInactiveRouteCachesNow(activeTab = currentActiveRoute) {
  let evicted = 0;
  subsystems.forEach((entry) => {
    if (!entry.routeScope || !entry.canHibernate) return;
    if (!entry.routeScope.includes(activeTab) && entry.state !== 'sleeping') {
      const existingTimer = routeCleanupTimers.get(entry.id);
      if (existingTimer) {
        clearTimeout(existingTimer);
        routeCleanupTimers.delete(entry.id);
      }
      if (putSubsystemToSleep(entry.id, `Xả bộ nhớ tức thì (ngoài trang ${activeTab})`)) {
        evicted += 1;
      }
    }
  });
  return evicted;
}

export function wakeActivity(source = 'user') {
  lastInteractionAt = Date.now();
  let wokeAny = false;

  if (globalActivityState !== 'active') {
    globalActivityState = 'active';
    wokeAny = true;
  }

  subsystems.forEach((entry) => {
    const isOnActiveRoute = Array.isArray(entry.routeScope) && entry.routeScope.includes(currentActiveRoute);
    const shouldWake =
      entry.state === 'idle' ||
      (entry.state === 'sleeping' && (isOnActiveRoute || (entry.category === 'render' && currentMode !== 'eco')));
    if (shouldWake) {
      entry.state = 'active';
      entry.lastActiveAt = lastInteractionAt;
      entry.sleepReason = null;
      wokeAny = true;
      if (typeof entry.onWake === 'function') {
        try {
          entry.onWake(source);
        } catch {}
      }
    }
  });
  if (wokeAny) notifySubscribers();
}

function evaluateIdleAndSleep() {
  if (!hasWindow() || typeof document === 'undefined') return;
  const now = Date.now();
  const modeCfg = ECO_MODES[currentMode] || ECO_MODES.auto;

  if (document.hidden) {
    if (globalActivityState !== 'sleeping') {
      globalActivityState = 'sleeping';
      subsystems.forEach((entry) => {
        if (entry.canHibernate && entry.state !== 'sleeping') {
          putSubsystemToSleep(entry.id, 'Tab trình duyệt đang ẩn');
        }
      });
    }
    return;
  }

  const idleFor = now - lastInteractionAt;
  if (idleFor >= modeCfg.deepSleepMs) {
    if (globalActivityState !== 'sleeping') {
      globalActivityState = 'sleeping';
      subsystems.forEach((entry) => {
        // Keep the active visible page's interactive render subsystem alive while the tab is open
        const isActiveVisibleRender =
          entry.category === 'render' &&
          Array.isArray(entry.routeScope) &&
          entry.routeScope.includes(currentActiveRoute);
        if (entry.canHibernate && entry.state !== 'sleeping' && !isActiveVisibleRender) {
          putSubsystemToSleep(entry.id, `Ngủ đông tự động (rảnh ${Math.round(idleFor / 1000)}s)`);
        }
      });
      notifySubscribers();
    }
  } else if (idleFor >= modeCfg.idlePauseMs) {
    if (globalActivityState === 'active') {
      globalActivityState = 'idle';
      subsystems.forEach((entry) => {
        if (entry.canHibernate && entry.state === 'active') {
          entry.state = 'idle';
          entry.sleepReason = 'Tạm dừng khi không thao tác';
          if (typeof entry.onIdle === 'function') {
            try {
              entry.onIdle();
            } catch {}
          }
        }
      });
      notifySubscribers();
    }
  }
}

export function installResourceLifecycleHooks() {
  if (!hasWindow() || installed) return () => {};
  installed = true;
  applyHtmlEcoAttribute(currentMode);

  let throttleTs = 0;
  const onUserActivity = () => {
    const now = Date.now();
    if (now - throttleTs < 1200 && globalActivityState === 'active') return;
    throttleTs = now;
    wakeActivity('interaction');
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      evaluateIdleAndSleep();
    } else {
      wakeActivity('tab_visible');
    }
  };

  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  events.forEach((ev) => window.addEventListener(ev, onUserActivity, { passive: true }));
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Lightweight 6-second supervisor tick (does almost nothing unless state threshold crossed)
  idleCheckTimer = window.setInterval(() => {
    evaluateIdleAndSleep();
  }, 6000);

  return () => {
    installed = false;
    events.forEach((ev) => window.removeEventListener(ev, onUserActivity));
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (idleCheckTimer) clearInterval(idleCheckTimer);
  };
}

export function getLifecycleSnapshot() {
  const list = Array.from(subsystems.values()).map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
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

  let heapUsedMB = null;
  let heapLimitMB = null;
  if (hasWindow() && window.performance && window.performance.memory) {
    heapUsedMB = Number((window.performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1));
    heapLimitMB = Number((window.performance.memory.jsHeapSizeLimit / (1024 * 1024)).toFixed(0));
  }

  return {
    ecoMode: currentMode,
    ecoModeMeta: ECO_MODES[currentMode] || ECO_MODES.auto,
    globalActivityState,
    activeCount: activeList.length,
    idleCount: idleList.length,
    sleepingCount: sleepingList.length,
    totalCount: list.length,
    estSavedMB,
    estActiveMB,
    heapUsedMB,
    heapLimitMB,
    totalReclaimedCount,
    lastRouteTransition,
    subsystems: list
  };
}

export function subscribeLifecycle(cb) {
  if (typeof cb !== 'function') return () => {};
  subscribers.add(cb);
  cb(getLifecycleSnapshot());
  return () => subscribers.delete(cb);
}
