/**
 * pvzQuestionBankAdapter.js — Unified All-System Exercise & Question Loader
 * for "Bảo Vệ Khu Vườn (Plant vs Zombie)" (v90).
 *
 * Connects ALL question banks in the application into one zero-repeat quiz pipeline:
 * - 6 Core Exercise Modes (mcq, translate, image_guess, scramble, write_hanzi, vi_to_build)
 * - +2,000 Academic Bank (8 Tiers Preschool -> PhD)
 * - +2,000 Universal Communication & Academic Bank (20 Buckets × 100)
 * - Personal Wrong-Book Mistakes SRS Review
 *
 * Pure deterministic JS (zero DOM deps — testable in node:test!).
 */

import {
  getNextUniqueExerciseBatch,
  getNextAcademic2000Batch,
  getUniversal2000Batch,
  buildWrongBookBatch
} from './superArenaEngine.js';

export const PVZ_QUIZ_SOURCES = Object.freeze([
  { id: 'all', label: '🌐 Tất Cả Kho', short: 'Tất Cả', desc: 'Xoay vòng toàn bộ 22,000+ câu hỏi & bài tập Anh–Trung!' },
  { id: 'mcq', label: '🎯 Trắc Nghiệm 3,000', short: 'MCQ', desc: 'Điền khuyết, chọn nghĩa & chọn chữ Hán đúng từ loại.' },
  { id: 'translate', label: '📜 Dịch Câu 3,000', short: 'Dịch', desc: 'Luyện đọc hiểu & dịch câu giao tiếp/học thuật chuẩn.' },
  { id: 'image_guess', label: '🖼️ Nhìn Hình Đoán Từ', short: 'Hình', desc: 'Gợi ý trực quan đa ngữ Anh–Trung kèm phát âm.' },
  { id: 'academic_2000', label: '🎓 Học Thuật +2,000', short: 'Học Thuật', desc: '8 cấp từ Mẫu Giáo → Tiến Sĩ chuẩn quốc tế.' },
  { id: 'universal_2000', label: '💬 Giao Tiếp +2,000', short: 'Giao Tiếp', desc: '1,000 câu Giao tiếp thực tế + 1,000 câu Học thuật.' },
  { id: 'wrong_book', label: '📓 Ôn Sổ Lỗi Sai', short: 'Lỗi Sai', desc: 'Ưu tiên giải lại đúng những câu bạn từng làm sai!' }
]);

const CHOICE_MODES_ROTATION = ['mcq', 'translate', 'image_guess', 'universal_2000', 'academic_2000'];

function normalizeOptionItem(opt, idx) {
  if (typeof opt === 'object' && opt !== null) {
    return {
      id: opt.id || `opt_${idx}`,
      label: String(opt.label ?? opt.text ?? opt.value ?? ''),
      sub: String(opt.sub || ''),
      isCorrect: Boolean(opt.isCorrect)
    };
  }
  return {
    id: `opt_${idx}`,
    label: String(opt ?? ''),
    sub: '',
    isCorrect: false
  };
}

