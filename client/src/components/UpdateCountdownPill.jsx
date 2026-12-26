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
 * UpdateCountdownPill — Non-blocking pastel countdown pill shown when Admin selects
 * `silent_banner` mode with 1p / 2p / 10p / 1h / 2h update wait time.
 * Smoothly elevates to the full cute waiting screen in the final 10 seconds.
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
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+82px)] md:bottom-5 right-3 sm:right-5 z-[999915] w-[min(320px,calc(100vw-24px))] rounded-2xl border-2 border-pink-300/60 bg-[#141033]/96 p-3 shadow-2xl text-white space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/mascots/astral_moon_fox.webp"
            alt="Cáo Mặt Trăng"
            className="w-8 h-8 rounded-xl object-cover border border-white/75 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-black text-pink-100 truncate">
              Cập nhật sau {clockText} ({pct}%)
            </div>
            <div className="text-[10px] text-sky-200 truncate">
              {state.customMessage || 'Bạn cứ học tiếp, web sẽ tự làm mới êm ái'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => cancelScheduledUpdateWait()}
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer shrink-0"
          aria-label="Hủy hẹn giờ cập nhật"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-950 border border-white/15 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #38bdf8 0%, #c084fc 40%, #f472b6 75%, #fde047 100%)',
            transition: 'width 250ms linear'
          }}
        />
      </div>

      {state.allowSkipWait !== false && state.readyToReload && (
        <button
          type="button"
          onClick={() => finishUpdateReloadNow()}
          className="w-full py-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-pink-400 to-amber-300 text-slate-950 font-black text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <DownloadCloud className="w-3.5 h-3.5" /> Cập nhật &amp; vào ngay →
        </button>
      )}
    </div>
  );
});

export default UpdateCountdownPill;
