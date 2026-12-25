/**
 * mistakeNotebookService.js — System-Wide Full-Question Mistake & Deep Cognitive Analysis Notebook Pro
 *
 * Automatically records EVERY wrong question across the ENTIRE platform
 * (300-Stage Campaign, 6 Exercise Modes, +2000 Academic, +2000 Universal, Dino Runner,
 * 100 Reflex Quizzes, HSK 1–9 CBT Exams, English Theory A0–C2, Chinese Theory HSK 1–9, Units & Scenarios),
 * preserves the COMPLETE original question + ALL options/tiles, computes word-level diff,
 * synthesizes a 6-layer academic/cognitive diagnosis + Vietnamese trap warning + SRS schedule,
 * and persists per-account personal notes with <1s Cloud Vault sync.
 */

import { syncCloudVaultNow } from './userStateVault.js';

export const MISTAKE_NOTEBOOK_STORAGE_KEY = 'kids_mistake_notebook_pro_v1';
export const MISTAKE_NOTEBOOK_UPDATED_EVENT = 'kids-mistake-notebook-updated';
export const OPEN_MISTAKE_NOTEBOOK_EVENT = 'kids-open-mistake-notebook';

const MAX_QUESTION_MISTAKES = 320;
const MAX_CRASH_LOGS = 80;

export const MISTAKE_SOURCE_META = Object.freeze({
  campaign_300: { id: 'campaign_300', label: '300 Ải Đấu Trường', emoji: '🗺️', badgeCls: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-200' },
  super_arena: { id: 'super_arena', label: 'Siêu Bài Tập Arena', emoji: '🧠', badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-200' },
  dino_runner: { id: 'dino_runner', label: 'Khủng Long Pro', emoji: '🦖', badgeCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' },
  en_quiz: { id: 'en_quiz', label: '100 Trắc Nghiệm Anh', emoji: '🎯', badgeCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' },
  hsk_exam: { id: 'hsk_exam', label: 'Đề Thi HSK 1–9', emoji: '🀄', badgeCls: 'bg-rose-500/20 border-rose-400/45 text-rose-200' },
  en_theory: { id: 'en_theory', label: 'Lý Thuyết Anh A0–C2', emoji: '📘', badgeCls: 'bg-sky-500/20 border-sky-400/45 text-sky-200' },
  zh_theory: { id: 'zh_theory', label: 'Lý Thuyết Trung HSK', emoji: '🏮', badgeCls: 'bg-amber-500/20 border-amber-400/45 text-amber-200' },
  lesson_unit: { id: 'lesson_unit', label: 'Lộ Trình 140 Units', emoji: '📚', badgeCls: 'bg-purple-500/20 border-purple-400/45 text-purple-200' },
  daily_scenario: { id: 'daily_scenario', label: '1,000 Tình Huống', emoji: '🎭', badgeCls: 'bg-pink-500/20 border-pink-400/45 text-pink-200' }
});

export const ERROR_CATEGORY_META = Object.freeze({
  rushed_timeout: {
    id: 'rushed_timeout',
    label: 'Hết giờ / Phản xạ vội',
    emoji: '⏱️',
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200'
  },
  spelling_hanzi: {
    id: 'spelling_hanzi',
    label: 'Chính tả / Nét Hán tự',
    emoji: '✍️',
    badgeCls: 'bg-rose-500/20 border-rose-400/50 text-rose-200'
  },
  word_order: {
    id: 'word_order',
    label: 'Trật tự ngữ pháp câu',
    emoji: '🧩',
    badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
  },
  translation_nuance: {
    id: 'translation_nuance',
    label: 'Dịch nghĩa & sắc thái câu',
    emoji: '🌐',
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
  },
  visual_recall: {
    id: 'visual_recall',
    label: 'Liên kết hình ảnh — từ vựng',
    emoji: '🖼️',
    badgeCls: 'bg-pink-500/20 border-pink-400/50 text-pink-200'
  },
  grammar_theory: {
    id: 'grammar_theory',
    label: 'Quy tắc ngữ pháp / Học thuật',
    emoji: '📐',
    badgeCls: 'bg-sky-500/20 border-sky-400/50 text-sky-200'
  },
  semantic_confusion: {
    id: 'semantic_confusion',
    label: 'Nhầm nghĩa / Từ loại gần nhau',
    emoji: '🎯',
    badgeCls: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
  }
});

export const QUICK_NOTE_TAGS = [
  '#HayQuên',
  '#PhátÂmKhó',
  '#NgữPháp',
  '#NhầmNghĩa',
  '#BẫyĐề',
  '#HánTự',
  '#ÔnTrướcThi',
  '#ÔnTrướcBoss'
];

export function openGlobalMistakeNotebook(detail = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_MISTAKE_NOTEBOOK_EVENT, { detail }));
}

function createDefaultNotebook() {
  return {
    version: 2,
    mistakes: [],
    crashLogs: [],
    updatedAt: 0
  };
}

function normalizeNotebook(raw) {
  const def = createDefaultNotebook();
  if (!raw || typeof raw !== 'object') return def;
  return {
    version: 2,
    mistakes: Array.isArray(raw.mistakes) ? raw.mistakes.slice(0, MAX_QUESTION_MISTAKES) : [],
    crashLogs: Array.isArray(raw.crashLogs) ? raw.crashLogs.slice(0, MAX_CRASH_LOGS) : [],
    updatedAt: Number(raw.updatedAt) || 0
  };
}

export function getMistakeNotebook() {
  try {
    if (typeof localStorage === 'undefined') return createDefaultNotebook();
    const raw = localStorage.getItem(MISTAKE_NOTEBOOK_STORAGE_KEY);
    if (!raw) return createDefaultNotebook();
    return normalizeNotebook(JSON.parse(raw));
  } catch {
    return createDefaultNotebook();
  }
}

function saveMistakeNotebook(next, syncCloud = true) {
  const normalized = normalizeNotebook({ ...next, updatedAt: Date.now() });
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MISTAKE_NOTEBOOK_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MISTAKE_NOTEBOOK_UPDATED_EVENT, { detail: normalized }));
  }
  if (syncCloud) {
    try { syncCloudVaultNow(false).catch(() => {}); } catch {}
  }
  return normalized;
}

