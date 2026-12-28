/**
 * examFocusDndEngine.js — Bilingual Exam Room Do-Not-Disturb (Không Làm Phiền Khi Thi) Engine (v122)
 *
 * Automatically shields the learner during active IELTS / TOEIC / VSTEP / Cambridge / HSK 1–9 exams:
 *  1. Sets `document.documentElement.dataset.examDnd = 'true'` & `dataset.examSession = 'true'` so
 *     floating navigation chrome, bottom dock, AI Copilot orb, Co-Play invites, and ticker bars
 *     gracefully vanish without overlap on any mobile or desktop screen.
 *  2. Coordinates `BackgroundMusicPlayer` to pause gently while the exam runs and restore on exit.
 *  3. Filters non-critical toasts in `ToastContainer` so only exam-essential alerts (submit score,
 *     audio/file export, draft recovery, errors/warnings) appear during the test.
 *  4. Exposes a 1-tap manual toggle (`🔕 Không Làm Phiền: BẬT / TẮT`) directly in the exam top bar
 *     plus persistent auto-activate preference (`kids_exam_dnd_auto_v1`, default ON).
 */

export const EXAM_DND_EVENT = 'kids-exam-dnd-changed';
const AUTO_DND_STORAGE_KEY = 'kids_exam_dnd_auto_v1';

function readAutoDndPref() {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(AUTO_DND_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

let dndState = {
  active: false,
  inExamSession: false,
  autoEnableOnExam: readAutoDndPref(),
  silenceBgm: true,
  hideFloatingChrome: true,
  blockNonExamToasts: true,
  suppressedToastCount: 0,
  examTitle: '',
  examLang: 'en', // 'en' | 'zh'
  examMode: 'practice', // 'exam' | 'practice'
  enteredAt: 0
};

const listeners = new Set();

function syncDocumentDndAttributes() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  if (dndState.inExamSession) {
    root.dataset.examSession = 'true';
  } else {
    delete root.dataset.examSession;
  }
  if (dndState.active) {
    root.dataset.examDnd = 'true';
  } else {
    delete root.dataset.examDnd;
  }
}

function emitDndChange() {
  syncDocumentDndAttributes();
  const snap = getExamDndState();
  listeners.forEach((fn) => {
    try {
      fn(snap);
    } catch {}
  });
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(EXAM_DND_EVENT, { detail: snap }));
    } catch {}
  }
}

export function getExamDndState() {
  return { ...dndState };
}

export function isExamDndActive() {
  return Boolean(dndState.active);
}

export function subscribeExamDnd(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Called when entering an active English or HSK exam runner.
 * Automatically activates Do-Not-Disturb when `autoEnableOnExam` is ON (default true)
 * or whenever strict timed `examMode === 'exam'` starts.
 */
export function enterExamSession({
  examTitle = '',
  examLang = 'en',
  examMode = 'practice',
  forceActive = null
} = {}) {
  const autoPref = readAutoDndPref();
  const shouldActivate =
    typeof forceActive === 'boolean'
      ? forceActive
      : autoPref || examMode === 'exam';

  dndState = {
    ...dndState,
    inExamSession: true,
    autoEnableOnExam: autoPref,
    active: shouldActivate,
    suppressedToastCount: 0,
    examTitle: String(examTitle || '').slice(0, 120),
    examLang: examLang === 'zh' ? 'zh' : 'en',
    examMode: examMode === 'exam' ? 'exam' : 'practice',
    enteredAt: Date.now()
  };
  emitDndChange();
  return getExamDndState();
}

/**
 * Called when exiting the exam runner (returning to catalog or unmounting).
 * Cleanly restores all normal UI chrome, BGM & notifications.
 */
export function exitExamSession() {
  if (!dndState.inExamSession && !dndState.active) return getExamDndState();
  dndState = {
    ...dndState,
    inExamSession: false,
    active: false,
    suppressedToastCount: 0,
    examTitle: '',
    enteredAt: 0
  };
  emitDndChange();
  return getExamDndState();
}

/**
 * 1-tap toggle right inside the Exam Hall header (`🔕 Không Làm Phiền: BẬT / TẮT`).
 */
export function toggleExamDndMode(forceNext = null) {
  const nextActive = typeof forceNext === 'boolean' ? forceNext : !dndState.active;
  dndState = {
    ...dndState,
    active: nextActive
  };
  emitDndChange();
  return getExamDndState();
}

export function setExamDndAutoPreference(enabled = true) {
  const next = Boolean(enabled);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(AUTO_DND_STORAGE_KEY, next ? '1' : '0');
    }
  } catch {}
  dndState = {
    ...dndState,
    autoEnableOnExam: next
  };
  emitDndChange();
  return getExamDndState();
}

const EXAM_ESSENTIAL_TOAST_RE =
  /(nộp bài|kết quả|quy đổi|band|hsk|ielts|toeic|vstep|cambridge|âm thanh|audio|wav|word|docx|khôi phục|không làm phiền|tập trung|phòng thi|micro|mic|đáp án|câu hỏi|ôn lại)/i;

/**
 * Determines whether a toast notification should be displayed while Exam DND is active.
 * Always passes critical errors/warnings and exam-essential feedback; silences unrelated chatter.
 */
export function shouldAllowToastInExamDnd(toast) {
  if (!dndState.active || !dndState.blockNonExamToasts) return true;
  if (!toast) return false;
  if (toast.examCritical === true) return true;
  if (toast.type === 'error' || toast.type === 'warning') return true;
  const msg = String(toast.message || '');
  if (EXAM_ESSENTIAL_TOAST_RE.test(msg)) return true;
  return false;
}

export function recordSuppressedExamToast() {
  if (!dndState.active) return;
  dndState = {
    ...dndState,
    suppressedToastCount: dndState.suppressedToastCount + 1
  };
}
