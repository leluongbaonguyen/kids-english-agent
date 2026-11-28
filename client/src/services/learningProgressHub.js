/**
 * learningProgressHub.js — Trung Tâm Đồng Bộ Tiến Độ & Gamification Hợp Nhất (V8.0)
 *
 * Single Source of Truth kết nối liền mạch:
 * - Tiếng Anh 3D: Từ vựng, Lộ trình 6 Cấp, LessonRunner, SRS SM-2, Game Lật Thẻ 3D
 * - Tiếng Trung HSK 3.0: Từ Điển 2,310+ Từ, 100 Bài Giáo Trình 3.0, 100 Đề Thi,
 *   Cẩm Nang Du Học TQ, Game Lật Thẻ Tiếng Trung
 * - Tự động ghi nhận Chuỗi Ngày Học (Daily Streak) & phát sự kiện realtime cho toàn app.
 */

export const PROGRESS_UPDATED_EVENT = 'kids-progress-updated';

export const PROGRESS_KEYS = {
  STARS: 'kids_stars_2000',
  EN_MASTERED: 'kids_mastered_words_2000',
  ZH_MASTERED: 'kids_zh_dict_mastered_v1',
  STREAK: 'kids_daily_streak_v1',
  HSK30_LESSONS: 'kids_hsk30_progress_v1',
  HSK_EXAMS: 'kids_hsk_exam_results_v1',
  CHINA_CHECKLIST: 'kids_china_checklist_v1',
  PREP_CHALLENGES: 'kids_hsk30_prep_done_v1',
  MEMORY_CAMPAIGN: 'kids_memory_campaign_v1',
  MEMORY_SCORES: 'kids_memory_high_scores_v1',
  ZH_FLIP_STATS: 'zh_flip_game_stats_v1',
  REWARD_LOG: 'kids_reward_log_v1'
};

let backendApiDisabledInSession = false;

function getTodayDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayDateStr(d);
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`[ProgressHub] Save failed for ${key}:`, e);
  }
}

export function isLocalOnlyToken(token) {
  return Boolean(token && String(token).startsWith('token_v6_'));
}

export function shouldProbeBackendApi() {
  if (typeof window === 'undefined') return false;
  if (backendApiDisabledInSession) return false;
  try {
    const host = window.location.hostname || '';
    // Static Cloudflare Workers deployment does not host /api/* Express endpoints
    if (host.endsWith('.workers.dev') || host.endsWith('.pages.dev')) {
      return false;
    }
    const token = localStorage.getItem('v5_auth_token');
    if (isLocalOnlyToken(token)) {
      return false;
    }
  } catch {}
  return true;
}

export function markBackendApiUnavailable() {
  backendApiDisabledInSession = true;
}

export function emitProgressUpdated(source = 'system', meta = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent(PROGRESS_UPDATED_EVENT, {
        detail: { source, timestamp: Date.now(), ...meta }
      })
    );
  } catch {}
}

export function getDailyStreakState() {
  const saved = safeReadJson(PROGRESS_KEYS.STREAK, null);
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  if (!saved || typeof saved !== 'object') {
    return {
      count: 1,
      lastDate: today,
      activeDates: [today],
      activeToday: true
    };
  }

  const lastDate = saved.lastDate || '';
  let count = Math.max(0, Number(saved.count) || 0);
  const activeDates = Array.isArray(saved.activeDates) ? saved.activeDates : [];

  if (lastDate === today) {
    return { count: Math.max(1, count), lastDate, activeDates, activeToday: true };
  }
  if (lastDate === yesterday) {
    return { count, lastDate, activeDates, activeToday: false };
  }
  // Streak expired because more than 1 day elapsed without activity
  return { count: 0, lastDate, activeDates, activeToday: false };
}