export function subscribeMistakeNotebook(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const refresh = () => callback(getMistakeNotebook());
  const onVault = (ev) => {
    const keys = ev?.detail?.keys;
    if (!Array.isArray(keys) || keys.includes(MISTAKE_NOTEBOOK_STORAGE_KEY)) refresh();
  };
  const onStorage = (ev) => {
    if (!ev?.key || ev.key === MISTAKE_NOTEBOOK_STORAGE_KEY) refresh();
  };
  window.addEventListener(MISTAKE_NOTEBOOK_UPDATED_EVENT, refresh);
  window.addEventListener('kids-account-switched', refresh);
  window.addEventListener('kids-vault-restored', refresh);
  window.addEventListener('kids-vault-updated', onVault);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(MISTAKE_NOTEBOOK_UPDATED_EVENT, refresh);
    window.removeEventListener('kids-account-switched', refresh);
    window.removeEventListener('kids-vault-restored', refresh);
    window.removeEventListener('kids-vault-updated', onVault);
    window.removeEventListener('storage', onStorage);
  };
}

function normalizeOptionsSnapshot(rawOptions, chosenAnswer = '', correctAnswer = '') {
  if (!Array.isArray(rawOptions) || rawOptions.length === 0) return [];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const norm = (v) => String(v || '').trim().toLowerCase();
  const chosenNorm = norm(chosenAnswer);
  const correctNorm = norm(correctAnswer);

  return rawOptions.slice(0, 6).map((opt, idx) => {
    if (typeof opt === 'string') {
      const label = opt.trim();
      const labelNorm = norm(label);
      return {
        letter: letters[idx] || String(idx + 1),
        id: `opt_${idx}`,
        label,
        sub: '',
        isCorrect: Boolean(correctNorm && labelNorm === correctNorm),
        isChosen: Boolean(chosenNorm && labelNorm === chosenNorm)
      };
    }
    const label = String(opt?.label || opt?.text || opt?.value || '').trim();
    const labelNorm = norm(label);
    const isCorrect = typeof opt?.isCorrect === 'boolean' ? opt.isCorrect : Boolean(correctNorm && labelNorm === correctNorm);
    const isChosen = typeof opt?.isChosen === 'boolean' ? opt.isChosen : Boolean(chosenNorm && labelNorm === chosenNorm);
    return {
      letter: opt?.letter || letters[idx] || String(idx + 1),
      id: String(opt?.id || `opt_${idx}`),
      label,
      sub: String(opt?.sub || opt?.pinyin || opt?.pos || '').trim(),
      isCorrect,
      isChosen
    };
  });
}

/**
 * Computes token-level comparison between learner's answer and the exact target answer
 * so users immediately spot misspelled letters, swapped words, or missing keywords.
 */
