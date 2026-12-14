import React from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertTriangle, Info, AlertCircle, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="false"
      data-viewport-modal="true"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+76px)] md:top-[128px] left-1/2 -translate-x-1/2 z-[999980] flex flex-col items-center gap-2 w-[min(calc(100vw-24px),480px)] pointer-events-none font-sans select-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';
        const duration = toast.durationMs || 4200;

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            onClick={() => onDismiss?.(toast.id)}
            className={`relative overflow-hidden pointer-events-auto cursor-pointer w-fit max-w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl border shadow-2xl backdrop-blur-xl animate-toast-in text-left ${
              isSuccess
                ? 'bg-emerald-950/95 border-emerald-400/60 text-emerald-50'
                : isError
                ? 'bg-rose-950/95 border-rose-400/60 text-rose-50'
                : isWarning
                ? 'bg-amber-950/95 border-amber-400/60 text-amber-50'
                : 'bg-[#12162f]/95 border-pink-400/55 text-pink-50'
            }`}
          >
            {isSuccess && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
            {isError && <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />}
            {isWarning && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />}
            {!isSuccess && !isError && !isWarning && <Info className="h-4 w-4 text-pink-300 shrink-0" />}

            <span className="text-[11.5px] sm:text-xs font-bold leading-snug">{toast.message}</span>
            <X className="h-3.5 w-3.5 opacity-60 hover:opacity-100 shrink-0 ml-0.5" />

            <span
              className={`absolute bottom-0 left-0 right-0 h-[2.5px] animate-toast-progress ${
                isSuccess
                  ? 'bg-emerald-400/80'
                  : isError
                  ? 'bg-rose-400/80'
                  : isWarning
                  ? 'bg-amber-400/80'
                  : 'bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400'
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
