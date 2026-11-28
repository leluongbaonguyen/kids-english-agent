import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, Sparkles, UserCheck, Volume2, VolumeX, Lock, ShieldCheck, Search, Award, Timer, Zap, X, Star, Flame, Users, Database, Moon } from 'lucide-react';
import { subscribeLifecycle, getLifecycleSnapshot } from '../services/resourceLifecycleManager.js';
import { ROUTE_MAP, PRIMARY_NAV_ITEMS } from './PageLocationBar.jsx';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { NativeVoiceStudioModal } from './NativeVoiceStudioModal.jsx';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';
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
    return () => {
      unsub();
      unsubCd();
      unsubProg();
      unsubEco();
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
      <header className="w-full max-w-7xl mx-auto rounded-3xl px-3 sm:px-4 py-2.5 border border-pink-300/25 bg-gradient-to-r from-[#16102b]/95 via-[#1a1335]/95 to-[#121836]/95 shadow-[0_10px_30px_rgba(236,72,153,0.18)] backdrop-blur-xl mb-2 select-none">
        {/* Tier 1: Balanced Top Bar (Logo Left · Controls Right) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Clean Brand Emblem -> navigates to Learning Hub ('home') */}
          <button
            type="button"
            onClick={() => navigateSafe('home', 'Bé bấm vào logo để về Trung Tâm')}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group min-w-0 text-left shrink-0"
            title="Về Trung Tâm Học Tập V8.0"
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-400 via-purple-500 to-cyan-400 text-lg sm:text-xl border-2 border-pink-200/70 group-hover:scale-110 transition-transform shadow-[0_4px_16px_rgba(244,114,182,0.45)]">
              <span className="vocab-emoji animate-wiggle">🦄</span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black tracking-tight bg-gradient-to-r from-pink-200 via-white to-cyan-200 bg-clip-text text-transparent font-heading whitespace-nowrap">
                  KIDS ACADEMY
                </span>
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-200 border border-pink-300/40 text-[9px] font-black uppercase">
                  ✨ V8.0
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-semibold truncate max-w-[140px] sm:max-w-[220px] md:hidden">
                {currentRoute.icon} {currentRoute.path}
              </div>
            </div>
          </button>

          {/* Right: Evenly Spaced, Wrap-Safe Utility Strip */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5 flex-wrap min-w-0">
            {/* 2-Player Co-Study & Multiplayer Room Button */}
            <button
              type="button"
              onClick={() => navigateSafe('co_study', 'Bé muốn mở Phòng Học & Chơi 2 Người Khác Máy')}
              className={`inline-flex px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                isCoStudyConnected
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                  : activeTab === 'co_study'
                  ? 'bg-cyan-500/25 border-cyan-400 text-white'
                  : 'bg-slate-900 border-cyan-500/35 text-cyan-200 hover:text-white hover:border-cyan-400'
              }`}
              title="Học cùng & Chơi game 2 người khác máy (P2P Real-Time)"
            >
              {isCoStudyConnected ? (
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              ) : (
                <Users className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              )}
              <span className="hidden xs:inline">
                {isCoStudyConnected ? coStudyRoom.roomState.roomCode : '2 Máy'}
              </span>
            </button>

            {/* Quick Chinese Theory Link */}
            <button
              type="button"
              onClick={() => navigateSafe('chinese_theory', 'Bé muốn mở Kho Lý Thuyết Tiếng Trung HSK 1–9')}
              className={`inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'chinese_theory'
                  ? 'bg-rose-500/25 border-rose-400 text-white'
                  : 'bg-slate-900 border-rose-500/30 text-rose-200 hover:text-white hover:border-rose-400'
              }`}
              title="Mở Kho Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → 9)"
            >
              <span>🏮</span>
              <span className="hidden xl:inline">Lý Thuyết TQ</span>
            </button>

            {/* Quick 214 Radicals & Hanzi Writing Studio Link */}
            <button
              type="button"
              onClick={() => navigateSafe('chinese_writing', 'Bé muốn mở Studio Luyện Viết Chữ Hán & 214 Bộ Thủ')}
              className={`inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'chinese_writing'
                  ? 'bg-amber-500/25 border-amber-400 text-white'
                  : 'bg-slate-900 border-amber-500/30 text-amber-200 hover:text-white hover:border-amber-400'
              }`}
              title="Luyện Viết Chữ Hán Từng Nét & Đủ 214 Bộ Thủ Khang Hy"
            >
              <span>✍️</span>
              <span className="hidden xl:inline">Viết Hán 214</span>
            </button>

            {/* Quick Bilingual Video Academy Link */}
            <button
              type="button"
              onClick={() => navigateSafe('video_academy', 'Bé muốn mở Học Viện Video Anh – Trung')}
              className={`inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'video_academy'
                  ? 'bg-cyan-500/25 border-cyan-400 text-white'
                  : 'bg-slate-900 border-cyan-500/30 text-cyan-200 hover:text-white hover:border-cyan-400'
              }`}
              title="Học Viện Video Giảng Dạy Tiếng Anh & Tiếng Trung Siêu Chi Tiết"
            >
              <span>🎬</span>
              <span className="hidden xl:inline">Video Anh–Trung</span>
            </button>

            {/* Quick Mobile Theory Entry (md:hidden since desktop uses 10-tab rail) */}
            <button
              type="button"
              onClick={() => navigateSafe('english_theory', 'Bé muốn mở Kho Lý Thuyết Tiếng Anh A0–C2')}
              className={`md:hidden inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'english_theory'
                  ? 'bg-amber-500/25 border-amber-400 text-white'
                  : 'bg-slate-900 border-amber-500/30 text-amber-200 hover:text-white'
              }`}
              title="Mở Kho Lý Thuyết Tiếng Anh Toàn Tập (A0 → C2)"
            >
              <span>📖</span>
              <span className="hidden xs:inline">Lý Thuyết</span>
            </button>

            {/* Quick Mobile Phonetics Entry (md:hidden since desktop uses 10-tab rail) */}
            <button
              type="button"
              onClick={() => navigateSafe('phonetics', 'Bé muốn mở 2 Bảng Phiên Âm Anh – Trung')}
              className={`md:hidden inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'phonetics'
                  ? 'bg-cyan-500/25 border-cyan-400 text-white'
                  : 'bg-slate-900 border-cyan-500/30 text-cyan-200 hover:text-white'
              }`}
              title="Mở 2 Bảng Phiên Âm Anh (44 IPA) & Trung (Pinyin)"
            >
              <span>🗣️</span>
              <span className="hidden xs:inline">Phiên Âm</span>
            </button>

            {/* Quick Longman Lookup */}
            {onOpenLongman && (
              <button
                type="button"
                onClick={onOpenLongman}
                className="inline-flex px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-white/10 text-cyan-300 hover:text-white hover:border-cyan-400/40 transition items-center gap-1 cursor-pointer"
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
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border transition flex items-center gap-1 cursor-pointer ${
                  isQuickAudioOpen
                    ? 'bg-indigo-600/35 border-indigo-400 text-white'
                    : 'bg-slate-900 border-indigo-400/35 text-indigo-200 hover:text-white hover:border-indigo-400'
                }`}
                title="Mở nhanh thanh trượt Tốc Độ & Âm Lượng toàn hệ thống"
              >
                {activeVolDisplay === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                )}
                <span className="hidden sm:inline font-mono-code">
                  {activeRateDisplay.toFixed(2)}x • {activeVolDisplay}% • {activeDelaySec}s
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
                  <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-16 sm:top-full sm:mt-2 sm:w-96 max-w-[94vw] mx-auto z-50 rounded-3xl bg-slate-950/98 border border-indigo-400/50 shadow-2xl p-3.5 space-y-2.5 animate-fadeIn">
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
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-xl bg-slate-900 border border-amber-400/30 text-amber-200 hover:text-white hover:border-amber-400/70 transition cursor-pointer text-[11px] font-black whitespace-nowrap shrink-0"
                title="Hồ sơ học tập, Sao thành tích & Chuỗi ngày học"
              >
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="font-mono-code">{progressSnap.stars}</span>
                {progressSnap.streakDays > 0 && (
                  <span className="hidden xs:inline-flex items-center gap-0.5 pl-1 border-l border-white/10 text-emerald-300">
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
              className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                isChildLocked
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-900 border-white/10 text-amber-300 hover:text-white hover:border-amber-400/40'
              }`}
              title={isChildLocked ? 'Đang bật Khóa Trẻ Em' : 'Bật Khóa Trẻ Em an toàn'}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5 shrink-0" /> : <ShieldCheck className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden lg:inline">{isChildLocked ? 'Đã Khóa' : 'Khóa Bé'}</span>
            </button>

            {/* Showcase Intro Link */}
            <button
              type="button"
              onClick={() => navigateSafe('intro', 'Bé muốn xem trang Giới Thiệu')}
              className={`hidden sm:inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'intro'
                  ? 'bg-pink-500/20 text-pink-200 border-pink-400/40'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white hover:border-pink-400/40'
              }`}
              title="Trang Giới Thiệu Hệ Thống"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink-300 shrink-0" />
              <span className="hidden lg:inline">Giới Thiệu</span>
            </button>

            {!isMinhAnh && (
              <button
                type="button"
                onClick={() => {
                  if (isChildLocked) {
                    requestUnlock(() => onSwitchActor?.('minh_anh'), 'Xác thực để đổi chế độ');
                    return;
                  }
                  onSwitchActor?.('minh_anh');
                }}
                className="hidden sm:inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-purple-500/40 text-purple-300 hover:text-white transition items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                title="Chế độ Học sinh"
              >
                <UserCheck className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                <span className="hidden lg:inline">Học Sinh</span>
              </button>
            )}

            {/* Eco Auto-Sleep & RAM Optimizer Control */}
            {onOpenEcoSleep && (
              <button
                type="button"
                onClick={onOpenEcoSleep}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                  ecoSnap.ecoMode === 'eco'
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-cyan-500/35 text-cyan-200 hover:text-white hover:border-cyan-400'
                }`}
                title={`Chế độ tiết kiệm tài nguyên: ${ecoSnap.ecoModeMeta?.label || 'Tự động'} (${ecoSnap.sleepingCount} đang ngủ)`}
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

            {/* Zero-Loss IndexedDB Vault Status & Recovery Drawer */}
            {onOpenVault && (
              <button
                type="button"
                onClick={onOpenVault}
                className="px-2 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border bg-slate-900 border-emerald-500/35 text-emerald-300 hover:text-white hover:border-emerald-400 whitespace-nowrap shrink-0"
                title="Kho Lưu Trữ Thao Tác Vĩnh Viễn IndexedDB Vault (Chống mất dữ liệu khi thoát/reload)"
              >
                <Database className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden xl:inline">Vault</span>
              </button>
            )}

            {/* Session Anti-Logout Guard */}
            {onOpenSessionGuard && (
              <button
                type="button"
                onClick={onOpenSessionGuard}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                  sessionLockEnabled
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                }`}
                title={sessionLockEnabled ? 'Chống đăng xuất & chống văng ra Trang Giới Thiệu đang BẬT' : 'Mở cài đặt Giữ Phiên Học'}
              >
                <ShieldCheck className={`h-3.5 w-3.5 shrink-0 ${sessionLockEnabled ? 'text-emerald-300' : 'text-slate-400'}`} />
                <span className="hidden xl:inline">{sessionLockEnabled ? 'Giữ Phiên' : 'Mở Phiên'}</span>
              </button>
            )}

            {/* Logout (Protected by 2-Step Anti-Logout Modal) */}
            <button
              type="button"
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(onLogout, 'Xác thực phụ huynh để đăng xuất');
                  return;
                }
                onLogout();
              }}
              className="p-1.5 sm:px-2 sm:py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-white/10 text-slate-400 hover:text-rose-300 transition cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
              title="Đăng xuất (Có bảo vệ chống bấm nhầm)"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden lg:inline">Thoát</span>
            </button>
          </div>
        </div>

        {/* Tier 2: Evenly Divided, Centered 10-Tab Navigation Bar (5x2 Tablet, 10x1 Laptop/Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:grid grid-cols-5 lg:grid-cols-10 gap-1.5 mt-2 pt-2 border-t border-white/[0.06] w-full"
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
                className={`w-full px-2 py-1.5 rounded-2xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer truncate touch-anchor-btn ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500/30 via-purple-500/25 to-cyan-500/30 text-white border border-pink-300/60 shadow-[0_4px_14px_rgba(244,114,182,0.28)]'
                    : 'bg-slate-900/65 text-pink-100/80 hover:text-white hover:bg-purple-950/60 border border-pink-300/10'
                }`}
                title={item.label}
              >
                <span className="text-xs shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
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

      {/* GLOBAL FLOATING 2-SECOND PRE-SPEECH COUNTDOWN INDICATOR */}
      {countdown.remainingMs > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed bottom-[132px] md:bottom-20 right-3 sm:right-4 z-[99990] max-w-[calc(100vw-24px)] w-full sm:w-80 rounded-2xl bg-slate-950/95 border-2 border-amber-400/70 shadow-2xl p-3 space-y-2 animate-fadeIn">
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
