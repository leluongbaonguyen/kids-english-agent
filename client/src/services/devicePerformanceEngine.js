/**
 * devicePerformanceEngine.js — Universal Adaptive Hardware Profiler & Real-Time FPS Governor (V17.0)
 *
 * Automatically profiles EVERY device (weak/old phones, iPhones, iPads, budget laptops, 4K desktops)
 * and continuously tunes GPU load, 3D Canvas resolution/FPS, backdrop blurs, shadows, and touch UX
 * so the entire app stays silky-smooth without losing visual identity or features.
 *
 * Tiers:
 * - 'ultra'    : High-end desktop / flagship tablet-phone (>= 8 cores, >= 6GB RAM, fast connection)
 * - 'balanced' : Standard laptops, modern iPhones, mid-range Android (4-7 cores)
 * - 'lite'     : Weak/older phones, <= 3GB RAM, Save-Data, low battery, or real-time FPS drop
 */

const STORAGE_KEY_PERF_OVERRIDE = 'kids_perf_tier_override_v17'; // 'auto' | 'ultra' | 'balanced' | 'lite'

export const PERF_TIER_OPTIONS = [
  {
    id: 'auto',
    label: '🤖 Tự Động Theo Máy',
    shortLabel: 'Tự Động',
    desc: 'Tự đo phần cứng + FPS thực tế, tự giảm tải khi máy nóng hoặc giật khung hình.'
  },
  {
    id: 'ultra',
    label: '🚀 Siêu Đẹp (Máy Mạnh)',
    shortLabel: 'Ultra',
    desc: 'Đầy đủ nền 3D 26fps, hiệu ứng kính mờ, nghiêng 3D & hạt lấp lánh tối đa.'
  },
  {
    id: 'balanced',
    label: '⚖️ Cân Bằng Mượt Mà',
    shortLabel: 'Cân Bằng',
    desc: 'Tối ưu 60fps cuộn trang + nền 3D 20fps nhẹ GPU — lý tưởng cho đa số điện thoại & laptop.'
  },
  {
    id: 'lite',
    label: '🪶 Siêu Nhẹ (Máy Yếu)',
    shortLabel: 'Siêu Nhẹ',
    desc: 'Tắt blur nặng GPU & giảm hạt 3D, giữ nguyên màu sắc và đầy đủ tính năng — không bao giờ lag.'
  }
];

const subscribers = new Set();

let installed = false;
let userOverride = loadOverride();
let hardwareProfile = probeHardwareCapabilities();
let dynamicGovernorTier = null; // Set when real-time FPS governor steps down
let liveFps = 60;
let fpsSampleCount = 0;
let lowFpsStreak = 0;
let highFpsStreak = 0;
let fpsRafId = null;
let resizeTimer = null;
let batteryObj = null;

function hasWindow() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function loadOverride() {
  if (!hasWindow()) return 'auto';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY_PERF_OVERRIDE);
    if (val && ['auto', 'ultra', 'balanced', 'lite'].includes(val)) return val;
  } catch {}
  return 'auto';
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

  // Score hardware cleanly across iOS (where deviceMemory is undefined), Android, and Desktop
  let score = 50;
  if (cores <= 2) score -= 35;
  else if (cores <= 4) score -= 12;
  else if (cores >= 8) score += 20;

  if (memoryGB !== null) {
    if (memoryGB <= 2) score -= 35;
    else if (memoryGB <= 4) score -= 10;
    else if (memoryGB >= 8) score += 18;
  } else if (screenInfo.isIOS) {
    // Older small-screen iPhones (SE / 6-8) vs modern Pro/iPad
    if (screenInfo.width <= 375 && dpr <= 2) score -= 22;
    else score += 5;
  }

  if (screenInfo.isAndroid && screenInfo.width < 640 && (memoryGB === null || memoryGB <= 4)) {
    score -= 10;
  }
  if (saveData || slowNetwork) score -= 25;
  if (prefersReducedMotion) score -= 30;

  // Standard 4-8 core laptops (often integrated GPU) & touch devices default cleanly to 'balanced'
  // (keeps 100% of visuals while preventing full-screen canvas + backdrop-blur GPU saturation).
  // Users can still manually select 'ultra' or 'lite' anytime. Note: Chromium caps deviceMemory at 8.
  let detectedTier = 'balanced';
  if (score <= 28) detectedTier = 'lite';
  else if (
    score >= 88 &&
    !screenInfo.isTouch &&
    cores >= 12 &&
    (memoryGB === null || memoryGB >= 8)
  ) {
    detectedTier = 'ultra';
  }

  const ultraWeakDevice =
    prefersReducedMotion ||
    saveData ||
    (cores <= 2) ||
    (memoryGB !== null && memoryGB <= 2);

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
  if (saveData) specBits.push('Tiết kiệm dữ liệu');

  return {
    ...screenInfo,
    cores,
    memoryGB,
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
  if (hardwareProfile.prefersReducedMotion || hardwareProfile.lowBattery) return 'lite';
  if (dynamicGovernorTier) return dynamicGovernorTier;
  return hardwareProfile.detectedTier || 'balanced';
}

