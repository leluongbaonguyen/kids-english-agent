import { memo, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronsLeft,
  ChevronsRight,
  ChevronRight,
  Star,
  Flame,
  LogOut,
  Lock,
  ShieldCheck,
  Sparkles,
  DownloadCloud,
  Database,
  Zap,
  Maximize2,
  Minimize2,
  Volume2,
  Music,
  BookMarked,
  ClipboardCheck,
  Cat,
  Users,
  Globe,
  BookOpen,
  UserCircle2,
  ArrowLeft,
  Video
} from 'lucide-react';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { useZoomClassroom } from '../contexts/ZoomClassroomContext.jsx';
import { ROUTE_MAP } from './PageLocationBar.jsx';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  isModuleEnabled,
  normalizeSearchText
} from '../services/liveSystemConfig.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  setVipShowAllModulesPref,
  evaluateModuleRouteAccess
} from '../services/subscriptionTierEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import {
  getLifecycleSnapshot,
  subscribeLifecycle,
  reclaimInactiveRouteCachesNow
} from '../services/resourceLifecycleManager.js';
import { getAppUpdateState, subscribeAppUpdate } from '../services/appUpdateService.js';
import {
  getMistakeNotebook,
  subscribeMistakeNotebook,
  getMistakeNotebookActiveTotal,
  openGlobalMistakeNotebook
} from '../services/mistakeNotebookService.js';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import { useLearnerStageAccess } from '../services/learnerStageEngine.js';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

export const SIDEBAR_MODE_STORAGE_KEY = 'kids_vertical_sidebar_mode_v1';

export function getInitialSidebarDesktopMode() {
  try {
    const saved = localStorage.getItem(SIDEBAR_MODE_STORAGE_KEY);
    if (saved === 'expanded' || saved === 'collapsed' || saved === 'hidden') {
      return saved;
    }
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return 'collapsed';
    }
  } catch { }
  return 'hidden';
}

export const SIDEBAR_ROUTE_GROUPS = [
  {
    id: 'core',
    groupIcon: '🏠',
    title: 'Trung Tâm & Lộ Trình',
    dotCls: 'bg-pink-400',
    iconBgCls: 'bg-pink-500/15 border-pink-400/30',
    items: [
      { id: 'home', icon: '🏠', label: 'Trung Tâm Học Tập', desc: 'Tổng quan tiến độ học tập' },
      { id: 'teacher_portal', icon: '👩‍🏫', label: 'Cổng Giáo Viên', desc: 'Lớp học, giao & chấm bài, nhận xét & Zoom', badge: 'GV', allowedRoles: ['teacher', 'admin'] },
      { id: 'parent_portal', icon: '👨‍👩‍👧', label: 'Cổng Phụ Huynh', desc: 'Tiến độ con, giờ học, giáo viên & VietQR', badge: 'PH', allowedRoles: ['parent', 'admin'] },
      { id: 'daily_planner', icon: '📅', label: 'Kế Hoạch & Lịch Học', desc: 'Lịch trình, dinh dưỡng & chuông nhắc', minhAnhOnly: true },
      { id: 'iphone_adblock', icon: '🛡️', label: 'Chặn Quảng Cáo iPhone', desc: 'Khiên DNS chặn quảng cáo mọi app iOS', badge: 'iOS', minhAnhOrAdminOnly: true },
      { id: 'iphone_gps', icon: '📍', label: 'Giả Lập GPS iPhone', desc: 'Bản đồ Locate Here, Joystick & GPX Apple', badge: 'GPS', minhAnhOrAdminOnly: true },
      { id: 'detailed_path', icon: '🗺️', label: 'Lộ Trình 6 Cấp Độ', desc: '140 Units bài bản từ A0 → C2' }
    ]
  },
  {
    id: 'english',
    groupIcon: '🇬🇧',
    title: 'Tiếng Anh 3D (A0 → C2)',
    dotCls: 'bg-cyan-400',
    iconBgCls: 'bg-cyan-500/15 border-cyan-400/30',
    items: [
      { id: 'flashcards', icon: '📚', label: 'Kho Từ Vựng Anh 3D', desc: '1,500+ từ minh họa, IPA & phát âm' },
      { id: 'english_exams', icon: '🏛️', label: '2,000 Đề IELTS·TOEIC·VSTEP·Cam', desc: '500 IELTS · 500 TOEIC · 500 VSTEP · +500 Cambridge HSG', badge: '2,000' },
      { id: 'exam_guide', icon: '📘', label: 'Cẩm Nang & Quy Tắc Đề Thi', desc: 'Hướng dẫn cấu trúc HSK·IELTS·TOEIC·VSTEP', badge: 'NEW' },
      { id: 'english_theory', icon: '📖', label: 'Lý Thuyết Tiếng Anh', desc: 'Bách khoa ngữ pháp A0–C2 & IELTS' },
      { id: 'poster', icon: '🎨', label: '18 Poster Chủ Đề', desc: 'Tranh học trực quan 50 từ/trang' },
      { id: 'phonetics', icon: '🗣️', label: 'Bảng Chữ Cái · IPA & Pinyin', desc: '26 A–Z, 44 IPA, Pinyin & 37 Chú âm', badge: 'A–Z' }
    ]
  },
  {
    id: 'chinese',
    groupIcon: '🏮',
    title: 'Tiếng Trung HSK 1 → 9',
    dotCls: 'bg-rose-400',
    iconBgCls: 'bg-rose-500/15 border-rose-400/30',
    items: [
      { id: 'chinese_dict', icon: '🀄', label: 'Từ Điển Trung & HSK', desc: '11k từ, thi CBT & phiên âm Việt', badge: 'HSK 9' },
      { id: 'daily_scenarios', icon: '🎭', label: '1,000 Tình Huống Đời Sống', desc: '20 chủ đề SQLite, từ điển & nét viết', badge: '1,000' },
      { id: 'chinese_theory', icon: '🏮', label: 'Lý Thuyết HSK 1–9', desc: 'Ngữ pháp, thanh điệu & chiết tự' },
      { id: 'chinese_writing', icon: '✍️', label: 'Tập Viết Hán Tự & Bộ', desc: '214 bộ thủ & phân tích viết câu' }
    ]
  },
  {
    id: 'arena',
    groupIcon: '🎮',
    title: 'Đấu Trường & Siêu Game',
    dotCls: 'bg-fuchsia-400',
    iconBgCls: 'bg-fuchsia-500/15 border-fuchsia-400/30',
    items: [
      { id: 'super_arena', icon: '🧠', label: 'Siêu Trí Tuệ & 8 Game', desc: '26,000+ bài, Cờ Tỉ Phú & BXH', badge: 'HOT' },
      { id: 'memory_game', icon: '🃏', label: 'Game Lật Thẻ Anh 3D', desc: '10 màn trí nhớ & đấu PvP' },
      { id: 'games', icon: '🎮', label: 'Đấu Trường Phản Xạ', desc: 'Quiz tốc độ & thử thách nhanh' },
      { id: 'co_study', icon: '👥', label: 'Học Chung 2 Máy (P2P)', desc: 'Kết nối & thi đấu thời gian thực' }
    ]
  },
  {
    id: 'media',
    groupIcon: '🎬',
    title: 'Học Viện Video & Biên Tập',
    dotCls: 'bg-violet-400',
    iconBgCls: 'bg-violet-500/15 border-violet-400/30',
    items: [
      { id: 'video_academy', icon: '🎬', label: 'Học Viện Video HD', desc: '100 khóa bài giảng Anh – Trung' },
      { id: 'video_composer', icon: '📝', label: 'Dịch Thuật Video AI', desc: 'Tự dịch YouTube/MP4, phụ đề đôi & Word' }
    ]
  }
];

