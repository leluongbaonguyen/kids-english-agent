/**
 * devicePerformanceEngine.js — Universal Auto-Adaptive Hardware Profiler,
 * Legacy GPU Detector & Real-Time Anti-Lag FPS/LongTask Governor (V62.0)
 *
 * Automatically profiles EVERY device on Frame 0 (old/weak Android phones, older iPhones,
 * legacy 4GB laptops with integrated Intel HD / Mali / Adreno / software GPUs, and 4K desktops)
 * and continuously self-tunes visual quality & GPU load so old devices stay buttery-smooth
 * and NEVER freeze, while strong devices enjoy full visual fidelity.
 *
 * Tiers:
 * - 'ultra'    : High-end desktop (>= 12 cores, >= 8GB RAM, discrete GPU, non-touch)
 * - 'balanced' : Modern laptops, mid/high phones & tablets
 * - 'lite'     : Old/weak devices, <= 4GB RAM + <= 4 cores, legacy/software GPU,
 *                Save-Data, low battery, or real-time FPS / Long-Task freeze protection
 */

const STORAGE_KEY_PERF_OVERRIDE = 'kids_perf_tier_override_v17'; // 'auto' | 'ultra' | 'balanced' | 'lite'
export const AUTO_PERF_DEFAULT_MIGRATION_KEY = 'kids_perf_auto_v62';

export const PERF_TIER_OPTIONS = [
  {
    id: 'auto',
    label: '🤖 Tự Động Theo Máy (Khuyên dùng)',
    shortLabel: 'Tự Động',
    desc: 'Tự đo CPU/RAM/GPU + FPS & độ trễ thực tế, tự hạ tải khi máy yếu hoặc có dấu hiệu giật/đơ.'
  },
  {
    id: 'ultra',
    label: '🚀 Siêu Đẹp (Máy Mạnh)',
    shortLabel: 'Ultra',
    desc: 'Đầy đủ hiệu ứng kính mờ, nghiêng thẻ 3D & hạt lấp lánh tối đa.'
  },
  {
    id: 'balanced',
    label: '⚖️ Cân Bằng Mượt Mà',
    shortLabel: 'Cân Bằng',
    desc: 'Tối ưu 60fps cuộn trang nhẹ GPU — lý tưởng cho đa số điện thoại & laptop.'
  },
  {
    id: 'lite',
    label: '🪶 Siêu Nhẹ (Máy Cũ / Yếu)',
    shortLabel: 'Siêu Nhẹ',
    desc: 'Tắt hoàn toàn blur/SVG nền nặng & hiệu ứng động thừa, giữ trọn nội dung và không bao giờ đơ.'
  }
];

const subscribers = new Set();

let installed = false;
let userOverride = loadOverride();
let hardwareProfile = probeHardwareCapabilities();
let dynamicGovernorTier = null; // Set when real-time FPS or Long-Task governor steps down
let autoAntiLagEngaged = false;
let liveFps = 60;
let fpsSampleCount = 0;
let lowFpsStreak = 0;
let highFpsStreak = 0;
let fpsRafId = null;
let resizeTimer = null;
let batteryObj = null;
let stallObserver = null;

function hasWindow() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function loadOverride() {
  if (!hasWindow()) return 'auto';
  try {
    // One-time v62 migration: default EVERY device & account to Auto-Adaptive mode
    if (window.localStorage.getItem(AUTO_PERF_DEFAULT_MIGRATION_KEY) !== '1') {
      window.localStorage.setItem(STORAGE_KEY_PERF_OVERRIDE, 'auto');
      window.localStorage.setItem(AUTO_PERF_DEFAULT_MIGRATION_KEY, '1');
      return 'auto';
    }
    const val = window.localStorage.getItem(STORAGE_KEY_PERF_OVERRIDE);
    if (val && ['auto', 'ultra', 'balanced', 'lite'].includes(val)) return val;
  } catch {}
  return 'auto';
}

