import React from 'react';

/**
 * Pixel-matched skeleton loaders to prevent layout shift (CLS),
 * DOM flooding, and UI breakage while large vocabulary datasets or lazy chunks load.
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
      aria-label="Đang tải dữ liệu từ vựng"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${
            compact ? 'h-[210px]' : 'h-[400px] sm:h-[415px]'
          } rounded-3xl border border-slate-800/80 bg-slate-900/75 p-4 flex flex-col justify-between overflow-hidden`}
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-16 rounded-full bg-slate-800" />
            <div className="h-6 w-16 rounded-xl bg-slate-800" />
          </div>
          <div className="flex flex-col items-center gap-3 my-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-800/90" />
            <div className="h-6 w-32 rounded-xl bg-slate-800" />
            <div className="h-4 w-24 rounded-lg bg-slate-800/70" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
            <div className="h-4 w-20 rounded bg-slate-800" />
            <div className="h-7 w-16 rounded-lg bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardTabSkeleton() {
  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 space-y-4">
      <div className="h-24 sm:h-28 rounded-3xl border border-slate-800/80 bg-slate-900/80 p-4 animate-pulse flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 shrink-0" />
          <div className="space-y-2">
            <div className="h-5 w-48 sm:w-64 rounded-lg bg-slate-800" />
            <div className="h-3.5 w-36 sm:w-52 rounded-lg bg-slate-800/70" />
          </div>
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-slate-800" />
          <div className="h-9 w-24 rounded-xl bg-slate-800" />
        </div>
      </div>
      <VocabGridSkeleton count={8} />
    </div>
  );
}

export function AppShellSkeleton() {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#070a12] flex flex-col items-center p-3 sm:p-6 space-y-5">
      <div className="w-full max-w-6xl h-16 rounded-2xl bg-slate-900/85 border border-slate-800 animate-pulse" />
      <DashboardTabSkeleton />
    </div>
  );
}
