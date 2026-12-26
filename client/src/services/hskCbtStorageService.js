/**
 * hskCbtStorageService.js — Persistent CBT Attempt History, Wrong-Answer Notebook (Sổ Câu Sai),
 * Lazy Loader for HSK 1–9 Curated Mock Exams, & Dynamic Adaptive Drill/Full-Length Generator.
 *
 * All keys use the `kids_*` prefix so `userStateVault.js` backs them up to IndexedDB and syncs
 * them automatically across all signed-in devices of the same account.
 */

import { safeLocalGet, safeLocalSet } from './userStateVault.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { awardLearningStars } from './learningProgressHub.js';
import {
  HSK_CBT_HISTORY_KEY,
  HSK_WRONG_BOOK_KEY,
  HSK_CBT_EVENT,
  getTierBlueprint,
  evaluateCbtQuestion,
  computeCbtExamScore
} from '../constants/hskCbtBlueprints.js';
import { loadHsk30Level } from './hsk30VocabService.js';

const MAX_HISTORY_ITEMS = 80;
const MAX_WRONG_ITEMS = 120;

let curatedExamsCache = null;
let curatedExamsInflight = null;

export function clearCbtExamsCache() {
  const had = Boolean(curatedExamsCache);
  curatedExamsCache = null;
  return had;
}

registerSubsystem({
  id: 'hsk30_cbt_exams_bank',
  name: 'Kho Đề Thi Mô Phỏng HSK 1–9 CBT',
  category: 'data',
  estMemoryMB: 1.8,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    clearCbtExamsCache();
  }
});

function getExamsJsonUrl() {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) ? import.meta.env.BASE_URL : '/';
  const buildId = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'v70';
  return `${base.endsWith('/') ? base : `${base}/`}data/hsk30/cbt-exams.json?v=${encodeURIComponent(buildId)}`;
}

