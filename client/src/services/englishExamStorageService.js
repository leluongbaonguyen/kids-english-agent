/**
 * englishExamStorageService.js — Per-Account Persistent History, Best Scores/Bands,
 * Wrong-Answer Notebook & Global Mistake Notebook + Stars Sync for 1,500 IELTS/TOEIC/VSTEP Exams.
 *
 * Uses `kids_*` storage keys registered in `accountSessionEngine.js` & `userStateVault.js`
 * so progress syncs across every device of the signed-in account with zero cross-account leaks!
 */

import { safeLocalGet, safeLocalSet } from './userStateVault.js';
import { awardLearningStars } from './learningProgressHub.js';
import { recordDetailedMistake, beginMistakeBatch, endMistakeBatch } from './mistakeNotebookService.js';
import {
  ENGLISH_CBT_HISTORY_KEY,
  ENGLISH_WRONG_BOOK_KEY,
  ENGLISH_CBT_EVENT,
  evaluateEnglishQuestion,
  computeEnglishExamScore
} from '../constants/englishExamsBlueprint.js';

const MAX_HISTORY_ITEMS = 120;
const MAX_WRONG_ITEMS = 160;

function emitEnglishCbtUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ENGLISH_CBT_EVENT));
  }
}

export function loadEnglishCbtHistory() {
  const raw = safeLocalGet(ENGLISH_CBT_HISTORY_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

export function getBestEnglishScoreById(history = null) {
  const list = history || loadEnglishCbtHistory();
  const map = {};
  for (const h of list) {
    if (!h?.examId) continue;
    const prev = map[h.examId];
    if (!prev || Number(h.numericScore) > Number(prev.numericScore)) {
      map[h.examId] = h;
    }
  }
  return map;
}

export function loadEnglishWrongBook() {
  const raw = safeLocalGet(ENGLISH_WRONG_BOOK_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

export function recordEnglishCbtAttempt({ exam, answers, mode, elapsedSec, scoreSummary }) {
  const summary = scoreSummary || computeEnglishExamScore(exam, answers);
  const history = loadEnglishCbtHistory();

  const entry = {
    attemptId: `en_att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    examId: exam.id,
    track: exam.track,
    title: exam.title,
    topicVi: exam.topicVi || '',
    mode: mode || 'exam',
    headlineScore: summary.headlineScore,
    numericScore: summary.numericScore,
    maxScore: summary.maxScore,
    normalized100: summary.normalized100,
    totalCorrect: summary.totalCorrect,
    totalQuestions: summary.totalQuestions,
    passed: summary.passed,
    cefr: summary.cefr,
    verdictLabel: summary.verdictLabel,
    elapsedSec: Math.max(0, Number(elapsedSec) || 0),
    skills: summary.skills.map((s) => ({
      skill: s.skill,
      scoreDisplay: s.scoreDisplay,
      numericScore: s.numericScore,
      correct: s.correct,
      total: s.total,
      pct: s.pct
    })),
    at: Date.now()
  };

  const next = [entry, ...history].slice(0, MAX_HISTORY_ITEMS);
  safeLocalSet(ENGLISH_CBT_HISTORY_KEY, next);

  const wrongAdded = syncEnglishWrongAnswers(exam, answers, elapsedSec);

  try {
    const stars = summary.passed ? (mode === 'exam' ? 18 : 10) : 5;
    awardLearningStars(stars, `english_${exam.track}_exam`, `${exam.title} (${summary.headlineScore})`);
  } catch {}

  emitEnglishCbtUpdated();
  return { entry, history: next, wrongAdded };
}

function syncEnglishWrongAnswers(exam, answers = {}, elapsedSec = 0) {
  const book = loadEnglishWrongBook();
  const byKey = new Map(book.map((item) => [item.key, item]));
  const qs = Array.isArray(exam?.questions) ? exam.questions : [];
  let added = 0;

  beginMistakeBatch();
  try {
    qs.forEach((q, idx) => {
    if (q.type === 'writing' || q.type === 'speaking') return;
    const ev = evaluateEnglishQuestion(q, answers[idx]);
    const key = `${exam.track}:${q.id || idx}:${String(q.promptEn || '').slice(0, 30)}`;
    if (!ev.correct) {
      const prev = byKey.get(key);
      if (prev) {
        prev.wrongCount = (prev.wrongCount || 1) + 1;
        prev.lastWrongAt = Date.now();
        prev.lastExamTitle = exam.title;
      } else {
        byKey.set(key, {
          key,
          track: exam.track,
          skill: q.skill || 'reading',
          section: q.section || '',
          lastExamTitle: exam.title,
          wrongCount: 1,
          lastWrongAt: Date.now(),
          question: q
        });
        added += 1;
      }

      // Cross-link into Global Mistake Notebook Pro!
      try {
        const rawOpts = Array.isArray(q.options) ? q.options : [];
        const correctText =
          q.correctAnswer ||
          (typeof q.correctIndex === 'number' && rawOpts[q.correctIndex]?.text) ||
          '';
        const chosenVal = answers[idx];
        const chosenText =
          typeof chosenVal === 'number' && rawOpts[chosenVal]
            ? rawOpts[chosenVal].text
            : String(chosenVal ?? '(Bỏ trống)');

        recordDetailedMistake({
          exercise: {
            uid: `en_cbt:${exam.id}:${q.id || idx}`,
            mode: 'grammar_theory',
            lang: 'en',
            level: `${String(exam.track || 'IELTS').toUpperCase()}`,
            tier: exam.track === 'ielts' ? 8 : exam.track === 'vstep' ? 6 : 5,
            term: correctText.slice(0, 60),
            phonetic: '',
            meaning: exam.topicVi || '',
            prompt: q.promptEn || `Question #${idx + 1}`,
            subPrompt: q.section || '',
            sentence: q.transcript || q.passageEn?.slice(0, 260) || '',
            sentenceVi: q.transcriptVi || '',
            explanation: q.explanation || '',
            answerDisplay: correctText,
            options: rawOpts.map((o, oi) => ({
              id: o.id || `en_${oi}`,
              label: o.text || String(o),
              isCorrect: oi === q.correctIndex
            }))
          },
          chosenAnswer: chosenText,
          elapsedSec: Math.round((Number(elapsedSec) || 0) / Math.max(1, qs.length)),
          source: `english_${exam.track}_exam`,
          sourceLabel: `🇬🇧 ${exam.title}`
        });
      } catch {}
    } else if (exam.isWrongBookDrill && byKey.has(key)) {
      byKey.delete(key);
    }
    });
  } finally {
    endMistakeBatch();
  }

  const sorted = [...byKey.values()]
    .sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0))
    .slice(0, MAX_WRONG_ITEMS);
  safeLocalSet(ENGLISH_WRONG_BOOK_KEY, sorted);
  return added;
}