export function recordDailyActivity(source = 'activity') {
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const saved = safeReadJson(PROGRESS_KEYS.STREAK, null);

  let nextCount = 1;
  let activeDates = [];

  if (saved && typeof saved === 'object') {
    activeDates = Array.isArray(saved.activeDates) ? saved.activeDates.slice(-60) : [];
    if (saved.lastDate === today) {
      nextCount = Math.max(1, Number(saved.count) || 1);
    } else if (saved.lastDate === yesterday) {
      nextCount = (Number(saved.count) || 0) + 1;
    } else {
      nextCount = 1;
    }
  }

  if (!activeDates.includes(today)) {
    activeDates.push(today);
  }

  const nextState = {
    count: nextCount,
    lastDate: today,
    activeDates,
    lastSource: source
  };
  safeWriteJson(PROGRESS_KEYS.STREAK, nextState);
  return { ...nextState, activeToday: true };
}

export function getStarsCount() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEYS.STARS);
    if (raw === null) return 120;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 120;
  } catch {
    return 120;
  }
}

export function setStarsCount(nextStars, source = 'sync', meta = {}) {
  const safeVal = Math.max(0, Math.round(Number(nextStars) || 0));
  try {
    localStorage.setItem(PROGRESS_KEYS.STARS, String(safeVal));
  } catch {}
  emitProgressUpdated(source, { stars: safeVal, ...meta });
  return safeVal;
}