/**
 * Ultra-fast (<1ms) safe GPU renderer probe to catch software rasterizers & legacy GPUs
 * on old laptops/phones BEFORE the first heavy frame paints.
 */
function detectLegacyGpu() {
  if (!hasWindow()) return { legacyGpu: false, gpuRenderer: '' };
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })
      || canvas.getContext('experimental-webgl');
    if (!gl) return { legacyGpu: true, gpuRenderer: 'No WebGL' };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}

    const legacyPattern = /swiftshader|llvmpipe|software|microsoft basic render|warp|intel\(r\)\s*hd\s*graphics\s*(?:2000|3000|4000|4200|4400|4600|5000|510|515|520|530|5500|615|620)|intel\(r\)\s*uhd\s*graphics\s*(?:600|605)|mali-(?:400|450|t6|t7|t8|g31|g51|g52)|adreno\s*\(tm\)\s*[345]\d\d|powervr|sgx/i;
    return {
      legacyGpu: legacyPattern.test(renderer),
      gpuRenderer: renderer.slice(0, 64)
    };
  } catch {
    return { legacyGpu: false, gpuRenderer: '' };
  }
}

function classifyDeviceScreen() {
  if (!hasWindow()) {
    return { deviceClass: 'laptop', width: 1280, height: 800, isTouch: false, isIOS: false, isAndroid: false };
  }
  const w = Math.min(window.innerWidth || 1280, document.documentElement?.clientWidth || window.innerWidth || 1280);
  const h = window.innerHeight || 800;
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isTouch =
    Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
    'ontouchstart' in window ||
    (navigator.maxTouchPoints || 0) > 0;

  let deviceClass = 'laptop';
  if (w <= 375) deviceClass = 'xs-phone';
  else if (w < 640) deviceClass = 'phone';
  else if (w <= 1024) deviceClass = 'tablet';
  else if (w >= 1920) deviceClass = 'desktop-4k';

  return { deviceClass, width: w, height: h, isTouch, isIOS, isAndroid };
}

