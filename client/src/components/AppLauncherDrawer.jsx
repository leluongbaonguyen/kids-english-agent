import { useState, useEffect, useMemo } from 'react';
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
  Music,
  Zap,
  DownloadCloud,
  Smartphone
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import { reclaimInactiveRouteCachesNow } from '../services/resourceLifecycleManager.js';
import {
  getMobileAppRuntimeState,
  triggerNativePwaInstall
} from '../services/mobileZoomLockEngine.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  isModuleEnabled
} from '../services/liveSystemConfig.js';
import { useLearnerStageAccess } from '../services/learnerStageEngine.js';

const FEATURE_GROUPS = [
  {
    id: 'en',
    title: '🇬🇧 Thế Giới Tiếng Anh (A0 → C2)',
    accent: 'border-cyan-400/30 bg-cyan-950/25',
    gridCls: 'grid-cols-2',
    items: [
      { id: 'flashcards', icon: '📚', label: 'Từ Vựng Anh 3D', desc: '1,500+ từ minh họa & phát âm' },
      { id: 'english_exams', icon: '🏛️', label: '1,500 Đề IELTS·TOEIC', desc: '500 IELTS · 500 TOEIC · 500 VSTEP', badge: '1,500' },
      { id: 'english_theory', icon: '📖', label: 'Lý Thuyết A0–C2', desc: 'Lật sách ngữ pháp toàn tập' },
      { id: 'phonetics', icon: '🗣️', label: 'Bảng 44 Âm IPA', desc: 'Phiên âm chuẩn Anh–Mỹ' },
      { id: 'detailed_path', icon: '🗺️', label: 'Lộ Trình 6 Cấp', desc: '140 Units bài bản' },
      { id: 'poster', icon: '🎨', label: '18 Poster Chủ Đề', desc: 'Tranh học trực quan' },
      { id: '__longman__', icon: '🔍', label: 'Từ Điển Anh–Việt', desc: 'Tra từ Longman & AI tức thì' },
      { id: '__mistake_book__', icon: '🩺', label: 'Chữa Lỗi & Phát Âm AI', desc: 'Sai đáp án 6 tầng, khẩu hình & micro', badge: 'PRO' },
    ],
  },
  {
    id: 'zh',
    title: '🇨🇳 Thế Giới Tiếng Trung (HSK 1 → 9)',
    accent: 'border-rose-400/30 bg-rose-950/25',
    gridCls: 'grid-cols-2 sm:grid-cols-4',
    items: [
      { id: 'chinese_dict', icon: '🀄', label: 'Từ Điển HSK 3.0', desc: '11k từ & thi CBT HSK 1–9' },
      { id: 'daily_scenarios', icon: '🎭', label: '1,000 Tình Huống', desc: '20 chủ đề SQLite & từ điển nét viết', badge: 'NEW' },
      { id: 'chinese_theory', icon: '🏮', label: 'Lý Thuyết HSK 1–9', desc: 'Ngữ pháp & Pinyin chi tiết' },
      { id: 'chinese_writing', icon: '✍️', label: 'Tập Viết & 214 Bộ', desc: 'Bút thuận HanziWriter' },
    ],
  },
  {
    id: 'guide',
    title: '📘 Cẩm Nang & Quy Tắc Cấu Trúc Đề Thi',
    accent: 'border-amber-400/35 bg-amber-950/20',
    gridCls: 'grid-cols-2 sm:grid-cols-4',
    items: [
      { id: '__guide_overview__', icon: '🗺️', label: 'Tổng Quan Từ Số 0', desc: 'Hiểu ngay cấu trúc & quy đổi điểm', badge: 'NEW' },
      { id: '__guide_hsk__', icon: '🀄', label: 'Quy Tắc HSK 1–9', desc: 'Chi tiết CTI 3.0, Pinyin & nghe 1–2 lần' },
      { id: '__guide_ielts__', icon: '🏆', label: 'IELTS · TOEIC · VSTEP', desc: 'Band 0–9, 7-Part ETS & B1–C1 MOET' },
      { id: '__guide_rules__', icon: '⚖️', label: 'Luật Thi & FAQ', desc: 'Nghe Theo Phần, 8 cấp khó & xuất Word' },
    ],
  },
  {
    id: 'media_game',
    title: '🎬 Trung Tâm, Video & Đấu Trường',
    accent: 'border-pink-400/30 bg-pink-950/25',
    gridCls: 'grid-cols-2 sm:grid-cols-4',
    items: [
      { id: 'home', icon: '🏠', label: 'Trung Tâm Học Tập', desc: 'Tổng quan tiến độ học tập' },
      { id: 'super_arena', icon: '🧠', label: 'Siêu Trí Tuệ 3,000+', desc: '6 Bài Tập, 8 Game 3D & BXH', badge: 'HOT' },
      { id: 'daily_planner', icon: '📅', label: 'Kế Hoạch Hằng Ngày', desc: 'Lịch trình, dinh dưỡng & chuông nhắc' },
      { id: 'iphone_adblock', icon: '🛡️', label: 'Chặn Quảng Cáo iPhone', desc: 'Khiên DNS chặn QC mọi app iOS', badge: 'iOS' },
      { id: 'iphone_gps', icon: '📍', label: 'Giả Lập GPS iPhone', desc: 'Bản đồ Locate Here, Joystick & GPX', badge: 'GPS' },
      { id: 'video_academy', icon: '🎬', label: 'Video Anh–Trung HD', desc: '100 khóa bài giảng mới nhất' },
      { id: 'video_composer', icon: '✍️', label: 'Dịch Thuật Video AI', desc: 'Tự dịch YouTube/MP4, phụ đề đôi & Word' },
      { id: 'memory_game', icon: '🃏', label: 'Game Lật Thẻ 3D', desc: '10 cấp độ trí nhớ & PvP' },
      { id: 'games', icon: '🎮', label: 'Đấu Trường Phản Xạ', desc: 'Quiz & Mini-Game tốc độ' },
      { id: '__mascot50__', icon: '✨', label: 'Kho 50 Linh Vật 2D', desc: '50 linh vật cổ tích & vũ trụ động', badge: '50' },
      { id: 'co_study', icon: '👥', label: 'Học 2–6 Máy (P2P)', desc: 'Học & thi đấu cùng bạn' },
    ],
  },
];

