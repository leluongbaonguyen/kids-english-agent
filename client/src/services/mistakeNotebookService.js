/**
 * mistakeNotebookService.js — Super-Detailed Error Analysis & Personal Study Notes Notebook
 *
 * Automatically records EVERY wrong question across Dino Runner & Super Arena,
 * classifies the root cognitive cause, generates grammar/mnemonic memory tricks,
 * logs Dino obstacle crashes with dodge tactics, and persists custom personal notes
 * per account with automatic <1s Cloud Vault sync.
 */

import { syncCloudVaultNow } from './userStateVault.js';

export const MISTAKE_NOTEBOOK_STORAGE_KEY = 'kids_mistake_notebook_pro_v1';
export const MISTAKE_NOTEBOOK_UPDATED_EVENT = 'kids-mistake-notebook-updated';

const MAX_QUESTION_MISTAKES = 240;
const MAX_CRASH_LOGS = 80;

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
  '#HánTự',
  '#ÔnTrướcBoss'
];

function createDefaultNotebook() {
  return {
    version: 1,
    mistakes: [],
    crashLogs: [],
    updatedAt: 0
  };
}

function normalizeNotebook(raw) {
  const def = createDefaultNotebook();
  if (!raw || typeof raw !== 'object') return def;
  return {
    version: 1,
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

/**
 * Deeply analyzes WHY a specific question was answered incorrectly and synthesizes
 * structured Vietnamese root-cause diagnosis, grammar rule & instant memory trick.
 */
export function analyzeMistakeDeeply(exercise = {}, chosenAnswer = '', elapsedSec = 0) {
  const ex = exercise || {};
  const mode = String(ex.mode || 'mcq');
  const lang = ex.lang === 'zh' ? 'zh' : 'en';
  const chosenClean = String(chosenAnswer || '').trim();
  const isTimeout = /hết giờ|bỏ trống/i.test(chosenClean);
  const isRushed = Number(elapsedSec) > 0 && Number(elapsedSec) <= 1.8 && !isTimeout;

  let categoryId = 'semantic_confusion';
  if (isTimeout) categoryId = 'rushed_timeout';
  else if (mode === 'write_hanzi') categoryId = 'spelling_hanzi';
  else if (mode === 'scramble' || mode === 'vi_to_build') categoryId = 'word_order';
  else if (mode === 'translate') categoryId = 'translation_nuance';
  else if (mode === 'image_guess') categoryId = 'visual_recall';
  else if (isRushed) categoryId = 'rushed_timeout';

  const cat = ERROR_CATEGORY_META[categoryId] || ERROR_CATEGORY_META.semantic_confusion;
  const term = String(ex.term || '').trim();
  const meaning = String(ex.meaning || '').trim();
  const phonetic = String(ex.phonetic || '').trim();
  const pos = String(ex.pos || 'Từ vựng').trim();
  const pattern = String(ex.grammarPatternName || '').trim();
  const formula = String(ex.grammarFormula || '').trim();

  let whyWrong = '';
  if (isTimeout) {
    whyWrong = `Bạn bị hết giờ trước khi chốt đáp án cho "${term}" (${meaning}). Cần luyện phản xạ nghe–nhìn nhanh hơn!`;
  } else if (isRushed) {
    whyWrong = `Bạn chọn "${chosenClean}" quá vội (${elapsedSec}s) nên bị bẫy đáp án gần giống với "${ex.answerDisplay || meaning}".`;
  } else if (categoryId === 'spelling_hanzi') {
    whyWrong =
      lang === 'zh'
        ? `Bạn ghép/viết "${chosenClean || '(trống)'}" chưa đúng chữ Hán chuẩn "${term}" (${phonetic}${ex.hanViet ? ` • Hán–Việt: ${ex.hanViet}` : ''}).`
        : `Bạn đánh vần "${chosenClean || '(trống)'}" sai thứ tự/ký tự so với từ chuẩn "${term}" (${phonetic}).`;
  } else if (categoryId === 'word_order') {
    whyWrong = `Thứ tự ghép "${chosenClean}" bị lệch cấu trúc câu chuẩn (${pattern || 'S + V + O'}). Cần đặt đúng vị trí chủ ngữ – động từ – tân ngữ.`;
  } else if (categoryId === 'translation_nuance') {
    whyWrong = `Bản dịch bạn chọn ("${chosenClean}") lệch ngữ cảnh của câu gốc; từ khóa quyết định là "${term}" = "${meaning}".`;
  } else if (categoryId === 'visual_recall') {
    whyWrong = `Hình minh họa 3D đại diện trực tiếp cho "${term}" (${meaning}), không phải "${chosenClean}".`;
  } else {
    whyWrong = `Bạn đã nhầm "${term}" (${pos}) với "${chosenClean}". Nghĩa chuẩn của "${term}" là "${meaning}".`;
  }

  const grammarRule =
    lang === 'zh'
      ? [
          `${term} (${phonetic}${ex.viPhonetic ? ` • Đọc Việt: ${ex.viPhonetic}` : ''})`,
          ex.hanViet ? `Hán–Việt: ${ex.hanViet}` : '',
          ex.radical ? `Bộ thủ: ${ex.radical}` : '',
          ex.strokes ? `${ex.strokes} nét` : '',
          pattern ? `Mẫu câu: ${pattern}${formula ? ` (${formula})` : ''}` : ''
        ].filter(Boolean).join(' • ')
      : [
          `${term}${phonetic ? ` ${phonetic}` : ''} — ${pos}`,
          pattern ? `Cấu trúc: ${pattern}${formula ? ` (${formula})` : ''}` : '',
          ex.topic ? `Chủ đề: ${ex.topic}` : ''
        ].filter(Boolean).join(' • ');

  let memoryTrick = '';
  if (lang === 'zh') {
    memoryTrick = ex.hanViet
      ? `Liên tưởng âm Hán–Việt "${ex.hanViet}" → nhớ ngay "${term}" = "${meaning}", đọc to 3 lần "${phonetic}"!`
      : `Tách chữ "${term}" thành từng bộ (${ex.radical || 'chú ý nét đầu'}) và đọc kèm câu mẫu "${ex.sentence || term}".`;
  } else if (categoryId === 'word_order') {
    memoryTrick = `Ghi nhớ khung "${formula || 'Chủ ngữ + Động từ + Tân ngữ'}" rồi đọc thành tiếng trọn câu "${ex.sentence || term}" 2 lần.`;
  } else if (categoryId === 'spelling_hanzi') {
    const chunks = term.length > 4 ? `${term.slice(0, Math.ceil(term.length / 2))}-${term.slice(Math.ceil(term.length / 2))}` : term;
    memoryTrick = `Chia âm tiết "${chunks}" theo phiên âm ${phonetic || term}, đánh vần chậm 2 lần rồi viết lại không nhìn đáp án!`;
  } else {
    memoryTrick = `Gắn "${term}" (${meaning}) ngay với câu thực tế: "${ex.sentence || term}" → "${ex.sentenceVi || meaning}".`;
  }

  const actionStep =
    categoryId === 'spelling_hanzi'
      ? 'Nghe 0.7x → viết/ghép lại từ này 2 lần liên tiếp để khóa chặt vào trí nhớ dài hạn.'
      : categoryId === 'word_order'
        ? 'Đọc to cả câu chuẩn theo nhịp ngắt cụm để tai quen trật tự tự nhiên.'
        : 'Bấm 🔊 Nghe chuẩn + đối chiếu câu ví dụ, sau đó bấm "🎯 Ôn câu này" để xóa lỗi!';

  return {
    categoryId: cat.id,
    categoryLabel: cat.label,
    categoryEmoji: cat.emoji,
    categoryBadgeCls: cat.badgeCls,
    whyWrong,
    grammarRule,
    memoryTrick,
    actionStep
  };
}

export function makeMistakeKey(exercise = {}) {
  const mode = exercise?.mode || 'mcq';
  const uid = exercise?.uid || `${exercise?.lang || 'en'}:${String(exercise?.term || '').toLowerCase()}`;
  return `${mode}:${uid}`;
}

export function recordDetailedMistake({ exercise, chosenAnswer = '', elapsedSec = 0, source = 'super_arena' } = {}) {
  if (!exercise || (!exercise.term && !exercise.prompt)) return getMistakeNotebook();
  const cur = getMistakeNotebook();
  const id = makeMistakeKey(exercise);
  const nowIso = new Date().toISOString();
  const diagnosis = analyzeMistakeDeeply(exercise, chosenAnswer, elapsedSec);

  const existingIdx = cur.mistakes.findIndex((m) => m.id === id);
  const prev = existingIdx >= 0 ? cur.mistakes[existingIdx] : null;
  const attemptEntry = {
    at: nowIso,
    chosen: String(chosenAnswer || '(Bỏ trống)'),
    elapsedSec: Math.round((Number(elapsedSec) || 0) * 10) / 10,
    source
  };

  const entry = {
    id,
    uid: exercise.uid || id,
    mode: exercise.mode || 'mcq',
    lang: exercise.lang === 'zh' ? 'zh' : 'en',
    source: source || prev?.source || 'super_arena',
    tier: Number(exercise.tier) || prev?.tier || 1,
    term: exercise.term || '',
    phonetic: exercise.phonetic || '',
    viPhonetic: exercise.viPhonetic || '',
    hanViet: exercise.hanViet || '',
    radical: exercise.radical || '',
    strokes: Number(exercise.strokes) || 0,
    pos: exercise.pos || '',
    topic: exercise.topic || '',
    meaning: exercise.meaning || '',
    prompt: exercise.prompt || exercise.term || '',
    sentence: exercise.sentence || '',
    sentenceVi: exercise.sentenceVi || '',
    grammarPatternName: exercise.grammarPatternName || '',
    grammarFormula: exercise.grammarFormula || '',
    chosenAnswer: String(chosenAnswer || '(Bỏ trống)'),
    correctAnswer: String(exercise.answerDisplay || exercise.meaning || exercise.term || ''),
    mistakeCount: (prev?.mistakeCount || 0) + 1,
    reviewCorrectCount: 0,
    status: 'needs_review',
    diagnosis,
    userNote: prev?.userNote || '',
    tags: Array.isArray(prev?.tags) ? prev.tags : [],
    pinned: Boolean(prev?.pinned),
    firstAt: prev?.firstAt || nowIso,
    lastAt: nowIso,
    history: [attemptEntry, ...(Array.isArray(prev?.history) ? prev.history : [])].slice(0, 6)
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
  const updated = {
    ...target,
    reviewCorrectCount: nextCorrect,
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
      userNote: String(userNote || '').slice(0, 1200),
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
      ? { ...m, status: mastered ? 'mastered' : 'needs_review', reviewCorrectCount: mastered ? Math.max(2, m.reviewCorrectCount || 0) : 0 }
      : m
  );
  return saveMistakeNotebook({ ...cur, mistakes: nextList }, true);
}

export function deleteMistakeEntry(id) {
  const cur = getMistakeNotebook();
  return saveMistakeNotebook({ ...cur, mistakes: cur.mistakes.filter((m) => m.id !== id) }, true);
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

  const activeCount = mistakes.filter((m) => m.status !== 'mastered').length;
  const masteredCount = mistakes.filter((m) => m.status === 'mastered').length;
  const repeatedCount = mistakes.filter((m) => (m.mistakeCount || 1) >= 2 && m.status !== 'mastered').length;
  const notedCount = mistakes.filter((m) => String(m.userNote || '').trim().length > 0).length;
  const enCount = mistakes.filter((m) => m.lang !== 'zh').length;
  const zhCount = mistakes.filter((m) => m.lang === 'zh').length;

  const catCounts = new Map();
  for (const m of mistakes) {
    if (m.status === 'mastered') continue;
    const cid = m.diagnosis?.categoryId || 'semantic_confusion';
    catCounts.set(cid, (catCounts.get(cid) || 0) + (m.mistakeCount || 1));
  }
  const topCategories = [...catCounts.entries()]
    .map(([id, count]) => ({ ...(ERROR_CATEGORY_META[id] || ERROR_CATEGORY_META.semantic_confusion), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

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
    enCount,
    zhCount,
    topCategories,
    crashCount: crashLogs.length,
    topFatalObstacles
  };
}