function probeHardwareCapabilities() {
  const screenInfo = classifyDeviceScreen();
  if (!hasWindow()) {
    return {
      ...screenInfo,
      cores: 4,
      memoryGB: null,
      legacyGpu: false,
      gpuRenderer: '',
      saveData: false,
      connectionType: '4g',
      prefersReducedMotion: false,
      lowBattery: false,
      detectedTier: 'balanced',
      ultraWeakDevice: false,
      deviceLabel: 'Thiết bị tiêu chuẩn'
    };
  }

  const cores = Number(navigator.hardwareConcurrency) || (screenInfo.isTouch ? 4 : 6);
  const memoryGB = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : null;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const connectionType = String(conn?.effectiveType || '4g');
  const slowNetwork = connectionType === 'slow-2g' || connectionType === '2g' || connectionType === '3g';
  const prefersReducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const dpr = Math.min(4, window.devicePixelRatio || 1);
  const { legacyGpu, gpuRenderer } = detectLegacyGpu();

  // Score hardware accurately across old laptops (4-core 4GB Intel HD), old Android/iPhones, and modern desktops
  let score = 50;
  if (cores <= 2) score -= 40;
  else if (cores <= 4) score -= 18;
  else if (cores >= 8) score += 20;

  if (memoryGB !== null) {
    if (memoryGB <= 2) score -= 40;
    else if (memoryGB <= 4) score -= 20;
    else if (memoryGB >= 8) score += 18;
  } else if (screenInfo.isIOS) {
    if (screenInfo.width <= 390 && dpr <= 2) score -= 28;
    else score += 5;
  }

  if (legacyGpu) score -= 32;
  if (screenInfo.isAndroid && screenInfo.width < 640 && (memoryGB === null || memoryGB <= 4)) {
    score -= 18;
  }
  if (saveData || slowNetwork) score -= 28;
  if (prefersReducedMotion) score -= 35;

  const ultraWeakDevice =
    legacyGpu ||
    prefersReducedMotion ||
    saveData ||
    slowNetwork ||
    cores <= 2 ||
    (memoryGB !== null && memoryGB <= 3) ||
    (cores <= 4 && memoryGB !== null && memoryGB <= 4);

  let detectedTier = 'balanced';
  if (ultraWeakDevice || score <= 34) {
    detectedTier = 'lite';
  } else if (
    score >= 88 &&
    !screenInfo.isTouch &&
    !legacyGpu &&
    cores >= 12 &&
    (memoryGB === null || memoryGB >= 8)
  ) {
    detectedTier = 'ultra';
  }

  const formText =
    screenInfo.deviceClass === 'xs-phone'
      ? 'Điện thoại nhỏ gọn'
      : screenInfo.deviceClass === 'phone'
        ? screenInfo.isIOS
          ? 'iPhone'
          : screenInfo.isAndroid
            ? 'Android'
            : 'Điện thoại'
        : screenInfo.deviceClass === 'tablet'
          ? screenInfo.isIOS
            ? 'iPad / Tablet'
            : 'Máy tính bảng'
          : screenInfo.deviceClass === 'desktop-4k'
            ? 'Màn hình lớn / 4K'
            : 'Laptop / PC';

  const specBits = [`${cores} nhân CPU`];
  if (memoryGB !== null) specBits.push(`${memoryGB}GB RAM`);
  if (legacyGpu) specBits.push('GPU cũ → Tự tối ưu Siêu Nhẹ');
  if (saveData) specBits.push('Tiết kiệm dữ liệu');

  return {
    ...screenInfo,
    cores,
    memoryGB,
    legacyGpu,
    gpuRenderer,
    saveData,
    connectionType,
    prefersReducedMotion,
    lowBattery: false,
    detectedTier,
    ultraWeakDevice,
    deviceLabel: `${formText} (${specBits.join(' • ')})`
  };
}

export function getEffectivePerfTier() {
  if (userOverride !== 'auto') return userOverride;
  if (hardwareProfile.prefersReducedMotion || hardwareProfile.lowBattery || hardwareProfile.ultraWeakDevice) {
    return 'lite';
  }
  if (dynamicGovernorTier) return dynamicGovernorTier;
  return hardwareProfile.detectedTier || 'balanced';
}

export function getDevicePerfSnapshot() {
  const effectiveTier = getEffectivePerfTier();
  const explicitMotionOn = userOverride === 'ultra' || userOverride === 'balanced';
  const allowMotion =
    explicitMotionOn ||
    (userOverride === 'auto' &&
      effectiveTier !== 'lite' &&
      !hardwareProfile.prefersReducedMotion &&
      !hardwareProfile.lowBattery);
  return {
    ...hardwareProfile,
    override: userOverride,
    effectiveTier,
    allowMotion,
    autoAntiLagEngaged: Boolean(userOverride === 'auto' && (autoAntiLagEngaged || effectiveTier === 'lite')),
    dynamicGovernorActive: Boolean(userOverride === 'auto' && dynamicGovernorTier),
    liveFps: Math.round(liveFps)
  };
}

