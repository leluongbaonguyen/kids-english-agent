/**
 * studyTimerService.js — Per-Account Super 3D Study Timer, Super-Loud Alarm & AI Focus Coach Engine
 *
 * Uses wall-clock timestamps (startedAt + accumulatedMs) so timing stays 100% drift-free
 * across background tabs, mobile sleep, and page reloads without writing to storage on every tick.
 * Syncs automatically across devices via userStateVault (debounced, zero bandwidth spam).
 */

import { awardLearningStars } from './learningProgressHub.js';
import { speakVietnamese, stopSpeaking } from './nativeSpeechEngine.js';

export const STUDY_TIMER_STORAGE_KEY = 'kids_study_timer_v1';
export const STUDY_TIMER_UPDATED_EVENT = 'kids-study-timer-updated';
export const OPEN_STUDY_CLOCK_EVENT = 'kids-open-study-clock';
export const PENDING_STUDY_CLOCK_CMD_KEY = 'kids_pending_study_clock_cmd_v1';

export const DEFAULT_ALARM_PHRASE = 'Hết giờ rồi aaaaaaaaaaaaaaaaaaaaaaaa!';

// Exact 8 EVEN subjects -> symmetric 4x2 (desktop) / 2x4 (mobile)
export const STUDY_SUBJECTS = [
  { id: 'english', label: 'Tiếng Anh 3D', short: 'Anh 3D', emoji: '🇬🇧', color: '#22d3ee', badgeCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' },
  { id: 'chinese', label: 'Tiếng Trung HSK', short: 'Trung HSK', emoji: '🇨🇳', color: '#fb7185', badgeCls: 'bg-rose-500/20 border-rose-400/45 text-rose-200' },
  { id: 'arena300', label: 'Đấu Trường 300 Ải', short: '300 Ải', emoji: '⚔️', color: '#a78bfa', badgeCls: 'bg-violet-500/20 border-violet-400/45 text-violet-200' },
  { id: 'writing', label: 'Tập Viết Hán Tự', short: 'Viết Hán', emoji: '✍️', color: '#f59e0b', badgeCls: 'bg-amber-500/20 border-amber-400/45 text-amber-200' },
  { id: 'video', label: 'Video & Nghe Nói', short: 'Video HD', emoji: '🎬', color: '#34d399', badgeCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' },
  { id: 'exam', label: 'Ôn Thi IELTS / HSK', short: 'Ôn Thi', emoji: '🎓', color: '#f472b6', badgeCls: 'bg-pink-500/20 border-pink-400/45 text-pink-200' },
  { id: 'pronunciation', label: 'Luyện Phát Âm & Giao Tiếp', short: 'Phát Âm', emoji: '🗣️', color: '#fb923c', badgeCls: 'bg-orange-500/20 border-orange-400/45 text-orange-200' },
  { id: 'self_study', label: 'Tự Học Tập Trung', short: 'Tự Học', emoji: '📚', color: '#38bdf8', badgeCls: 'bg-sky-500/20 border-sky-400/45 text-sky-200' }
];

// Exact 4 EVEN modes -> symmetric 2x2
export const STUDY_MODES = [
  { id: 'pomodoro', label: 'Pomodoro', emoji: '🍅', desc: 'Chu kỳ học sâu & nghỉ ngắn chuẩn khoa học (4 vòng)' },
  { id: 'stopwatch', label: 'Bấm Giờ', emoji: '⏱️', desc: 'Đếm tiến tự do & bấm ghi chặng (Lap) siêu chi tiết' },
  { id: 'countdown', label: 'Đếm Ngược', emoji: '⏳', desc: 'Đặt mục tiêu thời gian có chuông siêu to & giọng đọc' },
  { id: 'deep_focus', label: 'Siêu Tập Trung', emoji: '🌌', desc: 'Phòng tập trung 3D toàn màn hình chống xao nhãng' }
];

// Exact 6 EVEN presets -> symmetric 3x2 (desktop) / 2x3 (mobile)
export const STUDY_PRESETS = [
  { id: 'micro_10', label: '10p / 2p', focusMin: 10, shortBreakMin: 2, longBreakMin: 8, desc: 'Siêu tốc 10 phút' },
  { id: 'sprint_15', label: '15p / 3p', focusMin: 15, shortBreakMin: 3, longBreakMin: 10, desc: 'Khởi động nhanh' },
  { id: 'pomo_25', label: '25p / 5p', focusMin: 25, shortBreakMin: 5, longBreakMin: 15, desc: 'Pomodoro Chuẩn' },
  { id: 'deep_45', label: '45p / 10p', focusMin: 45, shortBreakMin: 10, longBreakMin: 20, desc: 'Tiết học chuẩn' },
  { id: 'pro_50', label: '50p / 10p', focusMin: 50, shortBreakMin: 10, longBreakMin: 25, desc: 'Học sâu nâng cao' },
  { id: 'ultra_90', label: '90p / 20p', focusMin: 90, shortBreakMin: 20, longBreakMin: 30, desc: 'Ultradian Siêu Đỉnh' }
];

// Exact 4 EVEN clock skins -> symmetric 4x1 / 2x2
export const STUDY_CLOCK_SKINS = [
  { id: 'cosmic_holo', label: 'Ngân Hà Holo', short: 'Holo', emoji: '🌌', accent: '#22d3ee', accent2: '#f472b6', ringGradient: ['#22d3ee', '#a78bfa', '#f472b6'] },
  { id: 'cyber_neon', label: 'Cyber Neon', short: 'Cyber', emoji: '⚡', accent: '#34d399', accent2: '#06b6d4', ringGradient: ['#34d399', '#22d3ee', '#3b82f6'] },
  { id: 'aurora_prism', label: 'Cực Quang 3D', short: 'Cực Quang', emoji: '🌈', accent: '#818cf8', accent2: '#38bdf8', ringGradient: ['#38bdf8', '#818cf8', '#e879f9'] },
  { id: 'royal_gold', label: 'Hoàng Kim', short: 'Hoàng Kim', emoji: '👑', accent: '#fbbf24', accent2: '#fb7185', ringGradient: ['#fde047', '#f59e0b', '#fb7185'] }
];

// Exact 4 EVEN super-loud alarm melodies -> symmetric 2x2
export const STUDY_ALARM_MELODIES = [
  {
    id: 'mega_bell',
    label: 'Đại Hồng Chung Siêu To',
    short: 'Chuông Siêu To',
    emoji: '🔔',
    desc: 'Chuông đồng đa âm tầng cực vang + giọng hô hết giờ'
  },
  {
    id: 'cosmic_alarm',
    label: 'Còi Báo Thức Phá Đảo',
    short: 'Còi Phá Đảo',
    emoji: '🚨',
    desc: 'Nhịp chuông siêu lớn dồn dập đánh thức toàn lực'
  },
  {
    id: 'victory_fanfare',
    label: 'Kèn Khải Hoàn 3D',
    short: 'Kèn Khải Hoàn',
    emoji: '🎺',
    desc: 'Khúc khải hoàn rực rỡ ăn mừng hoàn thành mục tiêu'
  },
  {
    id: 'kawaii_chime',
    label: 'Chuông Pha Lê Siêu Hay',
    short: 'Chuông Pha Lê',
    emoji: '🎵',
    desc: 'Hợp âm chuông pha lê trong trẻo ngân vang siêu đã tai'
  }
];

export const FOCUS_MOTIVATION_QUOTES = [
  { en: 'Small daily focus creates cosmic mastery.', zh: '积少成多，终成大器。', vi: 'Mỗi phút tập trung hôm nay kiến tạo đỉnh cao ngày mai.' },
  { en: 'Stay curious, stay unstoppable!', zh: '保持专注，越学越强！', vi: 'Giữ vững nhịp học — càng tập trung càng bứt phá!' },
  { en: 'Deep work turns minutes into superpowers.', zh: '专注每一分钟，收获超能力。', vi: 'Tập trung sâu biến từng phút học thành siêu năng lực.' },
  { en: 'One step at a time toward 300 stages!', zh: '一步一个脚印，冲向三百关！', vi: 'Từng bước vững chắc chinh phục trọn bộ 300 ải song ngữ!' }
];

export function getStudyDateKey(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultStudyTimerState() {
  return {
    version: 2,
    active: {
      mode: 'pomodoro', // pomodoro | stopwatch | countdown | deep_focus
      phase: 'focus', // focus | short_break | long_break
      status: 'idle', // idle | running | paused
      subjectId: 'english',
      sessionLabel: '',
      presetId: 'pomo_25',
      targetDurationSec: 25 * 60,
      startedAt: null, // epoch ms when running
      accumulatedMs: 0,
      laps: [], // [{ id, lapNum, splitMs, totalMs, note, at }]
      distractions: 0,
      pomodoroCycle: 1, // 1..4
      completedCycles: 0
    },
    settings: {
      dailyGoalMin: 60,
      focusMin: 25,
      shortBreakMin: 5,
      longBreakMin: 15,
      chimeEnabled: true,
      tickSoundEnabled: false,
      autoStartBreak: false,
      clockSkin: 'cosmic_holo',
      alarmVolume: 1.0, // 0.2..1.0 (default 100% Super Loud)
      alarmMelody: 'mega_bell',
      alarmVoiceEnabled: true,
      alarmPhrase: DEFAULT_ALARM_PHRASE,
      alarmRepeatSec: 18
    },
    sessions: [], // latest 200 completed sessions
    dailyTotals: {}, // { 'YYYY-MM-DD': { totalSec, sessionsCount, focusScoreSum, bySubject: { [id]: sec } } }
    updatedAt: 0
  };
}

function normalizeStudyTimerState(raw) {
  const def = createDefaultStudyTimerState();
  if (!raw || typeof raw !== 'object') return def;
  const act = raw.active && typeof raw.active === 'object' ? raw.active : {};
  const set = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};

  const validMode = STUDY_MODES.some((m) => m.id === act.mode) ? act.mode : def.active.mode;
  const validPhase = ['focus', 'short_break', 'long_break'].includes(act.phase) ? act.phase : 'focus';
  const validStatus = ['idle', 'running', 'paused'].includes(act.status) ? act.status : 'idle';
  const validSubject = STUDY_SUBJECTS.some((s) => s.id === act.subjectId) ? act.subjectId : 'english';
  const validSkin = STUDY_CLOCK_SKINS.some((s) => s.id === set.clockSkin) ? set.clockSkin : 'cosmic_holo';
  const validMelody = STUDY_ALARM_MELODIES.some((m) => m.id === set.alarmMelody) ? set.alarmMelody : 'mega_bell';
  const rawPhrase = String(set.alarmPhrase ?? '').trim();

  return {
    version: 2,
    active: {
      ...def.active,
      ...act,
      mode: validMode,
      phase: validPhase,
      status: validStatus,
      subjectId: validSubject,
      sessionLabel: String(act.sessionLabel || '').slice(0, 80),
      targetDurationSec: Math.max(60, Math.min(8 * 3600, Math.round(Number(act.targetDurationSec) || def.active.targetDurationSec))),
      startedAt: validStatus === 'running' && Number.isFinite(Number(act.startedAt)) ? Number(act.startedAt) : null,
      accumulatedMs: Math.max(0, Number(act.accumulatedMs) || 0),
      laps: Array.isArray(act.laps) ? act.laps.slice(0, 50) : [],
      distractions: Math.max(0, Math.min(99, Math.round(Number(act.distractions) || 0))),
      pomodoroCycle: Math.max(1, Math.min(4, Math.round(Number(act.pomodoroCycle) || 1))),
      completedCycles: Math.max(0, Math.round(Number(act.completedCycles) || 0))
    },
    settings: {
      dailyGoalMin: Math.max(10, Math.min(600, Math.round(Number(set.dailyGoalMin) || 60))),
      focusMin: Math.max(1, Math.min(180, Math.round(Number(set.focusMin) || 25))),
      shortBreakMin: Math.max(1, Math.min(60, Math.round(Number(set.shortBreakMin) || 5))),
      longBreakMin: Math.max(5, Math.min(90, Math.round(Number(set.longBreakMin) || 15))),
      chimeEnabled: set.chimeEnabled !== false,
      tickSoundEnabled: Boolean(set.tickSoundEnabled),
      autoStartBreak: Boolean(set.autoStartBreak),
      clockSkin: validSkin,
      alarmVolume: Math.max(0.2, Math.min(1.0, Number.isFinite(Number(set.alarmVolume)) ? Number(set.alarmVolume) : 1.0)),
      alarmMelody: validMelody,
      alarmVoiceEnabled: set.alarmVoiceEnabled !== false,
      alarmPhrase: rawPhrase ? rawPhrase.slice(0, 140) : DEFAULT_ALARM_PHRASE,
      alarmRepeatSec: Math.max(6, Math.min(30, Math.round(Number(set.alarmRepeatSec) || 18)))
    },
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(0, 200) : [],
    dailyTotals: raw.dailyTotals && typeof raw.dailyTotals === 'object' ? raw.dailyTotals : {},
    updatedAt: Number(raw.updatedAt) || 0
  };
}

export function getStudyTimerState() {
  if (typeof window === 'undefined' || !window.localStorage) return createDefaultStudyTimerState();
  try {
    const raw = window.localStorage.getItem(STUDY_TIMER_STORAGE_KEY);
    if (!raw) return createDefaultStudyTimerState();
    return normalizeStudyTimerState(JSON.parse(raw));
  } catch {
    return createDefaultStudyTimerState();
  }
}

export function saveStudyTimerState(nextState) {
  const normalized = normalizeStudyTimerState({
    ...nextState,
    updatedAt: Date.now()
  });
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STUDY_TIMER_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent(STUDY_TIMER_UPDATED_EVENT, { detail: normalized }));
    } catch {}
  }
  return normalized;
}

