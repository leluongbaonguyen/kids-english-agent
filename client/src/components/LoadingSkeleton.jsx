import { useEffect, useMemo, useRef, useState } from 'react';
import { formatWaitCountdown } from '../constants/updateWaitCatalog.js';
import { acquireSystemLoadingPulse } from '../services/systemPulseState.js';
import {
  AmbientCelestialBackdrop,
  CelestialCardCorners,
  CelestialStarTipIcon,
  SHOWCASE_RING_CIRCUMFERENCE,
  SHOWCASE_RING_RADIUS,
  STAGE_PALETTES,
  StageMilestoneAnimatedIcon,
  UpdateCelestialCenterpiece,
  UpdateHeaderMicroIcon
} from './UpdateCelestialShowcase.jsx';

/**
 * Dual-mode (Cosmic Dark + Soft Daylight Pearl) skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 * v105: Ultra-detailed 8-layer animated celestial centerpiece, 5 bespoke animated SVG milestone icons,
 *       live rAF-tracked comet & progress-tip star, and rich twilight ambient sky (zero backdrop-filter).
 */

const CUTE_WAIT_STAGES = [
  { idx: 0, max: 22, emoji: '🌙', kind: 'vault', label: 'Lưu dữ liệu', title: 'Cất Giữ Dữ Liệu', text: 'Cáo Mặt Trăng đang cất giữ sổ học, điểm thưởng & tiến độ an toàn...' },
  { idx: 1, max: 45, emoji: '☁️', kind: 'refresh', label: 'Làm mới', title: 'Làm Mới Bộ Nhớ', text: 'Đang đồng bộ lớp mây mới & chuẩn bị giao diện siêu nhẹ...' },
  { idx: 2, max: 70, emoji: '🌸', kind: 'clean', label: 'Dọn cache', title: 'Dọn Sạch Cache', text: 'Đang quét bỏ gói cũ, giữ lại bài học & âm thanh sắc nét nhất...' },
  { idx: 3, max: 92, emoji: '✨', kind: 'verify', label: 'Xác thực', title: 'Xác Thực An Toàn', text: 'Sắp xong rồi — nghỉ mắt một nhịp thật êm, hệ thống đang kiểm tra...' },
  { idx: 4, max: 101, emoji: '🎉', kind: 'portal', label: 'Mở cổng', title: 'Mở Cổng 100%', text: 'Hoàn tất 100%! Mở cổng Học Viện siêu mượt ngay đây~' }
];