export function computeAnswerWordDiff(chosenAnswer = '', correctAnswer = '', lang = 'en') {
  const chosenClean = String(chosenAnswer || '').trim();
  const correctClean = String(correctAnswer || '').trim();
  if (!correctClean || /hết giờ|bỏ trống/i.test(chosenClean)) {
    return { kind: 'empty', items: [] };
  }
  const tokenize = (str) =>
    lang === 'zh'
      ? str.replace(/\s+/g, '').split('').filter(Boolean)
      : str.replace(/[.!?;:,"()]/g, '').split(/\s+/).filter(Boolean);

  const expectedTokens = tokenize(correctClean);
  const chosenTokens = tokenize(chosenClean);
  if (expectedTokens.length <= 1 && chosenTokens.length <= 1) {
    return { kind: 'single', items: [] };
  }

  const chosenSet = new Set(chosenTokens.map((t) => t.toLowerCase()));
  const items = expectedTokens.map((tok, i) => {
    const picked = chosenTokens[i] || '';
    if (picked.toLowerCase() === tok.toLowerCase()) {
      return { expected: tok, picked, status: 'match' };
    }
    if (chosenSet.has(tok.toLowerCase())) {
      return { expected: tok, picked: picked || '—', status: 'misplaced' };
    }
    return { expected: tok, picked: picked || '(thiếu)', status: 'missing' };
  });

  return { kind: 'tokens', items };
}

/**
 * Deeply analyzes WHY a specific question was answered incorrectly and synthesizes a
 * 6-layer Vietnamese root-cause diagnosis, option-by-option breakdown, grammar rule,
 * Vietnamese learner trap warning, instant memory trick & SRS review schedule.
 */
export function analyzeMistakeDeeply(exercise = {}, chosenAnswer = '', elapsedSec = 0) {
  const ex = exercise || {};
  const mode = String(ex.mode || 'mcq');
  const lang = ex.lang === 'zh' ? 'zh' : 'en';
  const chosenClean = String(chosenAnswer || '').trim();
  const isTimeout = /hết giờ|bỏ trống/i.test(chosenClean);
  const secNum = Math.round((Number(elapsedSec) || 0) * 10) / 10;
  const isRushed = secNum > 0 && secNum <= 1.8 && !isTimeout;
  const isSlow = secNum >= 14;

  let categoryId = 'semantic_confusion';
  if (isTimeout) categoryId = 'rushed_timeout';
  else if (mode === 'write_hanzi') categoryId = 'spelling_hanzi';
  else if (mode === 'scramble' || mode === 'vi_to_build') categoryId = 'word_order';
  else if (mode === 'translate') categoryId = 'translation_nuance';
  else if (mode === 'image_guess') categoryId = 'visual_recall';
  else if (mode === 'grammar_theory' || ex.source === 'en_theory' || ex.source === 'zh_theory' || ex.source === 'hsk_exam') {
    categoryId = 'grammar_theory';
  } else if (isRushed) categoryId = 'rushed_timeout';

  const cat = ERROR_CATEGORY_META[categoryId] || ERROR_CATEGORY_META.semantic_confusion;
  const term = String(ex.term || '').trim();
  const meaning = String(ex.meaning || '').trim();
  const phonetic = String(ex.phonetic || '').trim();
  const pos = String(ex.pos || 'Từ vựng').trim();
  const pattern = String(ex.grammarPatternName || '').trim();
  const formula = String(ex.grammarFormula || '').trim();
  const correctDisplay = String(ex.answerDisplay || ex.expectedText || meaning || term || '').trim();
  const options = normalizeOptionsSnapshot(ex.options, chosenClean, correctDisplay);

  let whyWrong = '';
  if (isTimeout) {
    whyWrong = `Bạn bị hết giờ trước khi chốt đáp án cho "${term || ex.prompt || 'câu này'}"${meaning ? ` (${meaning})` : ''}. Cần luyện phản xạ đọc đề & nghe–nhìn nhanh hơn để xử lý trong dưới 6 giây!`;
  } else if (isRushed) {
    whyWrong = `Bạn chọn "${chosenClean}" quá vội (${secNum}s) trước khi đọc kỹ toàn bộ câu hỏi nên rơi vào bẫy đáp án gần giống với "${correctDisplay}".`;
  } else if (categoryId === 'spelling_hanzi') {
    whyWrong =
      lang === 'zh'
        ? `Bạn ghép/viết "${chosenClean || '(trống)'}" chưa khớp chữ Hán chuẩn "${term}" (${phonetic}${ex.hanViet ? ` • Hán–Việt: ${ex.hanViet}` : ''}).`
        : `Bạn đánh vần "${chosenClean || '(trống)'}" sai thứ tự hoặc thiếu ký tự so với từ chuẩn "${term}" (${phonetic}).`;
  } else if (categoryId === 'word_order') {
    whyWrong = `Thứ tự ghép "${chosenClean}" bị lệch cấu trúc câu chuẩn (${pattern || 'S + V + O'}). Cần đặt đúng vị trí chủ ngữ – động từ – tân ngữ / bổ ngữ.`;
  } else if (categoryId === 'translation_nuance') {
    whyWrong = `Bản dịch bạn chọn ("${chosenClean}") lệch ngữ cảnh hoặc sắc thái của câu gốc; từ khóa quyết định là "${term}" = "${meaning}".`;
  } else if (categoryId === 'visual_recall') {
    whyWrong = `Hình minh họa đại diện trực tiếp cho "${term}" (${meaning}), không phải "${chosenClean}".`;
  } else if (categoryId === 'grammar_theory') {
    whyWrong = `Bạn chọn "${chosenClean}" nhưng quy tắc ngữ pháp/học thuật của câu hỏi đòi hỏi đáp án "${correctDisplay}".${ex.explanation ? ` (${ex.explanation})` : ''}`;
  } else {
    whyWrong = `Bạn đã nhầm "${term || ex.prompt}" (${pos}) với "${chosenClean}". Đáp án chuẩn xác là "${correctDisplay}".`;
  }

  // Option-by-option explanation
  const chosenOpt = options.find((o) => o.isChosen);
  const correctOpt = options.find((o) => o.isCorrect);
  const otherDistractors = options.filter((o) => !o.isCorrect && !o.isChosen).map((o) => `${o.letter}. ${o.label}`);
  let optionBreakdown = '';
  if (options.length > 0) {
    const parts = [];
    if (correctOpt) {
      parts.push(`✅ Phương án ${correctOpt.letter} ("${correctOpt.label}") ĐÚNG vì khớp hoàn toàn nghĩa & ngữ cảnh của đề bài${meaning ? ` (${meaning})` : ''}.`);
    } else if (correctDisplay) {
      parts.push(`✅ Đáp án chuẩn: "${correctDisplay}".`);
    }
    if (chosenOpt && !chosenOpt.isCorrect) {
      parts.push(`❌ Phương án ${chosenOpt.letter} ("${chosenOpt.label}") SAI vì mang nghĩa/từ loại khác${chosenOpt.sub ? ` (${chosenOpt.sub})` : ''} nên không thỏa mãn yêu cầu câu hỏi.`);
    } else if (isTimeout) {
      parts.push('⏱️ Bạn chưa kịp chọn phương án nào trong thời gian quy định.');
    }
    if (otherDistractors.length > 0) {
      parts.push(`⚠️ Các phương án nhiễu còn lại (${otherDistractors.join(' • ')}) được đặt để kiểm tra độ chắc nghĩa & phân biệt từ loại.`);
    }
    optionBreakdown = parts.join(' ');
  } else if (ex.explanation) {
    optionBreakdown = String(ex.explanation);
  } else {
    optionBreakdown = `So sánh trực tiếp: "${chosenClean || '(bỏ trống)'}" ≠ "${correctDisplay}". Chú ý đối chiếu từng từ khóa và cấu trúc của đáp án chuẩn.`;
  }

  const speedNote = isTimeout
    ? '⏱️ Tốc độ: Hết giờ — nên tập đọc lướt từ khóa chính trước rồi loại trừ 2 đáp án sai.'
    : isRushed
      ? `⚡ Tốc độ: ${secNum}s (Quá nhanh) — hãy dừng thêm 1–2 giây kiểm tra bẫy câu hỏi trước khi bấm!`
      : isSlow
        ? `🐢 Tốc độ: ${secNum}s (Còn phân vân) — ôn lại cụm từ này 2 lượt để tăng phản xạ tự nhiên.`
        : secNum > 0
          ? `⏱️ Thời gian trả lời: ${secNum}s — tốc độ ổn định, chỉ cần khóa chắc kiến thức gốc.`
          : '🎯 Hãy đọc trọn đề bài + nghe phát âm mẫu trước khi làm lại câu này.';

  const grammarRule =
    lang === 'zh'
      ? [
          term ? `${term} (${phonetic}${ex.viPhonetic ? ` • Đọc Việt: ${ex.viPhonetic}` : ''})` : '',
          ex.hanViet ? `Hán–Việt: ${ex.hanViet}` : '',
          ex.radical ? `Bộ thủ: ${ex.radical}` : '',
          ex.strokes ? `${ex.strokes} nét` : '',
          pattern ? `Mẫu câu: ${pattern}${formula ? ` (${formula})` : ''}` : '',
          ex.level ? `Cấp độ: ${ex.level}` : ''
        ].filter(Boolean).join(' • ')
      : [
          term ? `${term}${phonetic ? ` ${phonetic}` : ''} — ${pos}` : pos,
          pattern ? `Cấu trúc: ${pattern}${formula ? ` (${formula})` : ''}` : '',
          ex.level ? `Trình độ: ${ex.level}` : '',
          ex.topic ? `Chủ đề: ${ex.topic}` : ''
        ].filter(Boolean).join(' • ');

  // Vietnamese learner trap warning
  const viTrapWarning = ex.viTrap
    ? String(ex.viTrap)
    : lang === 'zh'
      ? `Người học Việt hay nhầm thanh điệu Pinyin (${phonetic || '4 thanh'}) hoặc nhầm chữ Hán có bộ thủ gần giống với "${term || correctDisplay}".`
      : categoryId === 'word_order'
        ? 'Người học Việt hay dịch từng từ theo thứ tự tiếng Việt (tính từ đứng sau danh từ, quên trợ động từ) thay vì khung chuẩn Anh ngữ.'
        : categoryId === 'spelling_hanzi'
          ? `Chú ý âm câm và nguyên âm đôi trong "${term}" (${phonetic || 'xem IPA'}) — đọc đúng IPA sẽ viết chính xác hơn.`
          : `Tránh đoán theo mặt chữ gần giống hoặc dịch sát nghĩa đen; luôn kiểm tra từ loại (${pos}) và ngữ cảnh câu.`;

  let memoryTrick = '';
  if (lang === 'zh') {
    memoryTrick = ex.hanViet
      ? `Liên tưởng âm Hán–Việt "${ex.hanViet}" → nhớ ngay "${term}" = "${meaning}", đọc to 3 lần "${phonetic}"!`
      : `Tách chữ "${term || correctDisplay}" theo bộ thủ (${ex.radical || 'chú ý nét đầu'}) và đọc kèm câu mẫu "${ex.sentence || term || correctDisplay}".`;
  } else if (categoryId === 'word_order') {
    memoryTrick = `Ghi nhớ khung "${formula || 'Chủ ngữ + Động từ + Tân ngữ'}" rồi đọc thành tiếng trọn câu "${ex.sentence || correctDisplay}" 2 lần.`;
  } else if (categoryId === 'spelling_hanzi') {
    const chunks = term.length > 4 ? `${term.slice(0, Math.ceil(term.length / 2))}-${term.slice(Math.ceil(term.length / 2))}` : term;
    memoryTrick = `Chia âm tiết "${chunks}" theo phiên âm ${phonetic || term}, đánh vần chậm 2 lần rồi viết lại không nhìn đáp án!`;
  } else {
    memoryTrick = `Gắn "${term || correctDisplay}"${meaning ? ` (${meaning})` : ''} ngay với câu thực tế: "${ex.sentence || correctDisplay}"${ex.sentenceVi ? ` → "${ex.sentenceVi}"` : ''}.`;
  }

  const actionStep =
    categoryId === 'spelling_hanzi'
      ? 'Nghe 0.7x → viết/ghép lại từ này 2 lần liên tiếp để khóa chặt vào trí nhớ dài hạn.'
      : categoryId === 'word_order'
        ? 'Đọc to cả câu chuẩn theo nhịp ngắt cụm để tai quen trật tự tự nhiên.'
        : 'Đọc lại toàn bộ đề bài & 4 phương án, bấm 🔊 Nghe chuẩn rồi bấm "🎯 Ôn câu này" đạt 2/2 lần đúng!';

  return {
    categoryId: cat.id,
    categoryLabel: cat.label,
    categoryEmoji: cat.emoji,
    categoryBadgeCls: cat.badgeCls,
    whyWrong,
    optionBreakdown,
    speedNote,
    grammarRule,
    viTrapWarning,
    memoryTrick,
    actionStep
  };
}

export function makeMistakeKey(exercise = {}) {
  const mode = exercise?.mode || 'mcq';
  const uid =
    exercise?.uid ||
    exercise?.exerciseId ||
    exercise?.id ||
    `${exercise?.lang || 'en'}:${String(exercise?.term || exercise?.prompt || '').toLowerCase().slice(0, 64)}`;
  return `${mode}:${uid}`;
}

export function recordDetailedMistake({
  exercise,
  chosenAnswer = '',
  elapsedSec = 0,
  source = 'super_arena',
  sourceLabel = ''
} = {}) {
  if (!exercise || (!exercise.term && !exercise.prompt && !exercise.question)) return getMistakeNotebook();
  const cur = getMistakeNotebook();
  const normalizedEx = {
    ...exercise,
    source,
    prompt: exercise.prompt || exercise.question || exercise.term || '',
    term: exercise.term || exercise.word || exercise.hanzi || exercise.answer || ''
  };
  const id = makeMistakeKey(normalizedEx);
  const nowIso = new Date().toISOString();
  const diagnosis = analyzeMistakeDeeply(normalizedEx, chosenAnswer, elapsedSec);
  const srcMeta = MISTAKE_SOURCE_META[source] || MISTAKE_SOURCE_META.super_arena;

  const existingIdx = cur.mistakes.findIndex((m) => m.id === id);
  const prev = existingIdx >= 0 ? cur.mistakes[existingIdx] : null;
  const attemptEntry = {
    at: nowIso,
    chosen: String(chosenAnswer || '(Bỏ trống)'),
    elapsedSec: Math.round((Number(elapsedSec) || 0) * 10) / 10,
    source,
    sourceLabel: sourceLabel || srcMeta.label
  };

  const correctAnswer = String(
    normalizedEx.answerDisplay ||
    normalizedEx.expectedText ||
    normalizedEx.answer ||
    normalizedEx.meaning ||
    normalizedEx.term ||
    ''
  );
  const optionsSnap = normalizeOptionsSnapshot(normalizedEx.options, chosenAnswer, correctAnswer);
  const targetTokens = Array.isArray(normalizedEx.targetTokens) ? normalizedEx.targetTokens.slice(0, 24) : [];
  const shuffledTiles = Array.isArray(normalizedEx.shuffledTiles)
    ? normalizedEx.shuffledTiles.slice(0, 24).map((t) => (typeof t === 'string' ? t : String(t?.text || ''))).filter(Boolean)
    : [];
  const wordDiff = computeAnswerWordDiff(chosenAnswer, correctAnswer, normalizedEx.lang === 'zh' ? 'zh' : 'en');

  const questionSnapshot = {
    mode: normalizedEx.mode || 'mcq',
    interaction: normalizedEx.interaction || (optionsSnap.length > 0 ? 'choice' : targetTokens.length > 0 ? 'tile_order' : 'text'),
    badge: String(normalizedEx.badge || normalizedEx.level || srcMeta.label),
    prompt: String(normalizedEx.prompt || normalizedEx.term || ''),
    subPrompt: String(normalizedEx.subPrompt || normalizedEx.context || normalizedEx.hint || ''),
    imageEmoji: String(normalizedEx.imageEmoji || normalizedEx.emoji || ''),
    options: optionsSnap,
    shuffledTiles,
    targetTokens,
    explanation: String(normalizedEx.explanation || ''),
    sourceLabel: sourceLabel || `${srcMeta.emoji} ${srcMeta.label}`
  };

  const nextMistakeCount = (prev?.mistakeCount || 0) + 1;
  // Ebbinghaus SRS next review interval: 1st mistake -> 4h, repeated -> 1h
  const nextReviewAt = new Date(Date.now() + (nextMistakeCount >= 2 ? 3600_000 : 4 * 3600_000)).toISOString();

  const entry = {
    id,
    uid: normalizedEx.uid || id,
    mode: normalizedEx.mode || 'mcq',
    lang: normalizedEx.lang === 'zh' ? 'zh' : 'en',
    source: source || prev?.source || 'super_arena',
    sourceLabel: sourceLabel || `${srcMeta.emoji} ${srcMeta.label}`,
    tier: Number(normalizedEx.tier) || prev?.tier || 1,
    level: String(normalizedEx.level || prev?.level || ''),
    term: normalizedEx.term || '',
    phonetic: normalizedEx.phonetic || normalizedEx.ipa || normalizedEx.pinyin || '',
    viPhonetic: normalizedEx.viPhonetic || '',
    hanViet: normalizedEx.hanViet || '',
    radical: normalizedEx.radical || '',
    strokes: Number(normalizedEx.strokes) || 0,
    pos: normalizedEx.pos || '',
    topic: normalizedEx.topic || '',
    meaning: normalizedEx.meaning || '',
    prompt: questionSnapshot.prompt,
    subPrompt: questionSnapshot.subPrompt,
    sentence: normalizedEx.sentence || '',
    sentenceVi: normalizedEx.sentenceVi || '',
    grammarPatternName: normalizedEx.grammarPatternName || '',
    grammarFormula: normalizedEx.grammarFormula || '',
    chosenAnswer: String(chosenAnswer || '(Bỏ trống)'),
    correctAnswer,
    questionSnapshot,
    wordDiff,
    mistakeCount: nextMistakeCount,
    reviewCorrectCount: 0,
    masteryPct: 0,
    nextReviewAt,
    status: 'needs_review',
    diagnosis,
    userNote: prev?.userNote || '',
    tags: Array.isArray(prev?.tags) ? prev.tags : [],
    pinned: Boolean(prev?.pinned),
    firstAt: prev?.firstAt || nowIso,
    lastAt: nowIso,
    history: [attemptEntry, ...(Array.isArray(prev?.history) ? prev.history : [])].slice(0, 8)
  };

  const nextList = [entry, ...cur.mistakes.filter((m) => m.id !== id)].slice(0, MAX_QUESTION_MISTAKES);
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function recordMistakeReviewPass(idOrExercise) {
  const id = typeof idOrExercise === 'string' ? idOrExercise : makeMistakeKey(idOrExercise);
  const cur = getMistakeNotebook();
  const idx = cur.mistakes.findIndex((m) => m.id === id || m.uid === id);
  if (idx < 0) return cur;
  const target = cur.mistakes[idx];
  const nextCorrect = (Number(target.reviewCorrectCount) || 0) + 1;
  const nextStatus = nextCorrect >= 2 ? 'mastered' : 'learning';
  const nextMasteryPct = Math.min(100, nextCorrect >= 2 ? 100 : 55);
  const nextReviewAt =
    nextStatus === 'mastered'
      ? new Date(Date.now() + 7 * 86400_000).toISOString()
      : new Date(Date.now() + 24 * 3600_000).toISOString();
  const updated = {
    ...target,
    reviewCorrectCount: nextCorrect,
    masteryPct: nextMasteryPct,
    nextReviewAt,
    status: nextStatus,
    lastReviewedAt: new Date().toISOString()
  };
  const nextList = cur.mistakes.map((m, i) => (i === idx ? updated : m));
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function updateMistakeNote(id, userNote = '', tags = null) {
  const cur = getMistakeNotebook();
  const nextList = cur.mistakes.map((m) => {
    if (m.id !== id) return m;
    return {
      ...m,
      userNote: String(userNote || '').slice(0, 1500),
      tags: Array.isArray(tags) ? Array.from(new Set(tags)).slice(0, 8) : (m.tags || []),
      noteUpdatedAt: new Date().toISOString()
    };
  });
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function toggleMistakePin(id) {
  const cur = getMistakeNotebook();
  const nextList = cur.mistakes.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m));
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function markMistakeMastered(id, mastered = true) {
  const cur = getMistakeNotebook();
  const nextList = cur.mistakes.map((m) =>
    m.id === id
      ? {
          ...m,
          status: mastered ? 'mastered' : 'needs_review',
          masteryPct: mastered ? 100 : 0,
          reviewCorrectCount: mastered ? Math.max(2, m.reviewCorrectCount || 0) : 0
        }
      : m
  );
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function deleteMistakeEntry(id) {
  const cur = getMistakeNotebook();
  return saveMistakeNotebook({ ...cur, mistakes: cur.mistakes.filter((m) => m.id !== id) }, true);
}

/**
 * Reconstructs playable SuperExerciseRunner exercises directly from full saved questionSnapshots
 * (works even for HSK Exams, Theory Quizzes, Reflex Quizzes & custom modules!).
 */
export function buildPlayableExercisesFromMistakes(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const out = [];
  for (let i = 0; i < items.length; i += 1) {
    const m = items[i];
    const snap = m?.questionSnapshot;
    if (snap && Array.isArray(snap.options) && snap.options.length >= 2) {
      out.push({
        exerciseId: `nb_replay_${m.id}_${i}`,
        uid: m.uid || m.id,
        _wrongBookKey: m.id,
        mode: 'mcq',
        interaction: 'choice',
        lang: m.lang === 'zh' ? 'zh' : 'en',
        term: m.term || m.correctAnswer,
        phonetic: m.phonetic || '',
        viPhonetic: m.viPhonetic || '',
        hanViet: m.hanViet || '',
        pos: m.pos || '',
        meaning: m.meaning || m.correctAnswer,
        prompt: snap.prompt || m.prompt || m.term,
        subPrompt: snap.subPrompt || m.subPrompt || `Ôn lại lỗi từ ${m.sourceLabel || 'Sổ Tay'}`,
        sentence: m.sentence || '',
        sentenceVi: m.sentenceVi || '',
        answerDisplay: m.correctAnswer,
        audioText: m.term || m.sentence || m.correctAnswer,
        options: snap.options.map((o, idx) => ({
          id: o.id || `opt_${idx}`,
          label: o.label,
          sub: o.sub || '',
          isCorrect: Boolean(o.isCorrect)
        }))
      });
    }
  }
  return out;
}

/**
 * Exports filtered mistakes into a clean Markdown study sheet for printing or saving to Notes/Word.
 */
export function formatNotebookStudySheetText(mistakes = []) {
  if (!Array.isArray(mistakes) || mistakes.length === 0) return 'Sổ Tay Lỗi Sai đang trống.';
  const lines = [
    `# 📓 PHIẾU ÔN TẬP LỖI SAI & PHÂN TÍCH CHUYÊN SÂU (${mistakes.length} CÂU)`,
    `Xuất lúc: ${new Date().toLocaleString('vi-VN')}`,
    ''
  ];
  mistakes.forEach((m, idx) => {
    const snap = m.questionSnapshot || {};
    const diag = m.diagnosis || {};
    lines.push(`## Câu ${idx + 1}: [${m.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh'} • ${m.sourceLabel || m.source}]`);
    lines.push(`- **Đề bài đầy đủ**: ${snap.prompt || m.prompt || m.term}${snap.subPrompt ? ` (${snap.subPrompt})` : ''}`);
    if (Array.isArray(snap.options) && snap.options.length > 0) {
      lines.push('- **Các phương án**:');
      snap.options.forEach((o) => {
        const mark = o.isCorrect ? ' ✅ (ĐÚNG)' : o.isChosen ? ' ❌ (Đã chọn)' : '';
        lines.push(`  - ${o.letter}. ${o.label}${mark}`);
      });
    }
    lines.push(`- **Bạn đã chọn**: ${m.chosenAnswer || '(Bỏ trống)'}`);
    lines.push(`- **Đáp án chuẩn**: ${m.correctAnswer}`);
    if (diag.whyWrong) lines.push(`- **Nguyên nhân**: ${diag.whyWrong}`);
    if (diag.optionBreakdown) lines.push(`- **Giải thích chi tiết**: ${diag.optionBreakdown}`);
    if (diag.grammarRule) lines.push(`- **Cấu trúc / Ngữ pháp**: ${diag.grammarRule}`);
    if (diag.viTrapWarning) lines.push(`- **Bẫy người Việt**: ${diag.viTrapWarning}`);
    if (diag.memoryTrick) lines.push(`- **Mẹo nhớ nhanh**: ${diag.memoryTrick}`);
    if (m.sentence) lines.push(`- **Ví dụ**: ${m.sentence} → ${m.sentenceVi || ''}`);
    if (m.userNote) lines.push(`- **Ghi chú cá nhân**: ${m.userNote} ${(m.tags || []).join(' ')}`);
    lines.push('');
  });
  return lines.join('\n');
}

/**
 * Records a Dino Runner obstacle crash so players can study & fix recurring dodge weaknesses!
 */
export function recordDinoCrashLog({ distM = 0, score = 0, level100 = 1, speed = 310, obstacle = null } = {}) {
  const cur = getMistakeNotebook();
  const obs = obstacle || { id: 'unknown', name: 'Chướng ngại', icon: '⚡', kind: 'ground', hint: 'Canh nhịp nhảy sớm hơn!' };
  const entry = {
    id: `crash_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    distM: Math.max(0, Math.round(Number(distM) || 0)),
    score: Math.max(0, Math.round(Number(score) || 0)),
    level100: Math.max(1, Math.round(Number(level100) || 1)),
    speed: Math.round(Number(speed) || 310),
    obstacleId: obs.id || 'unknown',
    obstacleName: obs.name || 'Chướng ngại',
    obstacleIcon: obs.icon || '⚡',
    obstacleKind: obs.kind || 'ground',
    dodgeTip: obs.hint || 'Canh nhịp nhảy sớm hoặc dùng Lướt ⚡ để vượt qua an toàn!',
    userNote: ''
  };
  const nextLogs = [entry, ...(cur.crashLogs || [])].slice(0, MAX_CRASH_LOGS);
  return saveMistakeNotebook({ ...cur, crashLogs: nextLogs }, true);
}

export function updateCrashNote(crashId, noteText = '') {
  const cur = getMistakeNotebook();
  const nextLogs = (cur.crashLogs || []).map((c) =>
    c.id === crashId ? { ...c, userNote: String(noteText || '').slice(0, 600) } : c
  );
  return saveMistakeNotebook({ ...cur, crashLogs: nextLogs }, true);
}

export function clearCrashLogs() {
  const cur = getMistakeNotebook();
  return saveMistakeNotebook({ ...cur, crashLogs: [] }, true);
}

export function computeNotebookAnalytics(nb = getMistakeNotebook()) {
  const mistakes = Array.isArray(nb?.mistakes) ? nb.mistakes : [];
  const crashLogs = Array.isArray(nb?.crashLogs) ? nb.crashLogs : [];
  const nowMs = Date.now();

  const activeCount = mistakes.filter((m) => m.status !== 'mastered').length;
  const masteredCount = mistakes.filter((m) => m.status === 'mastered').length;
  const repeatedCount = mistakes.filter((m) => (m.mistakeCount || 1) >= 2 && m.status !== 'mastered').length;
  const notedCount = mistakes.filter((m) => String(m.userNote || '').trim().length > 0).length;
  const enCount = mistakes.filter((m) => m.lang !== 'zh').length;
  const zhCount = mistakes.filter((m) => m.lang === 'zh').length;
  const srsDueCount = mistakes.filter((m) => {
    if (m.status === 'mastered') return false;
    if (!m.nextReviewAt) return true;
    const t = Date.parse(m.nextReviewAt);
    return Number.isNaN(t) || t <= nowMs;
  }).length;
  const masteryRatePct = mistakes.length > 0 ? Math.round((masteredCount / mistakes.length) * 100) : 100;

  let elapsedSum = 0;
  let elapsedCount = 0;
  const sourceCounts = new Map();
  const catCounts = new Map();
  for (const m of mistakes) {
    const srcId = m.source || 'super_arena';
    sourceCounts.set(srcId, (sourceCounts.get(srcId) || 0) + 1);
    const lastSec = Number(m.history?.[0]?.elapsedSec) || 0;
    if (lastSec > 0) {
      elapsedSum += lastSec;
      elapsedCount += 1;
    }
    if (m.status === 'mastered') continue;
    const cid = m.diagnosis?.categoryId || 'semantic_confusion';
    catCounts.set(cid, (catCounts.get(cid) || 0) + (m.mistakeCount || 1));
  }

  const topCategories = [...catCounts.entries()]
    .map(([id, count]) => ({ ...(ERROR_CATEGORY_META[id] || ERROR_CATEGORY_META.semantic_confusion), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const sourceBreakdown = [...sourceCounts.entries()]
    .map(([id, count]) => ({ ...(MISTAKE_SOURCE_META[id] || MISTAKE_SOURCE_META.super_arena), count }))
    .sort((a, b) => b.count - a.count);

  const obsMap = new Map();
  for (const c of crashLogs) {
    const prev = obsMap.get(c.obstacleId) || {
      obstacleId: c.obstacleId,
      name: c.obstacleName,
      icon: c.obstacleIcon,
      dodgeTip: c.dodgeTip,
      count: 0,
      avgDist: 0,
      sumDist: 0
    };
    prev.count += 1;
    prev.sumDist += c.distM || 0;
    prev.avgDist = Math.round(prev.sumDist / prev.count);
    obsMap.set(c.obstacleId, prev);
  }
  const topFatalObstacles = [...obsMap.values()].sort((a, b) => b.count - a.count).slice(0, 5);

  return {
    totalMistakes: mistakes.length,
    activeCount,
    masteredCount,
    repeatedCount,
    notedCount,
    srsDueCount,
    masteryRatePct,
    avgElapsedSec: elapsedCount > 0 ? Math.round((elapsedSum / elapsedCount) * 10) / 10 : 0,
    enCount,
    zhCount,
    topCategories,
    sourceBreakdown,
    crashCount: crashLogs.length,
    topFatalObstacles
  };
}