export function subscribeStudyTimerUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const onEvt = (e) => callback(e?.detail || getStudyTimerState());
  const onStorage = (e) => {
    if (!e || e.key === STUDY_TIMER_STORAGE_KEY || e.key === null) callback(getStudyTimerState());
  };
  window.addEventListener(STUDY_TIMER_UPDATED_EVENT, onEvt);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(STUDY_TIMER_UPDATED_EVENT, onEvt);
    window.removeEventListener('storage', onStorage);
  };
}

export function openStudyClockStudio(options = {}) {
  if (typeof window === 'undefined') return;
  const payload = options && typeof options === 'object' ? { ...options, ts: Date.now() } : { ts: Date.now() };
  try {
    window.sessionStorage?.setItem(PENDING_STUDY_CLOCK_CMD_KEY, JSON.stringify(payload));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(OPEN_STUDY_CLOCK_EVENT, { detail: payload }));
  } catch {}
}

export function consumePendingStudyClockCommand() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage?.getItem(PENDING_STUDY_CLOCK_CMD_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_STUDY_CLOCK_CMD_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - (Number(parsed.ts) || 0) > 12000) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Pure drift-free wall-clock elapsed calculation.
 */
export function computeLiveElapsedMs(active, nowMs = Date.now()) {
  if (!active) return 0;
  const base = Math.max(0, Number(active.accumulatedMs) || 0);
  if (active.status === 'running' && Number.isFinite(Number(active.startedAt))) {
    return base + Math.max(0, nowMs - Number(active.startedAt));
  }
  return base;
}