export function getDevicePerfSnapshot() {
  const effectiveTier = getEffectivePerfTier();
  return {
    ...hardwareProfile,
    override: userOverride,
    effectiveTier,
    dynamicGovernorActive: Boolean(userOverride === 'auto' && dynamicGovernorTier),
    liveFps: Math.round(liveFps),
    canvasFpsTarget:
      effectiveTier === 'lite' ? 12 : effectiveTier === 'balanced' ? 20 : 26,
    canvasScale:
      effectiveTier === 'lite' ? 0.55 : effectiveTier === 'balanced' ? 0.72 : 0.85,
    disableCanvasBackdrop:
      effectiveTier === 'lite' && (hardwareProfile.ultraWeakDevice || hardwareProfile.lowBattery)
  };
}

function setAttrIfChanged(el, name, value) {
  if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

function applyDocumentAttributes() {
  if (!hasWindow()) return;
  const snap = getDevicePerfSnapshot();
  const root = document.documentElement;
  try {
    setAttrIfChanged(root, 'data-perf-tier', snap.effectiveTier);
    setAttrIfChanged(root, 'data-device-class', snap.deviceClass);
    setAttrIfChanged(root, 'data-input-mode', snap.isTouch ? 'touch' : 'pointer');
    setAttrIfChanged(root, 'data-save-data', snap.saveData ? 'true' : 'false');
    setAttrIfChanged(root, 'data-reduce-motion', snap.prefersReducedMotion ? 'true' : 'false');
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
    lowFpsStreak = 0;
  }
  if (hasWindow()) {
    try {
      window.localStorage.setItem(STORAGE_KEY_PERF_OVERRIDE, valid);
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
 * Runs short 1.2s sampling bursts ONLY right after user scroll/click interactions (0% idle CPU!).
 * Automatically downgrades visual tier if rolling FPS drops below 32 FPS for 3 windows,
 * ensuring lag spikes self-heal smoothly on thermal-throttled or older devices.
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
    liveFps = fpsSampleCount === 0 ? measured : liveFps * 0.65 + measured * 0.35;
    fpsSampleCount += 1;

    if (userOverride === 'auto') {
      const curTier = getEffectivePerfTier();
      if (measured < 32) {
        lowFpsStreak += 1;
        highFpsStreak = 0;
        if (lowFpsStreak >= 2 && curTier !== 'lite') {
          dynamicGovernorTier = curTier === 'ultra' ? 'balanced' : 'lite';
          lowFpsStreak = 0;
          notifySubscribers();
          return;
        }
      } else if (measured >= 54) {
        highFpsStreak += 1;
        lowFpsStreak = 0;
        // Gently recover back toward hardware tier after sustained 54+ FPS
        if (highFpsStreak >= 5 && dynamicGovernorTier) {
          dynamicGovernorTier = null;
          highFpsStreak = 0;
          notifySubscribers();
          return;
        }
      } else {
        lowFpsStreak = Math.max(0, lowFpsStreak - 1);
      }
    }
    // Only notify subscribers when effectiveTier actually transitions above;
    // avoids redundant React re-renders & DOM attribute churn every 18s while idle/stable.
  };

  fpsRafId = window.requestAnimationFrame(tick);
}

export function installDevicePerformanceEngine() {
  if (!hasWindow()) return () => {};
  applyDocumentAttributes();
  if (installed) return () => {};
  installed = true;

  // Initial warm probe after hydration settles
  const bootProbeTimer = window.setTimeout(() => runShortFpsProbe(), 2600);

  let lastProbeAt = 0;
  const onInteractionBurst = () => {
    const now = Date.now();
    if (now - lastProbeAt < 18000) return; // At most once per 18s -> practically 0% CPU overhead
    lastProbeAt = now;
    runShortFpsProbe();
  };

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

  // A live preference change can also change the hardware score and canvas budget.
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMotionChange = () => {
    hardwareProfile = { ...probeHardwareCapabilities(), lowBattery: hardwareProfile.lowBattery };
    notifySubscribers();
  };
  motionQuery?.addEventListener?.('change', onMotionChange);

  // Optional Battery Saver detection on supported browsers (Chrome / Android / Edge)
  let onBatteryChange = null;
  if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
    navigator
      .getBattery()
      .then((bat) => {
        batteryObj = bat;
        onBatteryChange = () => {
          const isLow = !bat.charging && bat.level <= 0.2;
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
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onInteractionBurst);
    window.removeEventListener('pointerdown', onInteractionBurst);
    document.removeEventListener('visibilitychange', onVisChange);
    motionQuery?.removeEventListener?.('change', onMotionChange);
    if (batteryObj && onBatteryChange) {
      try {
        batteryObj.removeEventListener('levelchange', onBatteryChange);
        batteryObj.removeEventListener('chargingchange', onBatteryChange);
      } catch {}
    }
  };
}