function setAttrIfChanged(el, name, value) {
  if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

export function applyDocumentAttributes() {
  if (!hasWindow()) return;
  const snap = getDevicePerfSnapshot();
  const root = document.documentElement;
  try {
    setAttrIfChanged(root, 'data-perf-tier', snap.effectiveTier);
    setAttrIfChanged(root, 'data-perf-mode', snap.override);
    setAttrIfChanged(root, 'data-device-class', snap.deviceClass);
    setAttrIfChanged(root, 'data-input-mode', snap.isTouch ? 'touch' : 'pointer');
    setAttrIfChanged(root, 'data-save-data', snap.saveData ? 'true' : 'false');
    setAttrIfChanged(root, 'data-reduce-motion', snap.prefersReducedMotion ? 'true' : 'false');
    setAttrIfChanged(root, 'data-allow-motion', snap.allowMotion ? 'true' : 'false');
    setAttrIfChanged(root, 'data-legacy-gpu', snap.legacyGpu ? 'true' : 'false');
    setAttrIfChanged(root, 'data-antilag-auto', snap.autoAntiLagEngaged ? 'engaged' : 'standby');
  } catch {}
}

function notifySubscribers() {
  applyDocumentAttributes();
  const snap = getDevicePerfSnapshot();
  subscribers.forEach((cb) => {
    try {
      cb(snap);
    } catch {}
  });
}

export function setPerfTierOverride(nextOverride) {
  const valid = ['auto', 'ultra', 'balanced', 'lite'].includes(nextOverride) ? nextOverride : 'auto';
  userOverride = valid;
  if (valid === 'auto') {
    dynamicGovernorTier = null;
    autoAntiLagEngaged = false;
    lowFpsStreak = 0;
  }
  if (hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_PERF_OVERRIDE, valid);
      window.localStorage.setItem(AUTO_PERF_DEFAULT_MIGRATION_KEY, '1');
    } catch {}
  }
  notifySubscribers();
  return valid;
}

export function subscribeDevicePerf(cb) {
  if (typeof cb !== 'function') return () => {};
  subscribers.add(cb);
  cb(getDevicePerfSnapshot());
  return () => subscribers.delete(cb);
}

/**
 * Lightweight On-Demand Real-Time FPS Governor:
 * Runs short 1.1s sampling bursts ONLY right after user scroll/click interactions (0% idle CPU!).
 * Automatically steps down quality (`ultra -> balanced -> lite`) when FPS drops below 32 FPS
 * (or immediately on <20 FPS severe lag!), preventing freezes on older devices.
 */
function runShortFpsProbe() {
  if (!hasWindow() || document.hidden || fpsRafId !== null) return;
  let frames = 0;
  const start = performance.now();

  const tick = (now) => {
    frames += 1;
    const elapsed = now - start;
    if (elapsed < 1100) {
      fpsRafId = window.requestAnimationFrame(tick);
      return;
    }
    fpsRafId = null;
    if (document.hidden) return;

    const measured = Math.min(120, Math.max(8, (frames * 1000) / Math.max(1, elapsed)));
    liveFps = fpsSampleCount === 0 ? measured : liveFps * 0.6 + measured * 0.4;
    fpsSampleCount += 1;

    if (userOverride === 'auto') {
      const curTier = getEffectivePerfTier();
      if (measured < 32) {
        lowFpsStreak += measured < 20 ? 2 : 1;
        highFpsStreak = 0;
        if (lowFpsStreak >= 2) {
          try {
            window.dispatchEvent(new CustomEvent('kids-zeroloss-reclaim', { detail: { measured } }));
          } catch {}
          const nextDown = curTier === 'ultra' ? 'balanced' : curTier === 'balanced' ? 'lite' : null;
          lowFpsStreak = 0;
          if (nextDown) {
            dynamicGovernorTier = nextDown;
            if (nextDown === 'lite') autoAntiLagEngaged = true;
            notifySubscribers();
            return;
          }
        }
      } else if (measured >= 54 && !hardwareProfile.ultraWeakDevice && !hardwareProfile.legacyGpu) {
        highFpsStreak += 1;
        lowFpsStreak = 0;
        if (highFpsStreak >= 6 && dynamicGovernorTier) {
          dynamicGovernorTier = dynamicGovernorTier === 'lite' ? 'balanced' : null;
          if (dynamicGovernorTier !== 'lite') autoAntiLagEngaged = false;
          highFpsStreak = 0;
          notifySubscribers();
          return;
        }
      } else {
        lowFpsStreak = Math.max(0, lowFpsStreak - 1);
      }
    }
  };

  fpsRafId = window.requestAnimationFrame(tick);
}

