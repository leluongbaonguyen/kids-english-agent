import { memo, useState, useEffect, Suspense } from 'react';
import { Volume2, VolumeX, Lock, ShieldCheck, Search, Star, Flame, LayoutGrid, Sparkles, ChevronLeft, DownloadCloud, PanelLeftClose, PanelLeftOpen, Timer, ChevronsDownUp, ChevronsUpDown, MessageCircle, SlidersHorizontal, ChevronDown, Zap, MousePointer2, Moon, Video } from 'lucide-react';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { useZoomClassroom } from '../contexts/ZoomClassroomContext.jsx';
import { openCuteCursorPicker } from '../services/cuteCursorEngine.js';
import {
  getAutoReadSnapshot,
  subscribeGlobalAutoRead,
  toggleGlobalAutoRead
} from '../services/globalAutoReadEngine.js';
import {
  SYSTEM_FONT_PRESETS,
  applyTypographyPresetToDocument,
  getActiveFontPreset,
  subscribeFontPreset
} from '../services/typographyThemeService.js';
import {
  AUTOPILOT_FEATURES_CATALOG,
  getAutopilotConfig,
  toggleMasterAutopilot,
  enableAllAutopilot,
  updateAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';
import { getLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { NewYearThemeTogglePill } from './NewYear2027FestiveLayer.jsx';
import { QuickNoteShortcutButton } from './QuickNoteAppShortcut.jsx';
import { NotificationBellButton } from './GlobalNotificationCenter.jsx';
import {
  LAYOUT_MOTIFS_CATALOG,
  applyLayoutMotifToDocument
} from '../constants/layoutMotifsCatalog.js';
import { KAWAII_BACKDROPS_CATALOG } from '../constants/kawaiiBackdropsCatalog.js';
import {
  VISUAL_FX_MODES,
  BACKDROP_CLARITY_MODES,
  getSavedUserVisualConfig,
  applyVisualStudioToDocument,
  subscribeVisualStudio
} from '../services/visualEffectsStudioService.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  openSubscriptionUpgradeModal,
  getTierMeta,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateCapabilityAccess
} from '../services/subscriptionTierEngine.js';
import {
  GLASS_LEVEL_OPTIONS,
  CLOUD_VEIN_OPTIONS,
  THEME_BORDER_SYNC_OPTIONS,
  getSavedCloudGlassConfig,
  applyCloudGlassConfigToDocument,
  subscribeCloudGlassConfig
} from '../services/cloudGlassStudioService.js';
import {
  UI_DENSITY_OPTIONS,
  getSavedUiDensity,
  applyUiDensityToDocument,
  subscribeUiDensity
} from '../services/uiDensityService.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { ThemeModeToggle } from './ThemeModeToggle.jsx';
import {
  applySystemFoldDomAttribute,
  getGlobalCompactFold,
  toggleGlobalCompactFold,
  subscribeSystemFold
} from '../services/systemFoldEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { subscribeLifecycle, getLifecycleSnapshot } from '../services/resourceLifecycleManager.js';
import { ROUTE_MAP } from './PageLocationBar.jsx';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { getAppUpdateState, subscribeAppUpdate } from '../services/appUpdateService.js';
import {
  getVoiceSettingsLite as getVoiceSettings,
  subscribeVoiceSettingsLite as subscribeVoiceSettings
} from '../services/voiceSettingsLite.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';
import {
  getStudyTimerState,
  subscribeStudyTimerUpdates,
  computeDisplayClock,
  openStudyClockStudio
} from '../services/studyTimerService.js';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import {
  LEARNER_STAGES_CATALOG,
  useLearnerStageAccess,
  setStaffStagePreview
} from '../services/learnerStageEngine.js';

function HeaderStudyClockButton() {
  const [st, setSt] = useState(() => getStudyTimerState());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => subscribeStudyTimerUpdates((next) => {
    setSt(next);
    setNowMs(Date.now());
  }), []);

  const status = st?.active?.status || 'idle';
  useEffect(() => {
    if (status !== 'running') return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [status]);

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const liveCompact = isRunning || isPaused ? computeDisplayClock(st.active, nowMs).parts.compact : '';

  return (
    <button
      type="button"
      data-study-clock-btn="true"
      onClick={() => openStudyClockStudio()}
      className={`inline-flex h-9 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
        isRunning
          ? 'px-2.5 bg-gradient-to-r from-emerald-500/30 via-cyan-500/30 to-indigo-500/30 border-emerald-300/75 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.35)]'
          : isPaused
            ? 'px-2.5 bg-amber-500/20 border-amber-300/60 text-amber-100'
            : 'w-9 lg:w-auto lg:px-2.5 bg-slate-900/90 border-fuchsia-400/35 text-fuchsia-200 hover:text-white hover:border-fuchsia-400/75'
      }`}
      title="Mở Đồng Hồ Đếm Giờ Học Tập Siêu 3D Động"
      aria-label="Đồng hồ đếm giờ học tập 3D"
    >
      <Timer className={`h-4 w-4 lg:h-3.5 lg:w-3.5 shrink-0 ${isRunning ? 'text-emerald-300' : 'text-fuchsia-300'}`} />
      {liveCompact ? (
        <span className="font-mono tracking-tight">{liveCompact}</span>
      ) : (
        <span className="hidden xl:inline">Giờ Học 3D</span>
      )}
    </button>
  );
}

function HeaderSystemFoldButton() {
  const [compactFold, setCompactFold] = useState(() => getGlobalCompactFold());

  useEffect(() => {
    applySystemFoldDomAttribute();
    return subscribeSystemFold((st) => setCompactFold(Boolean(st?.globalCompact)));
  }, []);

  return (
    <button
      type="button"
      data-system-fold-toggle="true"
      aria-pressed={compactFold}
      onClick={() => {
        const next = toggleGlobalCompactFold();
        setCompactFold(Boolean(next?.globalCompact));
      }}
      className={`inline-flex h-9 w-9 lg:w-auto lg:px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
        compactFold
          ? 'bg-gradient-to-r from-amber-500/30 to-cyan-500/30 border-amber-300/70 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.28)]'
          : 'bg-slate-900/90 border-cyan-400/30 text-cyan-200 hover:text-white hover:border-cyan-400/70'
      }`}
      title={compactFold ? 'Đang bật chế độ Gấp Gọn Toàn Hệ Thống — Bấm để mở rộng tất cả' : 'Gấp gọn tất cả khối nội dung trên trang hiện tại'}
      aria-label={compactFold ? 'Mở rộng tất cả khối nội dung' : 'Gấp gọn tất cả khối nội dung'}
    >
      {compactFold ? (
        <ChevronsUpDown className="h-4 w-4 lg:h-3.5 lg:w-3.5 text-amber-300 shrink-0" />
      ) : (
        <ChevronsDownUp className="h-4 w-4 lg:h-3.5 lg:w-3.5 text-cyan-300 shrink-0" />
      )}
      <span className="hidden 2xl:inline">{compactFold ? 'Mở Đủ' : 'Gấp Gọn'}</span>
    </button>
  );
}

const NativeVoiceStudioModal = lazyWithRetry(() => import('./NativeVoiceStudioModal.jsx'));
const GlobalSpeechControlBar = lazyWithRetry(() => import('./GlobalSpeechControlBar.jsx'));
const AppUpdateModal = lazyWithRetry(() => import('./AppUpdateModal.jsx'));
const AppLauncherDrawer = lazyWithRetry(() =>
  import('./AppLauncherDrawer.jsx').then((m) => ({ default: m.AppLauncherDrawer }))
);

export const Header = memo(function Header({
  activeTab,
  setActiveTab,
  currentUser = null,
  currentActor,
  onSwitchActor,
  onLogout,
  sessionLockEnabled = true,
  onOpenSessionGuard,
  onOpenVault,
  onOpenEcoSleep,
  onOpenCommandPalette,
  onOpenLongman,
  onOpenUserProfile,
  canUseDailyPlanner = false,
  canAccessSystemOps = false,
  sidebarDesktopMode = 'hidden',
  isMobileSidebarOpen = false,
  onToggleVerticalSidebar,
  addToast
}) {
  const isMinhAnh = Boolean(canUseDailyPlanner);
  const resolvedCurrentUser = currentUser || (() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  })();
  const learner = useLearnerIdentity(resolvedCurrentUser, currentActor);
  const stageAccess = useLearnerStageAccess(resolvedCurrentUser);
  const [isStagePickerOpen, setIsStagePickerOpen] = useState(false);
  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [voiceStudioTab, setVoiceStudioTab] = useState(null);
  const [isQuickAudioOpen, setIsQuickAudioOpen] = useState(false);
  const [isToolsFolderOpen, setIsToolsFolderOpen] = useState(false);
  const [isBackdropPopoverOpen, setIsBackdropPopoverOpen] = useState(false);
  const [compactFold, setCompactFold] = useState(() => getGlobalCompactFold());
  const [studyTimerSnap, setStudyTimerSnap] = useState(() => getStudyTimerState());
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [aiReminderCount, setAiReminderCount] = useState(0);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const [activeFontPreset, setActiveFontPreset] = useState(() =>
    getActiveFontPreset(getLiveSystemSnapshot()?.systemConfig?.systemFontPreset)
  );
  const [cloudGlassCfg, setCloudGlassCfg] = useState(() =>
    getSavedCloudGlassConfig(getLiveSystemSnapshot()?.systemConfig?.cloudGlassConfig)
  );
  const [uiDensity, setUiDensity] = useState(() => getSavedUiDensity());
  const [visualCfg, setVisualCfg] = useState(() =>
    getSavedUserVisualConfig(getLiveSystemSnapshot()?.systemConfig?.kawaiiBackdropId)
  );
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const [autoReadSnap, setAutoReadSnap] = useState(() => getAutoReadSnapshot());
  const liveMotif = useActiveLayoutMotif();
  const activeTierMeta = getTierMeta(subState?.tier || 'basic');

  useEffect(() => {
    applySystemFoldDomAttribute();
    const unsubFold = subscribeSystemFold((st) => setCompactFold(Boolean(st?.globalCompact)));
    const unsubTimer = subscribeStudyTimerUpdates((next) => setStudyTimerSnap(next));
    const unsubAuto = subscribeAutopilot((next) => setAutopilotCfg(next));
    const unsubFont = subscribeFontPreset((presetId) => setActiveFontPreset(presetId));
    const unsubCloudGlass = subscribeCloudGlassConfig((cfg) => setCloudGlassCfg(cfg));
    const unsubDensity = subscribeUiDensity((mode) => setUiDensity(mode));
    const unsubVisual = subscribeVisualStudio((v) => setVisualCfg(v));
    const unsubSub = subscribeSubscriptionState((s) => setSubState(s));
    const unsubAutoRead = subscribeGlobalAutoRead(setAutoReadSnap);
    return () => {
      unsubFold();
      unsubTimer();
      unsubAuto();
      unsubFont();
      unsubCloudGlass();
      unsubDensity();
      unsubVisual();
      unsubSub();
      unsubAutoRead();
    };
  }, []);

  const isTimerActive = studyTimerSnap?.active?.status === 'running' || studyTimerSnap?.active?.status === 'paused';
  useEffect(() => {
    const onCount = (e) => setAiReminderCount(Math.max(0, Number(e?.detail?.urgentCount) || 0));
    const onChatEv = (e) => {
      if (e?.detail?.action === 'new_message') {
        setChatUnreadCount((c) => Math.min(99, c + 1));
      }
    };
    const onChatOpen = () => setChatUnreadCount(0);
    const onOpenUpdate = () => setIsUpdateModalOpen(true);
    window.addEventListener('kids-ai-reminder-count', onCount);
    window.addEventListener('kids-community-chat-event', onChatEv);
    window.addEventListener('kids-open-community-chat', onChatOpen);
    window.addEventListener('kids-open-app-update', onOpenUpdate);
    return () => {
      window.removeEventListener('kids-ai-reminder-count', onCount);
      window.removeEventListener('kids-community-chat-event', onChatEv);
      window.removeEventListener('kids-open-community-chat', onChatOpen);
      window.removeEventListener('kids-open-app-update', onOpenUpdate);
    };
  }, []);
  const [updateState, setUpdateState] = useState(getAppUpdateState);
  const [voiceSettings, setVoiceSettings] = useState(getVoiceSettings);
  const [progressSnap, setProgressSnap] = useState(getUnifiedProgressSnapshot);
  const [ecoSnap, setEcoSnap] = useState(getLifecycleSnapshot);
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();
  const coStudyRoom = useCoStudyRoom();
  const isCoStudyConnected = coStudyRoom?.isConnected;
  const zoomCtx = useZoomClassroom();
  const zoomInClass = Boolean(zoomCtx?.isInClass);
  const zoomLiveCount = zoomCtx?.activeRooms?.length || 0;
  const zoomCanHost = Boolean(zoomCtx?.canHost);
  const isZhRoute = activeTab === 'chinese_dict' || activeTab === 'chinese_writing' || activeTab === 'chinese_theory';
  const activeRateDisplay = isZhRoute && voiceSettings.syncGlobalSpeech === false
    ? (voiceSettings.zhRate ?? 0.9)
    : (voiceSettings.rate ?? 0.92);
  const activeVolDisplay = Math.round(
    (isZhRoute && voiceSettings.syncGlobalSpeech === false
      ? (voiceSettings.zhVolume ?? voiceSettings.volume ?? 1.0)
      : (voiceSettings.volume ?? 1.0)) * 100
  );

  useEffect(() => {
    const unsub = subscribeVoiceSettings(setVoiceSettings);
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
    const unsubUpdate = subscribeAppUpdate(setUpdateState);
    const openLauncher = () => setIsLauncherOpen(true);
    const openUpdate = () => setIsUpdateModalOpen(true);
    const openBackdropStudio = () => {
      if (!canAccessSystemOps) return;
      setIsToolsFolderOpen(false);
      setIsQuickAudioOpen(false);
      setIsBackdropPopoverOpen(true);
    };
    const openVoiceStudio = (e) => {
      const requestedTab = e?.detail?.langTab || null;
      setVoiceStudioTab(requestedTab);
      setIsVoiceStudioOpen(true);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setIsQuickAudioOpen(false);
        setIsToolsFolderOpen(false);
        setIsBackdropPopoverOpen(false);
      }
    };
    window.addEventListener('kids-open-app-launcher', openLauncher);
    window.addEventListener('kids-open-app-update', openUpdate);
    window.addEventListener('kids-open-backdrop-studio', openBackdropStudio);
    window.addEventListener('kids-open-voice-studio', openVoiceStudio);
    window.addEventListener('keydown', onEsc);
    return () => {
      unsub();
      unsubProg();
      unsubEco();
      unsubUpdate();
      window.removeEventListener('kids-open-app-launcher', openLauncher);
      window.removeEventListener('kids-open-app-update', openUpdate);
      window.removeEventListener('kids-open-backdrop-studio', openBackdropStudio);
      window.removeEventListener('kids-open-voice-studio', openVoiceStudio);
      window.removeEventListener('keydown', onEsc);
    };
  }, [canAccessSystemOps]);

  const navigateSafe = (tabId, reason) => {
    if (isChildLocked && tabId !== activeTab) {
      requestUnlock(() => {
        setActiveTab?.(tabId);
        scrollToTop(true);
      }, reason || `Bé muốn chuyển sang ${ROUTE_MAP[tabId]?.path || tabId}`);
      return;
    }
    setActiveTab?.(tabId);
    scrollToTop(true);
  };

  const isOnHome = !activeTab || activeTab === 'home';

  const handleOpenZoomSafe = () => {
    const curUser = (() => { try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; } })();
    if (!zoomCanHost && !canAccessSystemOps) {
      const zGate = evaluateCapabilityAccess('zoom_classroom', {
        userTier: getEffectiveUserTier(curUser),
        isAdmin: isAdminUnrestricted(curUser)
      });
      if (!zGate.allowed) {
        addToast?.(zGate.summaryText, 'warning');
        openSubscriptionUpgradeModal({ tier: 'vip_pro', reason: zGate.summaryText });
        return;
      }
    }
    openGlobalZoomClassroom();
  };

  return (
    <>
      <header
        data-solid-mobile-header="true"
        className="mobile-top-header w-full mx-auto rounded-[20px] sm:rounded-[24px] px-3 sm:px-4 py-2 sm:py-2.5 border-2 border-pink-400/50 bg-[#170f32] select-none transition-colors duration-200 shadow-[0_8px_26px_rgba(6,3,20,0.62)]"
      >
        {/* Clean Single-Row Top Bar (Horizontal nav rail removed in favor of Collapsible Vertical Sidebar) */}
        <div className="flex items-center justify-between gap-2 flex-nowrap">
          {/* Left: Vertical Sidebar Toggle + Native Mobile App Title/Back or Brand Emblem */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 sm:flex-initial">
            {onToggleVerticalSidebar && (
              <button
                type="button"
                data-sidebar-header-toggle="true"
                onClick={onToggleVerticalSidebar}
                aria-expanded={sidebarDesktopMode !== 'hidden' || isMobileSidebarOpen}
                className={`hidden md:inline-flex h-8 sm:h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border text-[11px] font-black transition cursor-pointer active:scale-95 touch-manipulation whitespace-nowrap ${sidebarDesktopMode !== 'hidden'
                  ? 'w-8 sm:w-9 lg:bg-pink-500/22 lg:border-pink-300/55 lg:text-pink-100 bg-slate-900/60 border-pink-300/30 text-pink-200 hover:border-pink-300/70'
                  : 'w-8 sm:w-9 lg:w-auto lg:px-2.5 bg-slate-900/60 border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/75'
                  }`}
                title={
                  sidebarDesktopMode !== 'hidden'
                    ? 'Ẩn / Mở Menu Dọc Hệ Thống (Alt+M)'
                    : 'Mở Menu Dọc Toàn Hệ Thống (Alt+M)'
                }
                aria-label="Mở hoặc ẩn menu dọc toàn hệ thống"
              >
                {sidebarDesktopMode !== 'hidden' ? (
                  <>
                    <span className="hidden lg:inline-flex items-center justify-center">
                      <PanelLeftClose className="h-4 w-4 shrink-0" />
                    </span>
                    <span className="inline-flex lg:hidden items-center justify-center">
                      <PanelLeftOpen className="h-4 w-4 shrink-0" />
                    </span>
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="h-4 w-4 shrink-0" />
                    <span className="hidden lg:inline">Menu Dọc</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigateSafe('home', 'Bé bấm vào logo để về Trung Tâm')}
              className="flex items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0 text-left flex-1 sm:flex-initial overflow-hidden"
              title="Về Trung Tâm Học Tập"
            >
              {!isOnHome && (
                <span className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-xl bg-pink-500/20 border border-pink-300/45 text-white shrink-0 active:scale-90 transition">
                  <ChevronLeft className="h-4 w-4" />
                </span>
              )}

              <div className={`${!isOnHome ? 'hidden md:flex' : 'flex'} relative h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl overflow-hidden border-2 border-pink-300/80 group-hover:scale-105 transition-all duration-300 shadow-[0_3px_12px_rgba(244,114,182,0.4)]`}>
                <img src="/icons/icon-96.png" alt="Kids Academy" className="w-full h-full object-cover" />
              </div>

              <div className="min-w-0 overflow-hidden">
                <div className="flex items-center gap-1.5 min-w-0">
                  {!isOnHome && (
                    <span
                      data-mobile-route-title="true"
                      className="flex md:hidden items-center gap-1.5 min-w-0"
                    >
                      <span className="text-base shrink-0 leading-none">{currentRoute.icon}</span>
                      <span className="text-[14.5px] font-black text-white truncate font-heading">
                        {currentRoute.path || currentRoute.title}
                      </span>
                    </span>
                  )}
                  <span className={`header-brand-wordmark ${!isOnHome ? 'hidden md:inline' : 'inline'} text-[15.5px] sm:text-[16px] font-black tracking-tight bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent font-heading truncate whitespace-nowrap`}>
                    Kids Academy <span className="hidden sm:inline">🇻🇳</span>
                  </span>
                  {canAccessSystemOps && (
                    <span
                      data-compact-hide="true"
                      data-header-mascot50-btn="true"
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'));
                        }
                      }}
                      className="hidden sm:inline-flex items-center gap-1.5 ml-1 pl-1 pr-2.5 py-0.5 rounded-full bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/65 text-[10.5px] font-black text-amber-100 whitespace-nowrap cursor-pointer transition"
                      title={`${liveMotif.mascotName} — Bấm chọn trong ĐỦ 50 Linh Vật 2D Động Khác Biệt!`}
                    >
                      <ThemeMascotArt motifId={liveMotif.mascot50Id || liveMotif.id} size={22} showGlow={false} />
                      <span className="hidden lg:inline">{liveMotif.mascotName}</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-red-950 text-[9px] font-black leading-none">
                        50
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </button>
          </div>

          {/* Right: Sleek Rose-Pink Luxury Action Strip (New Year 2027 + Direct 20 Backdrops + 3-Tier Plan + Live Update Pill!) */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5 min-w-0 shrink-0">
            <QuickNoteShortcutButton variant="header" />
            <NewYearThemeTogglePill
              onToggle={(next) =>
                addToast?.(
                  next
                    ? '🧧 Đã bật Chủ Đề Năm Mới 2027 toàn hệ thống!'
                    : '✨ Đã tạm tắt trang trí Năm Mới 2027 (bấm lại để bật bất cứ lúc nào).',
                  'info'
                )
              }
            />
            {/* 0.5. Instant Live Update Pill (Visible to ALL users whenever a newer Cloudflare build is detected!) */}
            {updateState.hasUpdate && (
              <button
                type="button"
                data-header-live-update-pill="true"
                onClick={() => setIsUpdateModalOpen(true)}
                className="inline-flex h-8 sm:h-9 px-2.5 rounded-xl sm:rounded-2xl text-[10.5px] font-black rose-btn-primary items-center gap-1 cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
                title="Đã có bản nâng cấp giao diện mới — bấm để đồng bộ ngay!"
              >
                <DownloadCloud className="h-3.5 w-3.5 shrink-0" />
                <span>Cập nhật mới ✨</span>
              </button>
            )}

            {/* 0.55. V133 Active Stage World Badge & 1-Tap 4-Interface Switcher (Switchable by Staff/Parent/SystemOps; Read-only Stage Pill for regular students) */}
            <div className="relative">
              <button
                type="button"
                data-header-stage-pill={stageAccess.stage}
                onClick={() => {
                  if (stageAccess.canPreviewAllStages) {
                    setIsToolsFolderOpen(false);
                    setIsBackdropPopoverOpen(false);
                    setIsStagePickerOpen((v) => !v);
                  } else {
                    navigateSafe('home', `Không gian ${stageAccess.meta.shortLabel}`);
                  }
                }}
                className={`inline-flex h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl text-[10.5px] sm:text-[11px] font-black border items-center gap-1 cursor-pointer active:scale-95 shrink-0 whitespace-nowrap transition ${stageAccess.meta.badgeCls}`}
                title={
                  stageAccess.canPreviewAllStages
                    ? `Đang ở ${stageAccess.meta.label} — Bấm để chuyển nhanh giữa 4 Giao Diện Độc Lập`
                    : `Không gian học riêng của bạn: ${stageAccess.meta.label}`
                }
              >
                <span>{stageAccess.meta.icon}</span>
                <span className="hidden md:inline">{stageAccess.meta.shortLabel}</span>
                {stageAccess.canPreviewAllStages && (
                  <ChevronDown className={`h-3 w-3 transition-transform ${isStagePickerOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {isStagePickerOpen && stageAccess.canPreviewAllStages && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsStagePickerOpen(false)} />
                  <div
                    data-header-stage-dropdown="true"
                    className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+62px)] sm:top-full sm:mt-2 sm:w-[320px] z-[95] rounded-2xl bg-[#0e1226]/98 border border-amber-300/55 shadow-2xl p-2.5 space-y-1.5"
                  >
                    <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wide text-amber-200 border-b border-white/10">
                      🎓 Chuyển 4 Giao Diện Độc Lập Theo Cấp Độ
                    </div>
                    {LEARNER_STAGES_CATALOG.map((st) => {
                      const active = stageAccess.stage === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setStaffStagePreview(st.id);
                            setIsStagePickerOpen(false);
                            navigateSafe('home', `Mở không gian ${st.shortLabel}`);
                            addToast?.(`${st.icon} Đã mở Giao Diện Độc Lập: ${st.label}`, 'info');
                          }}
                          className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? `bg-gradient-to-r ${st.pillGradient} text-slate-950 border-white font-black`
                              : 'bg-slate-900/90 border-white/10 text-slate-100 hover:border-white/35'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate">{st.icon} {st.label}</div>
                            <div className={`text-[10px] truncate ${active ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                              {st.workspaceName}
                            </div>
                          </div>
                          {active && <span className="text-xs shrink-0">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* 0.65. Role-Specific Portal Shortcut (Teacher / Parent / Admin) */}
            {(resolvedCurrentUser?.role === 'teacher' || resolvedCurrentUser?.role === 'admin') && (
              <button
                type="button"
                data-header-teacher-portal-btn="true"
                onClick={() => navigateSafe('teacher_portal', 'Mở Cổng Giáo Viên')}
                className={`hidden md:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 whitespace-nowrap ${
                  activeTab === 'teacher_portal'
                    ? 'rose-btn-primary'
                    : 'bg-[#1b1033]/70 border-pink-300/40 text-pink-100 hover:border-pink-300/80'
                }`}
                title="Mở Cổng Chuyên Môn Giáo Viên"
              >
                <span>👩‍🏫</span>
                <span className="hidden xl:inline">Giáo Viên</span>
              </button>
            )}
            {(resolvedCurrentUser?.role === 'parent' || resolvedCurrentUser?.role === 'admin') && (
              <button
                type="button"
                data-header-parent-portal-btn="true"
                onClick={() => navigateSafe('parent_portal', 'Mở Cổng Phụ Huynh')}
                className={`hidden md:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 whitespace-nowrap ${
                  activeTab === 'parent_portal'
                    ? 'rose-btn-primary'
                    : 'bg-[#1b1033]/70 border-pink-300/40 text-pink-100 hover:border-pink-300/80'
                }`}
                title="Mở Cổng Theo Dõi Phụ Huynh"
              >
                <span>👨‍👩‍👧</span>
                <span className="hidden xl:inline">Phụ Huynh</span>
              </button>
            )}

            {/* 0.7. Direct 1-Tap 3-Tier Subscription Badge (Cơ Bản · Nâng Cao · VIP Pro) */}
            <button
              type="button"
              data-header-top-tier-btn="true"
              onClick={() => openSubscriptionUpgradeModal({ tier: subState?.tier === 'basic' ? 'advanced' : 'vip_pro' })}
              className="hidden sm:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black rose-btn-soft hover:brightness-110 transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap"
              title={`Gói hiện tại: ${activeTierMeta.name} — Bấm để xem 3 gói Cơ Bản · Nâng Cao · VIP Pro & Nạp mở khóa`}
            >
              <span>{activeTierMeta.icon}</span>
              <span>{activeTierMeta.name}</span>
            </button>

            {/* 0.72. Full-System Auto-Read Toggle (Learning Audio Helper — Visible to ALL Learners!) */}
            <button
              type="button"
              data-header-autoread-btn="true"
              aria-pressed={Boolean(autoReadSnap.enabled)}
              onClick={() => {
                const next = toggleGlobalAutoRead();
                addToast?.(
                  next ? '🔊 Đã bật Đọc Tự Động toàn hệ thống!' : '🔇 Đã tạm tắt Đọc Tự Động.',
                  'info'
                );
              }}
              className={`hidden sm:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
                autoReadSnap.enabled
                  ? 'bg-emerald-500/20 border-emerald-300/60 text-emerald-100 hover:bg-emerald-500/30'
                  : 'bg-[#1b1033]/70 border-pink-300/35 text-slate-300 hover:text-white'
              }`}
              title={
                autoReadSnap.enabled
                  ? 'Đọc Tự Động toàn hệ thống ĐANG BẬT (tự đọc từ vựng, chữ cái, lý thuyết, đề thi) — bấm để tắt'
                  : 'Bấm để bật Đọc Tự Động toàn hệ thống'
              }
            >
              {autoReadSnap.enabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              )}
              <span className="hidden lg:inline">{autoReadSnap.enabled ? 'Tự Đọc' : 'Tắt Đọc'}</span>
            </button>

            {/* 0.8. Direct 1-Tap 20 Backdrops & Visual FX Picker Popover (Admin System Setting Only) */}
            {canAccessSystemOps && (
              <div className="relative">
                <button
                  type="button"
                  data-header-quick-backdrop-btn="true"
                  aria-expanded={isBackdropPopoverOpen}
                  onClick={() => {
                    setIsToolsFolderOpen(false);
                    setIsQuickAudioOpen(false);
                    setIsBackdropPopoverOpen((prev) => !prev);
                  }}
                  className={`hidden sm:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
                    isBackdropPopoverOpen
                      ? 'rose-btn-primary'
                      : 'bg-[#1b1033]/70 border-pink-300/45 text-pink-100 hover:text-white hover:border-pink-300/80'
                  }`}
                  title="Chọn ngay 1 trong 20 Bộ Nền Nghệ Thuật & Hiệu Ứng Toàn Hệ Thống"
                >
                  <span>🎨</span>
                  <span className="hidden lg:inline">20 Nền</span>
                </button>

                {isBackdropPopoverOpen && (
                  <>
                    <div className="fixed inset-0 z-40 bg-slate-950/45 sm:bg-transparent" onClick={() => setIsBackdropPopoverOpen(false)} />
                    <div
                      data-header-backdrop-popover="true"
                      className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+62px)] sm:top-full sm:mt-2 sm:w-[360px] max-w-[96vw] max-h-[80dvh] overflow-y-auto custom-scrollbar mx-auto z-[95] rounded-2xl sm:rounded-3xl bg-[#150c2b]/96 border border-pink-300/55 shadow-2xl p-3.5 space-y-3 animate-fadeIn"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-pink-300/20">
                        <span className="text-xs font-black text-pink-100 flex items-center gap-1.5">
                          <span>🎨</span>
                          <span>20 Bộ Nền Nghệ Thuật &amp; Hiệu Ứng</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsBackdropPopoverOpen(false)}
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black text-pink-100 cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold text-pink-200/85">✨ Chế độ Hiệu Ứng Vào &amp; Lấp Lánh:</div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {VISUAL_FX_MODES.map((m) => {
                            const active = visualCfg.fxMode === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                title={m.desc}
                                onClick={() => {
                                  const applied = applyVisualStudioToDocument({ fxMode: m.id }, { persistUser: true });
                                  setVisualCfg(applied);
                                  addToast?.(`${m.icon} Hiệu ứng toàn hệ thống: "${m.label}"!`, 'success');
                                }}
                                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border text-center cursor-pointer transition ${
                                  active
                                    ? 'rose-btn-primary'
                                    : 'bg-[#1f133b]/80 border-pink-300/25 text-pink-100 hover:border-pink-300/60'
                                }`}
                              >
                                {m.icon} {m.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {BACKDROP_CLARITY_MODES.map((cm) => {
                          const active = visualCfg.backdropClarity === cm.id;
                          return (
                            <button
                              key={cm.id}
                              type="button"
                              title={cm.desc}
                              onClick={() => {
                                const applied = applyVisualStudioToDocument({ backdropClarity: cm.id }, { persistUser: true });
                                setVisualCfg(applied);
                                addToast?.(`${cm.icon} Đã bật "${cm.label}"!`, 'success');
                              }}
                              className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border text-center cursor-pointer transition ${
                                active
                                  ? 'bg-pink-500/30 border-pink-300 text-white'
                                  : 'bg-[#1f133b]/80 border-pink-300/20 text-pink-100/80 hover:border-pink-300/50'
                              }`}
                            >
                              {cm.icon} {cm.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-pink-200/85">
                          <span>🌌 Chọn 1 trong 20 Bộ Nền (áp dụng tức thì):</span>
                          <span className="text-pink-300 font-black">20/20 mở sẵn</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto custom-scrollbar pr-0.5">
                          {KAWAII_BACKDROPS_CATALOG.map((bg) => {
                            const active = visualCfg.effectiveBackdropId === bg.id;
                            return (
                              <button
                                key={bg.id}
                                type="button"
                                onClick={() => {
                                  const applied = applyVisualStudioToDocument(
                                    { userBackdropId: bg.id, backdropClarity: 'crisp' },
                                    { persistUser: true }
                                  );
                                  setVisualCfg(applied);
                                  addToast?.(`${bg.icon} Đã đổi nền sang "${bg.name}"!`, 'success');
                                }}
                                className={`px-2.5 py-2 rounded-xl text-[10.5px] font-bold border text-left flex items-center gap-2 cursor-pointer truncate transition ${
                                  active
                                    ? 'bg-pink-500/30 border-pink-300 text-white shadow'
                                    : 'bg-[#1f133b]/75 border-pink-300/20 text-pink-100/90 hover:border-pink-300/60 hover:text-white'
                                }`}
                              >
                                <span
                                  className="h-4 w-4 rounded-full shrink-0 border border-white/70 shadow-sm"
                                  style={{ background: bg.previewSwatch || '#f472b6' }}
                                />
                                <span className="truncate">
                                  #{String(bg.number).padStart(2, '0')} {bg.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 0.9. Live Zoom Classroom Button (Shown inline on sm+; tucked inside Tiện Ích on narrow phones for ultra-clean top bar!) */}
            <button
              type="button"
              data-header-zoom-btn="true"
              onClick={handleOpenZoomSafe}
              className={`hidden sm:inline-flex relative h-9 px-3 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
                zoomInClass
                  ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                  : zoomLiveCount > 0
                    ? 'rose-btn-soft text-pink-100 hover:text-white'
                    : 'bg-[#1b1033]/70 border-pink-300/35 text-pink-100 hover:text-white hover:border-pink-300/75'
              }`}
              title={
                zoomInClass
                  ? 'Đang ở trong lớp Zoom — Bấm để mở toàn màn hình'
                  : zoomCanHost
                    ? 'Mở Phòng Học Zoom (Quyền Giáo viên / Admin / Minh Anh), Bảng Trắng & Ghi Chú'
                    : 'Tham gia lớp học Zoom đang mở cùng Giáo viên'
              }
              aria-label="Phòng học Zoom trực tuyến"
            >
              <Video className={`h-3.5 w-3.5 shrink-0 ${zoomInClass ? 'text-emerald-300' : 'text-cyan-300'}`} />
              <span className="hidden lg:inline">{zoomInClass ? 'Đang Học Zoom' : 'Zoom'}</span>
              {(zoomInClass || zoomLiveCount > 0) && (
                <span className={`absolute -top-1 -right-1 min-w-[16px] px-1 py-[1px] rounded-full text-white text-[8.5px] font-black leading-none text-center border border-slate-950 ${zoomInClass ? 'bg-emerald-500' : 'bg-cyan-500'}`}>
                  {zoomInClass ? '●' : zoomLiveCount}
                </span>
              )}
            </button>

            {/* 1. Global Real-Time Community Chat (Shown inline on sm+; tucked inside Tiện Ích on narrow phones!) */}
            <button
              type="button"
              data-header-community-chat-btn="true"
              onClick={() => {
                setChatUnreadCount(0);
                window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }));
              }}
              className="hidden sm:inline-flex relative h-9 px-3 rounded-2xl text-[11px] font-black bg-[#1b1033]/70 border border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/80 transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap"
              title="Mở Kênh Chat Chung Toàn Hệ Thống (Học viên, Phụ huynh & Mời chơi 2–6 người)"
              aria-label="Kênh Chat Chung"
            >
              <MessageCircle className="h-3.5 w-3.5 text-pink-300 shrink-0" />
              <span>Chat Chung</span>
              {chatUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] px-1 py-[1px] rounded-full bg-rose-500 text-white text-[8.5px] font-black leading-none text-center border border-white">
                  {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                </span>
              )}
            </button>

            {/* 1.2. Ultra-Detailed Live Web Notification Bell (Always visible on Mobile & Desktop!) */}
            <NotificationBellButton compact />

            {/* 2. Live Study Clock Badge (Only shown inline when timer is actively ticking; otherwise tucked inside Tiện Ích!) */}
            {isTimerActive && <HeaderStudyClockButton />}

            {/* 3. User Profile + Live Learner Identity + Stars / Streak */}
            {onOpenUserProfile && (
              <button
                type="button"
                onClick={onOpenUserProfile}
                className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl bg-[#1b1033]/70 border border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/80 transition cursor-pointer active:scale-95 text-[10.5px] sm:text-[11px] font-black whitespace-nowrap shrink-0 touch-manipulation"
                title={`Hồ sơ của ${learner.fullName} — Sao thành tích & Chuỗi ngày học`}
              >
                {learner.hasRealUser && (
                  <span className="hidden lg:inline-flex items-center gap-1 pr-1.5 border-r border-white/15 text-pink-100 max-w-[116px] truncate">
                    <span className="shrink-0">{learner.avatar}</span>
                    <span className="truncate">{learner.shortName}</span>
                  </span>
                )}
                <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="font-mono-code">{progressSnap.stars}</span>
                {progressSnap.streakDays > 0 && (
                  <span className="hidden md:inline-flex items-center gap-0.5 pl-1 border-l border-white/10 text-emerald-300">
                    <Flame className="h-3 w-3 shrink-0" />
                    {progressSnap.streakDays}d
                  </span>
                )}
              </button>
            )}

            {/* 3.5. 1-Tap System-Wide Automatic Autopilot Toggle (Admin & Minh Anh ONLY; tucked in Tiện Ích on narrow phones) */}
            {canAccessSystemOps && (
              <button
                type="button"
                data-header-autopilot-btn="true"
                aria-pressed={Boolean(autopilotCfg.masterEnabled)}
                onClick={() => {
                  const next = toggleMasterAutopilot();
                  setAutopilotCfg(next);
                  addToast?.(
                    next.masterEnabled
                      ? '⚡ Đã bật Tự Động Hóa Toàn Hệ Thống (Tự đọc, Tự chuyển câu/trang, Tự bật Mic đối thoại, Tự chống lag)!'
                      : '⏸️ Đã chuyển sang chế độ điều khiển thủ công.',
                    'info'
                  );
                }}
                className={`hidden sm:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
                  autopilotCfg.masterEnabled
                    ? 'bg-gradient-to-r from-emerald-500/30 to-cyan-500/30 border-emerald-300/70 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.28)]'
                    : 'bg-slate-900/90 border-white/15 text-slate-400 hover:text-white'
                }`}
                title={
                  autopilotCfg.masterEnabled
                    ? 'Chế độ Automatic Toàn Hệ Thống ĐANG BẬT (giảm tối đa thao tác) — Bấm để tạm tắt'
                    : 'Bấm để bật Tự Động Toàn Hệ Thống (tự đọc, tự chuyển trang/câu, tự bật mic)'
                }
                aria-label="Bật tắt chế độ tự động toàn hệ thống"
              >
                <Zap className={`h-3.5 w-3.5 shrink-0 ${autopilotCfg.masterEnabled ? 'text-emerald-300 fill-emerald-300' : 'text-slate-400'}`} />
                <span className="hidden lg:inline">{autopilotCfg.masterEnabled ? 'Auto' : 'Thủ công'}</span>
              </button>
            )}

            {/* 3.8. 1-Click Dual Theme Switcher (Admin System Setting Only — hidden on student accounts!) */}
            {canAccessSystemOps && (
              <div className="hidden sm:inline-flex">
                <ThemeModeToggle variant="pill" addToast={addToast} />
              </div>
            )}

            {/* 4. Collapsible Popover: "Tiện Ích" (Clean 36×36 icon on phones, labeled pill on sm+) */}
            <div className="relative">
              <button
                type="button"
                data-header-tools-folder="true"
                aria-expanded={isToolsFolderOpen}
                onClick={() => {
                  setIsQuickAudioOpen(false);
                  setIsToolsFolderOpen((prev) => !prev);
                }}
                className={`relative inline-flex h-8 w-8 sm:h-9 sm:w-auto sm:px-3 rounded-xl sm:rounded-2xl text-[11px] font-black border transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
                  isToolsFolderOpen
                    ? 'rose-btn-primary shadow-md'
                    : 'bg-[#1b1033]/70 border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/80'
                }`}
                title={
                  canAccessSystemOps
                    ? 'Mở bảng Tiện Ích & Cài Đặt Hệ Thống (Đồng hồ 3D, Tìm nhanh, Giọng đọc, Thu gọn, Cập nhật, Khóa bé)'
                    : 'Mở bảng Tiện Ích Học Tập & Cập Nhật (Đồng hồ 3D, Tìm nhanh, Giọng đọc, Cập nhật App)'
                }
                aria-label="Mở tiện ích nhanh"
              >
                <SlidersHorizontal className={`h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0 ${isToolsFolderOpen ? 'text-white' : 'text-pink-300'}`} />
                <span className="hidden sm:inline">Tiện Ích</span>
                <ChevronDown className={`hidden sm:inline h-3 w-3 opacity-80 transition-transform ${isToolsFolderOpen ? 'rotate-180' : ''}`} />
                {(updateState.hasUpdate || (canAccessSystemOps && isChildLocked) || aiReminderCount > 0) && (
                  <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${canAccessSystemOps && isChildLocked ? 'bg-amber-400' : updateState.hasUpdate ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                )}
              </button>

              {isToolsFolderOpen && (
                <>
                  <div className="fixed inset-0 z-40 bg-slate-950/50 sm:bg-transparent" onClick={() => setIsToolsFolderOpen(false)} />
                  <div
                    data-header-tools-folder-panel="true"
                    className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+62px)] sm:top-full sm:mt-2 sm:w-[340px] max-w-[96vw] max-h-[78dvh] overflow-y-auto custom-scrollbar mx-auto z-[90] rounded-2xl sm:rounded-3xl bg-[#110c2b]/98 border border-amber-300/45 shadow-2xl p-3 sm:p-3.5 space-y-2.5 animate-fadeIn"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <span className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        <span>{canAccessSystemOps ? 'Tiện Ích & Cài Đặt Hệ Thống' : 'Tiện Ích Học Tập & Cập Nhật'}</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {activeRateDisplay.toFixed(1)}x • {activeVolDisplay}%
                      </span>
                    </div>

                    {/* Mobile-Only Quick Access Row (Zoom & Chat Chung; Theme toggle strictly Admin-only!) */}
                    <div className="grid grid-cols-2 sm:hidden gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          openGlobalZoomClassroom();
                        }}
                        className="py-2 px-2.5 rounded-xl bg-cyan-500/20 border border-cyan-300/45 text-cyan-100 text-[10.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Video className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                        <span>Lớp Zoom{zoomLiveCount > 0 ? ` (${zoomLiveCount})` : ''}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          setChatUnreadCount(0);
                          window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }));
                        }}
                        className="py-2 px-2.5 rounded-xl bg-amber-500/20 border border-amber-300/45 text-amber-100 text-[10.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                        <span>Chat Chung{chatUnreadCount > 0 ? ` (${chatUnreadCount})` : ''}</span>
                      </button>
                      {canAccessSystemOps && (
                        <div className="col-span-2 flex justify-center">
                          <ThemeModeToggle variant="pill" addToast={addToast} />
                        </div>
                      )}
                    </div>

                    <div data-even-mobile="true" className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-study-clock-btn="true"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          openStudyClockStudio();
                        }}
                        className="min-h-[48px] p-2.5 rounded-2xl bg-slate-900/90 hover:bg-fuchsia-500/20 border border-fuchsia-300/35 text-left flex items-center gap-2 cursor-pointer transition"
                      >
                        <Timer className="h-4 w-4 text-fuchsia-300 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">Đồng Hồ 3D</div>
                          <div className="text-[9.5px] text-slate-300 truncate">{isTimerActive ? 'Đang chạy' : 'Đếm giờ học'}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          onOpenCommandPalette?.();
                        }}
                        className="min-h-[48px] p-2.5 rounded-2xl bg-slate-900/90 hover:bg-cyan-500/20 border border-cyan-300/35 text-left flex items-center gap-2 cursor-pointer transition"
                      >
                        <Search className="h-4 w-4 text-cyan-300 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">Tìm Nhanh</div>
                          <div className="text-[9.5px] text-slate-300 truncate sm:hidden">Tra toàn App</div>
                          <div className="text-[9.5px] text-slate-300 truncate hidden sm:block">Phím Ctrl+K</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          setIsQuickAudioOpen(true);
                        }}
                        className="min-h-[48px] p-2.5 rounded-2xl bg-slate-900/90 hover:bg-indigo-500/20 border border-indigo-300/35 text-left flex items-center gap-2 cursor-pointer transition"
                      >
                        {activeVolDisplay === 0 ? (
                          <VolumeX className="h-4 w-4 text-rose-400 shrink-0" />
                        ) : (
                          <Volume2 className="h-4 w-4 text-indigo-300 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">Giọng Đọc</div>
                          <div className="text-[9.5px] text-slate-300 truncate">Anh–Trung–Việt</div>
                        </div>
                      </button>

                      {/* ALWAYS VISIBLE FOR ALL LEARNERS & ADMIN: App Update! */}
                      <button
                        type="button"
                        data-header-update-btn="true"
                        aria-label="Cập nhật phiên bản mới nhất"
                        onClick={() => {
                          setIsToolsFolderOpen(false);
                          setIsUpdateModalOpen(true);
                        }}
                        className={`min-h-[48px] p-2.5 rounded-2xl border text-left flex items-center gap-2 cursor-pointer transition ${
                          updateState.hasUpdate
                            ? 'bg-emerald-500/25 border-emerald-300/65 text-emerald-100'
                            : 'bg-slate-900/90 hover:bg-emerald-500/15 border-emerald-300/30 text-white'
                        }`}
                      >
                        <DownloadCloud className="h-4 w-4 text-emerald-300 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">{updateState.hasUpdate ? 'Có Bản Mới!' : 'Cập Nhật'}</div>
                          <div className="text-[9.5px] text-slate-300 truncate">Đồng bộ App</div>
                        </div>
                      </button>

                      {canAccessSystemOps && (
                        <>
                          <button
                            type="button"
                            data-system-fold-toggle="true"
                            aria-pressed={compactFold}
                            onClick={() => {
                              const next = toggleGlobalCompactFold();
                              setCompactFold(Boolean(next?.globalCompact));
                              setIsToolsFolderOpen(false);
                            }}
                            className={`min-h-[48px] p-2.5 rounded-2xl border text-left flex items-center gap-2 cursor-pointer transition ${
                              compactFold
                                ? 'bg-amber-500/25 border-amber-300/65 text-amber-100'
                                : 'bg-slate-900/90 hover:bg-cyan-500/20 border-cyan-300/30 text-white'
                            }`}
                          >
                            {compactFold ? (
                              <ChevronsUpDown className="h-4 w-4 text-amber-300 shrink-0" />
                            ) : (
                              <ChevronsDownUp className="h-4 w-4 text-cyan-300 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-[11px] font-black text-white truncate">{compactFold ? 'Mở Đủ Mục' : 'Thu Gọn Hết'}</div>
                              <div className="text-[9.5px] text-slate-300 truncate">Toàn trang</div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setIsToolsFolderOpen(false);
                              if (isChildLocked) {
                                requestUnlock(null, 'Phụ huynh bấm mở khóa từ Thư Mục Tiện Ích');
                              } else {
                                activateLock({ title: currentRoute.title || 'Bài học hiện tại', tab: activeTab });
                              }
                            }}
                            className={`min-h-[48px] p-2.5 rounded-2xl border text-left flex items-center gap-2 cursor-pointer transition ${
                              isChildLocked
                                ? 'bg-amber-400 text-slate-950 border-amber-200'
                                : 'bg-slate-900/90 hover:bg-amber-500/20 border-amber-300/35 text-white'
                            }`}
                          >
                            {isChildLocked ? (
                              <Lock className="h-4 w-4 shrink-0" />
                            ) : (
                              <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className={`text-[11px] font-black truncate ${isChildLocked ? 'text-slate-950' : 'text-white'}`}>
                                {isChildLocked ? 'Đang Khóa' : 'Khóa Bé'}
                              </div>
                              <div className={`text-[9.5px] truncate ${isChildLocked ? 'text-slate-800' : 'text-slate-300'}`}>
                                Bảo vệ phiên
                              </div>
                            </div>
                          </button>
                        </>
                      )}
                    </div>

                    {/* System-Wide Autopilot Control Matrix (Admin & Minh Anh ONLY) */}
                    {canAccessSystemOps && (
                      <div
                        data-header-autopilot-panel="true"
                        className="rounded-2xl bg-slate-950/85 border border-emerald-400/35 p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-emerald-200 flex items-center gap-1.5">
                            <Zap className="h-3.5 w-3.5 text-emerald-300" />
                            <span>Tự Động Toàn Hệ Thống (8/8)</span>
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setAutopilotCfg(enableAllAutopilot());
                                addToast?.('⚡ Đã bật Tự Động 8/8 cho toàn bộ hệ thống!', 'success');
                              }}
                              className="px-2 py-0.5 rounded-lg text-[9.5px] font-black cursor-pointer border bg-cyan-500/20 border-cyan-400/50 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition"
                              title="Bật toàn bộ 8 tính năng tự động"
                            >
                              Bật Hết
                            </button>
                            <button
                              type="button"
                              onClick={() => setAutopilotCfg(toggleMasterAutopilot())}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-black cursor-pointer border ${
                                autopilotCfg.masterEnabled
                                  ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                                  : 'bg-slate-800 text-slate-300 border-white/15'
                              }`}
                            >
                              {autopilotCfg.masterEnabled ? 'BẬT' : 'TẮT'}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {AUTOPILOT_FEATURES_CATALOG.map((item) => {
                            const active = Boolean(autopilotCfg.masterEnabled && autopilotCfg[item.key]);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                title={item.desc}
                                onClick={() =>
                                  setAutopilotCfg(
                                    updateAutopilotConfig({
                                      masterEnabled: true,
                                      [item.key]: !autopilotCfg[item.key]
                                    })
                                  )
                                }
                                className={`px-2 py-1.5 rounded-xl text-[10px] font-black border text-left transition cursor-pointer truncate ${
                                  active
                                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                                    : 'bg-slate-900 border-white/10 text-slate-400'
                                }`}
                              >
                                {item.icon} {item.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {canAccessSystemOps && (
                      <div data-even-mobile="true" className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          data-header-cursor-picker-btn="true"
                          onClick={() => {
                            setIsToolsFolderOpen(false);
                            openCuteCursorPicker();
                          }}
                          className="hidden sm:flex py-2 px-2.5 rounded-2xl bg-gradient-to-r from-pink-500/30 via-purple-500/28 to-amber-500/25 border border-pink-300/50 text-white text-[10.5px] font-black items-center justify-center gap-1 cursor-pointer hover:brightness-110 transition truncate"
                        >
                          <MousePointer2 className="h-3.5 w-3.5 text-pink-300 shrink-0" />
                          <span className="truncate">30 Con Trỏ Cute</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsToolsFolderOpen(false);
                            window.dispatchEvent(new CustomEvent('kids-toggle-bgm-player'));
                          }}
                          className="flex sm:hidden py-2 px-2.5 rounded-2xl bg-gradient-to-r from-pink-500/30 via-purple-500/28 to-amber-500/25 border border-pink-300/50 text-white text-[10.5px] font-black items-center justify-center gap-1 cursor-pointer hover:brightness-110 transition truncate"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-pink-300 shrink-0" />
                          <span className="truncate">Nhạc Chill</span>
                        </button>

                        <button
                          type="button"
                          data-header-autosleep-btn="true"
                          onClick={() => {
                            setIsToolsFolderOpen(false);
                            onOpenEcoSleep?.();
                          }}
                          className="py-2 px-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/28 via-teal-500/25 to-cyan-500/25 border border-emerald-300/50 text-emerald-100 text-[10.5px] font-black flex items-center justify-center gap-1 cursor-pointer hover:brightness-110 transition truncate"
                          title="Cài đặt Tự Động Ngủ Đông 4 tầng (Chức năng, Layout, Dữ liệu, Đóng trang)"
                        >
                          <Moon className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                          <span className="truncate">Ngủ Đông ({ecoSnap.sleepingCount || 0})</span>
                        </button>
                      </div>
                    )}

                    {/* Admin-Only System Display Studios: Density, Cloud-Glass, 20 Backdrops (100% Hidden for Students!) */}
                    {canAccessSystemOps && (
                      <>
                        {/* Eye-Friendly Compact vs Full Layout Density Switcher */}
                        <div
                          data-header-density-toggle="true"
                          className="rounded-2xl bg-slate-950/85 border border-emerald-300/35 p-2 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-emerald-200">
                              🫧 Tỷ Lệ Giao Diện Toàn Hệ Thống
                            </span>
                            <span className="text-[9.5px] text-slate-300 font-bold">Vừa tầm mắt</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {UI_DENSITY_OPTIONS.map((opt) => {
                              const active = uiDensity === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  title={opt.desc}
                                  onClick={() => {
                                    const applied = applyUiDensityToDocument(opt.id, { persistUser: true });
                                    setUiDensity(applied);
                                    addToast?.(`${opt.icon} Đã chuyển giao diện sang "${opt.fullLabel}"!`, 'success');
                                  }}
                                  className={`px-2 py-1.5 rounded-xl text-[10px] font-black border text-center transition cursor-pointer truncate ${
                                    active
                                      ? 'bg-gradient-to-r from-emerald-500/35 to-cyan-500/30 border-emerald-300 text-white'
                                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-emerald-300/45 hover:text-white'
                                  }`}
                                >
                                  {opt.icon} {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* System-Wide Translucent Silk-Frost Glass • Luminous Cloud-Veins • Theme-Synced Borders */}
                        <div
                          data-header-cloud-glass-studio="true"
                          className="rounded-2xl bg-slate-950/85 border border-cyan-300/35 p-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-cyan-200">
                              ☁️ Trong Suốt • Vân Mây • Viền Chủ Đề
                            </span>
                            <span className="text-[9.5px] text-emerald-300 font-bold">60 FPS</span>
                          </div>

                          {/* 1. Độ Trong Suốt Nền Lụa */}
                          <div className="space-y-1">
                            <div className="text-[9.5px] font-bold text-slate-300">Độ trong suốt nền lụa toàn hệ thống:</div>
                            <div className="flex items-center gap-1">
                              {GLASS_LEVEL_OPTIONS.map((opt) => {
                                const active = cloudGlassCfg.glassLevel === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    title={opt.desc}
                                    onClick={() => {
                                      const applied = applyCloudGlassConfigToDocument(
                                        { ...cloudGlassCfg, glassLevel: opt.id },
                                        { persistUser: true }
                                      );
                                      setCloudGlassCfg(applied);
                                      addToast?.(`${opt.icon} Đã bật nền "${opt.fullLabel}" toàn hệ thống!`, 'success');
                                    }}
                                    className={`flex-1 px-1.5 py-1.5 rounded-xl text-[9.5px] font-black border text-center transition cursor-pointer truncate ${
                                      active
                                        ? 'bg-gradient-to-r from-cyan-500/35 to-pink-500/30 border-cyan-300 text-white'
                                        : 'bg-slate-900 border-white/10 text-slate-300 hover:border-cyan-300/45 hover:text-white'
                                    }`}
                                  >
                                    {opt.icon} {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* 2. Họa Tiết Vân Mây Tường Vân */}
                          <div className="space-y-1">
                            <div className="text-[9.5px] font-bold text-slate-300">Vân mây tường vân trên mọi khung:</div>
                            <div className="flex items-center gap-1">
                              {CLOUD_VEIN_OPTIONS.map((opt) => {
                                const active = cloudGlassCfg.cloudVeinLevel === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    title={opt.desc}
                                    onClick={() => {
                                      const applied = applyCloudGlassConfigToDocument(
                                        { ...cloudGlassCfg, cloudVeinLevel: opt.id },
                                        { persistUser: true }
                                      );
                                      setCloudGlassCfg(applied);
                                      addToast?.(`${opt.icon} Đã chuyển vân mây: "${opt.fullLabel}"!`, 'success');
                                    }}
                                    className={`flex-1 px-1.5 py-1.5 rounded-xl text-[9.5px] font-black border text-center transition cursor-pointer truncate ${
                                      active
                                        ? 'bg-gradient-to-r from-pink-500/35 to-purple-500/30 border-pink-300 text-white'
                                        : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-300/45 hover:text-white'
                                    }`}
                                  >
                                    {opt.icon} {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* 3. Viền 4 Cạnh Theo Chủ Đề */}
                          <div className="space-y-1">
                            <div className="text-[9.5px] font-bold text-slate-300">Viền 4 cạnh theo chủ đề ({liveMotif?.name}):</div>
                            <div className="flex items-center gap-1">
                              {THEME_BORDER_SYNC_OPTIONS.map((opt) => {
                                const active = cloudGlassCfg.themeBorderSync === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    title={opt.desc}
                                    onClick={() => {
                                      const applied = applyCloudGlassConfigToDocument(
                                        { ...cloudGlassCfg, themeBorderSync: opt.id },
                                        { persistUser: true }
                                      );
                                      setCloudGlassCfg(applied);
                                      addToast?.(`${opt.icon} Đã bật chế độ viền "${opt.fullLabel}"!`, 'success');
                                    }}
                                    className={`flex-1 px-1.5 py-1.5 rounded-xl text-[9.5px] font-black border text-center transition cursor-pointer truncate ${
                                      active
                                        ? 'bg-gradient-to-r from-amber-500/35 to-rose-500/30 border-amber-300 text-white'
                                        : 'bg-slate-900 border-white/10 text-slate-300 hover:border-amber-300/45 hover:text-white'
                                    }`}
                                  >
                                    {opt.icon} {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* 4. Đổi nhanh 4 Chủ Đề Linh Vật (Strictly Even 2x2 Grid) */}
                          <div className="space-y-1">
                            <div className="text-[9.5px] font-bold text-slate-300">Thử nhanh linh vật chủ đề:</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {LAYOUT_MOTIFS_CATALOG.slice(0, 4).map((m) => {
                                const active = liveMotif?.id === m.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => {
                                      applyLayoutMotifToDocument(m.id, true);
                                      addToast?.(`${m.icon} Đã chuyển linh vật sang "${m.name}"!`, 'success');
                                    }}
                                    className={`px-2 py-1 rounded-xl text-[9.5px] font-bold border text-left flex items-center gap-1.5 cursor-pointer truncate transition ${
                                      active
                                        ? 'bg-pink-500/20 border-pink-300 text-white'
                                        : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-300/45 hover:text-white'
                                    }`}
                                  >
                                    <span
                                      className="h-2.5 w-2.5 rounded-full shrink-0 border border-white/50"
                                      style={{ background: `linear-gradient(135deg, ${m.accentA}, ${m.accentB})` }}
                                    />
                                    <span className="truncate">{m.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* 20 Kawaii Backdrops + Entrance & Sparkle Effects Studio */}
                        <div
                          data-header-20-backdrops-studio="true"
                          className="rounded-2xl bg-slate-950/85 border border-pink-400/40 p-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-pink-200">
                              🎨 20 Bộ Nền Nghệ Thuật &amp; Hiệu Ứng
                            </span>
                            <span className="text-[9.5px] font-black text-rose-300">20/20 Sẵn sàng</span>
                          </div>

                          {/* Hiệu Ứng Vào & Chuyển Động */}
                          <div className="flex items-center gap-1">
                            {VISUAL_FX_MODES.map((m) => {
                              const active = visualCfg.fxMode === m.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  title={m.desc}
                                  onClick={() => {
                                    const applied = applyVisualStudioToDocument({ fxMode: m.id }, { persistUser: true });
                                    setVisualCfg(applied);
                                    addToast?.(`${m.icon} Đã chuyển hiệu ứng toàn hệ thống sang "${m.label}"!`, 'success');
                                  }}
                                  className={`flex-1 px-1.5 py-1.5 rounded-xl text-[9.5px] font-black border text-center transition cursor-pointer truncate ${
                                    active
                                      ? 'bg-pink-500/30 border-pink-300 text-white'
                                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-300/45'
                                  }`}
                                >
                                  {m.icon} {m.label}
                                </button>
                              );
                            })}
                          </div>

                          {/* Độ nét 20 nền */}
                          <div className="flex items-center gap-1">
                            {BACKDROP_CLARITY_MODES.map((cm) => {
                              const active = visualCfg.backdropClarity === cm.id;
                              return (
                                <button
                                  key={cm.id}
                                  type="button"
                                  title={cm.desc}
                                  onClick={() => {
                                    const applied = applyVisualStudioToDocument({ backdropClarity: cm.id }, { persistUser: true });
                                    setVisualCfg(applied);
                                    addToast?.(`${cm.icon} Đã bật chế độ "${cm.label}"!`, 'success');
                                  }}
                                  className={`flex-1 px-2 py-1 rounded-xl text-[9.5px] font-black border text-center transition cursor-pointer truncate ${
                                    active
                                      ? 'bg-rose-500/28 border-rose-300 text-white'
                                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-rose-300/45'
                                  }`}
                                >
                                  {cm.icon} {cm.label}
                                </button>
                              );
                            })}
                          </div>

                          {/* All 20 Kawaii Backdrops Live Picker */}
                          <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                            {KAWAII_BACKDROPS_CATALOG.map((bg) => {
                              const active = visualCfg.effectiveBackdropId === bg.id;
                              return (
                                <button
                                  key={bg.id}
                                  type="button"
                                  onClick={() => {
                                    const applied = applyVisualStudioToDocument(
                                      { userBackdropId: bg.id, backdropClarity: 'crisp' },
                                      { persistUser: true }
                                    );
                                    setVisualCfg(applied);
                                    addToast?.(`${bg.icon} Đã đổi sang nền "${bg.name}"!`, 'success');
                                  }}
                                  className={`px-2 py-1.5 rounded-xl text-[9.5px] font-bold border text-left flex items-center gap-1.5 cursor-pointer truncate transition ${
                                    active
                                      ? 'bg-pink-500/25 border-pink-300 text-white'
                                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-300/45 hover:text-white'
                                  }`}
                                >
                                  <span
                                    className="h-3 w-3 rounded-full shrink-0 border border-white/60"
                                    style={{ background: bg.previewSwatch || '#f472b6' }}
                                  />
                                  <span className="truncate">{bg.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {/* 3-Tier Subscription Plan & Upgrade CTA */}
                    <button
                      type="button"
                      data-header-subscription-btn="true"
                      onClick={() => {
                        setIsToolsFolderOpen(false);
                        openSubscriptionUpgradeModal({ tier: subState?.tier === 'basic' ? 'advanced' : 'vip_pro' });
                      }}
                      className="w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-pink-500/30 via-rose-500/25 to-fuchsia-500/30 border border-pink-300/60 text-white text-[11px] font-black flex items-center justify-between gap-2 cursor-pointer hover:brightness-110 transition"
                    >
                      <span>{activeTierMeta.icon} Gói hiện tại: {activeTierMeta.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-pink-400 text-slate-950 text-[9.5px] font-black">
                        Nâng Cấp / Nạp VIP →
                      </span>
                    </button>

                    {/* Quick 6-Style Luxury Vietnamese Typography Switcher (Admin System Setting Only!) */}
                    {canAccessSystemOps && (
                      <div
                        data-header-font-studio="true"
                        className="rounded-2xl bg-slate-950/85 border border-pink-300/30 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-pink-200">
                            🖋️ Phông Chữ Tiếng Việt Siêu Đẹp
                          </span>
                          <span className="text-[9.5px] text-amber-200/90 font-semibold">6 bộ chuẩn dấu</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {SYSTEM_FONT_PRESETS.map((fp) => {
                            const selected = activeFontPreset === fp.id;
                            return (
                              <button
                                key={fp.id}
                                type="button"
                                title={fp.desc}
                                onClick={() => {
                                  const applied = applyTypographyPresetToDocument(fp.id, { persistUser: true });
                                  setActiveFontPreset(applied);
                                  addToast?.(`🖋️ Đã đổi phông chữ sang "${fp.name}"!`, 'success');
                                }}
                                className={`px-2 py-1.5 rounded-xl text-[10px] font-bold border text-left transition cursor-pointer truncate ${
                                  selected
                                    ? 'bg-gradient-to-r from-pink-500/30 to-indigo-500/30 border-amber-300/70 text-white'
                                    : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-300/40 hover:text-white'
                                }`}
                              >
                                {fp.icon} {fp.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsToolsFolderOpen(false);
                        window.dispatchEvent(new CustomEvent('kids-open-ai-copilot', { detail: { mode: 'tutor', view: aiReminderCount > 0 ? 'reminders' : 'chat' } }));
                      }}
                      className="w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-violet-500/35 via-fuchsia-500/28 to-cyan-500/28 border border-fuchsia-300/45 text-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 transition"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      <span>Mở Gia Sư AI Song Ngữ {aiReminderCount > 0 ? `(${aiReminderCount} nhắc nhở)` : ''}</span>
                    </button>
                  </div>
                </>
              )}

              {isQuickAudioOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsQuickAudioOpen(false)} />
                  <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+60px)] sm:top-full sm:mt-2 sm:w-96 max-w-[94vw] mx-auto z-[90] rounded-3xl bg-[#0a0f24]/96 border border-indigo-400/50 shadow-2xl p-3.5 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                      <span className="text-xs font-black text-white">
                        🎛️ Tốc Độ &amp; Âm Lượng Toàn Hệ Thống
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsQuickAudioOpen(false);
                            setVoiceStudioTab('vi');
                            setIsVoiceStudioOpen(true);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-400/45 text-[10px] font-black text-emerald-200 cursor-pointer whitespace-nowrap"
                          title="Mở cài đặt giọng đọc tiếng Việt (3 miền & AI Offline)"
                        >
                          🇻🇳 Giọng Việt
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsQuickAudioOpen(false);
                            setVoiceStudioTab(null);
                            setIsVoiceStudioOpen(true);
                          }}
                          className="px-2 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 border border-indigo-400/40 text-[10px] font-black text-indigo-200 cursor-pointer whitespace-nowrap"
                        >
                          Studio Đầy Đủ →
                        </button>
                      </div>
                    </div>
                    <Suspense fallback={<div className="py-4 text-center text-xs text-slate-400">Đang tải điều khiển âm thanh...</div>}>
                      <GlobalSpeechControlBar
                        langMode={isZhRoute ? 'zh' : 'en'}
                        variant="compact"
                      />
                    </Suspense>
                  </div>
                </>
              )}
            </div>

            {/* 5. All-in-One App Launcher Button (Desktop/Tablet; Mobile uses Bottom Dock 'Tất Cả') */}
            <button
              type="button"
              onClick={() => setIsLauncherOpen(true)}
              className="hidden md:inline-flex h-9 items-center gap-1 px-3 rounded-2xl bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 border border-pink-300/45 text-white text-[11px] font-black shadow-sm hover:brightness-110 transition cursor-pointer whitespace-nowrap shrink-0"
              title="Mở Menu Tất Cả Chức Năng & Cài Đặt"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-pink-300 shrink-0" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      <Suspense fallback={null}>
        {isVoiceStudioOpen && (
          <NativeVoiceStudioModal
            isOpen={isVoiceStudioOpen}
            onClose={() => {
              setIsVoiceStudioOpen(false);
              setVoiceStudioTab(null);
            }}
            addToast={addToast}
            initialLangTab={voiceStudioTab || (isZhRoute ? 'zh' : 'en')}
          />
        )}

        {isLauncherOpen && (
          <AppLauncherDrawer
            isOpen={isLauncherOpen}
            onClose={() => setIsLauncherOpen(false)}
            activeTab={activeTab}
            onSelectTab={navigateSafe}
            isChildLocked={isChildLocked}
            onToggleChildLock={() => {
              if (isChildLocked) {
                requestUnlock(null, 'Phụ huynh bấm mở khóa trong Menu');
              } else {
                activateLock({ title: currentRoute.title || 'Bài học hiện tại', tab: activeTab });
              }
            }}
            onOpenLongman={onOpenLongman}
            onOpenEcoSleep={onOpenEcoSleep}
            onOpenVault={onOpenVault}
            onOpenSessionGuard={onOpenSessionGuard}
            onOpenAppUpdate={() => setIsUpdateModalOpen(true)}
            hasAppUpdate={updateState.hasUpdate}
            sessionLockEnabled={sessionLockEnabled}
            ecoSnap={ecoSnap}
            isMinhAnh={isMinhAnh}
            canUseDailyPlanner={canUseDailyPlanner}
            canAccessSystemOps={canAccessSystemOps}
            onSwitchActor={(actor) => {
              if (isChildLocked) {
                requestUnlock(() => onSwitchActor?.(actor), 'Xác thực để đổi chế độ');
                return;
              }
              onSwitchActor?.(actor);
            }}
            onLogout={() => {
              if (isChildLocked) {
                requestUnlock(onLogout, 'Xác thực phụ huynh để đăng xuất');
                return;
              }
              onLogout?.();
            }}
            isCoStudyConnected={isCoStudyConnected}
            coStudyRoomCode={coStudyRoom?.roomState?.roomCode}
          />
        )}
        {isUpdateModalOpen && (
          <AppUpdateModal
            isOpen={isUpdateModalOpen}
            onClose={() => setIsUpdateModalOpen(false)}
            addToast={addToast}
          />
        )}
      </Suspense>
    </>
  );
});
