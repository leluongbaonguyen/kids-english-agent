/**
 * aiCoachHub.js — Zero-Boot-Footprint Whole-Web AI Analytics, Proactive Reminder Engine,
 * Live Exercise/Game Context Bridge, and Canonical Omni Action Protocol (V21.0).
 *
 * Strictly avoids importing heavy dictionary/engine bundles (kidsVocabularyDatabase,
 * chineseDictionaryDatabase, superArenaEngine, hanziWritingCatalog) so opening the AI
 * bubble or evaluating reminders stays instant (<1 ms) with ~0 MB RAM overhead.
 */

import {
  safeLocalGet,
  safeLocalSet,
  getRecentUserActions,
  getCloudSyncStatus
} from './userStateVault.js';
import { getUnifiedProgressSnapshot } from './learningProgressHub.js';
import { isCurrentUserMinhAnhPlanner } from './accountSessionEngine.js';
import { getActiveLearnerIdentity } from './learnerIdentityEngine.js';
import {
  getLocalPlanItems,
  getTodayDateStr,
  getDayCodeFromDateStr,
  getTodayWaterMl,
  getPlannerSettings,
  getDailySummary,
  isItemScheduledOnDay,
  isItemCompletedOnDate
} from './dailyPlannerService.js';
import {
  HSK30_LEVEL_META,
  HSK30_TOTAL_WORDS,
  loadHsk30MasteredBytes,
  countMasteredInRange,
  getDueHsk30Count
} from './hsk30VocabService.js';
import { OPEN_HANZI_WRITING_EVENT, PENDING_HANZI_WRITE_KEY } from '../utils/hanziEvents.js';

export const AI_COACH_PREFS_KEY = 'kids_ai_coach_prefs_v1';
export const AI_LIVE_CONTEXT_EVENT = 'kids-ai-live-context-updated';
export const AI_REMINDER_COUNT_EVENT = 'kids-ai-reminder-count';
export const AI_OPEN_COPILOT_EVENT = 'kids-open-ai-copilot';
export const ARENA_COMMAND_EVENT = 'kids-super-arena-command';
const PENDING_ARENA_CMD_KEY = 'kids_pending_arena_cmd_v21';
const SUPER_ARENA_STATE_KEY = 'kids_super_arena_state_v1';
const BMI_STATE_KEY = 'kids_daily_planner_bmi_v1';
const WATCHED_VIDEOS_KEY = 'kids_watched_videos_v1';
const MASTERED_TOPICS_KEY = 'kids_mastered_topics_v1';
const HSK_CBT_HISTORY_KEY = 'kids_hsk_cbt_history_v1';
const HSK_WRONG_BOOK_KEY = 'kids_hsk_wrong_book_v1';
const WRITING_MASTERY_KEY = 'kids_zh_writing_mastery_v1';
const STUDY_TIMER_KEY = 'kids_study_timer_v1';
const LIVE_CONTEXT_TTL_MS = 15 * 60 * 1000;

export const EN_VOCAB_TOTAL = 1500;
export const ZH_DICT_TOTAL = 2330;
export const VIDEO_TOTAL = 100;
export const ARENA_TOTAL_STAGES = 300;
export const ARENA_STAGES_PER_TIER = 30;
export const ARENA_TOTAL_TIERS = 10;

const ARENA_MISSION_TARGETS = [
  { id: 'solve_10', metric: 'solvedToday', target: 10, title: 'Khởi động 10 câu' },
  { id: 'streak_5', metric: 'bestStreakToday', target: 5, title: 'Chuỗi đúng 5 liên tiếp' },
  { id: 'play_game_1', metric: 'gamesCompletedToday', target: 1, title: 'Chinh phục 1 thử thách' }
];

const ARENA_MODE_LABELS = {
  mcq: 'Trắc Nghiệm',
  scramble: 'Sắp Xếp Câu',
  translate: 'Dịch Nghĩa',
  write_hanzi: 'Viết Hán Tự',
  vi_to_build: 'Ghép Câu Việt→Anh/Trung',
  image_guess: 'Nhìn Hình Đoán Nghĩa'
};

export const GAME_CATALOG_META = [
  { id: 'monopoly', tab: 'super_arena', name: 'Cờ Tỉ Phú Vũ Trụ 3D', emoji: '🎲', badge: 'NEW • 3D', statKey: 'monopolyWins' },
  { id: 'tower', tab: 'super_arena', name: 'Chinh Phục Tháp 10 Tầng', emoji: '🏰', badge: 'RPG', statKey: 'towerBestFloor' },
  { id: 'maze', tab: 'super_arena', name: 'Mê Cung Vũ Trụ BFS', emoji: '🧭', badge: 'BFS 3D', statKey: 'mazesEscaped' },
  { id: 'treasure', tab: 'super_arena', name: 'Săn Kho Báu Hải Đồ 6×5', emoji: '🏝️', badge: 'RADAR', statKey: 'treasuresFound' },
  { id: 'pet', tab: 'super_arena', name: 'Đền Thú Cưng Song Ngữ', emoji: '🦄', badge: 'PET', statKey: 'petXp' },
  { id: 'garden', tab: 'super_arena', name: 'Vườn Cây Kiến Thức', emoji: '🌻', badge: 'FARM', statKey: 'harvestedTrees' },
  { id: 'brain_sprint', tab: 'super_arena', name: 'Siêu Trí Tuệ 5 Vòng', emoji: '🎬', badge: 'SHOW IQ', statKey: 'sprintBestScore' },
  { id: 'dino_runner', tab: 'super_arena', name: 'Khủng Long Chạy Vũ Trụ', emoji: '🦖', badge: 'DINO 3D', statKey: 'xp' },
  { id: 'memory_game', tab: 'memory_game', name: 'Game Lật Thẻ 3D (10 Cấp)', emoji: '🃏', badge: '3D', statKey: 'memoryHighestStage' }
];

export const DEFAULT_AI_COACH_PREFS = {
  enabled: true,
  proactiveBubble: true,
  quietEnabled: true,
  quietStartHour: 23,
  quietEndHour: 6,
  mutedIds: [],
  snoozedUntil: {} // { [reminderId]: epochMs }
};

// ============================================================================
// 1. LIVE EXERCISE / GAME CONTEXT BRIDGE
// ============================================================================

let activeLiveContext = null;

function hasWindow() {
  return typeof window !== 'undefined';
}

export function inferGameIdFromText(title = '', badge = '') {
  const hay = `${title} ${badge}`.toLowerCase();
  if (hay.includes('tỉ phú') || hay.includes('monopoly')) return 'monopoly';
  if (hay.includes('tháp') || hay.includes('tower')) return 'tower';
  if (hay.includes('mê cung') || hay.includes('maze')) return 'maze';
  if (hay.includes('kho báu') || hay.includes('treasure') || hay.includes('hải đồ')) return 'treasure';
  if (hay.includes('thú cưng') || hay.includes('pet')) return 'pet';
  if (hay.includes('vườn') || hay.includes('cây kiến thức') || hay.includes('garden')) return 'garden';
  if (hay.includes('siêu trí tuệ') || hay.includes('gameshow') || hay.includes('sprint')) return 'brain_sprint';
  if (hay.includes('khủng long') || hay.includes('dino')) return 'dino_runner';
  if (hay.includes('lật thẻ')) return 'memory_game';
  return '';
}

export function setAiLiveContext(ctx) {
  if (!ctx || typeof ctx !== 'object') return;
  activeLiveContext = {
    ...ctx,
    updatedAt: Date.now()
  };
  if (hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(AI_LIVE_CONTEXT_EVENT, { detail: activeLiveContext }));
    } catch { }
  }
}

export function clearAiLiveContext(sourceId = null) {
  if (sourceId && activeLiveContext && activeLiveContext.sourceId !== sourceId) return;
  if (!activeLiveContext) return;
  activeLiveContext = null;
  if (hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(AI_LIVE_CONTEXT_EVENT, { detail: null }));
    } catch { }
  }
}

export function getAiLiveContext(nowMs = Date.now()) {
  if (!activeLiveContext) return null;
  if (nowMs - (activeLiveContext.updatedAt || 0) > LIVE_CONTEXT_TTL_MS) {
    activeLiveContext = null;
    return null;
  }
  return activeLiveContext;
}

export function openAiCopilot({ prompt = '', mode = 'tutor', view = 'chat', autoSend = false } = {}) {
  if (!hasWindow()) return;
  try {
    window.dispatchEvent(
      new CustomEvent(AI_OPEN_COPILOT_EVENT, {
        detail: { prompt, mode, view, autoSend, ts: Date.now() }
      })
    );
  } catch { }
}

export function dispatchArenaCommand(cmd) {
  if (!hasWindow() || !cmd || typeof cmd !== 'object') return;
  const payload = { ...cmd, ts: Date.now() };
  try {
    window.sessionStorage?.setItem(PENDING_ARENA_CMD_KEY, JSON.stringify(payload));
  } catch { }
  try {
    window.dispatchEvent(new CustomEvent(ARENA_COMMAND_EVENT, { detail: payload }));
  } catch { }
}