function SystemVerticalSidebarInner({
  desktopMode = 'expanded',
  onChangeDesktopMode,
  mobileOpen = false,
  onCloseMobile,
  activeTab,
  onSelectTab,
  currentUser,
  currentActor,
  canUseDailyPlanner = false,
  canAccessSystemOps = false,
  isAdminPreview = false,
  onExitStudentPreview,
  sessionLockEnabled = true,
  isFullscreen = false,
  onToggleFullscreen,
  onOpenCommandPalette,
  onOpenLongman,
  onOpenUserProfile,
  onOpenHomework,
  onOpenDashboardModal,
  onOpenVault,
  onOpenEcoSleep,
  onOpenSessionGuard,
  onLogout,
  addToast
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showToolsSection, setShowToolsSection] = useState(false);
  const [showSystemSection, setShowSystemSection] = useState(false);
  const learner = useLearnerIdentity(currentUser, currentActor);
  const stageAccess = useLearnerStageAccess(currentUser);
  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const effectiveUserTier = getEffectiveUserTier(currentUser);
  const adminUnrestrictedTier = isAdminUnrestricted(currentUser);
  const lockPaidTiers = subState?.billingConfig?.lockPaidTiers !== false;
  const [progressSnap, setProgressSnap] = useState(() => getUnifiedProgressSnapshot());
  const [ecoSnap, setEcoSnap] = useState(() => getLifecycleSnapshot());
  const [updateState, setUpdateState] = useState(() => getAppUpdateState());
  const [aiReminderCount, setAiReminderCount] = useState(0);
  const [mistakeActiveCount, setMistakeActiveCount] = useState(() => getMistakeNotebookActiveTotal(getMistakeNotebook()));
  const activeMotif = useActiveLayoutMotif();
  const searchInputRef = useRef(null);

  const coStudyRoom = useCoStudyRoom();
  const isCoStudyConnected = Boolean(coStudyRoom?.isConnected);
  const coStudyRoomCode = coStudyRoom?.roomState?.roomCode || '';
  const zoomCtx = useZoomClassroom();
  const zoomLiveCount = zoomCtx?.activeRooms?.length || 0;
  const zoomInClass = Boolean(zoomCtx?.isInClass);
  const zoomCanHost = Boolean(zoomCtx?.canHost);
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();

  useEffect(() => {
    const unsubLive = subscribeLiveSystemConfig((next) => {
      setLiveSnap((prev) =>
        prev && prev.revision === next.revision && prev.connected === next.connected ? prev : next
      );
    });
    const unsubProg = subscribeLearningProgress(setProgressSnap);
    const unsubEco = subscribeLifecycle((next) => {
      setEcoSnap((prev) =>
        prev &&
        prev.ecoMode === next.ecoMode &&
        prev.globalActivityState === next.globalActivityState &&
        prev.sleepingCount === next.sleepingCount &&
        prev.activeCount === next.activeCount &&
        prev.estSavedMB === next.estSavedMB
          ? prev
          : next
      );
    });
    const unsubUpd = subscribeAppUpdate(setUpdateState);
    const unsubSub = subscribeSubscriptionState(setSubState);
    const unsubNb = subscribeMistakeNotebook((nb) => {
      setMistakeActiveCount(getMistakeNotebookActiveTotal(nb));
    });
    const onCount = (e) => setAiReminderCount(Math.max(0, Number(e?.detail?.urgentCount) || 0));
    window.addEventListener('kids-ai-reminder-count', onCount);
    return () => {
      unsubLive();
      unsubProg();
      unsubEco();
      unsubUpd();
      unsubSub();
      unsubNb();
      window.removeEventListener('kids-ai-reminder-count', onCount);
    };
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const runAndCloseMobile = useCallback(
    (fn) => {
      if (mobileOpen) onCloseMobile?.();
      fn?.();
    },
    [mobileOpen, onCloseMobile]
  );

  const handleToggleChildLock = useCallback(() => {
    const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP.home;
    if (isChildLocked) {
      requestUnlock(null, 'Phụ huynh bấm mở khóa từ Menu Dọc');
    } else {
      activateLock({ title: currentRoute.title || 'Bài học hiện tại', tab: activeTab });
    }
  }, [activeTab, isChildLocked, activateLock, requestUnlock]);

  const toolItems = useMemo(
    () => [
      {
        id: 'tool_zoom_classroom',
        Icon: Video,
        iconColor: zoomInClass ? 'text-emerald-300' : 'text-cyan-300',
        label: zoomCanHost ? 'Zoom Dạy Học & Bảng Trắng' : 'Vào Lớp Zoom Trực Tuyến',
        desc: zoomCanHost
          ? 'Mở lớp, Bảng trắng, Ghi chú GV & thu nhỏ PiP'
          : 'Tham gia lớp đang mở cùng Giáo viên (thu nhỏ PiP)',
        badge: zoomInClass ? 'ON AIR' : zoomLiveCount > 0 ? `${zoomLiveCount} LIVE` : (zoomCanHost ? 'HOST' : 'JOIN'),
        badgeTone: zoomInClass || zoomLiveCount > 0 ? 'emerald' : 'violet',
        run: () => openGlobalZoomClassroom()
      },
      {
        id: 'tool_community_chat',
        Icon: Users,
        iconColor: 'text-amber-300',
        label: 'Kênh Chat Chung 🇻🇳',
        desc: 'Chat toàn bộ Học Viên, Phụ Huynh & Mời Game',
        badge: 'LIVE',
        badgeTone: 'emerald',
        run: () =>
          window.dispatchEvent(
            new CustomEvent('kids-open-community-chat', {
              detail: { channel: 'general' }
            })
          )
      },
      {
        id: 'tool_mistake_notebook',
        Icon: BookOpen,
        iconColor: 'text-rose-300',
        label: 'Chữa Lỗi & Phát Âm AI',
        desc: 'Sai đáp án 6 tầng, sửa khẩu hình & thu âm chữa ngay',
        badge: mistakeActiveCount > 0 ? String(mistakeActiveCount > 99 ? '99+' : mistakeActiveCount) : 'PRO',
        badgeTone: mistakeActiveCount > 0 ? 'rose' : 'emerald',
        run: () => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })
      },
      {
        id: 'tool_ai_copilot',
        Icon: Sparkles,
        iconColor: 'text-amber-300',
        label: 'Gia Sư AI Song Ngữ',
        desc: 'Hỏi đáp, sửa bài & nhắc lịch học',
        badge: aiReminderCount > 0 ? String(aiReminderCount > 9 ? '9+' : aiReminderCount) : 'AI',
        badgeTone: aiReminderCount > 0 ? 'rose' : 'violet',
        run: () =>
          window.dispatchEvent(
            new CustomEvent('kids-open-ai-copilot', {
              detail: { mode: 'tutor', view: aiReminderCount > 0 ? 'reminders' : 'chat' }
            })
          )
      },
      {
        id: 'tool_bilingual_dict',
        Icon: BookOpen,
        iconColor: 'text-cyan-300',
        label: 'Từ Điển Song Ngữ AI',
        desc: 'Tra nhanh Anh – Trung – Việt 3,800+ từ',
        run: () => onOpenLongman?.()
      },
      {
        id: 'tool_google_translate',
        Icon: Globe,
        iconColor: 'text-emerald-300',
        label: 'Google Dịch Đa Ngôn Ngữ',
        desc: 'Dịch 15 ngôn ngữ & Armenia ↔ Việt',
        badge: '15 NN',
        run: () =>
          window.dispatchEvent(
            new CustomEvent('kids-open-bilingual-dict', {
              detail: { term: '', tab: 'translate', sl: 'hy', tl: 'vi' }
            })
          )
      },
      {
        id: 'tool_voice_studio',
        Icon: Volume2,
        iconColor: 'text-indigo-300',
        label: 'Phòng Giọng Đọc Bản Ngữ',
        desc: 'Chỉnh giọng Anh, Trung & Việt 3 miền',
        run: () =>
          window.dispatchEvent(
            new CustomEvent('kids-open-voice-studio', {
              detail: { langTab: activeTab === 'chinese_dict' ? 'zh' : 'en' }
            })
          )
      },
      {
        id: 'tool_vocab_book',
        Icon: BookMarked,
        iconColor: 'text-pink-300',
        label: 'Sổ Tay Từ Vựng',
        desc: 'Tổng hợp từ đã thuộc & ghi nhớ',
        run: () => onOpenDashboardModal?.('vocab_book')
      },
      {
        id: 'tool_homework',
        Icon: ClipboardCheck,
        iconColor: 'text-amber-300',
        label: 'Bài Tập Về Nhà & Chấm',
        desc: 'Làm bài tập giao & nhận sao thưởng',
        run: () => onOpenHomework?.()
      },
      ...(canAccessSystemOps
        ? [{
            id: 'tool_avatar_pet',
            Icon: Cat,
            iconColor: 'text-fuchsia-300',
            label: 'Kho 50 Linh Vật & Avatar',
            desc: 'Tùy chỉnh bạn đồng hành học tập (Admin)',
            run: () => onOpenDashboardModal?.('avatar_pet')
          }]
        : []),
      {
        id: 'tool_parent_report',
        Icon: Users,
        iconColor: 'text-sky-300',
        label: 'Báo Cáo Phụ Huynh',
        desc: 'Theo dõi tiến độ & thống kê học tập',
        run: () => onOpenDashboardModal?.('parent_dashboard')
      },
      {
        id: 'tool_bgm',
        Icon: Music,
        iconColor: 'text-rose-300',
        label: 'Nhạc Chill Tập Trung',
        desc: 'Bật/tắt trình phát nhạc học bài',
        run: () => window.dispatchEvent(new CustomEvent('kids-toggle-bgm-player'))
      },
      {
        id: 'tool_command_palette',
        Icon: Search,
        iconColor: 'text-cyan-300',
        label: 'Tìm Nhanh Hệ Thống',
        desc: 'Tra phân hệ, từ vựng & thao tác',
        badge: 'Ctrl+K',
        run: () => onOpenCommandPalette?.()
      }
    ],
    [aiReminderCount, mistakeActiveCount, zoomInClass, zoomLiveCount, zoomCanHost, activeTab, onOpenLongman, onOpenDashboardModal, onOpenHomework, onOpenCommandPalette]
  );

  const systemItems = useMemo(
    () => [
      {
        id: 'sys_profile',
        Icon: UserCircle2,
        iconColor: 'text-amber-300',
        label: 'Hồ Sơ & Điểm Danh',
        desc: 'Huy hiệu, sao, chuỗi ngày & mật khẩu',
        run: () => onOpenUserProfile?.()
      },
      {
        id: 'sys_vault',
        Icon: Database,
        iconColor: 'text-emerald-300',
        label: 'Kho Sao Lưu Cloud Vault',
        desc: 'Đồng bộ đa thiết bị & khôi phục',
        systemOpsOnly: true,
        run: () => onOpenVault?.()
      },
      {
        id: 'sys_eco',
        Icon: Zap,
        iconColor: 'text-emerald-300',
        label: 'Tối Ưu RAM & Eco Sleep',
        desc: `Đang ngủ ${ecoSnap?.sleepingCount || 0} mục • Tiết kiệm ${ecoSnap?.estSavedMB || 0}MB`,
        systemOpsOnly: true,
        run: () => {
          reclaimInactiveRouteCachesNow(activeTab);
          onOpenEcoSleep?.();
        }
      },
      {
        id: 'sys_update',
        Icon: DownloadCloud,
        iconColor: updateState.hasUpdate ? 'text-emerald-300' : 'text-cyan-300',
        label: updateState.hasUpdate ? 'Cập Nhật Dữ Liệu Mới' : 'Kiểm Tra Cập Nhật App',
        desc: updateState.hasUpdate ? 'Đã có gói mới sẵn sàng cài đặt' : 'Đồng bộ gói giao diện mới nhất',
        badge: updateState.hasUpdate ? 'Mới!' : null,
        badgeTone: 'emerald',
        run: () => window.dispatchEvent(new CustomEvent('kids-open-app-update'))
      },
      {
        id: 'sys_session_guard',
        Icon: ShieldCheck,
        iconColor: 'text-emerald-300',
        label: 'Giữ Phiên & Bảo Mật',
        desc: sessionLockEnabled ? 'Đang bật chống văng trang' : 'Đang mở tự do chuyển trang',
        badge: sessionLockEnabled ? 'BẬT' : 'TẮT',
        systemOpsOnly: true,
        run: () => onOpenSessionGuard?.()
      },
      {
        id: 'sys_child_lock',
        Icon: Lock,
        iconColor: 'text-amber-300',
        label: isChildLocked ? 'Mở Khóa Trẻ Em' : 'Khóa Trẻ Em An Toàn',
        desc: 'Khóa giao diện tập trung bài học',
        systemOpsOnly: true,
        run: () => handleToggleChildLock()
      },
      {
        id: 'sys_fullscreen',
        Icon: isFullscreen ? Minimize2 : Maximize2,
        iconColor: 'text-indigo-300',
        label: isFullscreen ? 'Thu Nhỏ Màn Hình' : 'Chế Độ Toàn Màn Hình',
        desc: 'Tối ưu không gian học rộng tối đa',
        systemOpsOnly: true,
        run: () => onToggleFullscreen?.()
      },
      {
        id: 'sys_intro',
        Icon: Sparkles,
        iconColor: 'text-pink-300',
        label: 'Trang Giới Thiệu 3D',
        desc: 'Xem tổng quan Học Viện Song Ngữ',
        systemOpsOnly: true,
        run: () => onSelectTab?.('intro')
      }
    ],
    [
      ecoSnap?.sleepingCount,
      ecoSnap?.estSavedMB,
      activeTab,
      updateState.hasUpdate,
      sessionLockEnabled,
      isChildLocked,
      isFullscreen,
      onOpenUserProfile,
      onOpenVault,
      onOpenEcoSleep,
      onOpenSessionGuard,
      handleToggleChildLock,
      onToggleFullscreen,
      onSelectTab
    ]
  );

  const normalizedQuery = useMemo(() => normalizeSearchText(searchQuery), [searchQuery]);

  const filteredRouteGroups = useMemo(() => {
    const userRole = String(currentUser?.role || 'student').toLowerCase();
    return SIDEBAR_ROUTE_GROUPS.map((group) => {
      const scoped = group.items.filter((item) => {
        if (item.minhAnhOnly && !canUseDailyPlanner) return false;
        if (item.minhAnhOrAdminOnly && !canUseDailyPlanner && userRole !== 'admin') return false;
        if (Array.isArray(item.allowedRoles) && !item.allowedRoles.includes(userRole)) return false;
        if (!stageAccess.vipFullAllModulesMode && !stageAccess.canViewTab(item.id)) return false;
        return true;
      });
      const matched = normalizedQuery
        ? scoped.filter(
            (item) =>
              normalizeSearchText(item.label).includes(normalizedQuery) ||
              normalizeSearchText(item.desc).includes(normalizedQuery) ||
              normalizeSearchText(group.title).includes(normalizedQuery)
          )
        : scoped;
      return { ...group, items: matched };
    }).filter((g) => g.items.length > 0);
  }, [canUseDailyPlanner, normalizedQuery, currentUser?.role, stageAccess]);

  const filteredToolItems = useMemo(() => {
    const scoped = stageAccess.vipFullAllModulesMode
      ? toolItems
      : toolItems.filter((item) => stageAccess.canViewTool(item.id));
    if (!normalizedQuery) return scoped;
    return scoped.filter(
      (item) =>
        normalizeSearchText(item.label).includes(normalizedQuery) ||
        normalizeSearchText(item.desc).includes(normalizedQuery) ||
        normalizeSearchText('siêu công cụ tiện ích').includes(normalizedQuery)
    );
  }, [toolItems, normalizedQuery, stageAccess]);

  const filteredSystemItems = useMemo(() => {
    const scoped = systemItems.filter((item) => !item.systemOpsOnly || canAccessSystemOps);
    if (!normalizedQuery) return scoped;
    return scoped.filter(
      (item) =>
        normalizeSearchText(item.label).includes(normalizedQuery) ||
        normalizeSearchText(item.desc).includes(normalizedQuery) ||
        normalizeSearchText('hệ thống cài đặt đồng bộ').includes(normalizedQuery)
    );
  }, [systemItems, normalizedQuery, canAccessSystemOps]);

  const totalVisibleFunctions = useMemo(
    () =>
      filteredRouteGroups.reduce((acc, g) => acc + g.items.length, 0) +
      filteredToolItems.length +
      filteredSystemItems.length,
    [filteredRouteGroups, filteredToolItems.length, filteredSystemItems.length]
  );

  const displayName = learner.displayName;

  const isRouteActive = (routeId) =>
    activeTab === routeId || (routeId === 'games' && activeTab === 'quiz');

  const renderBadge = (text, tone = 'default') => {
    if (!text) return null;
    const toneMap = {
      rose: 'bg-rose-500 text-white border-rose-300/60',
      emerald: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
      violet: 'bg-violet-500/25 text-violet-200 border-violet-400/50',
      hot: 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-amber-200/70',
      default: 'bg-white/10 text-slate-200 border-white/15'
    };
    const resolvedTone = text === 'HOT' ? 'hot' : tone;
    return (
      <span
        className={`system-vsidebar-badge px-1.5 py-[2px] rounded-md border text-[9px] font-black leading-none tracking-tight shrink-0 ${
          toneMap[resolvedTone] || toneMap.default
        }`}
      >
        {text}
      </span>
    );
  };

  // Renders the full vertical sidebar content (shared between Desktop docked panel & Mobile left drawer)
  const renderPanelContent = ({ isCompactRail, isMobileDrawer }) => (
    <div className="flex flex-col h-full min-h-0 overflow-hidden select-none">
      {/* 1. Pinned Top Brand & Collapse/Hide Controls */}
      <div
        className={`shrink-0 border-b border-pink-200/15 system-vsidebar-header ${
          isCompactRail
            ? 'px-2 py-2.5 flex flex-col items-center gap-2'
            : 'px-3.5 py-3 flex items-center justify-between gap-2'
        }`}
      >
        <div className={`flex items-center gap-2.5 min-w-0 ${isCompactRail ? 'justify-center' : ''}`}>
          <button
            type="button"
            onClick={() => runAndCloseMobile(() => onSelectTab?.('home'))}
            className="h-9 w-9 rounded-2xl overflow-hidden border-2 border-pink-300/70 shadow-[0_4px_14px_rgba(244,114,182,0.3)] shrink-0 cursor-pointer hover:scale-105 transition"
            title="Kids Academy — Về Trung Tâm Học Tập"
          >
            <img src="/icons/icon-96.png" alt="Kids Academy" className="w-full h-full object-cover" />
          </button>

          {!isCompactRail && (
            <div className="min-w-0">
              <div className="text-[13.5px] font-black font-heading text-white leading-tight truncate system-vsidebar-title">
                {stageAccess.meta.icon} {stageAccess.meta.shortLabel}
              </div>
              <div className="text-[9.5px] font-bold text-pink-200/85 leading-tight mt-0.5 whitespace-nowrap system-vsidebar-subtitle">
                {stageAccess.vipFullAllModulesMode ? `👑 VIP Full · ${totalVisibleFunctions} mục` : `Gọn sạch · ${totalVisibleFunctions} mục`}
              </div>
            </div>
          )}
        </div>

        <div className={`flex items-center gap-1 shrink-0 ${isCompactRail ? 'flex-col' : ''}`}>
          {!isMobileDrawer && (
            <button
              type="button"
              onClick={() => onChangeDesktopMode?.(isCompactRail ? 'expanded' : 'collapsed')}
              className="system-vsidebar-ctrl-btn h-8 w-8 rounded-xl border border-white/12 bg-white/[0.06] hover:bg-pink-500/20 hover:border-pink-300/45 text-slate-200 hover:text-white flex items-center justify-center transition cursor-pointer"
              title={isCompactRail ? 'Mở rộng menu dọc đầy đủ' : 'Thu gọn thành thanh biểu tượng'}
              aria-label={isCompactRail ? 'Mở rộng menu dọc' : 'Thu gọn menu dọc'}
            >
              {isCompactRail ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => (isMobileDrawer ? onCloseMobile?.() : onChangeDesktopMode?.('hidden'))}
            className="system-vsidebar-ctrl-btn h-8 w-8 rounded-xl border border-white/12 bg-white/[0.06] hover:bg-rose-500/25 hover:border-rose-300/50 text-slate-200 hover:text-white flex items-center justify-center transition cursor-pointer"
            title={isMobileDrawer ? 'Đóng menu dọc (Esc)' : 'Ẩn hoàn toàn menu dọc (Alt+M)'}
            aria-label={isMobileDrawer ? 'Đóng menu dọc' : 'Ẩn menu dọc'}
          >
            {isMobileDrawer ? <X className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 2. Pinned Account Strip + VIP Full-All Toggle + Instant Search Filter */}
      {!isCompactRail && (
        <div className="shrink-0 px-3 pt-2.5 pb-2 space-y-2 border-b border-white/[0.07] system-vsidebar-subbar">
          {stageAccess.isVipFullUnlock && (
            <button
              type="button"
              data-sidebar-vip-full-toggle="true"
              onClick={() => {
                const next = setVipShowAllModulesPref(!stageAccess.vipFullAllModulesMode);
                addToast?.(
                  next
                    ? '👑 VIP Pro: Đã mở hiện FULL 100% toàn bộ 4 cấp độ trên Menu!'
                    : '🎯 Đã ẩn các mục không dùng — chỉ hiện đúng cấp độ hiện tại.',
                  'success'
                );
              }}
              className={`w-full px-2.5 py-1.5 rounded-xl border text-[10.5px] font-black flex items-center justify-between gap-2 cursor-pointer transition ${
                stageAccess.vipFullAllModulesMode
                  ? 'bg-gradient-to-r from-amber-400 to-pink-400 text-slate-950 border-white'
                  : 'bg-amber-500/15 border-amber-300/45 text-amber-100 hover:bg-amber-500/25'
              }`}
            >
              <span>👑 VIP Full Tất Cả</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/20 text-[9px]">
                {stageAccess.vipFullAllModulesMode ? 'FULL 100%' : 'GỌN CẤP'}
              </span>
            </button>
          )}
          {/* Compact Profile & Live Metrics Card */}
          <button
            type="button"
            onClick={() => runAndCloseMobile(() => onOpenUserProfile?.())}
            className="system-vsidebar-profile-card w-full rounded-2xl border border-pink-300/20 bg-white/[0.045] hover:bg-white/[0.08] px-3 py-2 text-left transition cursor-pointer flex items-center justify-between gap-2"
            title="Mở hồ sơ tài khoản, điểm danh & huy hiệu"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-black text-white truncate system-vsidebar-title">
                {displayName}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[10.5px] font-extrabold">
                <span className="inline-flex items-center gap-0.5 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300 shrink-0" />
                  <span className="font-mono-code">{progressSnap.stars}</span>
                </span>
                <span className="inline-flex items-center gap-0.5 text-emerald-300">
                  <Flame className="h-3 w-3 shrink-0" />
                  <span>{progressSnap.streakDays || 0}d</span>
                </span>
                {isCoStudyConnected && (
                  <span className="px-1.5 py-[1px] rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-mono">
                    P2P
                  </span>
                )}
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          </button>

          {/* Live Dynamic System Mascot Companion Strip (Hidden in Compact mode to keep sidebar uncluttered) */}
          <div
            data-compact-hide="true"
            data-sidebar-mascot-companion={activeMotif.id}
            className={`rounded-2xl border border-amber-300/30 bg-gradient-to-r from-amber-500/12 via-pink-500/10 to-indigo-500/12 flex items-center gap-2 ${
              isMobileDrawer ? 'px-2 py-1.5' : 'px-2.5 py-2 gap-2.5'
            }`}
            title={activeMotif.mascotGreeting || activeMotif.name}
          >
            <div className={`${isMobileDrawer ? 'h-8 w-8' : 'h-10 w-10'} rounded-xl kawaii-mascot-badge flex items-center justify-center shrink-0`}>
              <ThemeMascotArt motifId={activeMotif.id} size={isMobileDrawer ? 28 : 36} showGlow={false} />
            </div>
            <div className="min-w-0 flex-1">
              {!isMobileDrawer && (
                <div className="text-[9.5px] font-black uppercase tracking-wide text-amber-200/90 truncate">
                  {activeMotif.icon} {activeMotif.region}
                </div>
              )}
              <div className="text-[11.5px] font-black text-white leading-tight truncate">
                {activeMotif.mascotName}
              </div>
              <div className="text-[9.5px] text-pink-100/80 truncate mt-0.5">
                {activeMotif.name}
              </div>
            </div>
          </div>

          {/* Instant Filter Box */}
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={isMobileDrawer ? undefined : searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh chức năng..."
              aria-label="Lọc nhanh chức năng trong menu dọc"
              className="system-vsidebar-search w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-950/75 border border-white/12 text-[12px] font-semibold text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Xóa từ khóa lọc"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. Scrollable Categorized Menu Body */}
      <nav
        aria-label="Menu dọc toàn bộ chức năng hệ thống"
        className={`flex-1 min-h-0 overflow-y-auto custom-scrollbar ${
          isCompactRail ? 'px-2 py-2.5 space-y-2' : 'px-2.5 py-2.5 space-y-3'
        }`}
      >
        {totalVisibleFunctions === 0 ? (
          <div className="py-8 px-3 text-center space-y-2">
            <div className="text-2xl">🔍</div>
            <p className="text-xs font-bold text-slate-300">
              Không tìm thấy chức năng khớp &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-black cursor-pointer"
            >
              Xem toàn bộ chức năng
            </button>
          </div>
        ) : (
          <>
            {/* Route Groups (All Learning & Game Modules — Always Expanded, No Inner Collapsing) */}
            {filteredRouteGroups.map((group, gIdx) => {
              if (isCompactRail) {
                return (
                  <div
                    key={group.id}
                    className={gIdx > 0 ? 'pt-2 border-t border-white/10 space-y-1.5' : 'space-y-1.5'}
                  >
                    {group.items.map((item) => {
                      const active = isRouteActive(item.id);
                      const enabledLive = isModuleEnabled(item.id, liveSnap);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!enabledLive}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => {
                            if (!enabledLive) return;
                            onSelectTab?.(item.id);
                          }}
                          title={`${item.label} — ${item.desc}${!enabledLive ? ' (Đang tạm tắt)' : ''}`}
                          className={`system-vsidebar-rail-btn relative w-full h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                            !enabledLive
                              ? 'opacity-45 cursor-not-allowed bg-slate-950/30 border-white/5'
                              : active
                                ? 'system-vsidebar-item-active bg-gradient-to-r from-pink-500/35 via-fuchsia-500/28 to-cyan-500/30 border-pink-300/75 shadow-[0_3px_10px_rgba(244,114,182,0.28)]'
                                : 'system-vsidebar-item bg-white/[0.03] border-transparent hover:bg-white/[0.09] hover:border-pink-300/30'
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0.5 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-gradient-to-b from-pink-400 via-fuchsia-400 to-cyan-300"
                            />
                          )}
                          <span className="text-[16px] leading-none">{item.icon}</span>
                          {item.id === 'co_study' && isCoStudyConnected && (
                            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              }

              const hasActiveInside = group.items.some((it) => isRouteActive(it.id));
              return (
                <section
                  key={group.id}
                  data-sidebar-group={group.id}
                  className={`rounded-2xl border overflow-hidden ${
                    hasActiveInside
                      ? 'border-pink-300/40 bg-white/[0.055]'
                      : 'border-white/12 bg-white/[0.035]'
                  }`}
                >
                  <div className="system-vsidebar-group-btn w-full flex items-center justify-between gap-2 px-2.5 py-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className={`h-6 w-6 rounded-lg border flex items-center justify-center text-[13px] leading-none shrink-0 ${group.iconBgCls}`}>
                        {group.groupIcon || '✨'}
                      </span>
                      <span className="system-vsidebar-group-title text-[11px] font-black tracking-wide text-slate-100 truncate">
                        {group.title}
                      </span>
                    </span>
                    <span className="px-1.5 py-[1px] rounded-md bg-white/10 text-[9.5px] font-black text-slate-300 shrink-0">
                      {group.items.length}
                    </span>
                  </div>

                  <div className="px-1.5 pb-1.5 pt-0.5 space-y-1 border-t border-white/[0.06]">
                      {group.items.map((item) => {
                        const active = isRouteActive(item.id);
                        const enabledLive = isModuleEnabled(item.id, liveSnap);
                        const tierGate = evaluateModuleRouteAccess(item.id, {
                          userTier: effectiveUserTier,
                          isAdmin: adminUnrestrictedTier,
                          lockPaidTiers
                        });
                        const liveBadge =
                          !enabledLive
                            ? 'Tạm tắt'
                            : !tierGate.allowed
                              ? tierGate.requiredTier === 'vip_pro'
                                ? '🔒 VIP'
                                : '🔒 Nâng Cao'
                              : item.id === 'co_study' && isCoStudyConnected
                                ? coStudyRoomCode || 'LIVE'
                                : item.badge;
                        const badgeTone =
                          !enabledLive
                            ? 'default'
                            : item.id === 'co_study' && isCoStudyConnected
                              ? 'emerald'
                              : item.badge === 'HOT'
                                ? 'hot'
                                : 'violet';

                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={!enabledLive}
                            aria-current={active ? 'page' : undefined}
                            onClick={() => {
                              if (!enabledLive) {
                                addToast?.('🔒 Phân hệ này đang được Quản trị viên tạm đóng.', 'warning');
                                return;
                              }
                              runAndCloseMobile(() => onSelectTab?.(item.id));
                            }}
                            className={`relative w-full flex items-center gap-2 px-2 py-1.5 rounded-xl border text-left transition ${
                              !enabledLive
                                ? 'opacity-50 cursor-not-allowed bg-slate-950/30 border-white/5'
                                : active
                                  ? 'system-vsidebar-item-active bg-gradient-to-r from-pink-500/32 via-fuchsia-500/22 to-cyan-500/24 border-pink-300/75 text-white shadow-[0_4px_14px_rgba(244,114,182,0.2)] cursor-pointer'
                                  : 'system-vsidebar-item bg-transparent border-transparent hover:bg-white/[0.065] hover:border-pink-200/25 text-slate-200 cursor-pointer'
                            }`}
                          >
                            {active && (
                              <span
                                aria-hidden="true"
                                className="absolute left-0.5 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full bg-gradient-to-b from-pink-400 via-fuchsia-400 to-cyan-300 shadow-[0_0_8px_rgba(244,114,182,0.85)]"
                              />
                            )}
                            <span
                              className={`system-vsidebar-icon-box h-7 w-7 rounded-lg border flex items-center justify-center text-[14px] leading-none shrink-0 ${
                                active
                                  ? 'bg-white/15 border-pink-200/60'
                                  : group.iconBgCls
                              }`}
                            >
                              {item.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5 min-w-0">
                                <span className="system-vsidebar-item-label text-[11.5px] font-extrabold leading-tight text-white truncate">
                                  {item.label}
                                </span>
                                {renderBadge(liveBadge, badgeTone)}
                              </div>
                              <div className="system-vsidebar-item-desc text-[10px] text-slate-300/85 leading-snug truncate mt-0.5">
                                {item.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                </section>
              );
            })}

            {/* Section: Super Tools & Learning Utilities (Folded by default in expanded sidebar; hidden in compact icon rail!) */}
            {filteredToolItems.length > 0 && !isCompactRail && (
                <section
                  data-sidebar-group="tools"
                  className="rounded-2xl border border-amber-300/25 bg-white/[0.035] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setShowToolsSection((v) => !v)}
                    aria-expanded={Boolean(showToolsSection || normalizedQuery)}
                    className="system-vsidebar-group-btn w-full flex items-center justify-between gap-2 px-2.5 py-2 cursor-pointer hover:bg-white/[0.04] transition"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="h-6 w-6 rounded-lg border border-amber-400/35 bg-amber-500/15 flex items-center justify-center text-[13px] leading-none shrink-0">
                        ✨
                      </span>
                      <span className="system-vsidebar-group-title text-[11px] font-black tracking-wide text-slate-100 truncate">
                        Siêu Công Cụ &amp; Học Liệu
                      </span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      <span className="px-1.5 py-[1px] rounded-md bg-white/10 text-[9.5px] font-black text-slate-300">
                        {filteredToolItems.length}
                      </span>
                      <ChevronRight className={`h-3.5 w-3.5 text-slate-300 transition-transform ${showToolsSection || normalizedQuery ? 'rotate-90' : ''}`} />
                    </span>
                  </button>

                  {(showToolsSection || Boolean(normalizedQuery)) && (
                    <div className="px-1.5 pb-1.5 pt-0.5 space-y-1 border-t border-white/[0.06]">
                      {filteredToolItems.map((tool) => {
                        const IconComp = tool.Icon;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => runAndCloseMobile(tool.run)}
                            className="system-vsidebar-item w-full flex items-center gap-2 px-2 py-1.5 rounded-xl border border-transparent hover:bg-white/[0.065] hover:border-cyan-300/30 text-left transition cursor-pointer"
                          >
                            <span className="system-vsidebar-icon-box h-7 w-7 rounded-lg border border-white/12 bg-white/[0.06] flex items-center justify-center shrink-0">
                              <IconComp className={`h-3.5 w-3.5 ${tool.iconColor}`} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5 min-w-0">
                                <span className="system-vsidebar-item-label text-[11.5px] font-extrabold leading-tight text-white truncate">
                                  {tool.label}
                                </span>
                                {renderBadge(tool.badge, tool.badgeTone)}
                              </div>
                              <div className="system-vsidebar-item-desc text-[10px] text-slate-300/85 leading-snug truncate mt-0.5">
                                {tool.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
            )}

            {/* Section: System, Sync & Safety (Folded by default in expanded sidebar; hidden in compact icon rail!) */}
            {filteredSystemItems.length > 0 && !isCompactRail && (
                <section
                  data-sidebar-group="system"
                  className="rounded-2xl border border-emerald-300/25 bg-white/[0.035] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setShowSystemSection((v) => !v)}
                    aria-expanded={Boolean(showSystemSection || normalizedQuery)}
                    className="system-vsidebar-group-btn w-full flex items-center justify-between gap-2 px-2.5 py-2 cursor-pointer hover:bg-white/[0.04] transition"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="h-6 w-6 rounded-lg border border-emerald-400/35 bg-emerald-500/15 flex items-center justify-center text-[13px] leading-none shrink-0">
                        {canAccessSystemOps ? '🛡️' : '🔄'}
                      </span>
                      <span className="system-vsidebar-group-title text-[11px] font-black tracking-wide text-slate-100 truncate">
                        {canAccessSystemOps ? 'Hệ Thống & Bảo Mật' : 'Hồ Sơ & Cập Nhật'}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      <span className="px-1.5 py-[1px] rounded-md bg-white/10 text-[9.5px] font-black text-slate-300">
                        {filteredSystemItems.length}
                      </span>
                      <ChevronRight className={`h-3.5 w-3.5 text-slate-300 transition-transform ${showSystemSection || normalizedQuery ? 'rotate-90' : ''}`} />
                    </span>
                  </button>

                  {(showSystemSection || Boolean(normalizedQuery)) && (
                    <div className="px-1.5 pb-1.5 pt-0.5 space-y-1 border-t border-white/[0.06]">
                      {filteredSystemItems.map((sys) => {
                        const IconComp = sys.Icon;
                        return (
                          <button
                            key={sys.id}
                            type="button"
                            onClick={() => runAndCloseMobile(sys.run)}
                            className="system-vsidebar-item w-full flex items-center gap-2 px-2 py-1.5 rounded-xl border border-transparent hover:bg-white/[0.065] hover:border-emerald-300/30 text-left transition cursor-pointer"
                          >
                            <span className="system-vsidebar-icon-box h-7 w-7 rounded-lg border border-white/12 bg-white/[0.06] flex items-center justify-center shrink-0">
                              <IconComp className={`h-3.5 w-3.5 ${sys.iconColor}`} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5 min-w-0">
                                <span className="system-vsidebar-item-label text-[11.5px] font-extrabold leading-tight text-white truncate">
                                  {sys.label}
                                </span>
                                {renderBadge(sys.badge, sys.badgeTone)}
                              </div>
                              <div className="system-vsidebar-item-desc text-[10px] text-slate-300/85 leading-snug truncate mt-0.5">
                                {sys.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
            )}
          </>
        )}
      </nav>

      {/* 4. Pinned Bottom Footer Actions (Symmetric Theme + Logout + Optional Admin Return) */}
      <div
        className={`shrink-0 border-t border-pink-200/15 system-vsidebar-footer ${
          isCompactRail
            ? 'p-2 flex flex-col items-center gap-1.5'
            : 'p-2.5 space-y-2 pb-[max(env(safe-area-inset-bottom,0px),10px)]'
        }`}
      >
        {isAdminPreview && !isCompactRail && (
          <button
            type="button"
            onClick={() => runAndCloseMobile(onExitStudentPreview)}
            className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11.5px] flex items-center justify-center gap-1.5 shadow cursor-pointer transition"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Quay Lại Quản Trị Admin</span>
          </button>
        )}

        {isCompactRail ? (
          <>
            <button
              type="button"
              onClick={() => onOpenUserProfile?.()}
              className="system-vsidebar-ctrl-btn h-10 w-10 rounded-xl border border-amber-300/30 bg-white/[0.05] hover:bg-amber-400/20 text-amber-200 flex items-center justify-center cursor-pointer transition"
              title="Hồ sơ học tập & Sao thành tích"
            >
              <UserCircle2 className="h-4 w-4 text-amber-300" />
            </button>
            <button
              type="button"
              onClick={() => onLogout?.()}
              className="h-10 w-10 rounded-xl border border-rose-400/35 bg-rose-950/50 hover:bg-rose-600 text-rose-200 hover:text-white flex items-center justify-center cursor-pointer transition"
              title="Đăng xuất an toàn"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => runAndCloseMobile(onOpenUserProfile)}
                className="system-vsidebar-footer-btn py-2 px-2.5 rounded-xl border border-amber-300/25 bg-white/[0.05] hover:bg-amber-400/15 text-amber-200 text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
                title="Mở hồ sơ, điểm danh & đổi mật khẩu"
              >
                <UserCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">Hồ Sơ</span>
              </button>
              <button
                type="button"
                onClick={() => runAndCloseMobile(onLogout)}
                className="system-vsidebar-logout-btn py-2 px-2.5 rounded-xl border border-rose-400/35 bg-rose-950/55 hover:bg-rose-600 text-rose-200 hover:text-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
                title="Đăng xuất tài khoản an toàn"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Đăng Xuất</span>
              </button>
            </div>
            {!isMobileDrawer && (
              <div className="flex items-center justify-between text-[9.5px] font-bold text-slate-400 px-1">
                <span>Alt+M: Ẩn/Mở menu</span>
                <span>Ctrl+K: Tìm nhanh</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  const isDesktopVisible = desktopMode !== 'hidden';
  const isCompactRail = desktopMode === 'collapsed';

  return (
    <>
      {/* DESKTOP PINNED FIXED VERTICAL SIDEBAR (lg+ — rock-solid pinned, zero scroll drift) */}
      {isDesktopVisible && (
        <aside
          data-system-vertical-sidebar="desktop"
          data-sidebar-mode={desktopMode}
          aria-label="Thanh menu dọc toàn hệ thống"
          className={`system-vsidebar app-fixed-vsidebar no-print hidden lg:flex flex-col shrink-0 rounded-[24px] border border-pink-200/25 overflow-hidden transition-[width] duration-200 ease-out ${
            isCompactRail ? 'w-[68px] xl:w-[70px]' : 'w-[244px] xl:w-[256px]'
          }`}
        >
          {renderPanelContent({ isCompactRail, isMobileDrawer: false })}
        </aside>
      )}

      {/* DESKTOP FLOATING LEFT-EDGE REOPEN TAB (Slim tucked pill in outer margin — zero card overlap) */}
      {!isDesktopVisible && (
        <button
          type="button"
          data-sidebar-edge-trigger="true"
          onClick={() => onChangeDesktopMode?.('expanded')}
          className="system-vsidebar-edge-tab group no-print hidden lg:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 items-center gap-1 pl-1 pr-1.5 hover:pl-2 hover:pr-2.5 py-3 rounded-r-2xl border border-l-0 border-pink-300/45 shadow-[0_8px_24px_rgba(236,72,153,0.28)] cursor-pointer transition-all duration-150"
          title="Mở Menu Dọc Toàn Hệ Thống (Alt+M)"
          aria-label="Mở Menu Dọc Toàn Hệ Thống"
        >
          <PanelLeftOpen className="h-3.5 w-3.5 text-pink-300 shrink-0" />
          <span className="hidden group-hover:inline text-[10.5px] font-black tracking-wide text-white [writing-mode:vertical-rl] rotate-180 leading-none py-0.5">
            MENU
          </span>
        </button>
      )}

      {/* MOBILE & TABLET SLIDE-IN VERTICAL DRAWER (< lg, Portaled to document.body to cleanly overlay bottom dock & music player) */}
      {mobileOpen && typeof document !== 'undefined' &&
        createPortal(
          <div
            data-system-vertical-sidebar="mobile"
            className="no-print lg:hidden fixed inset-0 z-[999950] flex"
            role="dialog"
            aria-modal="true"
            aria-label="Menu dọc toàn bộ chức năng hệ thống"
          >
            {/* Scrim */}
            <div
              className="fixed inset-0 bg-slate-950/75 transition-opacity"
              onClick={() => onCloseMobile?.()}
            />
            {/* Left Vertical Drawer Panel */}
            <aside className="system-vsidebar system-vsidebar-drawer relative z-10 w-[min(84vw,304px)] max-w-[304px] h-[100dvh] rounded-r-[24px] border-r border-pink-200/30 shadow-[12px_0_48px_rgba(2,6,23,0.75)] flex flex-col pt-[env(safe-area-inset-top,0px)]">
              {renderPanelContent({ isCompactRail: false, isMobileDrawer: true })}
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}

export const SystemVerticalSidebar = memo(SystemVerticalSidebarInner);
export default SystemVerticalSidebar;
