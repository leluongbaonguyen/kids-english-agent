import { useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertTriangle, Info, AlertCircle, Check, X } from 'lucide-react';
import {
  getExamDndState,
  subscribeExamDnd,
  shouldAllowToastInExamDnd
} from '../services/examFocusDndEngine.js';

/**
 * Compacts verbose notification strings cleanly into crisp 1-line app toasts
 * while preserving the core action & value.
 */
export function formatCompactToastMessage(raw = '') {
  const clean = String(raw || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= 86) return clean;
  const firstSentence = clean.split(/[.!]\s+/)[0];
  if (firstSentence && firstSentence.length >= 18 && firstSentence.length <= 86) {
    return firstSentence;
  }
  return `${clean.slice(0, 83).trim()}…`;
}

export function ToastContainer({ toasts, onDismiss }) {
  const [completedIds, setCompletedIds] = useState({});
  const [examDndActive, setExamDndActive] = useState(() => getExamDndState().active);

  useEffect(() => subscribeExamDnd((st) => setExamDndActive(Boolean(st?.active))), []);

  const handleMarkComplete = useCallback(
    (e, toastId) => {
      e?.stopPropagation?.();
      setCompletedIds((prev) => ({ ...prev, [toastId]: true }));
      setTimeout(() => {
        onDismiss?.(toastId);
        setCompletedIds((prev) => {
          if (!prev[toastId]) return prev;
          const next = { ...prev };
          delete next[toastId];
          return next;
        });
      }, 360);
    },
    [onDismiss]
  );

  const visibleToasts = examDndActive
    ? (toasts || []).filter((t) => shouldAllowToastInExamDnd(t))
    : (toasts || []);

  if (!visibleToasts || visibleToasts.length === 0) return null;

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="false"
      data-viewport-modal="true"
      data-compact-toast-stack="true"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+62px)] md:top-[76px] left-1/2 -translate-x-1/2 z-[999980] flex flex-col items-center gap-1.5 w-[min(calc(100vw-20px),440px)] pointer-events-none font-sans select-none"
    >
      {visibleToasts.map((toast) => {
        const isDone = Boolean(completedIds[toast.id]);
        const isSuccess = toast.type === 'success' || isDone;
        const isError = !isDone && toast.type === 'error';
        const isWarning = !isDone && toast.type === 'warning';
        const duration = toast.durationMs || 4200;
        const shortMsg = formatCompactToastMessage(toast.message);

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            data-toast-item="true"
            data-toast-completed={isDone ? 'true' : 'false'}
            className={`relative overflow-hidden pointer-events-auto w-fit max-w-full flex items-center justify-between gap-2 pl-3 pr-2 py-2 rounded-2xl border shadow-xl animate-toast-in text-left transition-all duration-200 ${
              isDone
                ? 'bg-emerald-900/95 border-emerald-300 text-emerald-50 scale-[0.98]'
                : isSuccess
                ? 'bg-[#0b2320]/96 border-emerald-400/55 text-emerald-50'
                : isError
                ? 'bg-[#2a0c18]/96 border-rose-400/60 text-rose-50'
                : isWarning
                ? 'bg-[#2a1d0b]/96 border-amber-400/60 text-amber-50'
                : 'bg-[#150f2b]/96 border-pink-400/55 text-pink-50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isSuccess && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
              {isError && <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />}
              {isWarning && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />}
              {!isSuccess && !isError && !isWarning && <Info className="h-4 w-4 text-pink-300 shrink-0" />}

              <span className="text-[11.5px] sm:text-xs font-bold leading-snug line-clamp-2">
                {isDone ? '✓ Đã hoàn thành!' : shortMsg}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0 pl-1">
              <button
                type="button"
                data-toast-complete-btn="true"
                onClick={(e) => handleMarkComplete(e, toast.id)}
                title="Đánh dấu hoàn thành & đóng thông báo"
                aria-label="Hoàn thành thông báo"
                className={`h-6 px-2 rounded-xl border text-[10px] font-black inline-flex items-center gap-1 cursor-pointer transition active:scale-95 ${
                  isDone
                    ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                    : 'bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border-emerald-300/50 text-emerald-200'
                }`}
              >
                <Check className="h-3 w-3 stroke-[3]" />
                <span className="hidden sm:inline">Xong</span>
              </button>

              <button
                type="button"
                onClick={() => onDismiss?.(toast.id)}
                aria-label="Đóng thông báo"
                className="h-6 w-6 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            <span
              className={`absolute bottom-0 left-0 right-0 h-[2px] animate-toast-progress ${
                isSuccess
                  ? 'bg-emerald-400/85'
                  : isError
                  ? 'bg-rose-400/85'
                  : isWarning
                  ? 'bg-amber-400/85'
                  : 'bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-400'
              }`}
              style={{ '--toast-duration': `${duration}ms` }}
            />
          </div>
        );
      })}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
