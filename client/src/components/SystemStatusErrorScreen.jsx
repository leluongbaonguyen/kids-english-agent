import React, { useState } from 'react';
import { WifiOff, RefreshCw, Home, ArrowLeft, ShieldAlert, Compass, Sparkles, Calendar } from 'lucide-react';

const MODE_CONFIG = {
  '404': {
    code: '404',
    emoji: '🛸',
    badge: 'LẠC TRONG VŨ TRỤ • KHÔNG TÌM THẤY TRANG',
    title: 'Ôi! Trang Này Đã Bay Lên Mặt Trăng Rồi!',
    desc: 'Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển sang phân hệ mới của Kids Academy.',
    gradient: 'from-fuchsia-500 via-indigo-500 to-cyan-400',
    border: 'border-fuchsia-400/55',
    icon: Compass
  },
  offline: {
    code: 'OFFLINE',
    emoji: '📡',
    badge: 'MẤT KẾT NỐI INTERNET • CHẾ ĐỘ NGOẠI TUYẾN',
    title: 'Điện Thoại / Máy Tính Đang Mất Mạng!',
    desc: 'Không thể kết nối máy chủ Cloudflare lúc này. Bạn có thể kiểm tra Wi-Fi/4G để kết nối lại, hoặc bấm "Tiếp Tục Học Offline" — Kho từ vựng, Kế Hoạch Ngày & Chuông Cute vẫn hoạt động bình thường!',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    border: 'border-amber-400/55',
    icon: WifiOff
  },
  access_error: {
    code: '403',
    emoji: '🛡️',
    badge: 'LỖI TRUY CẬP HOẶC HẾT PHIÊN ĐĂNG NHẬP',
    title: 'Bạn Chưa Có Quyền Truy Cập Trang Này',
    desc: 'Phân hệ này đang được bảo vệ hoặc phiên đăng nhập đã hết hạn. Hãy tải lại hoặc quay về Trung Tâm Học Tập.',
    gradient: 'from-rose-500 via-pink-500 to-purple-600',
    border: 'border-rose-400/55',
    icon: ShieldAlert
  }
};

export function SystemStatusErrorScreen({
  mode = '404',
  attemptedPath = '',
  onGoHome,
  onOpenPlanner,
  onContinueOffline,
  onRetrySuccess
}) {
  const cfg = MODE_CONFIG[mode] || MODE_CONFIG['404'];
  const IconComp = cfg.icon;
  const [checking, setChecking] = useState(false);
  const [retryNote, setRetryNote] = useState('');

  const handleRetryConnection = async () => {
    setChecking(true);
    setRetryNote('');
    try {
      const res = await fetch('/api/ai/health', { cache: 'no-store' });
      if (res.ok) {
        setRetryNote('✅ Đã kết nối lại Internet thành công!');
        setTimeout(() => {
          if (onRetrySuccess) onRetrySuccess();
          else window.location.reload();
        }, 400);
        return;
      }
      setRetryNote('⚠️ Máy chủ chưa phản hồi, thử lại sau vài giây nhé!');
    } catch {
      setRetryNote('📡 Vẫn chưa có kết nối Internet — hãy kiểm tra Wi-Fi hoặc 4G/5G.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="w-full min-h-[72dvh] flex items-center justify-center p-3 sm:p-6 font-sans">
      <div
        className={`relative w-full max-w-xl rounded-[2rem] border-2 ${cfg.border} bg-gradient-to-br from-[#1b1035]/95 via-[#111630]/95 to-[#090d1f]/98 p-6 sm:p-8 text-center space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl overflow-hidden`}
      >
        {/* Ambient 3D Glow */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-gradient-to-r ${cfg.gradient} opacity-20 blur-3xl pointer-events-none`}
        />

        {/* Floating 3D Mascot & Status Code */}
        <div className="relative z-10 flex flex-col items-center space-y-3">
          <div
            className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-[2rem] bg-gradient-to-tr ${cfg.gradient} p-1 shadow-[0_14px_40px_rgba(168,85,247,0.45)] animate-float`}
          >
            <div className="w-full h-full rounded-[1.8rem] bg-slate-950/80 border border-white/25 flex flex-col items-center justify-center">
              <span className="text-4xl sm:text-5xl drop-shadow">{cfg.emoji}</span>
            </div>
            <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-2xl bg-slate-950 border-2 border-white/60 flex items-center justify-center shadow-lg">
              <IconComp className="w-4 h-4 text-amber-300" />
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10.5px] font-black text-pink-200 tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {cfg.badge}
          </div>

          <div
            className={`text-5xl sm:text-6xl font-black font-heading bg-gradient-to-r ${cfg.gradient} bg-clip-text text-transparent tracking-tight`}
          >
            {cfg.code}
          </div>

          <h1 className="text-lg sm:text-2xl font-black text-white font-heading leading-snug">
            {cfg.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
            {cfg.desc}
          </p>

          {attemptedPath && (
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-white/10 font-mono-code text-[11px] text-cyan-300 max-w-full truncate">
              Đường dẫn: {attemptedPath}
            </div>
          )}

          {retryNote && (
            <div className="px-3.5 py-2 rounded-xl bg-slate-900/95 border border-amber-400/40 text-xs font-bold text-amber-200">
              {retryNote}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {mode === 'offline' ? (
            <>
              <button
                type="button"
                disabled={checking}
                onClick={handleRetryConnection}
                className="btn-3d-kawaii py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Đang Kiểm Tra Mạng...' : 'Thử Kết Nối Lại Ngay'}
              </button>

              {onContinueOffline && (
                <button
                  type="button"
                  onClick={onContinueOffline}
                  className="btn-3d-kawaii py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Tiếp Tục Học Offline
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => (onGoHome ? onGoHome() : (window.location.hash = '#/trung-tam-hoc-tap'))}
                className="btn-3d-kawaii py-3 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Về Trung Tâm Học Tập
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenPlanner ? onOpenPlanner() : (window.location.hash = '#/ke-hoach-ngay')
                }
                className="py-3 px-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-cyan-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Calendar className="w-4 h-4 text-pink-300" />
                Mở Kế Hoạch Ngày
              </button>
            </>
          )}
        </div>

        <div className="relative z-10 flex items-center justify-center gap-4 pt-1 text-xs font-bold text-slate-400">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1 hover:text-white cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại trang trước
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1 hover:text-cyan-300 cursor-pointer transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Tải lại ứng dụng
          </button>
        </div>
      </div>
    </div>
  );
}
