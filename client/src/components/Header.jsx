import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, Sparkles, UserCheck, Volume2, VolumeX, Lock, ShieldCheck, Search, Award, Timer, Zap, X, Star, Flame } from 'lucide-react';
import { ROUTE_MAP, PRIMARY_NAV_ITEMS } from './PageLocationBar.jsx';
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
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();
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
    return () => {
      unsub();
      unsubCd();
      unsubProg();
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
      <header className="w-full max-w-7xl mx-auto rounded-2xl px-2.5 sm:px-4 py-2 border border-white/[0.09] bg-[#080d1a]/95 shadow-lg mb-2 select-none">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Clean Brand Emblem -> navigates to Learning Hub ('home') */}
          <button
            type="button"
            onClick={() => navigateSafe('home', 'Bé bấm vào logo để về Trung Tâm')}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0 text-left shrink-0"
            title="Về Trung Tâm Học Tập V7.0"
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 text-lg sm:text-xl border border-white/25 group-hover:scale-105 transition-transform shadow-md">
              <span className="vocab-emoji">🦄</span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black tracking-tight text-white font-heading whitespace-nowrap">
                  KIDS ACADEMY
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[9px] font-black uppercase">
                  V7.0
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-semibold truncate max-w-[130px] sm:max-w-[180px] xl:hidden">
                {currentRoute.icon} {currentRoute.path}
              </div>
            </div>
          </button>

          {/* Center: Unified Desktop Navigation Rail (No Duplicate/Bouncing Bar!) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-white/[0.07]"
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
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/25 to-pink-500/25 text-white border border-cyan-400/40 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
                  }`}
                >
                  <span className="text-xs">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Streamlined Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Longman Lookup */}
            {onOpenLongman && (
              <button
                type="button"
                onClick={onOpenLongman}
                className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-white/10 text-cyan-300 hover:text-white hover:border-cyan-400/40 transition items-center gap-1 cursor-pointer"
                title="Tra nhanh Từ điển Anh–Anh–Việt Longman"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">Tra Anh</span>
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
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-3xl bg-slate-950/98 border border-indigo-400/50 shadow-2xl p-3.5 space-y-2.5 animate-fadeIn">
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
                className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-900 border border-amber-400/30 text-amber-200 hover:text-white hover:border-amber-400/70 transition cursor-pointer text-[11px] font-black"
                title="Hồ sơ học tập, Sao thành tích & Chuỗi ngày học"
              >
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                <span className="font-mono-code">{progressSnap.stars}</span>
                {progressSnap.streakDays > 0 && (
                  <span className="hidden md:inline-flex items-center gap-0.5 pl-1 border-l border-white/10 text-emerald-300">
                    <Flame className="h-3 w-3" />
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
              className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border ${
                isChildLocked
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-900 border-white/10 text-amber-300 hover:text-white hover:border-amber-400/40'
              }`}
              title={isChildLocked ? 'Đang bật Khóa Trẻ Em' : 'Bật Khóa Trẻ Em an toàn'}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">{isChildLocked ? 'Đã Khóa' : 'Khóa Bé'}</span>
            </button>

            {/* Showcase Intro Link */}
            <button
              type="button"
              onClick={() => navigateSafe('intro', 'Bé muốn xem trang Giới Thiệu')}
              className={`hidden md:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition items-center gap-1 cursor-pointer ${
                activeTab === 'intro'
                  ? 'bg-pink-500/20 text-pink-200 border-pink-400/40'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white hover:border-pink-400/40'
              }`}
              title="Trang Giới Thiệu Hệ Thống V7.0"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink-300" />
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
                className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-purple-500/40 text-purple-300 hover:text-white transition items-center gap-1 cursor-pointer"
                title="Chế độ Học sinh"
              >
                <UserCheck className="h-3.5 w-3.5 text-pink-400" />
                <span>Học Sinh</span>
              </button>
            )}

            {/* Logout */}
            <button
              type="button"
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(onLogout, 'Xác thực phụ huynh để đăng xuất');
                  return;
                }
                onLogout();
              }}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] font-bold bg-slate-900 border border-white/10 text-slate-400 hover:text-rose-300 transition cursor-pointer flex items-center gap-1"
              title="Đăng xuất"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Thoát</span>
            </button>
          </div>
        </div>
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
          <div className="fixed bottom-24 xl:bottom-5 right-4 z-[99990] max-w-xs w-full sm:w-80 rounded-2xl bg-slate-950/95 border-2 border-amber-400/70 shadow-2xl p-3 space-y-2 animate-fadeIn">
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
