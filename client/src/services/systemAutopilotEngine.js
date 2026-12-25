/**
 * systemAutopilotEngine.js — Unified Full-System Automatic Operations Engine (V28.0)
 *
 * Automates the ENTIRE bilingual learning platform end-to-end with minimal clicks:
 *  1. autoSpeak          — Auto-pronounces prompts, dialogues, lessons, HSK exams, vocab & flashcards.
 *  2. autoAdvance        — Smooth hands-free transition to next question / step / page / Hanzi char.
 *  3. autoMicDialogue    — Hands-free live microphone wake + AI Whisper scoring in voice dialogues.
 *  4. autoVocabPlay      — Hands-free bilingual flashcard & dictionary auto-play / auto-flip deck.
 *  5. autoWriteDemo      — Auto-speaks Hanzi + auto-plays stroke order demo + advances on completion.
 *  6. autoVideoFlow      — Auto-extracts, translates subtitles & builds study package on URL/video pick.
 *  7. autoSmartResume    — Universal cross-module smart resume (remembers exact lesson/page/topic/HSK).
 *  8. autoMaintainSmooth — Zero-Loss 60 FPS GPU anti-lag maintenance + auto check-in/quest claim/sync.
 *
 * Master switch (`masterEnabled`) defaults to `true` so the entire platform runs effortlessly out-of-the-box,
 * with a 1-tap Header toggle (`⚡ Auto`) and 8-switch control matrix (`2×4` even grid).
 */

export const AUTOPILOT_STORAGE_KEY = 'kids_system_autopilot_v1';
export const AUTOPILOT_RESUME_STORAGE_KEY = 'kids_autopilot_smart_resume_v2';
export const AUTOPILOT_EVENT = 'kids-system-autopilot-changed';

export const AUTOPILOT_FEATURES_CATALOG = [
  { key: 'autoSpeak', icon: '🔊', label: 'Tự phát âm', desc: 'Tự đọc Anh–Trung–Việt mọi bài học, đề thi & thẻ từ' },
  { key: 'autoAdvance', icon: '⏭️', label: 'Tự chuyển câu', desc: 'Bắt buộc đọc xong hết mới chuyển câu/trang, không cắt ngang' },
  { key: 'autoMicDialogue', icon: '🎙️', label: 'Tự bật Mic', desc: 'Đối thoại rảnh tay với máy + chấm phát âm Whisper' },
  { key: 'autoVocabPlay', icon: '🃏', label: 'Tự chạy thẻ từ', desc: 'Tự lật & phát âm liên tục kho Anh 3D & HSK 1–9' },
  { key: 'autoWriteDemo', icon: '✍️', label: 'Tự chiếu nét', desc: 'Tự đọc chữ Hán, chạy mẫu nét & chuyển chữ kế' },
  { key: 'autoVideoFlow', icon: '🎬', label: 'Tự dịch Video', desc: 'Dán link là tự tách phụ đề, dịch song ngữ & soạn đề' },
  { key: 'autoSmartResume', icon: '🔖', label: 'Tự nhớ bài học', desc: 'Tự lưu & mở lại đúng trang, bài thi, chủ đề đang học' },
  { key: 'autoMaintainSmooth', icon: '🚀', label: 'Tự mượt 60 FPS', desc: 'Chống lag GPU không mất hiệu ứng + tự điểm danh & đồng bộ' }
];

export const DEFAULT_AUTOPILOT_CONFIG = {
  masterEnabled: true,
  autoSpeak: true,
  autoAdvance: true,
  autoMicDialogue: true,
  autoVocabPlay: true,
  autoWriteDemo: true,
  autoVideoFlow: true,
  autoSmartResume: true,
  autoMaintainSmooth: true,
  finishSpeechBeforeAdvance: true,
  exerciseAdvanceCorrectMs: 1550,
  exerciseAdvanceWrongMs: 3000,
  scenarioAdvanceMs: 2600,
  examAdvanceMs: 1050,
  lessonAdvanceMs: 1450,
  vocabSlideSeconds: 4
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
    autoVocabPlay: src.autoVocabPlay !== undefined ? Boolean(src.autoVocabPlay) : true,
    autoWriteDemo: src.autoWriteDemo !== undefined ? Boolean(src.autoWriteDemo) : true,
    autoVideoFlow: src.autoVideoFlow !== undefined ? Boolean(src.autoVideoFlow) : true,
    autoSmartResume: src.autoSmartResume !== undefined ? Boolean(src.autoSmartResume) : true,
    autoMaintainSmooth: src.autoMaintainSmooth !== undefined ? Boolean(src.autoMaintainSmooth) : true,
    finishSpeechBeforeAdvance: src.finishSpeechBeforeAdvance !== undefined ? Boolean(src.finishSpeechBeforeAdvance) : true,
    exerciseAdvanceCorrectMs: Math.max(850, Math.min(5000, Number(src.exerciseAdvanceCorrectMs) || 1550)),
    exerciseAdvanceWrongMs: Math.max(1400, Math.min(7000, Number(src.exerciseAdvanceWrongMs) || 3000)),
    scenarioAdvanceMs: Math.max(1100, Math.min(6000, Number(src.scenarioAdvanceMs) || 2600)),
    examAdvanceMs: Math.max(600, Math.min(4000, Number(src.examAdvanceMs) || 1050)),
    lessonAdvanceMs: Math.max(800, Math.min(4500, Number(src.lessonAdvanceMs) || 1450)),
    vocabSlideSeconds: Math.max(2, Math.min(12, Number(src.vocabSlideSeconds) || 4))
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

export function enableAllAutopilot() {
  return updateAutopilotConfig({
    masterEnabled: true,
    autoSpeak: true,
    autoAdvance: true,
    autoMicDialogue: true,
    autoVocabPlay: true,
    autoWriteDemo: true,
    autoVideoFlow: true,
    autoSmartResume: true,
    autoMaintainSmooth: true,
    finishSpeechBeforeAdvance: true
  });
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
 * Universal Cross-Module Smart Resume Registry.
 * Stores exact active progress per module so users can resume in 1 tap from Home or reopen directly.
 */
function readResumeStore() {
  if (!hasWindow()) return {};
  try {
    const raw = window.localStorage.getItem(AUTOPILOT_RESUME_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAutopilotResume(scope, entry = {}) {
  if (!scope || !isAutopilotFeatureActive('autoSmartResume')) return null;
  const cleanScope = String(scope).trim();
  const record = {
    scope: cleanScope,
    tab: String(entry.tab || cleanScope),
    title: String(entry.title || '').slice(0, 120),
    subtitle: String(entry.subtitle || '').slice(0, 140),
    icon: String(entry.icon || '⚡'),
    payload: entry.payload && typeof entry.payload === 'object' ? entry.payload : {},
    updatedAt: Date.now()
  };
  if (hasWindow()) {
    try {
      const store = readResumeStore();
      store[cleanScope] = record;
      window.localStorage.setItem(AUTOPILOT_RESUME_STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }
  return record;
}

export function getAutopilotResume(scope) {
  if (!scope) return null;
  const store = readResumeStore();
  return store[String(scope).trim()] || null;
}

export function getLatestAutopilotResume() {
  const store = readResumeStore();
  const values = Object.values(store).filter((v) => v && v.tab && v.title && v.updatedAt);
  if (values.length === 0) return null;
  values.sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
  return values[0];
}

/**
 * Computes effective summary for compact UI badges & tests.
 */
export function getAutopilotSummary(cfg = getAutopilotConfig()) {
  const flags = AUTOPILOT_FEATURES_CATALOG.map((item) => Boolean(cfg[item.key]));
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