function normalizeExerciseForPvz(raw, sourceLabel, fallbackLang = 'en') {
  if (!raw || typeof raw !== 'object') return null;
  const rawOpts = Array.isArray(raw.options) ? raw.options : [];
  if (rawOpts.length < 2) return null;

  const opts = rawOpts.slice(0, 4).map(normalizeOptionItem);
  // Guarantee exactly one canonical `isCorrect` flag even on legacy answer-string shapes
  if (!opts.some((o) => o.isCorrect)) {
    const targetAns = String(raw.answer ?? raw.correctAnswer ?? raw.correctOption ?? '');
    let matched = false;
    for (const o of opts) {
      if (targetAns && o.label === targetAns) {
        o.isCorrect = true;
        matched = true;
        break;
      }
    }
    if (!matched) opts[0].isCorrect = true;
  }

  const lang = raw.lang === 'zh' || /[\u4e00-\u9fff]/.test(String(raw.term || raw.audioText || raw.prompt || ''))
    ? 'zh'
    : fallbackLang === 'zh' ? 'zh' : 'en';

  const speakText = String(raw.audioText || raw.term || raw.sentence || raw.prompt || '').trim();

  return {
    id: `pvzq_${raw.uid || raw.id || Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    uid: raw.uid || raw.id || '',
    mode: raw.mode || sourceLabel,
    sourceLabel,
    lang,
    badge: String(raw.badge || sourceLabel),
    term: String(raw.term || ''),
    phonetic: String(raw.phonetic || ''),
    viPhonetic: String(raw.viPhonetic || ''),
    meaning: String(raw.meaning || ''),
    prompt: String(raw.prompt || raw.question || raw.term || ''),
    promptSub: String(raw.promptSub || ''),
    visualEmoji: String(raw.visualEmoji || raw.emoji || raw.icon || ''),
    audioText: speakText,
    answerDisplay: String(raw.answerDisplay || opts.find((o) => o.isCorrect)?.label || ''),
    explanationVi: String(raw.explanationVi || raw.sentenceVi || raw.meaning || ''),
    options: opts
  };
}

/**
 * Draws 1 rich, canonical multiple-choice question from ANY of the app's banks.
 * Always falls back cleanly to `mcq` if a specialized pool (like empty wrong_book) has 0 entries.
 */
export function drawPvzRichQuestion({
  sourceId = 'all',
  langFilter = 'both',
  tier = 1,
  arenaState = null,
  questionIndex = 0,
  sessionSalt = Date.now()
} = {}) {
  const safeTier = Math.max(1, Math.min(10, Number(tier) || 1));
  const resolvedSource =
    sourceId === 'all'
      ? CHOICE_MODES_ROTATION[Math.abs(questionIndex) % CHOICE_MODES_ROTATION.length]
      : sourceId;

  const seenMap = arenaState?.seenByMode || {};
  let picked = null;
  let sourceLabel = '🎯 Kho 3,000';

  if (resolvedSource === 'wrong_book') {
    const wb = buildWrongBookBatch(arenaState?.wrongBook || [], 5, sessionSalt);
    const choiceWb = wb.find((x) => Array.isArray(x?.options) && x.options.length >= 2);
    if (choiceWb) {
      picked = choiceWb;
      sourceLabel = '📓 Ôn Sổ Lỗi Sai';
    }
  }

  if (!picked && resolvedSource === 'academic_2000') {
    const lvl = Math.max(1, Math.min(8, safeTier));
    const acad = getNextAcademic2000Batch({
      academicLevel: lvl,
      langFilter,
      modeFilter: 'mcq',
      count: 3,
      seenIds: seenMap.academic_2000 || [],
      sessionSalt
    });
    picked = acad.find((x) => Array.isArray(x?.options) && x.options.length >= 2) || null;
    sourceLabel = `🎓 Học Thuật Cấp ${lvl}`;
  }

  if (!picked && resolvedSource === 'universal_2000') {
    const univ = getUniversal2000Batch({
      bucketId: 'all',
      mode: 'mcq',
      langFilter,
      registerFilter: questionIndex % 2 === 0 ? 'daily_comm' : 'academic',
      count: 3,
      seenIds: [],
      sessionSalt
    });
    picked = univ.find((x) => Array.isArray(x?.options) && x.options.length >= 2) || null;
    sourceLabel = '💬 Kho Giao Tiếp & Học Thuật +2,000';
  }

  if (!picked && (resolvedSource === 'translate' || resolvedSource === 'image_guess' || resolvedSource === 'mcq')) {
    const batch = getNextUniqueExerciseBatch({
      mode: resolvedSource,
      langFilter,
      tier: safeTier,
      count: 3,
      seenIds: seenMap[resolvedSource] || [],
      sessionSalt,
      sourceBucket: `pvz_${resolvedSource}`
    });
    picked = batch.find((x) => Array.isArray(x?.options) && x.options.length >= 2) || null;
    sourceLabel =
      resolvedSource === 'translate'
        ? '📜 Dịch Câu 3,000'
        : resolvedSource === 'image_guess'
          ? '🖼️ Nhìn Hình Đoán Từ'
          : '🎯 Trắc Nghiệm 3,000';
  }

  // Universal safe fallback -> guaranteed canonical MCQ
  if (!picked) {
    const fb = getNextUniqueExerciseBatch({
      mode: 'mcq',
      langFilter,
      tier: safeTier,
      count: 3,
      seenIds: seenMap.mcq || [],
      sessionSalt: sessionSalt + 97,
      sourceBucket: 'game_garden'
    });
    picked = fb.find((x) => Array.isArray(x?.options) && x.options.length >= 2) || fb[0];
    sourceLabel = '🎯 Trắc Nghiệm Song Ngữ';
  }

  return normalizeExerciseForPvz(picked, sourceLabel, langFilter === 'zh' ? 'zh' : 'en');
}