function normText(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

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
  onOpenAppUpdate,
  hasAppUpdate = false,
  sessionLockEnabled,
  ecoSnap,
  isMinhAnh,
  canUseDailyPlanner = false,
  canAccessSystemOps = false,
  onSwitchActor,
  onLogout,
  isCoStudyConnected,
  coStudyRoomCode,
}) {
  const [filterText, setFilterText] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');
  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());
  const stageAccess = useLearnerStageAccess();

  useEffect(() => subscribeLiveSystemConfig(setLiveSnap), []);

  const filteredGroups = useMemo(() => {
    const q = normText(filterText);
    const shouldScopeByStage = !stageAccess.vipFullAllModulesMode;
    const scopedGroups = FEATURE_GROUPS.map((g) => ({
      ...g,
      items: g.items
        .filter((item) => canAccessSystemOps || item.id !== '__mascot50__')
        .filter((item) => canUseDailyPlanner || canAccessSystemOps || (item.id !== 'iphone_adblock' && item.id !== 'iphone_gps'))
        .filter((item) => {
          if (!shouldScopeByStage) return true;
          if (item.id.startsWith('__guide_')) return stageAccess.allowExams;
          if (item.id === '__mistake_book__') return stageAccess.canViewTool('tool_mistake_notebook');
          if (item.id === '__longman__') return stageAccess.canViewTool('tool_bilingual_dict');
          if (item.id.startsWith('__')) return true;
          return stageAccess.canViewTab(item.id);
        })
        .map((item) =>
          !canUseDailyPlanner && item.id === 'daily_planner'
            ? { id: '__study_clock__', icon: '⏱️', label: 'Đồng Hồ Học 3D', desc: 'Pomodoro 3D & chuông tập trung' }
            : item
        )
    })).filter((g) => g.items.length > 0);
    const base = activeGroup === 'all' ? scopedGroups : scopedGroups.filter((g) => g.id === activeGroup);
    if (!q) return base;
    return base.map((g) => ({
      ...g,
      items: g.items.filter(
        (item) => normText(item.label).includes(q) || normText(item.desc).includes(q)
      )
    })).filter((g) => g.items.length > 0);
  }, [filterText, activeGroup, canUseDailyPlanner, canAccessSystemOps, stageAccess]);

  if (!isOpen) return null;

  return (
    <ViewportModalPortal
      onClose={onClose}
      mobileSheet
      zIndexClass="z-[999930]"
      ariaLabel="Menu tất cả chức năng và cài đặt"
      backdropClassName="bg-slate-950/88"
    >
      <div className="mobile-bottom-sheet animate-sheet-up w-full sm:max-w-3xl max-h-[88dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl border-t-2 sm:border-2 border-pink-300/35 bg-gradient-to-br from-[#17102c] via-[#121633] to-[#0f1328] shadow-[0_-16px_50px_rgba(236,72,153,0.28)] sm:shadow-[0_20px_60px_rgba(236,72,153,0.35)] pb-[env(safe-area-inset-bottom,0px)]">
        {/* Mobile Native Drag Handle Pill */}
        <div className="sm:hidden flex justify-center pt-2 pb-1 shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* Pinned Top Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 sm:px-5 sm:py-3 border-b border-pink-300/15 bg-slate-950/75">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl overflow-hidden shadow border border-pink-200/50 shrink-0">
              <img src="/icons/icon-96.png" alt="Kids Academy" className="w-full h-full object-cover" />
            </span>
            <h2 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5 truncate">
              <span>Menu Chức Năng</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-52 max-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Lọc phân hệ..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-pink-300/30 text-slate-200 hover:bg-rose-600 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              title="Đóng menu (Esc)"
            >
              <span>Đóng</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile/Quick Category Filter Pills — Even 2×2 on phones, inline on sm+ */}
          <div className="w-full grid grid-cols-2 sm:flex sm:items-center gap-1.5 pt-1">
            {[
              { id: 'all', label: '✨ Tất cả' },
              { id: 'en', label: '🇬🇧 Tiếng Anh' },
              { id: 'zh', label: '🇨🇳 Tiếng Trung' },
              { id: 'media_game', label: canUseDailyPlanner ? '🎮 Game & Lịch' : '🎮 Game & Video' }
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveGroup(pill.id)}
                className={`px-2.5 py-1.5 sm:py-1 rounded-xl sm:rounded-full text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition text-center ${
                  activeGroup === pill.id
                    ? 'bg-pink-500/30 border-pink-300/75 text-white'
                    : 'bg-slate-900/80 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-4 space-y-3">
          {filteredGroups.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Không tìm thấy phân hệ nào khớp với "{filterText}".
            </div>
          ) : (
            <div className="space-y-3">
              {filteredGroups.map((group) => (
                <div key={group.id} className={`rounded-2xl border p-2.5 sm:p-3 space-y-2 ${group.accent}`}>
                  <h3 className="text-[11px] font-black text-white tracking-wide text-left px-1">{group.title}</h3>
                  <div data-even-mobile="true" data-even-grid="true" className={`grid ${group.gridCls || 'grid-cols-2'} gap-2`}>
                    {group.items.map((item) => {
                      const isSpecial = item.id === '__longman__' || item.id === '__study_clock__';
                      const isActive = !isSpecial && activeTab === item.id;
                      const isEnabledLive = isSpecial ? true : isModuleEnabled(item.id, liveSnap);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!isEnabledLive}
                          onClick={() => {
                            if (!isEnabledLive) return;
                            if (item.id === '__longman__') {
                              onClose();
                              onOpenLongman?.();
                              return;
                            }
                            if (item.id === '__study_clock__') {
                              onClose();
                              window.dispatchEvent(new CustomEvent('kids-open-study-clock'));
                              return;
                            }
                            if (item.id === '__mascot50__') {
                              onClose();
                              window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'));
                              return;
                            }
                            if (item.id === '__mistake_book__') {
                              onClose();
                              openGlobalMistakeNotebook({ tab: 'overview', source: 'all' });
                              return;
                            }
                            if (item.id.startsWith('__guide_')) {
                              const tabMap = {
                                __guide_overview__: 'overview',
                                __guide_hsk__: 'hsk',
                                __guide_ielts__: 'ielts',
                                __guide_rules__: 'rules'
                              };
                              try { sessionStorage.setItem('kids_exam_guide_initial_tab', tabMap[item.id] || 'overview'); } catch {}
                              onSelectTab('exam_guide', `Mở Cẩm Nang Đề Thi: ${item.label}`);
                              onClose();
                              return;
                            }
                            onSelectTab(item.id, `Bé muốn mở ${item.label}`);
                            onClose();
                          }}
                          className={`h-full min-h-[54px] sm:min-h-[58px] text-left p-2.5 sm:p-3 rounded-2xl border transition flex items-start gap-2 sm:gap-2.5 touch-manipulation ${
                            !isEnabledLive
                              ? 'bg-slate-950/40 border-white/5 text-slate-500 opacity-60 cursor-not-allowed'
                              : isActive
                                ? 'bg-gradient-to-r from-pink-500/35 to-cyan-500/30 border-pink-300/80 text-white shadow-md cursor-pointer active:scale-[0.98]'
                                : item.badge
                                  ? 'bg-gradient-to-br from-pink-500/20 via-purple-950/60 to-indigo-950/75 border-pink-300/45 text-white hover:border-amber-300/75 cursor-pointer active:scale-[0.98]'
                                  : 'bg-slate-950/65 border-white/10 text-slate-200 hover:border-pink-300/45 hover:bg-slate-900/90 cursor-pointer active:scale-[0.98]'
                          }`}
                        >
                          <span
                            data-4d-icon="true"
                            className={`icon-4d-nav text-lg sm:text-xl leading-none shrink-0 mt-0.5 ${isActive ? 'icon-4d-nav-active' : ''}`}
                          >
                            {item.icon}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-[11.5px] font-black leading-tight text-white truncate">
                                {item.label}
                              </span>
                              {!isEnabledLive ? (
                                <span className="px-1.5 py-[1px] rounded-full bg-slate-800 border border-slate-600/60 text-slate-300 text-[8.5px] font-black shrink-0">
                                  🔒 Tạm tắt
                                </span>
                              ) : item.badge && (
                                <span className="px-1.5 py-[1px] rounded-full bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[8.5px] font-black shrink-0">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-300/85 leading-snug mt-0.5 line-clamp-1 sm:line-clamp-2">
                              {item.desc}
                            </div>
                            {item.id === 'co_study' && isCoStudyConnected && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 text-[9px] font-mono">
                                {coStudyRoomCode}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* System Controls & Utilities (Strictly Admin-only for System Settings; Update ALWAYS visible!) */}
          <div className="rounded-2xl border border-purple-400/25 bg-slate-950/60 p-2.5 sm:p-3 space-y-2">
            <h3 className="text-[11px] font-black text-purple-200 tracking-wide text-left px-1">
              {canAccessSystemOps ? '⚙️ Tiện Ích & Cài Đặt Hệ Thống' : '✨ Tiện Ích Học Tập & Cập Nhật'}
            </h3>
            <div data-even-mobile="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent('kids-open-ai-copilot', { detail: { mode: 'tutor' } }));
                }}
                className="p-2 rounded-xl bg-gradient-to-r from-violet-600/30 to-cyan-600/25 border border-fuchsia-400/40 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">Gia Sư AI</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent('kids-toggle-bgm-player'));
                }}
                className="p-2 rounded-xl bg-slate-900 border border-pink-400/35 text-pink-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Music className="h-3.5 w-3.5 shrink-0 text-pink-300" />
                <span className="truncate">Nhạc Chill</span>
              </button>

              {onOpenAppUpdate && (
                <button
                  type="button"
                  data-launcher-update-btn="true"
                  onClick={() => {
                    onClose();
                    onOpenAppUpdate();
                  }}
                  className={`p-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    hasAppUpdate
                      ? 'bg-gradient-to-r from-emerald-500/35 to-cyan-500/35 border-emerald-300 text-white shadow'
                      : 'bg-slate-900 border-cyan-400/35 text-cyan-200 hover:text-white'
                  }`}
                >
                  <DownloadCloud className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  <span className="truncate">{hasAppUpdate ? 'Cập Nhật Ngay!' : 'Cập Nhật App'}</span>
                </button>
              )}

              {canAccessSystemOps && (
                <button
                  type="button"
                  onClick={() => {
                    reclaimInactiveRouteCachesNow(activeTab);
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-emerald-400/35 text-emerald-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Xả bộ nhớ tạm các trang không mở để máy nhẹ mượt tức thì"
                >
                  <Zap className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span className="truncate">Xả RAM ({ecoSnap?.estSavedMB || 0}MB)</span>
                </button>
              )}

              {onOpenLongman && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLongman();
                    }}
                    className="p-2 rounded-xl bg-slate-900 border border-cyan-400/30 text-cyan-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Từ Điển AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.dispatchEvent(
                        new CustomEvent('kids-open-bilingual-dict', {
                          detail: { term: '', tab: 'translate', sl: 'hy', tl: 'vi' }
                        })
                      );
                    }}
                    className="p-2 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span aria-hidden="true">🇦🇲</span>
                    <span className="truncate">Dịch hy↔vi</span>
                  </button>
                </>
              )}

              {canAccessSystemOps && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onToggleChildLock?.();
                  }}
                  className={`p-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    isChildLocked
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 border-amber-400/30 text-amber-200 hover:text-white'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{isChildLocked ? 'Mở Khóa Bé' : 'Khóa Trẻ Em'}</span>
                </button>
              )}

              {canAccessSystemOps && onOpenEcoSleep && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEcoSleep();
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Moon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Eco ({ecoSnap?.sleepingCount || 0}💤)</span>
                </button>
              )}

              {canAccessSystemOps && onOpenVault && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVault();
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-300 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Database className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Kho Vault</span>
                </button>
              )}

              {canAccessSystemOps && onOpenSessionGuard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSessionGuard();
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-emerald-400/30 text-emerald-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sessionLockEnabled ? 'Giữ Phiên' : 'Mở Phiên'}</span>
                </button>
              )}

              {canAccessSystemOps && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectTab('intro', 'Bé muốn xem trang Giới Thiệu');
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-pink-400/30 text-pink-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Giới Thiệu</span>
                </button>
              )}

              {canAccessSystemOps && !isMinhAnh && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSwitchActor?.('minh_anh');
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-purple-400/30 text-purple-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Học Sinh</span>
                </button>
              )}

              {!getMobileAppRuntimeState().isStandalonePwa && (
                <button
                  type="button"
                  data-launcher-install-app="true"
                  onClick={async () => {
                    const r = await triggerNativePwaInstall();
                    if (!r.ok) {
                      window.alert?.(
                        r.reason === 'ios_manual_guide'
                          ? 'Trên iPhone/iPad (Safari): Bấm Chia sẻ (⬆️) -> chọn "Thêm vào MH chính" để cài thành App toàn màn hình!'
                          : 'Mở menu trình duyệt (⋮) -> chọn "Thêm vào màn hình chính" để cài thành App!'
                      );
                    }
                    onClose();
                  }}
                  className="md:hidden p-2 rounded-xl bg-cyan-950/60 border border-cyan-400/40 text-cyan-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Cài App Gốc</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout?.();
                }}
                className="p-2 rounded-xl bg-rose-950/60 border border-rose-400/30 text-rose-200 hover:bg-rose-600 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Đăng Xuất</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