export function consumePendingArenaCommand() {
  if (!hasWindow()) return null;
  try {
    const raw = window.sessionStorage?.getItem(PENDING_ARENA_CMD_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_ARENA_CMD_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - (Number(parsed.ts) || 0) > 12000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function openHanziStudioLightweight(text = '', preferredChar = '') {
  if (!hasWindow()) return;
  const cleanText = String(text || '').trim();
  const cjk = Array.from(cleanText).filter((ch) => /[\u4e00-\u9fff\u3400-\u4dbf]/.test(ch));
  const targetChar = preferredChar && /[\u4e00-\u9fff\u3400-\u4dbf]/.test(preferredChar)
    ? preferredChar
    : (cjk[0] || '');
  const payload = cjk.length > 0 || targetChar
    ? { text: cleanText || targetChar, char: targetChar, openOnly: false, ts: Date.now() }
    : { text: '', char: '', openOnly: true, ts: Date.now() };
  try {
    window.localStorage?.setItem(PENDING_HANZI_WRITE_KEY, JSON.stringify(payload));
  } catch { }
  try {
    window.dispatchEvent(new CustomEvent(OPEN_HANZI_WRITING_EVENT, { detail: payload }));
  } catch { }
}

// ============================================================================
// 2. REMINDER PREFERENCES (ACCOUNT-SCOPED & CLOUD-SYNCED)
// ============================================================================

export function getAiCoachPrefs() {
  const saved = safeLocalGet(AI_COACH_PREFS_KEY, null);
  if (!saved || typeof saved !== 'object') return { ...DEFAULT_AI_COACH_PREFS, mutedIds: [], snoozedUntil: {} };
  return {
    ...DEFAULT_AI_COACH_PREFS,
    ...saved,
    mutedIds: Array.isArray(saved.mutedIds) ? saved.mutedIds.filter((x) => typeof x === 'string') : [],
    snoozedUntil: saved.snoozedUntil && typeof saved.snoozedUntil === 'object' ? { ...saved.snoozedUntil } : {}
  };
}

export function saveAiCoachPrefs(partial) {
  const next = { ...getAiCoachPrefs(), ...(partial || {}) };
  safeLocalSet(AI_COACH_PREFS_KEY, next);
  return next;
}

export function snoozeReminder(id, minutes = 30, nowMs = Date.now()) {
  if (!id) return getAiCoachPrefs();
  const prefs = getAiCoachPrefs();
  const until = nowMs + Math.max(5, Number(minutes) || 30) * 60 * 1000;
  return saveAiCoachPrefs({ snoozedUntil: { ...prefs.snoozedUntil, [id]: until } });
}

export function toggleMuteReminder(id) {
  if (!id) return getAiCoachPrefs();
  const prefs = getAiCoachPrefs();
  const set = new Set(prefs.mutedIds);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  return saveAiCoachPrefs({ mutedIds: [...set] });
}

export function clearMutedAndSnoozedReminders() {
  return saveAiCoachPrefs({ mutedIds: [], snoozedUntil: {} });
}

export function isInQuietHours(prefs, now = new Date()) {
  if (!prefs?.quietEnabled) return false;
  const h = (now instanceof Date ? now : new Date(now)).getHours();
  const start = Number(prefs.quietStartHour ?? 23);
  const end = Number(prefs.quietEndHour ?? 6);
  if (start === end) return false;
  if (start > end) return h >= start || h < end; // overnight (e.g. 23 -> 6)
  return h >= start && h < end;
}

// ============================================================================
// 3. WHOLE-WEB DETERMINISTIC ANALYTICS SNAPSHOT
// ============================================================================

function parseTimeToMinutes(hhmm = '') {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function clampPct(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function formatDateKey(now) {
  const d = now instanceof Date ? now : new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function collectSystemAnalyticsSnapshot(now = new Date(), options = {}) {
  const dateObj = now instanceof Date ? now : new Date(now);
  const allowPlanner =
    options && options.includePlanner !== undefined
      ? Boolean(options.includePlanner)
      : isCurrentUserMinhAnhPlanner();
  const todayStr = formatDateKey(dateObj) || getTodayDateStr();
  const todayDayCode = getDayCodeFromDateStr(todayStr);
  const nowMin = dateObj.getHours() * 60 + dateObj.getMinutes();

  // A. Unified Learning Progress Hub
  const hub = getUnifiedProgressSnapshot() || {};
  const enMastered = Number(hub.enMasteredCount) || 0;
  const zhMastered = Number(hub.zhMasteredCount) || 0;
  const dailyQuests = Array.isArray(hub.dailyQuests) ? hub.dailyQuests : [];
  const hubQuestsReady = dailyQuests.filter((q) => q.completed && !q.claimed);
  const hubQuestsRemaining = dailyQuests.filter((q) => !q.completed);

  // B. HSK 3.0 (11,000 words) & CBT Exams
  let hsk30Bytes = null;
  try {
    hsk30Bytes = loadHsk30MasteredBytes();
  } catch {
    hsk30Bytes = new Uint8Array(Math.ceil((HSK30_TOTAL_WORDS + 1) / 8));
  }
  const hsk30MasteredTotal = countMasteredInRange(hsk30Bytes, 1, HSK30_TOTAL_WORDS);
  const hsk30ByLevel = HSK30_LEVEL_META.map((lv) => {
    const mastered = countMasteredInRange(hsk30Bytes, lv.startNo, lv.endNo);
    return {
      level: lv.level,
      code: lv.code,
      emoji: lv.emoji,
      mastered,
      total: lv.count,
      pct: clampPct((mastered / Math.max(1, lv.count)) * 100)
    };
  });
  let hsk30DueCount = 0;
  try {
    hsk30DueCount = getDueHsk30Count();
  } catch { }
  const cbtHistoryRaw = safeLocalGet(HSK_CBT_HISTORY_KEY, []);
  const cbtHistory = Array.isArray(cbtHistoryRaw) ? cbtHistoryRaw : [];
  const hskWrongRaw = safeLocalGet(HSK_WRONG_BOOK_KEY, []);
  const hskWrongCount = Array.isArray(hskWrongRaw)
    ? hskWrongRaw.length
    : (hskWrongRaw && typeof hskWrongRaw === 'object' ? Object.keys(hskWrongRaw).length : 0);

  // C. Writing (with SM-2 & Calligraphy Score — backward-compatible with key-only legacy records), Videos & Theory
  const writingMap = safeLocalGet(WRITING_MASTERY_KEY, {});
  const writingEntries =
    writingMap && typeof writingMap === 'object'
      ? Object.entries(writingMap)
          .filter(([k, v]) => Boolean(k) && v !== null && v !== undefined)
          .map(([k, v]) => (typeof v === 'object' ? { ...v, char: v.char || k } : { char: k, attempts: 1 }))
      : [];
  const writingCount = writingEntries.length;
  const nowEpochMs = dateObj.getTime();
  const hanziDueEntries = writingEntries
    .filter((e) => Number(e.nextReviewAt) > 0 && Number(e.nextReviewAt) <= nowEpochMs)
    .sort((a, b) => (Number(a.nextReviewAt) || 0) - (Number(b.nextReviewAt) || 0));
  const hanziWeakEntries = writingEntries
    .filter((e) => (Number(e.totalMistakes ?? e.lastMistakes) || 0) > 0 || (Number(e.lastScore) > 0 && Number(e.lastScore) < 85))
    .sort((a, b) => (Number(a.lastScore) || 80) - (Number(b.lastScore) || 80));
  const hanziScoreSum = writingEntries.reduce((acc, e) => acc + (Number(e.lastScore) || (Number(e.lastMistakes) === 0 ? 94 : 78)), 0);
  const hanziWriting = {
    totalChars: writingCount,
    dueReviewCount: hanziDueEntries.length,
    avgScore: writingCount > 0 ? Math.round(hanziScoreSum / writingCount) : 0,
    dueCharsStr: hanziDueEntries.slice(0, 6).map((e) => e.char).join(''),
    weakestChars: hanziWeakEntries.slice(0, 6).map((e) => e.char)
  };
  const watchedVideosRaw = safeLocalGet(WATCHED_VIDEOS_KEY, []);
  const watchedVideosCount = Array.isArray(watchedVideosRaw)
    ? watchedVideosRaw.length
    : (watchedVideosRaw && typeof watchedVideosRaw === 'object' ? Object.keys(watchedVideosRaw).length : 0);
  const masteredTopicsRaw = safeLocalGet(MASTERED_TOPICS_KEY, []);
  const masteredTopicsCount = Array.isArray(masteredTopicsRaw)
    ? masteredTopicsRaw.length
    : (masteredTopicsRaw && typeof masteredTopicsRaw === 'object' ? Object.keys(masteredTopicsRaw).length : 0);

  // C2. 3D Study Clock Telemetry (zero heavy import — direct localStorage vault read)
  const rawClock = safeLocalGet(STUDY_TIMER_KEY, null) || {};
  const clockDay = rawClock.dailyTotals?.[todayStr] || { totalSec: 0, sessionsCount: 0, focusScoreSum: 0 };
  const clockGoalMin = Math.max(10, Number(rawClock.settings?.dailyGoalMin) || 60);
  const clockTodaySec = Number(clockDay.totalSec) || 0;
  const clockTodayMin = Math.round(clockTodaySec / 60);
  const clockSessionsCount = Number(clockDay.sessionsCount) || 0;
  const studyClock = {
    todayMin: clockTodayMin,
    goalMin: clockGoalMin,
    goalPct: clampPct((clockTodaySec / (clockGoalMin * 60)) * 100),
    sessionsCount: clockSessionsCount,
    avgFocusScore: clockSessionsCount > 0 ? clampPct((Number(clockDay.focusScoreSum) || 0) / clockSessionsCount) : 100,
    activeStatus: rawClock.active?.status || 'idle',
    activeSubjectId: rawClock.active?.subjectId || 'english'
  };

  // D. Super Arena V5.0 (read directly from localStorage for zero heavy import!)
  const rawArena = safeLocalGet(SUPER_ARENA_STATE_KEY, null) || {};
  const clearedStages = rawArena.clearedStages && typeof rawArena.clearedStages === 'object' ? rawArena.clearedStages : {};
  const stagesCleared = Object.values(clearedStages).filter((s) => s?.passed).length;
  const highestTier = Math.max(1, Math.min(ARENA_TOTAL_TIERS, Number(rawArena.highestTier) || 1));

  let nextStage = { tier: highestTier, stage: 1, isBoss: false };
  outer: for (let t = 1; t <= highestTier; t += 1) {
    for (let s = 1; s <= ARENA_STAGES_PER_TIER; s += 1) {
      if (!clearedStages[`T${t}_S${s}`]?.passed) {
        nextStage = { tier: t, stage: s, isBoss: s === ARENA_STAGES_PER_TIER };
        break outer;
      }
    }
  }

  const totalSolved = Number(rawArena.totalSolved) || 0;
  const totalCorrect = Number(rawArena.totalCorrect) || 0;
  const accuracyPct = totalSolved > 0 ? clampPct((totalCorrect / totalSolved) * 100) : 0;
  const wrongBook = Array.isArray(rawArena.wrongBook) ? rawArena.wrongBook : [];
  const wrongBookTop = [...wrongBook]
    .sort((a, b) => (Number(b?.count) || 1) - (Number(a?.count) || 1))
    .slice(0, 5)
    .map((w) => ({
      term: w.term || '',
      meaning: w.meaning || '',
      phonetic: w.phonetic || '',
      lang: w.lang || 'en',
      mode: w.mode || 'mcq',
      count: Number(w.count) || 1
    }));

  const modeSolved = rawArena.modeSolved && typeof rawArena.modeSolved === 'object' ? rawArena.modeSolved : {};
  const seenByMode = rawArena.seenByMode && typeof rawArena.seenByMode === 'object' ? rawArena.seenByMode : {};
  const modeBreakdown = Object.entries(ARENA_MODE_LABELS).map(([id, label]) => ({
    id,
    label,
    solved: Number(modeSolved[id]) || 0,
    seen: Array.isArray(seenByMode[id]) ? seenByMode[id].length : 0
  }));
  const weakestMode = [...modeBreakdown].sort((a, b) => a.solved - b.solved || a.seen - b.seen)[0] || modeBreakdown[0];
  const monopolySeen = Array.isArray(seenByMode.monopoly) ? seenByMode.monopoly.length : 0;

  const petRaw = rawArena.pet && typeof rawArena.pet === 'object' ? rawArena.pet : {};
  const pet = {
    name: petRaw.name || 'Bông Sao',
    xp: Number(petRaw.xp) || 0,
    hunger: petRaw.hunger ?? 85,
    happiness: petRaw.happiness ?? 85,
    energy: petRaw.energy ?? 90,
    intellect: Number(petRaw.intellect) || 10
  };

  const gardenRaw = rawArena.garden && typeof rawArena.garden === 'object' ? rawArena.garden : {};
  const plots = Array.isArray(gardenRaw.plots) ? gardenRaw.plots : [];
  const garden = {
    readyCount: plots.filter((p) => (Number(p?.growth) || 0) >= 4).length,
    emptyCount: plots.length > 0 ? plots.filter((p) => (Number(p?.growth) || 0) === 0).length : 0,
    growingCount: plots.filter((p) => (Number(p?.growth) || 0) > 0 && (Number(p?.growth) || 0) < 4).length,
    harvestedTrees: Number(gardenRaw.harvestedTrees) || 0,
    waterDrops: gardenRaw.waterDrops ?? 3,
    fertilizers: Number(gardenRaw.fertilizers) || 0
  };

  const gamesRaw = rawArena.games && typeof rawArena.games === 'object' ? rawArena.games : {};
  const games = {
    towerBestFloor: Number(gamesRaw.towerBestFloor) || 0,
    towerClears: Number(gamesRaw.towerClears) || 0,
    mazesEscaped: Number(gamesRaw.mazesEscaped) || 0,
    treasuresFound: Number(gamesRaw.treasuresFound) || 0,
    sprintBestScore: Number(gamesRaw.sprintBestScore) || 0,
    monopolyWins: Number(gamesRaw.monopolyWins) || 0,
    monopolyBestWealth: Number(gamesRaw.monopolyBestWealth) || 0,
    monopolyLaps: Number(gamesRaw.monopolyLaps) || 0,
    monopolyLandmarks: Number(gamesRaw.monopolyLandmarks) || 0,
    monopolySolved: Number(gamesRaw.monopolySolved) || 0,
    monopolySeen
  };

  const rawDaily = rawArena.dailyArena && typeof rawArena.dailyArena === 'object' ? rawArena.dailyArena : {};
  const isSameArenaDay = !rawDaily.dateKey || rawDaily.dateKey === todayStr;
  const dailyArena = {
    solvedToday: isSameArenaDay ? (Number(rawDaily.solvedToday) || 0) : 0,
    bestStreakToday: isSameArenaDay ? (Number(rawDaily.bestStreakToday) || 0) : 0,
    gamesCompletedToday: isSameArenaDay ? (Number(rawDaily.gamesCompletedToday) || 0) : 0,
    claimedMissions: isSameArenaDay && Array.isArray(rawDaily.claimedMissions) ? rawDaily.claimedMissions : [],
    chestClaimed: isSameArenaDay && Boolean(rawDaily.chestClaimed)
  };
  const arenaMissionsReady = ARENA_MISSION_TARGETS.filter(
    (m) => !dailyArena.claimedMissions.includes(m.id) && (Number(dailyArena[m.metric]) || 0) >= m.target
  );
  const arenaChestReady = !dailyArena.chestClaimed && dailyArena.claimedMissions.length >= ARENA_MISSION_TARGETS.length;

  // E. Daily Planner & BMI Health (strictly restricted to Nguyễn Ngọc Minh Anh account)
  let todayPlanItems = [];
  let donePlanItems = [];
  let overdueItems = [];
  let upcomingItem = null;
  let nextLaterItem = null;
  let waterMl = 0;
  let waterGoalMl = 2000;
  let hasTodaySummary = false;
  let bmi = null;

  if (allowPlanner) {
    const allPlanItems = getLocalPlanItems() || [];
    todayPlanItems = allPlanItems.filter((item) => item && item.enabled !== false && isItemScheduledOnDay(item, todayDayCode));
    donePlanItems = todayPlanItems.filter((item) => isItemCompletedOnDate(item, todayStr));
    const pendingPlanItems = todayPlanItems
      .filter((item) => !isItemCompletedOnDate(item, todayStr))
      .map((item) => ({ ...item, _startMin: parseTimeToMinutes(item.startTime) }))
      .filter((item) => item._startMin !== null)
      .sort((a, b) => a._startMin - b._startMin);

    overdueItems = pendingPlanItems.filter((item) => item._startMin <= nowMin - 15);
    upcomingItem = pendingPlanItems.find((item) => item._startMin > nowMin - 15 && item._startMin <= nowMin + 45) || null;
    nextLaterItem = pendingPlanItems.find((item) => item._startMin > nowMin) || null;
    const plannerSettings = getPlannerSettings() || {};
    waterMl = Number(getTodayWaterMl()) || 0;
    waterGoalMl = Math.max(1000, Number(plannerSettings.dailyWaterGoalMl || plannerSettings.waterGoalMl) || 2000);
    hasTodaySummary = Boolean(getDailySummary(todayStr));

    const bmiRaw = safeLocalGet(BMI_STATE_KEY, null);
    if (bmiRaw?.profile && Number(bmiRaw.profile.heightCm) > 0 && Number(bmiRaw.profile.weightKg) > 0) {
      const hM = Number(bmiRaw.profile.heightCm) / 100;
      const wKg = Number(bmiRaw.profile.weightKg);
      const val = Math.round((wKg / (hM * hM)) * 10) / 10;
      const todayLog = bmiRaw.dailyLogs?.[todayStr] || {};
      bmi = {
        heightCm: Number(bmiRaw.profile.heightCm),
        weightKg: wKg,
        targetKg: Number(bmiRaw.profile.targetKg) || 0,
        bmi: val,
        todayMealsCount: Array.isArray(todayLog.meals) ? todayLog.meals.length : 0,
        todayExercisesCount: Array.isArray(todayLog.exercises) ? todayLog.exercises.length : 0
      };
    }
  }

  // F. 5-Axis Mastery Radar (0..100, explicit normalized formulas)
  const enScore = clampPct((enMastered / EN_VOCAB_TOTAL) * 75 + Math.min(25, (Number(hub.phoneticsQuizCount) || 0) * 2.5));
  const zhScore = clampPct(
    (zhMastered / ZH_DICT_TOTAL) * 40 +
    (hsk30MasteredTotal / HSK30_TOTAL_WORDS) * 40 +
    Math.min(20, (Number(hub.hskLessonsDone) || 0) * 1.5 + cbtHistory.length * 2)
  );
  const arenaScore = clampPct(
    (stagesCleared / ARENA_TOTAL_STAGES) * 55 +
    accuracyPct * 0.25 +
    Math.min(20, games.monopolyWins * 5 + games.towerClears * 5 + games.mazesEscaped * 2 + games.treasuresFound * 2)
  );
  const writingVideoScore = clampPct(Math.min(60, writingCount * 1.5) + (watchedVideosCount / VIDEO_TOTAL) * 40);
  const planPct = allowPlanner && todayPlanItems.length > 0 ? clampPct((donePlanItems.length / todayPlanItems.length) * 100) : 0;
  const disciplineScore = allowPlanner
    ? clampPct(
      planPct * 0.5 +
      Math.min(25, (Number(hub.streakDays) || 0) * 2.5) +
      Math.min(25, (waterMl / waterGoalMl) * 25)
    )
    : clampPct(
      (hub.activeToday !== false ? 30 : 0) +
      Math.min(40, (Number(hub.streakDays) || 0) * 4) +
      Math.min(30, dailyQuests.filter((q) => q.completed || q.claimed).length * 10)
    );

  const radarAxes = [
    { id: 'en', label: 'Anh Ngữ', value: enScore, color: '#22d3ee' },
    { id: 'zh', label: 'Trung HSK', value: zhScore, color: '#fb7185' },
    { id: 'arena', label: 'Siêu Game', value: arenaScore, color: '#a78bfa' },
    { id: 'practice', label: 'Viết & Video', value: writingVideoScore, color: '#fbbf24' },
    { id: 'discipline', label: 'Kỷ Luật', value: disciplineScore, color: '#34d399' }
  ];
  const readinessScore = clampPct(
    enScore * 0.2 + zhScore * 0.2 + arenaScore * 0.25 + writingVideoScore * 0.15 + disciplineScore * 0.2
  );

  // G. 10-Activity System Participation Matrix (symmetric 2×5)
  const activities = [
    allowPlanner
      ? {
        id: 'daily_planner',
        icon: '📅',
        label: 'Kế Hoạch Ngày',
        tab: 'daily_planner',
        metric: `${donePlanItems.length}/${todayPlanItems.length} xong • ${waterMl}ml`,
        status: overdueItems.length > 0 ? 'attention' : upcomingItem ? 'ready' : planPct >= 100 && todayPlanItems.length > 0 ? 'done' : 'pending'
      }
      : {
        id: 'phonetics',
        icon: '🗣️',
        label: 'Bảng 44 IPA & Pinyin',
        tab: 'phonetics',
        metric: `${Number(hub.phoneticsQuizCount) || 0} lượt luyện phát âm`,
        status: (Number(hub.phoneticsQuizCount) || 0) > 0 ? 'active' : 'pending'
      },
    {
      id: 'flashcards',
      icon: '🇬🇧',
      label: 'Từ Vựng Anh 3D',
      tab: 'flashcards',
      metric: `${enMastered.toLocaleString()}/${EN_VOCAB_TOTAL.toLocaleString()} từ`,
      status: enMastered >= 20 ? 'active' : 'pending'
    },
    {
      id: 'chinese_dict',
      icon: '🀄',
      label: 'Tiếng Trung HSK 1–9',
      tab: 'chinese_dict',
      metric: `${hsk30MasteredTotal.toLocaleString()}/${HSK30_TOTAL_WORDS.toLocaleString()} • ${hsk30DueCount} ôn`,
      status: hsk30DueCount > 0 || hskWrongCount > 0 ? 'attention' : hsk30MasteredTotal > 0 ? 'active' : 'pending'
    },
    {
      id: 'super_arena_campaign',
      icon: '🗺️',
      label: 'Vượt Ải (300 Ải)',
      tab: 'super_arena',
      arenaCmd: { subTab: 'campaign' },
      metric: `${stagesCleared}/300 ải • C${highestTier}/10`,
      status: arenaChestReady || arenaMissionsReady.length > 0 ? 'ready' : stagesCleared >= ARENA_TOTAL_STAGES ? 'done' : 'active'
    },
    {
      id: 'monopoly_3d',
      icon: '🎲',
      label: 'Cờ Tỉ Phú 3D',
      tab: 'super_arena',
      arenaCmd: { subTab: 'games', gameId: 'monopoly' },
      metric: `${games.monopolyWins} thắng • ${monopolySeen}/3,000 bài`,
      status: games.monopolyWins > 0 ? 'active' : 'ready'
    },
    {
      id: 'super_arena_wrong',
      icon: '📓',
      label: 'Sổ Lỗi Sai & Vườn',
      tab: 'super_arena',
      arenaCmd: wrongBook.length > 0 ? { openWrongBook: true } : { subTab: 'games', gameId: 'garden' },
      metric: `${wrongBook.length} sai • ${garden.readyCount} cây chín`,
      status: wrongBook.length > 0 || garden.readyCount > 0 ? 'attention' : 'done'
    },
    {
      id: 'chinese_writing',
      icon: '✍️',
      label: 'Luyện Viết Hán & 214 Bộ',
      tab: 'chinese_writing',
      metric: hanziWriting.dueReviewCount > 0
        ? `${writingCount} chữ • ${hanziWriting.dueReviewCount} ôn SM-2`
        : `${writingCount} chữ • ${hanziWriting.avgScore || 0}đ`,
      status: hanziWriting.dueReviewCount > 0 ? 'attention' : writingCount >= 10 ? 'active' : 'pending'
    },
    {
      id: 'video_academy',
      icon: '🎬',
      label: '100 Video HD',
      tab: 'video_academy',
      metric: `${watchedVideosCount}/${VIDEO_TOTAL} video`,
      status: watchedVideosCount >= 5 ? 'active' : 'pending'
    },
    {
      id: 'co_study',
      icon: '👥',
      label: 'Lật Thẻ & Học 2 Máy',
      tab: 'co_study',
      metric: `Lật thẻ C${Number(hub.memoryHighestStage) || 1}/10`,
      status: (Number(hub.memoryHighestStage) || 1) > 1 ? 'active' : 'pending'
    },
    {
      id: 'study_clock_3d',
      icon: '⏱️',
      label: 'Đồng Hồ Học Tập 3D',
      tab: 'home',
      studyClockAction: { tab: 'ai_coach' },
      metric: `${studyClock.todayMin}/${studyClock.goalMin}p (${studyClock.goalPct}%)`,
      status: studyClock.activeStatus === 'running' ? 'active' : studyClock.goalPct >= 100 ? 'done' : studyClock.todayMin > 0 ? 'ready' : 'pending'
    }
  ];

  return {
    generatedAt: dateObj.getTime(),
    todayStr,
    nowMin,
    hour: dateObj.getHours(),
    stars: Number(hub.stars) || 0,
    xp: Number(hub.xp) || 0,
    rankInfo: hub.rankInfo || { icon: '🐣', title: 'Tân Binh Tập Sự', progressPct: 0 },
    streakDays: Number(hub.streakDays) || 0,
    activeToday: hub.activeToday !== false,
    enMastered,
    zhMastered,
    hskLessonsDone: Number(hub.hskLessonsDone) || 0,
    hskExamsTaken: (Number(hub.hskExamsTaken) || 0) + cbtHistory.length,
    hsk30MasteredTotal,
    hsk30ByLevel,
    hsk30DueCount,
    hskWrongCount,
    writingCount,
    hanziWriting,
    watchedVideosCount,
    masteredTopicsCount,
    memoryHighestStage: Number(hub.memoryHighestStage) || 1,
    hubQuestsReady,
    hubQuestsRemaining,
    arena: {
      xp: Number(rawArena.xp) || 0,
      coins: Number(rawArena.coins) || 120,
      starsEarned: Number(rawArena.starsEarned) || 0,
      highestTier,
      stagesCleared,
      nextStage,
      totalSolved,
      totalCorrect,
      accuracyPct,
      bestStreak: Number(rawArena.bestStreak) || 0,
      wrongBookCount: wrongBook.length,
      wrongBookTop,
      modeBreakdown,
      weakestMode,
      pet,
      garden,
      games,
      dailyArena,
      missionsReady: arenaMissionsReady,
      chestReady: arenaChestReady
    },
    planner: {
      enabled: allowPlanner,
      totalToday: todayPlanItems.length,
      doneToday: donePlanItems.length,
      planPct,
      overdueItems: overdueItems.slice(0, 6),
      upcomingItem,
      nextLaterItem,
      waterMl,
      waterGoalMl,
      hasTodaySummary,
      bmi
    },
    radarAxes,
    readinessScore,
    studyClock,
    activities,
    recentActions: getRecentUserActions(8) || [],
    syncStatus: getCloudSyncStatus() || { connected: false }
  };
}

// ============================================================================
// 4. PROACTIVE SMART REMINDER ENGINE
// ============================================================================

const PRIORITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

export function evaluateSmartReminders(snapshot, prefs = getAiCoachPrefs(), now = new Date()) {
  if (!snapshot) return { items: [], urgentCount: 0, totalCount: 0, suppressedByQuiet: false };
  const dateObj = now instanceof Date ? now : new Date(now);
  const nowMs = dateObj.getTime();
  const muted = new Set(prefs?.mutedIds || []);
  const snoozed = prefs?.snoozedUntil || {};
  const list = [];

  const push = (r) => {
    if (muted.has(r.id)) return;
    if (Number(snoozed[r.id]) > nowMs) return;
    list.push(r);
  };

  const { planner, arena, hour } = snapshot;
  const allowPlanner = Boolean(planner?.enabled);

  if (!snapshot.activeToday && hour >= 17) {
    push({
      id: 'streak_protect',
      priority: 'critical',
      icon: '🔥',
      category: 'Chuỗi ngày',
      title: `Bảo vệ chuỗi ${snapshot.streakDays} ngày học!`,
      detail: 'Hôm nay chưa ghi nhận hoạt động mới. Làm nhanh 1 câu hoặc lật 3 thẻ để giữ chuỗi.',
      cta: 'Vào ải nhanh',
      action: { type: 'ARENA_OPEN', payload: { subTab: 'campaign', launchNextStage: true } }
    });
  }

  if (allowPlanner && planner.upcomingItem) {
    const minsLeft = Math.max(0, planner.upcomingItem._startMin - snapshot.nowMin);
    push({
      id: `planner_upcoming_${planner.upcomingItem.id || planner.upcomingItem.startTime}`,
      baseId: 'planner_upcoming',
      priority: minsLeft <= 15 ? 'critical' : 'high',
      icon: '⏰',
      category: 'Kế hoạch',
      title: minsLeft === 0
        ? `Đến giờ: ${planner.upcomingItem.title}`
        : `Sắp tới (${minsLeft}p nữa): ${planner.upcomingItem.title}`,
      detail: `Mốc ${planner.upcomingItem.startTime} — Hoàn thành đúng giờ để tăng điểm Kỷ Luật!`,
      cta: 'Đánh xong',
      action: planner.upcomingItem.id
        ? { type: 'PLANNER_TOGGLE_DONE', payload: { id: planner.upcomingItem.id } }
        : { type: 'NAVIGATE_TO_TAB', payload: { tab: 'daily_planner' } }
    });
  }

  if (allowPlanner && planner.overdueItems.length > 0) {
    const first = planner.overdueItems[0];
    push({
      id: 'planner_overdue',
      priority: 'high',
      icon: '📋',
      category: 'Kế hoạch',
      title: `${planner.overdueItems.length} mục kế hoạch hôm nay chưa xong`,
      detail: `Gần nhất: ${first.startTime} — ${first.title}. Kiểm tra và tick hoàn thành hoặc dời giờ.`,
      cta: 'Mở Kế Hoạch',
      action: { type: 'NAVIGATE_TO_TAB', payload: { tab: 'daily_planner' } }
    });
  }

  if (arena.chestReady) {
    push({
      id: 'arena_chest_ready',
      priority: 'high',
      icon: '👑',
      category: 'Siêu Trí Tuệ',
      title: 'Rương Bí Ẩn Đấu Trường sẵn sàng mở!',
      detail: 'Nhận ngay +150 XP • +120 🪙 • +1 ✨ Phân bón • +3 💧 Sương!',
      cta: 'Mở rương ngay',
      action: { type: 'ARENA_CLAIM_CHEST', payload: {} }
    });
  }

  if (arena.missionsReady.length > 0) {
    push({
      id: 'arena_missions_ready',
      priority: 'high',
      icon: '🎁',
      category: 'Siêu Trí Tuệ',
      title: `Có ${arena.missionsReady.length} nhiệm vụ Arena chờ nhận quà!`,
      detail: arena.missionsReady.map((m) => m.title).join(' • '),
      cta: 'Nhận tất cả',
      action: { type: 'ARENA_CLAIM_ALL_MISSIONS', payload: {} }
    });
  }

  if (snapshot.hubQuestsReady.length > 0) {
    push({
      id: 'hub_quests_ready',
      priority: 'high',
      icon: '⭐',
      category: 'Trung tâm',
      title: `${snapshot.hubQuestsReady.length} nhiệm vụ ngày sẵn sàng nhận sao!`,
      detail: snapshot.hubQuestsReady.map((q) => `${q.title} (+${q.rewardStars}⭐)`).join(' • '),
      cta: 'Nhận sao',
      action: { type: 'HUB_CLAIM_ALL_QUESTS', payload: {} }
    });
  }

  if (arena.garden.readyCount > 0) {
    push({
      id: 'garden_ready',
      priority: 'high',
      icon: '🌻',
      category: 'Khu vườn',
      title: `${arena.garden.readyCount} cây tri thức đã chín rộ!`,
      detail: 'Thu hoạch ngay để nhận XP, Sao, Xu và giải phóng luống trồng cây mới.',
      cta: 'Thu hoạch hết',
      action: { type: 'ARENA_HARVEST_ALL', payload: {} }
    });
  }

  if (snapshot.hsk30DueCount > 0) {
    push({
      id: 'hsk30_srs_due',
      priority: snapshot.hsk30DueCount >= 10 ? 'high' : 'medium',
      icon: '🔁',
      category: 'HSK 3.0 SRS',
      title: `${snapshot.hsk30DueCount} từ HSK 3.0 đến hạn ôn SRS`,
      detail: 'Ôn đúng nhịp giãn cách giúp giữ trí nhớ dài hạn tới 90% trước khi quên.',
      cta: 'Ôn HSK ngay',
      action: { type: 'NAVIGATE_TO_TAB', payload: { tab: 'chinese_dict' } }
    });
  }

  if (snapshot.hanziWriting?.dueReviewCount > 0) {
    push({
      id: 'hanzi_sm2_due',
      priority: snapshot.hanziWriting.dueReviewCount >= 5 ? 'high' : 'medium',
      icon: '✍️',
      category: 'Viết Hán SM-2',
      title: `${snapshot.hanziWriting.dueReviewCount} chữ Hán đến hạn ôn bút thuận SM-2`,
      detail: snapshot.hanziWriting.dueCharsStr
        ? `Cần viết lại ngay: ${snapshot.hanziWriting.dueCharsStr} (Điểm bút pháp TB: ${snapshot.hanziWriting.avgScore}/100).`
        : 'Ôn tập đúng điểm rơi SM-2 để giữ trí nhớ cơ bắp vĩnh viễn.',
      cta: 'Viết ôn ngay',
      action: { type: 'OPEN_HANZI_STUDIO', payload: { text: snapshot.hanziWriting.dueCharsStr || '你好中国' } }
    });
  }

  if (arena.wrongBookCount > 0 || snapshot.hskWrongCount > 0) {
    const totalWrong = arena.wrongBookCount + snapshot.hskWrongCount;
    const sample = arena.wrongBookTop.slice(0, 2).map((w) => w.term).filter(Boolean).join(', ');
    push({
      id: 'wrong_book_due',
      priority: totalWrong >= 5 ? 'high' : 'medium',
      icon: '📓',
      category: 'Sổ lỗi sai',
      title: `Còn ${totalWrong} câu sai cần xử lý dứt điểm`,
      detail: sample ? `Hay sai: ${sample}… Giải đúng sẽ tự gạch khỏi sổ!` : 'Luyện lại ngay để tránh lặp lỗi khi thi & vượt ải.',
      cta: 'Ôn sổ sai',
      action: { type: 'ARENA_OPEN', payload: { openWrongBook: true } }
    });
  }

  if (arena.pet.hunger < 55 || arena.pet.happiness < 55) {
    push({
      id: 'pet_needs_care',
      priority: 'medium',
      icon: '🦄',
      category: 'Thú cưng',
      title: `${arena.pet.name} đang cần được chăm sóc!`,
      detail: `No bụng: ${arena.pet.hunger}% • Hạnh phúc: ${arena.pet.happiness}% • Vuốt ve hoặc cho ăn để tăng IQ.`,
      cta: 'Vuốt ve ngay',
      action: { type: 'ARENA_PET_INTERACT', payload: { action: 'play' } }
    });
  }

  if (allowPlanner && hour >= 10 && hour <= 22) {
    const progressRatio = Math.min(1, Math.max(0.2, (hour - 7) / 14));
    const expectedWater = Math.round((planner.waterGoalMl * progressRatio) / 50) * 50;
    if (planner.waterMl < expectedWater - 200) {
      push({
        id: 'water_hydration',
        priority: 'medium',
        icon: '💧',
        category: 'Sức khỏe',
        title: `Uống thêm nước (${planner.waterMl}/${planner.waterGoalMl}ml)`,
        detail: `Mức gợi ý hiện tại khoảng ${expectedWater}ml để giữ não bộ tỉnh táo khi học.`,
        cta: '+250ml ngay',
        action: { type: 'PLANNER_ADD_WATER', payload: { delta: 250 } }
      });
    }
  }

  if (arena.stagesCleared < ARENA_TOTAL_STAGES && arena.dailyArena.solvedToday < 10) {
    const ns = arena.nextStage;
    push({
      id: 'arena_next_stage',
      priority: 'medium',
      icon: ns.isBoss ? '👑' : '⚔️',
      category: 'Vượt ải',
      title: `Chinh phục Cấp ${ns.tier} – Ải ${ns.stage}${ns.isBoss ? ' (BOSS)' : ''}`,
      detail: `Hôm nay đã giải ${arena.dailyArena.solvedToday}/10 câu • Tiến độ tổng: ${arena.stagesCleared}/${ARENA_TOTAL_STAGES} ải.`,
      cta: 'Vào ải ngay',
      action: { type: 'ARENA_OPEN', payload: { subTab: 'campaign', launchNextStage: true } }
    });
  }

  if (arena.games.monopolyWins === 0 && arena.games.monopolySeen === 0) {
    push({
      id: 'monopoly_3d_try',
      priority: 'low',
      icon: '🎲',
      category: 'Game mới 3D',
      title: 'Khám phá Cờ Tỉ Phú Vũ Trụ 3D mới!',
      detail: 'Bàn cờ 28 ô 3D, 3,000 bài tập & chướng ngại riêng, đấu 3 AI Tỉ Phú.',
      cta: 'Tung xúc xắc',
      action: { type: 'ARENA_OPEN', payload: { subTab: 'games', gameId: 'monopoly' } }
    });
  }

  if (allowPlanner && hour >= 20 && planner.totalToday > 0 && !planner.hasTodaySummary) {
    push({
      id: 'daily_summary',
      priority: 'medium',
      icon: '🌙',
      category: 'Tổng kết',
      title: 'Chưa lưu Tổng Kết Cuối Ngày hôm nay',
      detail: `Bạn đã hoàn thành ${planner.doneToday}/${planner.totalToday} mục (${planner.planPct}%). Ghi lại thành quả ngay!`,
      cta: 'Mở tổng kết',
      action: { type: 'NAVIGATE_TO_TAB', payload: { tab: 'daily_planner' } }
    });
  }

  if (arena.garden.emptyCount >= 4) {
    push({
      id: 'garden_empty',
      priority: 'low',
      icon: '🌱',
      category: 'Khu vườn',
      title: `Còn ${arena.garden.emptyCount} luống đất trống trong Vườn`,
      detail: 'Gieo hạt nhanh 1 chạm để tích lũy XP & Xu khi trả lời câu hỏi.',
      cta: 'Gieo hạt nhanh',
      action: { type: 'ARENA_PLANT_ALL', payload: {} }
    });
  }

  if (snapshot.watchedVideosCount < 3) {
    push({
      id: 'video_nudge',
      priority: 'low',
      icon: '🎬',
      category: 'Video HD',
      title: `Học viện Video HD (${snapshot.watchedVideosCount}/100 đã xem)`,
      detail: 'Xem 1 bài giảng Anh–Trung ngắn để luyện nghe tự nhiên & shadowing.',
      cta: 'Xem video',
      action: { type: 'NAVIGATE_TO_TAB', payload: { tab: 'video_academy' } }
    });
  }

  list.sort((a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0));
  const urgentCount = list.filter((r) => r.priority === 'critical' || r.priority === 'high').length;
  return {
    items: list,
    urgentCount,
    totalCount: list.length,
    suppressedByQuiet: isInQuietHours(prefs, dateObj)
  };
}

// ============================================================================
// 5. DETERMINISTIC EXERCISE & GAME STRATEGY COACH (OFFLINE + LLM ENRICHMENT)
// ============================================================================

export function buildLiveExerciseHint(ctx, step = 1, { reveal = false } = {}) {
  if (!ctx || ctx.kind !== 'exercise') return null;
  const canReveal = Boolean(reveal || ctx.feedback);
  const langLabel = ctx.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh';
  const modeLabel = ARENA_MODE_LABELS[ctx.mode] || ctx.mode || 'Bài tập';

  const step1Parts = [`Dạng **${modeLabel}** (${langLabel}${ctx.tier ? ` • Cấp ${ctx.tier}` : ''}).`];
  if (ctx.topic) step1Parts.push(`Chủ đề từ vựng: **${ctx.topic}**${ctx.pos ? ` (${ctx.pos})` : ''}.`);
  if (ctx.mode === 'mcq') step1Parts.push('Đọc kỹ từ khóa trong câu hỏi, xác định từ loại cần điền (danh/động/tính từ) trước khi nhìn 4 đáp án.');
  else if (ctx.mode === 'scramble' || ctx.mode === 'vi_to_build') step1Parts.push('Tìm **Chủ ngữ** đặt đầu câu → **Động từ chính** → **Tân ngữ / Trạng ngữ** (tiếng Trung: Thời gian & Địa điểm đứng TRƯỚC động từ).');
  else if (ctx.mode === 'write_hanzi') step1Parts.push(`Chú ý số lượng **${ctx.charCount || Array.from(ctx.term || '').length}** ký tự${ctx.radical ? `, bộ thủ chính **${ctx.radical}**` : ''}${ctx.strokes ? ` (${ctx.strokes} nét)` : ''}.`);
  else if (ctx.mode === 'translate') step1Parts.push('Xác định thì/trợ từ và sắc thái nghĩa chính, loại các phương án dịch sai chủ thể hoặc ngược nghĩa.');
  else if (ctx.mode === 'image_guess') step1Parts.push('Bấm nghe chậm 🐢 0.7x kết hợp quan sát chi tiết trên hình 3D để chốt từ vựng.');
  if (ctx.hanViet) step1Parts.push(`Gợi ý âm Hán–Việt: **${ctx.hanViet}**.`);

  const step2Parts = [];
  if (ctx.letterHint) step2Parts.push(`Khung ký tự: \`${ctx.letterHint}\`.`);
  if (ctx.phonetic) step2Parts.push(`Phiên âm chuẩn: \`${ctx.phonetic}\`.`);
  if (ctx.structureTip) step2Parts.push(`Cấu trúc cốt lõi: ${ctx.structureTip}`);
  if (Array.isArray(ctx.options) && ctx.options.length === 4 && !canReveal) {
    const letters = ['A', 'B', 'C', 'D'];
    const wrongIdxs = ctx.options.map((o, i) => (o.isCorrect ? -1 : i)).filter((i) => i >= 0);
    if (wrongIdxs.length >= 2) {
      step2Parts.push(`Loại nhanh 2 phương án sai chắc chắn: **${letters[wrongIdxs[0]]}** và **${letters[wrongIdxs[1]]}**.`);
    }
  }
  if (Array.isArray(ctx.targetTokens) && ctx.targetTokens.length >= 2 && !canReveal) {
    step2Parts.push(`Mảnh mở đầu chuẩn là: \`${ctx.targetTokens[0]}\` (tổng **${ctx.targetTokens.length}** mảnh).`);
  }
  if (ctx.mode === 'vi_to_build' && !canReveal) {
    step2Parts.push('Lưu ý: có thẻ bẫy gây nhiễu thừa — đừng chọn mảnh không khớp nghĩa Việt!');
  }
  if (step2Parts.length === 0) {
    step2Parts.push('So sánh trực tiếp ngữ nghĩa cốt lõi của câu đề với từng mảnh/đáp án còn lại.');
  }

  const step3Parts = [];
  if (canReveal) {
    step3Parts.push(`Đáp án chuẩn: **${ctx.answerDisplay || ctx.term || '—'}**.`);
    if (ctx.term && ctx.meaning) {
      step3Parts.push(`Từ gốc: **${ctx.term}**${ctx.phonetic ? ` (\`${ctx.phonetic}\`)` : ''} — *${ctx.meaning}*.`);
    }
    if (ctx.sentence) {
      step3Parts.push(`Ví dụ: *${ctx.sentence}*${ctx.sentenceVi ? ` → ${ctx.sentenceVi}` : ''}`);
    }
  } else {
    step3Parts.push('Đáp án đang được ẩn để bạn tự rèn trí nhớ. Bấm **"Hiện đáp án & giải thích"** nếu thật sự bí nhé!');
  }

  const clampedStep = Math.max(1, Math.min(3, Number(step) || 1));
  return {
    step: clampedStep,
    steps: [
      { level: 1, title: 'Bước 1 • Gợi ý định hướng', text: step1Parts.join(' ') },
      { level: 2, title: 'Bước 2 • Khung từ & Loại trừ', text: step2Parts.join(' ') },
      { level: 3, title: canReveal ? 'Bước 3 • Đáp án & Giải thích' : 'Bước 3 • Đáp án (Đang ẩn)', text: step3Parts.join(' '), locked: !canReveal }
    ]
  };
}

export function buildGameStrategyGuide(gameId, snapshot = null) {
  const g = snapshot?.arena?.games || {};
  const guides = {
    monopoly: {
      title: '🎲 Chiến Thuật Cờ Tỉ Phú Vũ Trụ 3D',
      statLine: `Thắng: ${g.monopolyWins || 0} • Đỉnh tài sản: $${(g.monopolyBestWealth || 0).toLocaleString()} • ${g.monopolySeen || 0}/3,000 bài`,
      tips: [
        'Ưu tiên **gom đủ 2 ô cùng quận màu** để nhân đôi tiền thuê (×2) — quận Tím Mộng, San Hô & Đại Dương có tỷ suất sinh lời cao nhất so với vốn.',
        'Giữ **🛡️ Khiên** cho 4 ô chướng ngại lớn (`Rồng Gác`, `Mưa Thiên Thạch`) hoặc khi đối thủ sở hữu kỳ quan Lv2–Lv3.',
        'Dùng **🎲 Xúc Xắc Ma Thuật** để đáp trúng `Công Viên Báu Vật` (ô 14) khi Quỹ Jackpot cao, hoặc `Rồng Gác` (ô 18) để nâng cấp miễn phí +1 cấp nhà!',
        'Nâng 3 ô lên **Kỳ Quan Lv3** để mở khóa huy hiệu `Kiến Trúc Sư Kỳ Quan` và tăng mạnh tài sản ròng.'
      ],
      action: { type: 'ARENA_OPEN', label: '🎲 Mở Cờ Tỉ Phú 3D', payload: { subTab: 'games', gameId: 'monopoly' } }
    },
    tower: {
      title: '🏰 Chiến Thuật Chinh Phục Tháp 10 Tầng',
      statLine: `Kỷ lục: Tầng ${g.towerBestFloor || 0}/10 • Thắng đỉnh: ${g.towerClears || 0} lần`,
      tips: [
        'Duy trì **Combo ≥ 3** để kích hoạt đòn **Chí Mạng ×2 DMG** — hạ quái 2 HP chỉ trong 1 lượt.',
        'Để dành **⚡ Tia Sét [E]** và **🛡️ Khiên [W]** cho Boss Tầng 10 (3 HP) để rút ngắn trận đấu.',
        'Phím tắt: `Q` hồi máu, `W` bật khiên, `E` giật sét, `1–4` chọn đáp án nhanh.'
      ],
      action: { type: 'ARENA_OPEN', label: '🏰 Vào Tháp Trí Tuệ', payload: { subTab: 'games', gameId: 'tower' } }
    },
    maze: {
      title: '🧭 Chiến Thuật Mê Cung Vũ Trụ BFS',
      statLine: `Đã thoát: ${g.mazesEscaped || 0} mê cung`,
      tips: [
        'Luôn nhìn **La bàn định hướng** về cổng 🏁 để đạt chuẩn ⭐⭐⭐ (`số bước ≤ BFS + 3`).',
        'Bấm `2` (La bàn BFS) khi đứng ở ngã 3 sâu thay vì đi thử ngõ cụt; bấm `1` (Soi sáng) khi cần thấy cả 💎 đá quý.',
        'Giữ **Chìa vạn năng** cho cổng khóa 🔒 ở đoạn cuối khi gặp câu khó; bật góc nhìn **2D** nếu cần quan sát tổng thể nhanh trên mê cung 9×9.'
      ],
      action: { type: 'ARENA_OPEN', label: '🧭 Vào Mê Cung', payload: { subTab: 'games', gameId: 'maze' } }
    },
    treasure: {
      title: '🏝️ Chiến Thuật Săn Kho Báu Hải Đồ 6×5',
      statLine: `Rương thần đã mở: ${g.treasuresFound || 0}`,
      tips: [
        'Đào 2 ô đầu ở vùng trung tâm (ví dụ `C2`, `D4`) để giao cắt mũi tên Radar **Manhattan** (`🔥1`, `🟠2`, `🟡3`, `❄️≥4`).',
        'Khi thấy `🔥1` hoặc `🟠2`, dùng **Radar 3×3** quét 1 phát lộ hết chìa khóa & rương thần trong 9 ô.',
        'Cắm cờ 🚩 (chuột phải / nút Cắm cờ) đánh dấu ô nghi ngờ để tránh tốn cuốc.'
      ],
      action: { type: 'ARENA_OPEN', label: '🏝️ Mở Hải Đồ 6×5', payload: { subTab: 'games', gameId: 'treasure' } }
    },
    pet: {
      title: '🦄 Chiến Thuật Nuôi Thú Cưng Song Ngữ',
      statLine: `${snapshot?.arena?.pet?.name || 'Bông Sao'} • ${snapshot?.arena?.pet?.xp || 0} XP • ${snapshot?.arena?.pet?.intellect || 10} IQ`,
      tips: [
        'Giữ **No bụng** và **Hạnh phúc** trên 60% để tối ưu XP mỗi lần huấn luyện.',
        'Đeo phụ kiện tăng bonus trong **Tủ Phụ Kiện** và đổi 4 môi trường sống để nhận trải nghiệm mới.',
        'Mốc tiến hóa: C2 (150 XP) → C3 (500 XP) → C4 (1,200 XP) → C5 Huyền Thoại (2,500 XP).'
      ],
      action: { type: 'ARENA_OPEN', label: '🦄 Thăm Đền Thú Cưng', payload: { subTab: 'games', gameId: 'pet' } }
    },
    garden: {
      title: '🌻 Chiến Thuật Vườn Cây Kiến Thức',
      statLine: `Đã thu hoạch: ${snapshot?.arena?.garden?.harvestedTrees || 0} cây • 💧 ×${snapshot?.arena?.garden?.waterDrops ?? 0}`,
      tips: [
        'Canh **thời tiết Cầu Vồng / Mưa** (tự đổi theo khung giờ) để **Thu hoạch tất cả** nhận hệ số XP & Sao cao nhất.',
        'Dùng **Sương +1** và **Phân Bón +2** cho loài cây hiếm (phần thưởng XP cao) ở giai đoạn `3/4 → 4/4`.',
        'Bắt sâu 🐛 ngay khi thấy để không bị chậm tốc độ lớn.'
      ],
      action: { type: 'ARENA_OPEN', label: '🌻 Mở Khu Vườn', payload: { subTab: 'games', gameId: 'garden' } }
    },
    brain_sprint: {
      title: '🎬 Chiến Thuật Gameshow Siêu Trí Tuệ 5 Vòng',
      statLine: `Kỷ lục: ${(g.sprintBestScore || 0).toLocaleString()} điểm`,
      tips: [
        'Bật **⭐ Ngôi Sao Hy Vọng (×2)** ở **Vòng 4 hoặc Vòng 5** (hệ số gốc cao nhất) hoặc vòng sở trường của bạn (Vòng 2 Flash Memory nếu nhớ nhanh).',
        'Đọc kỹ màn Briefing trước khi bấm **Bắt đầu vòng** vì đồng hồ chỉ chạy khi bạn sẵn sàng.',
        'Trong Vòng 2, bấm nghe phát âm 🔊 đồng thời gắn hình ảnh 2 cặp đầu + 2 cặp cuối.'
      ],
      action: { type: 'ARENA_OPEN', label: '🎬 Bắt Đầu Show IQ', payload: { subTab: 'games', gameId: 'brain_sprint' } }
    },
    dino_runner: {
      title: '🦖 Chiến Thuật Khủng Long Chạy Vũ Trụ',
      statLine: 'Tiến hóa 4 cấp Khủng Long • Giải bài tập vượt Cổng Tri Thức mỗi 200m',
      tips: [
        'Nâng cấp **Đôi Chân Lò Xo** và **Nam Châm Hút Sao** sớm để thu thập gấp đôi Xu Khủng Long trên đường chạy.',
        'Mỗi **200m** chạm Cổng Tri Thức: giải đúng 1 câu nhận **+20 🪙 Xu & Siêu Xung Kích 4.5s** lao xuyên mọi chướng ngại!',
        'Nếu chẳng may va chạm, luôn chọn **Giải 1 câu để HỒI SINH** thay vì bỏ cuộc để giữ kỷ lục quãng đường.'
      ],
      action: { type: 'ARENA_OPEN', label: '🦖 Chạy Cùng Khủng Long', payload: { subTab: 'games', gameId: 'dino_runner' } }
    },
    memory_game: {
      title: '🃏 Chiến Thuật Game Lật Thẻ 3D (10 Cấp)',
      statLine: `Cấp mở cao nhất: ${snapshot?.memoryHighestStage || 1}/10`,
      tips: [
        'Quét hàng ngang từ trái sang phải trong 4 lượt đầu, nhóm thẻ theo **màu/chủ đề** thay vì chỉ nhớ vị trí rời rạc.',
        'Duy trì chuỗi ghép đúng liên tiếp để nhân điểm combo.'
      ],
      action: { type: 'NAVIGATE_TO_TAB', label: '🃏 Mở Lật Thẻ 3D', payload: { tab: 'memory_game' } }
    }
  };
  return guides[gameId] || guides.monopoly;
}

// ============================================================================
// 6. CANONICAL ACTION PROTOCOL PARSER (SUPPORTS MULTIPLE ACTIONS & ALIASES)
// ============================================================================

const ACTION_TYPE_ALIASES = {
  UPDATE_SYSTEM_CONFIG: 'UPDATE_CONFIG',
  TOGGLE_FEATURE_FLAG: 'SET_FEATURE_FLAG',
  SAVE_LESSON: 'ADD_LESSON',
  GRADE_HOMEWORK: 'ADD_HOMEWORK',
  AUTOFIX_ALL_ERRORS: 'ADMIN_HEALTH_AUTOFIX',
  CREATE_RELEASE_SNAPSHOT: 'SAVE_RELEASE',
  START_STUDY_TIMER: 'OPEN_STUDY_CLOCK',
  START_POMODORO: 'OPEN_STUDY_CLOCK',
  ROOT_AUDIT: 'SYSTEM_ROOT_AUDIT',
  LOGIC_AUDIT: 'SYSTEM_ROOT_AUDIT',
  OPTIMIZE_SYSTEM: 'SYSTEM_OPTIMIZE',
  UNLOCK_USER: 'USER_UNLOCK_ACCOUNT',
  REVOKE_USER_SESSIONS: 'USER_REVOKE_SESSIONS',
  SET_LEARNER_LEVELS: 'LEARNER_SET_LEVELS',
  SEND_BROADCAST: 'BROADCAST_ANNOUNCEMENT',
  MUTE_CHAT_USER: 'CHAT_MUTE_USER',
  ROLLBACK_RELEASE: 'RELEASE_ROLLBACK',
  JUMP_ROADMAP: 'ROADMAP_JUMP',
  UPDATE_ROADMAP_GOALS: 'ROADMAP_UPDATE_GOALS',
  SELF_HEAL: 'CLIENT_SELF_HEAL'
};

export const ADMIN_ONLY_ACTION_TYPES = new Set([
  'UPDATE_CONFIG',
  'TOGGLE_MODULE',
  'ADD_VOCAB',
  'ADD_CHINESE',
  'ADD_VIDEO',
  'ADD_LESSON',
  'ADD_HOMEWORK',
  'CLEAR_ERRORS',
  'PURGE_TRASH',
  'SET_FEATURE_FLAG',
  'BACKUP_SYSTEM',
  'ADMIN_HEALTH_AUTOFIX',
  'SAVE_RELEASE',
  'ARENA_UNLOCK_ALL',
  'DICT_AUDIT',
  'SYSTEM_ROOT_AUDIT',
  'SYSTEM_OPTIMIZE',
  'USER_UNLOCK_ACCOUNT',
  'USER_REVOKE_SESSIONS',
  'LEARNER_SET_LEVELS',
  'BROADCAST_ANNOUNCEMENT',
  'CHAT_MUTE_USER',
  'RELEASE_ROLLBACK'
]);

export const LEARNER_SAFE_ACTION_TYPES = new Set([
  'NAVIGATE_TO_TAB',
  'DICT_LOOKUP',
  'ARENA_OPEN',
  'ARENA_CLAIM_ALL_MISSIONS',
  'ARENA_CLAIM_CHEST',
  'ARENA_HARVEST_ALL',
  'ARENA_PLANT_ALL',
  'ARENA_PET_INTERACT',
  'HUB_CLAIM_ALL_QUESTS',
  'PLANNER_UPSERT_ITEM',
  'PLANNER_BATCH_GENERATE',
  'PLANNER_TOGGLE_DONE',
  'PLANNER_DELETE_ITEM',
  'PLANNER_ADD_WATER',
  'OPEN_HANZI_STUDIO',
  'OPEN_STUDY_CLOCK',
  'TEST_CUTE_BELL',
  'ROADMAP_JUMP',
  'ROADMAP_UPDATE_GOALS',
  'OPEN_MISTAKE_CLINIC',
  'CLIENT_SELF_HEAL'
]);

export function normalizeSystemActionType(rawType = '') {
  const upper = String(rawType || '').trim().toUpperCase();
  return ACTION_TYPE_ALIASES[upper] || upper;
}

export function parseAllSystemActions(rawContent) {
  const text = String(rawContent || '');
  const regex = /:::system_action\s*([\s\S]*?)\s*:::/gi;
  const actions = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const rawJson = String(match[1] || '').trim();
    if (!rawJson) continue;
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object' && parsed.type) {
        const canonicalType = normalizeSystemActionType(parsed.type);
        actions.push({
          ...parsed,
          type: canonicalType,
          isAdminAction: ADMIN_ONLY_ACTION_TYPES.has(canonicalType),
          isSupported: ADMIN_ONLY_ACTION_TYPES.has(canonicalType) || LEARNER_SAFE_ACTION_TYPES.has(canonicalType)
        });
      }
    } catch {
      // Skip malformed action block gracefully
    }
  }
  const cleanText = text.replace(/:::system_action[\s\S]*?:::/gi, '').trim();
  return { cleanText, actions };
}

// ============================================================================
// 7. COMPACT LLM GROUNDING FORMATTER
// ============================================================================

export function formatAnalyticsGroundingBlock(snapshot, liveCtx = null, reminders = null) {
  if (!snapshot) return '';
  const learner = getActiveLearnerIdentity();
  const { arena, planner } = snapshot;
  const lines = [
    'HỒ SƠ PHÂN TÍCH THỰC TẾ TOÀN HỆ THỐNG:',
    `- Học viên đang học: ${learner.fullName} (Xưng hô: "${learner.callNameCap}" / "${learner.shortName}", Vai trò: ${learner.roleLabel}) — LUÔN gọi đúng tên học viên này, tuyệt đối không nhầm tên học viên khác!`,
    `- Điểm sẵn sàng: ${snapshot.readinessScore}/100 | Hạng: ${snapshot.rankInfo.title} | Sao: ${snapshot.stars} | Chuỗi: ${snapshot.streakDays} ngày (${snapshot.activeToday ? 'đã học hôm nay' : 'CHƯA học hôm nay'})`,
    `- 5 Trục: ${snapshot.radarAxes.map((a) => `${a.label} ${a.value}%`).join(' | ')}`,
    `- Từ vựng: Anh 3D ${snapshot.enMastered}/${EN_VOCAB_TOTAL} | Trung dict ${snapshot.zhMastered}/${ZH_DICT_TOTAL} | HSK 3.0 ${snapshot.hsk30MasteredTotal}/${HSK30_TOTAL_WORDS} (đến hạn SRS: ${snapshot.hsk30DueCount})`,
    `- Viết & Video: ${snapshot.writingCount} chữ Hán (TB ${snapshot.hanziWriting?.avgScore || 0}đ, ${snapshot.hanziWriting?.dueReviewCount || 0} cần ôn SM-2${snapshot.hanziWriting?.weakestChars?.length ? `, hay sai: ${snapshot.hanziWriting.weakestChars.join('')}` : ''}) | ${snapshot.watchedVideosCount}/${VIDEO_TOTAL} video HD | ${snapshot.hskExamsTaken} đề HSK đã thi`,
    snapshot.studyClock ? `- Đồng Hồ Học Tập 3D: ${snapshot.studyClock.todayMin}/${snapshot.studyClock.goalMin}p (${snapshot.studyClock.goalPct}%) | ${snapshot.studyClock.sessionsCount} phiên | Tập trung ${snapshot.studyClock.avgFocusScore}% | Trạng thái: ${snapshot.studyClock.activeStatus}` : '',
    `- Siêu Trí Tuệ: ${arena.stagesCleared}/${ARENA_TOTAL_STAGES} ải (Cấp ${arena.highestTier}/${ARENA_TOTAL_TIERS}, kế tiếp C${arena.nextStage.tier}-Ải ${arena.nextStage.stage}) | Giải ${arena.totalSolved} câu (${arena.accuracyPct}% đúng, chuỗi max ${arena.bestStreak}) | Sổ sai: ${arena.wrongBookCount} Arena + ${snapshot.hskWrongCount} HSK | Dạng yếu nhất: ${arena.weakestMode?.label}`,
    `- 8 Siêu Game: Cờ Tỉ Phú 3D (${arena.games.monopolyWins} thắng, đỉnh $${arena.games.monopolyBestWealth}, ${arena.games.monopolySeen}/3,000 bài) | Khủng Long 3D | Tháp T${arena.games.towerBestFloor}/10 | Mê cung ${arena.games.mazesEscaped} | Kho báu ${arena.games.treasuresFound} | Show ${arena.games.sprintBestScore}đ | Thú ${arena.pet.name} (no ${arena.pet.hunger}%, vui ${arena.pet.happiness}%) | Vườn (${arena.garden.readyCount} chín, ${arena.garden.emptyCount} trống, ${arena.garden.harvestedTrees} đã thu)`
  ];
  if (planner?.enabled) {
    lines.push(`- Kế Hoạch Ngày: ${planner.doneToday}/${planner.totalToday} xong (${planner.planPct}%) | Trễ hạn: ${planner.overdueItems.length} | Nước: ${planner.waterMl}/${planner.waterGoalMl}ml${planner.bmi ? ` | BMI: ${planner.bmi.bmi} (${planner.bmi.weightKg}kg)` : ''}`);
  }

  if (arena.wrongBookTop.length > 0) {
    lines.push(`- Top từ hay sai: ${arena.wrongBookTop.map((w) => `${w.term} (${w.meaning}, sai ${w.count}x)`).join('; ')}`);
  }

  if (liveCtx) {
    if (liveCtx.kind === 'exercise') {
      lines.push(
        `BÀI TẬP ĐANG MỞ TRỰC TIẾP: [${liveCtx.mode}] ${liveCtx.lang === 'zh' ? 'Trung' : 'Anh'} Cấp ${liveCtx.tier || 1}${liveCtx.stage ? `-Ải ${liveCtx.stage}` : ''}. Đề: "${String(liveCtx.prompt || '').slice(0, 180)}". ${liveCtx.feedback ? `Đã nộp (${liveCtx.feedback.isCorrect ? 'ĐÚNG' : 'SAI'}). Đáp án: ${liveCtx.answerDisplay || liveCtx.term}.` : 'CHƯA nộp — ưu tiên gợi ý từng bước, KHÔNG lộ ngay đáp án trừ khi người học hỏi rõ!'}`
      );
    } else if (liveCtx.kind === 'game') {
      lines.push(
        `GAME ĐANG CHƠI TRỰC TIẾP: ${liveCtx.title} (${liveCtx.gameId || 'game'}). Mục tiêu: ${String(liveCtx.objective || '').slice(0, 180)}.`
      );
    } else if (liveCtx.kind === 'hanzi_writing') {
      lines.push(
        `STUDIO TẬP VIẾT HÁN TỰ ĐANG MỞ: Chữ "${liveCtx.char}" (${liveCtx.pinyin || '—'}, ${liveCtx.strokes || '?'} nét, kết cấu ${liveCtx.structure || 'cân đối'}, sai ${liveCtx.mistakes || 0} nét ở chế độ ${liveCtx.mode || 'guided'}) trong chuỗi "${String(liveCtx.sentence || liveCtx.char).slice(0, 60)}".`
      );
    }
  }

  const topRem = (reminders?.items || []).slice(0, 4);
  if (topRem.length > 0) {
    lines.push(`- Nhắc nhở ưu tiên: ${topRem.map((r) => `[${r.priority}] ${r.title}`).join(' | ')}`);
  }

  return lines.join('\n').slice(0, 2100);
}
