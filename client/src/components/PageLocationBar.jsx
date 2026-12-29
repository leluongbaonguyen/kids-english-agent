import { memo, useState } from 'react';
import { Home, ChevronRight, ChevronsDownUp, ChevronsUpDown, Compass, ChevronDown, Sparkles } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { broadcastBulkFold, setGlobalCompactFold } from '../services/systemFoldEngine.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { isCurrentUserSystemOpsAllowed } from '../services/accountSessionEngine.js';

export const ROUTE_MAP = {
  'intro': { slug: 'gioi-thieu', group: 'Học Viện Việt Nam', groupIcon: '🇻🇳', title: 'Giới Thiệu Hệ Thống Song Ngữ 3D', icon: '✨', path: 'Giới thiệu', badge: '3,810+ Từ', nextTabs: ['home', 'flashcards', 'chinese_dict', 'super_arena'] },
  'auth': { slug: 'dang-nhap', group: 'Cổng Tài Khoản', groupIcon: '🔐', title: 'Đăng Nhập Hệ Thống', icon: '🔐', path: 'Đăng nhập', badge: 'Bảo Mật', nextTabs: ['home'] },
  'admin_login': { slug: 'ops-baonguyen-9x7k', group: 'Điều Hành', groupIcon: '🛡️', title: 'Cổng Quản Trị Nội Bộ', icon: '🛡️', path: 'Admin Portal', badge: 'Private', nextTabs: ['home'] },
  'home': { slug: 'trung-tam-hoc-tap', group: 'Trung Tâm Việt Nam', groupIcon: '🇻🇳', title: 'Trung Tâm Học Tập Song Ngữ 3D', icon: '🏠', path: 'Trung tâm', badge: 'Song Ngữ 3D', nextTabs: ['flashcards', 'chinese_dict', 'super_arena', 'co_study'] },
  'daily_planner': { slug: 'ke-hoach-ngay', group: 'Quản Lý Học Tập', groupIcon: '📅', title: 'Kế Hoạch Hằng Ngày • Việc Làm • Học Tập • Ăn Uống', icon: '📅', path: 'Kế Hoạch Ngày', badge: 'Smart Bell', nextTabs: ['iphone_adblock', 'home', 'flashcards', 'chinese_dict'] },
  'iphone_adblock': { slug: 'chan-quang-cao-iphone', group: 'Bảo Vệ iPhone Minh Anh', groupIcon: '🛡️', title: 'Khiên Chặn Quảng Cáo Tất Cả App Trên iPhone (DoH .mobileconfig)', icon: '🛡️', path: 'Chặn QC iPhone', badge: 'iOS 14–18+', nextTabs: ['iphone_gps', 'home', 'daily_planner', 'flashcards'] },
  'iphone_gps': { slug: 'gia-lap-vi-tri-iphone', group: 'Bảo Vệ iPhone Minh Anh', groupIcon: '📍', title: 'Studio Bản Đồ Giả Lập Vị Trí GPS iPhone (Locate Here · GPX 1.1)', icon: '📍', path: 'GPS iPhone', badge: 'Apple Dev', nextTabs: ['iphone_adblock', 'home', 'daily_planner', 'flashcards'] },
  'flashcards': { slug: 'tu-vung-toan-he-thong', group: 'Lâu Đài Anh Ngữ 3D', groupIcon: '🇬🇧', title: 'Kho Từ Vựng Tiếng Anh 3D', icon: '🌟', path: 'Tiếng Anh 3D', badge: '1,500 Từ', nextTabs: ['detailed_path', 'poster', 'english_theory', 'super_arena'] },
  'chinese_dict': { slug: 'tu-dien-tieng-trung', group: 'Học Viện Hoa Ngữ HSK', groupIcon: '🏮', title: 'Từ Điển Tiếng Trung • Kho 11,000 Từ & Thi CBT HSK 1–9', icon: '🀄', path: 'Tiếng Trung', badge: '11k Từ • HSK 1–9', nextTabs: ['chinese_writing', 'chinese_theory', 'phonetics', 'super_arena'] },
  'detailed_path': { slug: 'lo-trinh-6-cap-do', group: 'Lâu Đài Anh Ngữ 3D', groupIcon: '🇬🇧', title: 'Lộ Trình 4 Giai Đoạn • 10 Khóa Học', icon: '🗺️', path: 'Lộ trình', badge: '140 Units', nextTabs: ['flashcards', 'poster', 'english_theory', 'super_arena'] },
  'poster': { slug: 'khoa-hoc', group: 'Lâu Đài Anh Ngữ 3D', groupIcon: '🇬🇧', title: 'Khóa Học & 18 Poster Minh Họa', icon: '🎨', path: '18 Poster', badge: '50 Từ/Trang', nextTabs: ['flashcards', 'detailed_path', 'phonetics', 'memory_game'] },
  'quiz': { slug: 'bai-tap-game', group: 'Đấu Trường & Bạn Bè', groupIcon: '🎮', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena', nextTabs: ['super_arena', 'memory_game', 'co_study', 'home'] },
  'games': { slug: 'games', group: 'Đấu Trường & Bạn Bè', groupIcon: '🎮', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena', nextTabs: ['super_arena', 'memory_game', 'co_study', 'home'] },
  'super_arena': { slug: 'sieu-tri-tue', group: 'Đấu Trường & Bạn Bè', groupIcon: '🎮', title: 'Đấu Trường 300 Ải & 8 Siêu Game Song Ngữ 3D', icon: '🧠', path: 'Siêu Trí Tuệ', badge: '26,000+ Bài • 300 Ải', nextTabs: ['co_study', 'memory_game', 'flashcards', 'chinese_dict'] },
  'memory_game': { slug: 'game-lat-the', group: 'Đấu Trường & Bạn Bè', groupIcon: '🎮', title: 'Siêu Game Lật Thẻ Trí Nhớ 3D', icon: '🃏', path: 'Lật Thẻ 3D', badge: '10 Cấp', nextTabs: ['super_arena', 'co_study', 'flashcards', 'chinese_dict'] },
  'phonetics': { slug: 'bang-phien-am', group: 'Học Viện Hoa Ngữ HSK', groupIcon: '🗣️', title: '2 Bảng Phiên Âm Anh (44 IPA) & Trung (Pinyin)', icon: '🗣️', path: 'Bảng Phiên Âm', badge: 'IPA + Pinyin', nextTabs: ['flashcards', 'chinese_dict', 'english_theory', 'chinese_theory'] },
  'english_theory': { slug: 'ly-thuyet-tieng-anh', group: 'Lâu Đài Anh Ngữ 3D', groupIcon: '🇬🇧', title: 'Bách Khoa Lý Thuyết Tiếng Anh Toàn Tập (A0 → C2)', icon: '📖', path: 'Lý Thuyết Anh', badge: 'A0 → C2', nextTabs: ['english_exams', 'flashcards', 'detailed_path', 'phonetics'] },
  'english_exams': { slug: 'thi-ielts-toeic-vstep', group: 'Lâu Đài Anh Ngữ 3D', groupIcon: '🇬🇧', title: 'Trung Tâm Khảo Thí Quốc Tế · 1,500 Đề IELTS, TOEIC/Topic & VSTEP', icon: '🏛️', path: 'Thi IELTS·TOEIC·VSTEP', badge: '1,500 Đề', nextTabs: ['exam_guide', 'chinese_dict', 'english_theory', 'flashcards'] },
  'exam_guide': { slug: 'cam-nang-de-thi', group: 'Trung Tâm Khảo Thí', groupIcon: '📘', title: 'Cẩm Nang & Bộ Quy Tắc Cấu Trúc Đề Thi (HSK · IELTS · TOEIC · VSTEP)', icon: '📘', path: 'Cẩm Nang Đề Thi', badge: 'Siêu Chi Tiết', nextTabs: ['english_exams', 'chinese_dict', 'english_theory', 'chinese_theory'] },
  'chinese_theory': { slug: 'ly-thuyet-tieng-trung', group: 'Học Viện Hoa Ngữ HSK', groupIcon: '🏮', title: 'Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → 9)', icon: '🏮', path: 'Lý Thuyết Trung', badge: 'HSK 1–9', nextTabs: ['chinese_dict', 'chinese_writing', 'phonetics', 'super_arena'] },
  'chinese_writing': { slug: 'tap-viet-chu-han', group: 'Học Viện Hoa Ngữ HSK', groupIcon: '🏮', title: 'Luyện Viết Chữ Hán Từng Nét & Đủ 214 Bộ Thủ Khang Hy', icon: '✍️', path: 'Tập Viết & 214 Bộ', badge: '214 Bộ Thủ', nextTabs: ['daily_scenarios', 'chinese_dict', 'chinese_theory', 'super_arena'] },
  'daily_scenarios': { slug: 'tinh-huong-doi-song', group: 'Học Viện Hoa Ngữ HSK', groupIcon: '🎭', title: '1,000 Tình Huống Giao Tiếp Đời Sống Hằng Ngày (CSDL SQLite)', icon: '🎭', path: '1,000 Tình Huống', badge: '1,000 Bài SQL', nextTabs: ['chinese_dict', 'chinese_writing', 'video_composer', 'super_arena'] },
  'video_academy': { slug: 'video-bai-giang', group: 'Video, AI & Tiện Ích', groupIcon: '🎬', title: 'Học Viện Video Giảng Dạy Anh – Trung Siêu Chi Tiết', icon: '🎬', path: 'Video Anh–Trung', badge: '100 Video HD', nextTabs: ['video_composer', 'daily_scenarios', 'flashcards', 'chinese_dict'] },
  'video_composer': { slug: 'soan-thao-video', group: 'Video, AI & Tiện Ích', groupIcon: '🎬', title: 'Dịch Thuật Video AI & Soạn Giáo Trình Song Ngữ', icon: '✍️', path: 'Dịch Thuật Video', badge: 'AI Dịch Video', nextTabs: ['video_academy', 'daily_scenarios', 'flashcards', 'chinese_dict'] },
  'co_study': { slug: 'hoc-cung-ban', group: 'Đấu Trường & Bạn Bè', groupIcon: '👥', title: 'Phòng Học & Chơi 2–6 Người Khác Máy', icon: '👥', path: 'Học 2–6 Máy', badge: 'Cloud 2–6 Ng', nextTabs: ['super_arena', 'memory_game', 'flashcards', 'chinese_dict'] },
  'teacher_portal': { slug: 'cong-giao-vien', group: 'Giảng Dạy & Lớp Học', groupIcon: '👩‍🏫', title: 'Cổng Chuyên Môn Giáo Viên — Quản Lý Lớp, Giao & Chấm Bài, Zoom', icon: '👩‍🏫', path: 'Cổng Giáo Viên', badge: 'Giáo Viên', nextTabs: ['home', 'english_exams', 'chinese_dict', 'detailed_path'] },
  'parent_portal': { slug: 'cong-phu-huynh', group: 'Đồng Hành Gia Đình', groupIcon: '👨‍👩‍👧', title: 'Cổng Phụ Huynh — Theo Dõi Con, An Toàn, Giáo Viên & VietQR', icon: '👨‍👩‍👧', path: 'Cổng Phụ Huynh', badge: 'Phụ Huynh', nextTabs: ['home', 'detailed_path', 'english_exams', 'phonetics'] },
  'db_table': { slug: 'quan-ly-csdl', group: 'Quản Trị', groupIcon: '🛡️', title: 'Quản Lý CSDL & Excel', icon: '📁', path: 'Admin CSDL', badge: 'Admin', nextTabs: ['home'] },
  'import_wizard': { slug: 'nhap-du-lieu', group: 'Quản Trị', groupIcon: '🛡️', title: 'Wizard Nhập Dữ Liệu', icon: '📤', path: 'Nhập dữ liệu', badge: 'Admin', nextTabs: ['home'] },
  'trash_can': { slug: 'thung-rac', group: 'Quản Trị', groupIcon: '🛡️', title: 'Thùng Rác Khôi Phục', icon: '🗑️', path: 'Thùng rác', badge: 'Admin', nextTabs: ['home'] },
  'audit_log': { slug: 'nhat-ky-system', group: 'Quản Trị', groupIcon: '🛡️', title: 'Nhật Ký System Audit', icon: '📜', path: 'Audit Log', badge: 'Admin', nextTabs: ['home'] },
  'qa_checklist': { slug: 'kiem-thu-qa', group: 'Quản Trị', groupIcon: '🛡️', title: 'Checklist Kiểm Thử QA', icon: '✅', path: 'QA Checklist', badge: 'Admin', nextTabs: ['home'] },
};

// Exact 10 symmetric primary slots -> balanced 5×2 on tablet/laptop and 10×1 on wide desktop (zero orphan row!)
export const PRIMARY_NAV_ITEMS = [
  { id: 'home', label: 'Trung Tâm', icon: '🏠' },
  { id: 'daily_planner', label: 'Kế Hoạch', icon: '📅' },
  { id: 'flashcards', label: 'Anh 3D', icon: '📚' },
  { id: 'chinese_dict', label: 'Tiếng Trung', icon: '🀄' },
  { id: 'detailed_path', label: 'Lộ Trình', icon: '🗺️' },
  { id: 'super_arena', label: 'Siêu Game', icon: '🧠' },
  { id: 'memory_game', label: 'Lật Thẻ 3D', icon: '🃏' },
  { id: 'chinese_writing', label: 'Tập Viết', icon: '✍️' },
  { id: 'video_academy', label: 'Video HD', icon: '🎬' },
  { id: 'phonetics', label: 'Phiên Âm', icon: '🗣️' },
];

export const PageLocationBar = memo(function PageLocationBar({ activeTab, setActiveTab }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const activeMotif = useActiveLayoutMotif();

  // Hide redundant breadcrumb strip on Home hub to keep the Matryoshka entrance airy
  if (!activeTab || activeTab === 'home') return null;

  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];
  const nextIds = (currentRoute.nextTabs || ['home', 'flashcards', 'chinese_dict', 'super_arena']).slice(0, 4);

  return (
    <div className="hidden md:block w-full mx-auto mb-1.5 space-y-1.5">
      <nav
        aria-label="Đường dẫn trang hiện tại"
        className="flex w-full rounded-xl px-2.5 md:px-3 py-1 border border-amber-300/30 bg-[#18113a]/90 shadow-sm items-center justify-between gap-2 text-[11px]"
      >
        {/* Ultra-Slim Guided Trail */}
        <div className="flex items-center gap-1.5 min-w-0">
          {setActiveTab && (
            <button
              type="button"
              onClick={() => {
                setGuideOpen(false);
                setActiveTab('home');
                scrollToTop(true);
              }}
              className="hidden md:inline-flex px-2 py-0.5 rounded-lg bg-white/[0.08] hover:bg-pink-500/25 border border-white/15 text-slate-100 text-[10.5px] font-black items-center gap-1 shrink-0 cursor-pointer transition whitespace-nowrap"
              title="Quay về Trung Tâm Học Viện"
            >
              <Home className="h-3 w-3 text-amber-300 shrink-0" />
              <span>Trung Tâm</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1 min-w-0">
            <ChevronRight className="hidden md:inline h-3 w-3 text-amber-300/70 shrink-0" />
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-bold text-pink-200 truncate">
              <span className="shrink-0">{currentRoute.groupIcon || '✨'}</span>
              <span className="truncate">{currentRoute.group || 'Học Viện'}</span>
            </span>
          </span>
          <span className="md:hidden px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 text-[9.5px] font-black text-cyan-200 shrink-0 whitespace-nowrap">
            {currentRoute.badge}
          </span>
          <ChevronRight className="hidden md:inline h-3 w-3 text-amber-300/70 shrink-0" />
          <span className="hidden md:inline text-xs shrink-0">{currentRoute.icon}</span>
          <span className="hidden md:inline font-black text-white truncate">{currentRoute.path || currentRoute.title}</span>
        </div>

        {/* Even Compact Actions: Guided Compass Toggle (+ optional Fold/Expand hidden in compact mode) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setGuideOpen((v) => !v)}
            aria-expanded={guideOpen}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-black border flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
              guideOpen
                ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-amber-200'
                : 'bg-indigo-500/25 hover:bg-indigo-500/40 border-indigo-300/45 text-indigo-100'
            }`}
            title="Mở bản đồ định hướng nhanh"
          >
            <Compass className="h-3 w-3 shrink-0" />
            <span>Định Hướng</span>
            <ChevronDown className={`h-2.5 w-2.5 transition-transform ${guideOpen ? 'rotate-180' : ''}`} />
          </button>

          {isCurrentUserSystemOpsAllowed() && (
            <>
              <button
                type="button"
                data-compact-hide="true"
                onClick={() => {
                  setGlobalCompactFold(true);
                  broadcastBulkFold('*', true);
                }}
                className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-white/[0.07] hover:bg-amber-500/25 border border-white/15 text-slate-200 text-[10px] font-black items-center gap-1 cursor-pointer transition whitespace-nowrap"
                title="Thu gọn toàn bộ các mục có thể gấp trên trang này"
              >
                <ChevronsDownUp className="h-3 w-3 shrink-0" />
                <span>Thu Gọn</span>
              </button>
              <button
                type="button"
                data-compact-hide="true"
                onClick={() => {
                  setGlobalCompactFold(false);
                  broadcastBulkFold('*', false);
                }}
                className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-white/[0.07] hover:bg-cyan-500/25 border border-white/15 text-slate-200 text-[10px] font-black items-center gap-1 cursor-pointer transition whitespace-nowrap"
                title="Mở rộng đầy đủ mọi mục trên trang này"
              >
                <ChevronsUpDown className="h-3 w-3 shrink-0" />
                <span>Mở Rộng</span>
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Matryoshka Expandable Step-by-Step Guided Orientation Drawer (4 EVEN Next Destinations!) */}
      {guideOpen && setActiveTab && (
        <div
          data-guided-orientation-panel="true"
          className="arena-panel rounded-2xl p-3 sm:p-3.5 border border-amber-300/40 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-black text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bạn đang ở: {currentRoute.icon} {currentRoute.title}</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-300/40 text-cyan-200 text-[10px] font-black">
              {currentRoute.badge}
            </span>
          </div>
          <div data-even-mobile="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {nextIds.map((nid, idx) => {
              const target = ROUTE_MAP[nid] || ROUTE_MAP.home;
              return (
                <button
                  key={nid}
                  type="button"
                  onClick={() => {
                    setGuideOpen(false);
                    setActiveTab(nid);
                    scrollToTop(true);
                  }}
                  className="arena-tactile-btn p-2.5 rounded-xl bg-[#20184d]/90 hover:bg-[#2c2168] border border-pink-300/25 text-left flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-lg shrink-0">{target.icon}</span>
                  <div className="min-w-0">
                    <div className="text-[9.5px] font-bold text-amber-300">Bước gợi ý #{idx + 1}</div>
                    <div className="text-xs font-black text-white truncate">{target.path}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
