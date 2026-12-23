import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Flag,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  BarChart3,
  Clock,
  Sliders,
  Sparkles,
  Flame,
  Trophy,
  AlertTriangle,
  Plus,
  Trash2,
  Bell,
  BellRing,
  Bot,
  MessageSquare,
  Zap,
  ShieldCheck,
  GripVertical
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { useFreeFloatingPosition } from '../hooks/useFreeFloatingPosition.js';
import {
  STUDY_SUBJECTS,
  STUDY_MODES,
  STUDY_PRESETS,
  STUDY_CLOCK_SKINS,
  STUDY_ALARM_MELODIES,
  DEFAULT_ALARM_TITLE,
  FOCUS_MOTIVATION_QUOTES,
  OPEN_STUDY_CLOCK_EVENT,
  getStudyTimerState,
  saveStudyTimerState,
  subscribeStudyTimerUpdates,
  consumePendingStudyClockCommand,
  computeDisplayClock,
  computeFocusScore,
  recordCompletedStudySession,
  computeTodayStudyStats,
  compute7DayStudySeries,
  computeSubjectBreakdown,
  computeStudyStreak,
  buildStudyClockAiCoachReport,
  playStudyClockChime,
  startSuperLoudStudyAlarm,
  stopSuperLoudStudyAlarm,
  formatClockParts
} from '../services/studyTimerService.js';
import { openAiCopilot } from '../services/aiCoachHub.js';
import '../styles/studyClock3d.css';

// Exact 4 EVEN tabs -> symmetric 2x2 (mobile) / 4x1 (desktop)
const STUDIO_TABS = [
  { id: 'clock', label: 'Đồng Hồ 3D', icon: Clock },
  { id: 'analytics', label: 'Phân Tích', icon: BarChart3 },
  { id: 'ai_coach', label: 'Gia Sư AI', icon: Bot },
  { id: 'settings', label: 'Nhật Ký & Chuông', icon: Sliders }
];

const TICK_MARKS = Array.from({ length: 60 }, (_, i) => i);

function FlipDigit({ char, zen = false }) {
  return (
    <span
      key={char}
      className={`study-flip-digit study-flip-pop font-mono-code font-black text-white select-none ${
        zen ? 'is-zen text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'
      }`}
    >
      {char}
    </span>
  );
}

