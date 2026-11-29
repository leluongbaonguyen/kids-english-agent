import React from 'react';
import { Lock, Unlock, Clock, Maximize, Minimize, ShieldCheck } from 'lucide-react';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

export default function ChildLockFloatingBadge() {
  const {
    isChildLocked,
    lockedTarget,
    sessionMinutes,
    requestUnlock,
    isFullscreen,
    enterFullscreen,
    exitFullscreen
  } = useChildLock();

  if (!isChildLocked) return null;

  const handleToggleFullscreen = () => {
    if (!isFullscreen) {
      enterFullscreen();
    } else {
      requestUnlock(() => exitFullscreen(), 'Xác thực phụ huynh để thoát Toàn Màn Hình');
    }
  };

  return (
    <aside 
      aria-label="Khóa Trẻ Em Đang Hoạt Động"
      className="fixed top-[max(env(safe-area-inset-top,0px),8px)] left-1/2 -translate-x-1/2 z-[99999998] flex items-center justify-between gap-2 px-3 py-1.5 sm:py-2 rounded-2xl bg-slate-950/95 backdrop-blur-xl border-2 border-amber-400/85 text-white shadow-[0_6px_24px_rgba(245,158,11,0.45)] select-none animate-fadeIn w-[calc(100vw-16px)] sm:w-auto sm:min-w-[360px] max-w-xl touch-manipulation"
    >
      {/* Left: Blinking Status Light + Info Details */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
        </span>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1 text-[11px] sm:text-xs font-black text-amber-300">
            <Lock className="h-3 w-3 shrink-0 text-amber-400" />
            <span className="truncate">KHÓA TRẺ EM</span>
            <span className="text-[10px] text-slate-400 font-semibold shrink-0">• {sessionMinutes}m</span>
          </div>
          {lockedTarget?.title && (
            <div className="truncate text-[10px] text-cyan-300 font-bold max-w-[165px] sm:max-w-[260px]">
              {lockedTarget.title}
            </div>
          )}
        </div>
      </div>

      {/* Right: Fullscreen (Desktop) + Prominent Unlock Button (Always visible on Mobile & Desktop) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleToggleFullscreen}
          className="hidden md:flex p-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400/50 text-slate-300 hover:text-white transition cursor-pointer"
          title="Bật/Tắt Toàn Màn Hình"
        >
          <Maximize className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => requestUnlock(null, 'Phụ huynh bấm mở khóa Chế độ trẻ em')}
          className="px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 shadow-md transition-all active:scale-95 flex items-center gap-1 shrink-0 cursor-pointer"
          title="Nhập mật khẩu để mở khóa hệ thống"
        >
          <Unlock className="h-3.5 w-3.5" />
          <span>Mở Khóa</span>
        </button>
      </div>
    </aside>
  );
}
