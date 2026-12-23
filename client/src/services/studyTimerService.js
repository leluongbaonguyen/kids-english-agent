/**
 * studyTimerService.js — Per-Account Super 3D Study Timer & Detailed Focus Analytics Engine
 *
 * Uses wall-clock timestamps (startedAt + accumulatedMs) so timing stays 100% drift-free
 * across background tabs, mobile sleep, and page reloads without writing to storage on every tick.
 * Syncs automatically across devices via userStateVault (debounced, zero bandwidth spam).
 */

import { awardLearningStars } from './learningProgressHub.js';

export const STUDY_TIMER_STORAGE_KEY = 'kids_study_timer_v1';
export const STUDY_TIMER_UPDATED_EVENT = 'kids-study-timer-updated';
export const OPEN_STUDY_CLOCK_EVENT = 'kids-open-study-clock';

export const STUDY_SUBJECTS = [
  { id: 'english', label: 'Tiếng Anh 3D', short: 'Anh 3D', emoji: '🇬🇧', color: '#22d3ee', badgeCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' },
  { id: 'chinese', label: 'Tiếng Trung HSK', short: 'Trung HSK', emoji: '🇨🇳', color: '#fb7185', badgeCls: 'bg-rose-500/20 border-rose-400/45 text-rose-200' },
  { id: 'arena300', label: 'Đấu Trường 300 Ải', short: '300 Ải', emoji: '⚔️', color: '#a78bfa', badgeCls: 'bg-violet-500/20 border-violet-400/45 text-violet-200' },
  { id: 'writing', label: 'Tập Viết Hán Tự', short: 'Viết Hán', emoji: '✍️', color: '#f59e0b', badgeCls: 'bg-amber-500/20 border-amber-400/45 text-amber-200' },
  { id: 'video', label: 'Video & Nghe Nói', short: 'Video HD', emoji: '🎬', color: '#34d399', badgeCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' },
  { id: 'exam', label: 'Ôn Thi IELTS / HSK', short: 'Ôn Thi', emoji: '🎓', color: '#f472b6', badgeCls: 'bg-pink-500/20 border-pink-400/45 text-pink-200' },
  { id: 'self_study', label: 'Tự Học Tập Trung', short: 'Tự Học', emoji: '📚', color: '#38bdf8', badgeCls: 'bg-sky-500/20 border-sky-400/45 text-sky-200' }
];

export const STUDY_MODES = [
  { id: 'pomodoro', label: 'Pomodoro', emoji: '🍅', desc: 'Chu kỳ học sâu & nghỉ ngắn chuẩn khoa học (4 vòng)' },
  { id: 'stopwatch', label: 'Bấm Giờ', emoji: '⏱️', desc: 'Đếm tiến tự do & bấm ghi chặng (Lap) siêu chi tiết' },
  { id: 'countdown', label: 'Đếm Ngược', emoji: '⏳', desc: 'Đặt mục tiêu thời gian cụ thể có chuông báo hoàn thành' },
  { id: 'deep_focus', label: 'Siêu Tập Trung', emoji: '🌌', desc: 'Phòng tập trung 3D toàn màn hình chống xao nhãng' }
];

export const STUDY_PRESETS = [
  { id: 'sprint_15', label: '15p / 3p', focusMin: 15, shortBreakMin: 3, longBreakMin: 10, desc: 'Khởi động nhanh' },
  { id: 'pomo_25', label: '25p / 5p', focusMin: 25, shortBreakMin: 5, longBreakMin: 15, desc: 'Pomodoro Chuẩn' },
  { id: 'deep_45', label: '45p / 10p', focusMin: 45, shortBreakMin: 10, longBreakMin: 20, desc: 'Tiết học chuẩn' },
  { id: 'pro_50', label: '50p / 10p', focusMin: 50, shortBreakMin: 10, longBreakMin: 25, desc: 'Học sâu nâng cao' },
  { id: 'ultra_90', label: '90p / 20p', focusMin: 90, shortBreakMin: 20, longBreakMin: 30, desc: 'Ultradian Siêu Đỉnh' }
];

export const STUDY_CLOCK_SKINS = [
  { id: 'cosmic_holo', label: 'Ngân Hà Holo', emoji: '🌌', accent: '#22d3ee', accent2: '#f472b6', ringGradient: ['#22d3ee', '#a78bfa', '#f472b6'] },
  { id: 'cyber_neon', label: 'Cyber Neon', emoji: '⚡', accent: '#34d399', accent2: '#06b6d4', ringGradient: ['#34d399', '#22d3ee', '#3b82f6'] },
  { id: 'aurora_prism', label: 'Cực Quang 3D', emoji: '🌈', accent: '#818cf8', accent2: '#38bdf8', ringGradient: ['#38bdf8', '#818cf8', '#e879f9'] },
  { id: 'royal_gold', label: 'Hoàng Kim', emoji: '👑', accent: '#fbbf24', accent2: '#fb7185', ringGradient: ['#fde047', '#f59e0b', '#fb7185'] }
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
    version: 1,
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
      clockSkin: 'cosmic_holo'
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

  return {
    version: 1,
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
      clockSkin: validSkin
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
  try {
    window.dispatchEvent(new CustomEvent(OPEN_STUDY_CLOCK_EVENT, { detail: options }));
  } catch {}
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
      // Today hasn't finished yet — allow checking yesterday before breaking streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

// Pure WebAudio Synthesized Chime & Soft Quartz Tick (0 KB external audio, 0 bandwidth!)
let studyAudioCtx = null;

function getStudyAudioCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!studyAudioCtx) studyAudioCtx = new AudioCtx();
  if (studyAudioCtx.state === 'suspended') studyAudioCtx.resume().catch(() => {});
  return studyAudioCtx;
}

export function playStudyClockChime(kind = 'complete') {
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
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
      return;
    }

    const notes =
      kind === 'start'
        ? [523.25, 659.25, 783.99]
        : kind === 'lap'
          ? [659.25, 987.77]
          : [523.25, 659.25, 783.99, 1046.5, 1318.5];

    notes.forEach((freq, i) => {
      const t = now + i * (kind === 'complete' ? 0.11 : 0.065);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {}
}
