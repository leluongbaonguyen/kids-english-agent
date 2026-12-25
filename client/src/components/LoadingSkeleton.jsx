/**
 * Pixel-matched Candy-Glass skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 * Includes a razor-thin top route hydration shimmer bar for native-app feel on mobile & desktop.
 */
export function RouteHydrationBar() {
  return (
    <div
      className="fixed top-0 inset-x-0 z-[99990] h-[2.5px] overflow-hidden bg-transparent pointer-events-none"
      aria-hidden="true"
    >
      <div className="route-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 shadow-[0_0_12px_rgba(244,114,182,0.85)]" />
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
          } rounded-2xl sm:rounded-3xl border border-pink-300/15 bg-gradient-to-br from-[#191334]/80 via-[#121633]/80 to-[#0e122b]/80 p-3 sm:p-4 flex flex-col justify-between overflow-hidden`}
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-12 sm:w-16 rounded-full bg-white/10" />
            <div className="h-5 w-10 sm:w-14 rounded-lg bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3 my-auto">
            <div className="w-12 h-12 sm:w-18 sm:h-18 rounded-2xl bg-pink-400/15" />
            <div className="h-4 w-24 sm:w-32 rounded-lg bg-white/10" />
            <div className="h-3 w-16 sm:w-24 rounded-md bg-white/10" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="h-3.5 w-14 sm:w-20 rounded bg-white/10" />
            <div className="h-6 w-12 sm:w-16 rounded-lg bg-cyan-400/15" />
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
      <div className="h-20 sm:h-28 rounded-2xl sm:rounded-3xl border border-pink-300/20 bg-gradient-to-r from-[#191334]/85 via-[#151838]/85 to-[#101734]/85 p-3.5 sm:p-4 animate-pulse flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-pink-400/20 shrink-0" />
          <div className="space-y-2 min-w-0">
            <div className="h-4 sm:h-5 w-40 sm:w-64 rounded-lg bg-white/15" />
            <div className="h-3 w-28 sm:w-52 rounded-lg bg-white/10" />
          </div>
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-cyan-400/15" />
          <div className="h-9 w-24 rounded-xl bg-pink-400/15" />
        </div>
      </div>

      {variant === 'planner' ? (
        <div className="space-y-2 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-18 sm:h-20 rounded-2xl border border-pink-300/15 bg-[#151332]/80 px-3.5 sm:px-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-14 sm:h-11 sm:w-16 rounded-xl bg-amber-400/15 shrink-0" />
                <div className="space-y-2 min-w-0">
                  <div className="h-4 w-36 sm:w-44 rounded bg-white/15" />
                  <div className="h-3 w-24 sm:w-32 rounded bg-white/10" />
                </div>
              </div>
              <div className="h-8 w-16 sm:w-20 rounded-xl bg-emerald-400/15 shrink-0" />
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
  message = 'Đang tải Kids Academy Pro...',
  subMessage = 'Đang khôi phục đúng bài học & giữ nguyên phiên của bạn...'
} = {}) {
  return (
    <div
      data-app-loading-screen="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-screen min-h-[100dvh] w-full bg-[#070a12] text-slate-100 flex flex-col items-center justify-center p-5 relative overflow-hidden select-none"
    >
      <RouteHydrationBar />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 28%, rgba(56, 189, 248, 0.14), transparent 52%), radial-gradient(circle at 50% 76%, rgba(244, 114, 182, 0.10), transparent 54%)'
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xs sm:max-w-sm flex flex-col items-center text-center gap-4">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-cyan-400/20 border-t-cyan-400 border-r-pink-400 animate-spin" />
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.65)] bg-slate-900">
            <img
              src="/icons/icon-192.png"
              alt="Kids Academy Pro"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-sm sm:text-base font-black text-white tracking-wide">
            {message}
          </div>
          <div className="text-xs font-medium text-slate-400 leading-relaxed">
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