export async function loadHskCbtExams() {
  markSubsystemActive('hsk30_cbt_exams_bank');
  if (curatedExamsCache) return curatedExamsCache;
  if (curatedExamsInflight) return curatedExamsInflight;
  curatedExamsInflight = fetch(getExamsJsonUrl(), { cache: 'no-store' })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} loading cbt-exams.json`);
      return r.json();
    })
    .then((data) => {
      curatedExamsCache = Array.isArray(data) ? data : [];
      return curatedExamsCache;
    })
    .finally(() => {
      curatedExamsInflight = null;
    });
  return curatedExamsInflight;
}

function emitCbtUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HSK_CBT_EVENT));
  }
}

// ── CBT History ──
export function loadCbtHistory() {
  const raw = safeLocalGet(HSK_CBT_HISTORY_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

export function getBestScoreByExamId(history = null) {
  const list = history || loadCbtHistory();
  const map = {};
  for (const h of list) {
    if (!h?.examId) continue;
    const prev = map[h.examId];
    if (!prev || Number(h.totalScore) > Number(prev.totalScore)) {
      map[h.examId] = h;
    }
  }
  return map;
}

export function recordCbtAttempt({ exam, answers, mode, elapsedSec, scoreSummary }) {
  const summary = scoreSummary || computeCbtExamScore(exam, answers);
  const history = loadCbtHistory();
  const entry = {
    attemptId: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    examId: exam.id,
    title: exam.title,
    level: exam.level,
    mode: mode || 'exam',
    isDynamic: Boolean(exam.isDynamic),
    totalScore: summary.totalScore,
    maxScore: summary.maxScore,
    passScore: summary.passScore,
    normalized100: summary.normalized100,
    totalCorrect: summary.totalCorrect,
    totalQuestions: summary.totalQuestions,
    passed: summary.passed,
    band: summary.bandInfo?.band || null,
    elapsedSec: Math.max(0, Number(elapsedSec) || 0),
    skills: summary.skills.map((s) => ({
      skill: s.skill,
      earned: s.earned,
      skillMax: s.skillMax,
      correct: s.correct,
      total: s.total,
      pct: s.pct
    })),
    at: Date.now()
  };

  const next = [entry, ...history].slice(0, MAX_HISTORY_ITEMS);
  safeLocalSet(HSK_CBT_HISTORY_KEY, next);

  // Auto-save objective wrong answers to Wrong-Answer Notebook
  const wrongAdded = addWrongQuestionsFromAttempt(exam, answers);

  // Award stars cleanly
  try {
    const stars = summary.passed ? (mode === 'exam' ? 15 : 8) : 4;
    awardLearningStars(stars, 'hsk_cbt_exam', `${exam.title} (${summary.totalScore}/${summary.maxScore})`);
  } catch {}

  emitCbtUpdated();
  return { entry, history: next, wrongAdded };
}

export function deleteCbtAttempt(attemptId) {
  const next = loadCbtHistory().filter((h) => h.attemptId !== attemptId);
  safeLocalSet(HSK_CBT_HISTORY_KEY, next);
  emitCbtUpdated();
  return next;
}

// ── Wrong-Answer Notebook (Sổ Câu Sai) ──
export function loadWrongBook() {
  const raw = safeLocalGet(HSK_WRONG_BOOK_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

function addWrongQuestionsFromAttempt(exam, answers = {}) {
  const book = loadWrongBook();
  const byKey = new Map(book.map((item) => [item.key, item]));
  let added = 0;

  (exam.questions || []).forEach((q, idx) => {
    // Only auto-bookmark auto-graded questions so subjective ungraded drafts don't spam the book
    if (q.type === 'writing' || q.type === 'translation' || q.type === 'speaking') return;
    const ev = evaluateCbtQuestion(q, answers[idx]);
    const key = `${exam.level}:${q.id || idx}:${(q.promptZh || '').slice(0, 28)}`;
    if (!ev.correct) {
      const prev = byKey.get(key);
      if (prev) {
        prev.wrongCount = (prev.wrongCount || 1) + 1;
        prev.lastWrongAt = Date.now();
        prev.lastExamTitle = exam.title;
      } else {
        byKey.set(key, {
          key,
          level: exam.level,
          skill: q.skill || 'reading',
          section: q.section || '',
          lastExamTitle: exam.title,
          wrongCount: 1,
          lastWrongAt: Date.now(),
          question: q
        });
        added += 1;
      }
    } else if (exam.isWrongBookDrill && byKey.has(key)) {
      // Auto-remove once mastered inside a wrong-book drill!
      byKey.delete(key);
    }
  });

  const sorted = [...byKey.values()]
    .sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0))
    .slice(0, MAX_WRONG_ITEMS);
  safeLocalSet(HSK_WRONG_BOOK_KEY, sorted);
  return added;
}

export function removeWrongBookItem(key) {
  const next = loadWrongBook().filter((item) => item.key !== key);
  safeLocalSet(HSK_WRONG_BOOK_KEY, next);
  emitCbtUpdated();
  return next;
}

export function clearWrongBook(level = 'all') {
  const next = level === 'all' ? [] : loadWrongBook().filter((item) => item.level !== Number(level));
  safeLocalSet(HSK_WRONG_BOOK_KEY, next);
  emitCbtUpdated();
  return next;
}

export function buildWrongBookDrillExam(items = [], levelLabel = 'Tổng Hợp') {
  const list = items.slice(0, 40);
  const firstLv = list[0]?.level || 1;
  return {
    id: `wrong-drill-${Date.now()}`,
    level: firstLv,
    isDynamic: true,
    isWrongBookDrill: true,
    title: `📕 Luyện Lại Sổ Câu Sai — ${levelLabel}`,
    subtitle: `${list.length} câu từng làm sai · Trả lời đúng sẽ tự động xóa khỏi sổ`,
    durationMinutes: Math.max(10, Math.ceil(list.length * 1.2)),
    maxScore: 100,
    passScore: 80,
    totalQuestions: list.length,
    questions: list.map((it, i) => ({ ...it.question, id: it.question.id || `wb-${i}` }))
  };
}

// ── Dynamic Adaptive Mock Exam & Full-Length Drill Generator ──
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeVocabMeaningMcq(word, pool, skill, idx) {
  const distractors = shuffle(
    pool.filter((w) => w.n !== word.n && w.s && w.s !== word.s && Math.abs((w.s || '').length - (word.s || '').length) <= 2)
  ).slice(0, 3);
  const fillDistractors = distractors.length === 3
    ? distractors
    : shuffle(pool.filter((w) => w.n !== word.n && w.s && w.s !== word.s)).slice(0, 3);
  if (fillDistractors.length < 3) return null;
  const opts = shuffle([word, ...fillDistractors]);
  const correctIndex = opts.findIndex((o) => o.n === word.n);
  const ex = Array.isArray(word.ex) ? word.ex : null;
  const isListening = skill === 'listening';
  const hasCloze = Boolean(ex?.[0] && ex[0].includes(word.s));
  const maskedEx = hasCloze ? ex[0].replace(word.s, '（　　　）') : '';
  return {
    id: `dyn-vm-${word.lv}-${word.n}-${idx}`,
    skill,
    section: isListening ? '一、听力 · 听句选词 (Nghe chọn từ chuẩn CTI)' : '二、阅读 · 语境选词填空 (Đọc chọn từ chuẩn CTI)',
    type: 'mcq',
    promptZh: isListening
      ? (maskedEx ? `请听录音，选出填入括号中最符合原文的词语：\n${maskedEx}` : '请听录音，选出你听到的正确中文词语：')
      : (maskedEx ? `请选择最恰当的中文词语填入括号：\n${maskedEx}` : `请选择与「${word.p}」对应的正确汉字词语：`),
    audioText: ex?.[0] ? `${word.s}。${ex[0]}` : word.s,
    transcriptZh: ex?.[0] ? `${word.s} — ${ex[0]}` : word.s,
    promptPinyin: isListening ? '' : (ex?.[1] || word.p),
    passageZh: !isListening && maskedEx ? undefined : undefined,
    options: opts.map((o, i) => ({
      id: `o-${i}`,
      text: o.s,
      pinyin: o.p,
      vi: o.vi ? o.vi.split(';')[0].trim().slice(0, 60) : ''
    })),
    correctIndex,
    explanation: `「${word.s}」 [${word.p}] (Hán–Việt: ${word.hv || '—'}): ${word.vi}.${ex?.[0] ? ` Câu mẫu: ${ex[0]} (${ex[2] || ex[3] || ''})` : ''}`
  };
}

function makeVocabClozeMcq(word, pool, idx) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  if (!ex || !ex[0] || !ex[0].includes(word.s) || word.s.length < 1) return null;
  const blanked = ex[0].replace(word.s, '（　　　）');
  const distractors = shuffle(
    pool.filter((w) => w.n !== word.n && w.s !== word.s && w.pos === word.pos && Math.abs(w.s.length - word.s.length) <= 1)
  ).slice(0, 3);
  const fillDistractors = distractors.length === 3
    ? distractors
    : shuffle(pool.filter((w) => w.n !== word.n && w.s !== word.s)).slice(0, 3);
  if (fillDistractors.length < 3) return null;
  const opts = shuffle([word, ...fillDistractors]);
  const correctIndex = opts.findIndex((o) => o.n === word.n);
  return {
    id: `dyn-cl-${word.lv}-${word.n}-${idx}`,
    skill: 'reading',
    section: 'Đọc Hiểu · Điền từ vào chỗ trống (选词填空)',
    type: 'mcq',
    promptZh: blanked,
    promptPinyin: ex[1] || '',
    options: opts.map((o, i) => ({
      id: `o-${i}`,
      text: o.s,
      pinyin: o.p,
      vi: o.vi.split(';')[0].trim().slice(0, 50)
    })),
    correctIndex,
    explanation: `Đáp án đúng là 「${word.s}」 [${word.p}] — ${word.vi}. Câu hoàn chỉnh: ${ex[0]} (${ex[2] || ex[3] || ''})`
  };
}

function makePinyinInputQ(word, idx) {
  if (!word.ex?.[0] || !word.ex[0].includes(word.s) || word.s.length > 3) return null;
  const blanked = word.ex[0].replace(word.s, `（ ${word.p} ）`);
  return {
    id: `dyn-fi-${word.lv}-${word.n}-${idx}`,
    skill: 'writing',
    section: 'Viết · Gõ chữ Hán theo Pinyin (看拼音写汉字)',
    type: 'fill_input',
    promptZh: blanked,
    promptPinyin: word.ex[1] || word.p,
    hintVi: `Gợi ý nghĩa: ${word.vi.split(';')[0].trim()} (Hán–Việt: ${word.hv || '—'})`,
    correctAnswer: word.s,
    acceptedAnswers: word.t ? [word.s, word.t] : [word.s],
    explanation: `Chữ cần điền là 「${word.s}」 [${word.p}] (${word.hv || '—'}): ${word.vi}.`
  };
}

/**
 * Generates an original adaptive exam combining curated flagship questions for the tier
 * with freshly sampled vocabulary/cloze/listening items from the official 11,000-word shard.
 */
export async function generateAdaptiveHskExam({
  level = 1,
  targetCount = 20,
  skillFilter = 'all', // 'all' | 'listening' | 'reading' | 'writing' | 'translation' | 'speaking'
  presetLabel = 'Đề Ngẫu Nhiên'
}) {
  const lv = Math.min(7, Math.max(1, Number(level) || 1));
  const bp = getTierBlueprint(lv);
  const [curatedExams, shard] = await Promise.all([
    loadHskCbtExams().catch(() => []),
    loadHsk30Level(lv)
  ]);

  const curatedPool = curatedExams
    .filter((e) => e.level === lv)
    .flatMap((e) => e.questions || [])
    .filter((q) => skillFilter === 'all' || q.skill === skillFilter);

  const chosen = [];
  const usedIds = new Set();

  // Pull up to half (or all available for subjective skills) from curated authentic questions first
  const curatedQuota = skillFilter === 'writing' || skillFilter === 'translation' || skillFilter === 'speaking'
    ? targetCount
    : Math.min(curatedPool.length, Math.max(8, Math.ceil(targetCount * 0.5)));

  for (const q of shuffle(curatedPool)) {
    if (chosen.length >= curatedQuota) break;
    if (usedIds.has(q.id)) continue;
    usedIds.add(q.id);
    chosen.push(q);
  }

  // Top up using official HSK 3.0 11,000-word shard items (listening, reading, cloze, fill_input)
  const shuffledWords = shuffle(shard);
  let wCursor = 0;
  let seq = 0;
  while (chosen.length < targetCount && wCursor < shuffledWords.length) {
    const w = shuffledWords[wCursor++];
    seq += 1;
    let q = null;
    if (skillFilter === 'listening') {
      q = makeVocabMeaningMcq(w, shard, 'listening', seq);
    } else if (skillFilter === 'reading') {
      q = seq % 2 === 0 ? makeVocabClozeMcq(w, shard, seq) : makeVocabMeaningMcq(w, shard, 'reading', seq);
    } else if (skillFilter === 'writing') {
      q = makePinyinInputQ(w, seq);
    } else if (skillFilter === 'all') {
      const mod = seq % 4;
      if (mod === 0) q = makeVocabMeaningMcq(w, shard, 'listening', seq);
      else if (mod === 1) q = makeVocabClozeMcq(w, shard, seq);
      else if (mod === 2) q = makeVocabMeaningMcq(w, shard, 'reading', seq);
      else if (lv >= 3) q = makePinyinInputQ(w, seq);
      else q = makeVocabClozeMcq(w, shard, seq);
    } else {
      break;
    }
    if (q) chosen.push(q);
  }

  // Sort chosen questions by canonical CTI skill order
  const order = { listening: 1, reading: 2, writing: 3, translation: 4, speaking: 5 };
  chosen.sort((a, b) => (order[a.skill] || 9) - (order[b.skill] || 9));

  const estMin = Math.max(8, Math.round((chosen.length / Math.max(1, bp.officialQuestions)) * bp.officialDurationMin));
  return {
    id: `dyn-${lv}-${skillFilter}-${Date.now()}`,
    level: lv,
    isDynamic: true,
    title: `🎲 ${bp.code} — ${presetLabel} (${chosen.length} câu)`,
    subtitle: `Tổng hợp câu chuẩn đề thi + từ vựng chính thức CTI 11/2025 (${bp.vocabTarget})`,
    durationMinutes: Math.min(bp.officialDurationMin, estMin),
    maxScore: bp.maxScore,
    passScore: bp.passScore,
    totalQuestions: chosen.length,
    questions: chosen
  };
}
