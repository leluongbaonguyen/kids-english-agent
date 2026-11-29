import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, Lock, ShieldCheck, Search, Star, Flame, Moon, LayoutGrid, Timer, Zap, X } from 'lucide-react';
import { subscribeLifecycle, getLifecycleSnapshot } from '../services/resourceLifecycleManager.js';
import { ROUTE_MAP, PRIMARY_NAV_ITEMS } from './PageLocationBar.jsx';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { NativeVoiceStudioModal } from './NativeVoiceStudioModal.jsx';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';
import { AppLauncherDrawer } from './AppLauncherDrawer.jsx';
import {
  getVoiceSettings,
  subscribeVoiceSettings,
  subscribeSpeechCountdown,
  getCountdownState,
  skipPreSpeechDelay,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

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
  onOpenLongman,
  onOpenUserProfile,
  addToast
}) {
  const isMinhAnh = currentActor === 'minh_anh';
  const currentRoute = ROUTE_MAP[activeTab] || ROUTE_MAP['home'];
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [isQuickAudioOpen, setIsQuickAudioOpen] = useState(false);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [voiceSettings, setVoiceSettings] = useState(getVoiceSettings);
  const [countdown, setCountdown] = useState(getCountdownState);
  const [progressSnap, setProgressSnap] = useState(getUnifiedProgressSnapshot);
  const [ecoSnap, setEcoSnap] = useState(getLifecycleSnapshot);
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();
  const coStudyRoom = useCoStudyRoom();
  const isCoStudyConnected = coStudyRoom?.isConnected;
  const isZhRoute = activeTab === 'chinese_dict' || activeTab === 'zh_flip_game';
  const activeDelaySec = ((voiceSettings.startDelayMs ?? 2000) / 1000).toFixed(1);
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
    const unsubCd = subscribeSpeechCountdown(setCountdown);
    const unsubProg = subscribeLearningProgress(setProgressSnap);
    const unsubEco = subscribeLifecycle(setEcoSnap);
    const openLauncher = () => setIsLauncherOpen(true);
    window.addEventListener('kids-open-app-launcher', openLauncher);
    return () => {
      unsub();
      unsubCd();
      unsubProg();
      unsubEco();
      window.removeEventListener('kids-open-app-launcher', openLauncher);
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

  return (
    <>
      <header className="w-full max-w-7xl mx-auto rounded-2xl sm:rounded-3xl px-2.5 sm:px-4 py-2 border border-pink-300/25 bg-gradient-to-r from-[#16102b]/95 via-[#1a1335]/95 to-[#121836]/95 shadow-[0_10px_30px_rgba(236,72,153,0.18)] backdrop-blur-xl mb-1.5 select-none">
        {/* Tier 1: Balanced Single-Row Top Bar (Logo Left · Controls Right) */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
          {/* Left: Clean Brand Emblem -> navigates to Learning Hub ('home') */}
          <button
            type="button"
            onClick={() => navigateSafe('home', 'Bé bấm vào logo để về Trung Tâm')}
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer group min-w-0 text-left shrink-0"
            title="Về Trung Tâm Học Tập V10.0 3D"
          >
            <div className="relative flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl overflow-hidden border-2 border-pink-200/75 group-hover:scale-105 transition-transform shadow-[0_4px_16px_rgba(244,114,182,0.45)]">
              <img src="/icons/icon-96.png" alt="Kids Academy" className="w-full h-full object-cover" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-[11px] sm:text-sm font-black tracking-tight bg-gradient-to-r from-pink-200 via-white to-cyan-200 bg-clip-text text-transparent font-heading whitespace-nowrap">
                  <span className="sm:hidden">KIDS</span>
                  <span className="hidden sm:inline">KIDS ACADEMY</span>
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-500/25 to-cyan-500/25 text-pink-100 border border-pink-300/50 text-[9px] font-black uppercase shadow">
                  ✨ V10 3D
                </span>
              </div>
              <div className="hidden text-[10px] text-slate-400 font-semibold truncate">
                {currentRoute.icon} {currentRoute.path}
              </div>
            </div>
          </button>

          {/* Right: Clean Single-Row Utility Strip (Zero Wrap, Zero Clutter) */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5 min-w-0 shrink-0">
            {/* Quick Longman Lookup */}
            {onOpenLongman && (
              <button
                type="button"
                onClick={onOpenLongman}
                className="inline-flex px-2 sm:px-2.5 py-1.5 rounded-2xl text-[11px] font-bold bg-slate-900/90 border border-pink-300/15 text-cyan-300 hover:text-white hover:border-cyan-400/50 transition items-center gap-1 cursor-pointer shrink-0"
                title="Tra nhanh Từ điển Anh–Anh–Việt Longman"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Tra Anh</span>
              </button>
            )}

            {/* Native Voice Speed & Volume Quick Sliders + Studio Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsQuickAudioOpen((prev) => !prev)}
                className={`px-2 sm:px-2.5 py-1.5 rounded-2xl text-[11px] font-bold border transition flex items-center gap-1 cursor-pointer shrink-0 ${
                  isQuickAudioOpen
                    ? 'bg-indigo-600/35 border-indigo-400 text-white'
                    : 'bg-slate-900/90 border-indigo-400/35 text-indigo-200 hover:text-white hover:border-indigo-400'
                }`}
                title="Mở nhanh thanh trượt Tốc Độ & Âm Lượng toàn hệ thống"
              >
                {activeVolDisplay === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                )}
                <span className="hidden sm:inline font-mono-code">
                  {activeRateDisplay.toFixed(2)}x • {activeVolDisplay}%
                </span>
                <span className="sm:hidden font-mono-code text-[10px]">
                  {activeRateDisplay.toFixed(1)}x
                </span>
              </button>

              {isQuickAudioOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsQuickAudioOpen(false)}
                  />
                  <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[calc(env(safe-area-inset-top,0px)+64px)] sm:top-full sm:mt-2 sm:w-96 max-w-[94vw] mx-auto z-50 rounded-3xl bg-slate-950/98 border border-indigo-400/50 shadow-2xl p-3.5 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                      <span className="text-xs font-black text-white">
                        🎛️ Tốc Độ &amp; Âm Lượng Toàn Hệ Thống
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsQuickAudioOpen(false);
                          setIsVoiceStudioOpen(true);
                        }}
                        className="px-2 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 border border-indigo-400/40 text-[10px] font-black text-indigo-200 cursor-pointer"
                      >
                        Studio Đầy Đủ →
                      </button>
                    </div>
                    <GlobalSpeechControlBar
                      langMode={isZhRoute ? 'zh' : 'en'}
                      variant="compact"
                    />
                  </div>
                </>
              )}
            </div>

            {/* User Profile + Live Stars / Streak */}
            {onOpenUserProfile && (
              <button
                type="button"
                onClick={onOpenUserProfile}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-2xl bg-slate-900/90 border border-amber-400/30 text-amber-200 hover:text-white hover:border-amber-400/70 transition cursor-pointer text-[11px] font-black whitespace-nowrap shrink-0"
                title="Hồ sơ học tập, Sao thành tích & Chuỗi ngày học"
              >
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="font-mono-code">{progressSnap.stars}</span>
                {progressSnap.streakDays > 0 && (
                  <span className="hidden sm:inline-flex items-center gap-0.5 pl-1 border-l border-white/10 text-emerald-300">
                    <Flame className="h-3 w-3 shrink-0" />
                    {progressSnap.streakDays}d
                  </span>
                )}
              </button>
            )}

            {/* Kid Lock */}
            <button
              type="button"
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(null, 'Phụ huynh bấm mở khóa trên thanh tiêu đề');
                } else {
                  activateLock({ title: currentRoute.title || 'Bài học hiện tại', tab: activeTab });
                }
              }}
              className={`px-2 sm:px-2.5 py-1.5 rounded-2xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                isChildLocked
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-900/90 border-pink-300/15 text-amber-300 hover:text-white hover:border-amber-400/40'
              }`}
              title={isChildLocked ? 'Đang bật Khóa Trẻ Em' : 'Bật Khóa Trẻ Em an toàn'}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5 shrink-0" /> : <ShieldCheck className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden lg:inline">{isChildLocked ? 'Đã Khóa' : 'Khóa Bé'}</span>
            </button>

            {/* Eco Auto-Sleep Status Pill (Desktop) */}
            {onOpenEcoSleep && (
              <button
                type="button"
                onClick={onOpenEcoSleep}
                className={`hidden md:inline-flex px-2.5 py-1.5 rounded-2xl text-[11px] font-bold transition items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                  ecoSnap.ecoMode === 'eco'
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900/90 border-cyan-500/30 text-cyan-200 hover:text-white hover:border-cyan-400'
                }`}
                title={`Tiết kiệm tài nguyên: ${ecoSnap.ecoModeMeta?.label || 'Tự động'} (${ecoSnap.sleepingCount} đang ngủ)`}
              >
                <Moon className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span className="hidden xl:inline">{ecoSnap.ecoModeMeta?.shortLabel || 'Eco'}</span>
                {ecoSnap.sleepingCount > 0 && (
                  <span className="px-1 rounded bg-emerald-500/20 text-emerald-300 font-mono-code text-[10px]">
                    {ecoSnap.sleepingCount}💤
                  </span>
                )}
              </button>
            )}

            {/* All-in-One App Launcher Button */}
            <button
              type="button"
              onClick={() => setIsLauncherOpen(true)}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-2xl bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 border border-pink-300/45 text-white text-[10.5px] sm:text-[11px] font-black shadow-md hover:brightness-110 transition cursor-pointer whitespace-nowrap shrink-0"
              title="Mở Menu Tất Cả Chức Năng & Cài Đặt"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-pink-300 shrink-0" />
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Tier 2: Evenly Divided, Centered 10-Tab Navigation Bar (5x2 Tablet/Laptop, 10x1 Wide Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:grid grid-cols-5 xl:grid-cols-10 gap-1.5 mt-2 pt-2 border-t border-white/[0.06] w-full"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              activeTab === item.id ||
              (item.id === 'memory_game' && (activeTab === 'games' || activeTab === 'quiz'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateSafe(item.id)}
                className={`w-full px-1.5 xl:px-2 py-1.5 rounded-2xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap touch-anchor-btn ${
                  isActive
                    ? 'btn-3d-kawaii bg-gradient-to-r from-pink-500/40 via-purple-500/35 to-cyan-500/40 text-white border border-pink-300/75'
                    : 'bg-slate-900/65 text-pink-100/80 hover:text-white hover:bg-purple-950/60 border border-pink-300/10 hover:-translate-y-0.5'
                }`}
                title={item.label}
              >
                <span
                  data-4d-icon="true"
                  className={`icon-4d-nav text-xs shrink-0 ${isActive ? 'icon-4d-nav-active' : ''}`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <NativeVoiceStudioModal
        isOpen={isVoiceStudioOpen}
        onClose={() => setIsVoiceStudioOpen(false)}
        addToast={addToast}
        initialLangTab={isZhRoute ? 'zh' : 'en'}
      />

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
        sessionLockEnabled={sessionLockEnabled}
        ecoSnap={ecoSnap}
        isMinhAnh={isMinhAnh}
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

      {/* GLOBAL FLOATING 2-SECOND PRE-SPEECH COUNTDOWN INDICATOR */}
      {countdown.remainingMs > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+128px)] md:bottom-20 right-3 sm:right-4 z-[99990] max-w-[calc(100vw-24px)] w-full sm:w-80 rounded-2xl bg-slate-950/95 border-2 border-amber-400/70 shadow-2xl p-3 space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Timer className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="text-xs font-black text-white truncate">
                  Chuẩn bị đọc: <span className="text-amber-300">"{countdown.word}"</span>
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-mono-code text-xs font-black shrink-0">
                {(countdown.remainingMs / 1000).toFixed(1)}s
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-[width] duration-75"
                style={{
                  width: `${
                    countdown.totalMs > 0
                      ? Math.max(0, Math.min(100, (countdown.remainingMs / countdown.totalMs) * 100))
                      : 0
                  }%`
                }}
              />
            </div>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={skipPreSpeechDelay}
                className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 text-[11px] font-black cursor-pointer flex items-center gap-1"
              >
                <Zap className="h-3 w-3" />
                <span>Đọc Ngay</span>
              </button>
              <button
                type="button"
                onClick={stopSpeaking}
                className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-[11px] font-black cursor-pointer flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                <span>Hủy</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