export function formatClockParts(ms = 0) {
  const safeMs = Math.max(0, Math.floor(Number(ms) || 0));
  const totalSec = Math.floor(safeMs / 1000);
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  const tenths = Math.floor((safeMs % 1000) / 100);
  return {
    hh: String(hh).padStart(2, '0'),
    mm: String(mm).padStart(2, '0'),
    ss: String(ss).padStart(2, '0'),
    tenths: String(tenths),
    totalSec,
    compact: hh > 0
      ? `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
      : `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
  };
}

export function computeDisplayClock(active, nowMs = Date.now()) {
  const elapsedMs = computeLiveElapsedMs(active, nowMs);
  const isStopwatch = active?.mode === 'stopwatch';
  const targetMs = Math.max(60000, (Number(active?.targetDurationSec) || 1500) * 1000);

  if (isStopwatch) {
    // Visual orbital progress loops cleanly every 60 seconds in Stopwatch mode
    const ringPct = ((elapsedMs % 60000) / 60000) * 100;
    return {
      elapsedMs,
      displayMs: elapsedMs,
      remainingMs: 0,
      targetMs,
      progressPct: ringPct,
      isFinished: false,
      parts: formatClockParts(elapsedMs)
    };
  }

  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const progressPct = Math.min(100, (elapsedMs / targetMs) * 100);
  const isFinished = active?.status === 'running' && remainingMs <= 0;
  return {
    elapsedMs,
    displayMs: remainingMs,
    remainingMs,
    targetMs,
    progressPct,
    isFinished,
    parts: formatClockParts(remainingMs)
  };
}