export function awardLearningStars(amount, source = 'activity', details = '') {
  const delta = Math.round(Number(amount) || 0);
  const current = getStarsCount();
  const next = Math.max(0, current + delta);
  try {
    localStorage.setItem(PROGRESS_KEYS.STARS, String(next));
  } catch {}

  const streak = recordDailyActivity(source);

  if (delta !== 0) {
    const logs = safeReadJson(PROGRESS_KEYS.REWARD_LOG, []);
    const nextLogs = [
      {
        id: `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        amount: delta,
        source,
        details,
        starsAfter: next,
        at: new Date().toISOString()
      },
      ...(Array.isArray(logs) ? logs : [])
    ].slice(0, 60);
    safeWriteJson(PROGRESS_KEYS.REWARD_LOG, nextLogs);
  }

  emitProgressUpdated(source, { delta, stars: next, streakDays: streak.count, details });
  return { stars: next, delta, streakDays: streak.count };
}

export function getZhMasteredIds() {
  const list = safeReadJson(PROGRESS_KEYS.ZH_MASTERED, []);
  return Array.isArray(list) ? list : [];
}

export function toggleZhMasteredId(entryId, rewardOnMaster = true) {
  if (!entryId) return { ids: getZhMasteredIds(), mastered: false, starsAdded: 0 };
  const current = new Set(getZhMasteredIds());
  let mastered = false;
  let starsAdded = 0;

  if (current.has(entryId)) {
    current.delete(entryId);
  } else {
    current.add(entryId);
    mastered = true;
    if (rewardOnMaster) {
      starsAdded = 2;
      awardLearningStars(2, 'zh_dict_master', entryId);
    }
  }

  const nextArr = [...current];
  safeWriteJson(PROGRESS_KEYS.ZH_MASTERED, nextArr);
  emitProgressUpdated('zh_mastered', { entryId, mastered, totalZhMastered: nextArr.length });
  return { ids: nextArr, mastered, starsAdded };
}

export function addZhMasteredIds(entryIds = [], rewardPerNewWord = 1) {
  if (!Array.isArray(entryIds) || entryIds.length === 0) {
    return { ids: getZhMasteredIds(), addedCount: 0, starsAdded: 0 };
  }
  const current = new Set(getZhMasteredIds());
  let addedCount = 0;
  for (const id of entryIds) {
    if (id && !current.has(id)) {
      current.add(id);
      addedCount += 1;
    }
  }
  const nextArr = [...current];
  if (addedCount > 0) {
    safeWriteJson(PROGRESS_KEYS.ZH_MASTERED, nextArr);
    const starsAdded = Math.min(30, addedCount * rewardPerNewWord);
    if (starsAdded > 0) {
      awardLearningStars(starsAdded, 'zh_flip_batch_master', `+${addedCount} từ Trung`);
    } else {
      emitProgressUpdated('zh_mastered', { addedCount, totalZhMastered: nextArr.length });
    }
    return { ids: nextArr, addedCount, starsAdded };
  }
  return { ids: nextArr, addedCount: 0, starsAdded: 0 };
}

export function getUnifiedProgressSnapshot() {
  const stars = getStarsCount();
  const streak = getDailyStreakState();
  const enMastered = safeReadJson(PROGRESS_KEYS.EN_MASTERED, []);
  const zhMastered = safeReadJson(PROGRESS_KEYS.ZH_MASTERED, []);
  const hskLessons = safeReadJson(PROGRESS_KEYS.HSK30_LESSONS, {});
  const hskExams = safeReadJson(PROGRESS_KEYS.HSK_EXAMS, {});
  const checklist = safeReadJson(PROGRESS_KEYS.CHINA_CHECKLIST, []);
  const prepDone = safeReadJson(PROGRESS_KEYS.PREP_CHALLENGES, []);
  const memoryCampaign = safeReadJson(PROGRESS_KEYS.MEMORY_CAMPAIGN, {});
  const zhFlipStats = safeReadJson(PROGRESS_KEYS.ZH_FLIP_STATS, {});
  const zhHardWords = safeReadJson('zh_flip_hard_words_v1', []);
  const rewardLogs = safeReadJson(PROGRESS_KEYS.REWARD_LOG, []);
  const phoneticsQuizCount = Array.isArray(rewardLogs)
    ? rewardLogs.filter((r) => r && r.source === 'phonetic_quiz').length
    : 0;

  const lessonValues = hskLessons && typeof hskLessons === 'object' ? Object.values(hskLessons) : [];
  const hskLessonsDone = lessonValues.filter((x) => x && x.completed).length;

  const examValues = hskExams && typeof hskExams === 'object' ? Object.values(hskExams) : [];
  const hskExamsTaken = examValues.length;
  const hskExamsPassed = examValues.filter((x) => x && Number(x.score) >= 60).length;

  const stageRecords = memoryCampaign?.stageRecords && typeof memoryCampaign.stageRecords === 'object'
    ? Object.values(memoryCampaign.stageRecords)
    : [];
  const memoryStars = stageRecords.reduce((acc, r) => acc + (Number(r?.stars) || 0), 0);

  return {
    stars,
    xp: stars * 10 + 120,
    streakDays: streak.count,
    activeToday: streak.activeToday,
    enMasteredIds: Array.isArray(enMastered) ? enMastered : [],
    enMasteredCount: Array.isArray(enMastered) ? enMastered.length : 0,
    zhMasteredIds: Array.isArray(zhMastered) ? zhMastered : [],
    zhMasteredCount: Array.isArray(zhMastered) ? zhMastered.length : 0,
    hskLessonsDone,
    hskExamsTaken,
    hskExamsPassed,
    checklistDone: Array.isArray(checklist) ? checklist.length : 0,
    prepChallengesDone: Array.isArray(prepDone) ? prepDone.length : 0,
    memoryStars,
    memoryHighestStage: Number(memoryCampaign?.highestUnlockedStage) || 1,
    zhFlipGamesPlayed: Number(zhFlipStats?.totalGamesPlayed) || 0,
    zhFlipBestScore: Number(zhFlipStats?.bestScore) || 0,
    zhFlipBestStreak: Number(zhFlipStats?.bestCombo) || 0,
    zhFlipPairsMatched: Number(zhFlipStats?.totalPairsMatched) || 0,
    zhFlipHardWordsCount: Array.isArray(zhHardWords) ? zhHardWords.length : 0,
    phoneticsQuizCount
  };
}

export function subscribeLearningProgress(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') {
    return () => {};
  }
  const handler = () => {
    try {
      callback(getUnifiedProgressSnapshot());
    } catch (e) {
      console.warn('[ProgressHub] Subscriber error:', e);
    }
  };
  window.addEventListener(PROGRESS_UPDATED_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(PROGRESS_UPDATED_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
