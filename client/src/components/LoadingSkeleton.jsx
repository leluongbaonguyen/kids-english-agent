import React from 'react';

/**
 * Pixel-matched Candy-Glass skeleton loaders (max-w-7xl) eliminating horizontal CLS
 * across vocabulary grids, Daily Planner, and full app bootstrap.
 */
export function VocabGridSkeleton({ count = 8, compact = false }) {
  return (
    <div
      className={`grid ${
        compact
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
      } w-full animate-pulse`}
      aria-busy="true"
      aria-label="Đang tải dữ liệu học tập"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${
            compact ? 'h-[190px]' : 'h-[320px] sm:h-[360px]'
          } rounded-3xl border border-pink-300/15 bg-gradient-to-br from-[#191334]/80 via-[#121633]/80 to-[#0e122b]/80 p-4 flex flex-col justify-between overflow-hidden`}
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-16 rounded-full bg-white/10" />
            <div className="h-6 w-16 rounded-xl bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-3 my-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-pink-400/15" />
            <div className="h-5 w-32 rounded-xl bg-white/10" />
            <div className="h-3.5 w-24 rounded-lg bg-white/10" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="h-4 w-20 rounded bg-white/10" />
            <div className="h-7 w-16 rounded-lg bg-cyan-400/15" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardTabSkeleton({ variant = 'grid' } = {}) {
  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-3 space-y-4">
      <div className="h-24 sm:h-28 rounded-3xl border border-pink-300/20 bg-gradient-to-r from-[#191334]/85 via-[#151838]/85 to-[#101734]/85 p-4 animate-pulse flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-pink-400/20 shrink-0" />
          <div className="space-y-2">
            <div className="h-5 w-48 sm:w-64 rounded-lg bg-white/15" />
            <div className="h-3.5 w-36 sm:w-52 rounded-lg bg-white/10" />
          </div>
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-cyan-400/15" />
          <div className="h-9 w-24 rounded-xl bg-pink-400/15" />
        </div>
      </div>

      {variant === 'planner' ? (
        <div className="space-y-2.5 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl border border-pink-300/15 bg-[#151332]/80 px-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-16 rounded-xl bg-amber-400/15" />
                <div className="space-y-2">
                  <div className="h-4 w-44 rounded bg-white/15" />
                  <div className="h-3 w-32 rounded bg-white/10" />
                </div>
              </div>
              <div className="h-8 w-20 rounded-xl bg-emerald-400/15" />
            </div>
          ))}
        </div>
      ) : (
        <VocabGridSkeleton count={8} compact />
      )}
    </div>
  );
}

export function AppShellSkeleton() {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#070a12] flex flex-col items-center p-3 sm:p-6 space-y-5">
      <div className="w-full max-w-7xl h-16 rounded-3xl bg-[#16102b]/85 border border-pink-300/20 animate-pulse" />
      <DashboardTabSkeleton />
    </div>
  );
}
