/**
 * systemPulseState.js — Ref-counted Global Loading & Post-Update Gentle Pulse Coordinator (v99)
 * Sets lightweight HTML attributes (`data-sys-loading`, `data-just-updated`) so the entire
 * system breathes softly with GPU-only opacity/transform pulses during loading & right after updates,
 * then calmly rests once settled to save battery & FPS.
 */

export const LAST_BUILD_KEY = 'kids_last_seen_build_id_v99';
export const SYSTEM_PULSE_EVENT = 'kids-system-pulse-change';
export const JUST_UPDATED_GLOW_MS = 4200;

let activeLoadingCount = 0;
let justUpdatedTimer = null;
let justUpdatedActive = false;

function hasDom() {
  return typeof window !== 'undefined' && typeof document !== 'undefined' && Boolean(document.documentElement);
}

function emitPulseChange() {
  if (!hasDom()) return;
  try {
    window.dispatchEvent(
      new CustomEvent(SYSTEM_PULSE_EVENT, {
        detail: {
          isLoading: activeLoadingCount > 0,
          justUpdated: justUpdatedActive
        }
      })
    );
  } catch {}
}

export function getSystemPulseState() {
  return {
    isLoading: activeLoadingCount > 0,
    justUpdated: justUpdatedActive
  };
}

export function subscribeSystemPulse(cb) {
  if (!hasDom() || typeof cb !== 'function') return () => {};
  const handler = () => cb(getSystemPulseState());
  window.addEventListener(SYSTEM_PULSE_EVENT, handler);
  return () => window.removeEventListener(SYSTEM_PULSE_EVENT, handler);
}

export function acquireSystemLoadingPulse() {
  activeLoadingCount += 1;
  if (hasDom()) {
    document.documentElement.setAttribute('data-sys-loading', 'true');
  }
  emitPulseChange();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLoadingCount = Math.max(0, activeLoadingCount - 1);
    if (hasDom() && activeLoadingCount === 0) {
      document.documentElement.removeAttribute('data-sys-loading');
    }
    emitPulseChange();
  };
}

export function triggerJustUpdatedPulse(durationMs = JUST_UPDATED_GLOW_MS) {
  justUpdatedActive = true;
  if (hasDom()) {
    document.documentElement.setAttribute('data-just-updated', 'true');
  }
  if (justUpdatedTimer) {
    clearTimeout(justUpdatedTimer);
  }
  if (typeof window !== 'undefined') {
    justUpdatedTimer = window.setTimeout(() => {
      justUpdatedTimer = null;
      justUpdatedActive = false;
      if (hasDom()) {
        document.documentElement.removeAttribute('data-just-updated');
      }
      emitPulseChange();
    }, Math.max(2000, Number(durationMs) || JUST_UPDATED_GLOW_MS));
  }
  emitPulseChange();
}

export function initSystemPulseOnBoot(currentBuildId = '') {
  if (!hasDom()) return false;
  const bid = String(currentBuildId || '').trim();
  let detected = Boolean(window.__kidsJustUpdatedReload);
  try {
    const prev = window.localStorage.getItem(LAST_BUILD_KEY) || '';
    if (bid && bid !== 'dev_local') {
      if (prev && prev !== bid) {
        detected = true;
      }
      window.localStorage.setItem(LAST_BUILD_KEY, bid);
    }
  } catch {}
  if (detected) {
    window.__kidsJustUpdatedReload = false;
    triggerJustUpdatedPulse(JUST_UPDATED_GLOW_MS);
  }
  return detected;
}
