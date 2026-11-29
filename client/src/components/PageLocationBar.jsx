import React from 'react';
import { Home, Search } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';

export const ROUTE_MAP = {
  'intro': { slug: 'gioi-thieu', title: 'Giới Thiệu Hệ Thống Song Ngữ V10.0 3D', icon: '✨', path: 'Giới thiệu', badge: '3,810+ Từ' },
  'auth': { slug: 'dang-nhap', title: 'Đăng Nhập Hệ Thống', icon: '🔐', path: 'Đăng nhập', badge: 'Bảo Mật' },
  'home': { slug: 'trung-tam-hoc-tap', title: 'Trung Tâm Học Tập Song Ngữ 3D', icon: '🏠', path: 'Trung tâm', badge: 'V12.0 3D' },
  'daily_planner': { slug: 'ke-hoach-ngay', title: 'Kế Hoạch Hằng Ngày • Việc Làm • Học Tập • Ăn Uống', icon: '📅', path: 'Kế Hoạch Ngày', badge: 'iPhone Bell' },
  'flashcards': { slug: 'tu-vung-toan-he-thong', title: 'Kho Từ Vựng Tiếng Anh 3D', icon: '🌟', path: 'Tiếng Anh 3D', badge: '1,500 Từ' },
  'chinese_dict': { slug: 'tu-dien-tieng-trung', title: 'Từ Điển Tiếng Trung • HSK 3.0 & Du Học TQ', icon: '🀄', path: 'Tiếng Trung', badge: '2,310 Từ • 3.0' },
  'detailed_path': { slug: 'lo-trinh-6-cap-do', title: 'Lộ Trình 4 Giai Đoạn • 10 Khóa Học', icon: '🗺️', path: 'Lộ trình', badge: '140 Units' },
  'poster': { slug: 'khoa-hoc', title: 'Khóa Học & 18 Poster Minh Họa', icon: '🎨', path: '18 Poster', badge: '50 Từ/Trang' },
  'review_cycles': { slug: 'chu-ky-on-tap', title: 'Ôn Tập Giãn Cách SRS SM-2', icon: '🔁', path: 'Ôn tập SRS', badge: 'D1–D30' },
  'quiz': { slug: 'bai-tap-game', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena' },
  'games': { slug: 'games', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena' },
  'memory_game': { slug: 'game-lat-the', title: 'Siêu Game Lật Thẻ Trí Nhớ 3D', icon: '🃏', path: 'Lật Thẻ 3D', badge: '10 Cấp' },
  'zh_flip_game': { slug: 'game-lat-the-tieng-trung', title: 'Game Lật Thẻ Tiếng Trung HSK 1–6', icon: '🀄', path: 'Lật Thẻ TQ', badge: 'HSK 1–6' },
  'phonetics': { slug: 'bang-phien-am', title: '2 Bảng Phiên Âm Anh (44 IPA) & Trung (Pinyin)', icon: '🗣️', path: 'Bảng Phiên Âm', badge: 'IPA + Pinyin' },
  'english_theory': { slug: 'ly-thuyet-tieng-anh', title: 'Bách Khoa Lý Thuyết Tiếng Anh Toàn Tập (A0 → C2)', icon: '📖', path: 'Lý Thuyết Anh', badge: 'A0 → C2' },
  'chinese_theory': { slug: 'ly-thuyet-tieng-trung', title: 'Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → 9)', icon: '🏮', path: 'Lý Thuyết Trung', badge: 'HSK 1–9' },
  'chinese_writing': { slug: 'tap-viet-chu-han', title: 'Luyện Viết Chữ Hán Từng Nét & Đủ 214 Bộ Thủ Khang Hy', icon: '✍️', path: 'Tập Viết & 214 Bộ', badge: '214 Bộ Thủ' },
  'video_academy': { slug: 'video-bai-giang', title: 'Học Viện Video Giảng Dạy Anh – Trung Siêu Chi Tiết', icon: '🎬', path: 'Video Anh–Trung', badge: '16+ Video HD' },
  'co_study': { slug: 'hoc-cung-ban', title: 'Phòng Học & Chơi 2 Người Khác Máy', icon: '👥', path: 'Học 2 Máy', badge: 'Real-Time P2P' },
  'db_table': { slug: 'quan-ly-csdl', title: 'Quản Lý CSDL & Excel', icon: '📁', path: 'Admin CSDL', badge: 'Admin' },
  'import_wizard': { slug: 'nhap-du-lieu', title: 'Wizard Nhập Dữ Liệu', icon: '📤', path: 'Nhập dữ liệu', badge: 'Admin' },
  'trash_can': { slug: 'thung-rac', title: 'Thùng Rác Khôi Phục', icon: '🗑️', path: 'Thùng rác', badge: 'Admin' },
  'audit_log': { slug: 'nhat-ky-system', title: 'Nhật Ký System Audit', icon: '📜', path: 'Audit Log', badge: 'Admin' },
  'qa_checklist': { slug: 'kiem-thu-qa', title: 'Checklist Kiểm Thử QA', icon: '✅', path: 'QA Checklist', badge: 'Admin' },
};

export const PRIMARY_NAV_ITEMS = [
  { id: 'home', label: 'Trung Tâm', icon: '🏠' },
  { id: 'daily_planner', label: 'Kế Hoạch', icon: '📅' },
  { id: 'flashcards', label: 'Anh 3D', icon: '📚' },
  { id: 'chinese_dict', label: 'Tiếng Trung', icon: '🀄' },
  { id: 'video_academy', label: 'Video HD', icon: '🎬' },
  { id: 'detailed_path', label: 'Lộ Trình', icon: '🗺️' },
  { id: 'review_cycles', label: 'Ôn SRS', icon: '🔁' },
  { id: 'memory_game', label: 'Lật Thẻ 3D', icon: '🃏' },
  { id: 'zh_flip_game', label: 'Lật Thẻ TQ', icon: '🎴' },
  { id: 'phonetics', label: 'Phiên Âm', icon: '🗣️' },
  { id: 'english_theory', label: 'Ngữ Pháp', icon: '📖' },
];

export function PageLocationBar({ activeTab, setActiveTab, onOpenLongman }) {
  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];

  return (
    <div className="w-full max-w-7xl mx-auto rounded-2xl px-3 sm:px-4 py-2 border border-pink-300/20 bg-gradient-to-r from-[#140f29]/90 via-[#121631]/90 to-[#140f29]/90 shadow-[0_6px_18px_rgba(236,72,153,0.12)] mb-3 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
      <div className="hidden sm:flex items-center justify-start gap-2 min-w-0">
        {activeTab !== 'home' && setActiveTab ? (
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              scrollToTop(true);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 shrink-0 cursor-pointer transition whitespace-nowrap"
            title="Quay về Trung Tâm Học Tập"
          >
            <Home className="h-3 w-3 text-cyan-300 shrink-0" />
            <span>Trung Tâm</span>
          </button>
        ) : (
          <span className="font-mono-code text-[11px] text-slate-400 bg-slate-900/90 px-2.5 py-0.5 rounded-lg border border-white/[0.06] whitespace-nowrap">
            #/{currentRoute.slug}
          </span>
        )}
      </div>

      <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-slate-200 font-semibold min-w-0 text-center">
        {activeTab !== 'home' && setActiveTab && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              scrollToTop(true);
            }}
            className="sm:hidden p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-cyan-300 shrink-0 cursor-pointer"
            title="Quay về Trung Tâm Học Tập"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
        )}
        <span className="text-sm shrink-0">{currentRoute.icon}</span>
        <span className="font-black text-white truncate">{currentRoute.title}</span>
        <span className="hidden xs:inline-flex px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-black shrink-0 whitespace-nowrap">
          {currentRoute.badge}
        </span>
      </div>

      <div className="hidden sm:flex items-center justify-end gap-2 shrink-0">
        {onOpenLongman && (
          <button
            type="button"
            onClick={onOpenLongman}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-600/20 border border-white/10 hover:border-cyan-400/40 text-cyan-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition whitespace-nowrap"
            title="Mở nhanh từ điển Anh–Anh–Việt Longman"
          >
            <Search className="h-3 w-3 shrink-0" />
            <span>Tra Longman</span>
          </button>
        )}
      </div>
    </div>
  );
}
