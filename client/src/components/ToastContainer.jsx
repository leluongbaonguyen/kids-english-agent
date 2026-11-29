import React from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertTriangle, Info, AlertCircle, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  const content = (
    <div
      data-viewport-modal="true"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+74px)] md:top-[116px] left-1/2 -translate-x-1/2 z-[999980] flex flex-col items-center gap-1.5 w-[min(calc(100vw-24px),460px)] pointer-events-none font-sans select-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            onClick={() => onDismiss?.(toast.id)}
            className={`pointer-events-auto cursor-pointer w-fit max-w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-2xl border shadow-2xl backdrop-blur-xl animate-toast-in text-center ${
              isSuccess
                ? 'bg-emerald-950/95 border-emerald-400/60 text-emerald-100'
                : isError
                ? 'bg-rose-950/95 border-rose-400/60 text-rose-100'
                : isWarning
                ? 'bg-amber-950/95 border-amber-400/60 text-amber-100'
                : 'bg-slate-900/95 border-pink-400/50 text-pink-100'
            }`}
          >
            {isSuccess && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
            {isError && <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />}
            {isWarning && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />}
            {!isSuccess && !isError && !isWarning && <Info className="h-4 w-4 text-pink-400 shrink-0" />}

            <span className="text-[11px] sm:text-xs font-bold leading-snug">{toast.message}</span>
            <X className="h-3.5 w-3.5 opacity-60 hover:opacity-100 shrink-0 ml-0.5" />
          </div>
        );
      })}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
