/**
 * systemAutopilotEngine.js — Unified Full-System Automatic Operations Engine (V26.0)
 *
 * Minimizes manual clicks & repetitive operations across the ENTIRE learning platform:
 *  1. autoSpeak          — Automatically pronounces prompts, dialogue turns, exercises & flashcards.
 *  2. autoAdvance        — Smooth hands-free transition to next question / dialogue page / next Hanzi char.
 *  3. autoMicDialogue    — Hands-free live microphone wake right after machine finishes speaking.
 *  4. autoSmartResume    — Automatically saves & restores last active topic, scenario & page.
 *  5. autoMaintainSmooth — Automatically triggers lightweight anti-lag & sync flush without manual clicks.
 *
 * Master switch (`masterEnabled`) defaults to `true` so the entire platform works effortlessly out-of-the-box,
 * while giving users an instant 1-tap toggle in Header (`⚡ Auto`) + pause-on-interaction respect.
 */

export const AUTOPILOT_STORAGE_KEY = 'kids_system_autopilot_v1';
export const AUTOPILOT_EVENT = 'kids-system-autopilot-changed';

export const DEFAULT_AUTOPILOT_CONFIG = {
  masterEnabled: true,
  autoSpeak: true,
  autoAdvance: true,
  autoMicDialogue: true,
  autoSmartResume: true,
  autoMaintainSmooth: true,
  exerciseAdvanceCorrectMs: 1650,
  exerciseAdvanceWrongMs: 3200,
  scenarioAdvanceMs: 2800
};

let cachedConfig = null;
const listeners = new Set();

function hasWindow() {
  return typeof window !== 'undefined';
}

function sanitizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    masterEnabled: src.masterEnabled !== undefined ? Boolean(src.masterEnabled) : true,
    autoSpeak: src.autoSpeak !== undefined ? Boolean(src.autoSpeak) : true,
    autoAdvance: src.autoAdvance !== undefined ? Boolean(src.autoAdvance) : true,
    autoMicDialogue: src.autoMicDialogue !== undefined ? Boolean(src.autoMicDialogue) : true,
    autoSmartResume: src.autoSmartResume !== undefined ? Boolean(src.autoSmartResume) : true,
    autoMaintainSmooth: src.autoMaintainSmooth !== undefined ? Boolean(src.autoMaintainSmooth) : true,
    exerciseAdvanceCorrectMs: Math.max(900, Math.min(5000, Number(src.exerciseAdvanceCorrectMs) || 1650)),
    exerciseAdvanceWrongMs: Math.max(1500, Math.min(7000, Number(src.exerciseAdvanceWrongMs) || 3200)),
    scenarioAdvanceMs: Math.max(1200, Math.min(6000, Number(src.scenarioAdvanceMs) || 2800))
  };
}

export function getAutopilotConfig() {
  if (cachedConfig) return { ...cachedConfig };
  if (!hasWindow()) return { ...DEFAULT_AUTOPILOT_CONFIG };
  try {
    const raw = window.localStorage.getItem(AUTOPILOT_STORAGE_KEY);
    cachedConfig = raw ? sanitizeConfig(JSON.parse(raw)) : { ...DEFAULT_AUTOPILOT_CONFIG };
  } catch {
    cachedConfig = { ...DEFAULT_AUTOPILOT_CONFIG };
  }
  return { ...cachedConfig };
}

function broadcastAutopilot(next) {
  cachedConfig = next;
  if (hasWindow()) {
    try {
      window.localStorage.setItem(AUTOPILOT_STORAGE_KEY, JSON.stringify(next));
    } catch {}
    try {
      document.documentElement.setAttribute('data-system-autopilot', next.masterEnabled ? 'on' : 'off');
    } catch {}
    window.dispatchEvent(new CustomEvent(AUTOPILOT_EVENT, { detail: { ...next } }));
  }
  listeners.forEach((fn) => {
    try {
      fn({ ...next });
    } catch {}
  });
}

export function updateAutopilotConfig(partial = {}) {
  const cur = getAutopilotConfig();
  const next = sanitizeConfig({ ...cur, ...partial });
  broadcastAutopilot(next);
  return { ...next };
}

export function toggleMasterAutopilot() {
  const cur = getAutopilotConfig();
  return updateAutopilotConfig({ masterEnabled: !cur.masterEnabled });
}

export function isAutopilotFeatureActive(featureKey) {
  const cfg = getAutopilotConfig();
  if (!cfg.masterEnabled) return false;
  if (!featureKey) return true;
  return Boolean(cfg[featureKey]);
}

export function subscribeAutopilot(callback) {
  if (typeof callback !== 'function') return () => {};
  listeners.add(callback);
  const onEvt = () => callback(getAutopilotConfig());
  if (hasWindow()) {
    window.addEventListener(AUTOPILOT_EVENT, onEvt);
  }
  return () => {
    listeners.delete(callback);
    if (hasWindow()) {
      window.removeEventListener(AUTOPILOT_EVENT, onEvt);
    }
  };
}

/**
 * Computes effective summary for compact UI badges & tests.
 */
export function getAutopilotSummary(cfg = getAutopilotConfig()) {
  const flags = [
    cfg.autoSpeak,
    cfg.autoAdvance,
    cfg.autoMicDialogue,
    cfg.autoSmartResume,
    cfg.autoMaintainSmooth
  ];
  const activeCount = cfg.masterEnabled ? flags.filter(Boolean).length : 0;
  return {
    enabled: Boolean(cfg.masterEnabled),
    activeCount,
    totalCount: flags.length,
    label: cfg.masterEnabled ? `Tự Động (${activeCount}/${flags.length})` : 'Thủ Công'
  };
}

// Auto-apply DOM attribute on module import
if (hasWindow() && typeof document !== 'undefined') {
  try {
    const initial = getAutopilotConfig();
    document.documentElement.setAttribute('data-system-autopilot', initial.masterEnabled ? 'on' : 'off');
  } catch {}
}
