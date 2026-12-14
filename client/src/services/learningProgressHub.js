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
  REWARD_LOG: 'kids_reward_log_v1',
  DAILY_QUESTS: 'kids_daily_quests_v10'
};

const BILINGUAL_MASTERY_RANKS = [
  { rank: 1, minXp: 0, icon: '🐣', title: 'Tân Binh Tập Sự', gradient: 'from-pink-400 to-rose-500', badgeCls: 'text-pink-200 border-pink-400/45 bg-pink-500/20' },
  { rank: 2, minXp: 400, icon: '🐥', title: 'Chồi Non Song Ngữ', gradient: 'from-amber-400 to-orange-500', badgeCls: 'text-amber-200 border-amber-400/45 bg-amber-500/20' },
  { rank: 3, minXp: 1000, icon: '🐰', title: 'Hiệp Sĩ Phát Âm', gradient: 'from-cyan-400 to-sky-500', badgeCls: 'text-cyan-200 border-cyan-400/45 bg-cyan-500/20' },
  { rank: 4, minXp: 2000, icon: '🦊', title: 'Học Giả Nhí 3D', gradient: 'from-emerald-400 to-teal-500', badgeCls: 'text-emerald-200 border-emerald-400/45 bg-emerald-500/20' },
  { rank: 5, minXp: 3600, icon: '🐼', title: 'Cao Thủ HSK Nhí', gradient: 'from-rose-400 to-pink-600', badgeCls: 'text-rose-200 border-rose-400/45 bg-rose-500/20' },
  { rank: 6, minXp: 6000, icon: '🦄', title: 'Thần Đồng Song Ngữ', gradient: 'from-fuchsia-400 via-purple-500 to-cyan-400', badgeCls: 'text-fuchsia-200 border-fuchsia-400/45 bg-fuchsia-500/20' },
  { rank: 7, minXp: 9500, icon: '🐉', title: 'Rồng Vàng Học Thuật', gradient: 'from-amber-300 via-rose-500 to-purple-600', badgeCls: 'text-amber-200 border-amber-300/50 bg-amber-500/25' },
  { rank: 8, minXp: 14000, icon: '🌟', title: 'Siêu Sao Toàn Cầu', gradient: 'from-sky-300 via-indigo-500 to-pink-500', badgeCls: 'text-sky-200 border-sky-300/50 bg-sky-500/25' },
  { rank: 9, minXp: 20000, icon: '👑', title: 'Hoàng Gia Bách Khoa', gradient: 'from-yellow-300 via-amber-400 to-pink-500', badgeCls: 'text-yellow-200 border-yellow-300/60 bg-yellow-500/25' },
  { rank: 10, minXp: 30000, icon: '🌌', title: 'Huyền Thoại Kids Academy', gradient: 'from-cyan-300 via-pink-300 to-amber-300', badgeCls: 'text-white border-pink-300/70 bg-gradient-to-r from-pink-500/35 to-cyan-500/35' }
];

let cloudSyncTimer = null;
const BACKEND_CIRCUIT_COOLDOWN_MS = 30000;
let backendCircuitOpenUntil = 0;

export function cancelPendingCloudProgressSync() {
  if (cloudSyncTimer) {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
  }
}

export function resetBackendCircuitBreaker() {
  backendCircuitOpenUntil = 0;
}

