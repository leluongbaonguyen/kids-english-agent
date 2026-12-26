/**
 * examDraftRecovery.js — Account-Isolated Auto-Save & Instant Exam Resume Engine
 * Persists lightweight in-progress exam state across refreshes or tab switches
 * without bloating localStorage or storing binary audio blobs.
 */

export const HSK_EXAM_DRAFT_KEY = 'kids_hsk_exam_draft_v1';
export const ENGLISH_EXAM_DRAFT_KEY = 'kids_english_exam_draft_v1';

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function keyFor(suite) {
  return suite === 'english' ? ENGLISH_EXAM_DRAFT_KEY : HSK_EXAM_DRAFT_KEY;
}

function sanitizeAnswersForDraft(answers = {}) {
  const clean = {};
  for (const [k, v] of Object.entries(answers || {})) {
    if (v === undefined || v === null || v === '') continue;
    if (typeof v === 'object' && !Array.isArray(v)) {
      const slim = { ...v };
      delete slim.audioUrl;
      delete slim.speechReport;
      clean[k] = slim;
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

export function saveExamDraft(suite, draft) {
  if (typeof localStorage === 'undefined' || !draft?.examId) return false;
  try {
    const payload = {
      version: 1,
      suite,
      examId: String(draft.examId),
      examTitle: String(draft.examTitle || ''),
      examKind: String(draft.examKind || 'standard'),
      examMeta: draft.examMeta || null,
      examMode: draft.examMode || 'practice',
      currentQIdx: Math.max(0, Number(draft.currentQIdx) || 0),
      totalQuestions: Math.max(1, Number(draft.totalQuestions) || 100),
      answeredCount: Math.max(0, Number(draft.answeredCount) || 0),
      answers: sanitizeAnswersForDraft(draft.answers),
      flaggedMap: draft.flaggedMap || {},
      secondsLeft: Math.max(0, Number(draft.secondsLeft) || 0),
      totalBudgetSec: Math.max(60, Number(draft.totalBudgetSec) || 3600),
      elapsedSec: Math.max(0, Number(draft.elapsedSec) || 0),
      sectionBudgetSec: draft.sectionBudgetSec || {},
      sectionLeftSec: draft.sectionLeftSec || {},
      sectionElapsedSec: draft.sectionElapsedSec || {},
      updatedAt: Date.now()
    };
    localStorage.setItem(keyFor(suite), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadExamDraft(suite) {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(keyFor(suite));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.examId) return null;
    if (Date.now() - (Number(parsed.updatedAt) || 0) > DRAFT_TTL_MS) {
      localStorage.removeItem(keyFor(suite));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearExamDraft(suite) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(keyFor(suite));
  } catch {}
}