export function computeFocusScore(distractions = 0, durationSec = 0) {
  const d = Math.max(0, Number(distractions) || 0);
  const base = Math.max(55, 100 - d * 7);
  const bonus = durationSec >= 25 * 60 && d === 0 ? 0 : 0;
  return Math.max(50, Math.min(100, base + bonus));
}

/**
 * Completes an active focus session, records detailed analytics, prunes >90-day keys,
 * and awards learning stars cleanly.
 */
export function recordCompletedStudySession(state, { nowMs = Date.now(), elapsedOverrideMs = null } = {}) {
  const cur = normalizeStudyTimerState(state);
  const act = cur.active;
  const elapsedMs = elapsedOverrideMs !== null ? Math.max(0, Number(elapsedOverrideMs) || 0) : computeLiveElapsedMs(act, nowMs);
  const durationSec = Math.floor(elapsedMs / 1000);

  // Only log study focus phases >= 15 seconds (skip accidental 2-second clicks & break phases)
  const isFocusPhase = act.mode === 'stopwatch' || act.mode === 'countdown' || act.phase === 'focus';
  let recordedSession = null;
  let nextSessions = [...cur.sessions];
  const nextDaily = { ...cur.dailyTotals };

  if (isFocusPhase && durationSec >= 15) {
    const dateKey = getStudyDateKey(nowMs);
    const focusScore = computeFocusScore(act.distractions, durationSec);
    const minutes = Math.max(1, Math.round(durationSec / 60));
    const starsEarned = Math.min(60, Math.max(2, Math.round(minutes * 0.8 + (focusScore >= 95 ? 5 : 0))));
    const xpEarned = Math.min(600, Math.max(15, Math.round(minutes * 8 * (focusScore / 100))));

    recordedSession = {
      id: `st_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      dateKey,
      startedAt: nowMs - elapsedMs,
      endedAt: nowMs,
      durationSec,
      mode: act.mode,
      subjectId: act.subjectId,
      label: act.sessionLabel || '',
      focusScore,
      lapsCount: act.laps.length,
      starsEarned,
      xpEarned
    };

    nextSessions = [recordedSession, ...nextSessions].slice(0, 200);
    const dayEntry = nextDaily[dateKey] || { totalSec: 0, sessionsCount: 0, focusScoreSum: 0, bySubject: {} };
    const nextBySub = { ...(dayEntry.bySubject || {}) };
    nextBySub[act.subjectId] = (Number(nextBySub[act.subjectId]) || 0) + durationSec;
    nextDaily[dateKey] = {
      totalSec: (Number(dayEntry.totalSec) || 0) + durationSec,
      sessionsCount: (Number(dayEntry.sessionsCount) || 0) + 1,
      focusScoreSum: (Number(dayEntry.focusScoreSum) || 0) + focusScore,
      bySubject: nextBySub
    };

    // Prune dailyTotals older than 90 days to keep vault payload compact
    const sortedKeys = Object.keys(nextDaily).sort();
    if (sortedKeys.length > 90) {
      for (const oldKey of sortedKeys.slice(0, sortedKeys.length - 90)) {
        delete nextDaily[oldKey];
      }
    }

    try {
      awardLearningStars(starsEarned, 'study_clock_3d', `${act.subjectId} ${minutes}p`);
    } catch {}
  }

  // Advance Pomodoro phase if applicable
  let nextPhase = act.phase;
  let nextCycle = act.pomodoroCycle;
  let nextCompletedCycles = act.completedCycles;
  let nextTargetSec = act.targetDurationSec;

  if (act.mode === 'pomodoro' || act.mode === 'deep_focus') {
    if (act.phase === 'focus') {
      nextCompletedCycles += 1;
      if (act.pomodoroCycle >= 4) {
        nextPhase = 'long_break';
        nextTargetSec = cur.settings.longBreakMin * 60;
      } else {
        nextPhase = 'short_break';
        nextTargetSec = cur.settings.shortBreakMin * 60;
      }
    } else {
      nextPhase = 'focus';
      nextCycle = act.phase === 'long_break' ? 1 : Math.min(4, act.pomodoroCycle + 1);
      nextTargetSec = cur.settings.focusMin * 60;
    }
  }

  const nextState = saveStudyTimerState({
    ...cur,
    active: {
      ...act,
      phase: nextPhase,
      status: 'idle',
      targetDurationSec: nextTargetSec,
      startedAt: null,
      accumulatedMs: 0,
      laps: [],
      distractions: 0,
      pomodoroCycle: nextCycle,
      completedCycles: nextCompletedCycles
    },
    sessions: nextSessions,
    dailyTotals: nextDaily
  });

  return { state: nextState, session: recordedSession };
}

export function computeTodayStudyStats(state, now = new Date()) {
  const dateKey = getStudyDateKey(now);
  const day = state?.dailyTotals?.[dateKey] || { totalSec: 0, sessionsCount: 0, focusScoreSum: 0, bySubject: {} };
  const goalMin = Math.max(10, Number(state?.settings?.dailyGoalMin) || 60);
  const totalSec = Number(day.totalSec) || 0;
  const totalMin = Math.round(totalSec / 60);
  const sessionsCount = Number(day.sessionsCount) || 0;
  const avgFocusScore = sessionsCount > 0 ? Math.round((Number(day.focusScoreSum) || 0) / sessionsCount) : 100;
  const goalPct = Math.min(100, Math.round((totalSec / (goalMin * 60)) * 100));

  let lifetimeSec = 0;
  for (const d of Object.values(state?.dailyTotals || {})) {
    lifetimeSec += Number(d?.totalSec) || 0;
  }

  return {
    dateKey,
    totalSec,
    totalMin,
    goalMin,
    goalPct,
    sessionsCount,
    avgFocusScore,
    lifetimeHours: Number((lifetimeSec / 3600).toFixed(1)),
    lifetimeSessions: (state?.sessions || []).length
  };
}

export function compute7DayStudySeries(state, now = new Date()) {
  const base = now instanceof Date ? new Date(now.getTime()) : new Date(now);
  const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const out = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(base.getTime());
    d.setDate(d.getDate() - offset);
    const key = getStudyDateKey(d);
    const rec = state?.dailyTotals?.[key];
    const sec = Number(rec?.totalSec) || 0;
    out.push({
      dateKey: key,
      label: offset === 0 ? 'Hôm nay' : dayLabels[d.getDay()],
      minutes: Math.round(sec / 60),
      seconds: sec,
      sessions: Number(rec?.sessionsCount) || 0,
      isToday: offset === 0
    });
  }
  return out;
}

export function computeSubjectBreakdown(state) {
  const totals = {};
  let grandTotal = 0;
  for (const d of Object.values(state?.dailyTotals || {})) {
    const bySub = d?.bySubject || {};
    for (const [subId, sec] of Object.entries(bySub)) {
      const n = Number(sec) || 0;
      totals[subId] = (totals[subId] || 0) + n;
      grandTotal += n;
    }
  }
  return STUDY_SUBJECTS.map((s) => {
    const sec = totals[s.id] || 0;
    return {
      ...s,
      seconds: sec,
      minutes: Math.round(sec / 60),
      pct: grandTotal > 0 ? Math.round((sec / grandTotal) * 100) : 0
    };
  }).sort((a, b) => b.seconds - a.seconds);
}

export function computeStudyStreak(state, now = new Date()) {
  const base = now instanceof Date ? new Date(now.getTime()) : new Date(now);
  let streak = 0;
  for (let offset = 0; offset < 90; offset += 1) {
    const d = new Date(base.getTime());
    d.setDate(d.getDate() - offset);
    const key = getStudyDateKey(d);
    const sec = Number(state?.dailyTotals?.[key]?.totalSec) || 0;
    if (sec >= 60) {
      streak += 1;
    } else if (offset === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * AI Study Clock Coach Engine — computes deterministic focus quality score,
 * burnout guard, weakest-subject detection, and 4 EVEN 1-tap AI study plans.
 */
export function buildStudyClockAiCoachReport(state, now = new Date()) {
  const cur = normalizeStudyTimerState(state);
  const today = computeTodayStudyStats(cur, now);
  const streak = computeStudyStreak(cur, now);
  const breakdown = computeSubjectBreakdown(cur);
  const act = cur.active;

  const strongestSubject = breakdown[0] || STUDY_SUBJECTS[0];
  const coreSubjects = breakdown.filter((s) => ['english', 'chinese', 'arena300', 'pronunciation', 'writing'].includes(s.id));
  const distinctCore = coreSubjects.filter((s) => s.id !== strongestSubject.id);
  const weakestSubject = [...(distinctCore.length ? distinctCore : coreSubjects)].sort((a, b) => a.seconds - b.seconds)[0] || STUDY_SUBJECTS[1];

  const goalComponent = Math.min(45, Math.round((today.goalPct / 100) * 45));
  const focusComponent = Math.min(35, Math.round((today.avgFocusScore / 100) * 35));
  const streakComponent = Math.min(20, streak * 4 + (today.sessionsCount > 0 ? 4 : 0));
  const aiScore = Math.max(15, Math.min(100, goalComponent + focusComponent + streakComponent));

  const grade =
    aiScore >= 90 ? 'S+ Vũ Trụ' :
    aiScore >= 75 ? 'A+ Xuất Sắc' :
    aiScore >= 55 ? 'B+ Vững Nhịp' :
    'C Khởi Động';

  const remainMin = Math.max(0, today.goalMin - today.totalMin);
  let headline = '';
  if (today.goalPct >= 100) {
    headline = `Xuất sắc! Bạn đã đạt ${today.totalMin}/${today.goalMin} phút (${today.goalPct}%) hôm nay với độ tập trung ${today.avgFocusScore}%.`;
  } else if (today.totalMin > 0) {
    headline = `Bạn đã tích lũy ${today.totalMin}/${today.goalMin} phút. Chỉ còn ${remainMin} phút nữa để chốt 100% mục tiêu ngày!`;
  } else {
    headline = `AI gợi ý khởi động 1 phiên 15–25 phút môn ${weakestSubject.label} để bật chuỗi tập trung ngay hôm nay.`;
  }

  let liveCompanionTip = '';
  if (act.status === 'running' && act.phase !== 'focus') {
    liveCompanionTip = '☕ Giờ nghỉ nạp năng lượng: vươn vai, uống ngụm nước và nhìn xa 20 giây để mắt sáng tinh anh!';
  } else if (act.status === 'running') {
    if (act.distractions >= 2) {
      liveCompanionTip = `🛡️ AI nhắc nhẹ: bạn vừa xao nhãng ${act.distractions} lần — bấm "Toàn Màn Hình 3D" để khóa tập trung tuyệt đối!`;
    } else {
      liveCompanionTip = `🚀 Nhịp não đang ở vùng Tập Trung Sâu (${computeFocusScore(act.distractions, 0)}%) — giữ vững đà cho đến khi chuông siêu to vang lên!`;
    }
  } else if (act.status === 'paused') {
    liveCompanionTip = '⏸️ Phiên đang tạm dừng — bấm "Tiếp Tục" ngay để không đánh mất mạch ghi nhớ vừa nạp!';
  } else {
    liveCompanionTip = `🤖 AI đề xuất: Ưu tiên ${weakestSubject.emoji} ${weakestSubject.label} (${weakestSubject.minutes}p gần đây) để cân bằng Anh – Trung.`;
  }

  const burnoutWarning =
    today.totalMin >= 150
      ? '⚠️ Bạn đã học hơn 150 phút hôm nay — AI khuyến nghị nghỉ dài 15–20 phút để não củng cố trí nhớ dài hạn!'
      : act.distractions >= 3
        ? '💡 Độ xao nhãng đang cao — hãy giảm xuống phiên ngắn 10p/2p hoặc 15p/3p để lấy lại cảm giác chiến thắng!'
        : null;

  // Exact 4 EVEN 1-tap AI study plans -> symmetric 2x2 grid
  const recommendedPlans = [
    {
      id: 'ai_balance_weakest',
      title: `Bù Đắp ${weakestSubject.short}`,
      badge: 'AI Ưu Tiên #1',
      emoji: weakestSubject.emoji,
      mode: 'pomodoro',
      minutes: remainMin > 0 && remainMin <= 15 ? 15 : 25,
      shortBreakMin: remainMin > 0 && remainMin <= 15 ? 3 : 5,
      subjectId: weakestSubject.id,
      sessionLabel: `AI Cân Bằng: ${weakestSubject.label}`,
      reason: `Môn đang ít thời lượng nhất (${weakestSubject.minutes}p) — học 1 phiên giúp cân đối song ngữ.`,
      accent: 'from-cyan-500/20 to-indigo-500/20 border-cyan-400/45'
    },
    {
      id: 'ai_hsk_phonetics',
      title: 'HSK 1–9 & Phiên Âm',
      badge: 'Chuẩn 2025',
      emoji: '🇨🇳',
      mode: 'pomodoro',
      minutes: 25,
      shortBreakMin: 5,
      subjectId: 'chinese',
      sessionLabel: 'Thuộc 20 từ HSK + Luyện đọc Việt–Trung',
      reason: 'Kết hợp 10,896 từ HSK 1–9 không trùng lặp, phiên âm tiếng Việt & giọng đọc chuẩn.',
      accent: 'from-rose-500/20 to-amber-500/20 border-rose-400/45'
    },
    {
      id: 'ai_arena_sprint',
      title: 'Tăng Tốc 300 Ải',
      badge: 'Siêu Phản Xạ',
      emoji: '⚔️',
      mode: 'countdown',
      minutes: 15,
      shortBreakMin: 3,
      subjectId: 'arena300',
      sessionLabel: 'Chinh phục 5 ải Đấu Trường & Sổ lỗi sai',
      reason: 'Phiên ngắn 15 phút tốc độ cao tối ưu dopamine, vượt ải và cày thưởng sao.',
      accent: 'from-violet-500/20 to-pink-500/20 border-violet-400/45'
    },
    {
      id: 'ai_deep_focus_45',
      title: 'Siêu Tập Trung 45p',
      badge: 'Deep Work 3D',
      emoji: '🌌',
      mode: 'deep_focus',
      minutes: 45,
      shortBreakMin: 10,
      subjectId: 'english',
      sessionLabel: 'Deep Work Toàn Màn Hình — Không Xao Nhãng',
      reason: 'Chuẩn 1 tiết học chuyên sâu, cộng tối đa +41⭐ khi giữ 100% tập trung.',
      accent: 'from-emerald-500/20 to-teal-500/20 border-emerald-400/45'
    }
  ];

  return {
    aiScore,
    grade,
    headline,
    liveCompanionTip,
    burnoutWarning,
    strongestSubject,
    weakestSubject,
    today,
    streak,
    recommendedPlans
  };
}

// ============================================================================
// SUPER-LOUD WEBAUDIO SYNTHESIZED ALARM & VOICE ENGINE (0 KB BANDWIDTH!)
// ============================================================================
let studyAudioCtx = null;
let alarmLoopTimer = null;
let alarmVoiceTimer = null;
let alarmAutoStopTimer = null;
let alarmIsRinging = false;
let activeAlarmNodes = [];

function getStudyAudioCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!studyAudioCtx) studyAudioCtx = new AudioCtx();
  if (studyAudioCtx.state === 'suspended') studyAudioCtx.resume().catch(() => {});
  return studyAudioCtx;
}

function createLoudOutputBus(ctx, volume = 1.0) {
  const safeVol = Math.max(0.2, Math.min(1.0, Number(volume) || 1.0));
  const master = ctx.createGain();
  // Drive hard into DynamicsCompressor for maximum clean perceived loudness (zero harsh clipping)
  master.gain.setValueAtTime(safeVol * 1.45, ctx.currentTime);

  if (typeof ctx.createDynamicsCompressor === 'function') {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-12, ctx.currentTime);
    comp.knee.setValueAtTime(10, ctx.currentTime);
    comp.ratio.setValueAtTime(10, ctx.currentTime);
    comp.attack.setValueAtTime(0.002, ctx.currentTime);
    comp.release.setValueAtTime(0.14, ctx.currentTime);
    master.connect(comp);
    comp.connect(ctx.destination);
    return master;
  }
  master.connect(ctx.destination);
  return master;
}

function scheduleTone(ctx, bus, { freq, start, duration, type = 'triangle', peak = 0.65, endFreq = null }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(bus);
  osc.start(start);
  osc.stop(start + duration + 0.03);
  activeAlarmNodes.push(osc);
}

function playSuperLoudAlarmBurst(melody = 'mega_bell', volume = 1.0) {
  try {
    const ctx = getStudyAudioCtx();
    if (!ctx) return;
    const bus = createLoudOutputBus(ctx, volume);
    const t0 = ctx.currentTime + 0.02;

    if (melody === 'cosmic_alarm') {
      // Energetic super-loud dual-layer rising school/cosmic alarm
      const pulses = [0, 0.22, 0.44, 0.72, 0.94, 1.16, 1.44, 1.66];
      pulses.forEach((off, idx) => {
        const f = idx % 2 === 0 ? 987.77 : 1318.51;
        scheduleTone(ctx, bus, { freq: f, start: t0 + off, duration: 0.18, type: 'sawtooth', peak: 0.55 });
        scheduleTone(ctx, bus, { freq: f * 1.5, start: t0 + off, duration: 0.17, type: 'triangle', peak: 0.48 });
      });
      return;
    }

    if (melody === 'victory_fanfare') {
      // Bright triumphant brass + crystal fanfare
      const notes = [
        { f: 523.25, t: 0.0, d: 0.22 },
        { f: 659.25, t: 0.18, d: 0.22 },
        { f: 783.99, t: 0.36, d: 0.24 },
        { f: 1046.5, t: 0.56, d: 0.52 },
        { f: 783.99, t: 1.08, d: 0.2 },
        { f: 1046.5, t: 1.26, d: 0.75 }
      ];
      notes.forEach(({ f, t, d }) => {
        scheduleTone(ctx, bus, { freq: f, start: t0 + t, duration: d, type: 'sawtooth', peak: 0.48 });
        scheduleTone(ctx, bus, { freq: f * 2, start: t0 + t, duration: d, type: 'triangle', peak: 0.42 });
      });
      return;
    }

    if (melody === 'kawaii_chime') {
      // Sparkling crystal glockenspiel cascade (loud & melodic)
      const scale = [783.99, 987.77, 1174.66, 1567.98, 1318.51, 1567.98, 1975.53];
      scale.forEach((f, idx) => {
        const start = t0 + idx * 0.14;
        scheduleTone(ctx, bus, { freq: f, start, duration: 0.52, type: 'triangle', peak: 0.62 });
        scheduleTone(ctx, bus, { freq: f * 2, start, duration: 0.32, type: 'sine', peak: 0.35 });
      });
      return;
    }

    // Default 'mega_bell': Super-Loud Multi-Harmonic Ringing Bell (RENG RENG RENG!)
    const strikes = [0, 0.38, 0.76, 1.18, 1.56];
    strikes.forEach((off, idx) => {
      const base = idx === strikes.length - 1 ? 1046.5 : 880;
      const dur = idx === strikes.length - 1 ? 0.95 : 0.42;
      scheduleTone(ctx, bus, { freq: base, start: t0 + off, duration: dur, type: 'triangle', peak: 0.78 });
      scheduleTone(ctx, bus, { freq: base * 2.0, start: t0 + off, duration: dur * 0.85, type: 'sine', peak: 0.56 });
      scheduleTone(ctx, bus, { freq: base * 2.756, start: t0 + off, duration: dur * 0.55, type: 'sine', peak: 0.42 });
      scheduleTone(ctx, bus, { freq: base * 0.5, start: t0 + off, duration: dur * 0.9, type: 'sawtooth', peak: 0.3 });
    });
  } catch {}
}

export function isStudyAlarmRinging() {
  return alarmIsRinging;
}

export function stopSuperLoudStudyAlarm() {
  alarmIsRinging = false;
  if (alarmLoopTimer) {
    clearInterval(alarmLoopTimer);
    alarmLoopTimer = null;
  }
  if (alarmVoiceTimer) {
    clearInterval(alarmVoiceTimer);
    alarmVoiceTimer = null;
  }
  if (alarmAutoStopTimer) {
    clearTimeout(alarmAutoStopTimer);
    alarmAutoStopTimer = null;
  }
  for (const osc of activeAlarmNodes) {
    try { osc.stop(); } catch {}
  }
  activeAlarmNodes = [];
  try { stopSpeaking(); } catch {}
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {}
}

export function startSuperLoudStudyAlarm({
  melody = 'mega_bell',
  volume = 1.0,
  voiceEnabled = true,
  phrase = DEFAULT_ALARM_PHRASE,
  durationSec = 18,
  onAutoStop = null
} = {}) {
  stopSuperLoudStudyAlarm();
  alarmIsRinging = true;

  const cleanPhrase = String(phrase || DEFAULT_ALARM_PHRASE).trim() || DEFAULT_ALARM_PHRASE;
  const safeDurationMs = Math.max(4000, Math.min(30000, (Number(durationSec) || 18) * 1000));

  // Immediate super-loud bell burst + vibration + optional voice shout
  playSuperLoudAlarmBurst(melody, volume);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([340, 110, 340, 110, 520]);
    }
  } catch {}

  if (voiceEnabled) {
    try {
      speakVietnamese(cleanPhrase, {
        rate: 1.04,
        pitch: 1.1,
        volume: Math.max(0.5, Math.min(1.0, Number(volume) || 1.0))
      });
    } catch {}
  }

  // Repeat loud bell bursts cleanly until stopped
  alarmLoopTimer = setInterval(() => {
    if (!alarmIsRinging) return;
    playSuperLoudAlarmBurst(melody, volume);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([260, 100, 260]);
      }
    } catch {}
  }, 2350);

  // Repeat Vietnamese shout cleanly without cutting off mid-sentence
  if (voiceEnabled) {
    alarmVoiceTimer = setInterval(() => {
      if (!alarmIsRinging) return;
      try {
        speakVietnamese(cleanPhrase, {
          rate: 1.04,
          pitch: 1.1,
          volume: Math.max(0.5, Math.min(1.0, Number(volume) || 1.0))
        });
      } catch {}
    }, 5200);
  }

  // Browser notification fallback if permission granted
  try {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
      new window.Notification('🔔 Đồng Hồ Học Tập 3D — Hết Giờ Rồi!', {
        body: cleanPhrase,
        silent: false
      });
    }
  } catch {}

  alarmAutoStopTimer = setTimeout(() => {
    stopSuperLoudStudyAlarm();
    if (typeof onAutoStop === 'function') {
      try { onAutoStop(); } catch {}
    }
  }, safeDurationMs);
}

export function playStudyClockChime(kind = 'complete', options = {}) {
  try {
    const ctx = getStudyAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'tick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.025);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
      return;
    }

    if (kind === 'complete') {
      playSuperLoudAlarmBurst(options.melody || 'mega_bell', options.volume ?? 1.0);
      return;
    }

    const notes =
      kind === 'start'
        ? [523.25, 659.25, 783.99]
        : [659.25, 987.77];

    const bus = createLoudOutputBus(ctx, 0.72);
    notes.forEach((freq, i) => {
      scheduleTone(ctx, bus, {
        freq,
        start: now + i * 0.065,
        duration: 0.36,
        type: 'triangle',
        peak: 0.45
      });
    });
  } catch {}
}
