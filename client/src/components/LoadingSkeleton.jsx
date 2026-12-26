import { useEffect, useMemo, useRef, useState } from 'react';
import { formatWaitCountdown } from '../constants/updateWaitCatalog.js';

/**
 * Dual-mode (Cosmic Dark + Soft Daylight Pearl) skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 * v94: Super-cute pastel-cosmic waiting screen with smooth 0% -> 100% progress bar & calm 10s rest rhythm.
 */

const CUTE_WAIT_STAGES = [
  { max: 22, emoji: '🌙', text: 'Cáo Mặt Trăng đang cất giữ sổ học, điểm thưởng & tiến độ...' },
  { max: 45, emoji: '☁️', text: 'Đang dọn lớp mây cũ & làm mới bộ nhớ siêu nhẹ...' },
  { max: 70, emoji: '🌸', text: 'Đang nạp bài học, hình ảnh & âm thanh chuẩn sắc nét...' },
  { max: 92, emoji: '✨', text: 'Sắp xong rồi — nghỉ mắt một nhịp thật êm nhé!' },
  { max: 101, emoji: '🎉', text: 'Hoàn tất 100%! Mở cổng Học Viện siêu mượt ngay đây~' }
];

function getCuteStage(pct) {
  return CUTE_WAIT_STAGES.find((s) => pct < s.max) || CUTE_WAIT_STAGES[CUTE_WAIT_STAGES.length - 1];
}

function clampPct(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

export function RouteHydrationBar() {
  return (
    <div
      className="fixed top-0 inset-x-0 z-[99990] h-[2.5px] overflow-hidden bg-transparent pointer-events-none"
      aria-hidden="true"
    >
      <div className="route-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300" />
    </div>
  );
}

export function VocabGridSkeleton({ count = 6, compact = false }) {
  return (
    <div
      className={`grid ${
        compact
          ? 'grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3'
          : 'grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'
      } w-full animate-pulse`}
      aria-busy="true"
      aria-label="Đang nạp dữ liệu trang học tập"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${
            compact ? 'h-[144px] sm:h-[180px]' : 'h-[240px] sm:h-[340px]'
          } studio-surface rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/80 p-3 sm:p-4 flex flex-col justify-between overflow-hidden shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-12 sm:w-16 rounded-full bg-white/10" />
            <div className="h-5 w-10 sm:w-14 rounded-lg bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3 my-auto">
            <div className="w-12 h-12 sm:w-18 sm:h-18 rounded-2xl bg-indigo-500/20" />
            <div className="h-4 w-24 sm:w-32 rounded-lg bg-white/10" />
            <div className="h-3 w-16 sm:w-24 rounded-md bg-white/[0.07]" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="h-3.5 w-14 sm:w-20 rounded bg-white/10" />
            <div className="h-6 w-12 sm:w-16 rounded-lg bg-cyan-500/20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardTabSkeleton({ variant = 'grid' } = {}) {
  return (
    <div className="w-full max-w-7xl mx-auto px-1 sm:px-4 py-2 sm:py-3 space-y-3 sm:space-y-4">
      <RouteHydrationBar />
      <div className="studio-surface h-20 sm:h-28 rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/85 p-3.5 sm:p-4 animate-pulse flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-indigo-500/20 shrink-0" />
          <div className="space-y-2 min-w-0">
            <div className="h-4 sm:h-5 w-40 sm:w-64 rounded-lg bg-white/15" />
            <div className="h-3 w-28 sm:w-52 rounded-lg bg-white/10" />
          </div>
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-cyan-500/20" />
          <div className="h-9 w-24 rounded-xl bg-pink-500/20" />
        </div>
      </div>

      {variant === 'planner' ? (
        <div className="space-y-2 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="studio-surface h-18 sm:h-20 rounded-2xl border border-white/10 bg-slate-900/80 px-3.5 sm:px-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-14 sm:h-11 sm:w-16 rounded-xl bg-amber-500/20 shrink-0" />
                <div className="space-y-2 min-w-0">
                  <div className="h-4 w-36 sm:w-44 rounded bg-white/15" />
                  <div className="h-3 w-24 sm:w-32 rounded bg-white/10" />
                </div>
              </div>
              <div className="h-8 w-16 sm:w-20 rounded-xl bg-emerald-500/20 shrink-0" />
            </div>
          ))}
        </div>
      ) : (
        <VocabGridSkeleton count={6} compact />
      )}
    </div>
  );
}