function formatDurationHuman(sec = 0) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}g ${m}p`;
  if (m > 0) return r > 0 ? `${m}p ${r}s` : `${m} phút`;
  return `${r} giây`;
}

function formatTimeShort(ts) {
  try {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '--:--';
  }
}

export default function StudyClock3DStudio({ isOpen, onOpen, onClose, addToast }) {
  const [timerState, setTimerState] = useState(() => getStudyTimerState());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [studioTab, setStudioTab] = useState('clock');
  const [zenMode, setZenMode] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(() => String(Math.round((getStudyTimerState().active.targetDurationSec || 1500) / 60)));
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * FOCUS_MOTIVATION_QUOTES.length));
  const [alarmBanner, setAlarmBanner] = useState(null); // { phrase, summary, starsEarned, isTest, nextPhase }

  const lastTickSecRef = useRef(-1);
  const finishingLockRef = useRef(false);
  const bodyScrollRef = useRef(null);

  const pillFloat = useFreeFloatingPosition({
    storageKey: 'kids_float_pos_clock_v1',
    margins: { left: 8, right: 8, top: 8, bottom: 8 }
  });

  // Sync external updates across tabs or account switch
  useEffect(() => {
    return subscribeStudyTimerUpdates((next) => {
      setTimerState(next);
    });
  }, []);

  // Stop alarm cleanly on unmount
  useEffect(() => () => stopSuperLoudStudyAlarm(), []);

  // Auto-scroll modal body cleanly to top whenever opened or switching tabs (prevents top clipping!)
  useEffect(() => {
    if (!isOpen) return;
    const el = bodyScrollRef.current;
    if (el) el.scrollTop = 0;
  }, [isOpen, studioTab]);

  // Apply external command (from Gia Sư AI, Chinese Dictionary, Home Hub, etc.)
  const applyExternalClockCommand = useCallback(
    (cmd) => {
      if (!cmd || typeof cmd !== 'object') return;
      if (cmd.tab && STUDIO_TABS.some((t) => t.id === cmd.tab)) {
        setStudioTab(cmd.tab);
      }
      const hasConfig = cmd.mode || cmd.minutes || cmd.subjectId || cmd.sessionLabel || cmd.autoStart;
      if (!hasConfig) return;

      const cur = getStudyTimerState();
      const validMode = STUDY_MODES.some((m) => m.id === cmd.mode) ? cmd.mode : cur.active.mode;
      const validSubject = STUDY_SUBJECTS.some((s) => s.id === cmd.subjectId) ? cmd.subjectId : cur.active.subjectId;
      const clampedMin = cmd.minutes ? Math.max(1, Math.min(240, Math.round(Number(cmd.minutes) || 25))) : null;
      const nextTargetSec = clampedMin ? clampedMin * 60 : cur.active.targetDurationSec;
      const shouldStart = Boolean(cmd.autoStart);
      if (clampedMin) setCustomMinutes(String(clampedMin));
      if (validMode === 'deep_focus' && shouldStart) setZenMode(true);

      const saved = saveStudyTimerState({
        ...cur,
        active: {
          ...cur.active,
          mode: validMode,
          phase: 'focus',
          subjectId: validSubject,
          sessionLabel: cmd.sessionLabel ? String(cmd.sessionLabel).slice(0, 80) : cur.active.sessionLabel,
          targetDurationSec: nextTargetSec,
          status: shouldStart ? 'running' : cur.active.status,
          startedAt: shouldStart ? Date.now() : cur.active.startedAt,
          accumulatedMs: shouldStart ? 0 : cur.active.accumulatedMs,
          laps: shouldStart ? [] : cur.active.laps,
          distractions: shouldStart ? 0 : cur.active.distractions
        }
      });
      setTimerState(saved);
      setNowMs(Date.now());
      if (shouldStart && saved.settings.chimeEnabled) {
        playStudyClockChime('start');
      }
      if (cmd.toastMessage) {
        addToast?.(cmd.toastMessage, 'success');
      }
    },
    [addToast]
  );

  // Consume any pending command on cold mount + subscribe to live open events
  useEffect(() => {
    const pending = consumePendingStudyClockCommand();
    if (pending) applyExternalClockCommand(pending);

    const onOpenCmd = (ev) => {
      const detail = ev?.detail;
      if (detail) {
        consumePendingStudyClockCommand();
        applyExternalClockCommand(detail);
      }
    };
    window.addEventListener(OPEN_STUDY_CLOCK_EVENT, onOpenCmd);
    return () => window.removeEventListener(OPEN_STUDY_CLOCK_EVENT, onOpenCmd);
  }, [applyExternalClockCommand]);

  const active = timerState.active;
  const settings = timerState.settings;
  const isRunning = active.status === 'running';

  // ZERO-IDLE-OVERHEAD LOOP: only ticks at 100ms while actively running
  useEffect(() => {
    if (!isRunning) {
      lastTickSecRef.current = -1;
      return undefined;
    }
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const clock = useMemo(() => computeDisplayClock(active, nowMs), [active, nowMs]);
  const skin = useMemo(
    () => STUDY_CLOCK_SKINS.find((s) => s.id === settings.clockSkin) || STUDY_CLOCK_SKINS[0],
    [settings.clockSkin]
  );
  const subject = useMemo(
    () => STUDY_SUBJECTS.find((s) => s.id === active.subjectId) || STUDY_SUBJECTS[0],
    [active.subjectId]
  );
  const activeMelody = useMemo(
    () => STUDY_ALARM_MELODIES.find((m) => m.id === settings.alarmMelody) || STUDY_ALARM_MELODIES[0],
    [settings.alarmMelody]
  );

  // Optional soft quartz tick sound once per second while running
  useEffect(() => {
    if (!isRunning || !settings.tickSoundEnabled) return;
    const sec = clock.parts.totalSec;
    if (lastTickSecRef.current !== -1 && lastTickSecRef.current !== sec) {
      playStudyClockChime('tick');
    }
    lastTickSecRef.current = sec;
  }, [isRunning, settings.tickSoundEnabled, clock.parts.totalSec]);

  // Trigger super-loud bell alarm + overlay cleanly (pure bell, no voice)
  const triggerAlarmExperience = useCallback(
    ({ summary = '', starsEarned = 0, isTest = false, nextPhase = 'focus', forceSound = false } = {}) => {
      setAlarmBanner({
        title: DEFAULT_ALARM_TITLE,
        summary,
        starsEarned,
        isTest,
        nextPhase,
        melodyLabel: `${activeMelody.emoji} ${activeMelody.label}`,
        at: Date.now()
      });

      if (forceSound || settings.chimeEnabled) {
        startSuperLoudStudyAlarm({
          melody: settings.alarmMelody,
          volume: settings.alarmVolume,
          durationSec: isTest ? 8 : settings.alarmRepeatSec
        });
      }
    },
    [settings, activeMelody]
  );

  const handleDismissAlarm = useCallback((startNextPhase = false) => {
    stopSuperLoudStudyAlarm();
    setAlarmBanner(null);
    if (startNextPhase) {
      const cur = getStudyTimerState();
      const next = saveStudyTimerState({
        ...cur,
        active: {
          ...cur.active,
          status: 'running',
          startedAt: Date.now(),
          accumulatedMs: 0
        }
      });
      setTimerState(next);
      setNowMs(Date.now());
      if (next.settings.chimeEnabled) playStudyClockChime('start');
    }
  }, []);

  // Auto-complete when Countdown / Pomodoro / Deep Focus hits 00:00
  useEffect(() => {
    if (!clock.isFinished || finishingLockRef.current) return;
    finishingLockRef.current = true;
    const wasFocus = active.mode === 'countdown' || active.phase === 'focus';
    const res = recordCompletedStudySession(timerState, {
      nowMs: Date.now(),
      elapsedOverrideMs: clock.targetMs
    });
    setTimerState(res.state);

    // Pop open the 3D Clock Studio so the user immediately sees & hears the Super-Loud Alarm!
    if (!isOpen && typeof onOpen === 'function') {
      onOpen();
    }
    setStudioTab('clock');

    const summaryText = wasFocus && res.session
      ? `Hoàn thành ${formatDurationHuman(res.session.durationSec)} môn ${subject.label} • Điểm tập trung ${res.session.focusScore}%`
      : 'Hết giờ nghỉ ngắn — sẵn sàng quay lại chinh phục mục tiêu kế tiếp!';

    triggerAlarmExperience({
      summary: summaryText,
      starsEarned: res.session?.starsEarned || 0,
      isTest: false,
      nextPhase: res.state.active.phase
    });

    if (wasFocus && res.session) {
      addToast?.(
        `🔔 Hết giờ rồi! +${res.session.starsEarned}⭐ (${formatDurationHuman(res.session.durationSec)})`,
        'success'
      );
    } else {
      addToast?.('☕ Hết giờ nghỉ! Sẵn sàng bắt đầu chu kỳ học kế tiếp!', 'info');
    }

    if (res.state.settings.autoStartBreak && res.state.active.phase !== 'focus') {
      const started = saveStudyTimerState({
        ...res.state,
        active: {
          ...res.state.active,
          status: 'running',
          startedAt: Date.now(),
          accumulatedMs: 0
        }
      });
      setTimerState(started);
    }

    window.setTimeout(() => {
      finishingLockRef.current = false;
    }, 600);
  }, [clock.isFinished, clock.targetMs, timerState, active.mode, active.phase, subject.label, isOpen, onOpen, triggerAlarmExperience, addToast]);

  // Tab-switch distraction telemetry when running a focus session
  useEffect(() => {
    if (!isRunning || active.phase !== 'focus') return undefined;
    const onVis = () => {
      if (document.hidden) {
        const cur = getStudyTimerState();
        if (cur.active.status === 'running' && cur.active.phase === 'focus') {
          const updated = saveStudyTimerState({
            ...cur,
            active: {
              ...cur.active,
              distractions: Math.min(99, (cur.active.distractions || 0) + 1)
            }
          });
          setTimerState(updated);
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [isRunning, active.phase]);

  // Analytics & AI Coach memos (only compute when open!)
  const todayStats = useMemo(() => (isOpen ? computeTodayStudyStats(timerState) : null), [isOpen, timerState]);
  const weekSeries = useMemo(() => (isOpen ? compute7DayStudySeries(timerState) : []), [isOpen, timerState]);
  const subjectBreakdown = useMemo(() => (isOpen ? computeSubjectBreakdown(timerState) : []), [isOpen, timerState]);
  const studyStreak = useMemo(() => (isOpen ? computeStudyStreak(timerState) : 0), [isOpen, timerState]);
  const aiReport = useMemo(() => (isOpen ? buildStudyClockAiCoachReport(timerState) : null), [isOpen, timerState]);

  const mutateState = useCallback((updater) => {
    setTimerState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return saveStudyTimerState(next);
    });
  }, []);

  const handleStartOrPause = useCallback(() => {
    stopSuperLoudStudyAlarm();
    setAlarmBanner(null);
    const now = Date.now();
    if (active.status === 'running') {
      const elapsed = computeDisplayClock(active, now).elapsedMs;
      mutateState((prev) => ({
        ...prev,
        active: {
          ...prev.active,
          status: 'paused',
          startedAt: null,
          accumulatedMs: elapsed
        }
      }));
    } else {
      if (settings.chimeEnabled) playStudyClockChime('start');
      mutateState((prev) => ({
        ...prev,
        active: {
          ...prev.active,
          status: 'running',
          startedAt: now
        }
      }));
    }
  }, [active, settings.chimeEnabled, mutateState]);

  const handleReset = useCallback(() => {
    stopSuperLoudStudyAlarm();
    setAlarmBanner(null);
    mutateState((prev) => ({
      ...prev,
      active: {
        ...prev.active,
        status: 'idle',
        startedAt: null,
        accumulatedMs: 0,
        laps: [],
        distractions: 0
      }
    }));
  }, [mutateState]);

  const handleAddLap = useCallback(() => {
    const now = Date.now();
    const elapsedMs = computeDisplayClock(active, now).elapsedMs;
    if (elapsedMs < 1000) return;
    if (settings.chimeEnabled) playStudyClockChime('lap');
    mutateState((prev) => {
      const laps = prev.active.laps || [];
      const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
      const newLap = {
        id: `lap_${now}`,
        lapNum: laps.length + 1,
        splitMs: Math.max(0, elapsedMs - prevTotal),
        totalMs: elapsedMs,
        note: prev.active.sessionLabel || subject.short,
        at: now
      };
      return {
        ...prev,
        active: {
          ...prev.active,
          laps: [newLap, ...laps].slice(0, 50)
        }
      };
    });
  }, [active, settings.chimeEnabled, subject.short, mutateState]);

  const handleFinishAndSave = useCallback(() => {
    const now = Date.now();
    const elapsedMs = computeDisplayClock(active, now).elapsedMs;
    if (elapsedMs < 15000) {
      addToast?.('⏱️ Hãy tập trung ít nhất 15 giây trước khi lưu phiên học nhé!', 'info');
      return;
    }
    const res = recordCompletedStudySession(timerState, { nowMs: now, elapsedOverrideMs: elapsedMs });
    setTimerState(res.state);
    if (res.session) {
      if (settings.chimeEnabled) {
        playStudyClockChime('complete', { melody: settings.alarmMelody, volume: settings.alarmVolume });
      }
      addToast?.(
        `✅ Đã lưu phiên ${formatDurationHuman(res.session.durationSec)} (${subject.short}) • +${res.session.starsEarned}⭐!`,
        'success'
      );
    }
  }, [active, timerState, settings.chimeEnabled, settings.alarmMelody, settings.alarmVolume, subject.short, addToast]);

  const handleSelectMode = useCallback(
    (modeId) => {
      const targetSec =
        modeId === 'pomodoro' || modeId === 'deep_focus'
          ? settings.focusMin * 60
          : modeId === 'countdown'
            ? Math.max(60, (Number(customMinutes) || 25) * 60)
            : 60 * 60;
      if (modeId === 'deep_focus') setZenMode(true);
      mutateState((prev) => ({
        ...prev,
        active: {
          ...prev.active,
          mode: modeId,
          phase: 'focus',
          status: 'idle',
          startedAt: null,
          accumulatedMs: 0,
          targetDurationSec: targetSec,
          laps: [],
          distractions: 0
        }
      }));
    },
    [settings.focusMin, customMinutes, mutateState]
  );

  const handleSelectPreset = useCallback(
    (preset) => {
      setCustomMinutes(String(preset.focusMin));
      mutateState((prev) => ({
        ...prev,
        active: {
          ...prev.active,
          presetId: preset.id,
          phase: 'focus',
          status: 'idle',
          startedAt: null,
          accumulatedMs: 0,
          targetDurationSec: preset.focusMin * 60,
          laps: [],
          distractions: 0
        },
        settings: {
          ...prev.settings,
          focusMin: preset.focusMin,
          shortBreakMin: preset.shortBreakMin,
          longBreakMin: preset.longBreakMin
        }
      }));
    },
    [mutateState]
  );

  const handleApplyCustomMinutes = useCallback(() => {
    const mins = Math.max(1, Math.min(240, Math.round(Number(customMinutes) || 25)));
    setCustomMinutes(String(mins));
    mutateState((prev) => ({
      ...prev,
      active: {
        ...prev.active,
        mode: prev.active.mode === 'stopwatch' ? 'countdown' : prev.active.mode,
        phase: 'focus',
        status: 'idle',
        startedAt: null,
        accumulatedMs: 0,
        targetDurationSec: mins * 60,
        laps: []
      },
      settings: {
        ...prev.settings,
        focusMin: mins
      }
    }));
  }, [customMinutes, mutateState]);

  const handleLaunchAiPlan = useCallback(
    (plan) => {
      if (!plan) return;
      stopSuperLoudStudyAlarm();
      setAlarmBanner(null);
      setCustomMinutes(String(plan.minutes));
      setStudioTab('clock');
      if (plan.mode === 'deep_focus') setZenMode(true);
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        active: {
          ...prev.active,
          mode: plan.mode,
          phase: 'focus',
          status: 'running',
          subjectId: plan.subjectId,
          sessionLabel: plan.sessionLabel,
          targetDurationSec: plan.minutes * 60,
          startedAt: now,
          accumulatedMs: 0,
          laps: [],
          distractions: 0
        },
        settings: {
          ...prev.settings,
          focusMin: plan.minutes,
          shortBreakMin: plan.shortBreakMin || prev.settings.shortBreakMin
        }
      }));
      setNowMs(now);
      if (settings.chimeEnabled) playStudyClockChime('start');
      addToast?.(`🤖 AI đã kích hoạt phiên "${plan.title}" (${plan.minutes} phút)!`, 'success');
    },
    [mutateState, settings.chimeEnabled, addToast]
  );

  const handleClearHistory = useCallback(() => {
    mutateState((prev) => ({
      ...prev,
      sessions: [],
      dailyTotals: {}
    }));
    addToast?.('🧹 Đã xóa nhật ký phiên học cũ.', 'info');
  }, [mutateState, addToast]);

  const handleTestSuperLoudAlarm = useCallback(() => {
    triggerAlarmExperience({
      summary: 'Chế độ nghe thử Chuông Siêu To 3D — âm thanh reng chuông vang rền, rõ nét!',
      starsEarned: 0,
      isTest: true,
      nextPhase: active.phase,
      forceSound: true
    });
  }, [triggerAlarmExperience, active.phase]);

  // Subtle interactive 3D gyroscope tilt on mouse move (desktop only, GPU transform)
  const handleOrbPointerMove = useCallback((e) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ rx: Math.round(-ny * 10), ry: Math.round(nx * 10) });
  }, []);

  const handleOrbPointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  // SVG Ring progress math
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(100, Math.max(0, clock.progressPct)) / 100);
  const liveFocusScore = computeFocusScore(active.distractions, Math.floor(clock.elapsedMs / 1000));
  const phaseLabel =
    active.mode === 'stopwatch'
      ? 'BẤM GIỜ TỰ DO'
      : active.mode === 'countdown'
        ? 'ĐẾM NGƯỢC MỤC TIÊU'
        : active.phase === 'short_break'
          ? 'NGHỈ NGẮN NẠP NĂNG LƯỢNG'
          : active.phase === 'long_break'
            ? 'NGHỈ DÀI PHỤC HỒI'
            : `TẬP TRUNG • VÒNG ${active.pomodoroCycle}/4`;

  const quote = FOCUS_MOTIVATION_QUOTES[quoteIdx % FOCUS_MOTIVATION_QUOTES.length];
  const digitsList = clock.parts.hh !== '00'
    ? [clock.parts.hh[0], clock.parts.hh[1], ':', clock.parts.mm[0], clock.parts.mm[1], ':', clock.parts.ss[0], clock.parts.ss[1]]
    : [clock.parts.mm[0], clock.parts.mm[1], ':', clock.parts.ss[0], clock.parts.ss[1]];

  const showFloatingMiniPill = !isOpen && (active.status === 'running' || active.status === 'paused');

  return (
    <>
      {/* FREE-FLOATING DRAGGABLE 3D MINI-CHRONOMETER PILL (Move freely anywhere, never blocks layout!) */}
      {showFloatingMiniPill && (
        <div
          ref={pillFloat.containerRef}
          data-free-pos={pillFloat.hasCustomPos ? 'true' : 'false'}
          style={pillFloat.floatingStyle}
          {...pillFloat.dragHandlers}
          onClick={() => {
            if (pillFloat.consumeWasDragged()) return;
            onOpen?.();
          }}
          onDoubleClick={(e) => {
            if (e.target?.closest?.('[data-no-drag="true"]')) return;
            pillFloat.resetPosition();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen?.();
            }
          }}
          className={`study-clock-mini-pill select-none ${pillFloat.isDragging ? 'is-dragging' : ''}`}
          title="Kéo tự do đến bất kỳ vị trí nào • Chạm để mở Đồng Hồ 3D • Nhấp đúp để về góc mặc định"
        >
          <GripVertical className="h-3.5 w-3.5 text-slate-400 shrink-0 -ml-1" aria-hidden="true" />
          <span
            className="study-clock-live-dot shrink-0"
            style={{
              background: isRunning ? skin.accent : '#fbbf24',
              boxShadow: `0 0 10px ${isRunning ? skin.accent : '#fbbf24'}`
            }}
          />
          <span className="text-sm sm:text-base leading-none shrink-0">{subject.emoji}</span>
          <span className="font-mono-code font-black text-sm tracking-wide tabular-nums shrink-0">
            {clock.parts.compact}
          </span>
          <span className="text-[10px] font-bold text-cyan-200 hidden sm:inline shrink-0">
            {isRunning ? subject.short : 'Tạm dừng'}
          </span>
          <button
            type="button"
            data-no-drag="true"
            onClick={(e) => {
              e.stopPropagation();
              handleStartOrPause();
            }}
            className="ml-0.5 w-6 h-6 rounded-full bg-white/10 hover:bg-cyan-400/30 border border-white/15 flex items-center justify-center text-cyan-200 hover:text-white cursor-pointer shrink-0 transition"
            title={isRunning ? 'Tạm dừng nhanh' : 'Chạy tiếp nhanh'}
            aria-label={isRunning ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'}
          >
            {isRunning ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
          </button>
          {pillFloat.hasCustomPos && (
            <button
              type="button"
              data-no-drag="true"
              onClick={(e) => {
                e.stopPropagation();
                pillFloat.resetPosition();
              }}
              className="w-5 h-5 rounded-full bg-white/10 hover:bg-pink-500/30 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0 transition"
              title="Đưa về góc mặc định"
              aria-label="Đặt lại vị trí đồng hồ"
            >
              <RotateCcw className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      )}

      {/* MAIN SUPER-DETAILED 3D STUDY CHRONOMETER STUDIO MODAL */}
      {isOpen && (
        <ViewportModalPortal
          isOpen={isOpen}
          onClose={() => {
            setZenMode(false);
            onClose?.();
          }}
          zIndexClass="z-[10050]"
          backdropClassName="bg-[#050816]/90"
          contentClassName={
            zenMode
              ? 'w-full h-full max-w-none max-h-none p-0'
              : 'w-full max-w-5xl max-h-[92dvh] px-2 sm:px-3 py-2 flex items-center justify-center'
          }
        >
          <div
            data-clock-running={isRunning ? 'true' : 'false'}
            className={`relative w-full flex flex-col overflow-hidden bg-[#0c1024] border border-cyan-400/35 shadow-[0_24px_80px_rgba(0,0,0,0.78)] ${
              zenMode ? 'h-full rounded-none border-0' : 'max-h-[90dvh] rounded-[28px]'
            }`}
          >
            {/* Top Neon Accent Strip */}
            <div
              className="h-1 w-full shrink-0"
              style={{ background: `linear-gradient(90deg, ${skin.ringGradient[0]}, ${skin.ringGradient[1]}, ${skin.ringGradient[2]})` }}
            />

            {/* SUPER-LOUD ALARM RINGING OVERLAY (CENTERED, 2 EVEN BUTTONS) */}
            {alarmBanner && (
              <div className="absolute inset-0 z-40 bg-[#070b1a]/96 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
                <div className="w-full max-w-lg mx-auto rounded-[28px] border-2 border-amber-400/80 bg-gradient-to-b from-[#1e1238] via-[#15122d] to-[#0c1022] p-5 sm:p-7 text-center space-y-5 shadow-[0_0_60px_rgba(251,191,36,0.32)]">
                  <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                    <div className="study-alarm-pulse-ring absolute inset-0 rounded-full border-4 border-amber-400/70" />
                    <div className="study-alarm-bell-ring w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-rose-500 flex items-center justify-center shadow-2xl border-2 border-white/50">
                      <BellRing className="h-10 w-10 text-slate-950" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-[11px] font-black text-amber-200 uppercase tracking-wider">
                      <span>{alarmBanner.melodyLabel}</span>
                      <span>•</span>
                      <span>{Math.round((settings.alarmVolume || 1) * 100)}% SIÊU TO</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-300 to-cyan-200 leading-snug break-words">
                      🔔 {alarmBanner.title || DEFAULT_ALARM_TITLE}
                    </h3>
                    {alarmBanner.summary && (
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md mx-auto">
                        {alarmBanner.summary}
                      </p>
                    )}
                    {alarmBanner.starsEarned > 0 && (
                      <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black">
                        <Trophy className="h-4 w-4 text-amber-300" />
                        <span>Thưởng tập trung: +{alarmBanner.starsEarned} ⭐ đã lưu tài khoản!</span>
                      </div>
                    )}
                  </div>

                  {/* EXACT 2 EVEN ACTION BUTTONS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDismissAlarm(false)}
                      className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <VolumeX className="h-4 w-4 shrink-0" />
                      <span>Tắt Chuông Ngay</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDismissAlarm(!alarmBanner.isTest)}
                      className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <Play className="h-4 w-4 shrink-0 fill-current" />
                      <span>{alarmBanner.isTest ? 'Đóng & Quay Lại' : 'Bắt Đầu Phiên Kế Tiếp'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* COMPACT BALANCED SINGLE-ROW HEADER (NEVER WRAPS ON MOBILE 360px+) */}
            <div className="px-3.5 sm:px-6 py-2.5 sm:py-3 border-b border-white/10 bg-[#101530] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-lg sm:text-xl shadow-lg border border-white/20 shrink-0"
                  style={{ background: `linear-gradient(135deg, ${skin.accent}, ${skin.accent2})` }}
                >
                  ⏱️
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-cyan-300 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35">
                      CHRONO 3D PRO • AI
                    </span>
                    {todayStats && (
                      <span className="text-[10.5px] sm:text-[11px] font-bold text-emerald-300 truncate">
                        {todayStats.totalMin}/{todayStats.goalMin}p ({todayStats.goalPct}%)
                      </span>
                    )}
                    <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-black text-amber-200">
                      🔥 Chuỗi {studyStreak} ngày
                    </span>
                  </div>
                  <h2 className="text-xs sm:text-base font-black text-white font-heading truncate mt-0.5">
                    Đồng Hồ Đếm Giờ Học Tập Siêu 3D Động &amp; AI Quản Lý
                  </h2>
                </div>
              </div>

              {/* HEADER UTILITY BUTTONS */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTestSuperLoudAlarm}
                  className="px-2 sm:px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                  title="Nghe thử Chuông Siêu To 3D"
                >
                  <BellRing className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Thử Chuông To</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZenMode((z) => !z)}
                  className="px-2 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-400/35 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                  title={zenMode ? 'Thu gọn về cửa sổ' : 'Phóng to Toàn Màn Hình 3D'}
                >
                  {zenMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{zenMode ? 'Thu Gọn' : 'Toàn Màn 3D'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZenMode(false);
                    onClose?.();
                  }}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-rose-500/25 border border-white/15 hover:border-rose-400/50 text-slate-200 flex items-center justify-center cursor-pointer transition"
                  aria-label="Đóng đồng hồ 3D"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* EXACT 4 EVEN TABS BAR (2x2 mobile / 4x1 desktop — ZERO ORPHAN) */}
            {!zenMode && (
              <div className="px-4 sm:px-6 py-2.5 border-b border-white/10 bg-[#0d1229] shrink-0">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-4xl mx-auto">
                  {STUDIO_TABS.map((t) => {
                    const Icon = t.icon;
                    const activeTabBtn = studioTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setStudioTab(t.id)}
                        className={`w-full px-3 py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition border ${
                          activeTabBtn
                            ? 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-pink-500 text-white border-white/40 shadow-md'
                            : 'bg-slate-900/90 text-slate-300 border-white/10 hover:border-cyan-400/40'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SCROLLABLE CONTENT BODY — GENEROUS TOP PADDING PREVENTS ANY DIAL CLIPPING */}
            <div
              ref={bodyScrollRef}
              className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden ${
                zenMode ? 'p-5 sm:p-8 flex flex-col items-center justify-center' : 'px-4 sm:px-6 pt-5 pb-6'
              }`}
            >
              {/* ==================== TAB 1: SUPER 3D DYNAMIC CLOCK ==================== */}
              {(studioTab === 'clock' || zenMode) && (
                <div
                  className={
                    zenMode
                      ? 'w-full max-w-2xl mx-auto flex flex-col items-center gap-5 text-center'
                      : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start max-w-5xl mx-auto'
                  }
                >
                  {/* LEFT / CENTER STAGE: 3D GYROSCOPE CHRONOMETER + FLIP DIGITS + 2x2 DECK */}
                  <div
                    className={`${
                      zenMode ? 'w-full' : 'lg:col-span-6'
                    } rounded-[26px] border border-white/12 bg-gradient-to-b from-[#131938] to-[#0a0e21] p-4 sm:p-5 flex flex-col items-center gap-4 shadow-xl min-w-0`}
                  >
                    {/* Top 2 EVEN Status Badges */}
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <div className={`px-3 py-1.5 rounded-xl border text-[11px] font-black text-center truncate ${subject.badgeCls}`}>
                        {subject.emoji} {subject.short}
                      </div>
                      <div className="px-3 py-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 text-[11px] font-black text-indigo-200 text-center truncate">
                        {phaseLabel}
                      </div>
                    </div>

                    {/* 3D DYNAMIC GYROSCOPE DIAL — EXTRA VERTICAL BREATHING ROOM (NEVER CLIPPED!) */}
                    <div
                      className="study-clock-scene py-3 w-full flex items-center justify-center overflow-visible"
                      onMouseMove={handleOrbPointerMove}
                      onMouseLeave={handleOrbPointerLeave}
                    >
                      <div
                        className={`study-clock-orb-3d ${zenMode ? 'is-zen' : ''}`}
                        style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
                      >
                        <div className="study-gyro-ring study-gyro-ring-a" style={{ borderColor: `${skin.accent}70` }} />
                        <div className="study-gyro-ring study-gyro-ring-b" />
                        <div className="study-gyro-ring study-gyro-ring-c" />

                        <div className="study-clock-dial-face">
                          <div
                            className="study-clock-core-glow"
                            style={{ background: `radial-gradient(circle, ${skin.accent} 0%, ${skin.accent2} 55%, transparent 72%)` }}
                          />

                          <svg viewBox="0 0 220 220" className="absolute inset-0 w-full h-full -rotate-90">
                            <defs>
                              <linearGradient id="studyClockRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor={skin.ringGradient[0]} />
                                <stop offset="50%" stopColor={skin.ringGradient[1]} />
                                <stop offset="100%" stopColor={skin.ringGradient[2]} />
                              </linearGradient>
                            </defs>

                            {TICK_MARKS.map((i) => {
                              const major = i % 5 === 0;
                              const angle = (i / 60) * Math.PI * 2;
                              const r1 = major ? 96 : 100;
                              const r2 = 105;
                              const x1 = 110 + r1 * Math.cos(angle);
                              const y1 = 110 + r1 * Math.sin(angle);
                              const x2 = 110 + r2 * Math.cos(angle);
                              const y2 = 110 + r2 * Math.sin(angle);
                              return (
                                <line
                                  key={i}
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke={major ? 'rgba(255,255,255,0.52)' : 'rgba(148,163,184,0.22)'}
                                  strokeWidth={major ? 2.1 : 1.1}
                                  strokeLinecap="round"
                                />
                              );
                            })}

                            <circle
                              cx="110"
                              cy="110"
                              r={radius}
                              fill="none"
                              stroke="rgba(255,255,255,0.09)"
                              strokeWidth="8.5"
                            />
                            <circle
                              cx="110"
                              cy="110"
                              r={radius}
                              fill="none"
                              stroke="url(#studyClockRingGrad)"
                              strokeWidth="8.5"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={dashOffset}
                              style={{ transition: 'stroke-dashoffset 0.12s linear' }}
                            />

                            {(() => {
                              const theta = (Math.min(100, Math.max(0, clock.progressPct)) / 100) * Math.PI * 2;
                              const bx = 110 + radius * Math.cos(theta);
                              const by = 110 + radius * Math.sin(theta);
                              return (
                                <circle
                                  cx={bx}
                                  cy={by}
                                  r="5.5"
                                  fill="#ffffff"
                                  stroke={skin.accent}
                                  strokeWidth="3"
                                />
                              );
                            })()}
                          </svg>

                          {/* Center Dial Readout */}
                          <div className="relative z-10 flex flex-col items-center text-center px-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-200/90">
                              {subject.emoji} {subject.short}
                            </span>
                            <div className="mt-1 flex items-baseline gap-0.5 font-mono-code font-black text-white tabular-nums">
                              <span className={zenMode ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-[34px] leading-none'}>
                                {clock.parts.compact}
                              </span>
                              <span className="text-xs font-bold text-cyan-300 opacity-85">.{clock.parts.tenths}</span>
                            </div>
                            <span className="mt-1.5 text-[10px] font-bold text-slate-300">
                              {isRunning ? '● ĐANG CHẠY' : active.status === 'paused' ? '⏸ TẠM DỪNG' : '✦ SẴN SÀNG'}
                              {' • '}
                              {Math.round(clock.progressPct)}%
                            </span>
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/85 border border-white/15 text-[10px] font-black text-amber-200">
                              <span>🎯 Tập trung {liveFocusScore}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3D MECHANICAL SPLIT-FLAP DIGITS BAR */}
                    <div className="flex items-center justify-center gap-1 sm:gap-1.5">
                      {digitsList.map((ch, idx) =>
                        ch === ':' ? (
                          <span
                            key={`sep_${idx}`}
                            className={`font-mono-code font-black text-cyan-300 px-0.5 ${zenMode ? 'text-4xl' : 'text-2xl'}`}
                          >
                            :
                          </span>
                        ) : (
                          <FlipDigit key={`d_${idx}`} char={ch} zen={zenMode} />
                        )
                      )}
                      <span className="ml-1 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-400/35 font-mono-code text-xs font-black text-cyan-300 tabular-nums">
                        .{clock.parts.tenths}
                      </span>
                    </div>

                    {active.sessionLabel && (
                      <div className="px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-xs font-bold text-indigo-100 max-w-full truncate">
                        🎯 {active.sessionLabel}
                      </div>
                    )}

                    {/* EXACT 2x2 (4 EVEN) PRIMARY CONTROLS — ZERO ORPHAN BUTTON! */}
                    <div className="grid grid-cols-2 gap-2.5 w-full">
                      <button
                        type="button"
                        onClick={handleStartOrPause}
                        className={`w-full px-3.5 py-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg ${
                          isRunning
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 text-slate-950 hover:brightness-110'
                        }`}
                      >
                        {isRunning ? <Pause className="h-4 w-4 shrink-0 fill-current" /> : <Play className="h-4 w-4 shrink-0 fill-current" />}
                        <span className="truncate">{isRunning ? 'Tạm Dừng' : active.status === 'paused' ? 'Tiếp Tục' : 'Bắt Đầu'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleAddLap}
                        disabled={clock.elapsedMs < 1000}
                        className="w-full px-3.5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-cyan-400/35 text-cyan-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <Flag className="h-4 w-4 shrink-0" />
                        <span className="truncate">Ghi Chặng</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleFinishAndSave}
                        disabled={clock.elapsedMs < 15000}
                        className="w-full px-3.5 py-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-40 border border-emerald-400/45 text-emerald-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span className="truncate">Hoàn Thành &amp; Lưu</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="w-full px-3.5 py-3 rounded-2xl bg-slate-900 hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/45 text-slate-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <RotateCcw className="h-4 w-4 shrink-0" />
                        <span className="truncate">Đặt Lại</span>
                      </button>
                    </div>

                    {/* EXACT 4 EVEN AUDIO & ALARM CONTROLS (2x2 mobile / 4x1 desktop) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full pt-1 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => mutateState((p) => ({ ...p, settings: { ...p.settings, chimeEnabled: !p.settings.chimeEnabled } }))}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 cursor-pointer transition ${
                          settings.chimeEnabled
                            ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                            : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                      >
                        {settings.chimeEnabled ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
                        <span className="truncate">Chuông To</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => mutateState((p) => ({ ...p, settings: { ...p.settings, autoStartBreak: !p.settings.autoStartBreak } }))}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 cursor-pointer transition ${
                          settings.autoStartBreak
                            ? 'bg-pink-500/20 border-pink-400/45 text-pink-200'
                            : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                        title="Tự động chạy giờ nghỉ sau khi hoàn thành vòng Pomodoro"
                      >
                        <span>🔁</span>
                        <span className="truncate">Tự Nghỉ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => mutateState((p) => ({ ...p, settings: { ...p.settings, tickSoundEnabled: !p.settings.tickSoundEnabled } }))}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 cursor-pointer transition ${
                          settings.tickSoundEnabled
                            ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
                            : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                      >
                        <span>🎵</span>
                        <span className="truncate">Tích Tắc</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleTestSuperLoudAlarm}
                        className="px-2.5 py-2 rounded-xl text-[11px] font-black border bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/50 text-amber-200 flex items-center justify-center gap-1 cursor-pointer transition"
                      >
                        <Bell className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">Thử Chuông</span>
                      </button>
                    </div>

                    {/* EXACT 4 EVEN 3D CLOCK SKINS */}
                    <div className="grid grid-cols-4 gap-2 w-full">
                      {STUDY_CLOCK_SKINS.map((sk) => (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => mutateState((p) => ({ ...p, settings: { ...p.settings, clockSkin: sk.id } }))}
                          title={sk.label}
                          className={`px-2 py-1.5 rounded-xl border text-[10.5px] font-black flex items-center justify-center gap-1 cursor-pointer transition ${
                            settings.clockSkin === sk.id
                              ? 'border-white bg-white/15 text-white shadow-sm'
                              : 'border-white/10 bg-slate-900/90 text-slate-300 hover:border-white/35'
                          }`}
                        >
                          <span>{sk.emoji}</span>
                          <span className="hidden sm:inline truncate">{sk.short || sk.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* LIVE AI COMPANION BAR */}
                    {aiReport && !zenMode && (
                      <div className="w-full rounded-2xl border border-fuchsia-400/35 bg-gradient-to-r from-indigo-950/90 via-purple-950/75 to-pink-950/80 p-3 flex items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2 min-w-0 text-left">
                          <span className="text-lg shrink-0 leading-none mt-0.5">🤖</span>
                          <p className="text-[11px] text-slate-100 leading-snug line-clamp-2">
                            {aiReport.liveCompanionTip}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStudioTab('ai_coach')}
                          className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-400/45 text-[10.5px] font-black text-fuchsia-100 shrink-0 cursor-pointer transition"
                        >
                          AI Gợi Ý
                        </button>
                      </div>
                    )}

                    {/* Bilingual Motivation Quote in Zen Mode */}
                    {zenMode && (
                      <button
                        type="button"
                        onClick={() => setQuoteIdx((i) => i + 1)}
                        className="mt-1 px-4 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-center space-y-0.5 cursor-pointer transition max-w-lg"
                      >
                        <div className="text-xs font-black text-cyan-200">{quote.en}</div>
                        <div className="text-xs font-bold text-pink-200">{quote.zh}</div>
                        <div className="text-[11px] text-slate-400">{quote.vi}</div>
                      </button>
                    )}
                  </div>

                  {/* RIGHT CONFIGURATION PANEL (100% EVEN GRIDS — ZERO ORPHANS) */}
                  {!zenMode && (
                    <div className="lg:col-span-6 space-y-3.5 min-w-0">
                      {/* 1. EXACT 4 EVEN STUDY MODES (2x2) */}
                      <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 space-y-2.5">
                        <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center justify-between">
                          <span>⚡ Chế Độ Đếm Giờ (4 Chế Độ)</span>
                          <span className="text-[10px] text-slate-400 font-bold">Chống trôi thời gian</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {STUDY_MODES.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleSelectMode(m.id)}
                              className={`p-2.5 rounded-2xl border text-left cursor-pointer transition ${
                                active.mode === m.id
                                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/25 border-cyan-400/70 text-white shadow'
                                  : 'bg-slate-950/75 border-white/10 text-slate-300 hover:border-white/25'
                              }`}
                            >
                              <div className="text-xs font-black flex items-center gap-1.5">
                                <span>{m.emoji}</span>
                                <span className="truncate">{m.label}</span>
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{m.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 2. EXACT 6 EVEN QUICK PRESETS (3x2 desktop / 2x3 mobile — ZERO ORPHANS!) */}
                      <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 space-y-2.5">
                        <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center justify-between">
                          <span>⏰ Mốc Thời Gian Nhanh (6 Mốc)</span>
                          <span className="text-[10px] text-slate-400 font-bold">Học / Nghỉ</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {STUDY_PRESETS.map((pr) => (
                            <button
                              key={pr.id}
                              type="button"
                              onClick={() => handleSelectPreset(pr)}
                              className={`w-full px-2.5 py-2 rounded-xl border text-center cursor-pointer transition ${
                                active.presetId === pr.id
                                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow font-black'
                                  : 'bg-slate-950/80 text-slate-200 border-white/10 hover:border-amber-400/50 font-bold'
                              }`}
                            >
                              <div className="text-xs leading-tight">{pr.label}</div>
                              <div className={`text-[9.5px] truncate mt-0.5 ${active.presetId === pr.id ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                                {pr.desc}
                              </div>
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="number"
                            min={1}
                            max={240}
                            value={customMinutes}
                            onChange={(e) => setCustomMinutes(e.target.value)}
                            className="w-24 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs font-black text-white focus:border-cyan-400 focus:outline-none text-center"
                            aria-label="Số phút tùy chỉnh"
                          />
                          <span className="text-xs text-slate-300 font-bold">phút tùy chỉnh</span>
                          <button
                            type="button"
                            onClick={handleApplyCustomMinutes}
                            className="ml-auto px-3.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-xs font-black cursor-pointer transition"
                          >
                            Áp dụng
                          </button>
                        </div>
                      </div>

                      {/* 3. EXACT 8 EVEN SUBJECTS (4x2 desktop / 2x4 mobile — ZERO ORPHANS!) */}
                      <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 space-y-2.5">
                        <div className="text-xs font-black uppercase tracking-wider text-pink-300 flex items-center justify-between">
                          <span>🎯 Môn Học &amp; Mục Tiêu Phiên (8 Môn)</span>
                          <span className="text-[10px] text-slate-400 font-bold">Thống kê tự động</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {STUDY_SUBJECTS.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => mutateState((p) => ({ ...p, active: { ...p.active, subjectId: sub.id } }))}
                              className={`w-full px-2 py-2 rounded-xl border text-[11px] font-black cursor-pointer transition flex items-center justify-center gap-1 ${
                                active.subjectId === sub.id
                                  ? `${sub.badgeCls} shadow`
                                  : 'bg-slate-950/80 border-white/10 text-slate-300 hover:border-white/25'
                              }`}
                            >
                              <span className="shrink-0">{sub.emoji}</span>
                              <span className="truncate">{sub.short}</span>
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={active.sessionLabel}
                          maxLength={80}
                          onChange={(e) => mutateState((p) => ({ ...p, active: { ...p.active, sessionLabel: e.target.value } }))}
                          placeholder="VD: Vượt 5 ải Đấu Trường & thuộc 20 từ HSK 3..."
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white placeholder-slate-500 focus:border-pink-400 focus:outline-none"
                        />
                      </div>

                      {/* 4. QUICK SUPER-LOUD ALARM MELODY PICKER (EXACT 4 EVEN = 2x2) */}
                      <div className="rounded-3xl border border-amber-400/25 bg-[#111632] p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                            <BellRing className="h-3.5 w-3.5 text-amber-300" />
                            <span>Chuông Hết Giờ Siêu To (4 Kiểu)</span>
                          </span>
                          <span className="text-[10px] font-black text-amber-300 font-mono-code">
                            🔊 {Math.round((settings.alarmVolume || 1) * 100)}% SIÊU TO
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {STUDY_ALARM_MELODIES.map((mel) => (
                            <button
                              key={mel.id}
                              type="button"
                              onClick={() => {
                                mutateState((p) => ({ ...p, settings: { ...p.settings, alarmMelody: mel.id } }));
                                playStudyClockChime('complete', { melody: mel.id, volume: settings.alarmVolume });
                              }}
                              className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition ${
                                settings.alarmMelody === mel.id
                                  ? 'bg-amber-500/20 border-amber-400/70 text-amber-100 shadow'
                                  : 'bg-slate-950/80 border-white/10 text-slate-300 hover:border-amber-400/35'
                              }`}
                            >
                              <div className="text-[11px] font-black flex items-center gap-1.5">
                                <span>{mel.emoji}</span>
                                <span className="truncate">{mel.short}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 5. LIVE LAPS LIST (if any recorded) */}
                      {active.laps.length > 0 && (
                        <div className="rounded-3xl border border-cyan-400/25 bg-[#111632] p-4 space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center justify-between">
                            <span>🏁 Danh Sách Chặng ({active.laps.length})</span>
                            <span className="text-[10px] text-slate-400">Chặng • Tổng</span>
                          </div>
                          <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                            {active.laps.map((lap) => (
                              <div
                                key={lap.id}
                                className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-white/10 text-xs"
                              >
                                <span className="font-black text-cyan-300">Chặng #{lap.lapNum}</span>
                                <span className="text-slate-400 truncate flex-1 text-center">{lap.note}</span>
                                <span className="font-mono-code font-black text-white tabular-nums">
                                  +{formatClockParts(lap.splitMs).compact}
                                </span>
                                <span className="font-mono-code text-slate-400 tabular-nums">
                                  ({formatClockParts(lap.totalMs).compact})
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ==================== TAB 2: DETAILED ANALYTICS (100% EVEN GRIDS) ==================== */}
              {!zenMode && studioTab === 'analytics' && todayStats && (
                <div className="space-y-5 max-w-5xl mx-auto">
                  {/* EXACT 4 EVEN KPI CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-2xl border border-cyan-400/30 bg-[#111632] p-4 text-center space-y-1">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Hôm Nay</div>
                      <div className="text-2xl font-black text-cyan-300 font-mono-code">{todayStats.totalMin}p</div>
                      <div className="text-[11px] font-bold text-emerald-300">
                        Đạt {todayStats.goalPct}% mục tiêu ({todayStats.goalMin}p)
                      </div>
                    </div>
                    <div className="rounded-2xl border border-amber-400/30 bg-[#111632] p-4 text-center space-y-1">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Chuỗi Tập Trung</div>
                      <div className="text-2xl font-black text-amber-300 font-mono-code flex items-center justify-center gap-1">
                        <Flame className="h-5 w-5" />
                        <span>{studyStreak} ngày</span>
                      </div>
                      <div className="text-[11px] text-slate-300">{todayStats.sessionsCount} phiên hôm nay</div>
                    </div>
                    <div className="rounded-2xl border border-emerald-400/30 bg-[#111632] p-4 text-center space-y-1">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Chất Lượng Tập Trung</div>
                      <div className="text-2xl font-black text-emerald-300 font-mono-code">{todayStats.avgFocusScore}%</div>
                      <div className="text-[11px] text-slate-300">Chống xao nhãng trực tiếp</div>
                    </div>
                    <div className="rounded-2xl border border-pink-400/30 bg-[#111632] p-4 text-center space-y-1">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Tổng Tích Lũy</div>
                      <div className="text-2xl font-black text-pink-300 font-mono-code">{todayStats.lifetimeHours} giờ</div>
                      <div className="text-[11px] text-slate-300">{todayStats.lifetimeSessions} phiên đã lưu</div>
                    </div>
                  </div>

                  {/* 7-Day Bar Chart + 8 EVEN Subjects Breakdown */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                          📊 Biểu Đồ Tập Trung 7 Ngày
                        </h3>
                        <span className="text-[11px] font-bold text-cyan-300">Mục tiêu: {todayStats.goalMin}p/ngày</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
                        {(() => {
                          const maxMin = Math.max(todayStats.goalMin, ...weekSeries.map((d) => d.minutes), 15);
                          return weekSeries.map((d) => {
                            const hPct = Math.max(8, Math.round((d.minutes / maxMin) * 100));
                            return (
                              <div key={d.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
                                <span className="text-[10px] font-mono-code font-bold text-slate-300">{d.minutes}p</span>
                                <div className="w-full max-w-[34px] h-28 rounded-xl bg-slate-950/90 border border-white/10 flex items-end overflow-hidden p-0.5">
                                  <div
                                    className="w-full rounded-lg transition-all duration-300"
                                    style={{
                                      height: `${hPct}%`,
                                      background: d.isToday
                                        ? `linear-gradient(180deg, ${skin.accent}, ${skin.accent2})`
                                        : 'linear-gradient(180deg, #38bdf8, #6366f1)'
                                    }}
                                  />
                                </div>
                                <span className={`text-[10px] font-black ${d.isToday ? 'text-cyan-300' : 'text-slate-400'}`}>
                                  {d.label}
                                </span>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 sm:p-5 space-y-3">
                      <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                        🎯 Phân Bố Theo 8 Môn Học
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {subjectBreakdown.map((item) => (
                          <div key={item.id} className="p-2.5 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1.5">
                            <div className="flex items-center justify-between text-xs gap-1">
                              <span className="font-bold text-slate-100 truncate">
                                {item.emoji} {item.short}
                              </span>
                              <span className="font-mono-code font-black text-cyan-200 shrink-0">
                                {item.minutes}p ({item.pct}%)
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${Math.max(item.minutes > 0 ? 6 : 0, item.pct)}%`, background: item.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 3: AI COACH MANAGEMENT (100% EVEN GRIDS) ==================== */}
              {!zenMode && studioTab === 'ai_coach' && aiReport && (
                <div className="space-y-5 max-w-5xl mx-auto">
                  {/* AI Hero Command Card */}
                  <div className="rounded-[26px] border border-fuchsia-400/40 bg-gradient-to-r from-[#17133a] via-[#1f133b] to-[#261233] p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-4 text-center md:text-left flex-col sm:flex-row">
                      <div className="w-20 h-20 rounded-3xl bg-slate-950/90 border-2 border-cyan-400/60 flex flex-col items-center justify-center shrink-0 shadow-lg">
                        <span className="text-2xl font-black text-cyan-300 font-mono-code leading-none">{aiReport.aiScore}</span>
                        <span className="text-[9.5px] font-black text-pink-300 uppercase mt-1">{aiReport.grade}</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/45 text-[10px] font-black text-fuchsia-200 uppercase">
                          <Bot className="h-3.5 w-3.5" />
                          <span>Siêu Gia Sư AI Quản Lý Thời Gian Học Tập</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                          {aiReport.headline}
                        </h3>
                        <p className="text-xs text-slate-300">{aiReport.liveCompanionTip}</p>
                        {aiReport.burnoutWarning && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[11px] font-bold text-amber-200">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>{aiReport.burnoutWarning}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2 EVEN HERO AI ACTIONS */}
                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2 shrink-0 w-full md:w-52">
                      <button
                        type="button"
                        onClick={() => handleLaunchAiPlan(aiReport.recommendedPlans[0])}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                      >
                        <Zap className="h-4 w-4 shrink-0" />
                        <span className="truncate">Chạy Gói AI #1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose?.();
                          openAiCopilot({
                            mode: 'study_plan',
                            view: 'chat',
                            prompt: `Phân tích đồng hồ học tập hôm nay (${aiReport.today.totalMin}/${aiReport.today.goalMin}p, điểm AI ${aiReport.aiScore}/100, môn cần bù đắp: ${aiReport.weakestSubject.label}) và lập lịch học tối ưu tiếp theo!`
                          });
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950/90 hover:bg-fuchsia-500/25 border border-fuchsia-400/50 text-fuchsia-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0" />
                        <span className="truncate">Hỏi Gia Sư AI</span>
                      </button>
                    </div>
                  </div>

                  {/* EXACT 4 EVEN AI TELEMETRY CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-2xl border border-cyan-400/30 bg-[#111632] p-3.5 text-center space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-400 uppercase">Điểm Hiệu Suất AI</div>
                      <div className="text-xl font-black text-cyan-300 font-mono-code">{aiReport.aiScore}/100</div>
                      <div className="text-[10.5px] text-cyan-200 font-bold">{aiReport.grade}</div>
                    </div>
                    <div className="rounded-2xl border border-emerald-400/30 bg-[#111632] p-3.5 text-center space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-400 uppercase">Môn Mạnh Nhất</div>
                      <div className="text-base font-black text-emerald-300 truncate">
                        {aiReport.strongestSubject.emoji} {aiReport.strongestSubject.short}
                      </div>
                      <div className="text-[10.5px] text-slate-300">{aiReport.strongestSubject.minutes} phút tích lũy</div>
                    </div>
                    <div className="rounded-2xl border border-rose-400/30 bg-[#111632] p-3.5 text-center space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-400 uppercase">AI Khuyên Bù Đắp</div>
                      <div className="text-base font-black text-rose-300 truncate">
                        {aiReport.weakestSubject.emoji} {aiReport.weakestSubject.short}
                      </div>
                      <div className="text-[10.5px] text-slate-300">{aiReport.weakestSubject.minutes} phút gần đây</div>
                    </div>
                    <div className="rounded-2xl border border-amber-400/30 bg-[#111632] p-3.5 text-center space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-400 uppercase">Bảo Vệ Tập Trung</div>
                      <div className="text-xl font-black text-amber-300 font-mono-code flex items-center justify-center gap-1">
                        <ShieldCheck className="h-5 w-5" />
                        <span>{aiReport.today.avgFocusScore}%</span>
                      </div>
                      <div className="text-[10.5px] text-slate-300">Chống quá tải &amp; lệch môn</div>
                    </div>
                  </div>

                  {/* EXACT 4 EVEN 1-TAP AI STUDY PLANS (2x2) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        <span>4 Kịch Bản Học Tập Thông Minh Do AI Thiết Kế (1 Chạm Chạy Ngay)</span>
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {aiReport.recommendedPlans.map((plan) => (
                        <div
                          key={plan.id}
                          className={`rounded-3xl border bg-gradient-to-br p-4 flex flex-col justify-between gap-3 ${plan.accent}`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-white/15 text-[10px] font-black text-amber-200">
                                {plan.badge}
                              </span>
                              <span className="font-mono-code text-xs font-black text-white">
                                ⏱️ {plan.minutes}p / {plan.shortBreakMin}p
                              </span>
                            </div>
                            <div className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                              <span className="text-xl">{plan.emoji}</span>
                              <span>{plan.title}</span>
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed">{plan.reason}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLaunchAiPlan(plan)}
                            className="w-full py-2.5 px-4 rounded-2xl bg-slate-950/90 hover:bg-white hover:text-slate-950 border border-white/25 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Bắt Đầu Ngay ({plan.minutes} phút)</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 4: HISTORY, ALARM STUDIO & SETTINGS ==================== */}
              {!zenMode && studioTab === 'settings' && (
                <div className="space-y-5 max-w-5xl mx-auto">
                  {/* SUPER-LOUD ALARM STUDIO (PURE WEBAUDIO BELL — ZERO VOICE) */}
                  <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-b from-[#171434] to-[#111632] p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-200 flex items-center gap-2">
                        <BellRing className="h-4 w-4 text-amber-300" />
                        <span>🔔 Xưởng Chuông Báo Hết Giờ Siêu To (4 Giai Điệu)</span>
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-[10px] font-black text-amber-200">
                        WebAudio Compressor • 0 KB Băng Thông
                      </span>
                    </div>

                    {/* EXACT 2 EVEN SLIDERS: Volume + Ring Duration */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className="text-slate-200">🔊 Mức Âm Lượng Chuông</span>
                          <span className="text-amber-300 font-mono-code">
                            {Math.round((settings.alarmVolume || 1) * 100)}% {settings.alarmVolume >= 0.9 ? '(SIÊU TO!)' : ''}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          step={5}
                          value={Math.round((settings.alarmVolume || 1) * 100)}
                          onChange={(e) =>
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, alarmVolume: Math.max(0.2, Math.min(1, Number(e.target.value) / 100)) }
                            }))
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                          <span>Nhẹ nhàng (20%)</span>
                          <span>Chuẩn (60%)</span>
                          <span className="text-amber-300">Siêu To Khủng (100%)</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className="text-slate-200">⏱️ Thời Lượng Reng Chuông</span>
                          <span className="text-cyan-300 font-mono-code">
                            {settings.alarmRepeatSec || 18} giây
                          </span>
                        </div>
                        <input
                          type="range"
                          min={6}
                          max={30}
                          step={2}
                          value={settings.alarmRepeatSec || 18}
                          onChange={(e) =>
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, alarmRepeatSec: Math.max(6, Math.min(30, Number(e.target.value) || 18)) }
                            }))
                          }
                          className="w-full accent-cyan-400 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                          <span>Ngắn (6s)</span>
                          <span>Chuẩn (18s)</span>
                          <span className="text-cyan-300">Kéo dài (30s)</span>
                        </div>
                      </div>
                    </div>

                    {/* EXACT 4 EVEN MELODIES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {STUDY_ALARM_MELODIES.map((mel) => (
                        <button
                          key={mel.id}
                          type="button"
                          onClick={() => {
                            mutateState((p) => ({ ...p, settings: { ...p.settings, alarmMelody: mel.id } }));
                            playStudyClockChime('complete', { melody: mel.id, volume: settings.alarmVolume });
                          }}
                          className={`p-3 rounded-2xl border text-left cursor-pointer transition ${
                            settings.alarmMelody === mel.id
                              ? 'bg-amber-500/20 border-amber-400/75 text-white shadow'
                              : 'bg-slate-950/80 border-white/10 text-slate-300 hover:border-amber-400/40'
                          }`}
                        >
                          <div className="text-xs font-black flex items-center gap-1.5">
                            <span>{mel.emoji}</span>
                            <span className="truncate">{mel.label}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 line-clamp-2">{mel.desc}</div>
                        </button>
                      ))}
                    </div>

                    {/* EXACT 2 EVEN TEST/STOP BUTTONS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleTestSuperLoudAlarm}
                        className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                      >
                        <BellRing className="h-4 w-4 shrink-0" />
                        <span>Nghe Thử Chuông Siêu To</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDismissAlarm(false)}
                        className="w-full py-2.5 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <VolumeX className="h-4 w-4 shrink-0" />
                        <span>Tắt Chuông Đang Kêu</span>
                      </button>
                    </div>
                  </div>

                  {/* EXACT 4 EVEN GOAL & POMODORO SETTINGS INPUTS (2x2 mobile / 4x1 desktop) */}
                  <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 sm:p-5 space-y-3.5">
                    <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-cyan-300">
                      ⚙️ Cài Đặt Mục Tiêu &amp; Chu Kỳ Pomodoro (4 Thông Số)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <label className="space-y-1 block">
                        <span className="text-[11px] font-bold text-slate-300">Mục tiêu ngày (phút)</span>
                        <input
                          type="number"
                          min={10}
                          max={600}
                          value={settings.dailyGoalMin}
                          onChange={(e) =>
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, dailyGoalMin: Math.max(10, Math.min(600, Number(e.target.value) || 60)) }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-black text-white text-center"
                        />
                      </label>
                      <label className="space-y-1 block">
                        <span className="text-[11px] font-bold text-slate-300">Học Pomodoro (phút)</span>
                        <input
                          type="number"
                          min={1}
                          max={180}
                          value={settings.focusMin}
                          onChange={(e) => {
                            const v = Math.max(1, Math.min(180, Number(e.target.value) || 25));
                            setCustomMinutes(String(v));
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, focusMin: v },
                              active: p.active.status === 'idle' && p.active.phase === 'focus'
                                ? { ...p.active, targetDurationSec: v * 60 }
                                : p.active
                            }));
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-black text-white text-center"
                        />
                      </label>
                      <label className="space-y-1 block">
                        <span className="text-[11px] font-bold text-slate-300">Nghỉ ngắn (phút)</span>
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={settings.shortBreakMin}
                          onChange={(e) =>
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, shortBreakMin: Math.max(1, Math.min(60, Number(e.target.value) || 5)) }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-black text-white text-center"
                        />
                      </label>
                      <label className="space-y-1 block">
                        <span className="text-[11px] font-bold text-slate-300">Nghỉ dài (phút)</span>
                        <input
                          type="number"
                          min={5}
                          max={90}
                          value={settings.longBreakMin}
                          onChange={(e) =>
                            mutateState((p) => ({
                              ...p,
                              settings: { ...p.settings, longBreakMin: Math.max(5, Math.min(90, Number(e.target.value) || 15)) }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-black text-white text-center"
                        />
                      </label>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={settings.autoStartBreak}
                        onChange={(e) =>
                          mutateState((p) => ({ ...p, settings: { ...p.settings, autoStartBreak: e.target.checked } }))
                        }
                        className="accent-cyan-400 w-4 h-4"
                      />
                      <span>Tự động chạy giờ nghỉ sau khi hoàn thành 1 vòng Pomodoro</span>
                    </label>
                  </div>

                  {/* SESSION HISTORY LOG */}
                  <div className="rounded-3xl border border-white/12 bg-[#111632] p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-pink-300">
                        📜 Nhật Ký Phiên Học Gần Đây ({timerState.sessions.length})
                      </h3>
                      {timerState.sessions.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearHistory}
                          className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa nhật ký</span>
                        </button>
                      )}
                    </div>

                    {timerState.sessions.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400 space-y-1">
                        <div className="text-3xl">⏱️</div>
                        <div className="font-bold text-slate-300">Chưa có phiên học nào được lưu</div>
                        <div>Bấm &ldquo;Bắt Đầu&rdquo; ở tab Đồng Hồ 3D hoặc chọn 1 gói ở tab Gia Sư AI để bắt đầu!</div>
                      </div>
                    ) : (
                      <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                        {timerState.sessions.slice(0, 40).map((ses) => {
                          const sub = STUDY_SUBJECTS.find((s) => s.id === ses.subjectId) || STUDY_SUBJECTS[0];
                          return (
                            <div
                              key={ses.id}
                              className="p-3 rounded-2xl bg-slate-950/85 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-lg shrink-0">{sub.emoji}</span>
                                <div className="min-w-0">
                                  <div className="font-black text-white truncate">
                                    {ses.label || sub.label}
                                  </div>
                                  <div className="text-[10.5px] text-slate-400">
                                    {ses.dateKey} • {formatTimeShort(ses.startedAt)}–{formatTimeShort(ses.endedAt)} • {sub.short}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono-code font-black">
                                  {formatDurationHuman(ses.durationSec)}
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 font-black">
                                  {ses.focusScore}%
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 font-black">
                                  +{ses.starsEarned}⭐
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </ViewportModalPortal>
      )}
    </>
  );
}