export function deleteEnglishCbtAttempt(attemptId) {
  const next = loadEnglishCbtHistory().filter((h) => h.attemptId !== attemptId);
  safeLocalSet(ENGLISH_CBT_HISTORY_KEY, next);
  emitEnglishCbtUpdated();
  return next;
}

export function removeEnglishWrongItem(key) {
  const next = loadEnglishWrongBook().filter((item) => item.key !== key);
  safeLocalSet(ENGLISH_WRONG_BOOK_KEY, next);
  emitEnglishCbtUpdated();
  return next;
}

export function clearEnglishWrongBook(track = 'all') {
  const next = track === 'all' ? [] : loadEnglishWrongBook().filter((w) => w.track !== track);
  safeLocalSet(ENGLISH_WRONG_BOOK_KEY, next);
  emitEnglishCbtUpdated();
  return next;
}

export function buildEnglishWrongBookDrill(items = [], trackLabel = 'Tổng Hợp Anh Ngữ') {
  const list = items.slice(0, 30);
  const track = list[0]?.track || 'ielts';
  return {
    id: `en-wrong-drill-${Date.now()}`,
    track,
    isWrongBookDrill: true,
    title: `📕 Luyện Lại Sổ Câu Sai — ${trackLabel}`,
    subtitle: `${list.length} câu làm sai cần khắc phục · Làm đúng tự động xóa khỏi sổ`,
    topicVi: 'Ôn tập lỗi sai',
    durationMinutes: Math.max(10, Math.ceil(list.length * 1.5)),
    strictAudioPlays: 99,
    totalQuestions: list.length,
    questions: list.map((it, i) => ({ ...it.question, id: it.question.id || `ewb-${i}` }))
  };
}
