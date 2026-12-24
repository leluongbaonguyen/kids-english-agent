import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  getSectionFolded,
  setSectionFolded,
  SYSTEM_FOLD_BULK_EVENT
} from '../services/systemFoldEngine.js';

const ACCENT_STYLES = {
  amber: {
    border: 'border-amber-400/30',
    headerBg: 'bg-gradient-to-r from-[#1a1533] via-[#17122e] to-[#23152a]',
    badge: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
    btn: 'bg-amber-500/15 hover:bg-amber-500/30 border-amber-400/40 text-amber-200'
  },
  cyan: {
    border: 'border-cyan-400/30',
    headerBg: 'bg-gradient-to-r from-[#111936] via-[#131733] to-[#112438]',
    badge: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200',
    btn: 'bg-cyan-500/15 hover:bg-cyan-500/30 border-cyan-400/40 text-cyan-200'
  },
  emerald: {
    border: 'border-emerald-400/30',
    headerBg: 'bg-gradient-to-r from-[#101c30] via-[#111930] to-[#0e2629]',
    badge: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200',
    btn: 'bg-emerald-500/15 hover:bg-emerald-500/30 border-emerald-400/40 text-emerald-200'
  },
  fuchsia: {
    border: 'border-fuchsia-400/30',
    headerBg: 'bg-gradient-to-r from-[#191338] via-[#1e1338] to-[#281332]',
    badge: 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-200',
    btn: 'bg-fuchsia-500/15 hover:bg-fuchsia-500/30 border-fuchsia-400/40 text-fuchsia-200'
  },
  indigo: {
    border: 'border-indigo-400/30',
    headerBg: 'bg-gradient-to-r from-[#121638] via-[#16173c] to-[#1a153a]',
    badge: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-200',
    btn: 'bg-indigo-500/15 hover:bg-indigo-500/30 border-indigo-400/40 text-indigo-200'
  },
  rose: {
    border: 'border-rose-400/30',
    headerBg: 'bg-gradient-to-r from-[#1d1330] via-[#1a122e] to-[#2b1428]',
    badge: 'bg-rose-500/20 border-rose-400/45 text-rose-200',
    btn: 'bg-rose-500/15 hover:bg-rose-500/30 border-rose-400/40 text-rose-200'
  }
};

/**
 * FoldableSection — Ultra-Crisp, Zero-Blur, Persistent Collapsible Card for the Entire System.
 * Preserves live KPI summary chips even when collapsed and obeys bulk page/global fold commands.
 */
export default function FoldableSection({
  id,
  scope = 'global',
  title,
  subtitle = '',
  icon = null,
  badge = '',
  summaryChips = [],
  accent = 'cyan',
  defaultOpen = true,
  headerRight = null,
  compactHeader = false,
  className = '',
  bodyClassName = '',
  children
}) {
  const [isFolded, setIsFolded] = useState(() => getSectionFolded(id, !defaultOpen));
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.cyan;

  const handleToggle = useCallback(() => {
    setIsFolded((prev) => {
      const next = !prev;
      if (id) setSectionFolded(id, next);
      return next;
    });
  }, [id]);

  // Obey bulk "Thu gọn tất cả / Mở rộng tất cả" broadcasts for this scope or global '*'
  useEffect(() => {
    const onBulk = (ev) => {
      const targetScope = ev?.detail?.scope || '*';
      if (targetScope === '*' || targetScope === scope) {
        const nextFolded = Boolean(ev?.detail?.folded);
        setIsFolded(nextFolded);
        if (id) setSectionFolded(id, nextFolded);
      }
    };
    window.addEventListener(SYSTEM_FOLD_BULK_EVENT, onBulk);
    return () => window.removeEventListener(SYSTEM_FOLD_BULK_EVENT, onBulk);
  }, [id, scope]);

  return (
    <section
      data-fold-section={id || ''}
      data-fold-scope={scope}
      data-folded={isFolded ? 'true' : 'false'}
      className={`cloud-frost-section w-full rounded-[24px] sm:rounded-[28px] border ${theme.border} bg-[#0e1328]/60 overflow-hidden shadow-xl transition-colors ${className}`}
    >
      {/* Crisp Clickable Collapsible Header Bar */}
      <div
        className={`cloud-frost-header ${theme.headerBg} ${
          compactHeader ? 'px-3 py-2' : 'px-3.5 sm:px-4 py-2.5 sm:py-3'
        } flex flex-wrap items-center justify-between gap-2 ${
          isFolded ? '' : 'border-b border-white/10'
        }`}
      >
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={!isFolded}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
        >
          {icon && (
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-950/85 border border-white/15 flex items-center justify-center text-base sm:text-lg shrink-0 group-hover:scale-105 transition-transform">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`${compactHeader ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} font-black text-white font-heading truncate`}>
                {title}
              </h3>
              {badge && (
                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black shrink-0 ${theme.badge}`}>
                  {badge}
                </span>
              )}
            </div>
            {subtitle && !isFolded && (
              <p className="fold-hide-in-compact hidden sm:block text-[11px] text-slate-300/85 truncate mt-0.5">{subtitle}</p>
            )}
            {isFolded && Array.isArray(summaryChips) && summaryChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                {summaryChips.filter(Boolean).slice(0, 4).map((chip, idx) => {
                  const isObj = chip && typeof chip === 'object' && !Array.isArray(chip);
                  const chipText = isObj ? String(chip.label ?? chip.value ?? '') : String(chip);
                  const chipTone = isObj && chip.tone ? chip.tone : 'border-white/10 text-slate-200';
                  return (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded-lg bg-slate-950/90 border text-[10px] font-bold ${chipTone}`}
                    >
                      {chipText}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {!isFolded && headerRight}
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={!isFolded}
            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 cursor-pointer transition shrink-0 ${theme.btn}`}
            title={isFolded ? 'Mở rộng mục này' : 'Gấp gọn mục này'}
          >
            <span>{isFolded ? 'Mở' : 'Gọn'}</span>
            {isFolded ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </div>

      {/* Collapsible Content Body */}
      {!isFolded && (
        <div className={bodyClassName || (compactHeader ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5')}>
          {children}
        </div>
      )}
    </section>
  );
}
