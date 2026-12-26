/**
 * Dual-mode (Cosmic Dark + Soft Daylight Pearl) skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 */
export function RouteHydrationBar() {
  return (
    <div
      className="fixed top-0 inset-x-0 z-[99990] h-[2.5px] overflow-hidden bg-transparent pointer-events-none"
      aria-hidden="true"
    >
      <div className="route-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 shadow-[0_0_12px_rgba(244,114,182,0.55)]" />
    </div>
  );
}

export function VocabGridSkeleton({ count = 6, compact = false }) {
  return (
    <div
      className={`grid ${
        compact
          ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3'
          : 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4'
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
  subMessage = 'Đang khôi phục đúng bài học & không gian học tập của bạn...'
} = {}) {
  return (
    <div
      data-app-loading-screen="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-screen min-h-[100dvh] w-full bg-[#0b071c] text-white flex flex-col items-center justify-center p-5 relative overflow-hidden select-none"
    >
      <RouteHydrationBar />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 26% 24%, rgba(167, 139, 250, 0.18), transparent 48%), radial-gradient(circle at 76% 74%, rgba(125, 211, 252, 0.18), transparent 52%)'
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xs sm:max-w-sm flex flex-col items-center text-center gap-4">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-indigo-400/25 border-t-indigo-400 border-r-pink-400 animate-spin" />
          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/85 shadow-[0_10px_28px_rgba(79,70,229,0.28)]">
            <img
              src="/mascots/astral_moon_fox.webp"
              alt="Kids Academy Pro"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-sm sm:text-base font-black text-white tracking-wide">
            {message}
          </div>
          <div className="text-xs font-medium text-slate-300 leading-relaxed">
            {subMessage}
          </div>
        </div>
        <div className="w-44 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div className="route-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300" />
        </div>
      </div>
    </div>
  );
}