const COZY_WAIT_TIPS = [
  'Mẹo nhỏ: Nhắm mắt thư giãn 5 giây giúp nhớ từ mới sâu hơn 20%!',
  'Mỗi ngày ôn 10 từ song ngữ đều đặn bằng 1 giờ học dồn cuối tuần.',
  'Cáo Mặt Trăng luôn sao lưu tài khoản & điểm thưởng trước khi làm mới.'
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

const RING_RADIUS = SHOWCASE_RING_RADIUS;
const RING_CIRCUMFERENCE = SHOWCASE_RING_CIRCUMFERENCE;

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
  const barTipWrapRef = useRef(null);
  const connectorFillRef = useRef(null);
  const ringCircleRef = useRef(null);
  const cometGroupRef = useRef(null);
  const satARef = useRef(null);
  const satBRef = useRef(null);
  const pctBadgeRef = useRef(null);
  const pctTextRef = useRef(null);
  const barWrapRef = useRef(null);
  const targetPctRef = useRef(isControlled ? clampPct(progressPct) : 4);
  const currentPctRef = useRef(isControlled ? Math.max(4, clampPct(progressPct)) : 4);
  const startTimeRef = useRef(Date.now());
  const lastStageIdxRef = useRef(0);
  const lastCountdownRef = useRef(durationMs > 0 ? Math.ceil(durationMs / 1000) : null);

  const [stageIdx, setStageIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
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
    const id = window.setInterval(() => {
      setTipIdx((prev) => (prev + 1) % COZY_WAIT_TIPS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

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
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      if (!isControlled) {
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
      const pct = currentPctRef.current;
      const scale = Math.max(0.035, pct / 100);
      const rounded = Math.round(pct);

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
      }
      if (barTipWrapRef.current) {
        barTipWrapRef.current.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
      }
      if (connectorFillRef.current) {
        connectorFillRef.current.style.transform = `scaleX(${Math.max(0.02, pct / 100).toFixed(4)})`;
      }
      if (ringCircleRef.current) {
        ringCircleRef.current.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - pct / 100)).toFixed(2);
      }
      if (cometGroupRef.current) {
        const angle = (pct / 100) * Math.PI * 2 - Math.PI / 2;
        const cx = 120 + RING_RADIUS * Math.cos(angle);
        const cy = 120 + RING_RADIUS * Math.sin(angle);
        cometGroupRef.current.setAttribute('transform', `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
      }
      if (!reduceMotion) {
        if (satARef.current) {
          const thetaA = elapsed * 0.00068;
          const ax = 120 + 108 * Math.cos(thetaA);
          const ay = 120 + 42 * Math.sin(thetaA);
          satARef.current.setAttribute('transform', `translate(${ax.toFixed(2)} ${ay.toFixed(2)})`);
        }
        if (satBRef.current) {
          const thetaB = Math.PI - elapsed * 0.00084;
          const bx = 120 + 106 * Math.cos(thetaB);
          const by = 120 + 38 * Math.sin(thetaB);
          satBRef.current.setAttribute('transform', `translate(${bx.toFixed(2)} ${by.toFixed(2)})`);
        }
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
  const pal = STAGE_PALETTES[Math.min(4, Math.max(0, stageIdx))];
  const initialRounded = Math.round(currentPctRef.current);

  return (
    <div
      data-app-loading-screen="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="silk-modal-backdrop min-h-screen min-h-[100dvh] w-full text-white flex flex-col items-center justify-center p-3.5 sm:p-5 relative overflow-x-hidden overflow-y-auto select-none"
      style={{
        background:
          'radial-gradient(circle at 16% 16%, rgba(244, 114, 182, 0.22), transparent 44%), radial-gradient(circle at 84% 18%, rgba(125, 211, 252, 0.20), transparent 46%), radial-gradient(circle at 50% 88%, rgba(167, 139, 250, 0.22), transparent 50%), linear-gradient(160deg, #090619 0%, #140f35 50%, #0b152a 100%)'
      }}
    >
      <RouteHydrationBar />

      {/* Rich Full-Viewport Animated Celestial Sky Backdrop */}
      <AmbientCelestialBackdrop stageIdx={stageIdx} />

      {/* Silky Velvet Celestial Waiting Card (Zero backdrop-filter) */}
      <div className="silk-wait-card relative z-10 w-full max-w-[432px] sm:max-w-[480px] rounded-[32px] p-4 sm:p-6 flex flex-col items-center text-center gap-3 sm:gap-3.5 overflow-hidden my-auto">
        <CelestialCardCorners color={pal.pillBorder} />

        {/* Top Animated Ribbon Pill */}
        <div
          className="relative z-10 inline-flex items-center gap-2 pl-2 pr-3.5 py-1 rounded-full border text-[11px] sm:text-xs font-black tracking-wide transition-colors duration-300"
          style={{
            background: pal.pillBg,
            borderColor: pal.pillBorder,
            color: pal.pillText
          }}
        >
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-950/55 border border-white/25">
            <UpdateHeaderMicroIcon stageIdx={stageIdx} />
          </span>
          <span className="tabular-nums">
            {displayCountdown !== null && displayCountdown > 0
              ? `Nghỉ nhẹ ${formatWaitCountdown(displayCountdown * 1000)} để tải siêu mượt`
              : displayCountdown === 0
                ? 'Sẵn sàng mở cổng 100% ✨'
                : 'Kids Academy Pro • Không Gian Mượt Êm'}
          </span>
          <span className="w-1.5 h-1.5 rounded-full silk-twinkle-fast" style={{ backgroundColor: pal.accent }} aria-hidden="true" />
        </div>

        {/* 8-Layer Super-Detailed Animated Celestial Centerpiece with Lunar Fox */}
        <UpdateCelestialCenterpiece
          stageIdx={stageIdx}
          mascotSrc="/mascots/astral_moon_fox.webp"
          ringCircleRef={ringCircleRef}
          cometGroupRef={cometGroupRef}
          satARef={satARef}
          satBRef={satBRef}
          pctBadgeRef={pctBadgeRef}
          initialRounded={initialRounded}
        />

        {/* Headings & Animated Stage Story Card */}
        <div className="relative z-10 space-y-2 w-full">
          <div className="text-lg sm:text-[21px] font-black text-white tracking-wide font-heading">
            {message}
          </div>

          <div
            className="w-full rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5 text-left"
            style={{
              background: 'linear-gradient(145deg, rgba(15, 18, 44, 0.72) 0%, rgba(25, 20, 56, 0.78) 100%)',
              borderColor: pal.pillBorder
            }}
          >
            <div
              className="w-9 h-9 rounded-xl border border-white/30 flex items-center justify-center shrink-0"
              style={{ background: pal.pillBg }}
            >
              <StageMilestoneAnimatedIcon kind={stage.kind} state={stageIdx >= 4 ? 'done' : 'active'} size={26} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-black uppercase tracking-wider" style={{ color: pal.accent }}>
                Bước {Math.min(5, stageIdx + 1)}/5 • {stage.title}
              </div>
              <div className="text-[11.5px] sm:text-xs font-semibold text-pink-50/95 leading-snug">
                {stepLabel || stage.text}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-medium text-slate-300/90 leading-relaxed px-1">
            {subMessage}
          </div>
        </div>

        {/* Silky 60fps Candy-Pastel Progress Bar + Traveling Star Tip + 5 Animated Icon Milestones */}
        <div className="relative z-10 w-full space-y-3 pt-0.5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-black px-0.5">
            <span className="text-sky-200 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-300 silk-twinkle-fast" aria-hidden="true" />
              Tiến độ nạp mượt
            </span>
            <span ref={pctTextRef} className="tabular-nums text-amber-200">{initialRounded}% / 100%</span>
          </div>

          <div className="relative w-full">
            <div
              ref={barWrapRef}
              data-app-progress-bar="true"
              role="progressbar"
              aria-label="Tiến độ tải và cập nhật ứng dụng"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={initialRounded}
              className="silk-progress-track w-full h-4 sm:h-[18px] rounded-full p-[3px]"
            >
              <div ref={barFillRef} className="silk-progress-fill" />
            </div>
            {/* Live rAF-driven star comet riding exact leading edge of bar (GPU translate3d only!) */}
            <div className="pointer-events-none absolute inset-x-1 -top-[3px] h-5 overflow-visible" aria-hidden="true">
              <div
                ref={barTipWrapRef}
                className="w-full h-full relative"
                style={{ transform: `translate3d(${initialRounded}%, 0, 0)`, willChange: 'transform' }}
              >
                <span className="absolute -left-2.5 top-0 flex items-center justify-center w-5 h-5">
                  <CelestialStarTipIcon />
                </span>
              </div>
            </div>
          </div>

          {/* 5 Super-Detailed Animated SVG Icon Milestones + Flowing Connector Beam */}
          <div className="relative pt-1.5" data-wait-milestones="true" aria-hidden="true">
            {/* Background & 60fps glowing progress connector behind icons */}
            <div className="pointer-events-none absolute top-[23px] sm:top-[25px] left-[10%] right-[10%] h-[3px] rounded-full bg-white/12 overflow-hidden">
              <div
                ref={connectorFillRef}
                className="w-full h-full rounded-full origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.02, initialRounded / 100)})`,
                  background: 'linear-gradient(90deg, #fcd34d 0%, #38bdf8 30%, #f472b6 62%, #6ee7b7 100%)',
                  willChange: 'transform'
                }}
              />
            </div>

            <div className="relative flex items-start justify-between gap-1">
              {CUTE_WAIT_STAGES.map((m, idx) => {
                const isDone = idx < stageIdx || stageIdx >= 4;
                const isCurrent = idx === stageIdx && stageIdx < 4;
                const iconState = isDone ? 'done' : isCurrent ? 'active' : 'pending';
                const mPal = STAGE_PALETTES[idx];
                return (
                  <div key={m.kind} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center border transition-transform duration-300 ${
                        isCurrent ? 'scale-110' : isDone ? 'scale-100' : 'scale-95'
                      }`}
                      style={{
                        background: isDone
                          ? 'linear-gradient(145deg, rgba(16, 185, 129, 0.28), rgba(6, 78, 59, 0.92))'
                          : isCurrent
                            ? `linear-gradient(145deg, ${mPal.pillBg}, rgba(20, 18, 52, 0.96))`
                            : 'rgba(15, 23, 42, 0.85)',
                        borderColor: isDone
                          ? 'rgba(110, 231, 183, 0.78)'
                          : isCurrent
                            ? mPal.accent
                            : 'rgba(255, 255, 255, 0.14)',
                        boxShadow: isCurrent ? '0 8px 18px rgba(4, 6, 22, 0.5)' : 'none'
                      }}
                    >
                      <StageMilestoneAnimatedIcon kind={m.kind} state={iconState} size={24} />
                    </div>
                    <span
                      className={`text-[9.5px] sm:text-[10px] font-black leading-tight truncate max-w-full transition-colors duration-300 ${
                        isDone ? 'text-emerald-200' : isCurrent ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cozy Rotating Study Tip Pill */}
        <div className="relative z-10 w-full rounded-xl bg-white/[0.04] border border-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-sky-100/90 flex items-center justify-center gap-1.5 min-h-[30px]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0 silk-twinkle-slow" aria-hidden="true">
            <path d="M12 2L14.4 8.6L21 11L14.4 13.4L12 20L9.6 13.4L3 11L9.6 8.6L12 2Z" fill="#fde68a" />
          </svg>
          <span className="truncate sm:whitespace-normal">{COZY_WAIT_TIPS[tipIdx]}</span>
        </div>

        {/* Optional Early Enter Button once safe steps are finished */}
        {typeof onSkipWait === 'function' && canShowSkip && (
          <button
            type="button"
            onClick={onSkipWait}
            className="silk-btn relative z-10 mt-0.5 inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-sky-300 via-pink-200 to-amber-200 text-slate-950 font-black text-xs sm:text-sm border-2 border-white/85 cursor-pointer shadow-lg"
          >
            <span>Vào ngay không cần chờ</span>
            <span className="inline-block silk-arrow-nudge">→</span>
          </button>
        )}
      </div>
    </div>
  );
}
