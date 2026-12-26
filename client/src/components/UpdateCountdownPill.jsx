import { memo, useEffect, useState } from 'react';
import { DownloadCloud, X } from 'lucide-react';
import {
  cancelScheduledUpdateWait,
  finishUpdateReloadNow,
  getAppUpdateState,
  subscribeAppUpdate
} from '../services/appUpdateService.js';
import { formatWaitCountdown } from '../constants/updateWaitCatalog.js';

/**
 * UpdateCountdownPill — Non-blocking silky pastel countdown pill shown when Admin selects
 * `silent_banner` mode with 1p / 2p / 10p / 1h / 2h update wait time.
 */
export const UpdateCountdownPill = memo(function UpdateCountdownPill() {
  const [state, setState] = useState(() => getAppUpdateState());

  useEffect(() => subscribeAppUpdate(setState), []);

  if (!state.backgroundCountdown || state.status !== 'updating') {
    return null;
  }

  const pct = Math.max(4, Math.min(100, Math.round(Number(state.progressPct) || 0)));
  const clockText = formatWaitCountdown((Number(state.countdownSec) || 0) * 1000);

  return (
    <div
      data-update-countdown-pill="true"
      className="silk-pill-enter fixed bottom-[calc(env(safe-area-inset-bottom,0px)+82px)] md:bottom-5 right-3 sm:right-5 z-[999915] w-[min(324px,calc(100vw-24px))] rounded-[22px] border border-pink-200/32 p-3.5 text-white space-y-2.5"
      style={{
        background:
          'radial-gradient(circle at 12% 0%, rgba(249,168,212,0.16), transparent 52%), linear-gradient(155deg, rgba(26,20,58,0.96) 0%, rgba(14,19,44,0.97) 100%)'
      }}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/mascots/astral_moon_fox.webp"
            alt="Cáo Mặt Trăng"
            className="w-9 h-9 rounded-2xl object-cover border border-white/70 shrink-0 shadow-md"
          />
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-pink-100 truncate">
              Cập nhật sau {clockText} • {pct}%
            </div>
            <div className="text-[10.5px] text-sky-200/90 truncate">
              {state.customMessage || 'Bạn cứ học tiếp, web sẽ tự làm mới êm ái'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => cancelScheduledUpdateWait()}
          className="silk-btn p-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-slate-300 cursor-pointer shrink-0"
          aria-label="Hủy hẹn giờ cập nhật"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="silk-progress-track w-full h-2.5 rounded-full p-[2px]">
        <div
          className="silk-progress-fill"
          style={{
            transform: `scaleX(${Math.max(0.04, pct / 100)})`,
            transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        />
      </div>

      {state.allowSkipWait !== false && state.readyToReload && (
        <button
          type="button"
          onClick={() => finishUpdateReloadNow()}
          className="silk-btn w-full py-2 rounded-xl bg-gradient-to-r from-sky-300 via-pink-300 to-amber-200 text-slate-950 font-black text-[11px] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
        >
          <DownloadCloud className="w-3.5 h-3.5" /> Cập nhật &amp; vào ngay →
        </button>
      )}
    </div>
  );
});

export default UpdateCountdownPill;
