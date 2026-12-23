import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  CheckCircle2,
  Maximize2,
  Minimize2,
  X,
  Volume2,
  VolumeX,
  Sliders,
  BarChart3,
  Clock,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  STUDY_SUBJECTS,
  STUDY_MODES,
  STUDY_PRESETS,
  STUDY_CLOCK_SKINS,
  FOCUS_MOTIVATION_QUOTES,
  getStudyTimerState,
  saveStudyTimerState,
  subscribeStudyTimerUpdates,
  computeDisplayClock,
  computeFocusScore,
  recordCompletedStudySession,
  computeTodayStudyStats,
  compute7DayStudySeries,
  computeSubjectBreakdown,
  computeStudyStreak,
  formatClockParts,
  playStudyClockChime
} from '../services/studyTimerService.js';
import '../styles/studyClock3d.css';

const STUDIO_TABS = [
  { id: 'clock', label: 'Đồng Hồ 3D', icon: Clock },
  { id: 'analytics', label: 'Phân Tích', icon: BarChart3 },
  { id: 'history', label: 'Nhật Ký & Cài Đặt', icon: Sliders }
];

// Precomputed 60 radial precision dial ticks (zero runtime recalculation)
const DIAL_TICKS = Array.from({ length: 60 }, (_, idx) => {
  const angleDeg = idx * 6;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const isMajor = idx % 5 === 0;
  const rOuter = 114;
  const rInner = isMajor ? 102 : 107;
  return {
    idx,
    isMajor,
    x1: 130 + rInner * Math.cos(rad),
    y1: 130 + rInner * Math.sin(rad),
    x2: 130 + rOuter * Math.cos(rad),
    y2: 130 + rOuter * Math.sin(rad)
  };
});

function FlipDigit({ char, large = false }) {
  return (
    <span
      key={char}
      className={`clock3d-digit-tile ${large ? 'clock3d-digit-lg' : ''}`}
    >
      {char}
    </span>
  );
}

