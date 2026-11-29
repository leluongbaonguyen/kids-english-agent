import React from 'react';
import { CheckCircle2, AlertTriangle, Info, AlertCircle, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-[calc(env(safe-area-inset-top,0px)+66px)] right-2.5 sm:top-20 sm:right-5 z-[9999] flex flex-col gap-1.5 max-w-[calc(100vw-20px)] sm:max-w-sm w-auto pointer-events-none font-sans select-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            onClick={() => onDismiss?.(toast.id)}
            className={`pointer-events-auto cursor-pointer flex items-center justify-between px-3 py-2 rounded-2xl border shadow-xl backdrop-blur-xl animate-toast-in ${
              isSuccess
                ? 'bg-emerald-950/92 border-emerald-500/50 text-emerald-100'
                : isError
                ? 'bg-rose-950/92 border-rose-500/50 text-rose-100'
                : isWarning
                ? 'bg-amber-950/92 border-amber-500/50 text-amber-100'
                : 'bg-slate-900/95 border-pink-500/40 text-pink-100'
            }`}
          >
            <div className="flex items-center gap-2 pr-1">
              {isSuccess && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
              {isError && <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />}
              {isWarning && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />}
              {!isSuccess && !isError && !isWarning && <Info className="h-4 w-4 text-pink-400 shrink-0" />}

              <span className="text-[11px] font-bold leading-snug">{toast.message}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
