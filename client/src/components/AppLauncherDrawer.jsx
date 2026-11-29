import React from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Sparkles,
  Moon,
  Database,
  ShieldCheck,
  LogOut,
  UserCheck,
  Search,
  Lock,
  Users,
} from 'lucide-react';

const FEATURE_GROUPS = [
  {
    id: 'en',
    title: '🇬🇧 Thế Giới Tiếng Anh (A0 → C2)',
    accent: 'border-cyan-400/30 bg-cyan-950/25',
    items: [
      { id: 'flashcards', icon: '📚', label: 'Từ Vựng Anh 3D', desc: '1,500+ từ minh họa & phát âm' },
      { id: 'english_theory', icon: '📖', label: 'Lý Thuyết A0–C2', desc: 'Lật sách ngữ pháp toàn tập' },
      { id: 'phonetics', icon: '🗣️', label: 'Bảng 44 Âm IPA', desc: 'Phiên âm chuẩn Anh–Mỹ' },
      { id: 'detailed_path', icon: '🗺️', label: 'Lộ Trình 6 Cấp', desc: '140 Units bài bản' },
      { id: 'poster', icon: '🎨', label: '18 Poster Chủ Đề', desc: 'Tranh học trực quan' },
    ],
  },
  {
    id: 'zh',
    title: '🇨🇳 Thế Giới Tiếng Trung (HSK 1 → 9)',
    accent: 'border-rose-400/30 bg-rose-950/25',
    items: [
      { id: 'chinese_dict', icon: '🀄', label: 'Từ Điển HSK 3.0', desc: '2,310+ từ & du học TQ' },
      { id: 'chinese_theory', icon: '🏮', label: 'Lý Thuyết HSK 1–9', desc: 'Ngữ pháp & Pinyin chi tiết' },
      { id: 'chinese_writing', icon: '✍️', label: 'Tập Viết & 214 Bộ', desc: 'Bút thuận HanziWriter' },
      { id: 'zh_flip_game', icon: '🎴', label: 'Lật Thẻ Tiếng Trung', desc: 'HSK 1–6 siêu vui' },
    ],
  },
  {
    id: 'media_game',
    title: '🎬 Video, Ôn Tập & Đấu Trường Game',
    accent: 'border-pink-400/30 bg-pink-950/25',
    items: [
      { id: 'home', icon: '🏠', label: 'Trung Tâm Học Tập', desc: 'Tổng quan tiến độ V8.0' },
      { id: 'video_academy', icon: '🎬', label: 'Video Anh–Trung HD', desc: '16+ khóa bài giảng chi tiết' },
      { id: 'review_cycles', icon: '🔁', label: 'Ôn Tập SRS SM-2', desc: 'Ghi nhớ giãn cách D1–D30' },
      { id: 'memory_game', icon: '🃏', label: 'Game Lật Thẻ 3D', desc: '10 cấp độ trí nhớ' },
      { id: 'games', icon: '🎮', label: 'Đấu Trường Phản Xạ', desc: 'Quiz & Mini-Game' },
      { id: 'co_study', icon: '👥', label: 'Học 2 Máy (P2P)', desc: 'Học & thi đấu cùng bạn' },
    ],
  },
];

export function AppLauncherDrawer({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  isChildLocked,
  onToggleChildLock,
  onOpenLongman,
  onOpenEcoSleep,
  onOpenVault,
  onOpenSessionGuard,
  sessionLockEnabled,
  ecoSnap,
  isMinhAnh,
  onSwitchActor,
  onLogout,
  isCoStudyConnected,
  coStudyRoomCode,
}) {
  if (!isOpen) return null;

  const content = (
    <div
      className="fixed inset-0 z-[99990] flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-0 sm:p-4 animate-fadeIn font-sans"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[88dvh] overflow-y-auto custom-scrollbar rounded-t-3xl sm:rounded-3xl border-2 border-pink-300/35 bg-gradient-to-br from-[#17102c] via-[#121633] to-[#0f1328] p-4 sm:p-6 shadow-[0_20px_60px_rgba(236,72,153,0.35)] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-pink-300/15 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-400 via-purple-500 to-cyan-400 text-xl shadow-lg border border-white/30">
              🦄
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                Tất Cả Chức Năng Kids Academy
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-200 border border-pink-300/40 text-[10px]">
                  V8.0
                </span>
              </h2>
              <p className="text-[11px] text-pink-200/75">
                Chọn nhanh phân hệ học tập, video bài giảng, trò chơi &amp; tiện ích hệ thống
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-900/90 border border-pink-300/20 text-slate-300 hover:text-white cursor-pointer"
            title="Đóng menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Categorized Learning Modules */}
        <div className="space-y-4">
          {FEATURE_GROUPS.map((group) => (
            <div key={group.id} className={`rounded-2xl border p-3.5 space-y-2.5 ${group.accent}`}>
              <h3 className="text-xs font-black text-white tracking-wide">{group.title}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id, `Bé muốn mở ${item.label}`);
                        onClose();
                      }}
                      className={`text-left p-2.5 rounded-2xl border transition flex items-start gap-2.5 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-pink-500/30 to-cyan-500/25 border-pink-300/70 text-white shadow-md'
                          : 'bg-slate-950/65 border-white/10 text-slate-200 hover:border-pink-300/45 hover:bg-slate-900/90'
                      }`}
                    >
                      <span className="text-lg shrink-0 leading-none mt-0.5">{item.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate flex items-center gap-1">
                          <span>{item.label}</span>
                          {item.id === 'co_study' && isCoStudyConnected && (
                            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-300 text-[9px]">
                              {coStudyRoomCode}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* System Controls & Utilities */}
        <div className="rounded-2xl border border-purple-400/25 bg-slate-950/60 p-3.5 space-y-2.5">
          <h3 className="text-xs font-black text-purple-200 tracking-wide">
            ⚙️ Tiện Ích &amp; Cài Đặt Hệ Thống
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {onOpenLongman && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLongman();
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-cyan-400/30 text-cyan-200 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Tra Từ Longman</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onToggleChildLock?.();
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                isChildLocked
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-900 border-amber-400/30 text-amber-200 hover:text-white'
              }`}
            >
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isChildLocked ? 'Mở Khóa Bé' : 'Bật Khóa Bé'}</span>
            </button>

            {onOpenEcoSleep && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenEcoSleep();
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-200 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Moon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Eco ({ecoSnap?.sleepingCount || 0}💤)
                </span>
              </button>
            )}

            {onOpenVault && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVault();
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-300 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Database className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Kho Lưu Vault</span>
              </button>
            )}

            {onOpenSessionGuard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSessionGuard();
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-200 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{sessionLockEnabled ? 'Đang Giữ Phiên' : 'Mở Giữ Phiên'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectTab('intro', 'Bé muốn xem trang Giới Thiệu');
              }}
              className="p-2.5 rounded-xl bg-slate-900 border border-pink-400/30 text-pink-200 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Trang Giới Thiệu</span>
            </button>

            {!isMinhAnh && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchActor?.('minh_anh');
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-purple-400/30 text-purple-200 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Chế độ Học Sinh</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout?.();
              }}
              className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-400/30 text-rose-200 hover:bg-rose-600 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Đăng Xuất</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }
  return content;
}