function formatDurationLabel(sec = 0) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}g ${m}p`;
  if (m > 0) return `${m}p ${rem > 0 ? `${rem}s` : ''}`.trim();
  return `${rem}s`;
}

export default function StudyClock3DStudio({
  isOpen = false,
  onClose,
  onOpen,
  addToast
}) {
  const [timerState, setTimerState] = useState(() => getStudyTimerState());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [studioTab, setStudioTab] = useState('clock'); // clock | analytics | history
  const [isFullscreenFocus, setIsFullscreenFocus] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('30');
  const [completionBanner, setCompletionBanner] = useState(null);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const rigRef = useRef(null);
  const lastSecondRef = useRef(-1);
  const completionLockRef = useRef(false);

  // Sync cross-tab / cross-device updates
  useEffect(() => {
    return subscribeStudyTimerUpdates((next) => setTimerState(next));
  }, []);

  const active = timerState.active;
  const settings = timerState.settings;
  const isRunning = active.status === 'running';

  // High-precision wall-clock ticker ONLY while actively running (0% CPU when idle or paused!)
  useEffect(() => {
    if (!isRunning) return undefined;
    // Update faster (200ms) when modal is visible for smooth tenths & orbital dial; 1000ms when minimized
    const intervalMs = isOpen || isFullscreenFocus ? 200 : 1000;
    const id = setInterval(() => {
      if (document.hidden && !isOpen) return;
      const t = Date.now();
      setNowMs(t);
    }, intervalMs);
    return () => clearInterval(id);
  }, [isRunning, isOpen, isFullscreenFocus]);

  // Refresh immediately when tab returns to foreground
  useEffect(() => {
    const onVis = () => {
      if (!document.hidden) setNowMs(Date.now());
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Rotate motivational quote softly every 45s while in Deep Focus
  useEffect(() => {
    if (!isFullscreenFocus) return undefined;
    const id = setInterval(() => {
      setQuoteIdx((i) => (i + 1) % FOCUS_MOTIVATION_QUOTES.length);
    }, 45000);
    return () => clearInterval(id);
  }, [isFullscreenFocus]);

  // Escape closes studio (or exits fullscreen first)
  useEffect(() => {
    if (!isOpen && !isFullscreenFocus) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (isFullscreenFocus) setIsFullscreenFocus(false);
        else onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isFullscreenFocus, onClose]);

  const clock = useMemo(() => computeDisplayClock(active, nowMs), [active, nowMs]);

  // Optional gentle quartz tick sound once per second (pure WebAudio, 0 bandwidth)
  useEffect(() => {
    if (!isRunning || !settings.tickSoundEnabled || (!isOpen && !isFullscreenFocus)) {
      lastSecondRef.current = -1;
      return;
    }
    const sec = clock.parts.totalSec;
    if (lastSecondRef.current !== -1 && sec !== lastSecondRef.current) {
      playStudyClockChime('tick');
    }
    lastSecondRef.current = sec;
  }, [isRunning, settings.tickSoundEnabled, isOpen, isFullscreenFocus, clock.parts.totalSec]);

  // Auto-complete Pomodoro / Countdown / Deep Focus when countdown reaches 00:00
  useEffect(() => {
    if (!clock.isFinished || completionLockRef.current) return;
    completionLockRef.current = true;
    const { state: nextState, session } = recordCompletedStudySession(timerState, {
      nowMs: Date.now(),
      elapsedOverrideMs: clock.targetMs
    });
    setTimerState(nextState);
    if (settings.chimeEnabled) playStudyClockChime('complete');
    if (session) {
      const msg = `🎉 Hoàn thành ${formatDurationLabel(session.durationSec)} tập trung (${session.focusScore}%) • +${session.starsEarned} ⭐!`;
      setCompletionBanner(msg);
      addToast?.(msg, 'success');
    } else {
      const msg = '☕ Hết giờ nghỉ rồi! Sẵn sàng bước vào phiên tập trung kế tiếp nhé!';
      setCompletionBanner(msg);
      addToast?.(msg, 'info');
    }
    setTimeout(() => {
      completionLockRef.current = false;
    }, 600);
  }, [clock.isFinished, clock.targetMs, timerState, settings.chimeEnabled, addToast]);

  // Interactive 3D Gyroscope mouse tilt (DOM ref direct CSS var mutation = 0 React re-renders!)
  const handleRigMove = useCallback((e) => {
    const el = rigRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty('--crx', `${(-ny * 10).toFixed(2)}deg`);
    el.style.setProperty('--cry', `${(nx * 12).toFixed(2)}deg`);
  }, []);

  const handleRigLeave = useCallback(() => {
    const el = rigRef.current;
    if (!el) return;
    el.style.setProperty('--crx', '0deg');
    el.style.setProperty('--cry', '0deg');
  }, []);

  // Actions
  const handleStartOrResume = () => {
    const now = Date.now();
    setCompletionBanner(null);
    if (settings.chimeEnabled) playStudyClockChime('start');
    const next = saveStudyTimerState({
      ...timerState,
      active: {
        ...active,
        status: 'running',
        startedAt: now
      }
    });
    setTimerState(next);
    setNowMs(now);
    if (active.mode === 'deep_focus') {
      setIsFullscreenFocus(true);
    }
  };

  const handlePause = () => {
    const now = Date.now();
    const elapsed = clock.elapsedMs;
    const next = saveStudyTimerState({
      ...timerState,
      active: {
        ...active,
        status: 'paused',
        startedAt: null,
        accumulatedMs: elapsed,
        distractions: active.phase === 'focus' ? active.distractions + 1 : active.distractions
      }
    });
    setTimerState(next);
    setNowMs(now);
  };

  const handleReset = () => {
    setCompletionBanner(null);
    const next = saveStudyTimerState({
      ...timerState,
      active: {
        ...active,
        status: 'idle',
        startedAt: null,
        accumulatedMs: 0,
        laps: [],
        distractions: 0
      }
    });
    setTimerState(next);
    setNowMs(Date.now());
  };

  const handleAddLap = () => {
    if (active.status === 'idle') return;
    const now = Date.now();
    const totalMs = clock.elapsedMs;
    const prevTotal = active.laps[0]?.totalMs || 0;
    const splitMs = Math.max(0, totalMs - prevTotal);
    const lap = {
      id: `lap_${now}`,
      lapNum: active.laps.length + 1,
      splitMs,
      totalMs,
      at: new Date(now).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    if (settings.chimeEnabled) playStudyClockChime('lap');
    setTimerState(
      saveStudyTimerState({
        ...timerState,
        active: { ...active, laps: [lap, ...active.laps].slice(0, 50) }
      })
    );
  };

  const handleFinishAndSave = () => {
    const now = Date.now();
    const elapsedMs = clock.elapsedMs;
    if (elapsedMs < 15000) {
      addToast?.('Hãy học ít nhất 15 giây để lưu thành tích phiên tập trung nhé!', 'info');
      return;
    }
    const { state: nextState, session } = recordCompletedStudySession(timerState, {
      nowMs: now,
      elapsedOverrideMs: elapsedMs
    });
    setTimerState(nextState);
    setNowMs(now);
    setIsFullscreenFocus(false);
    if (settings.chimeEnabled) playStudyClockChime('complete');
    if (session) {
      const msg = `✅ Đã lưu phiên học ${formatDurationLabel(session.durationSec)} • Tập trung ${session.focusScore}% • +${session.starsEarned} ⭐!`;
      setCompletionBanner(msg);
      addToast?.(msg, 'success');
    }
  };

  const handleSelectMode = (modeId) => {
    const targetSec =
      modeId === 'countdown'
        ? Math.max(1, Number(customMinutes) || 30) * 60
        : settings.focusMin * 60;
    const next = saveStudyTimerState({
      ...timerState,
      active: {
        ...active,
        mode: modeId,
        phase: 'focus',
        status: 'idle',
        targetDurationSec: targetSec,
        startedAt: null,
        accumulatedMs: 0,
        laps: [],
        distractions: 0
      }
    });
    setTimerState(next);
    if (modeId === 'deep_focus') {
      setIsFullscreenFocus(true);
    }
  };

  const handleApplyPreset = (preset) => {
    const next = saveStudyTimerState({
      ...timerState,
      settings: {
        ...settings,
        focusMin: preset.focusMin,
        shortBreakMin: preset.shortBreakMin,
        longBreakMin: preset.longBreakMin
      },
      active: {
        ...active,
        presetId: preset.id,
        phase: 'focus',
        status: 'idle',
        targetDurationSec: preset.focusMin * 60,
        startedAt: null,
        accumulatedMs: 0,
        laps: [],
        distractions: 0
      }
    });
    setTimerState(next);
  };

  const handleApplyCustomCountdown = (e) => {
    e.preventDefault();
    const mins = Math.max(1, Math.min(240, Math.round(Number(customMinutes) || 30)));
    setCustomMinutes(String(mins));
    setTimerState(
      saveStudyTimerState({
        ...timerState,
        active: {
          ...active,
          presetId: 'custom',
          status: 'idle',
          targetDurationSec: mins * 60,
          startedAt: null,
          accumulatedMs: 0,
          laps: [],
          distractions: 0
        }
      })
    );
  };

  const updateSettings = (patch) => {
    const nextSettings = { ...settings, ...patch };
    const nextActive = { ...active };
    if (active.status === 'idle' && active.mode !== 'stopwatch') {
      if (active.phase === 'focus' && patch.focusMin) nextActive.targetDurationSec = patch.focusMin * 60;
      if (active.phase === 'short_break' && patch.shortBreakMin) nextActive.targetDurationSec = patch.shortBreakMin * 60;
      if (active.phase === 'long_break' && patch.longBreakMin) nextActive.targetDurationSec = patch.longBreakMin * 60;
    }
    setTimerState(saveStudyTimerState({ ...timerState, settings: nextSettings, active: nextActive }));
  };

  const handleDeleteSession = (sessionId) => {
    const target = timerState.sessions.find((s) => s.id === sessionId);
    if (!target) return;
    const nextSessions = timerState.sessions.filter((s) => s.id !== sessionId);
    const nextDaily = { ...timerState.dailyTotals };
    if (nextDaily[target.dateKey]) {
      const day = { ...nextDaily[target.dateKey] };
      day.totalSec = Math.max(0, (Number(day.totalSec) || 0) - (Number(target.durationSec) || 0));
      day.sessionsCount = Math.max(0, (Number(day.sessionsCount) || 0) - 1);
      day.focusScoreSum = Math.max(0, (Number(day.focusScoreSum) || 0) - (Number(target.focusScore) || 0));
      const bySub = { ...(day.bySubject || {}) };
      bySub[target.subjectId] = Math.max(0, (Number(bySub[target.subjectId]) || 0) - (Number(target.durationSec) || 0));
      day.bySubject = bySub;
      nextDaily[target.dateKey] = day;
    }
    setTimerState(saveStudyTimerState({ ...timerState, sessions: nextSessions, dailyTotals: nextDaily }));
  };

  const activeSubject = STUDY_SUBJECTS.find((s) => s.id === active.subjectId) || STUDY_SUBJECTS[0];
  const activeSkin = STUDY_CLOCK_SKINS.find((s) => s.id === settings.clockSkin) || STUDY_CLOCK_SKINS[0];
  const todayStats = useMemo(() => computeTodayStudyStats(timerState), [timerState]);
  const weekSeries = useMemo(() => compute7DayStudySeries(timerState), [timerState]);
  const subjectBreakdown = useMemo(() => computeSubjectBreakdown(timerState), [timerState]);
  const studyStreak = useMemo(() => computeStudyStreak(timerState), [timerState]);
  const liveFocusScore = computeFocusScore(active.distractions, Math.floor(clock.elapsedMs / 1000));

  // SVG progress arc math (r = 92 => circumference = 578.05)
  const ARC_R = 92;
  const ARC_CIRC = 2 * Math.PI * ARC_R;
  const dashOffset = ARC_CIRC * (1 - Math.max(0, Math.min(100, clock.progressPct)) / 100);
  const cometAngleRad = (((clock.progressPct / 100) * 360 - 90) * Math.PI) / 180;
  const cometX = 130 + ARC_R * Math.cos(cometAngleRad);
  const cometY = 130 + ARC_R * Math.sin(cometAngleRad);

  const showHours = Number(clock.parts.hh) > 0 || active.mode === 'stopwatch';
  const phaseLabel =
    active.mode === 'stopwatch'
      ? '⏱️ BẤM GIỜ TỰ DO'
      : active.mode === 'countdown'
        ? '⏳ ĐẾM NGƯỢC MỤC TIÊU'
        : active.phase === 'short_break'
          ? '☕ NGHỈ NGẮN NẠP NĂNG LƯỢNG'
          : active.phase === 'long_break'
            ? '🌟 NGHỈ DÀI PHỤC HỒI'
            : active.mode === 'deep_focus'
              ? '🌌 SIÊU TẬP TRUNG 3D'
              : `🍅 POMODORO VÒNG ${active.pomodoroCycle}/4`;

  // Floating Mini-PIP 3D Pill when minimized AND timer is running or paused
  if (!isOpen && !isFullscreenFocus) {
    if (active.status === 'idle') return null;
    return (
      <div className="fixed top-[74px] right-3 sm:right-5 z-[68] hidden sm:flex items-center gap-2 clock3d-mini-pill rounded-2xl px-3 py-2 text-white">
        <button
          type="button"
          onClick={() => onOpen?.()}
          className="flex items-center gap-2 cursor-pointer text-left"
          title="Mở Đồng Hồ Đếm Giờ Học Tập 3D"
        >
          <span className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-amber-400'}`} />
          <span className="text-sm leading-none">{activeSubject.emoji}</span>
          <span className="font-mono text-sm font-black tracking-wider text-cyan-200">
            {clock.parts.compact}
          </span>
        </button>
        <button
          type="button"
          onClick={isRunning ? handlePause : handleStartOrResume}
          className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          aria-label={isRunning ? 'Tạm dừng' : 'Tiếp tục'}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  // Reusable 3D Chronometer Dial + Flip Digits Renderer
  const render3DChronometer = (large = false) => (
    <div
      className={`clock3d-stage clock3d-skin-${activeSkin.id} ${isRunning ? 'clock3d-running' : ''} flex flex-col items-center justify-center py-2`}
    >
      <div
        ref={rigRef}
        onMouseMove={handleRigMove}
        onMouseLeave={handleRigLeave}
        className="clock3d-rig flex flex-col items-center gap-4"
      >
        {/* 3D Orbital Gyro-Chronometer Dial */}
        <div className={`relative ${large ? 'w-[270px] h-[270px] sm:w-[310px] sm:h-[310px]' : 'w-[228px] h-[228px] sm:w-[260px] sm:h-[260px]'} flex items-center justify-center`}>
          <div className="clock3d-gyro-ring clock3d-ring-outer" aria-hidden="true" />
          <div className="clock3d-gyro-ring clock3d-ring-mid" aria-hidden="true" />
          <div className="clock3d-gyro-ring clock3d-ring-inner" aria-hidden="true" />

          <div className="clock3d-chassis w-full h-full rounded-full flex items-center justify-center p-2">
            <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id={`clockArcGrad_${activeSkin.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={activeSkin.ringGradient[0]} />
                  <stop offset="50%" stopColor={activeSkin.ringGradient[1]} />
                  <stop offset="100%" stopColor={activeSkin.ringGradient[2]} />
                </linearGradient>
              </defs>

              {/* 60 Precision Radial Second Ticks */}
              {DIAL_TICKS.map((t) => (
                <line
                  key={t.idx}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.isMajor ? 'rgba(226,232,240,0.68)' : 'rgba(148,163,184,0.28)'}
                  strokeWidth={t.isMajor ? '2.2' : '1.1'}
                  strokeLinecap="round"
                />
              ))}

              {/* Track Ring */}
              <circle
                cx="130"
                cy="130"
                r={ARC_R}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />

              {/* Active Neon Progress Arc */}
              <circle
                cx="130"
                cy="130"
                r={ARC_R}
                fill="none"
                stroke={`url(#clockArcGrad_${activeSkin.id})`}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ARC_CIRC}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 130 130)"
                style={{ transition: 'stroke-dashoffset 180ms linear' }}
              />

              {/* Orbiting Comet Head */}
              <circle
                cx={cometX}
                cy={cometY}
                r="6.5"
                fill="#ffffff"
                stroke={activeSkin.accent}
                strokeWidth="3"
              />
            </svg>

            {/* Inner Hologram Core Telemetry */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-5">
              <span className="text-[9.5px] font-black tracking-widest uppercase text-cyan-300/95">
                {activeSubject.emoji} {activeSubject.short}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5 font-mono">
                {clock.parts.compact}
                <span className="text-xs font-bold text-cyan-300 ml-0.5">.{clock.parts.tenths}</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold">
                <span className={isRunning ? 'text-emerald-300' : active.status === 'paused' ? 'text-amber-300' : 'text-slate-400'}>
                  {isRunning ? '● ĐANG CHẠY' : active.status === 'paused' ? '❚❚ TẠM DỪNG' : '○ SẴN SÀNG'}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-pink-200">{Math.round(clock.progressPct)}%</span>
              </div>
              <div className="mt-1.5 px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9.5px] font-black text-amber-200">
                🎯 Tập trung {liveFocusScore}%
              </div>
            </div>
          </div>
        </div>

        {/* 3D Mechanical Split-Flap Digital Readout */}
        <div className="clock3d-flip-group" aria-label={`Thời gian học ${clock.parts.hh}:${clock.parts.mm}:${clock.parts.ss}`}>
          {showHours && (
            <>
              <FlipDigit char={clock.parts.hh[0]} large={large} />
              <FlipDigit char={clock.parts.hh[1]} large={large} />
              <span className="clock3d-colon">:</span>
            </>
          )}
          <FlipDigit char={clock.parts.mm[0]} large={large} />
          <FlipDigit char={clock.parts.mm[1]} large={large} />
          <span className="clock3d-colon">:</span>
          <FlipDigit char={clock.parts.ss[0]} large={large} />
          <FlipDigit char={clock.parts.ss[1]} large={large} />
          <span className="ml-1 px-2 py-1 rounded-xl bg-slate-900 border border-cyan-400/35 text-xs font-mono font-black text-cyan-300">
            .{clock.parts.tenths}
          </span>
        </div>
      </div>
    </div>
  );

  // FULLSCREEN DEEP FOCUS 3D SANCTUARY
  if (isFullscreenFocus) {
    const quote = FOCUS_MOTIVATION_QUOTES[quoteIdx % FOCUS_MOTIVATION_QUOTES.length];
    return (
      <div className="fixed inset-0 z-[120] bg-[#060514] text-white flex flex-col justify-between p-4 sm:p-8 overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 text-slate-950 text-xs font-black">
              {phaseLabel}
            </span>
            {active.sessionLabel && (
              <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-cyan-100">
                🎯 {active.sessionLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ tickSoundEnabled: !settings.tickSoundEnabled })}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
            >
              {settings.tickSoundEnabled ? '🔊 Tích tắc: Bật' : '🔇 Tích tắc: Tắt'}
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreenFocus(false)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Thoát Toàn Màn Hình</span>
            </button>
          </div>
        </div>

        <div className="my-auto flex flex-col items-center gap-6 py-4">
          {render3DChronometer(true)}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {isRunning ? (
              <button
                type="button"
                onClick={handlePause}
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-xl cursor-pointer"
              >
                <Pause className="w-4 h-4" /> Tạm Dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartOrResume}
                className="min-h-[48px] px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-xl cursor-pointer"
              >
                <Play className="w-4 h-4" /> {active.status === 'paused' ? 'Tiếp Tục Học' : 'Bắt Đầu Tập Trung'}
              </button>
            )}
            <button
              type="button"
              disabled={active.status === 'idle'}
              onClick={handleAddLap}
              className="min-h-[48px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-cyan-200 font-black text-sm inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Flag className="w-4 h-4" /> Ghi Chặng ({active.laps.length})
            </button>
            {clock.elapsedMs >= 15000 && (
              <button
                type="button"
                onClick={handleFinishAndSave}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 font-black text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Lưu Phiên Học
              </button>
            )}
          </div>

          <div className="max-w-xl text-center space-y-1 px-4">
            <div className="text-sm font-black text-amber-200">{quote.en}</div>
            <div className="text-xs font-bold text-pink-200">{quote.zh}</div>
            <div className="text-xs text-slate-400">{quote.vi}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
          <span>Hôm nay: <strong className="text-emerald-300">{todayStats.totalMin}/{todayStats.goalMin} phút</strong> ({todayStats.goalPct}%)</span>
          <span>•</span>
          <span>Chuỗi học: <strong className="text-amber-300">🔥 {studyStreak} ngày</strong></span>
          <span>•</span>
          <span>Phiên hôm nay: <strong className="text-cyan-300">{todayStats.sessionsCount}</strong></span>
        </div>
      </div>
    );
  }

  const maxWeekMin = Math.max(todayStats.goalMin, ...weekSeries.map((d) => d.minutes), 15);

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/85">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Đồng Hồ Đếm Giờ Học Tập Siêu 3D Động"
        className="w-full max-w-4xl max-h-[92vh] rounded-[28px] border border-cyan-400/35 bg-[#0c0a21] text-white shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Gradient Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400 shrink-0" />

        {/* Studio Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 flex items-center justify-center text-xl shadow shrink-0">
              ⏱️
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[9.5px] font-black text-cyan-200 uppercase">
                  CHRONO 3D STUDIO
                </span>
                <span className="text-[10.5px] font-black text-emerald-300">
                  Hôm nay: {todayStats.totalMin}/{todayStats.goalMin}p ({todayStats.goalPct}%)
                </span>
              </div>
              <h2 className="text-sm sm:text-lg font-black text-white truncate">
                Đồng Hồ Đếm Giờ Học Tập Siêu 3D Động
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsFullscreenFocus(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-[11px] font-black text-indigo-100 inline-flex items-center gap-1 cursor-pointer"
              title="Mở Phòng Tập Trung 3D Toàn Màn Hình"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Toàn Màn Hình 3D</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Đóng Đồng Hồ 3D"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs Strip */}
        <div className="px-4 sm:px-6 pt-3 pb-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="grid grid-cols-3 sm:flex gap-1.5 w-full sm:w-auto">
            {STUDIO_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStudioTab(t.id)}
                  className={`px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    studioTab === t.id
                      ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 border-cyan-200'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200">
              🔥 Chuỗi {studyStreak} ngày
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
              🎓 Tổng {todayStats.lifetimeHours} giờ
            </span>
          </div>
        </div>

        {/* Scrollable Studio Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {completionBanner && (
            <div className="rounded-2xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-2.5 text-xs sm:text-sm font-black text-emerald-100 flex items-center justify-between gap-2">
              <span>{completionBanner}</span>
              <button type="button" onClick={() => setCompletionBanner(null)} className="text-xs text-emerald-200 cursor-pointer">✕</button>
            </div>
          )}

          {/* ==================== TAB 1: LIVE 3D CHRONOMETER ==================== */}
          {studioTab === 'clock' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: 3D Gyro Dial + Mechanical Flip Digits + Action Deck */}
              <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-slate-950/75 p-4 sm:p-5 flex flex-col items-center gap-4">
                <div className="w-full flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-black text-cyan-200">
                    {phaseLabel}
                  </span>
                  {(active.mode === 'pomodoro' || active.mode === 'deep_focus') && (
                    <div className="flex items-center gap-1.5" title="4 vòng Pomodoro trước khi nghỉ dài">
                      {[1, 2, 3, 4].map((c) => (
                        <span
                          key={c}
                          className={`w-3 h-3 rounded-full border ${
                            c < active.pomodoroCycle
                              ? 'bg-emerald-400 border-emerald-200'
                              : c === active.pomodoroCycle
                                ? 'bg-cyan-400 border-white'
                                : 'bg-white/10 border-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {render3DChronometer(false)}

                {/* Main Tactile Controls */}
                <div className="w-full grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 pt-1">
                  {isRunning ? (
                    <button
                      type="button"
                      onClick={handlePause}
                      className="col-span-2 sm:col-span-1 min-h-[44px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                    >
                      <Pause className="w-4 h-4" /> Tạm Dừng
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartOrResume}
                      className="col-span-2 sm:col-span-1 min-h-[44px] px-7 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                    >
                      <Play className="w-4 h-4" /> {active.status === 'paused' ? 'Tiếp Tục' : 'Bắt Đầu Học'}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={active.status === 'idle'}
                    onClick={handleAddLap}
                    className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-100 font-black text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" /> Ghi Chặng
                  </button>

                  <button
                    type="button"
                    disabled={clock.elapsedMs < 15000}
                    onClick={handleFinishAndSave}
                    className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-100 font-black text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Hoàn Thành &amp; Lưu
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="col-span-2 sm:col-span-1 min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                    title="Đặt lại phiên hiện tại"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Đặt Lại
                  </button>
                </div>

                {/* Audio Toggles & Quick Skin Picker */}
                <div className="w-full pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateSettings({ chimeEnabled: !settings.chimeEnabled })}
                      className={`px-2.5 py-1 rounded-xl border font-bold inline-flex items-center gap-1 cursor-pointer ${
                        settings.chimeEnabled
                          ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {settings.chimeEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span>Chuông</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSettings({ tickSoundEnabled: !settings.tickSoundEnabled })}
                      className={`px-2.5 py-1 rounded-xl border font-bold cursor-pointer ${
                        settings.tickSoundEnabled
                          ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      🎵 Tích tắc
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {STUDY_CLOCK_SKINS.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => updateSettings({ clockSkin: sk.id })}
                        title={`Giao diện 3D: ${sk.label}`}
                        className={`px-2 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                          settings.clockSkin === sk.id
                            ? 'bg-white/20 border-white text-white'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {sk.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Mode, Presets, Subject Tag, Goal & Laps */}
              <div className="lg:col-span-5 space-y-3.5">
                {/* 4 Modes */}
                <div className="rounded-2xl border border-white/15 bg-slate-950/70 p-3.5 space-y-2">
                  <div className="text-[11px] font-black text-cyan-300 uppercase">⚙️ Chế Độ Đếm Giờ</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STUDY_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectMode(m.id)}
                        className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                          active.mode === m.id
                            ? 'bg-indigo-500/30 border-cyan-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-black">{m.emoji} {m.label}</div>
                        <div className="text-[9.5px] text-slate-400 line-clamp-1 mt-0.5">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Presets or Custom Countdown */}
                {active.mode !== 'stopwatch' && (
                  <div className="rounded-2xl border border-white/15 bg-slate-950/70 p-3.5 space-y-2.5">
                    <div className="text-[11px] font-black text-amber-300 uppercase">⏰ Mốc Thời Gian Nhanh</div>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDY_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleApplyPreset(p)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer ${
                            active.presetId === p.id
                              ? 'bg-amber-400 text-slate-950 border-amber-200'
                              : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <form onSubmit={handleApplyCustomCountdown} className="flex items-center gap-1.5 pt-1">
                      <input
                        type="number"
                        min={1}
                        max={240}
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white"
                      />
                      <span className="text-xs text-slate-400">phút</span>
                      <button
                        type="submit"
                        className="ml-auto px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[11px] font-black text-cyan-100 cursor-pointer"
                      >
                        Áp dụng
                      </button>
                    </form>
                  </div>
                )}

                {/* Subject & Goal Label */}
                <div className="rounded-2xl border border-white/15 bg-slate-950/70 p-3.5 space-y-2.5">
                  <div className="text-[11px] font-black text-pink-300 uppercase">🎯 Môn Học &amp; Mục Tiêu Phiên</div>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDY_SUBJECTS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setTimerState(saveStudyTimerState({ ...timerState, active: { ...active, subjectId: s.id } }))
                        }
                        className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer ${
                          active.subjectId === s.id
                            ? `${s.badgeCls} ring-1 ring-white/50`
                            : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        {s.emoji} {s.short}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    maxLength={80}
                    value={active.sessionLabel}
                    onChange={(e) =>
                      setTimerState(saveStudyTimerState({ ...timerState, active: { ...active, sessionLabel: e.target.value } }))
                    }
                    placeholder="VD: Vượt 5 ải Đấu Trường & thuộc 20 từ HSK 3..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 focus:border-cyan-400 text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>

                {/* Live Lap Checkpoints */}
                {active.laps.length > 0 && (
                  <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/75 p-3 space-y-1.5">
                    <div className="text-[11px] font-black text-cyan-300">🚩 Chặng Đã Ghi ({active.laps.length})</div>
                    <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                      {active.laps.map((lap) => (
                        <div key={lap.id} className="flex items-center justify-between text-[11px] px-2.5 py-1 rounded-lg bg-white/5">
                          <span className="font-black text-amber-200">Chặng #{lap.lapNum}</span>
                          <span className="font-mono text-emerald-300">+{formatClockParts(lap.splitMs).compact}</span>
                          <span className="font-mono text-cyan-200">{formatClockParts(lap.totalMs).compact}</span>
                          <span className="text-[10px] text-slate-400">{lap.at}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 2: DETAILED ANALYTICS ==================== */}
          {studioTab === 'analytics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/25 p-3.5">
                  <div className="text-[10.5px] text-slate-300">Hôm nay / Mục tiêu</div>
                  <div className="text-xl font-black text-emerald-300 mt-0.5">{todayStats.totalMin}/{todayStats.goalMin}p</div>
                  <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${todayStats.goalPct}%` }} />
                  </div>
                </div>
                <div className="rounded-2xl border border-amber-400/35 bg-amber-950/25 p-3.5">
                  <div className="text-[10.5px] text-slate-300">Chuỗi tập trung</div>
                  <div className="text-xl font-black text-amber-300 mt-0.5">🔥 {studyStreak} ngày</div>
                  <div className="text-[10px] text-slate-400 mt-1">{todayStats.sessionsCount} phiên hôm nay</div>
                </div>
                <div className="rounded-2xl border border-cyan-400/35 bg-cyan-950/25 p-3.5">
                  <div className="text-[10.5px] text-slate-300">Điểm tập trung TB</div>
                  <div className="text-xl font-black text-cyan-300 mt-0.5">🎯 {todayStats.avgFocusScore}%</div>
                  <div className="text-[10px] text-slate-400 mt-1">Ít tạm dừng = điểm cao</div>
                </div>
                <div className="rounded-2xl border border-fuchsia-400/35 bg-fuchsia-950/25 p-3.5">
                  <div className="text-[10.5px] text-slate-300">Tổng giờ tích lũy</div>
                  <div className="text-xl font-black text-fuchsia-300 mt-0.5">⏳ {todayStats.lifetimeHours}g</div>
                  <div className="text-[10px] text-slate-400 mt-1">{todayStats.lifetimeSessions} phiên đã lưu</div>
                </div>
              </div>

              {/* 7-Day Telemetry Bar Chart */}
              <div className="rounded-3xl border border-white/15 bg-slate-950/75 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-cyan-300">📈 Biểu Đồ Giờ Học 7 Ngày Gần Nhất</span>
                  <span className="text-slate-400">Mục tiêu: {todayStats.goalMin} phút/ngày</span>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
                  {weekSeries.map((day) => {
                    const hPct = Math.max(6, Math.round((day.minutes / maxWeekMin) * 100));
                    const hitGoal = day.minutes >= todayStats.goalMin;
                    return (
                      <div key={day.dateKey} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[10px] font-black text-slate-300">{day.minutes}p</span>
                        <div className="w-full max-w-[40px] flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t-xl transition-all ${
                              hitGoal
                                ? 'bg-gradient-to-t from-emerald-500 to-cyan-300'
                                : day.isToday
                                  ? 'bg-gradient-to-t from-fuchsia-500 to-pink-300'
                                  : 'bg-gradient-to-t from-indigo-600 to-cyan-500/80'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-black ${day.isToday ? 'text-cyan-300' : 'text-slate-400'}`}>
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Per-Subject Breakdown */}
              <div className="rounded-3xl border border-white/15 bg-slate-950/75 p-4 space-y-2.5">
                <div className="text-xs font-black text-amber-300">📚 Phân Bổ Thời Gian Theo Môn Học</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {subjectBreakdown.map((sub) => (
                    <div key={sub.id} className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-white">{sub.emoji} {sub.label}</span>
                        <span className="text-cyan-200">{formatDurationLabel(sub.seconds)} ({sub.pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(sub.seconds > 0 ? 5 : 0, sub.pct)}%`, backgroundColor: sub.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: HISTORY LOG & 3D SETTINGS ==================== */}
          {studioTab === 'history' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-slate-950/75 p-4 space-y-3.5">
                <div className="text-xs font-black text-cyan-300 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Tùy Chỉnh Đồng Hồ 3D &amp; Mục Tiêu
                </div>

                <label className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300 font-bold">Mục tiêu học mỗi ngày</span>
                    <strong className="text-emerald-300">{settings.dailyGoalMin} phút</strong>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={240}
                    step={5}
                    value={settings.dailyGoalMin}
                    onChange={(e) => updateSettings({ dailyGoalMin: Number(e.target.value) })}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-[10.5px] text-slate-400">Học (phút)</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={settings.focusMin}
                      onChange={(e) => updateSettings({ focusMin: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 font-black text-cyan-200"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10.5px] text-slate-400">Nghỉ ngắn</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={settings.shortBreakMin}
                      onChange={(e) => updateSettings({ shortBreakMin: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 font-black text-emerald-200"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10.5px] text-slate-400">Nghỉ dài</span>
                    <input
                      type="number"
                      min={5}
                      max={90}
                      value={settings.longBreakMin}
                      onChange={(e) => updateSettings({ longBreakMin: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 font-black text-amber-200"
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-300">Giao diện Hologram 3D</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STUDY_CLOCK_SKINS.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => updateSettings({ clockSkin: sk.id })}
                        className={`px-3 py-2 rounded-xl border text-xs font-black text-left cursor-pointer ${
                          settings.clockSkin === sk.id
                            ? 'bg-indigo-500/30 border-cyan-300 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {sk.emoji} {sk.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-slate-950/75 p-4 space-y-2.5">
                <div className="text-xs font-black text-amber-300 uppercase">
                  📜 Nhật Ký Phiên Học Chi Tiết ({timerState.sessions.length} phiên)
                </div>
                {timerState.sessions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Chưa có phiên học nào được lưu. Bấm <strong>▶ Bắt Đầu Học</strong> ở tab Đồng Hồ 3D để ghi nhận phiên đầu tiên nhé!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                    {timerState.sessions.slice(0, 40).map((ses) => {
                      const sub = STUDY_SUBJECTS.find((s) => s.id === ses.subjectId) || STUDY_SUBJECTS[0];
                      return (
                        <div key={ses.id} className="rounded-2xl bg-slate-900 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${sub.badgeCls}`}>
                                {sub.emoji} {sub.short}
                              </span>
                              <span className="font-black text-white">{formatDurationLabel(ses.durationSec)}</span>
                              <span className="text-emerald-300 font-bold">🎯 {ses.focusScore}%</span>
                              <span className="text-amber-300 font-bold">+{ses.starsEarned}⭐</span>
                            </div>
                            <div className="text-[10.5px] text-slate-400 truncate">
                              {ses.dateKey} {ses.label ? `• ${ses.label}` : ''} {ses.lapsCount > 0 ? `• ${ses.lapsCount} chặng` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(ses.id)}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer shrink-0"
                            title="Xóa phiên này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
    </div>
  );
}