export function installDevicePerformanceEngine() {
  if (!hasWindow()) return () => {};
  applyDocumentAttributes();
  if (installed) return () => {};
  installed = true;

  // Initial warm probe after hydration settles
  const bootProbeTimer = window.setTimeout(() => runShortFpsProbe(), 2200);

  let lastProbeAt = 0;
  const onInteractionBurst = () => {
    const now = Date.now();
    if (now - lastProbeAt < 14000) return;
    lastProbeAt = now;
    runShortFpsProbe();
  };

  // Zero-CPU Passive Long-Task Anti-Freeze Shield:
  // If an older CPU stalls >= 180ms three times within 15s, immediately drop to 'lite' + reclaim memory!
  const recentStallTimes = [];
  try {
    if (typeof window.PerformanceObserver === 'function') {
      const supported = PerformanceObserver.supportedEntryTypes || [];
      if (supported.includes('longtask')) {
        stallObserver = new PerformanceObserver((list) => {
          if (userOverride !== 'auto' || getEffectivePerfTier() === 'lite') return;
          const now = Date.now();
          for (const entry of list.getEntries()) {
            if (entry.duration >= 180) recentStallTimes.push(now);
          }
          while (recentStallTimes.length > 0 && now - recentStallTimes[0] > 15000) {
            recentStallTimes.shift();
          }
          if (recentStallTimes.length >= 3) {
            recentStallTimes.length = 0;
            dynamicGovernorTier = 'lite';
            autoAntiLagEngaged = true;
            try {
              window.dispatchEvent(new CustomEvent('kids-zeroloss-reclaim', { detail: { reason: 'longtask_freeze_shield' } }));
            } catch {}
            notifySubscribers();
          }
        });
        stallObserver.observe({ type: 'longtask', buffered: false });
      }
    }
  } catch {}

  const onResize = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nextScreen = classifyDeviceScreen();
      if (
        nextScreen.deviceClass !== hardwareProfile.deviceClass ||
        nextScreen.isTouch !== hardwareProfile.isTouch
      ) {
        hardwareProfile = { ...hardwareProfile, ...nextScreen };
        notifySubscribers();
      }
    }, 180);
  };

  const onVisChange = () => {
    if (document.hidden && fpsRafId !== null) {
      window.cancelAnimationFrame(fpsRafId);
      fpsRafId = null;
    }
  };

  let onBatteryChange = null;
  if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
    navigator
      .getBattery()
      .then((bat) => {
        batteryObj = bat;
        onBatteryChange = () => {
          const isLow = !bat.charging && bat.level <= 0.22;
          if (isLow !== hardwareProfile.lowBattery) {
            hardwareProfile = { ...hardwareProfile, lowBattery: isLow };
            notifySubscribers();
          }
        };
        onBatteryChange();
        bat.addEventListener('levelchange', onBatteryChange);
        bat.addEventListener('chargingchange', onBatteryChange);
      })
      .catch(() => {});
  }

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onInteractionBurst, { passive: true });
  window.addEventListener('pointerdown', onInteractionBurst, { passive: true });
  document.addEventListener('visibilitychange', onVisChange);

  return () => {
    installed = false;
    window.clearTimeout(bootProbeTimer);
    if (resizeTimer) window.clearTimeout(resizeTimer);
    if (fpsRafId !== null) window.cancelAnimationFrame(fpsRafId);
    try { stallObserver?.disconnect(); } catch {}
    stallObserver = null;
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onInteractionBurst);
    window.removeEventListener('pointerdown', onInteractionBurst);
    document.removeEventListener('visibilitychange', onVisChange);
    if (batteryObj && onBatteryChange) {
      try {
        batteryObj.removeEventListener('levelchange', onBatteryChange);
        batteryObj.removeEventListener('chargingchange', onBatteryChange);
      } catch {}
    }
  };
}
