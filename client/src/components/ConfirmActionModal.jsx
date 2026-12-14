import React from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

/**
 * Branded, accessible confirmation dialog replacing native window.confirm()
 * across AdminDashboardView and UserProfileAuthModal.
 */
export function ConfirmActionModal({
  isOpen,
  title = 'Xác Nhận Thao Tác',
  description = 'Bạn có chắc chắn muốn thực hiện hành động này không?',
  confirmLabel = 'Xác Nhận',
  cancelLabel = 'Hủy Bỏ',
  tone = 'danger', // 'danger' | 'warning' | 'info'
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  const isDanger = tone === 'danger';
  const isWarning = tone === 'warning';

  return (
    <ViewportModalPortal
      onClose={onCancel}
      zIndexClass="z-[1000010]"
      ariaLabel={title}
      backdropClassName="bg-slate-950/85 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-b from-[#131832] via-[#0d1126] to-[#0a0d1d] p-5 sm:p-6 shadow-2xl text-left space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                isDanger
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                  : isWarning
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
              }`}
            >
              {isDanger ? <ShieldAlert className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-white font-heading">{title}</h3>
              <p className="text-[11px] font-bold text-slate-400">Hành động được bảo vệ &amp; ghi nhận Audit Trail</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng hộp thoại xác nhận"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-950/60 border border-white/10 rounded-2xl p-3.5">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-autofocus="true"
            onClick={() => onConfirm?.()}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition shadow-lg ${
              isDanger
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white'
                : isWarning
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950'
                : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}

export default ConfirmActionModal;