export function AppShellSkeleton({
  message = 'Đang mở Kids Academy Pro...',
  subMessage = 'Đang khôi phục đúng bài học & không gian học tập của bạn...',
  progressPct = null,
  countdownSec = null,
  durationMs = 0,
  stepLabel = '',
  onSkipWait = null
} = {}) {
  const isControlled = typeof progressPct === 'number' && Number.isFinite(progressPct);
  const startTimeRef = useRef(Date.now());
  const effectiveDuration = durationMs > 0 ? durationMs : 2800;

  const [autoPct, setAutoPct] = useState(isControlled ? clampPct(progressPct) : 6);
  const [autoCountdown, setAutoCountdown] = useState(
    durationMs > 0 ? Math.ceil(durationMs / 1000) : null
  );

  useEffect(() => {
    if (isControlled) return undefined;
    startTimeRef.current = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const ratio = Math.min(1, elapsed / effectiveDuration);
      // Smooth ease-out curve so the bar feels gentle, alive, and never stuck
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const ceiling = durationMs > 0 ? 100 : 96;
      const next = Math.max(6, Math.round(eased * ceiling));
      setAutoPct(next);
      if (durationMs > 0) {
        setAutoCountdown(Math.max(0, Math.ceil((effectiveDuration - elapsed) / 1000)));
      }
      if (ratio >= 1) {
        clearInterval(timer);
      }
    }, 120);
    return () => clearInterval(timer);
  }, [isControlled, durationMs, effectiveDuration]);

  const displayPct = isControlled ? clampPct(progressPct) : autoPct;
  const roundedPct = Math.round(displayPct);
  const displayCountdown =
    typeof countdownSec === 'number' && Number.isFinite(countdownSec)
      ? Math.max(0, Math.ceil(countdownSec))
      : autoCountdown;

  const stage = useMemo(() => getCuteStage(roundedPct), [roundedPct]);
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - displayPct / 100);
  const completedDots = roundedPct >= 98 ? 5 : Math.min(4, Math.floor(roundedPct / 22));

  return (
    <div
      data-app-loading-screen="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-screen min-h-[100dvh] w-full text-white flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 18% 16%, rgba(244, 114, 182, 0.24), transparent 44%), radial-gradient(circle at 82% 20%, rgba(125, 211, 252, 0.22), transparent 46%), radial-gradient(circle at 52% 88%, rgba(167, 139, 250, 0.22), transparent 48%), linear-gradient(160deg, #0b071c 0%, #141033 52%, #0c1428 100%)'
      }}
    >
      <RouteHydrationBar />

      {/* Gentle static ambient sparkle dots — zero GPU blur, zero layout thrash */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute top-[14%] left-[12%] text-lg sm:text-xl opacity-70">🌸</span>
        <span className="absolute top-[18%] right-[14%] text-base sm:text-lg opacity-75">☁️</span>
        <span className="absolute bottom-[18%] left-[16%] text-base sm:text-lg opacity-70">✨</span>
        <span className="absolute bottom-[20%] right-[12%] text-lg sm:text-xl opacity-70">🌙</span>
        <span className="absolute top-[48%] left-[8%] w-2 h-2 rounded-full bg-pink-300/60" />
        <span className="absolute top-[42%] right-[9%] w-2 h-2 rounded-full bg-sky-300/60" />
        <span className="absolute top-[72%] left-[44%] w-1.5 h-1.5 rounded-full bg-amber-200/70" />
      </div>

      {/* Super-Cute Pastel-Cosmic Waiting Card (Zero backdrop-filter) */}
      <div
        className="relative z-10 w-full max-w-sm sm:max-w-md rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center gap-4 border-2 border-pink-200/35"
        style={{
          background:
            'linear-gradient(165deg, rgba(28, 20, 62, 0.96) 0%, rgba(16, 17, 46, 0.96) 54%, rgba(14, 24, 52, 0.96) 100%)',
          boxShadow:
            '0 22px 54px rgba(5, 3, 20, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.28)'
        }}
      >
        {/* Top Cute Ribbon Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-400/15 border border-pink-200/35 text-[11px] font-black text-pink-100 tracking-wide">
          <span>{stage.emoji}</span>
          <span>
            {displayCountdown !== null && displayCountdown > 0
              ? `Nghỉ nhẹ ${formatWaitCountdown(displayCountdown * 1000)} để tải siêu mượt`
              : displayCountdown === 0
                ? 'Sẵn sàng mở cổng 100%'
                : 'Kids Academy Pro • Không Gian Mượt Êm'}
          </span>
        </div>

        {/* Mascot Fox Cradle with Smooth SVG Circular Progress Ring */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
            <defs>
              <linearGradient id="kidsCuteRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="52%" stopColor="#f9a8d4" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <circle
              cx="54"
              cy="54"
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="7"
            />
            <circle
              cx="54"
              cy="54"
              r={ringRadius}
              fill="none"
              stroke="url(#kidsCuteRingGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              style={{ transition: 'stroke-dashoffset 220ms linear' }}
            />
          </svg>

          <div
            className="w-20 h-20 rounded-[24px] overflow-hidden border-2 border-white/85"
            style={{
              background: 'linear-gradient(145deg, #f9a8d4 0%, #c4b5fd 52%, #7dd3fc 100%)',
              boxShadow: '0 10px 24px rgba(15, 23, 42, 0.45)'
            }}
          >
            <img
              src="/mascots/astral_moon_fox.webp"
              alt="Cáo Mặt Trăng Kids Academy"
              className="w-full h-full object-cover"
            />
          </div>

          <span
            className="absolute -bottom-1 right-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-400 to-amber-300 text-slate-950 font-black text-[11px] tabular-nums border border-white/80"
            aria-hidden="true"
          >
            {roundedPct}%
          </span>
        </div>

        {/* Headings */}
        <div className="space-y-1.5 w-full">
          <div className="text-base sm:text-lg font-black text-white tracking-wide">
            {message}
          </div>
          <div className="text-xs font-semibold text-pink-100/90 leading-relaxed">
            {stepLabel || stage.text}
          </div>
          <div className="text-[11px] font-medium text-slate-300 leading-relaxed">
            {subMessage}
          </div>
        </div>

        {/* Smooth 0% -> 100% Candy-Pastel Progress Bar */}
        <div className="w-full space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] font-black">
            <span className="text-sky-200">Tiến độ nạp mượt</span>
            <span className="tabular-nums text-amber-200">{roundedPct}% / 100%</span>
          </div>
          <div
            data-app-progress-bar="true"
            role="progressbar"
            aria-label="Tiến độ tải và cập nhật ứng dụng"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roundedPct}
            className="w-full h-4 rounded-full bg-slate-950/85 border border-white/20 p-[3px] overflow-hidden"
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(4, displayPct)}%`,
                background:
                  'linear-gradient(90deg, #38bdf8 0%, #c084fc 38%, #f472b6 72%, #fde047 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.45)',
                transition: 'width 200ms linear'
              }}
            />
          </div>

          {/* 5 Cute Milestone Dots */}
          <div className="flex items-center justify-between px-1 pt-0.5" aria-hidden="true">
            {['Lưu dữ liệu', 'Làm mới', 'Dọn cache', 'Xác thực', 'Mở cổng'].map((label, idx) => {
              const active = idx < completedDots;
              const current = idx === completedDots && roundedPct < 100;
              return (
                <div key={label} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full border transition-colors duration-200 ${
                      active
                        ? 'bg-emerald-300 border-white'
                        : current
                          ? 'bg-pink-300 border-white'
                          : 'bg-white/15 border-white/25'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-bold truncate max-w-full ${
                      active ? 'text-emerald-200' : current ? 'text-pink-100' : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Early Enter Button once safe steps are finished */}
        {typeof onSkipWait === 'function' && roundedPct >= 90 && (
          <button
            type="button"
            onClick={onSkipWait}
            className="mt-1 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-400 via-pink-400 to-amber-300 text-slate-950 font-black text-xs sm:text-sm border border-white/80 cursor-pointer hover:brightness-105 transition-[filter]"
          >
            Vào ngay không cần chờ →
          </button>
        )}
      </div>
    </div>
  );
}
