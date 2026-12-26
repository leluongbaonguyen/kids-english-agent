import { useEffect, useMemo, useRef, useState } from 'react';
import { formatWaitCountdown } from '../constants/updateWaitCatalog.js';
import { acquireSystemLoadingPulse } from '../services/systemPulseState.js';

/**
 * Dual-mode (Cosmic Dark + Soft Daylight Pearl) skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 * v96: True 60fps requestAnimationFrame GPU-composited progress glide (scaleX + ring dashoffset),
 *      velvet diagonal shimmer skeletons, and silky zero-blur pastel-cosmic choreography.
 */

const CUTE_WAIT_STAGES = [
  { idx: 0, max: 22, emoji: '🌙', text: 'Cáo Mặt Trăng đang cất giữ sổ học, điểm thưởng & tiến độ...' },
  { idx: 1, max: 45, emoji: '☁️', text: 'Đang dọn lớp mây cũ & làm mới bộ nhớ siêu nhẹ...' },
  { idx: 2, max: 70, emoji: '🌸', text: 'Đang nạp bài học, hình ảnh & âm thanh chuẩn sắc nét...' },
  { idx: 3, max: 92, emoji: '✨', text: 'Sắp xong rồi — nghỉ mắt một nhịp thật êm nhé!' },
  { idx: 4, max: 101, emoji: '🎉', text: 'Hoàn tất 100%! Mở cổng Học Viện siêu mượt ngay đây~' }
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
  useEffect(() => acquireSystemLoadingPulse(), []);
  return (
    <div
      className={`silk-view-enter grid ${
        compact
          ? 'grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3'
          : 'grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'
      } w-full`}
      aria-busy="true"
      aria-label="Đang nạp dữ liệu trang học tập"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${
            compact ? 'h-[144px] sm:h-[180px]' : 'h-[240px] sm:h-[340px]'
          } silk-skeleton-tile rounded-2xl sm:rounded-3xl p-3 sm:p-4 flex flex-col justify-between`}
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-12 sm:w-16 rounded-full bg-white/[0.08]" />
            <div className="h-5 w-10 sm:w-14 rounded-lg bg-white/[0.08]" />
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3 my-auto">
            <div className="w-12 h-12 sm:w-18 sm:h-18 rounded-2xl bg-pink-300/12" />
            <div className="h-4 w-24 sm:w-32 rounded-lg bg-white/[0.09]" />
            <div className="h-3 w-16 sm:w-24 rounded-md bg-white/[0.06]" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
            <div className="h-3.5 w-14 sm:w-20 rounded bg-white/[0.08]" />
            <div className="h-6 w-12 sm:w-16 rounded-lg bg-sky-300/14" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardTabSkeleton({ variant = 'grid' } = {}) {
  useEffect(() => acquireSystemLoadingPulse(), []);
  return (
    <div className="silk-view-enter w-full max-w-7xl mx-auto px-1 sm:px-4 py-2 sm:py-3 space-y-3 sm:space-y-4">
      <RouteHydrationBar />
      <div className="silk-skeleton-tile h-20 sm:h-28 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-pink-300/14 shrink-0" />
          <div className="space-y-2 min-w-0">
            <div className="h-4 sm:h-5 w-40 sm:w-64 rounded-lg bg-white/[0.11]" />
            <div className="h-3 w-28 sm:w-52 rounded-lg bg-white/[0.07]" />
          </div>
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-sky-300/14" />
          <div className="h-9 w-24 rounded-xl bg-pink-300/14" />
        </div>
      </div>

      {variant === 'planner' ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="silk-skeleton-tile h-18 sm:h-20 rounded-2xl px-3.5 sm:px-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-14 sm:h-11 sm:w-16 rounded-xl bg-amber-300/14 shrink-0" />
                <div className="space-y-2 min-w-0">
                  <div className="h-4 w-36 sm:w-44 rounded bg-white/[0.1]" />
                  <div className="h-3 w-24 sm:w-32 rounded bg-white/[0.06]" />
                </div>
              </div>
              <div className="h-8 w-16 sm:w-20 rounded-xl bg-emerald-300/14 shrink-0" />
            </div>
          ))}
        </div>
      ) : (
        <VocabGridSkeleton count={6} compact />
      )}
    </div>
  );
}

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
  const effectiveDuration = durationMs > 0 ? durationMs : 2800;

  // Refs updated directly at 60fps via rAF — zero React re-renders & zero width reflows!
  const barFillRef = useRef(null);
  const ringCircleRef = useRef(null);
  const pctBadgeRef = useRef(null);
  const pctTextRef = useRef(null);
  const barWrapRef = useRef(null);
  const targetPctRef = useRef(isControlled ? clampPct(progressPct) : 4);
  const currentPctRef = useRef(isControlled ? Math.max(4, clampPct(progressPct)) : 4);
  const startTimeRef = useRef(Date.now());
  const lastStageIdxRef = useRef(0);
  const lastCountdownRef = useRef(durationMs > 0 ? Math.ceil(durationMs / 1000) : null);

  const [stageIdx, setStageIdx] = useState(0);
  const [displayCountdown, setDisplayCountdown] = useState(
    typeof countdownSec === 'number' && Number.isFinite(countdownSec)
      ? Math.max(0, Math.ceil(countdownSec))
      : durationMs > 0
        ? Math.ceil(durationMs / 1000)
        : null
  );
  const [canShowSkip, setCanShowSkip] = useState(isControlled ? clampPct(progressPct) >= 90 : false);

  useEffect(() => acquireSystemLoadingPulse(), []);

  useEffect(() => {
    if (isControlled) {
      targetPctRef.current = clampPct(progressPct);
    }
  }, [isControlled, progressPct]);

  useEffect(() => {
    if (typeof countdownSec === 'number' && Number.isFinite(countdownSec)) {
      const next = Math.max(0, Math.ceil(countdownSec));
      if (next !== lastCountdownRef.current) {
        lastCountdownRef.current = next;
        setDisplayCountdown(next);
      }
    }
  }, [countdownSec]);

  useEffect(() => {
    startTimeRef.current = Date.now();
    let rafId = 0;

    const tick = () => {
      if (!isControlled) {
        const elapsed = Date.now() - startTimeRef.current;
        const ratio = Math.min(1, elapsed / effectiveDuration);
        const eased = 1 - Math.pow(1 - ratio, 2.35);
        const ceiling = durationMs > 0 ? 100 : 96;
        targetPctRef.current = Math.max(4, eased * ceiling);
        if (durationMs > 0) {
          const cd = Math.max(0, Math.ceil((effectiveDuration - elapsed) / 1000));
          if (cd !== lastCountdownRef.current) {
            lastCountdownRef.current = cd;
            setDisplayCountdown(cd);
          }
        }
      }

      // Exponential damping gives silky smooth velocity with ZERO stair-stepping
      const diff = targetPctRef.current - currentPctRef.current;
      const next = Math.abs(diff) < 0.08 ? targetPctRef.current : currentPctRef.current + diff * 0.11;
      currentPctRef.current = Math.max(0, Math.min(100, next));
      const scale = Math.max(0.035, currentPctRef.current / 100);
      const rounded = Math.round(currentPctRef.current);

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
      }
      if (ringCircleRef.current) {
        ringCircleRef.current.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - currentPctRef.current / 100)).toFixed(2);
      }
      if (pctBadgeRef.current) pctBadgeRef.current.textContent = `${rounded}%`;
      if (pctTextRef.current) pctTextRef.current.textContent = `${rounded}% / 100%`;
      if (barWrapRef.current) barWrapRef.current.setAttribute('aria-valuenow', String(rounded));

      const sIdx = getCuteStage(rounded).idx;
      if (sIdx !== lastStageIdxRef.current) {
        lastStageIdxRef.current = sIdx;
        setStageIdx(sIdx);
      }
      if (rounded >= 90) {
        setCanShowSkip(true);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isControlled, durationMs, effectiveDuration]);

  const stage = useMemo(() => CUTE_WAIT_STAGES[stageIdx] || CUTE_WAIT_STAGES[0], [stageIdx]);
  const initialRounded = Math.round(currentPctRef.current);

  return (
    <div
      data-app-loading-screen="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="silk-modal-backdrop min-h-screen min-h-[100dvh] w-full text-white flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 18% 18%, rgba(244, 114, 182, 0.2), transparent 44%), radial-gradient(circle at 82% 20%, rgba(125, 211, 252, 0.18), transparent 46%), radial-gradient(circle at 52% 88%, rgba(167, 139, 250, 0.18), transparent 48%), linear-gradient(160deg, #0b071c 0%, #141033 52%, #0c1428 100%)'
      }}
    >
      <RouteHydrationBar />

      {/* Gentle slow-floating ambient stickers — pure GPU transform */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <span className="silk-float-soft absolute top-[14%] left-[12%] text-lg sm:text-2xl opacity-75">🌸</span>
        <span className="silk-float-soft-alt absolute top-[18%] right-[14%] text-base sm:text-xl opacity-80">☁️</span>
        <span className="silk-float-soft-alt absolute bottom-[18%] left-[16%] text-base sm:text-xl opacity-75">✨</span>
        <span className="silk-float-soft absolute bottom-[20%] right-[12%] text-lg sm:text-2xl opacity-75">🌙</span>
        <span className="absolute top-[48%] left-[8%] w-2 h-2 rounded-full bg-pink-300/55" />
        <span className="absolute top-[42%] right-[9%] w-2 h-2 rounded-full bg-sky-300/55" />
        <span className="absolute top-[72%] left-[44%] w-1.5 h-1.5 rounded-full bg-amber-200/65" />
      </div>

      {/* Silky Velvet Pastel-Cosmic Waiting Card (Zero backdrop-filter) */}
      <div className="silk-wait-card relative z-10 w-full max-w-sm sm:max-w-md rounded-[30px] p-6 sm:p-7 flex flex-col items-center text-center gap-4">
        {/* Top Cute Ribbon Pill */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pink-300/12 border border-pink-200/28 text-[11px] font-black text-pink-100 tracking-wide">
          <span>{stage.emoji}</span>
          <span>
            {displayCountdown !== null && displayCountdown > 0
              ? `Nghỉ nhẹ ${formatWaitCountdown(displayCountdown * 1000)} để tải siêu mượt`
              : displayCountdown === 0
                ? 'Sẵn sàng mở cổng 100%'
                : 'Kids Academy Pro • Không Gian Mượt Êm'}
          </span>
        </div>

        {/* Mascot Fox Cradle with Breathing Aura & 60fps SVG Progress Ring */}
        <div className="relative w-30 h-30 flex items-center justify-center">
          <div
            className="silk-mascot-halo pointer-events-none absolute -inset-2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(249,168,212,0.3) 0%, rgba(125,211,252,0.16) 50%, transparent 72%)'
            }}
            aria-hidden="true"
          />
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
            <defs>
              <linearGradient id="kidsCuteRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="48%" stopColor="#f9a8d4" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <circle cx="54" cy="54" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6.5" />
            <circle
              ref={ringCircleRef}
              cx="54"
              cy="54"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#kidsCuteRingGrad)"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - initialRounded / 100)}
            />
          </svg>

          <div
            className="relative w-21 h-21 rounded-[26px] overflow-hidden border border-white/70"
            style={{
              background: 'linear-gradient(145deg, #fbcfe8 0%, #c4b5fd 52%, #bae6fd 100%)',
              boxShadow: '0 12px 28px rgba(10, 14, 34, 0.5), inset 0 1px 0 rgba(255,255,255,0.75)'
            }}
          >
            <img
              src="/mascots/astral_moon_fox.webp"
              alt="Cáo Mặt Trăng Kids Academy"
              className="w-full h-full object-cover"
            />
          </div>

          <span
            ref={pctBadgeRef}
            className="absolute -bottom-0.5 right-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-300 via-rose-200 to-amber-200 text-slate-950 font-black text-[11px] tabular-nums border border-white/85 shadow-md"
            aria-hidden="true"
          >
            {initialRounded}%
          </span>
        </div>

        {/* Headings */}
        <div className="space-y-1.5 w-full">
          <div className="text-base sm:text-lg font-black text-white tracking-wide">
            {message}
          </div>
          <div className="text-xs font-semibold text-pink-100/92 leading-relaxed transition-opacity duration-300">
            {stepLabel || stage.text}
          </div>
          <div className="text-[11px] font-medium text-slate-300/90 leading-relaxed">
            {subMessage}
          </div>
        </div>

        {/* Silky 60fps 0% -> 100% Candy-Pastel Progress Bar (scaleX GPU-only!) */}
        <div className="w-full space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-[11px] font-black">
            <span className="text-sky-200">Tiến độ nạp mượt</span>
            <span ref={pctTextRef} className="tabular-nums text-amber-200">{initialRounded}% / 100%</span>
          </div>
          <div
            ref={barWrapRef}
            data-app-progress-bar="true"
            role="progressbar"
            aria-label="Tiến độ tải và cập nhật ứng dụng"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={initialRounded}
            className="silk-progress-track w-full h-4 rounded-full p-[3px]"
          >
            <div ref={barFillRef} className="silk-progress-fill" />
          </div>

          {/* 5 Cute Milestone Dots */}
          <div className="flex items-center justify-between px-1 pt-0.5" aria-hidden="true">
            {['Lưu dữ liệu', 'Làm mới', 'Dọn cache', 'Xác thực', 'Mở cổng'].map((label, idx) => {
              const active = idx < stageIdx || stageIdx >= 4;
              const current = idx === stageIdx && stageIdx < 4;
              return (
                <div key={label} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full border transition-all duration-300 ${
                      active
                        ? 'bg-emerald-300 border-white scale-105'
                        : current
                          ? 'bg-pink-300 border-white scale-125'
                          : 'bg-white/12 border-white/20'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-bold truncate max-w-full transition-colors duration-300 ${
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
        {typeof onSkipWait === 'function' && canShowSkip && (
          <button
            type="button"
            onClick={onSkipWait}
            className="silk-btn mt-1 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-300 via-pink-300 to-amber-200 text-slate-950 font-black text-xs sm:text-sm border border-white/80 cursor-pointer shadow-lg"
          >
            Vào ngay không cần chờ →
          </button>
        )}
      </div>
    </div>
  );
}