function scheduleCloudProgressSync(stars, streakDays) {
  if (typeof window === 'undefined' || !shouldProbeBackendApi()) return;
  const initialToken = localStorage.getItem('v5_auth_token');
  if (!initialToken || isLocalOnlyToken(initialToken)) return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    cloudSyncTimer = null;
    // Re-read current token at execution time to prevent cross-account stale-token overwrite
    let liveToken = '';
    try {
      liveToken = localStorage.getItem('v5_auth_token') || '';
    } catch {}
    if (!liveToken || liveToken !== initialToken || isLocalOnlyToken(liveToken)) return;

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 8000);
    fetch('/api/v1/kids/progress', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${liveToken}`
      },
      body: JSON.stringify({ stars, streak: streakDays })
    })
      .then((res) => {
        if (!res.ok && res.status >= 500) markBackendApiUnavailable();
      })
      .catch(() => {})
      .finally(() => clearTimeout(abortTimer));
  }, 1800);
}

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
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (backendCircuitOpenUntil > Date.now()) return false;
  try {
    const token = localStorage.getItem('v5_auth_token');
    if (isLocalOnlyToken(token)) {
      return false;
    }
  } catch {}
  return true;
}

export function markBackendApiUnavailable(cooldownMs = BACKEND_CIRCUIT_COOLDOWN_MS) {
  backendCircuitOpenUntil = Date.now() + Math.max(5000, Number(cooldownMs) || BACKEND_CIRCUIT_COOLDOWN_MS);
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

  let accountId = 'minh_anh';
  try {
    accountId = localStorage.getItem('kids_current_account_id_v14') || localStorage.getItem('kids_active_actor') || 'minh_anh';
  } catch {}

  const nextState = {
    accountId,
    count: nextCount,
    lastDate: today,
    activeDates,
    lastSource: source
  };
  safeWriteJson(PROGRESS_KEYS.STREAK, nextState);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('kids-daily-activity-ping', { detail: { accountId, source, date: today } }));
    } catch {}
  }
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
  scheduleCloudProgressSync(next, streak.count);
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

  const totalXp =
    stars * 8 +
    (Array.isArray(enMastered) ? enMastered.length * 12 : 0) +
    (Array.isArray(zhMastered) ? zhMastered.length * 12 : 0) +
    hskLessonsDone * 30 +
    hskExamsPassed * 60 +
    memoryStars * 15 +
    (Number(zhFlipStats?.totalGamesPlayed) || 0) * 18;

  const rankInfo = getBilingualRankInfo(totalXp);

  return {
    stars,
    xp: totalXp,
    rankInfo,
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
    phoneticsQuizCount,
    dailyQuests: getDailyQuestsState({
      rewardLogs,
      streakActiveToday: streak.activeToday,
      enCount: Array.isArray(enMastered) ? enMastered.length : 0,
      zhCount: Array.isArray(zhMastered) ? zhMastered.length : 0,
      gamesCount: (Number(zhFlipStats?.totalGamesPlayed) || 0) + stageRecords.length
    })
  };
}

export function getBilingualRankInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let current = BILINGUAL_MASTERY_RANKS[0];
  let next = BILINGUAL_MASTERY_RANKS[1] || null;
  for (let i = 0; i < BILINGUAL_MASTERY_RANKS.length; i++) {
    if (safeXp >= BILINGUAL_MASTERY_RANKS[i].minXp) {
      current = BILINGUAL_MASTERY_RANKS[i];
      next = BILINGUAL_MASTERY_RANKS[i + 1] || null;
    }
  }
  const span = next ? Math.max(1, next.minXp - current.minXp) : 1;
  const pct = next ? Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100)) : 100;
  return {
    ...current,
    xp: safeXp,
    nextRank: next,
    nextMinXp: next ? next.minXp : current.minXp,
    xpToNext: next ? Math.max(0, next.minXp - safeXp) : 0,
    progressPct: pct
  };
}

export function getDailyQuestsState(ctx = {}) {
  const today = getTodayDateStr();
  const saved = safeReadJson(PROGRESS_KEYS.DAILY_QUESTS, { date: today, claimed: {} });
  const claimed = saved?.date === today && saved?.claimed ? saved.claimed : {};

  const logsToday = (Array.isArray(ctx.rewardLogs) ? ctx.rewardLogs : safeReadJson(PROGRESS_KEYS.REWARD_LOG, []))
    .filter((r) => r && String(r.at || '').startsWith(today));

  const zhToday = logsToday.filter((r) => /zh_|chinese|hsk/i.test(String(r.source || ''))).length;
  const enToday = logsToday.filter((r) => /vocab|flashcard|english|phonetic|lesson|srs/i.test(String(r.source || ''))).length;
  const gameToday = logsToday.filter((r) => /game|flip|memory|quiz|arena/i.test(String(r.source || ''))).length;

  const quests = [
    {
      id: 'q_daily_checkin',
      icon: '🔥',
      title: 'Điểm Danh Học Tập',
      subtitle: 'Mở học viện & duy trì chuỗi ngày',
      current: ctx.streakActiveToday !== false ? 1 : 0,
      target: 1,
      rewardStars: 10,
      targetTab: 'flashcards',
      accent: 'border-emerald-400/35 bg-emerald-950/20 text-emerald-300'
    },
    {
      id: 'q_en_practice',
      icon: '🇬🇧',
      title: 'Chinh Phục Anh Ngữ 3D',
      subtitle: 'Học hoặc ôn 3 mục Tiếng Anh',
      current: Math.min(3, Math.max(enToday, Math.min(3, ctx.enCount || 0) >= 3 && enToday > 0 ? 3 : enToday)),
      target: 3,
      rewardStars: 15,
      targetTab: 'flashcards',
      accent: 'border-cyan-400/35 bg-cyan-950/20 text-cyan-300'
    },
    {
      id: 'q_zh_practice',
      icon: '🇨🇳',
      title: 'Khám Phá HSK 3.0',
      subtitle: 'Thuộc hoặc luyện 3 từ Tiếng Trung',
      current: Math.min(3, zhToday),
      target: 3,
      rewardStars: 15,
      targetTab: 'chinese_dict',
      accent: 'border-rose-400/35 bg-rose-950/20 text-rose-300'
    },
    {
      id: 'q_arena_play',
      icon: '🎮',
      title: 'Đấu Trường Lật Thẻ 3D',
      subtitle: 'Hoàn thành 1 ván game hoặc quiz',
      current: Math.min(1, gameToday),
      target: 1,
      rewardStars: 20,
      targetTab: 'memory_game',
      accent: 'border-amber-400/35 bg-amber-950/20 text-amber-300'
    }
  ];

  return quests.map((q) => ({
    ...q,
    completed: q.current >= q.target,
    claimed: Boolean(claimed[q.id])
  }));
}

export function claimDailyQuestReward(questId) {
  const today = getTodayDateStr();
  const saved = safeReadJson(PROGRESS_KEYS.DAILY_QUESTS, { date: today, claimed: {} });
  const baseClaimed = saved?.date === today && saved?.claimed ? { ...saved.claimed } : {};
  if (baseClaimed[questId]) return { ok: false, alreadyClaimed: true };

  const snap = getUnifiedProgressSnapshot();
  const quest = (snap.dailyQuests || []).find((q) => q.id === questId);
  if (!quest || !quest.completed) return { ok: false, notCompleted: true };

  baseClaimed[questId] = new Date().toISOString();
  safeWriteJson(PROGRESS_KEYS.DAILY_QUESTS, { date: today, claimed: baseClaimed });
  const res = awardLearningStars(quest.rewardStars, 'daily_quest_claim', `Nhiệm vụ: ${quest.title}`);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-sparkle-burst', { detail: { count: 14 } }));
  }
  return { ok: true, rewardStars: quest.rewardStars, title: quest.title, ...res };
}

export function getSmartStudyRecommendation(snap) {
  if (!snap) {
    return {
      badge: 'Gợi Ý AI Hôm Nay',
      icon: '🌟',
      title: 'Khởi Động Với 5 Từ Tiếng Anh 3D',
      desc: 'Nghe phát âm chuẩn Anh–Mỹ và lật thẻ 3D để mở khóa nhiệm vụ đầu tiên!',
      targetTab: 'flashcards',
      cta: 'Mở Thẻ Anh 3D'
    };
  }
  if (snap.enMasteredCount < 10) {
    return {
      badge: 'Lộ Trình Khởi Động Anh Ngữ',
      icon: '🇬🇧',
      title: 'Chinh Phục 10 Từ Vựng 3D Đầu Tiên',
      desc: `Bạn đã thuộc ${snap.enMasteredCount} từ Anh 3D. Học thêm vài thẻ kèm phát âm IPA để thăng hạng nhanh!`,
      targetTab: 'flashcards',
      cta: 'Học Anh 3D Ngay'
    };
  }
  if (snap.zhMasteredCount < 10) {
    return {
      badge: 'Cân Bằng Song Ngữ HSK',
      icon: '🀄',
      title: 'Bứt Phá Từ Điển Tiếng Trung HSK 3.0',
      desc: `Bạn mới thuộc ${snap.zhMasteredCount} từ Trung. Hãy thử học 5 từ HSK 1 + nghe giọng Bắc Kinh HD!`,
      targetTab: 'chinese_dict',
      cta: 'Mở Từ Điển HSK'
    };
  }
  if (snap.phoneticsQuizCount < 3) {
    return {
      badge: 'Chuẩn Hóa Khẩu Hình Phát Âm',
      icon: '🗣️',
      title: 'Luyện 44 Âm IPA & Bảng Pinyin 21×36',
      desc: 'Rèn khẩu hình chuẩn bản ngữ và nhận thêm +2⭐ mỗi câu đúng trong Phòng Quiz Tai Nghe!',
      targetTab: 'phonetics',
      cta: 'Luyện Phát Âm'
    };
  }
  if (snap.zhFlipGamesPlayed < 2) {
    return {
      badge: 'Phản Xạ Trí Nhớ 3D',
      icon: '🎴',
      title: 'Thử Sức Game Lật Thẻ Tiếng Trung',
      desc: 'Ghép cặp Hán tự – Pinyin – Nghĩa Việt cùng AI Panda để nhớ sâu gấp 3 lần!',
      targetTab: 'zh_flip_game',
      cta: 'Chơi Lật Thẻ TQ'
    };
  }
  return {
    badge: 'Duy Trì Đỉnh Cao Song Ngữ',
    icon: '🎬',
    title: 'Xem 1 Bài Giảng Video HD Anh – Trung',
    desc: 'Kết hợp nghe nhìn trực quan, luyện shadowing theo mẫu câu bản ngữ & củng cố SRS SM-2!',
    targetTab: 'video_academy',
    cta: 'Mở Học Viện Video'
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
