import { useState, useEffect, Suspense } from 'react';
import { Volume2, VolumeX, Lock, ShieldCheck, Search, Star, Flame, LayoutGrid, Sparkles, ChevronLeft, DownloadCloud, PanelLeftClose, PanelLeftOpen, Timer, ChevronsDownUp, ChevronsUpDown, MessageCircle } from 'lucide-react';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig } from '../services/liveSystemConfig.js';
import { resolveLayoutMotif } from '../constants/layoutMotifsCatalog.js';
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
  getVoiceSettings,
  subscribeVoiceSettings
} from '../services/nativeSpeechEngine.js';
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

export function Header({
  activeTab,
  setActiveTab,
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
  sidebarDesktopMode = 'hidden',
  isMobileSidebarOpen = false,
  onToggleVerticalSidebar,
  addToast
}) {
  const isMinhAnh = Boolean(canUseDailyPlanner);
  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [voiceStudioTab, setVoiceStudioTab] = useState(null);
  const [isQuickAudioOpen, setIsQuickAudioOpen] = useState(false);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [aiReminderCount, setAiReminderCount] = useState(0);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [liveMotif, setLiveMotif] = useState(() => resolveLayoutMotif(getLiveSystemSnapshot()?.systemConfig?.layoutMotifId));
  useEffect(() => {
    const onCount = (e) => setAiReminderCount(Math.max(0, Number(e?.detail?.urgentCount) || 0));
    const onChatEv = (e) => {
      if (e?.detail?.action === 'new_message') {
        setChatUnreadCount((c) => Math.min(99, c + 1));
      }
    };
    const onChatOpen = () => setChatUnreadCount(0);
    const unsubCfg = subscribeLiveSystemConfig((snap) => {
      setLiveMotif(resolveLayoutMotif(snap?.systemConfig?.layoutMotifId));
    });
    window.addEventListener('kids-ai-reminder-count', onCount);
    window.addEventListener('kids-community-chat-event', onChatEv);
    window.addEventListener('kids-open-community-chat', onChatOpen);
    return () => {
      unsubCfg();
      window.removeEventListener('kids-ai-reminder-count', onCount);
      window.removeEventListener('kids-community-chat-event', onChatEv);
      window.removeEventListener('kids-open-community-chat', onChatOpen);
    };
  }, []);
  const [updateState, setUpdateState] = useState(getAppUpdateState);
  const [voiceSettings, setVoiceSettings] = useState(getVoiceSettings);
  const [progressSnap, setProgressSnap] = useState(getUnifiedProgressSnapshot);
  const [ecoSnap, setEcoSnap] = useState(getLifecycleSnapshot);
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();
  const coStudyRoom = useCoStudyRoom();
  const isCoStudyConnected = coStudyRoom?.isConnected;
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
    const unsubEco = subscribeLifecycle(setEcoSnap);
    const unsubUpdate = subscribeAppUpdate(setUpdateState);
    const openLauncher = () => setIsLauncherOpen(true);
    const openUpdate = () => setIsUpdateModalOpen(true);
    const openVoiceStudio = (e) => {
      const requestedTab = e?.detail?.langTab || null;
      setVoiceStudioTab(requestedTab);
      setIsVoiceStudioOpen(true);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsQuickAudioOpen(false);
    };
    window.addEventListener('kids-open-app-launcher', openLauncher);
    window.addEventListener('kids-open-app-update', openUpdate);
    window.addEventListener('kids-open-voice-studio', openVoiceStudio);
    window.addEventListener('keydown', onEsc);
    return () => {
      unsub();
      unsubProg();
      unsubEco();
      unsubUpdate();
      window.removeEventListener('kids-open-app-launcher', openLauncher);
      window.removeEventListener('kids-open-app-update', openUpdate);
      window.removeEventListener('kids-open-voice-studio', openVoiceStudio);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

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

  return (
    <>
      <header className="mobile-top-header w-full mx-auto rounded-[20px] sm:rounded-[24px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 border border-pink-200/25 bg-[#0f0b24]/95 select-none transition-colors duration-200">
        {/* Clean Single-Row Top Bar (Horizontal nav rail removed in favor of Collapsible Vertical Sidebar) */}
        <div className="flex items-center justify-between gap-2 flex-nowrap">
          {/* Left: Vertical Sidebar Toggle + Dynamic Back/Route Title or Brand Emblem */}
          <div className="flex items-center gap-2 min-w-0 shrink">
            {onToggleVerticalSidebar && (
              <button
                type="button"
                data-sidebar-header-toggle="true"
                onClick={onToggleVerticalSidebar}
                aria-expanded={sidebarDesktopMode !== 'hidden' || isMobileSidebarOpen}
                className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-2xl border text-[11px] font-black transition cursor-pointer active:scale-95 touch-manipulation whitespace-nowrap ${sidebarDesktopMode !== 'hidden'
                  ? 'w-9 lg:bg-pink-500/22 lg:border-pink-300/55 lg:text-pink-100 bg-slate-900/90 border-pink-300/30 text-pink-200 hover:border-pink-300/70'
                  : 'w-9 lg:w-auto lg:px-2.5 bg-slate-900/90 border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/75'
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
              className="flex items-center gap-2 cursor-pointer group min-w-0 text-left shrink overflow-hidden"
              title="Về Trung Tâm Học Tập"
            >
              {!isOnHome && (
                <span className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/[0.09] border border-pink-200/20 text-pink-100 shrink-0 active:scale-90 transition">
                  <ChevronLeft className="h-4 w-4" />
                </span>
              )}

              <div className={`${!isOnHome ? 'hidden md:flex' : 'flex'} relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-2xl overflow-hidden border-2 border-pink-200/75 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300 shadow-[0_4px_14px_rgba(244,114,182,0.35)]`}>
                <img src="/icons/icon-96.png" alt="Kids Academy" className="w-full h-full object-cover" />
              </div>

              <div className="min-w-0 overflow-hidden">
                <div className="flex items-center gap-1 min-w-0">
                  {!isOnHome && (
                    <span className="hidden sm:flex md:hidden items-center gap-1.5 min-w-0">
                      <span className="text-base shrink-0 leading-none">{currentRoute.icon}</span>
                      <span className="text-[14px] font-black text-white truncate font-heading">
                        {currentRoute.path || currentRoute.title}
                      </span>
                    </span>
                  )}
                  <span className={`header-brand-wordmark ${!isOnHome ? 'hidden md:inline' : 'hidden sm:inline'} text-[14px] sm:text-[15px] font-black tracking-tight bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent font-heading whitespace-nowrap`}>
                    Kids Academy 🇻🇳
                  </span>
                  <span
                    className="hidden 2xl:inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-white/[0.08] border border-amber-300/35 text-[10px] font-black text-amber-100 whitespace-nowrap"
                    title={`Họa tiết đang bật: ${liveMotif.name} • Linh vật: ${liveMotif.mascotName}`}
                  >
                    <span>{liveMotif.icon}</span>
                    <span>{liveMotif.mascotEmoji}</span>
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Right: Decluttered Single-Row Utility Strip */}
          <div className="flex items-center justify-end gap-1.5 min-w-0 shrink-0">
            {/* Mobile-only 1-Tap AI Copilot Button (replaces obstructing floating AI bubble on phones) */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('kids-open-ai-copilot', { detail: { mode: 'tutor', view: aiReminderCount > 0 ? 'reminders' : 'chat' } }))}
              className="relative md:hidden inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-black bg-gradient-to-r from-violet-500/35 via-fuchsia-500/28 to-cyan-500/28 border border-fuchsia-300/45 text-white items-center justify-center gap-1 cursor-pointer active:scale-95 transition shrink-0 touch-manipulation"
              title={aiReminderCount > 0 ? `Mở Gia Sư AI (${aiReminderCount} nhắc nhở ưu tiên)` : 'Mở Gia Sư AI Song Ngữ'}
              aria-label="Mở Gia Sư AI"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>AI</span>
              {aiReminderCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] px-1 py-[1px] rounded-full bg-rose-500 text-white text-[8.5px] font-black leading-none text-center border border-white">
                  {aiReminderCount > 9 ? '9+' : aiReminderCount}
                </span>
              )}
            </button>

            {/* 1-Tap Global Real-Time Community Chat Button (Students + Parents + Admin) */}
            <button
              type="button"
              data-header-community-chat-btn="true"
              onClick={() => {
                setChatUnreadCount(0);
                window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }));
              }}
              className="relative inline-flex h-9 w-9 lg:w-auto lg:px-2.5 rounded-2xl text-[11px] font-black bg-gradient-to-r from-pink-500/25 via-rose-500/25 to-amber-500/25 border border-amber-300/45 text-amber-100 hover:text-white hover:border-amber-200 transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap"
              title="Mở Kênh Chat Chung Toàn Hệ Thống (Học viên, Phụ huynh & Mời chơi 2–6 người)"
              aria-label="Kênh Chat Chung"
            >
              <MessageCircle className="h-4 w-4 lg:h-3.5 lg:w-3.5 text-amber-300 shrink-0" />
              <span className="hidden lg:inline">Chat Chung</span>
              {chatUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] px-1 py-[1px] rounded-full bg-rose-500 text-white text-[8.5px] font-black leading-none text-center border border-white">
                  {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                </span>
              )}
            </button>

            {/* 1-Tap Super 3D Study Timer Clock Button */}
            <HeaderStudyClockButton />

            {/* 1-Tap System-Wide Foldable / Compact Mode Toggle (Applies Across Entire App!) */}
            <HeaderSystemFoldButton />

            {/* Global Command Palette (Ctrl+K) — hidden on narrow <sm phones so Header stays spacious & zero-overlap */}
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="hidden sm:inline-flex h-9 w-9 lg:w-auto lg:px-2.5 rounded-2xl text-[11px] font-bold bg-slate-900/90 border border-cyan-400/30 text-cyan-300 hover:text-white hover:border-cyan-400/70 transition items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 touch-manipulation"
                title="Tìm kiếm nhanh phân hệ & từ vựng Anh–Trung (Ctrl+K)"
                aria-label="Tìm nhanh"
              >
                <Search className="h-4 w-4 lg:h-3.5 lg:w-3.5 shrink-0" />
                <span className="hidden 2xl:inline">Tìm nhanh</span>
              </button>
            )}

            {/* Native Voice Speed & Volume Quick Sliders + Studio Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsQuickAudioOpen((prev) => !prev)}
                className={`h-9 w-9 lg:w-auto lg:px-2.5 rounded-2xl text-[11px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer active:scale-95 shrink-0 touch-manipulation ${isQuickAudioOpen
                  ? 'bg-indigo-600/35 border-indigo-400 text-white'
                  : 'bg-slate-900/90 border-indigo-400/30 text-indigo-200 hover:text-white hover:border-indigo-400'
                  }`}
                title="Chỉnh nhanh Tốc Độ & Âm Lượng đọc"
                aria-label="Âm thanh và tốc độ đọc"
              >
                {activeVolDisplay === 0 ? (
                  <VolumeX className="h-4 w-4 lg:h-3.5 lg:w-3.5 text-rose-400 shrink-0" />
                ) : (
                  <Volume2 className="h-4 w-4 lg:h-3.5 lg:w-3.5 text-cyan-300 shrink-0" />
                )}
                <span className="hidden 2xl:inline font-mono-code">
                  {activeRateDisplay.toFixed(1)}x
                </span>
              </button>

              {isQuickAudioOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsQuickAudioOpen(false)}
                  />
                  <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+60px)] sm:top-full sm:mt-2 sm:w-96 max-w-[94vw] mx-auto z-[90] rounded-3xl bg-[#0a0f24]/95 border border-indigo-400/50 shadow-2xl backdrop-blur-xl p-3.5 space-y-2.5 animate-fadeIn">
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

            {/* 1-Tap App Update Button (Shown on mobile ONLY when update is available to keep phone bar spacious; always in Menu & sm+) */}
            <button
              type="button"
              onClick={() => setIsUpdateModalOpen(true)}
              className={`relative h-9 items-center justify-center gap-1 px-2.5 rounded-2xl text-[11px] font-black transition cursor-pointer active:scale-95 border whitespace-nowrap shrink-0 touch-manipulation ${updateState.hasUpdate
                ? 'inline-flex bg-gradient-to-r from-emerald-500/35 to-cyan-500/35 border-emerald-300 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.4)]'
                : 'hidden sm:inline-flex bg-slate-900/90 border-cyan-400/25 text-cyan-200 hover:text-white hover:border-cyan-400/60'
                }`}
              title={
                updateState.hasUpdate
                  ? '🚀 Đã có phiên bản mới! Bấm để cập nhật an toàn ngay'
                  : 'Kiểm tra & cập nhật phiên bản mới nhất'
              }
              aria-label="Cập nhật phiên bản mới nhất"
            >
              <DownloadCloud className="h-3.5 w-3.5 shrink-0" />
              <span className={updateState.hasUpdate ? 'inline' : 'hidden 2xl:inline'}>
                {updateState.hasUpdate ? 'Mới!' : 'Cập nhật'}
              </span>
              {updateState.hasUpdate && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950" />
              )}
            </button>

            {/* User Profile + Live Stars / Streak */}
            {onOpenUserProfile && (
              <button
                type="button"
                onClick={onOpenUserProfile}
                className="inline-flex h-9 items-center gap-1 sm:gap-1.5 px-2.5 rounded-2xl bg-slate-900/90 border border-amber-400/30 text-amber-200 hover:text-white hover:border-amber-400/70 transition cursor-pointer active:scale-95 text-[11px] font-black whitespace-nowrap shrink-0 touch-manipulation"
                title="Hồ sơ học tập, Sao thành tích & Chuỗi ngày học"
              >
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="font-mono-code">{progressSnap.stars}</span>
                {progressSnap.streakDays > 0 && (
                  <span className="hidden md:inline-flex items-center gap-0.5 pl-1 border-l border-white/10 text-emerald-300">
                    <Flame className="h-3 w-3 shrink-0" />
                    {progressSnap.streakDays}d
                  </span>
                )}
              </button>
            )}

            {/* Kid Lock (Desktop/Tablet header; also 1-tap inside Menu on mobile) */}
            <button
              type="button"
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(null, 'Phụ huynh bấm mở khóa trên thanh tiêu đề');
                } else {
                  activateLock({ title: currentRoute.title || 'Bài học hiện tại', tab: activeTab });
                }
              }}
              className={`hidden md:inline-flex h-9 px-2.5 rounded-2xl text-[11px] font-bold transition items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${isChildLocked
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-900/90 border-pink-300/15 text-amber-300 hover:text-white hover:border-amber-400/40'
                }`}
              title={isChildLocked ? 'Đang bật Khóa Trẻ Em' : 'Bật Khóa Trẻ Em an toàn'}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5 shrink-0" /> : <ShieldCheck className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden 2xl:inline">{isChildLocked ? 'Đã Khóa' : 'Khóa Bé'}</span>
            </button>

            {/* All-in-One App Launcher Button (Desktop/Tablet; Mobile uses the bottom tab bar's 'Tất Cả' button) */}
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
}
