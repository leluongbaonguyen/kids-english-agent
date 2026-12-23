import { Home, ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { APP_VERSION } from '../constants/appMeta.js';
import { broadcastBulkFold, setGlobalCompactFold } from '../services/systemFoldEngine.js';

export const ROUTE_MAP = {
  'intro': { slug: 'gioi-thieu', title: `Giới Thiệu Hệ Thống Song Ngữ ${APP_VERSION} 3D`, icon: '✨', path: 'Giới thiệu', badge: '3,810+ Từ' },
  'auth': { slug: 'dang-nhap', title: 'Đăng Nhập Hệ Thống', icon: '🔐', path: 'Đăng nhập', badge: 'Bảo Mật' },
  'admin_login': { slug: 'ops-baonguyen-9x7k', title: 'Cổng Quản Trị Nội Bộ', icon: '🛡️', path: 'Admin Portal', badge: 'Private' },
  'home': { slug: 'trung-tam-hoc-tap', title: 'Trung Tâm Học Tập Song Ngữ 3D', icon: '🏠', path: 'Trung tâm', badge: `${APP_VERSION} 3D` },
  'daily_planner': { slug: 'ke-hoach-ngay', title: 'Kế Hoạch Hằng Ngày • Việc Làm • Học Tập • Ăn Uống', icon: '📅', path: 'Kế Hoạch Ngày', badge: 'Smart Bell' },
  'flashcards': { slug: 'tu-vung-toan-he-thong', title: 'Kho Từ Vựng Tiếng Anh 3D', icon: '🌟', path: 'Tiếng Anh 3D', badge: '1,500 Từ' },
  'chinese_dict': { slug: 'tu-dien-tieng-trung', title: 'Từ Điển Tiếng Trung • Kho 11,000 Từ & Thi CBT HSK 1–9', icon: '🀄', path: 'Tiếng Trung', badge: '11k Từ • HSK 1–9' },
  'detailed_path': { slug: 'lo-trinh-6-cap-do', title: 'Lộ Trình 4 Giai Đoạn • 10 Khóa Học', icon: '🗺️', path: 'Lộ trình', badge: '140 Units' },
  'poster': { slug: 'khoa-hoc', title: 'Khóa Học & 18 Poster Minh Họa', icon: '🎨', path: '18 Poster', badge: '50 Từ/Trang' },
  'quiz': { slug: 'bai-tap-game', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena' },
  'games': { slug: 'games', title: 'Đấu Trường Game & Bài Tập Phản Xạ', icon: '🎮', path: 'Game Center', badge: 'Arena' },
  'super_arena': { slug: 'sieu-tri-tue', title: 'Đấu Trường 300 Ải & 8 Siêu Game Song Ngữ 3D', icon: '🧠', path: 'Siêu Trí Tuệ', badge: '26,000+ Bài • 300 Ải' },
  'memory_game': { slug: 'game-lat-the', title: 'Siêu Game Lật Thẻ Trí Nhớ 3D', icon: '🃏', path: 'Lật Thẻ 3D', badge: '10 Cấp' },
  'phonetics': { slug: 'bang-phien-am', title: '2 Bảng Phiên Âm Anh (44 IPA) & Trung (Pinyin)', icon: '🗣️', path: 'Bảng Phiên Âm', badge: 'IPA + Pinyin' },
  'english_theory': { slug: 'ly-thuyet-tieng-anh', title: 'Bách Khoa Lý Thuyết Tiếng Anh Toàn Tập (A0 → C2)', icon: '📖', path: 'Lý Thuyết Anh', badge: 'A0 → C2' },
  'chinese_theory': { slug: 'ly-thuyet-tieng-trung', title: 'Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → 9)', icon: '🏮', path: 'Lý Thuyết Trung', badge: 'HSK 1–9' },
  'chinese_writing': { slug: 'tap-viet-chu-han', title: 'Luyện Viết Chữ Hán Từng Nét & Đủ 214 Bộ Thủ Khang Hy', icon: '✍️', path: 'Tập Viết & 214 Bộ', badge: '214 Bộ Thủ' },
  'video_academy': { slug: 'video-bai-giang', title: 'Học Viện Video Giảng Dạy Anh – Trung Siêu Chi Tiết', icon: '🎬', path: 'Video Anh–Trung', badge: '100 Video HD' },
  'video_composer': { slug: 'soan-thao-video', title: 'Soạn Thảo Video → Văn Bản Học Tập (Anh – Trung)', icon: '✍️', path: 'Soạn Thảo Video', badge: 'AI Studio' },
  'co_study': { slug: 'hoc-cung-ban', title: 'Phòng Học & Chơi 2 Người Khác Máy', icon: '👥', path: 'Học 2 Máy', badge: 'Real-Time P2P' },
  'db_table': { slug: 'quan-ly-csdl', title: 'Quản Lý CSDL & Excel', icon: '📁', path: 'Admin CSDL', badge: 'Admin' },
  'import_wizard': { slug: 'nhap-du-lieu', title: 'Wizard Nhập Dữ Liệu', icon: '📤', path: 'Nhập dữ liệu', badge: 'Admin' },
  'trash_can': { slug: 'thung-rac', title: 'Thùng Rác Khôi Phục', icon: '🗑️', path: 'Thùng rác', badge: 'Admin' },
  'audit_log': { slug: 'nhat-ky-system', title: 'Nhật Ký System Audit', icon: '📜', path: 'Audit Log', badge: 'Admin' },
  'qa_checklist': { slug: 'kiem-thu-qa', title: 'Checklist Kiểm Thử QA', icon: '✅', path: 'QA Checklist', badge: 'Admin' },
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

export function PageLocationBar({ activeTab, setActiveTab }) {
  // Hide redundant breadcrumb strip on Home hub to reclaim vertical viewport space
  if (!activeTab || activeTab === 'home') return null;

  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];

  return (
    <nav
      aria-label="Đường dẫn trang hiện tại"
      className="hidden lg:flex w-full mx-auto rounded-full px-3.5 py-1 border border-pink-200/15 bg-[#140f29]/75 backdrop-blur-md shadow-sm mb-2 items-center justify-between gap-2 text-xs"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {setActiveTab && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              scrollToTop(true);
            }}
            className="px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-200 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition whitespace-nowrap"
            title="Quay về Trung Tâm Học Tập"
          >
            <Home className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
            <span className="hidden xs:inline">Trung Tâm</span>
          </button>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0" />
        <span className="text-sm shrink-0">{currentRoute.icon}</span>
        <span className="font-black text-white truncate">{currentRoute.title}</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setGlobalCompactFold(true);
            broadcastBulkFold('*', true);
          }}
          className="px-2 py-0.5 rounded-full bg-slate-900/90 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400/45 text-slate-300 hover:text-amber-200 text-[10px] font-black flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
          title="Thu gọn toàn bộ các mục có thể gấp trên trang này"
        >
          <ChevronsDownUp className="h-3 w-3 shrink-0" />
          <span>Thu Gọn</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setGlobalCompactFold(false);
            broadcastBulkFold('*', false);
          }}
          className="px-2 py-0.5 rounded-full bg-slate-900/90 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/45 text-slate-300 hover:text-cyan-200 text-[10px] font-black flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
          title="Mở rộng đầy đủ mọi mục trên trang này"
        >
          <ChevronsUpDown className="h-3 w-3 shrink-0" />
          <span>Mở Rộng</span>
        </button>
        <span className="hidden xs:inline-flex px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-black shrink-0 whitespace-nowrap">
          {currentRoute.badge}
        </span>
      </div>
    </nav>
  );
}
