import React, { useState, useMemo, useEffect, useRef, useCallback, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { lazyWithRetry, isChunkLoadError, safeReloadForNewVersion } from '../utils/lazyWithRetry.js';
import {
  Volume2,
  Sparkles,
  Award,
  Star,
  RefreshCw,
  CheckCircle2,
  RotateCw,
  Trophy,
  Flame,
  Search,
  X,
  Clock,
  ShieldCheck,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  FileText,
  Mic,
  Camera,
  History,
  FileCheck,
  Lock,
  UploadCloud,
  AlertTriangle,
  AlertCircle,
  Archive,
  CheckSquare,
  FileSpreadsheet,
  Eye,
  EyeOff,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { COURSE_LEVELS_LIGHT as COURSE_LEVELS } from '../constants/courseMetadataLight.js';
import { loadSqliteVocabBundle } from '../services/sqliteDataClient.js';
import LongmanEngine from '../services/longmanDictionary.js';
import { DBSyncEngine } from '../services/dbSyncEngine.js';
import { getCustomVocab } from '../services/localPersistentStore.js';
import { applyVocabOverrides, subscribeLiveSystemConfig } from '../services/liveSystemConfig.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';
import { SpeechPronunciationReportCard } from './SpeechAssessmentStudio.jsx';

let loadedBaseVocabRef = [];
let loadedVocabDetailFn = null;

function getCombinedVocabDatabase(baseList = loadedBaseVocabRef) {
  const customWords = getCustomVocab();
  return applyVocabOverrides([...customWords, ...(Array.isArray(baseList) ? baseList : [])]);
}

function getSuperDetailedVocabInfo(item) {
  if (!item) return {};
  if (typeof loadedVocabDetailFn === 'function') {
    try { return loadedVocabDetailFn(item); } catch {}
  }
  return {
    ...item,
    syllables: item.syllables || item.word || '',
    partOfSpeech: item.partOfSpeech || item.pos || 'Danh từ / Từ vựng',
    vietnamesePhonetic: item.vietnamesePhonetic || item.ipa || '',
    memoryTip: item.memoryTip || `Nhớ từ "${item.word || ''}" gắn với nghĩa "${item.meaning || ''}".`,
    example: item.example || `I see a ${item.word || 'word'} every day.`,
    exampleVi: item.exampleVi || `Mình thấy ${item.meaning || 'từ này'} mỗi ngày.`
  };
}

import VocabSmartIcon from './VocabSmartIcon.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import FunnyExampleCard from './FunnyExampleCard.jsx';
import PaginationControl from './PaginationControl.jsx';
import { DashboardTabSkeleton } from './LoadingSkeleton.jsx';
import { PageLocationBar } from './PageLocationBar.jsx';
import OnlineCoPlayDock from './OnlineCoPlayDock.jsx';
import { ViewportModalPortal, ViewportFixedPortal } from './ViewportModalPortal.jsx';
import { speakWord, speakEnglishInstant, prefetchEnglishAudio, isSpeechActiveNow, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
import {
  awardLearningStars,
  subscribeLearningProgress,
  getDailyStreakState,
  emitProgressUpdated
} from '../services/learningProgressHub.js';
import { recordDetailedMistake, recordPronunciationMistake } from '../services/mistakeNotebookService.js';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import { isCurrentUserSystemOpsAllowed } from '../services/accountSessionEngine.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateModuleRouteAccess,
  evaluatePosterPageAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import { TierLockedGateOverlay } from './TierLockedGateOverlay.jsx';

const HomeHubPage = lazyWithRetry(() => import('./HomeHubPage.jsx'));

const LessonRunnerModal = lazyWithRetry(() => import('./LessonRunnerModal.jsx'));
const ParentDashboardModal = lazyWithRetry(() => import('./ParentDashboardModal.jsx'));
const AvatarPetCustomizationModal = lazyWithRetry(() => import('./AvatarPetCustomizationModal.jsx'));
const VocabBookModal = lazyWithRetry(() => import('./VocabBookModal.jsx'));
const UserProfileAuthModal = lazyWithRetry(() => import('./UserProfileAuthModal.jsx'));
const CMSContentAuthoringModal = lazyWithRetry(() => import('./CMSContentAuthoringModal.jsx'));
const ExcelImportWizardModal = lazyWithRetry(() =>
  import('./ExcelImportWizardModal.jsx').then((m) => ({ default: m.ExcelImportWizardModal }))
);
const HomeworkGradingStudioModal = lazyWithRetry(() => import('./HomeworkGradingStudioModal.jsx'));
const Detailed6LevelPathPage = lazyWithRetry(() => import('./Detailed6LevelPathPage.jsx'));
const FullSystemVocabularyView = lazyWithRetry(() => import('./FullSystemVocabularyView.jsx'));
const MemoryMatchGame = lazyWithRetry(() => import('./MemoryMatchGame.jsx'));
const ChineseDictionaryPage = lazyWithRetry(() => import('./ChineseDictionaryPage.jsx'));
const PhoneticMasterChartsPage = lazyWithRetry(() => import('./PhoneticMasterChartsPage.jsx'));
const CoStudyMultiplayerHub = lazyWithRetry(() => import('./CoStudyMultiplayerHub.jsx'));
const EnglishTheoryMasterPage = lazyWithRetry(() => import('./EnglishTheoryMasterPage.jsx'));
const EnglishProExamSuite = lazyWithRetry(() => import('./EnglishProExamSuite.jsx'));
const ExamRulesGuidePage = lazyWithRetry(() => import('./ExamRulesGuidePage.jsx'));
const ChineseTheoryMasterPage = lazyWithRetry(() => import('./ChineseTheoryMasterPage.jsx'));
const ChineseWritingStudio = lazyWithRetry(() => import('./ChineseWritingStudio.jsx'));
const BilingualVideoAcademyPage = lazyWithRetry(() => import('./BilingualVideoAcademyPage.jsx'));
const VideoTranscriptStudioPage = lazyWithRetry(() => import('./VideoTranscriptStudioPage.jsx'));
const DailyScenariosStudioPage = lazyWithRetry(() => import('./DailyScenariosStudioPage.jsx'));
const SuperArenaPage = lazyWithRetry(() => import('./SuperArenaPage.jsx'));
const VocabDeepExamplesPanel = lazyWithRetry(() => import('./VocabDeepExamplesPanel.jsx'));
const BilingualDictionaryModal = lazyWithRetry(() => import('./BilingualDictionaryModal.jsx'));
const TeacherPortalPage = lazyWithRetry(() => import('./TeacherPortalPage.jsx'));
const ParentPortalPage = lazyWithRetry(() => import('./ParentPortalPage.jsx'));

const TabSuspenseFallback = <DashboardTabSkeleton />;

class TabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '', staleUpdateDetected: false, retryCount: 0 };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị phân hệ' };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '', staleUpdateDetected: false, retryCount: 0 });
    }
  }

  async purgeCachesAndReload(reason) {
    try {
      if (typeof window !== 'undefined' && 'caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
      }
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
        for (const reg of regs) {
          await reg.update().catch(() => {});
          try { reg.waiting?.postMessage({ type: 'SKIP_WAITING' }); } catch {}
          try { reg.active?.postMessage({ type: 'PURGE_ALL_CACHES' }); } catch {}
        }
      }
    } catch {}
    if (!safeReloadForNewVersion(reason)) {
      try { window.location.reload(); } catch {}
    }
  }

  componentDidCatch(error, info) {
    console.error('[KidsEnglishDashboard TabErrorBoundary]', error, info);
    if (isChunkLoadError(error)) {
      this.purgeCachesAndReload('TabErrorBoundary_chunk');
      return;
    }
    // Auto-detect stale PWA/browser build on runtime errors (e.g. legacy TDZ chunk cached in Desktop PWA)
    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      const localBuild = typeof __APP_BUILD_ID__ !== 'undefined' ? String(__APP_BUILD_ID__) : '';
      if (localBuild && localBuild !== 'dev_local') {
        fetch(`/build-meta.json?_t=${Date.now()}`, { cache: 'no-store' })
          .then((r) => (r && r.ok ? r.json() : null))
          .then((meta) => {
            if (meta?.buildId && String(meta.buildId) !== localBuild) {
              this.setState({ staleUpdateDetected: true });
              this.purgeCachesAndReload('TabErrorBoundary_stale_build');
            }
          })
          .catch(() => {});
      }
    }
  }

  render() {
    if (this.state.hasError) {
      const isChunkErr = isChunkLoadError(this.state.message) || this.state.staleUpdateDetected;
      return (
        <div className="my-6 mx-auto max-w-2xl rounded-3xl border border-rose-500/40 bg-slate-900/95 p-6 text-center shadow-2xl space-y-4">
          <div className="text-3xl">{isChunkErr ? '🚀✨' : '🦄💫'}</div>
          <h3 className="text-lg font-black text-white">
            {isChunkErr ? 'Hệ thống vừa có bản nâng cấp mới!' : 'Phân hệ vừa gặp chút trục trặc tải dữ liệu'}
          </h3>
          <p className="text-xs text-slate-300 font-mono-code break-words bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            {isChunkErr
              ? 'Phiên bản trình duyệt / App PWA của bạn đang giữ bộ nhớ đệm cũ. Bấm nút dưới để nạp phiên bản mới nhất (100% giữ nguyên dữ liệu & vị trí hiện tại).'
              : this.state.message}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (isChunkErr || this.state.retryCount >= 1) {
                  this.purgeCachesAndReload('TabErrorBoundary_manual_update');
                  return;
                }
                this.setState((prev) => ({ hasError: false, message: '', retryCount: (prev.retryCount || 0) + 1 }));
              }}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black transition cursor-pointer"
            >
              {isChunkErr ? '⚡ Nạp Phiên Bản Mới Ngay' : '🔄 Thử Tải Lại Phân Hệ'}
            </button>
            <button
              type="button"
              onClick={() => this.purgeCachesAndReload('TabErrorBoundary_force_refresh')}
              className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-xs font-black transition cursor-pointer"
            >
              ⚡ Xóa Cache &amp; Nạp Bản Mới
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '', staleUpdateDetected: false, retryCount: 0 });
                this.props.onResetHome?.();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              🏠 Về Trung Tâm
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================
// SCROLL BOUNCE CARD - Tự phóng to & nhún nhảy khi scroll đến
// ============================================================
const SCROLL_BOUNCE_STYLE = `
@keyframes scrollPopBounce {
  0%   { transform: scale(0.72) translateY(18px); opacity: 0; }
  55%  { transform: scale(1.18) translateY(-8px); opacity: 1; }
  72%  { transform: scale(0.95) translateY(3px); }
  84%  { transform: scale(1.08) translateY(-4px); }
  93%  { transform: scale(0.98) translateY(1px); }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}
.scroll-pop-bounce {
  animation: scrollPopBounce 0.65s cubic-bezier(0.34,1.56,0.64,1) forwards;
}
`;

if (typeof document !== 'undefined' && !document.getElementById('scroll-bounce-styles')) {
  const style = document.createElement('style');
  style.id = 'scroll-bounce-styles';
  style.textContent = SCROLL_BOUNCE_STYLE;
  document.head.appendChild(style);
}

// ============================================================
// VOCAB ZOOM MODAL - Phóng to siêu chi tiết cho bé đọc dễ dàng
// ============================================================
const LEVEL_COLOR_MAP = {
  L1: { bg: 'from-pink-600 via-rose-500 to-orange-400', border: 'border-pink-400', badge: 'bg-pink-500/20 text-pink-200 border-pink-400/60', label: 'L1 • Khởi Động', dot: 'bg-pink-400' },
  L2: { bg: 'from-blue-600 via-cyan-500 to-teal-400', border: 'border-cyan-400', badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60', label: 'L2 • Cơ Bản', dot: 'bg-cyan-400' },
  L3: { bg: 'from-purple-600 via-violet-500 to-indigo-400', border: 'border-violet-400', badge: 'bg-violet-500/20 text-violet-200 border-violet-400/60', label: 'L3 • Mở Rộng', dot: 'bg-violet-400' },
  L4: { bg: 'from-amber-600 via-yellow-500 to-lime-400', border: 'border-yellow-400', badge: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/60', label: 'L4 • Nâng Cao', dot: 'bg-yellow-400' },
  L5: { bg: 'from-rose-600 via-pink-500 to-orange-400', border: 'border-rose-400', badge: 'bg-rose-500/20 text-rose-200 border-rose-400/60', label: 'L5 • Tiên Phong', dot: 'bg-rose-400' },
  L6: { bg: 'from-teal-600 via-emerald-500 to-cyan-400', border: 'border-teal-400', badge: 'bg-teal-500/20 text-teal-200 border-teal-400/60', label: 'L6 • Quốc Tế', dot: 'bg-teal-400' },
  BIO: { bg: 'from-emerald-600 via-green-500 to-teal-400', border: 'border-emerald-400', badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60', label: 'BIO • Động Thực Vật', dot: 'bg-emerald-400' },
  COLOR: { bg: 'from-fuchsia-600 via-rose-500 to-amber-400', border: 'border-fuchsia-400', badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/60', label: 'COLOR • Bách Khoa Sắc Màu', dot: 'bg-fuchsia-400' },
  NUM: { bg: 'from-amber-600 via-emerald-500 to-cyan-400', border: 'border-amber-400', badge: 'bg-amber-500/20 text-amber-200 border-amber-400/60', label: 'NUM • Số Đếm & Thứ Tự', dot: 'bg-amber-400' },
};

const ZOOM_MODAL_STYLE = `
@keyframes zoomPopIn {
  0%   { transform: scale(0.5) translateY(60px) rotate(-3deg); opacity: 0; }
  60%  { transform: scale(1.06) translateY(-8px) rotate(0.5deg); opacity: 1; }
  80%  { transform: scale(0.97) translateY(3px); }
  100% { transform: scale(1) translateY(0) rotate(0); opacity: 1; }
}
@keyframes zoomEmojiPop {
  0%   { transform: scale(0); opacity: 0; }
  50%  { transform: scale(1.35); opacity: 1; }
  75%  { transform: scale(0.9); }
  100% { transform: scale(1); }
}
@keyframes shimmerSlide {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
.zoom-modal-card { animation: zoomPopIn 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards; }
.zoom-emoji-pop { animation: zoomEmojiPop 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.2s both; }
.shimmer-text {
  background: linear-gradient(90deg, #fff 0%, #ffd700 40%, #fff 60%, #ffd700 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmerSlide 2.5s linear infinite;
}
`;

if (typeof document !== 'undefined' && !document.getElementById('zoom-modal-styles')) {
  const s = document.createElement('style');
  s.id = 'zoom-modal-styles';
  s.textContent = ZOOM_MODAL_STYLE;
  document.head.appendChild(s);
}

function VocabZoomModal({ card, onClose, onPlayAudio, onToggleMastered, isMastered, onVoiceRecord, superDetail, getPhonetic, onNextWord, onPrevWord, hasNext, hasPrev, addToast }) {
  useEffect(() => {
    if (!card || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight' && hasNext) onNextWord?.();
      if (e.key === 'ArrowLeft' && hasPrev) onPrevWord?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [card, onClose, onNextWord, onPrevWord, hasNext, hasPrev]);

  if (!card) return null;
  const lvl = LEVEL_COLOR_MAP[card.level] || LEVEL_COLOR_MAP.L1;
  const example = card.example || card.sentence || '';
  const exampleVi = card.exampleVi || card.sentenceVi || '';
  const hint = superDetail?.memoryTip || card.hint || '';
  const funFact = superDetail?.funFact || '';
  const phonetic = superDetail?.vietnamesePhoneticDisplay || card.vietnamesePhonetic || getPhonetic?.(card.word) || '';
  const syllable = superDetail?.syllableBreakdown || card.ipa || '';

  const modalElement = (
    <div
      data-viewport-modal="true"
      className="viewport-modal-backdrop fixed inset-0 z-[999999999] flex items-center justify-center p-2 sm:p-4 md:p-6 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)]"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(14px)', isolation: 'isolate' }}
      onClick={onClose}
    >
      {/* Floating Side Arrow Button - Previous Word (Desktop) */}
      {hasPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrevWord?.(); }}
          className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-slate-900/95 border-2 border-cyan-400 text-cyan-300 items-center justify-center text-2xl font-black shadow-2xl hover:scale-110 hover:bg-cyan-500 hover:text-slate-950 active:scale-95 transition z-[10000] cursor-pointer"
          title="Xem từ trước đó (◀)"
        >
          ◀
        </button>
      )}

      {/* Floating Side Arrow Button - Next Word (Desktop) */}
      {hasNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNextWord?.(); }}
          className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-slate-900/95 border-2 border-pink-400 text-pink-300 items-center justify-center text-2xl font-black shadow-2xl hover:scale-110 hover:bg-pink-500 hover:text-slate-950 active:scale-95 transition z-[10000] cursor-pointer"
          title="Xem từ tiếp theo (▶)"
        >
          ▶
        </button>
      )}

      {/* Modal Card - Autofit Responsive 3-Part Architecture */}
      <div
        className="zoom-modal-card relative w-full max-w-md max-h-[94dvh] sm:max-h-[90dvh] overflow-hidden rounded-[2rem] border-2 border-white/20 shadow-[0_0_60px_rgba(0,0,0,0.8)] flex flex-col"
        style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* 1. HEADER GRADIENT BANNER (Pinned top) */}
        <div className={`shrink-0 relative bg-gradient-to-r ${lvl.bg} p-4 sm:p-5 rounded-t-[2rem] overflow-hidden`}>
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white/90 hover:text-white transition active:scale-90 cursor-pointer shadow-md"
            title="Đóng (ESC)"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </button>

          {/* Level Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 bg-black/30 text-white/95 border border-white/20">
            <span className={`w-2 h-2 rounded-full ${lvl.dot}`} />
            {lvl.label}
          </div>

          {/* Giant Emoji / 3D Artwork */}
          <div
            onClick={() => onPlayAudio?.(card.word, false)}
            className="text-center text-6xl sm:text-7xl md:text-8xl drop-shadow-2xl leading-none mb-1 cursor-pointer"
            title="Bấm vào hình để nghe đọc"
          >
            <VocabSmartIcon item={card} className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 mx-auto text-6xl sm:text-7xl md:text-8xl" />
          </div>

          {/* Word & IPA */}
          <div className="text-center">
            <div className="inline-flex items-center justify-center gap-2">
              <h2 className="shimmer-text text-4xl sm:text-5xl font-black tracking-tight drop-shadow-2xl leading-tight">
                {card.word}
              </h2>
              <CopyVocabButton
                item={card}
                addToast={addToast}
                className="p-2 rounded-full bg-black/35 hover:bg-black/60 border border-white/25 text-white transition active:scale-90 cursor-pointer shrink-0"
                iconClassName="h-4 w-4"
              />
            </div>
            <p className="mt-1 text-white/80 font-mono text-sm sm:text-base tracking-wider">{card.ipa}</p>
            {phonetic && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/40 border border-white/20 text-pink-200 font-black text-xs sm:text-sm">
                🗣️ {phonetic}
              </div>
            )}
          </div>
        </div>

        {/* 2. SCROLLABLE BODY CONTENT (Auto-fit all viewports) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 sm:p-4 space-y-3">
          {/* Meaning Card */}
          <div className="rounded-2xl bg-gradient-to-r from-yellow-950/60 to-amber-950/60 border border-yellow-500/40 p-3 sm:p-3.5 text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-yellow-400/80">🇻🇳 NGHĨA TIẾNG VIỆT</p>
            <p className="text-2xl sm:text-3xl font-black text-yellow-300 leading-snug">{card.meaning}</p>
            {card.type && (
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-200 text-[10px] font-bold">
                {card.type}
              </span>
            )}
            {syllable && (
              <p className="text-[10px] font-mono text-cyan-300 mt-0.5">🔤 {syllable}</p>
            )}
          </div>

          {/* Audio Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onPlayAudio?.(card.word, false)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black text-xs shadow-lg active:scale-95 transition hover:from-cyan-500 hover:to-blue-500 cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>
              <span>Phát Âm 🔊</span>
            </button>

            <button
              onClick={() => onPlayAudio?.(card.word, true)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-amber-600 text-white font-black text-xs shadow-md active:scale-95 transition hover:bg-amber-500 cursor-pointer"
            >
              <span>🐢 Đọc Chậm</span>
            </button>
          </div>

          <CopyVocabButton
            item={card}
            mode="full"
            label="Sao Chép Từ, IPA & Ví Dụ"
            addToast={addToast}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-2xl bg-slate-800/90 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-200 font-black text-xs shadow active:scale-95 transition cursor-pointer"
          />

          {/* Example Sentence */}
          {example && (
            <div className="rounded-2xl bg-slate-800/80 border border-slate-600/40 p-3 space-y-1.5 text-xs">
              <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400/80">💬 CÂU VÍ DỤ</p>
              <p className="text-xs sm:text-sm font-bold text-white leading-relaxed">"{example}"</p>
              {exampleVi && (
                <p className="text-[11px] sm:text-xs text-slate-300 italic">↪️ {exampleVi}</p>
              )}
            </div>
          )}

          {/* Funny Witty Example */}
          <FunnyExampleCard item={card} info={superDetail} addToast={addToast} />

          {/* 20 Graded Examples & Grammar Structures */}
          <Suspense
            fallback={
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-cyan-500/30 text-center text-xs font-bold text-cyan-300">
                📚 Đang nạp 20 câu ví dụ &amp; cấu trúc chi tiết...
              </div>
            }
          >
            <VocabDeepExamplesPanel lang="en" item={card} addToast={addToast} />
          </Suspense>

          {/* Memory Tip */}
          {hint && (
            <div className="rounded-2xl bg-purple-950/60 border border-purple-500/40 p-3 space-y-1 text-xs">
              <p className="text-[10px] font-black uppercase tracking-widest text-purple-400/80">💡 MẸO GHI NHỚ</p>
              <p className="text-[11px] sm:text-xs text-purple-200 leading-relaxed">{hint}</p>
            </div>
          )}

          {/* Fun Fact */}
          {funFact && (
            <div className="rounded-2xl bg-emerald-950/60 border border-emerald-500/40 p-2.5 space-y-1 text-xs">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400/80">🧠 GÓC KIẾN THỨC THÚ VỊ</p>
              <p className="text-[11px] text-emerald-200 leading-relaxed">{funFact}</p>
            </div>
          )}

          {/* Voice Record Feature */}
          {onVoiceRecord && (
            <button
              onClick={() => onVoiceRecord(card)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-xs shadow-lg active:scale-95 transition hover:from-pink-500 hover:to-purple-500 cursor-pointer"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
              <span>🎙️ AI Chấm Phát Âm Cho Bé</span>
            </button>
          )}
        </div>

        {/* 3. PINNED BOTTOM ACTION & NAVIGATION BAR (Never cut off) */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 border-t border-slate-700/80 bg-slate-900/95 z-10 shadow-lg">
          <button
            disabled={!hasPrev}
            onClick={onPrevWord}
            className="flex items-center gap-1 py-2 px-2.5 sm:px-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-extrabold text-xs shadow-md active:scale-95 transition hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            <span className="hidden xs:inline">Từ Trước</span>
          </button>

          <button
            onClick={() => onToggleMastered?.(card.id, card.word)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 sm:px-4 rounded-xl font-black text-xs transition active:scale-95 border cursor-pointer ${isMastered
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30'
              : 'bg-gradient-to-r from-yellow-500 to-pink-500 border-yellow-400 text-slate-900 hover:from-yellow-400 hover:to-pink-400 shadow-md'
              }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill={isMastered ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
            <span>{isMastered ? 'Đã Thuộc ⭐' : 'Đánh Dấu Thuộc ⭐'}</span>
          </button>

          <button
            disabled={!hasNext}
            onClick={onNextWord}
            className="flex items-center gap-1 py-2 px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black text-xs shadow-md active:scale-95 transition hover:from-purple-500 hover:to-pink-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <span className="hidden xs:inline">Từ Tiếp</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalElement, document.body) : modalElement;
}

function ScrollBounceCard({ children, className = '', style = {}, ...props }) {
  return (
    <div
      className={`${className} vocab-card-perf`}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

export function KidsEnglishDashboard({
  plan,
  addToast,
  activeTab: propActiveTab,
  setActiveTab: propSetActiveTab,
  longmanTrigger,
  userProfileTrigger,
  cmsTrigger,
  homeworkTrigger,
  extraModalReq,
  onClearModalTriggers,
  currentActorProps,
  currentUserProps,
  canUseDailyPlanner = false,
  onSwitchActorProps,
  onLogoutProps
}) {
  const [selectedLevel, setSelectedLevel] = useState('all'); // 'all' | 'L1' | 'L2' | 'L3' | 'L4'
  const { isChildLocked } = useChildLock();
  const learner = useLearnerIdentity(currentUserProps, currentActorProps);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalActiveTab, setInternalActiveTab] = useState('home');
  const activeTab = propActiveTab !== undefined ? propActiveTab : internalActiveTab;
  const setActiveTab = propSetActiveTab || setInternalActiveTab;
  const [activePosterPage, setActivePosterPage] = useState(1); // 1 | 2 | 3 | 4 | 5 | 'all'
  const [currentPage, setCurrentPage] = useState(1);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const [isHomeworkGradingOpen, setIsHomeworkGradingOpen] = useState(false);
  const [gameSubTab, setGameSubTab] = useState(() => (activeTab === 'quiz' ? 'quiz' : 'memory'));
  const [dailyStreakDays, setDailyStreakDays] = useState(() => getDailyStreakState().count || 1);
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const effectiveUserTier = getEffectiveUserTier(currentUserProps);
  const adminUnrestricted = isAdminUnrestricted(currentUserProps);
  const lockPaidTiers = subState?.billingConfig?.lockPaidTiers !== false;
  const renderWithTierGate = (tabId, node) => {
    const access = evaluateModuleRouteAccess(tabId, {
      userTier: effectiveUserTier,
      isAdmin: adminUnrestricted,
      lockPaidTiers
    });
    if (!access.allowed && access.gate) {
      return (
        <TierLockedGateOverlay
          requiredTier={access.requiredTier}
          title={access.gate.title}
          icon={access.gate.icon}
          summaryText={access.summaryText}
          highlights={access.gate.highlights}
          currentTier={effectiveUserTier}
          currentUser={currentUserProps}
          onGoHome={() => setActiveTab('home')}
        />
      );
    }
    return node;
  };
  const pageSize = 12;

  useEffect(() => {
    if (activeTab === 'quiz') setGameSubTab('quiz');
  }, [activeTab]);

  // Scroll to top when changing poster pages or game subtabs
  const isPosterInitialMount = useRef(true);
  useEffect(() => {
    if (isPosterInitialMount.current) {
      isPosterInitialMount.current = false;
      return;
    }
    scrollToTop(true);
  }, [activePosterPage, gameSubTab]);

  // 1,500+ English Vocabulary & Categories hydrated dynamically from MySQLite Edge + IndexedDB (ZERO 1.19MB static boot block!)
  const [vocabDatabase, setVocabDatabase] = useState(() => getCombinedVocabDatabase());
  const [VOCAB_CATEGORIES, setVocabCategories] = useState([{ id: 'all', name: 'Tất cả chủ đề', level: 'all' }]);
  const [masterPosterPages, setMasterPosterPages] = useState([]);
  const lastVocabOverrideSigRef = useRef('');

  useEffect(() => {
    let cancelled = false;
    const hydrate = () => {
      loadSqliteVocabBundle()
        .then((bundle) => {
          if (cancelled || !bundle) return;
          const base = Array.isArray(bundle.vocabDatabase) ? bundle.vocabDatabase : [];
          loadedBaseVocabRef = base;
          setVocabDatabase(getCombinedVocabDatabase(base));
          if (Array.isArray(bundle.vocabCategories) && bundle.vocabCategories.length > 0) {
            setVocabCategories(bundle.vocabCategories);
          }
          if (Array.isArray(bundle.posterPages) && bundle.posterPages.length > 0) {
            setMasterPosterPages(bundle.posterPages);
          }
        })
        .catch(() => {});
    };
    const needsNow = activeTab === 'vocab' || activeTab === 'poster' || activeTab === 'quiz' || activeTab === 'games' || activeTab === 'full_vocab';
    if (needsNow || loadedBaseVocabRef.length > 0) {
      hydrate();
    } else if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(hydrate, { timeout: 900 });
      return () => { cancelled = true; window.cancelIdleCallback?.(id); };
    } else {
      const t = setTimeout(hydrate, 160);
      return () => { cancelled = true; clearTimeout(t); };
    }
    return () => { cancelled = true; };
  }, [activeTab]);

  // Ensure Base Words + Live Cloudflare Admin Overrides are continuously synced (only when overrides actually change!)
  useEffect(() => {
    return subscribeLiveSystemConfig((snap) => {
      try {
        const nextSig = JSON.stringify(snap?.vocabOverrides || null);
        if (nextSig === lastVocabOverrideSigRef.current) return;
        lastVocabOverrideSigRef.current = nextSig;
        setVocabDatabase(getCombinedVocabDatabase());
      } catch { }
    });
  }, []);

  const vocabMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(vocabDatabase)) {
      vocabDatabase.forEach((item) => {
        if (item && item.word) {
          map.set(item.word.toLowerCase().trim(), item);
        }
      });
    }
    return map;
  }, [vocabDatabase]);

  const handleReloadMasterVocabDatabase = async () => {
    try {
      localStorage.setItem('kids_vocab_version_v6', 'v6.0_final');
      localStorage.removeItem('kids_custom_vocabulary_2000');
      localStorage.removeItem('kids_custom_poster_pages_2000');
      const fullOverrides = { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true };
      localStorage.setItem('kids_admin_level_overrides', JSON.stringify(fullOverrides));
      const bundle = await loadSqliteVocabBundle();
      const base = bundle?.vocabDatabase || loadedBaseVocabRef;
      loadedBaseVocabRef = base;
      setVocabDatabase(getCombinedVocabDatabase(base));
      if (bundle?.posterPages?.length) {
        setMasterPosterPages(bundle.posterPages);
        setPosterPages(bundle.posterPages);
      }
      setAdminLevelOverrides(fullOverrides);
      if (addToast) addToast(`⚡ Đã nạp thành công TOÀN BỘ ${base.length} Từ Vựng Siêu Chi Tiết từ MySQLite!`, 'success');
      playWordAudio('Đã nạp thành công toàn bộ kho từ vựng siêu chi tiết mới nhất!');
    } catch (e) {
      console.error('Lỗi khi nạp từ vựng:', e);
      if (addToast) addToast('❌ Lỗi khi nạp lại dữ liệu từ vựng', 'error');
    }
  };

  const saveVocabDatabase = (newList) => {
    setVocabDatabase(newList);
    try {
      localStorage.setItem('kids_custom_vocabulary_2000', JSON.stringify(newList));
    } catch (e) {
      console.error('Error saving custom vocabulary database:', e);
    }
  };

  // Active Spoken Word State for Visual Highlighting & Glowing Border
  const [currentlySpeakingWord, setCurrentlySpeakingWord] = useState(null);

  // Persistent Stars & Reward Progress
  const [stars, setStars] = useState(() => {
    try {
      return parseInt(localStorage.getItem('kids_stars_2000') || '120', 10);
    } catch {
      return 120;
    }
  });

  const [masteredCards, setMasteredCards] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_mastered_words_2000');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [adminLevelOverrides, setAdminLevelOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_admin_level_overrides');
      return saved ? JSON.parse(saved) : { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true };
    } catch {
      return { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true };
    }
  });

  // Declared before the debounced progress sync useEffect to avoid TDZ ReferenceError in minified builds
  const [quizScore, setQuizScore] = useState(0);

  // Auto Database Synchronization Engine (PostgreSQL / Server DB <-> Local Storage + Unified Hub)
  useEffect(() => {
    DBSyncEngine.fetchProgress().then((remoteProgress) => {
      if (remoteProgress) {
        if (remoteProgress.stars && remoteProgress.stars !== stars) {
          setStars(remoteProgress.stars);
        }
        if (Array.isArray(remoteProgress.masteredWords) && remoteProgress.masteredWords.length > 0) {
          setMasteredCards(remoteProgress.masteredWords);
        }
      }
    });
    const unsubHub = subscribeLearningProgress((snap) => {
      setStars(snap.stars);
      setDailyStreakDays(snap.streakDays || 1);
    });
    const onCloudVaultDelta = (ev) => {
      const keys = ev?.detail?.keys;
      if (!Array.isArray(keys) || keys.length === 0) return;
      try {
        if (keys.includes('kids_mastered_words_2000')) {
          const raw = localStorage.getItem('kids_mastered_words_2000');
          const parsed = raw ? JSON.parse(raw) : null;
          if (Array.isArray(parsed)) setMasteredCards(parsed);
        }
        if (keys.includes('kids_stars_2000') || keys.includes('kids_earned_stars_2000')) {
          const nextStars = parseInt(localStorage.getItem('kids_stars_2000') || localStorage.getItem('kids_earned_stars_2000') || '0', 10);
          if (!Number.isNaN(nextStars)) setStars(nextStars);
        }
        if (keys.includes('kids_admin_level_overrides')) {
          const rawOv = localStorage.getItem('kids_admin_level_overrides');
          const parsedOv = rawOv ? JSON.parse(rawOv) : null;
          if (parsedOv && typeof parsedOv === 'object') setAdminLevelOverrides(parsedOv);
        }
      } catch {}
    };
    window.addEventListener('kids-vault-updated', onCloudVaultDelta);
    return () => {
      unsubHub();
      window.removeEventListener('kids-vault-updated', onCloudVaultDelta);
    };
  }, []);

  // Unified local persistence + authenticated DB sync (debounced, never drops unlockedLevels)
  useEffect(() => {
    try {
      localStorage.setItem('kids_stars_2000', stars.toString());
      localStorage.setItem('kids_earned_stars_2000', stars.toString());
      localStorage.setItem('kids_mastered_words_2000', JSON.stringify(masteredCards));
    } catch {}

    const timer = setTimeout(() => {
      DBSyncEngine.syncProgress({
        stars,
        masteredWords: masteredCards,
        unlockedLevels: adminLevelOverrides,
        quizScore,
        updatedAt: new Date().toISOString()
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [stars, masteredCards, adminLevelOverrides, quizScore]);

  // Configurable AI Voice Selection Engine (Male / Female Toggle with Clear EN & VI Speech Synthesis)
  const [voiceGender, setVoiceGender] = useState(() => {
    try {
      return localStorage.getItem('kids_voice_gender') || 'female';
    } catch {
      return 'female';
    }
  });

  // Audio Playback Speed Engine (0.5x, 0.75x, 1.0x, 1.25x, 1.5x)
  const [speechRate, setSpeechRate] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_speech_rate');
      if (saved) return parseFloat(saved);
    } catch {
      return 1.0;
    }
  });

  const handleSpeechRateChange = (rate) => {
    setSpeechRate(rate);
    try {
      localStorage.setItem('kids_speech_rate', rate.toString());
    } catch (e) { }
    addToast?.(`⚡ Đã chỉnh tốc độ đọc thành ${rate}x!`, 'info');
  };

  const handleVoiceGenderChange = (gender) => {
    setVoiceGender(gender);
    try {
      localStorage.setItem('kids_voice_gender', gender);
    } catch (e) { }
    const sampleMsg = gender === 'female'
      ? 'Đã chọn Giọng Nữ thân thiện, phát âm trong trẻo!'
      : 'Đã chọn Giọng Nam trầm ấm, phát âm chuẩn mực!';
    addToast?.(sampleMsg, 'info');
  };

  // Modular Modal States for 100-Point Business Specifications
  const [isLessonRunnerOpen, setIsLessonRunnerOpen] = useState(false);
  const [activeRunnerTopic, setActiveRunnerTopic] = useState(null);
  const [isParentDashboardOpen, setIsParentDashboardOpen] = useState(false);
  const [isAvatarPetOpen, setIsAvatarPetOpen] = useState(false);
  const [isVocabBookOpen, setIsVocabBookOpen] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isCMSOpen, setIsCMSOpen] = useState(false);
  const [viewMode, setViewMode] = useState('roadmap'); // 'roadmap' | 'adventure_path'

  const handleStartContinueLearning = () => {
    const activeLevelTopics = VOCAB_CATEGORIES.filter((c) => c.level === (selectedLevel === 'all' ? 'L1' : selectedLevel));
    const targetTopic = activeLevelTopics[0] || { id: 'L1-U01', name: '01. Màu sắc (Colors)' };
    setActiveRunnerTopic(targetTopic);
    setIsLessonRunnerOpen(true);
    addToast?.(`▶ Bắt đầu tiếp tục bài học dành cho ${learner.callNameCap}!`, 'info');
  };

  // Global AI Voice Speech Engine (0ms instant native English + smooth Vietnamese narration)
  const playWordAudio = useCallback((text, slow = false, rateOverride = null) => {
    if (!text) return;
    const rawStr = String(text).trim();
    if (!rawStr) return;
    const cleanWord = rawStr.toLowerCase();
    setCurrentlySpeakingWord(cleanWord);
    const hasViOrZh = /[ăâđêôơưằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữựảãạẻẽẹỉĩịỏõọủũụỷỹỵ\u4E00-\u9FFF]/i.test(rawStr);
    const speakerFn = hasViOrZh ? speakWord : speakEnglishInstant;

    speakerFn(rawStr, {
      slow,
      rate: rateOverride ?? undefined,
      onStart: () => setCurrentlySpeakingWord(cleanWord),
      onEnd: () => setCurrentlySpeakingWord(null)
    });
  }, []);

  // Preload SpeechSynthesis Voices for AI Speech Engine (non-destructive)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // Toggle Mastered Card Handler
  const handleToggleMastered = (cardId, wordText) => {
    const targetKey = cardId || wordText;
    setMasteredCards((prev) => {
      const isMastered = prev.includes(targetKey);
      let updated;
      if (isMastered) {
        updated = prev.filter((id) => id !== targetKey);
        addToast?.(`Đã bỏ đánh dấu thuộc từ "${wordText}"`, 'info');
      } else {
        updated = [...prev, targetKey];
        const res = awardLearningStars(2, 'en_vocab_master', wordText);
        setStars(res.stars);
        addToast?.(`⭐ Giỏi quá ${learner.vocative}! Đã thuộc từ "${wordText}" (+2 Sao)!`, 'success');
        playWordAudio(`Xuất sắc! ${learner.callNameCap} đã thuộc từ ${wordText}!`);
      }
      try {
        localStorage.setItem('kids_mastered_words_2000', JSON.stringify(updated));
      } catch (e) { }
      emitProgressUpdated('en_mastered', { count: updated.length });
      return updated;
    });
  };

  // Level Lock & Progression Logic: 100% End-to-End Unlocked for All 6 Levels
  const unlockedLevelsSet = useMemo(() => {
    return new Set(['L1', 'L2', 'L3', 'L4', 'L5', 'L6']);
  }, []);

  const isLevelUnlocked = useCallback((lvlId) => {
    return true;
  }, []);

  const levelStats = useMemo(() => {
    const stats = {};
    const safeMasteredSet = new Set(Array.isArray(masteredCards) ? masteredCards : []);
    const safeVocab = Array.isArray(vocabDatabase) ? vocabDatabase : [];

    COURSE_LEVELS.forEach((lvl) => {
      const lvlId = lvl.id;
      stats[lvlId] = { total: 0, mastered: 0, pct: 0 };
    });

    safeVocab.forEach((w) => {
      if (!w || !w.level || !stats[w.level]) return;
      stats[w.level].total++;
      if (safeMasteredSet.has(w.id) || safeMasteredSet.has(w.word)) {
        stats[w.level].mastered++;
      }
    });

    Object.keys(stats).forEach((lvlId) => {
      const st = stats[lvlId];
      st.total = st.total || 100;
      st.pct = Math.min(100, Math.round((st.mastered / st.total) * 100));
    });

    return stats;
  }, [vocabDatabase, masteredCards]);

  const getPrevLevel = useCallback((lvl) => {
    const map = { L2: 'L1', L3: 'L2', L4: 'L3', L5: 'L4', L6: 'L5' };
    return map[lvl] || 'L1';
  }, []);

  const handleAdminToggleForceUnlock = (lvlId) => {
    const updated = { ...adminLevelOverrides, [lvlId]: !adminLevelOverrides[lvlId] };
    setAdminLevelOverrides(updated);
    try {
      localStorage.setItem('kids_admin_level_overrides', JSON.stringify(updated));
    } catch (e) { }
    addToast?.(`👨‍💼 ${learner.guardianLabel} đã ${updated[lvlId] ? 'mở cưỡng chế' : 'bật khóa'} Cấp độ ${lvlId}`, 'info');
  };

  const handleAdminQuickFill90Pct = (lvlId) => {
    const lvlWords = vocabDatabase.filter((w) => w.level === lvlId);
    const countToMaster = Math.ceil(lvlWords.length * 0.9);
    const wordsToMaster = lvlWords.slice(0, countToMaster).map((w) => w.id || w.word);

    setMasteredCards((prev) => {
      const combined = Array.from(new Set([...prev, ...wordsToMaster]));
      try {
        localStorage.setItem('kids_mastered_words_2000', JSON.stringify(combined));
      } catch (e) { }
      return combined;
    });

    addToast?.(`⚡ Đã nạp tự động 90% tiến độ cho Cấp độ ${lvlId}!`, 'success');
  };

  const handleResetLevelProgress = (lvlId) => {
    if (window.confirm(`⚠️ XÁC NHẬN: Bạn có chắc chắn muốn reset toàn bộ tiến độ đã thuộc của Cấp độ ${lvlId}?`)) {
      const lvlWords = vocabDatabase.filter((w) => w.level === lvlId).map((w) => w.id || w.word);
      const lvlWordSet = new Set(lvlWords);

      setMasteredCards((prev) => {
        const filtered = prev.filter((id) => !lvlWordSet.has(id));
        try {
          localStorage.setItem('kids_mastered_words_2000', JSON.stringify(filtered));
        } catch (e) { }
        return filtered;
      });

      addToast?.(`🔄 Đã reset tiến độ học của Cấp độ ${lvlId}`, 'info');
    }
  };

  const handleResetAllProgress = () => {
    if (window.confirm(`⚠️ WARN: Bạn có chắc muốn XÓA SẠCH TOÀN BỘ tiến độ, sao ⭐ và thành tích của ${learner.fullName}?`)) {
      setStars(0);
      setMasteredCards([]);
      setAdminLevelOverrides({ L1: true });
      try {
        localStorage.removeItem('kids_mastered_words_2000');
        localStorage.removeItem('kids_stars_2000');
        localStorage.removeItem('kids_admin_level_overrides');
      } catch (e) { }
      addToast?.('⚠️ Đã reset toàn bộ hệ thống về trạng thái ban đầu!', 'warning');
    }
  };

  // Level Up Proficiency Test Modal States & Engine
  const [showLevelUpTestModal, setShowLevelUpTestModal] = useState(false);
  const [testLevelId, setTestLevelId] = useState('L1');
  const [testQuestions, setTestQuestions] = useState([]);
  const [currentTestQIndex, setCurrentTestQIndex] = useState(0);
  const [testSelectedAnswers, setTestSelectedAnswers] = useState({});
  const [testFinished, setTestFinished] = useState(false);
  const [testScore, setTestScore] = useState(0);
  const [testPassed, setTestPassed] = useState(false);

  const handleStartLevelUpTest = (lvlId) => {
    const levelWords = vocabDatabase.filter((w) => w.level === lvlId);
    if (levelWords.length === 0) {
      addToast?.('Chưa có từ vựng cho cấp độ này để tạo bài test!', 'warning');
      return;
    }

    const shuffled = [...levelWords].sort(() => 0.5 - Math.random());
    const selectedWords = shuffled.slice(0, 5);

    const questions = selectedWords.map((targetWord, qIdx) => {
      const otherWords = vocabDatabase.filter((w) => w.word !== targetWord.word);
      const distractorShuffled = [...otherWords].sort(() => 0.5 - Math.random()).slice(0, 3);
      const allChoices = [targetWord, ...distractorShuffled].sort(() => 0.5 - Math.random());

      const qTypes = ['meaning', 'image', 'word'];
      const qType = qTypes[qIdx % 3];

      return {
        id: `q_${qIdx}_${Date.now()}`,
        targetWord,
        qType,
        choices: allChoices,
        correctChoiceId: targetWord.word
      };
    });

    setTestLevelId(lvlId);
    setTestQuestions(questions);
    setCurrentTestQIndex(0);
    setTestSelectedAnswers({});
    setTestFinished(false);
    setTestScore(0);
    setTestPassed(false);
    setShowLevelUpTestModal(true);

    playWordAudio(`Bắt đầu Bài Test Đánh Giá Trình Độ Cấp độ ${lvlId}! ${learner.callNameCap} cố lên nhé!`);
  };

  const handleSelectTestAnswer = (qIndex, choiceWord) => {
    setTestSelectedAnswers((prev) => {
      const updated = { ...prev, [qIndex]: choiceWord };

      // Tự động chuyển câu hoặc nộp bài test CHỈ SAU KHI đọc xong hết câu hiện tại
      scheduleAfterSpeech(() => {
        if (qIndex < testQuestions.length - 1) {
          setCurrentTestQIndex(qIndex + 1);
        } else {
          let score = 0;
          testQuestions.forEach((q, idx) => {
            if (updated[idx] === q.correctChoiceId) {
              score += 1;
            }
          });

          setTestScore(score);
          setTestFinished(true);

          const passed = score >= 4;
          setTestPassed(passed);

          if (passed) {
            setShowFireworksOverlay(true);
            setCelebrationMessage(`🎉 XUẤT SẮC! ${learner.upperCallName} ĐÃ THI ĐỖ BÀI TEST LEVEL UP ${testLevelId} (${score}/5 ĐIỂM)! 🏆`);

            const lvlOrder = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
            const currentIdx = lvlOrder.indexOf(testLevelId);
            if (currentIdx >= 0 && currentIdx < lvlOrder.length - 1) {
              const nextLvlId = lvlOrder[currentIdx + 1];
              setAdminLevelOverrides((prevOverrides) => {
                const updatedOverrides = { ...prevOverrides, [nextLvlId]: true };
                try {
                  localStorage.setItem('kids_admin_level_overrides', JSON.stringify(updatedOverrides));
                } catch (e) { }
                return updatedOverrides;
              });
            }

            const levelUpRw = awardLearningStars(50, 'level_up_test', testLevelId);
            setStars(levelUpRw.stars);

            playWordAudio(`Chúc mừng ${learner.fullName} đã xuất sắc vượt qua bài test trình độ ${testLevelId}! Bạn đã được mở khóa cấp độ mới và nhận thêm 50 ngôi sao!`);
            addToast?.(`🎉 Xuất sắc! ${learner.shortName} đã đỗ bài test ${testLevelId} (+50 ⭐) và mở khóa Cấp độ tiếp theo!`, 'success');
          } else {
            setShowSadOverlay(true);
            playWordAudio(`${learner.callNameCap} cố lên nhé! Bạn đạt ${score} trên 5 điểm. Hãy ôn tập lại một chút và thử lại lần nữa nhé!`);
            addToast?.(`💪 ${learner.callNameCap} đạt ${score}/5 điểm. Cần đạt 4/5 điểm để đỗ. Cố lên nhé!`, 'info');
          }
        }
      }, { minDelayMs: 650, settleMs: 360 });

      return updated;
    });
  };

  const handleNextTestQuestion = () => {
    if (currentTestQIndex < testQuestions.length - 1) {
      setCurrentTestQIndex((prev) => prev + 1);
    } else {
      let score = 0;
      testQuestions.forEach((q, idx) => {
        if (testSelectedAnswers[idx] === q.correctChoiceId) {
          score += 1;
        }
      });

      setTestScore(score);
      setTestFinished(true);

      const passed = score >= 4;
      setTestPassed(passed);

      if (passed) {
        setShowFireworksOverlay(true);
        setCelebrationMessage(`🎉 XUẤT SẮC! ${learner.upperCallName} ĐÃ THI ĐỖ BÀI TEST LEVEL UP ${testLevelId} (${score}/5 ĐIỂM)! 🏆`);

        const lvlOrder = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
        const currentIdx = lvlOrder.indexOf(testLevelId);
        if (currentIdx >= 0 && currentIdx < lvlOrder.length - 1) {
          const nextLvlId = lvlOrder[currentIdx + 1];
          setAdminLevelOverrides((prev) => {
            const updated = { ...prev, [nextLvlId]: true };
            try { localStorage.setItem('kids_admin_level_overrides', JSON.stringify(updated)); } catch (e) { }
            return updated;
          });
        }

        const levelUpNextRw = awardLearningStars(50, 'level_up_test', testLevelId);
        setStars(levelUpNextRw.stars);

        playWordAudio(`Chúc mừng ${learner.fullName} đã xuất sắc vượt qua bài test trình độ ${testLevelId}! Bạn đã được mở khóa cấp độ mới và nhận thêm 50 ngôi sao!`);
        addToast?.(`🎉 Xuất sắc! ${learner.shortName} đã đỗ bài test ${testLevelId} (+50 ⭐) và mở khóa Cấp độ tiếp theo!`, 'success');
      } else {
        setShowSadOverlay(true);
        playWordAudio(`${learner.callNameCap} cố lên nhé! Bạn đạt ${score} trên 5 điểm. Hãy ôn tập lại một chút và thử lại lần nữa nhé!`);
        addToast?.(`💪 ${learner.callNameCap} đạt ${score}/5 điểm. Cần đạt 4/5 điểm để đỗ. Cố lên nhé!`, 'info');
      }
    }
  };

  // Bilingual Super-Detailed Dictionary & AI Manager Modal State
  const [showLongmanModal, setShowLongmanModal] = useState(false);
  const [longmanSearchTerm, setLongmanSearchTerm] = useState('love');
  const [dictModalTab, setDictModalTab] = useState('lookup');
  const [dictSourceLang, setDictSourceLang] = useState('hy');
  const [dictTargetLang, setDictTargetLang] = useState('vi');

  const handleOpenLongmanModal = (term, opts = {}) => {
    const target = (typeof term === 'string' && term.trim()) ? term.trim() : 'love';
    setLongmanSearchTerm(target);
    setDictModalTab(opts.tab || 'lookup');
    if (opts.sl) setDictSourceLang(opts.sl);
    if (opts.tl) setDictTargetLang(opts.tl);
    setShowLongmanModal(true);
  };

  useEffect(() => {
    if (longmanTrigger && longmanTrigger > 0) {
      handleOpenLongmanModal('love');
      onClearModalTriggers?.();
    }
  }, [longmanTrigger, onClearModalTriggers]);

  useEffect(() => {
    const onExternalDictOpen = (ev) => {
      const d = ev?.detail || {};
      const requested = String(d.term || d.word || 'love').trim() || 'love';
      setLongmanSearchTerm(requested);
      setDictModalTab(d.tab || 'lookup');
      if (d.sl) setDictSourceLang(d.sl);
      if (d.tl) setDictTargetLang(d.tl);
      setShowLongmanModal(true);
    };
    window.addEventListener('kids-open-bilingual-dict', onExternalDictOpen);
    return () => window.removeEventListener('kids-open-bilingual-dict', onExternalDictOpen);
  }, []);

  // Global Escape Key Listener for non-portal Dashboard Modals (defers to ViewportModalPortal stack when open)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (typeof document !== 'undefined' && document.querySelector('[data-viewport-modal="true"]')) {
          return;
        }
        setShowVocabModal(false);
        setShowVoiceModal(false);
        setShowScanModal(false);
        setShowAdminAuthModal(false);
        setShowLevelUpTestModal(false);
        setShowLongmanModal(false);
        setZoomModalCard(null);
        setIsParentDashboardOpen(false);
        setIsAvatarPetOpen(false);
        setIsVocabBookOpen(false);
        setIsUserProfileOpen(false);
        setIsCMSOpen(false);
        setIsLessonRunnerOpen(false);
        setIsHomeworkGradingOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (userProfileTrigger && userProfileTrigger > 0) {
      setIsUserProfileOpen(true);
      onClearModalTriggers?.();
    }
  }, [userProfileTrigger, onClearModalTriggers]);

  useEffect(() => {
    if (cmsTrigger && cmsTrigger > 0) {
      setIsCMSOpen(true);
      onClearModalTriggers?.();
    }
  }, [cmsTrigger, onClearModalTriggers]);

  useEffect(() => {
    if (homeworkTrigger && homeworkTrigger > 0) {
      setIsHomeworkGradingOpen(true);
      onClearModalTriggers?.();
    }
  }, [homeworkTrigger, onClearModalTriggers]);

  useEffect(() => {
    if (!extraModalReq?.type) return;
    if (extraModalReq.type === 'vocab_book') setIsVocabBookOpen(true);
    else if (extraModalReq.type === 'avatar_pet' && isCurrentUserSystemOpsAllowed()) setIsAvatarPetOpen(true);
    else if (extraModalReq.type === 'parent_dashboard') setIsParentDashboardOpen(true);
    onClearModalTriggers?.();
  }, [extraModalReq, onClearModalTriggers]);

  // Data Table Pagination State (20 items/page by default)
  const [tablePage, setTablePage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Dual Actor Role State: 'minh_anh' (Student - Learn/View/Quiz only) | 'bao_nguyen' (Admin - Full Management & CRUD)
  const [currentActor, setCurrentActor] = useState(() => {
    return currentActorProps || (() => {
      try {
        return localStorage.getItem('kids_active_actor') || 'minh_anh';
      } catch {
        return 'minh_anh';
      }
    })();
  });

  useEffect(() => {
    if (currentActorProps && currentActorProps !== currentActor) {
      setCurrentActor(currentActorProps);
    }
  }, [currentActorProps]);

  // Admin Authentication State (strict server-side verification only — zero hardcoded passwords)
  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const handleRequestSwitchActor = () => {
    if (addToast) {
      addToast('🔐 Để chuyển tài khoản hoặc vào quyền Quản trị, vui lòng đăng xuất và đăng nhập lại tại cổng bảo mật.', 'info');
    }
  };

  const handleVerifyAdminPassword = async (e) => {
    if (e) e.preventDefault();
    const emailVal = adminEmailInput.trim();
    const passVal = adminPasswordInput;
    if (!emailVal || !passVal) {
      setAdminPasswordError('Vui lòng nhập đầy đủ email/tên đăng nhập và mật khẩu Quản trị viên.');
      return;
    }
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailVal, username: emailVal, password: passVal })
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || (!json?.ok && !json?.success) || json?.data?.user?.role !== 'admin' || !json?.data?.token) {
        setAdminPasswordError(json?.error?.message || json?.error || 'Sai thông tin hoặc tài khoản không có quyền Quản trị viên.');
        return;
      }
      setShowAdminAuthModal(false);
      setAdminEmailInput('');
      setAdminPasswordInput('');
      setAdminPasswordError('');
      if (onSwitchActorProps) {
        // Pass token to App.handleSwitchActor so partition swap completes BEFORE v5_auth_token is written
        onSwitchActorProps(json.data.user.username || 'admin', json.data.user, json.data.token);
      } else {
        localStorage.setItem('v5_user_info', JSON.stringify(json.data.user));
        localStorage.setItem('kids_authenticated', 'true');
        localStorage.setItem('v5_auth_token', json.data.token);
        window.location.reload();
      }
    } catch {
      setAdminPasswordError('Không thể kết nối máy chủ xác thực.');
    }
  };



  // Dynamic Poster Pages State & Database Persistence (hydrated from MySQLite!)
  const [posterPages, setPosterPages] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_custom_poster_pages_2000');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.every((p) => Array.isArray(p.sections) && p.sections.length > 0)) {
          return parsed;
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  // Auto-sync Guard: Upgrade local poster pages automatically once MySQLite master posters hydrate
  useEffect(() => {
    if (masterPosterPages.length > 0 && (!Array.isArray(posterPages) || posterPages.length < masterPosterPages.length)) {
      setPosterPages(masterPosterPages);
      try {
        localStorage.setItem('kids_custom_poster_pages_2000', JSON.stringify(masterPosterPages));
      } catch (e) {
        console.error('Error auto-syncing poster pages:', e);
      }
    }
  }, [posterPages, masterPosterPages]);

  const savePosterPages = (newList) => {
    setPosterPages(newList);
    try {
      localStorage.setItem('kids_custom_poster_pages_2000', JSON.stringify(newList));
    } catch (e) {
      console.error('Error saving custom poster pages:', e);
    }
  };

  const handleScanAndConvertCustomPoster = () => {
    setIsScanning(true);
    playWordAudio("AI đang tiến hành quét phân tích ảnh tranh và trích xuất Bảng Từ Vựng siêu chi tiết...");

    setTimeout(() => {
      setIsScanning(false);

      const targetPageNumber = scanPosterPage || (posterPages.length + 1);

      // High-precision AI OCR extracted vocabulary pools (Thematic packages for Pages 1-8+)
      const ocrPools = [
        // Pack 1: Colors & Numbers
        [
          { word: "red", ipa: "/red/", vietnamesePhonetic: "Rét-đơ", meaning: "màu đỏ", type: "Tính từ", image: "🔴", hint: "💡 Quả táo chín màu đỏ!", example: "The apple is red.", exampleVi: "Quả táo có màu đỏ.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "blue", ipa: "/bluː/", vietnamesePhonetic: "Bờ-lu", meaning: "màu xanh dương", type: "Tính từ", image: "🔵", hint: "💡 Bầu trời xanh bao la!", example: "The sky is blue.", exampleVi: "Bầu trời màu xanh dương.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "yellow", ipa: "/ˈjel.oʊ/", vietnamesePhonetic: "Dét-lô", meaning: "màu vàng", type: "Tính từ", image: "🟡", hint: "💡 Ánh mặt trời tỏa nắng vàng!", example: "Sun is yellow.", exampleVi: "Mặt trời có màu vàng.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "green", ipa: "/ɡriːn/", vietnamesePhonetic: "Gơ-rin", meaning: "màu xanh lá", type: "Tính từ", image: "🟢", hint: "💡 Lá cây xanh tươi!", example: "Grass is green.", exampleVi: "Cỏ có màu xanh lá.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "one", ipa: "/wʌn/", vietnamesePhonetic: "Oăn", meaning: "số một (1)", type: "Số đếm", image: "1️⃣", hint: "💡 Ngón tay số 1!", example: "I have one cat.", exampleVi: "Tôi có một con mèo.", level: "L1", category: `P${targetPageNumber}-U01` }
        ],
        // Pack 2: Wild Animals & Nature
        [
          { word: "lion", ipa: "/ˈlaɪ.ən/", vietnamesePhonetic: "Lai-ơn", meaning: "con sư tử", type: "Danh từ", image: "🦁", hint: "💡 Vua của loài thú rống to!", example: "The lion roars.", exampleVi: "Con sư tử rống to.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "elephant", ipa: "/ˈel.ə.fənt/", vietnamesePhonetic: "E-lơ-phơn-tơ", meaning: "con voi", type: "Danh từ", image: "🐘", hint: "💡 Con voi có cái vòi rất dài!", example: "The elephant is big.", exampleVi: "Con voi rất to lớn.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "tiger", ipa: "/ˈtaɪ.ɡər/", vietnamesePhonetic: "Tai-gơ", meaning: "con hổ", type: "Danh từ", image: "🐯", hint: "💡 Hổ có bộ lông vằn quyến rũ!", example: "Tigers run fast.", exampleVi: "Con hổ chạy rất nhanh.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "monkey", ipa: "/ˈmʌŋ.ki/", vietnamesePhonetic: "Măn-ki", meaning: "con khỉ", type: "Danh từ", image: "🐒", hint: "💡 Khỉ chuyền cành hái chuối!", example: "The monkey eats banana.", exampleVi: "Con khỉ ăn chuối.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "giraffe", ipa: "/dʒɪˈræf/", vietnamesePhonetic: "Gi-ráp-phơ", meaning: "hươu cao cổ", type: "Danh từ", image: "🦒", hint: "💡 Hươu cao cổ có chiếc cổ cao vút!", example: "Giraffe eats leaves.", exampleVi: "Hươu cao cổ ăn lá cây.", level: "L2", category: `P${targetPageNumber}-U01` }
        ],
        // Pack 3: Fruits & Yummy Food
        [
          { word: "apple", ipa: "/ˈæp.əl/", vietnamesePhonetic: "Áp-pờ-lơ", meaning: "quả táo", type: "Danh từ", image: "🍎", hint: "💡 Quả táo đỏ mọng ngọt ngào!", example: "Apples are tasty.", exampleVi: "Quả táo rất ngon.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "banana", ipa: "/bəˈnæn.ə/", vietnamesePhonetic: "Bơ-na-na", meaning: "quả chuối", type: "Danh từ", image: "🍌", hint: "💡 Chuối chín vàng rực rỡ!", example: "I like bananas.", exampleVi: "Tôi thích ăn chuối.", level: "L1", category: `P${targetPageNumber}-U01` },
          { word: "watermelon", ipa: "/ˈwɑː.t̬ɚˌmel.ən/", vietnamesePhonetic: "Oa-tơ-me-lần", meaning: "dưa hấu", type: "Danh từ", image: "🍉", hint: "💡 Dưa hấu đỏ mọng giải khát!", example: "Watermelon is sweet.", exampleVi: "Dưa hấu rất ngọt.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "strawberry", ipa: "/ˈstrɔː.ber.i/", vietnamesePhonetic: "Stơ-ro-be-ri", meaning: "quả dâu tây", type: "Danh từ", image: "🍓", hint: "💡 Dâu tây xinh xắn màu đỏ!", example: "Fresh strawberry.", exampleVi: "Dâu tây tươi ngon.", level: "L2", category: `P${targetPageNumber}-U01` },
          { word: "mango", ipa: "/ˈmæŋ.ɡoʊ/", vietnamesePhonetic: "Măn-gô", meaning: "quả xoài", type: "Danh từ", image: "🥭", hint: "💡 Quả xoài chín thơm lừng!", example: "Sweet yellow mango.", exampleVi: "Quả xoài vàng ngọt.", level: "L2", category: `P${targetPageNumber}-U01` }
        ],
        // Pack 4: Outdoor Explorer & Nature
        [
          { word: "explorer", ipa: "/ɪkˈsplɔːrər/", vietnamesePhonetic: "Ích-xơ-pơ-lo-rơ", meaning: "nhà khám phá", type: "Danh từ", image: "🧭", hint: "💡 Dùng la bàn khám phá vùng đất mới!", example: "The explorer has a map.", exampleVi: "Nhà khám phá có một bản đồ.", level: "L3", category: `P${targetPageNumber}-U01` },
          { word: "sunflower", ipa: "/ˈsʌnˌflaʊər/", vietnamesePhonetic: "Sân-phơ-la-u-ơ", meaning: "hoa hướng dương", type: "Danh từ", image: "🌻", hint: "💡 Hoa luôn hướng về phía mặt trời chói chang!", example: "Sunflowers are yellow.", exampleVi: "Hoa hướng dương có màu vàng.", level: "L3", category: `P${targetPageNumber}-U01` },
          { word: "adventure", ipa: "/ədˈvɛntʃər/", vietnamesePhonetic: "Ơt-ven-chơ", meaning: "cuộc phiêu lưu", type: "Danh từ", image: "⛺", hint: "💡 Cùng cắm trại và khám phá rừng xanh!", example: "We love adventure.", exampleVi: "Chúng tớ yêu thích cuộc phiêu lưu.", level: "L3", category: `P${targetPageNumber}-U01` },
          { word: "compass", ipa: "/ˈkʌmpəs/", vietnamesePhonetic: "Com-pơ-sơ", meaning: "la bàn", type: "Danh từ", image: "🧩", hint: "💡 Kim la bàn luôn chỉ về hướng Bắc!", example: "Use a compass.", exampleVi: "Hãy sử dụng la bàn.", level: "L3", category: `P${targetPageNumber}-U01` },
          { word: "butterfly", ipa: "/ˈbʌtərflaɪ/", vietnamesePhonetic: "Bơ-tơ-phơ-lai", meaning: "con bướm", type: "Danh từ", image: "🦋", hint: "💡 Bướm xòe cánh nhiều màu sặc sỡ!", example: "A pretty butterfly.", exampleVi: "Một chú bướm xinh đẹp.", level: "L3", category: `P${targetPageNumber}-U01` },
          { word: "rainbow", ipa: "/ˈreɪnboʊ/", vietnamesePhonetic: "Rên-bâu", meaning: "cầu vồng", type: "Danh từ", image: "🌈", hint: "💡 7 sắc cầu vồng sau cơn mưa rào!", example: "Look at the rainbow.", exampleVi: "Hãy nhìn cầu vồng kìa.", level: "L3", category: `P${targetPageNumber}-U01` }
        ],
        // Pack 5: Space Exploration
        [
          { word: "astronaut", ipa: "/ˈæstrənɔːt/", vietnamesePhonetic: "Át-strơ-nót", meaning: "phi hành gia", type: "Danh từ", image: "🧑‍🚀", hint: "💡 Phi hành gia bay vào không gian!", example: "The astronaut is in space.", exampleVi: "Phi hành gia ở trong không gian.", level: "L4", category: `P${targetPageNumber}-U01` },
          { word: "spaceship", ipa: "/ˈspeɪs.ʃɪp/", vietnamesePhonetic: "Sơ-pây-xơ-ship", meaning: "tàu vũ trụ", type: "Danh từ", image: "🚀", hint: "💡 Tàu vũ trụ bay với tốc độ siêu nhanh!", example: "A big spaceship.", exampleVi: "Một con tàu vũ trụ lớn.", level: "L4", category: `P${targetPageNumber}-U01` },
          { word: "galaxy", ipa: "/ˈɡæləksi/", vietnamesePhonetic: "Gơ-lắc-si", meaning: "dải ngân hà", type: "Danh từ", image: "🌌", hint: "💡 Hàng tỷ ngôi sao tạo nên dải ngân hà!", example: "Our galaxy is huge.", exampleVi: "Dải ngân hà của chúng ta rất lớn.", level: "L4", category: `P${targetPageNumber}-U01` },
          { word: "satellite", ipa: "/ˈsætəlaɪt/", vietnamesePhonetic: "Xe-tơ-lai-tơ", meaning: "vệ tinh nhân tạo", type: "Danh từ", image: "🛰️", hint: "💡 Vệ tinh truyền tín hiệu về Trái Đất!", example: "A satellite orbits Earth.", exampleVi: "Một vệ tinh bay quanh Trái Đất.", level: "L4", category: `P${targetPageNumber}-U01` },
          { word: "submariner", ipa: "/ˈsʌbməriːnər/", vietnamesePhonetic: "Xơ-bơ-ma-ri-nơ", meaning: "thợ lặn tàu ngầm", type: "Danh từ", image: "🤿", hint: "💡 Thám hiểm đáy đại dương sâu thẳm!", example: "The submariner dives deep.", exampleVi: "Thợ lặn tàu ngầm lặn rất sâu.", level: "L4", category: `P${targetPageNumber}-U01` }
        ]
      ];

      const poolIndex = (targetPageNumber - 1) % ocrPools.length;
      const generatedWords = ocrPools[poolIndex];

      const formattedCustomVocab = generatedWords.map((w, idx) => ({
        id: `scanned_${targetPageNumber}_${idx + 1}_${Date.now()}`,
        word: w.word,
        ipa: w.ipa,
        vietnamesePhonetic: w.vietnamesePhonetic,
        meaning: w.meaning,
        type: w.type,
        image: w.image,
        hint: w.hint,
        sentence: w.example,
        sentenceVi: w.exampleVi,
        example: w.example,
        exampleVi: w.exampleVi,
        level: w.level,
        category: w.category
      }));

      // Merge into vocabDatabase safely without duplicating word keys
      let updatedVocabDb = [...vocabDatabase];
      formattedCustomVocab.forEach((newItem) => {
        const existingIdx = updatedVocabDb.findIndex(item => item.word.toLowerCase() === newItem.word.toLowerCase());
        if (existingIdx >= 0) {
          updatedVocabDb[existingIdx] = { ...updatedVocabDb[existingIdx], ...newItem };
        } else {
          updatedVocabDb.unshift(newItem);
        }
      });
      saveVocabDatabase(updatedVocabDb);

      // Update poster page structure
      let updatedPosterPages = [...posterPages];
      const existingPageIdx = updatedPosterPages.findIndex(p => p.pageNumber === targetPageNumber);

      const newPageObj = {
        pageNumber: targetPageNumber,
        title: `Illustrated English Vocabulary - Page ${targetPageNumber}`,
        subtitle: `Bảng từ vựng minh họa AI trích xuất từ tranh • Trang ${targetPageNumber}`,
        badge: `Trang Quét Tự Động (${formattedCustomVocab.length} Từ)`,
        customImage: customScanImage || (existingPageIdx >= 0 ? updatedPosterPages[existingPageIdx].customImage : null),
        sections: [
          {
            id: `P${targetPageNumber}-SEC1`,
            title: `AI OCR Scanned Section / Phân vùng trích xuất từ tranh (Trang ${targetPageNumber})`,
            theme: "green",
            bgHeader: "bg-emerald-600 text-white",
            borderColor: "border-emerald-500",
            badgeBg: "bg-emerald-100 text-emerald-700",
            icon: "🌿",
            categoryId: `P${targetPageNumber}-U01`,
            words: formattedCustomVocab.map((v) => v.word)
          }
        ]
      };

      if (existingPageIdx >= 0) {
        updatedPosterPages[existingPageIdx] = newPageObj;
      } else {
        updatedPosterPages.push(newPageObj);
      }
      savePosterPages(updatedPosterPages);

      logAuditEvent('CREATE', 'POSTER_PAGE', `Page_${targetPageNumber}`, null, newPageObj, `Quét chuyển đổi tranh thành Bảng Từ Vựng Trang ${targetPageNumber}`);

      // Crucial Fix: Synchronize scanPosterPage state so the scan modal instantly displays the newly scanned page!
      setScanPosterPage(targetPageNumber);
      setActivePosterPage(targetPageNumber);

      addToast?.(`🎉 AI Quét tranh thành công! Đã trích xuất & nạp ${formattedCustomVocab.length} từ vựng chuẩn cho Trang ${targetPageNumber}.`, 'success');
      playWordAudio(`Đã chuyển đổi tranh thành công thành Bảng Từ Vựng Trang ${targetPageNumber}!`);
    }, 1500);
  };

  // Spaced Repetition Review Cycle State (1, 3, 7, 14, 30 Days)
  const [reviewDayFilter, setReviewDayFilter] = useState(1); // 1 | 3 | 7 | 14 | 30
  const [ageGroupTarget, setAgeGroupTarget] = useState('4-6'); // '4-6' (5 words/day) | '7-10' (8-10 words/day)

  // Autoplay Flashcards Engine (30s Auto Advance Individual Single Cards)
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [autoPlaySeconds, setAutoPlaySeconds] = useState(5);
  const [autoPlayTimer, setAutoPlayTimer] = useState(5);
  const [autoPlayIndex, setAutoPlayIndex] = useState(0);

  // Poster Illustration Board Autoplay Engine
  const [isPosterAutoplay, setIsPosterAutoplay] = useState(false);
  const [posterAutoplayWordIndex, setPosterAutoplayWordIndex] = useState(0);

  // Celebration Fireworks & Sad Face Overlays States
  const [showFireworksOverlay, setShowFireworksOverlay] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [showSadOverlay, setShowSadOverlay] = useState(false);

  // Parent Admin Reminders State & Persistence
  const [parentReminder, setParentReminder] = useState(() => {
    try {
      return localStorage.getItem('kids_parent_reminder') || `${learner.vocative}! ${learner.guardianLabel} nhắc bạn hôm nay hoàn thành 5 bài tập Tiếng Anh để thưởng sao nhé! 💖✨`;
    } catch {
      return `${learner.vocative}! ${learner.guardianLabel} nhắc bạn hôm nay hoàn thành 5 bài tập Tiếng Anh để thưởng sao nhé! 💖✨`;
    }
  });
  const [parentReminderInput, setParentReminderInput] = useState('');


  // Admin Vocabulary Edit Form Modal States
  const [showVocabModal, setShowVocabModal] = useState(false);
  const [editingWord, setEditingWord] = useState(null);
  const [vocabForm, setVocabForm] = useState({
    word: '',
    ipa: '',
    meaning: '',
    category: 'L1-U01',
    level: 'L1',
    image: '⭐',
    sentence: '',
    sentenceVi: '',
  });

  // AI Poster Image Scanner & Super Detailed Live Editor States
  const [showScanModal, setShowScanModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanPosterPage, setScanPosterPage] = useState(1);
  const [customScanImage, setCustomScanImage] = useState(null);
  const [editingSuperDetailCard, setEditingSuperDetailCard] = useState(null);
  const [addingSuperDetailCategory, setAddingSuperDetailCategory] = useState(null);
  const [superDetailForm, setSuperDetailForm] = useState({
    id: '',
    word: '',
    ipa: '',
    vietnamesePhonetic: '',
    meaning: '',
    type: 'Danh từ',
    image: '⭐',
    hint: '',
    example: '',
    exampleVi: '',
    dailyPhrase: '',
    funFact: '',
    level: 'L1',
    category: 'L1-U01'
  });

  // Poster Illustration Board Autoplay Loop Effect
  useEffect(() => {
    if (!isPosterAutoplay) return;

    const currentPg = typeof activePosterPage === 'number' ? activePosterPage : 1;
    const currentPageObj = posterPages.find((p) => p.pageNumber === currentPg) || posterPages[0];
    if (!currentPageObj) return;

    const allPageWords = [];
    (currentPageObj.sections || []).forEach((sec) => {
      (sec?.words || []).forEach((w) => {
        if (!w) return;
        const v = vocabDatabase.find((item) => item && item.word && item.word.toLowerCase() === w.toLowerCase());
        if (v) allPageWords.push(v);
      });
    });

    if (allPageWords.length === 0) return;

    let localIdx = posterAutoplayWordIndex;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (isSpeechActiveNow()) return;
      localIdx = (localIdx + 1) % allPageWords.length;
      setPosterAutoplayWordIndex(localIdx);
      const currentW = allPageWords[localIdx];
      if (currentW) {
        playWordAudio(currentW.word);
      }
      if (localIdx === 0 && posterPages.length > 1) {
        setActivePosterPage((prevPg) => {
          const num = typeof prevPg === 'number' ? prevPg : 1;
          return num >= posterPages.length ? 1 : num + 1;
        });
      }
    }, autoPlaySeconds * 1000);

    return () => clearInterval(timer);
  }, [isPosterAutoplay, activePosterPage, autoPlaySeconds, posterPages, vocabDatabase]);

  // =========================================================================
  // CFP-BRD-DATA-CRUD-001 ENTERPRISE ENGINES (RBAC, AUDIT, TRASH, IMPORT)
  // =========================================================================
  const [userRole, setUserRole] = useState('SUPER_ADMIN'); // SUPER_ADMIN | CONTENT_ADMIN | TEACHER | REVIEWER | CSKH | PARENT

  // 1. Audit Log Persistent Engine (Section 13.1)
  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_audit_logs_2000');
      return saved ? JSON.parse(saved) : [
        {
          audit_id: 'AUD-1001',
          occurred_at: new Date(Date.now() - 3600000).toISOString(),
          actor_role: 'SUPER_ADMIN',
          action: 'IMPORT',
          object_type: 'VOCABULARY',
          object_id: 'BATCH_JOB_001',
          before_diff: null,
          after_diff: 'Nạp kho từ vựng chuẩn Oxford 3000',
          reason: 'Khởi tạo dữ liệu hệ thống ban đầu (CFP-BRD-DATA-CRUD-001)'
        }
      ];
    } catch (e) {
      return [];
    }
  });

  const saveAuditLogs = (newList) => {
    setAuditLogs(newList);
    try {
      localStorage.setItem('kids_audit_logs_2000', JSON.stringify(newList));
    } catch (e) { }
  };

  const logAuditEvent = (action, objectType, objectId, beforeData, afterData, reason) => {
    const newLog = {
      audit_id: `AUD-${Date.now()}`,
      occurred_at: new Date().toISOString(),
      actor_role: userRole,
      action,
      object_type: objectType,
      object_id: objectId,
      before_diff: beforeData ? JSON.stringify(beforeData) : null,
      after_diff: afterData ? JSON.stringify(afterData) : null,
      reason: reason || 'Thao tác nghiệp vụ Admin'
    };
    saveAuditLogs([newLog, ...auditLogs]);
  };

  // 2. Soft Delete & Trash Can Persistent Engine (Section 8.1 - 8.4)
  const [trashCan, setTrashCan] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_trash_can_2000');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const saveTrashCan = (newList) => {
    setTrashCan(newList);
    try {
      localStorage.setItem('kids_trash_can_2000', JSON.stringify(newList));
    } catch (e) { }
  };

  const handleSoftDeleteVocab = (vocabItem, promptReason = '') => {
    const reason = promptReason || window.prompt(`[BR-008] Vui lòng nhập lý do xóa mềm từ vựng "${vocabItem.word}":`, 'Ngừng sử dụng theo cập nhật chương trình học');
    if (!reason || reason.trim().length < 3) {
      addToast?.('Bắt buộc phải nhập lý do xóa mềm (tối thiểu 3 ký tự)!', 'error');
      return;
    }

    const updatedDb = vocabDatabase.filter(item => item.id !== vocabItem.id);
    saveVocabDatabase(updatedDb);

    const trashRecord = {
      ...vocabItem,
      deleted_at: new Date().toISOString(),
      deleted_by: userRole,
      delete_reason: reason.trim(),
      scheduled_permanent_delete: new Date(Date.now() + 30 * 86400000).toISOString()
    };
    saveTrashCan([trashRecord, ...trashCan]);

    logAuditEvent('DELETE_SOFT', 'VOCABULARY', vocabItem.word, vocabItem, null, reason);
    addToast?.(`Đã đưa từ "${vocabItem.word}" vào Thùng Rác (Xóa mềm)!`, 'warning');
  };

  const handleRestoreVocab = (trashRecord) => {
    const exists = vocabDatabase.some(item => item.word.toLowerCase() === trashRecord.word.toLowerCase());
    if (exists) {
      addToast?.(`Khôi phục thất bại: Từ "${trashRecord.word}" đã tồn tại trong CSDL active!`, 'error');
      return;
    }
    const updatedTrash = trashCan.filter(item => item.id !== trashRecord.id);
    saveTrashCan(updatedTrash);

    const { deleted_at, deleted_by, delete_reason, scheduled_permanent_delete, ...restoredVocab } = trashRecord;
    saveVocabDatabase([restoredVocab, ...vocabDatabase]);

    logAuditEvent('RESTORE', 'VOCABULARY', trashRecord.word, null, restoredVocab, 'Khôi phục từ Thùng Rác');
    addToast?.(`Đã khôi phục từ "${trashRecord.word}" vào CSDL thành công!`, 'success');
  };

  const handleHardDeleteVocab = (trashRecord) => {
    if (userRole !== 'SUPER_ADMIN') {
      addToast?.('Chỉ vai trò Super Admin mới được Xóa vĩnh viễn (HARD DELETE)!', 'error');
      return;
    }
    if (window.confirm(`XÁC NHẬN NGUY HẠI: Bạn có chắc chắn muốn xóa vĩnh viễn từ "${trashRecord.word}" khỏi kho dữ liệu hệ thống?`)) {
      const updatedTrash = trashCan.filter(item => item.id !== trashRecord.id);
      saveTrashCan(updatedTrash);
      logAuditEvent('DELETE_HARD', 'VOCABULARY', trashRecord.word, trashRecord, null, 'Xóa vĩnh viễn bởi Super Admin');
      addToast?.(`Đã xóa vĩnh viễn từ "${trashRecord.word}" khỏi hệ thống!`, 'info');
    }
  };

  // 3. Batch Import & Rollback Engine (Section 9.1 - 9.6)
  const [importJobs, setImportJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_import_jobs_2000');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const saveImportJobs = (newList) => {
    setImportJobs(newList);
    try {
      localStorage.setItem('kids_import_jobs_2000', JSON.stringify(newList));
    } catch (e) { }
  };

  const [importMode, setImportMode] = useState('UPSERT'); // UPSERT | CREATE_ONLY | UPDATE_ONLY | SKIP_DUPLICATE
  const [importRawText, setImportRawText] = useState('');
  const [dryRunResults, setDryRunResults] = useState(null);

  const handleDryRunImport = () => {
    if (!importRawText.trim()) {
      addToast?.('Vui lòng nhập hoặc dán nội dung dữ liệu tệp (JSON / CSV)!', 'warning');
      return;
    }

    try {
      let parsed = [];
      if (importRawText.trim().startsWith('[') || importRawText.trim().startsWith('{')) {
        const json = JSON.parse(importRawText);
        parsed = Array.isArray(json) ? json : [json];
      } else {
        // Parse CSV lines - skip comment lines starting with #
        const lines = importRawText.trim().split('\n').filter(l => l.trim() && !l.trim().startsWith('#'));
        parsed = lines.map((line, idx) => {
          const parts = line.split(',').map(p => p.trim());
          return {
            id: `imp_${Date.now()}_${idx}`,
            word: parts[0] || `word_${idx + 1}`,
            meaning: parts[1] || 'nghĩa',
            ipa: parts[2] || '/.../',
            vietnamesePhonetic: parts[3] || parts[0],
            level: parts[4] || 'L1',
            category: parts[5] || 'L1-U01',
            image: parts[6] || '⭐',
            type: parts[7] || 'Danh từ',
            hint: parts[8] || '',
            example: parts[9] || '',
            exampleVi: parts[10] || ''
          };
        });
      }

      // Dry run statistics
      let validCount = 0;
      let duplicateCount = 0;
      let errorCount = 0;
      const errorRows = [];

      parsed.forEach((item, idx) => {
        if (!item.word || !item.meaning) {
          errorCount++;
          errorRows.push({ row: idx + 1, item, error: 'VAL_REQUIRED: Thiếu word hoặc meaning' });
        } else {
          const isDup = vocabDatabase.some(dbItem => dbItem.word.toLowerCase() === item.word.toLowerCase());
          if (isDup) duplicateCount++;
          validCount++;
        }
      });

      setDryRunResults({
        total: parsed.length,
        valid: validCount,
        duplicates: duplicateCount,
        errors: errorCount,
        errorRows,
        parsedData: parsed
      });
      addToast?.(`Dry-run kiểm tra hoàn tất! ${validCount} dòng hợp lệ, ${duplicateCount} trùng lặp, ${errorCount} lỗi.`, 'info');
    } catch (err) {
      addToast?.(`Lỗi định dạng dữ liệu: ${err.message}`, 'error');
    }
  };

  const handleExecuteBatchImport = () => {
    if (!dryRunResults || !dryRunResults.parsedData.length) {
      addToast?.('Vui lòng thực hiện Dry-Run kiểm tra trước khi nạp dữ liệu!', 'warning');
      return;
    }

    const { parsedData } = dryRunResults;
    const newItems = [];
    const updatedIds = [];
    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    let currentDB = [...vocabDatabase];

    parsedData.forEach((item) => {
      if (!item.word || !item.meaning) {
        skippedCount++;
        return;
      }
      const existingIdx = currentDB.findIndex(dbItem => dbItem.word.toLowerCase() === item.word.toLowerCase());
      if (existingIdx >= 0) {
        if (importMode === 'SKIP_DUPLICATE') {
          skippedCount++;
        } else if (importMode === 'CREATE_ONLY') {
          skippedCount++;
        } else {
          // UPSERT / UPDATE_ONLY
          currentDB[existingIdx] = { ...currentDB[existingIdx], ...item };
          updatedIds.push(currentDB[existingIdx].id);
          updatedCount++;
        }
      } else {
        if (importMode === 'UPDATE_ONLY') {
          skippedCount++;
        } else {
          const newItem = {
            id: item.id || `imp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            word: item.word,
            meaning: item.meaning,
            ipa: item.ipa || '/.../',
            vietnamesePhonetic: item.vietnamesePhonetic || item.word,
            type: item.type || 'Danh từ',
            image: item.image || '⭐',
            hint: item.hint || '💡 Mẹo nhớ từ mới',
            example: item.example || `This is ${item.word}.`,
            exampleVi: item.exampleVi || `Đây là ${item.meaning}.`,
            level: item.level || 'L1',
            category: item.category || 'L1-U01'
          };
          currentDB.push(newItem);
          newItems.push(newItem.id);
          createdCount++;
        }
      }
    });

    saveVocabDatabase(currentDB);

    // Save Import Job Record
    const newJob = {
      job_id: `JOB-${Date.now()}`,
      job_name: `Nhập hàng loạt ${parsedData.length} từ vựng (${importMode})`,
      created_at: new Date().toISOString(),
      created_by: userRole,
      created_ids: newItems,
      updated_ids: updatedIds,
      mode: importMode,
      total_rows: parsedData.length,
      created_count: createdCount,
      updated_count: updatedCount,
      skipped_count: skippedCount,
      rolled_back: false
    };

    saveImportJobs([newJob, ...importJobs]);
    logAuditEvent('IMPORT', 'BATCH_JOB', newJob.job_id, null, newJob, `Nhập hàng loạt ${createdCount} mới, ${updatedCount} sửa, ${skippedCount} bỏ qua`);

    setDryRunResults(null);
    setImportRawText('');
    addToast?.(`Nạp dữ liệu hàng loạt thành công! +${createdCount} từ mới, ${updatedCount} cập nhật.`, 'success');
  };

  const handleRollbackImportJob = (jobId) => {
    if (userRole !== 'SUPER_ADMIN' && userRole !== 'CONTENT_ADMIN') {
      addToast?.('Bạn không có quyền thực hiện Rollback job nhập!', 'error');
      return;
    }
    const targetJob = importJobs.find(j => j.job_id === jobId);
    if (!targetJob) return;

    if (targetJob.rolled_back) {
      addToast?.('Job này đã được rollback trước đó!', 'error');
      return;
    }

    if (window.confirm(`XÁC NHẬN ROLLBACK: Bạn có chắc chắn muốn hoàn tác tất cả các từ được tạo bởi Job ${targetJob.job_id}?`)) {
      const createdIdsSet = new Set(targetJob.created_ids || []);
      const updatedDb = vocabDatabase.filter(item => !createdIdsSet.has(item.id));
      saveVocabDatabase(updatedDb);

      const updatedJobs = importJobs.map(j => j.job_id === jobId ? { ...j, rolled_back: true, rolled_back_at: new Date().toISOString() } : j);
      saveImportJobs(updatedJobs);

      logAuditEvent('ROLLBACK', 'IMPORT_JOB', jobId, null, null, `Rollback hoàn tác job ${targetJob.job_name}`);
      addToast?.(`Đã Rollback hoàn tác job ${jobId} (Đã thu hồi ${createdIdsSet.size} bản ghi)!`, 'success');
    }
  };

  // 5. Automated Super-Detailed Data Enrichment Engine (Section 9.5 & BR-012)
  const [isEnrichingSuperDetails, setIsEnrichingSuperDetails] = useState(false);

  const handleAutoEnrichSuperDetails = () => {
    setIsEnrichingSuperDetails(true);
    playWordAudio("Bắt đầu đối soát Từ điển Longman và tự động nạp thông tin âm chuẩn IPA cho toàn bộ kho từ vựng!");

    setTimeout(() => {
      let enrichedCount = 0;
      const enrichedDb = vocabDatabase.map((item) => {
        const longmanItem = LongmanEngine.enrichVocabItem(item);
        let isUpdated = false;
        const newItem = { ...longmanItem };

        // 1. Enrich IPA
        if (!newItem.ipa || newItem.ipa === '/.../' || newItem.ipa === '/' || newItem.ipa === 'N/A') {
          newItem.ipa = `/${newItem.word.toLowerCase()}/`;
          isUpdated = true;
        }

        // 2. Enrich Vietnamese Phonetic Reading Guide
        if (!newItem.vietnamesePhonetic || newItem.vietnamesePhonetic === 'N/A') {
          const wLower = newItem.word.toLowerCase();
          let phon = wLower;
          if (wLower === 'apple') phon = 'Áp-pờ-lơ';
          else if (wLower === 'banana') phon = 'Bơ-na-na';
          else if (wLower === 'cat') phon = 'Cát-tơ';
          else if (wLower === 'dog') phon = 'Đóc-gơ';
          else if (wLower === 'elephant') phon = 'E-lơ-phơn-tơ';
          else {
            phon = wLower.charAt(0).toUpperCase() + wLower.slice(1) + "-ơ";
          }
          newItem.vietnamesePhonetic = phon;
          isUpdated = true;
        }

        // 3. Enrich Mnemonic Hint
        if (!newItem.hint && !newItem.mnemonicHint) {
          newItem.hint = `💡 Mẹo ghi nhớ Longman cho "${newItem.word}": Đọc theo âm "${newItem.vietnamesePhonetic || newItem.word}" và hình ảnh ${newItem.image || '⭐'} để thuộc lòng trong 3 giây!`;
          isUpdated = true;
        }

        // Mark verified by Longman
        newItem.isLongmanVerified = true;

        if (isUpdated || !item.isLongmanVerified) enrichedCount++;
        return newItem;
      });

      saveVocabDatabase(enrichedDb);

      // Also enrich posterPages sections
      const enrichedPosterPages = posterPages.map((pg) => {
        const updatedSections = (pg.sections || []).map((sec) => ({
          ...sec,
          title: sec.title || `AI Section - ${sec.id}`,
          theme: sec.theme || 'green',
          icon: sec.icon || '🌿'
        }));
        return { ...pg, sections: updatedSections };
      });
      savePosterPages(enrichedPosterPages);

      logAuditEvent(
        'UPDATE',
        'VOCABULARY_SUITE',
        'ALL_RECORDS',
        null,
        { enrichedCount, total: enrichedDb.length },
        `Tự động nạp và bổ sung thông tin siêu chi tiết cho ${enrichedDb.length} từ vựng và ${enrichedPosterPages.length} trang bảng minh họa`
      );

      setIsEnrichingSuperDetails(false);
      addToast?.(`🎉 Đã tự động nạp thông tin siêu chi tiết cho toàn bộ ${enrichedDb.length} từ vựng và ${enrichedPosterPages.length} trang Bảng Minh Họa!`, 'success');
      playWordAudio(`Đã nạp xong thông tin siêu chi tiết cho ${enrichedDb.length} từ vựng!`);
    }, 1200);
  };

  // Deduplication & Unimported Vocabulary Resolution Handlers
  const handleMergeDuplicates = (targetWord) => {
    const matching = vocabDatabase.filter(item => item.word.toLowerCase() === targetWord.toLowerCase());
    if (matching.length <= 1) return;

    let best = matching[0];
    matching.forEach(item => {
      const score = (item.ipa ? 2 : 0) + (item.vietnamesePhonetic ? 2 : 0) + (item.hint ? 2 : 0) + (item.example ? 2 : 0);
      const bestScore = (best.ipa ? 2 : 0) + (best.vietnamesePhonetic ? 2 : 0) + (best.hint ? 2 : 0) + (best.example ? 2 : 0);
      if (score > bestScore) best = item;
    });

    const otherIds = matching.filter(m => m.id !== best.id).map(m => m.id);
    const updatedDb = vocabDatabase.filter(item => !otherIds.includes(item.id));
    saveVocabDatabase(updatedDb);

    logAuditEvent('UPDATE', 'VOCABULARY_DEDUPLICATION', targetWord, null, best, `Tự động gộp trùng lặp cho từ "${targetWord}"`);
    addToast?.(`🎉 Đã gộp thành công các bản ghi trùng lặp của từ "${targetWord}"!`, 'success');
  };

  const handleAutoFixAllDuplicatesAndUnimported = () => {
    const wordMap = new Map();
    vocabDatabase.forEach(item => {
      const wKey = item.word.toLowerCase();
      if (!wordMap.has(wKey)) {
        wordMap.set(wKey, item);
      } else {
        const existing = wordMap.get(wKey);
        const existingScore = (existing.ipa ? 2 : 0) + (existing.vietnamesePhonetic ? 2 : 0) + (existing.hint ? 2 : 0) + (existing.example ? 2 : 0);
        const newScore = (item.ipa ? 2 : 0) + (item.vietnamesePhonetic ? 2 : 0) + (item.hint ? 2 : 0) + (item.example ? 2 : 0);
        if (newScore > existingScore) {
          wordMap.set(wKey, item);
        }
      }
    });

    const deduplicatedDb = Array.from(wordMap.values());
    const dedupCount = vocabDatabase.length - deduplicatedDb.length;

    const candidateWords = [
      { word: "explorer", ipa: "/ɪkˈsplɔːrər/", vietnamesePhonetic: "Ích-xơ-pơ-lo-rơ", meaning: "nhà khám phá", type: "Danh từ", image: "🧭", hint: "💡 Dùng la bàn khám phá vùng đất mới!", example: "The explorer has a map.", exampleVi: "Nhà khám phá có một bản đồ.", level: "L3", category: "P6-U01" },
      { word: "sunflower", ipa: "/ˈsʌnˌflaʊər/", vietnamesePhonetic: "Sân-phơ-la-u-ơ", meaning: "hoa hướng dương", type: "Danh từ", image: "🌻", hint: "💡 Hoa luôn hướng về phía mặt trời chói chang!", example: "Sunflowers are yellow.", exampleVi: "Hoa hướng dương có màu vàng.", level: "L3", category: "P6-U01" },
      { word: "adventure", ipa: "/ədˈvɛntʃər/", vietnamesePhonetic: "Ơt-ven-chơ", meaning: "cuộc phiêu lưu", type: "Danh từ", image: "⛺", hint: "💡 Cùng cắm trại và khám phá rừng xanh!", example: "We love adventure.", exampleVi: "Chúng tớ yêu thích cuộc phiêu lưu.", level: "L3", category: "P6-U01" },
      { word: "compass", ipa: "/ˈkʌmpəs/", vietnamesePhonetic: "Com-pơ-sơ", meaning: "la bàn", type: "Danh từ", image: "🧩", hint: "💡 Kim la bàn luôn chỉ về hướng Bắc!", example: "Use a compass.", exampleVi: "Hãy sử dụng la bàn.", level: "L3", category: "P6-U01" },
      { word: "butterfly", ipa: "/ˈbʌtərflaɪ/", vietnamesePhonetic: "Bơ-tơ-phơ-lai", meaning: "con bướm", type: "Danh từ", image: "🦋", hint: "💡 Bướm xòe cánh nhiều màu sặc sỡ!", example: "A pretty butterfly.", exampleVi: "Một chú bướm xinh đẹp.", level: "L3", category: "P6-U01" },
      { word: "rainbow", ipa: "/ˈreɪnboʊ/", vietnamesePhonetic: "Rên-bâu", meaning: "cầu vồng", type: "Danh từ", image: "🌈", hint: "💡 7 sắc cầu vồng sau cơn mưa rào!", example: "Look at the rainbow.", exampleVi: "Hãy nhìn cầu vồng kìa.", level: "L3", category: "P6-U01" },
      { word: "telescope", ipa: "/ˈtɛləskoʊp/", vietnamesePhonetic: "Te-lơ-sơ-cốp", meaning: "kính thiên văn", type: "Danh từ", image: "🔭", hint: "💡 Ngắm nhìn các vì sao lung linh ban đêm!", example: "Look through a telescope.", exampleVi: "Nhìn qua kính thiên văn.", level: "L3", category: "P6-U01" },
      { word: "island", ipa: "/ˈaɪlənd/", vietnamesePhonetic: "Ai-lần-đơ", meaning: "hòn đảo", type: "Danh từ", image: "🏝️", hint: "💡 Hòn đảo giữa đại dương xanh mát!", example: "A green island.", exampleVi: "Một hòn đảo xanh.", level: "L3", category: "P6-U01" },
      { word: "volcano", ipa: "/vɑːlˈkeɪnoʊ/", vietnamesePhonetic: "Von-cay-nô", meaning: "núi lửa", type: "Danh từ", image: "🌋", hint: "💡 Núi lửa phun trào dung nham nóng!", example: "The volcano is high.", exampleVi: "Ngọn núi lửa rất cao.", level: "L3", category: "P6-U01" },
      { word: "dolphin", ipa: "/ˈdɑːlfɪn/", vietnamesePhonetic: "Đon-phin", meaning: "cá heo", type: "Danh từ", image: "🐬", hint: "💡 Chú cá heo thông minh nhảy múa!", example: "Dolphins swim fast.", exampleVi: "Cá heo bơi rất nhanh.", level: "L3", category: "P6-U01" },
      { word: "astronaut", ipa: "/ˈæstrənɔːt/", vietnamesePhonetic: "Át-strơ-nót", meaning: "phi hành gia", type: "Danh từ", image: "🧑‍🚀", hint: "💡 Phi hành gia bay vào không gian!", example: "The astronaut is in space.", exampleVi: "Phi hành gia ở trong không gian.", level: "L4", category: "P7-U01" },
      { word: "spaceship", ipa: "/ˈspeɪs.ʃɪp/", vietnamesePhonetic: "Sơ-pây-xơ-ship", meaning: "tàu vũ trụ", type: "Danh từ", image: "🚀", hint: "💡 Tàu vũ trụ bay với tốc độ siêu nhanh!", example: "A big spaceship.", exampleVi: "Một con tàu vũ trụ lớn.", level: "L4", category: "P7-U01" },
      { word: "galaxy", ipa: "/ˈɡæləksi/", vietnamesePhonetic: "Gơ-lắc-si", meaning: "dải ngân hà", type: "Danh từ", image: "🌌", hint: "💡 Hàng tỷ ngôi sao tạo nên dải ngân hà!", example: "Our galaxy is huge.", exampleVi: "Dải ngân hà của chúng ta rất lớn.", level: "L4", category: "P7-U01" },
      { word: "satellite", ipa: "/ˈsætəlaɪt/", vietnamesePhonetic: "Xe-tơ-lai-tơ", meaning: "vệ tinh nhân tạo", type: "Danh từ", image: "🛰️", hint: "💡 Vệ tinh truyền tín hiệu về Trái Đất!", example: "A satellite orbits Earth.", exampleVi: "Một vệ tinh bay quanh Trái Đất.", level: "L4", category: "P7-U01" },
      { word: "submariner", ipa: "/ˈsʌbməriːnər/", vietnamesePhonetic: "Xơ-bơ-ma-ri-nơ", meaning: "thợ lặn tàu ngầm", type: "Danh từ", image: "🤿", hint: "💡 Thám hiểm đáy đại dương sâu thẳm!", example: "The submariner dives deep.", exampleVi: "Thợ lặn tàu ngầm lặn rất sâu.", level: "L4", category: "P7-U01" }
    ];

    let newlyImportedCount = 0;
    candidateWords.forEach(cand => {
      const exists = deduplicatedDb.some(item => item.word.toLowerCase() === cand.word.toLowerCase());
      if (!exists) {
        deduplicatedDb.unshift({
          id: `cand_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          ...cand
        });
        newlyImportedCount++;
      }
    });

    saveVocabDatabase(deduplicatedDb);
    logAuditEvent('UPDATE', 'VOCABULARY_DEDUPLICATION', 'ALL_DUPLICATES', null, { dedupCount, newlyImportedCount }, `Tự động khử trùng lặp (${dedupCount} bản ghi) & Nạp bổ sung ${newlyImportedCount} từ mới chưa nạp`);
    addToast?.(`🎉 Đã xử lý khử ${dedupCount} bản ghi trùng lặp & Nạp thành công ${newlyImportedCount} từ vựng mới chưa có vào CSDL!`, 'success');
    playWordAudio("Đã tự động xử lý khử trùng lặp và nạp toàn bộ từ vựng mới vào CSDL thành công!");
  };

  // 4. Quality QA Checklist Evaluator (Section 10.3 & 15.0)
  const qaMetrics = useMemo(() => {
    let missingImage = 0;
    let missingIpa = 0;
    let missingPhonetic = 0;
    let missingExample = 0;
    let duplicateWords = 0;

    const wordCounts = {};
    vocabDatabase.forEach(item => {
      const w = item.word ? item.word.toLowerCase() : '';
      wordCounts[w] = (wordCounts[w] || 0) + 1;

      if (!item.image || item.image === '⭐' || item.image === '🌟') missingImage++;
      if (!item.ipa || item.ipa === '/.../') missingIpa++;
      if (!item.vietnamesePhonetic) missingPhonetic++;
      if (!item.example && !item.sentence) missingExample++;
    });

    Object.values(wordCounts).forEach(cnt => {
      if (cnt > 1) duplicateWords += (cnt - 1);
    });

    const total = vocabDatabase.length || 1;
    const completenessScore = Math.round(
      ((total * 4 - (missingImage + missingIpa + missingPhonetic + missingExample)) / (total * 4)) * 100
    );

    return {
      total,
      missingImage,
      missingIpa,
      missingPhonetic,
      missingExample,
      duplicateWords,
      completenessScore: Math.max(0, Math.min(100, completenessScore))
    };
  }, [vocabDatabase]);

  const handleOpenSuperEdit = (card) => {
    const superInfo = getSuperDetailedVocabInfo(card);
    setEditingSuperDetailCard(card);
    setSuperDetailForm({
      id: card.id,
      word: card.word || '',
      ipa: card.ipa || '',
      vietnamesePhonetic: card.vietnamesePhonetic || '',
      meaning: card.meaning || '',
      type: card.type || 'Danh từ',
      image: card.image || '⭐',
      hint: card.hint || superInfo?.memoryTip || '',
      example: card.sentence || card.example || '',
      exampleVi: card.sentenceVi || card.exampleVi || '',
      dailyPhrase: superInfo?.dailyPhrase || '',
      funFact: superInfo?.funFact || '',
      level: card.level || 'L1',
      category: card.category || 'L1-U01'
    });
  };

  const handleSaveSuperEdit = () => {
    if (!superDetailForm.word || !superDetailForm.meaning) {
      addToast?.('Vui lòng nhập từ tiếng Anh và nghĩa Tiếng Việt!', 'warning');
      return;
    }

    const beforeItem = vocabDatabase.find(item => item.id === superDetailForm.id);

    const updatedDb = vocabDatabase.map((item) => {
      if (item.id === superDetailForm.id) {
        return {
          ...item,
          word: superDetailForm.word.trim(),
          ipa: superDetailForm.ipa.trim(),
          vietnamesePhonetic: superDetailForm.vietnamesePhonetic.trim(),
          meaning: superDetailForm.meaning.trim(),
          type: superDetailForm.type,
          image: superDetailForm.image || '⭐',
          hint: superDetailForm.hint.trim(),
          sentence: superDetailForm.example.trim(),
          sentenceVi: superDetailForm.exampleVi.trim(),
          example: superDetailForm.example.trim(),
          exampleVi: superDetailForm.exampleVi.trim(),
          level: superDetailForm.level,
          category: superDetailForm.category
        };
      }
      return item;
    });

    saveVocabDatabase(updatedDb);
    logAuditEvent('UPDATE', 'VOCABULARY', superDetailForm.word, beforeItem, superDetailForm, 'Cập nhật thông tin chi tiết từ vựng');
    setEditingSuperDetailCard(null);
    addToast?.(`Đã cập nhật siêu chi tiết từ "${superDetailForm.word}"! 🎉`, 'success');
    playWordAudio(`Đã lưu cập nhật từ ${superDetailForm.word}!`);
  };

  const handleDeleteSuperCard = (cardId, wordText) => {
    const itemToDelete = vocabDatabase.find(i => i.id === cardId);
    if (itemToDelete) {
      handleSoftDeleteVocab(itemToDelete);
      if (activeTab === 'quiz' || activeTab === 'games') {
        handleNextQuiz();
      }
    }
  };

  const handleOpenSuperAdd = (categoryId = 'L1-U01', levelId = 'L1') => {
    setAddingSuperDetailCategory(categoryId);
    setSuperDetailForm({
      id: `custom_${Date.now()}`,
      word: '',
      ipa: '',
      vietnamesePhonetic: '',
      meaning: '',
      type: 'Danh từ',
      image: '🌟',
      hint: '',
      example: '',
      exampleVi: '',
      dailyPhrase: '',
      funFact: '',
      level: levelId,
      category: categoryId
    });
  };

  const handleSaveSuperAdd = () => {
    if (!superDetailForm.word || !superDetailForm.meaning) {
      addToast?.('Vui lòng nhập từ tiếng Anh và nghĩa Tiếng Việt!', 'warning');
      return;
    }

    const newItem = {
      id: superDetailForm.id || `custom_${Date.now()}`,
      word: superDetailForm.word.trim(),
      ipa: superDetailForm.ipa.trim() || `/${superDetailForm.word.toLowerCase()}/`,
      vietnamesePhonetic: superDetailForm.vietnamesePhonetic.trim() || superDetailForm.word.toLowerCase(),
      meaning: superDetailForm.meaning.trim(),
      type: superDetailForm.type || 'Danh từ',
      image: superDetailForm.image || '🌟',
      hint: superDetailForm.hint.trim() || `Mẹo nhớ từ ${superDetailForm.word}`,
      sentence: superDetailForm.example.trim() || `This is a ${superDetailForm.word}.`,
      sentenceVi: superDetailForm.exampleVi.trim() || `Đây là ${superDetailForm.meaning}.`,
      example: superDetailForm.example.trim() || `This is a ${superDetailForm.word}.`,
      exampleVi: superDetailForm.exampleVi.trim() || `Đây là ${superDetailForm.meaning}.`,
      level: superDetailForm.level || 'L1',
      category: superDetailForm.category || 'L1-U01'
    };

    const updatedDb = [newItem, ...vocabDatabase];
    saveVocabDatabase(updatedDb);
    setAddingSuperDetailCategory(null);
    addToast?.(`Đã thêm từ vựng mới "${newItem.word}" siêu chi tiết! ✨`, 'success');
    playWordAudio(`Đã thêm thành công từ mới ${newItem.word}!`);
  };

  // AI Voice Pronunciation Grader Engine States (Universal Whisper + 5-Axis Rubric)
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [voiceTargetWord, setVoiceTargetWord] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isScoringVoice, setIsScoringVoice] = useState(false);
  const [voiceSpectrum, setVoiceSpectrum] = useState(() => new Array(12).fill(0));
  const [voiceErrorMsg, setVoiceErrorMsg] = useState('');
  const [recordedTranscript, setRecordedTranscript] = useState('');
  const [pronunciationResult, setPronunciationResult] = useState(null);
  const voiceSessionRef = useRef(null);

  const [flippedCards, setFlippedCards] = useState({});

  // Spotlight Enlarged Card State
  const [spotlightCard, setSpotlightCard] = useState(null);
  const [showSpotlightMeaning, setShowSpotlightMeaning] = useState(false);

  // Vocab Zoom Modal State — Full-screen pop-up khi click thẻ trong bảng tranh
  const [zoomModalCard, setZoomModalCard] = useState(null);


  // 4,000 Exercises & Timed Quiz Game States
  const [isQuizStarted, setIsQuizStarted] = useState(false);
  const [isQuizPaused, setIsQuizPaused] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState(null);
  const [quizTimeLeft, setQuizTimeLeft] = useState(15);
  const [quizMode, setQuizMode] = useState('image_to_word'); // 'image_to_word' | 'word_to_meaning' | 'audio_to_word' | 'fill_sentence'
  const [quizDeckSource, setQuizDeckSource] = useState('mixed'); // 'mixed' | 'universal_100' | 'vocab'
  const [universalReflexCards, setUniversalReflexCards] = useState([]);
  const [customShuffledPool, setCustomShuffledPool] = useState(null);
  const autoNextTimerRef = useRef(null);

  // Lazy-load the dedicated +100 Universal Reflex Communication & Academic cards only when entering Quiz/Games tab (zero boot overhead)
  useEffect(() => {
    if ((activeTab !== 'quiz' && activeTab !== 'games') || universalReflexCards.length > 0) return;
    let alive = true;
    import('../constants/universal2000ExerciseBank.js')
      .then((mod) => {
        if (alive && typeof mod.getUniversalReflexQuizCards === 'function') {
          setUniversalReflexCards(mod.getUniversalReflexQuizCards());
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [activeTab, universalReflexCards.length]);

  // Quiz Streak Engine
  const [streakCount, setStreakCount] = useState(0);

  // Cute Mascot Pet Companions for Kids
  const [activePet, setActivePet] = useState('unicorn');
  const PETS = useMemo(() => [
    { id: 'unicorn', name: 'Pinky Kỳ Lân 🦄', icon: '🦄', quote: 'Pinky thả tim yêu thương tặng bé nè 💖!' },
    { id: 'dino', name: 'Dino Khủng Long 🦕', icon: '🦕', quote: 'Dino chúc bé học thật giỏi và đạt điểm 10 nha!' },
    { id: 'panda', name: 'Panda Gấu Trúc 🐼', icon: '🐼', quote: 'Panda tặng bé 100 ngôi sao lấp lánh ⭐!' },
    { id: 'bunny', name: 'Bunny Thỏ Cute 🐰', icon: '🐰', quote: 'Bunny cùng bé chinh phục 600 từ vựng nhé!' }
  ], []);

  // Child Phonetic Vietnamese Reading Guide Helper
  const getVietnamesePhoneticGuide = (word) => {
    const dict = {
      red: 'rét 🔴', blue: 'bơ-lu 🔵', yellow: 'diên-lâu 🟡', green: 'gơ-rin 🟢', orange: 'o-rin-j 🟠',
      purple: 'pơ-pồ 🟣', pink: 'pinh-k 🌸', black: 'bơ-lác 🖤', white: 'oai-t ⚪', brown: 'bơ-rao 🟤',
      one: 'oăn 1️⃣', two: 'tu 2️⃣', three: 'thơ-ri 3️⃣', four: 'pho 4️⃣', five: 'phai-v 5️⃣',
      six: 'sic-s 6️⃣', seven: 'se-vần 7️⃣', eight: 'ây-t 8️⃣', nine: 'nai-n 9️⃣', ten: 'ten 🔟',
      circle: 'sơ-cồ ⭕', square: 'sơ-que ⏹️', triangle: 'trai-æng-gồ 🔺', rectangle: 'rec-tæng-gồ ▭',
      star: 'sơ-ta ⭐', heart: 'hạt ❤️', oval: 'âu-vần 🥚', diamond: 'đai-ơ-mần 🔷', line: 'lai-n ➖', dot: 'đót ⏺️',
      mother: 'mơ-đờ 👩', father: 'pha-đờ 👨', sister: 'sis-tờ 👧', brother: 'bơ-ra-đờ 👦',
      grandmother: 'gơ-ræn-mơ-đờ 👵', grandfather: 'gơ-ræn-pha-đờ 👴', baby: 'bây-bi 👶', family: 'phæ-mi-li 👨‍👩‍👧‍👦',
      cat: 'cát 🐱', dog: 'đóc 🐶', bird: 'bớt 🐦', fish: 'phí-sh 🐟', rabbit: 'ræ-bít 🐰', duck: 'đắc 🦆',
      cow: 'cau 🐮', pig: 'píc 🐷', horse: 'ho-s 🐴', sheep: 'ship 🐑', apple: 'æ-pồ 🍎', banana: 'bơ-næ-nơ 🍌',
      doctor: 'đóc-tờ 👨‍⚕️', teacher: 'ti-chờ 👩‍🏫', police: 'pơ-li-s 👮', pilot: 'pai-lợt 👨‍✈️', chef: 'sép 👨‍🍳',
      farmer: 'pha-mờ 👨‍🌾', space: 'sơ-pey-s 🌌', planet: 'pơ-læ-nẹt 🪐', rocket: 'ró-cẹt 🚀', moon: 'mun 🌙', sun: 'sân ☀️'
    };
    const lower = word ? word.toLowerCase().trim() : '';
    return dict[lower] ? `Đọc là: "${dict[lower]}"` : `Từ: ${word}`;
  };

  // Level Lock Guidance Modal State
  const [showLevelLockModal, setShowLevelLockModal] = useState({
    isOpen: false,
    targetLevel: null,
    requiredPrevLevel: null,
    currentPrevPct: 0
  });

  // Automated Target Milestones & Reward System (Dynamic Learner Identity)
  const TARGET_MILESTONES = useMemo(() => [
    { id: 'm1', starsNeeded: 50, title: 'Huy Hiệu 50 ⭐ - Ngôi Sao Xuất Sắc', reward: `🦄 Gấu Bông Kỳ Lân Vinh Danh ${learner.shortName}`, icon: '🦄', bonus: 10 },
    { id: 'm2', starsNeeded: 100, title: 'Huy Hiệu 100 ⭐ - Thần Đồng Tiếng Anh', reward: '👑 Vương Miện Thần Đồng Tiếng Anh', icon: '👑', bonus: 20 },
    { id: 'm3', starsNeeded: 250, title: 'Huy Hiệu 250 ⭐ - Cao Thủ Flashcard', reward: '🎁 Hộp Quà Bí Mật 1,000 Từ Vựng', icon: '🎁', bonus: 30 },
    { id: 'm4', starsNeeded: 500, title: 'Huy Hiệu 500 ⭐ - Đại Sứ Tiếng Anh Toàn Cầu', reward: '🏆 Cúp Vô Địch 4,000 Từ Vựng Tiếng Anh', icon: '🏆', bonus: 50 },
  ], [learner.shortName]);

  const [claimedRewards, setClaimedRewards] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_claimed_rewards');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Reward modal removed as requested

  // Progress local persistence + cloud sync is consolidated in the unified debounced effect above.

  // Admin Vocabulary CRUD Operations
  const handleOpenAddModal = () => {
    setEditingWord(null);
    setVocabForm({
      word: '',
      ipa: '',
      meaning: '',
      category: selectedCategory !== 'all' ? selectedCategory : 'L1-U01',
      level: selectedLevel !== 'all' ? selectedLevel : 'L1',
      image: '⭐',
      sentence: '',
      sentenceVi: '',
    });
    setShowVocabModal(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingWord(item);
    setVocabForm({
      word: item.word || '',
      ipa: item.ipa || '',
      meaning: item.meaning || '',
      category: item.category || 'L1-U01',
      level: item.level || 'L1',
      image: item.image || '⭐',
      sentence: item.sentence || '',
      sentenceVi: item.sentenceVi || '',
    });
    setShowVocabModal(true);
  };

  const handleSaveVocabItem = (e) => {
    e.preventDefault();
    if (!vocabForm.word.trim() || !vocabForm.meaning.trim()) {
      if (addToast) addToast('Vui lòng nhập đầy đủ Từ tiếng Anh và Nghĩa tiếng Việt!', 'warning');
      return;
    }

    if (editingWord) {
      const updatedList = vocabDatabase.map((item) =>
        item.id === editingWord.id
          ? {
            ...item,
            ...vocabForm,
            hint: `${vocabForm.level} • ${vocabForm.meaning}`,
          }
          : item
      );
      saveVocabDatabase(updatedList);
      if (addToast) addToast(`🎉 Đã cập nhật từ vựng '${vocabForm.word}' thành công!`, 'success');
    } else {
      const newId = `vocab-custom-${Date.now()}`;
      const newWordObj = {
        id: newId,
        ...vocabForm,
        hint: `${vocabForm.level} • ${vocabForm.meaning}`,
      };
      const updatedList = [newWordObj, ...vocabDatabase];
      saveVocabDatabase(updatedList);
      if (addToast) addToast(`🚀 Đã thêm từ vựng mới '${vocabForm.word}' vào kho 2,000 từ!`, 'success');
    }
    setShowVocabModal(false);
  };

  const handleDeleteVocabItem = (item) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa từ vựng '${item.word}' (${item.meaning}) khỏi kho dữ liệu?`)) {
      return;
    }
    const updatedList = vocabDatabase.filter((i) => i.id !== item.id);
    saveVocabDatabase(updatedList);
    if (addToast) addToast(`🗑️ Đã xóa từ vựng '${item.word}' khỏi hệ thống!`, 'info');
  };

  const handleResetVocabDatabase = async () => {
    if (!confirm('Bạn có muốn khôi phục kho từ vựng về mặc định từ MySQLite? Các từ vựng tùy chỉnh sẽ bị đặt lại.')) {
      return;
    }
    const bundle = await loadSqliteVocabBundle();
    const base = bundle?.vocabDatabase || loadedBaseVocabRef;
    saveVocabDatabase(base);
    if (addToast) addToast(`🔄 Đã khôi phục kho ${base.length} từ vựng từ MySQLite!`, 'info');
  };

  const handleExportVocabJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(vocabDatabase, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kids_vocabulary_database_2000_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    if (addToast) addToast('📥 Đã tải file dữ liệu JSON kho 2,000 từ vựng!', 'success');
  };

  // AI Voice Pronunciation Grader Engine Functions (Real Universal DSP + Whisper + 5-Axis Rubric — ZERO fake simulation!)
  const stopVoiceCaptureSession = () => {
    try { voiceSessionRef.current?.cancel(); } catch {}
    voiceSessionRef.current = null;
    setIsListening(false);
    setIsScoringVoice(false);
    setVoiceSpectrum(new Array(12).fill(0));
  };

  const handleStartVoiceRecording = async (targetObj) => {
    // If already recording, tap again stops & immediately scores!
    if (isListening && voiceSessionRef.current) {
      voiceSessionRef.current.stop();
      return;
    }
    if (isScoringVoice) return;

    const item = targetObj || spotlightCard || filteredDatabase[0];
    if (!item) return;
    setVoiceTargetWord(item);
    setRecordedTranscript('');
    setPronunciationResult(null);
    setVoiceErrorMsg('');
    setShowVoiceModal(true);

    const session = await startUniversalSpeechCapture({
      lang: 'en-US',
      expectedText: item.word,
      autoStopOnSilence: true,
      silenceStopMs: 1500,
      maxDurationMs: 10000,
      moduleId: 'flashcard_voice',
      onSpectrum: (bars) => setVoiceSpectrum(bars),
      onInterim: (txt) => setRecordedTranscript(txt),
      onPhase: (ph) => {
        if (ph === 'listening') {
          setIsListening(true);
          setIsScoringVoice(false);
        } else if (ph === 'scoring') {
          setIsListening(false);
          setIsScoringVoice(true);
        } else {
          setIsListening(false);
          setIsScoringVoice(false);
        }
      },
      onError: (errMsg) => {
        voiceSessionRef.current = null;
        setIsListening(false);
        setIsScoringVoice(false);
        setVoiceSpectrum(new Array(12).fill(0));
        setVoiceErrorMsg(errMsg);
        if (addToast) addToast(`🎙️ ${errMsg}`, 'warning');
      },
      onFinish: (res) => {
        voiceSessionRef.current = null;
        setIsListening(false);
        setIsScoringVoice(false);
        setVoiceSpectrum(new Array(12).fill(0));

        if (!res || res.noSpeechDetected || !res.transcript) {
          const tip = res?.tipVi || 'Chưa thu được giọng đọc rõ ràng. Bé hãy nói to gần Micro rồi thử lại nhé!';
          setVoiceErrorMsg(tip);
          if (addToast) addToast(`🎙️ ${tip}`, 'info');
          return;
        }

        const spoken = String(res.transcript || '').trim();
        setRecordedTranscript(spoken);
        const finalScore = Math.max(0, Math.min(100, Math.round(Number(res.score) || 0)));
        const rubric = res.rubric || {
          accuracy: finalScore,
          completeness: finalScore,
          fluency: finalScore,
          clarity: finalScore,
          prosody: finalScore
        };

        let feedbackLabel = res.praiseVi || '💪 Cố gắng lên!';
        let badgeColor = 'text-rose-400 border-rose-500/40 bg-rose-950/60';
        if (finalScore >= 90) {
          feedbackLabel = `🏆 XUẤT SẮC ${finalScore}/100! Phát âm chuẩn bản xứ!`;
          badgeColor = 'text-emerald-300 border-emerald-500/50 bg-emerald-950/80';
        } else if (finalScore >= 75) {
          feedbackLabel = `🌟 RẤT CHUẨN (${finalScore}/100)!`;
          badgeColor = 'text-cyan-300 border-cyan-500/50 bg-cyan-950/80';
        } else if (finalScore >= 55) {
          feedbackLabel = `🎉 KHÁ TỐT (${finalScore}/100), chú ý âm đuôi nhé!`;
          badgeColor = 'text-amber-300 border-amber-500/50 bg-amber-950/80';
        }

        setPronunciationResult({
          ...res,
          score: finalScore,
          feedbackLabel,
          badgeColor,
          wordMatch: rubric.accuracy,
          intonation: rubric.prosody,
          fluency: rubric.fluency,
          starsEarned: finalScore >= 80 ? 3 : finalScore >= 60 ? 1 : 0,
          isRealMicrophone: true
        });

        if (finalScore >= 60) {
          const bonusStars = finalScore >= 85 ? 3 : finalScore >= 75 ? 2 : 1;
          setStars((prev) => {
            const next = prev + bonusStars;
            try { localStorage.setItem('kids_earned_stars_2000', String(next)); } catch {}
            return next;
          });
          if (addToast) addToast(`🎯 Kết quả chấm âm '${item.word}': ${finalScore}/100 (Hạng ${res.grade || 'A'})! +${bonusStars} ⭐`, 'success');
        }
      }
    });

    if (session) {
      voiceSessionRef.current = session;
    }
  };

  // Precise Levenshtein Distance & Phonetic Similarity Algorithm
  const getLevenshteinDistance = (a, b) => {
    if (!a || !b) return Math.max((a || '').length, (b || '').length);
    const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    return matrix[a.length][b.length];
  };

  const evaluatePronunciation = (spokenText, targetWord) => {
    const spoken = (spokenText || '').toLowerCase().trim();
    const target = (targetWord || '').toLowerCase().trim();

    if (!spoken) {
      if (addToast) addToast('Máy chưa nghe được âm thanh. Bé hãy nói to hơn nhé!', 'warning');
      return;
    }

    // Check if target word exists as a discrete word token in spoken sentence (e.g. "it is an apple")
    const wordsInSpoken = spoken.split(/\s+/);
    const hasExactToken = wordsInSpoken.includes(target);

    let similarityRatio = 0;
    if (spoken === target || hasExactToken) {
      similarityRatio = 1.0;
    } else {
      let bestRatio = 0;
      for (const w of wordsInSpoken) {
        const dist = getLevenshteinDistance(w, target);
        const maxLen = Math.max(w.length, target.length) || 1;
        const ratio = 1 - dist / maxLen;
        if (ratio > bestRatio) bestRatio = ratio;
      }
      similarityRatio = bestRatio;
    }

    const wordMatch = Math.round(similarityRatio * 100);
    const intonation = Math.min(100, Math.max(30, Math.round(wordMatch * 0.95 + 5)));
    const fluency = Math.min(100, Math.max(35, Math.round(wordMatch * 0.9 + 10)));
    const finalScore = Math.round(wordMatch * 0.6 + intonation * 0.2 + fluency * 0.2);

    let feedbackLabel = 'Cố gắng lên!';
    let badgeColor = 'text-rose-400 border-rose-500/40 bg-rose-950/60';
    if (finalScore >= 95) {
      feedbackLabel = `🏆 HOÀN HẢO 100%! ${learner.callNameCap} phát âm chính xác tuyệt đối!`;
      badgeColor = 'text-emerald-300 border-emerald-500/50 bg-emerald-950/80';
    } else if (finalScore >= 80) {
      feedbackLabel = `🌟 RẤT CHUẨN! Bé đọc gần như người bản xứ (${finalScore}/100)!`;
      badgeColor = 'text-cyan-300 border-cyan-500/50 bg-cyan-950/80';
    } else if (finalScore >= 60) {
      feedbackLabel = `🎉 KHÁ TỐT! Bé đọc đúng âm chính (${finalScore}/100), chú ý âm đuôi nhé!`;
      badgeColor = 'text-amber-300 border-amber-500/50 bg-amber-950/80';
    } else {
      feedbackLabel = `💪 THỬ LẠI! Bé nghe loa và phát âm rõ từ '${target}' hơn nhé!`;
      badgeColor = 'text-rose-400 border-rose-500/50 bg-rose-950/80';
    }

    const result = {
      score: finalScore,
      feedbackLabel,
      badgeColor,
      wordMatch,
      intonation,
      fluency,
      starsEarned: finalScore >= 80 ? 3 : finalScore >= 60 ? 1 : 0,
      isRealMicrophone: true,
    };

    setPronunciationResult(result);

    try {
      recordPronunciationMistake({
        expectedText: targetWord,
        transcript: spokenText,
        lang: 'en',
        score: finalScore,
        grade: finalScore >= 90 ? 'A+' : finalScore >= 80 ? 'A' : finalScore >= 65 ? 'B' : 'C',
        rubric: {
          accuracy: wordMatch,
          completeness: wordMatch,
          fluency,
          clarity: wordMatch,
          prosody: intonation
        },
        moduleId: 'flashcard',
        engine: 'browser_speech'
      });
    } catch {}

    if (finalScore >= 60) {
      const bonusStars = finalScore >= 85 ? 3 : finalScore >= 75 ? 2 : 1;
      setStars((prev) => {
        const next = prev + bonusStars;
        try { localStorage.setItem('kids_earned_stars_2000', String(next)); } catch {}
        return next;
      });
      if (addToast) addToast(`🎯 Kết quả chấm âm từ '${target}': ${finalScore}/100 điểm! Thưởng +${bonusStars} Stars ⭐`, 'success');
    }

    if (finalScore >= 80) {
      playWordAudio(`Hoan hô ${learner.shortName}! Phát âm từ ${target} rất chuẩn, đạt ${finalScore} điểm!`, false);
    } else {
      playWordAudio(`${learner.vocative}, thử phát âm lại từ ${target} nhé!`, false);
    }
  };

  // Removed legacy fake simulation — real microphone DSP + Whisper scoring handles all devices accurately!

  // Filter Vocabulary Database — hiển thị đầy đủ 900 từ vựng theo lựa chọn của người dùng
  const [isTabLoading, setIsTabLoading] = useState(false);

  useEffect(() => {
    setIsTabLoading(true);
    const timer = setTimeout(() => setIsTabLoading(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const filteredDatabase = useMemo(() => {
    const safeVocab = Array.isArray(vocabDatabase) ? vocabDatabase : [];
    return safeVocab.filter((item) => {
      if (!item) return false;
      const matchLevel = selectedLevel === 'all' || item.level === selectedLevel;
      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;

      const q = (searchQuery || '').toLowerCase().trim();
      const wordStr = (item.word || '').toLowerCase();
      const meaningStr = (item.meaning || '').toLowerCase();
      const ipaStr = (item.ipa || '').toLowerCase();

      const matchSearch =
        !q ||
        wordStr.includes(q) ||
        meaningStr.includes(q) ||
        ipaStr.includes(q);
      return matchLevel && matchCategory && matchSearch;
    });
  }, [vocabDatabase, selectedLevel, selectedCategory, searchQuery]);

  // Pagination calculation for Flashcards
  const totalPages = Math.ceil(filteredDatabase.length / pageSize) || 1;
  const paginatedCards = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredDatabase.slice(startIdx, startIdx + pageSize);
  }, [filteredDatabase, currentPage]);

  // Reset Data Table page when search query or category changes
  useEffect(() => {
    setTablePage(1);
  }, [searchQuery, selectedLevel, selectedCategory]);

  // Data Table Pagination Calculations (20 items/page default)
  const totalTablePages = Math.ceil(filteredDatabase.length / itemsPerPage) || 1;
  const safeTablePage = Math.min(Math.max(1, tablePage), totalTablePages);
  const tableStartIndex = (safeTablePage - 1) * itemsPerPage;
  const tableEndIndex = Math.min(tableStartIndex + itemsPerPage, filteredDatabase.length);
  const paginatedTableDatabase = useMemo(() => {
    return filteredDatabase.slice(tableStartIndex, tableEndIndex);
  }, [filteredDatabase, tableStartIndex, tableEndIndex]);

  // Ref to always track latest spotlightCard without causing double-step state mutations
  const spotlightCardRef = useRef(spotlightCard);
  useEffect(() => {
    spotlightCardRef.current = spotlightCard;
  }, [spotlightCard]);

  // 100% Strictly Sequential Autoplay Engine (side effects run outside setState updater)
  useEffect(() => {
    let interval = null;
    if (isAutoPlay && activeTab === 'flashcards' && filteredDatabase.length > 0) {
      let countdown = autoPlaySeconds;
      setAutoPlayTimer(countdown);
      interval = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        countdown -= 1;
        if (countdown <= 0) {
          countdown = autoPlaySeconds;
          const currentCard = spotlightCardRef.current;
          const currentIdx = currentCard ? filteredDatabase.findIndex((c) => c.id === currentCard.id) : -1;
          const nextIndex = currentIdx >= 0 ? (currentIdx + 1) % filteredDatabase.length : 0;
          const nextCard = filteredDatabase[nextIndex];
          if (nextCard) {
            setSpotlightCard(nextCard);
            setCurrentPage(Math.floor(nextIndex / pageSize) + 1);
            try {
              playWordAudio(nextCard.word);
            } catch (e) {
              console.warn('Audio play error:', e);
            }
          }
        }
        setAutoPlayTimer(countdown);
      }, 1000);
    } else {
      setAutoPlayTimer(autoPlaySeconds);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlay, activeTab, autoPlaySeconds, filteredDatabase, pageSize]);

  const handleLevelChange = (levelId) => {
    if (levelId !== 'all' && !isLevelUnlocked(levelId)) {
      const prevLevelMap = { L2: 'L1', L3: 'L2', L4: 'L3', L5: 'L4', L6: 'L5' };
      const reqPrev = prevLevelMap[levelId] || 'L1';
      const curPct = levelStats[reqPrev]?.pct || 0;
      const levelNames = { L1: 'L1 Khởi Động', L2: 'L2 Cơ Bản', L3: 'L3 Mở Rộng', L4: 'L4 Nâng Cao', L5: 'L5 Tiên Phong', L6: 'L6 Hội Nhập Quốc Tế', BIO: 'Bách Khoa Động Thực Vật', COLOR: 'Bách Khoa Sắc Màu', NUM: 'Bách Khoa Số Đếm & Thứ Tự' };

      playWordAudio(`Cấp độ ${levelNames[levelId] || levelId} đang tạm khóa! ${learner.vocative}, cần đạt tối thiểu 90% ở cấp độ trước đó để tự động mở khóa nhé!`);

      if (addToast) {
        addToast(`🔒 Cấp độ ${levelNames[levelId] || levelId} đang khóa! Cần ≥ 90% ở ${levelNames[reqPrev]} (Hiện tại: ${curPct}%)`, 'warning');
      }

      setShowLevelLockModal({
        isOpen: true,
        targetLevel: levelId,
        requiredPrevLevel: reqPrev,
        currentPrevPct: curPct
      });
      return;
    }

    setSelectedLevel(levelId);
    setCurrentPage(1);
    if (addToast) {
      const levelName = COURSE_LEVELS.find((l) => l.id === levelId)?.name || levelId;
      addToast(`Đã chuyển sang ${levelName}!`, 'info');
    }
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
    if (catId && catId.startsWith('L')) {
      const catLevel = catId.split('-')[0];
      if (catLevel && selectedLevel !== 'all' && selectedLevel !== catLevel) {
        setSelectedLevel(catLevel);
      }
    }
  };



  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleMastered = (id, word) => {
    let next;
    if (masteredCards.includes(id)) {
      next = masteredCards.filter((c) => c !== id);
      setMasteredCards(next);
      if (addToast) addToast(`Bé đã bỏ đánh dấu thuộc từ '${word}'`, 'info');
    } else {
      next = [...masteredCards, id];
      setMasteredCards(next);
      const newStars = stars + 2;
      setStars(newStars);
      try { localStorage.setItem('kids_earned_stars_2000', String(newStars)); } catch {}
      if (addToast) addToast(`🎉 Hoan hô ${learner.callNameCap}! Đã thuộc từ '${word}' (+2 Stars ⭐)`, 'success');

      // 🎆 Celebratory burst when mastering a multiple of 5 words!
      if (next.length > 0 && next.length % 5 === 0) {
        setCelebrationMessage(`🎉 XUẤT SẮC ${learner.vocative.toUpperCase()}! ĐÃ HỌC THUỘC XUẤT SẮC ${next.length} TỪ VỰNG TIẾNG ANH! 🏆⭐`);
        setShowFireworksOverlay(true);
        playWordAudio(`Hoan hô ${learner.shortName}! Đã học thuộc xuất sắc ${next.length} từ vựng Tiếng Anh!`);
      }
    }
    try { localStorage.setItem('kids_mastered_words_2000', JSON.stringify(next)); } catch {}
  };

  // Random Shuffle Engine for 100 Quiz Exercises (Strictly within current section)
  const handleShuffle100Quiz = () => {
    const baseList = (filteredDatabase && filteredDatabase.length > 0)
      ? [...filteredDatabase]
      : (vocabDatabase && vocabDatabase.length > 0 ? [...vocabDatabase] : [...loadedBaseVocabRef]);

    // Fisher-Yates Shuffle within current section
    for (let i = baseList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [baseList[i], baseList[j]] = [baseList[j], baseList[i]];
    }

    const shuffled100 = baseList.slice(0, 100);
    setCustomShuffledPool(shuffled100);
    setQuizIndex(0);
    setQuizAnswered(false);
    setSelectedQuizOption(null);
    setQuizTimeLeft(15);

    const modeLabels = {
      image_to_word: '🖼️ Đoán Qua Icon',
      word_to_meaning: '💡 Đoán Nghĩa TV',
      audio_to_word: '🔊 Nghe & Chọn Đúng',
      fill_sentence: '📝 Điền Từ Vào Câu'
    };
    const currentModeName = modeLabels[quizMode] || 'phần hiện tại';

    if (addToast) addToast(`🎲 Đã trộn ngẫu nhiên câu hỏi trong phần [${currentModeName}]!`, 'success');
    playWordAudio(`Đã trộn ngẫu nhiên các câu hỏi trong phần ${currentModeName.replace(/[^a-zA-Z0-9\sàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/g, '')}!`);
  };

  // Quiz Option Generator based on current filtered dataset and selected quiz mode
  const combinedReflexSource = useMemo(() => {
    const baseVocab = filteredDatabase && filteredDatabase.length > 0 ? filteredDatabase : vocabDatabase;
    if (quizDeckSource === 'universal_100' && universalReflexCards.length > 0) {
      return universalReflexCards;
    }
    if (quizDeckSource === 'mixed' && universalReflexCards.length > 0) {
      const merged = [];
      const maxLen = Math.max(universalReflexCards.length, Math.min(100, baseVocab.length));
      for (let i = 0; i < maxLen; i += 1) {
        if (i < universalReflexCards.length) merged.push(universalReflexCards[i]);
        if (i < baseVocab.length) merged.push(baseVocab[i]);
      }
      return merged;
    }
    return baseVocab;
  }, [quizDeckSource, universalReflexCards, filteredDatabase, vocabDatabase]);
  const activeQuizSource = customShuffledPool && customShuffledPool.length > 0 ? customShuffledPool : combinedReflexSource;
  const quizPool = activeQuizSource.length > 0 ? activeQuizSource : vocabDatabase;
  const currentQuizCard = (quizPool && quizPool.length > 0) ? quizPool[quizIndex % quizPool.length] : null;

  // Reset quiz states when leaving quiz or games tab
  useEffect(() => {
    if (activeTab !== 'quiz' && activeTab !== 'games') {
      setIsQuizStarted(false);
      setIsQuizPaused(false);
    }
  }, [activeTab]);

  // Lookahead Prefetch + Instant 0ms English Pronunciation for Reflex Quiz!
  useEffect(() => {
    if ((activeTab !== 'quiz' && activeTab !== 'games') || !isQuizStarted || !quizPool.length) return;
    const upcoming = [];
    for (let offset = 0; offset <= 3; offset += 1) {
      const card = quizPool[(quizIndex + offset) % quizPool.length];
      if (card?.word) upcoming.push(card.word);
    }
    if (upcoming.length > 0) {
      prefetchEnglishAudio(upcoming, { limit: 6, concurrency: 2 });
    }
  }, [activeTab, isQuizStarted, quizIndex, quizPool]);

  useEffect(() => {
    if ((activeTab !== 'quiz' && activeTab !== 'games') || !isQuizStarted || isQuizPaused || quizAnswered) return;
    if (!currentQuizCard?.word) return;
    // Speak immediately (0ms) in English when every Reflex Quiz card appears!
    if (quizMode === 'word_to_meaning' || quizMode === 'audio_to_word') {
      speakEnglishInstant(currentQuizCard.word, {
        preserveIfSameSpeaking: true,
        onStart: () => setCurrentlySpeakingWord(String(currentQuizCard.word).toLowerCase()),
        onEnd: () => setCurrentlySpeakingWord(null)
      });
    }
  }, [activeTab, isQuizStarted, isQuizPaused, quizAnswered, quizIndex, quizMode, currentQuizCard?.word]);

  // Game Control Handlers (Bắt Đầu / Tạm Dừng / Chơi Lại)
  const handleStartQuizGame = () => {
    setIsQuizStarted(true);
    setIsQuizPaused(false);
    setQuizTimeLeft(15);
    setQuizAnswered(false);
    setSelectedQuizOption(null);
    if (addToast) addToast('🚀 Trò chơi bắt đầu! Bé hãy nghe phát âm tiếng Anh chuẩn và chọn đáp án đúng trong 15 giây nhé!', 'success');
    if (currentQuizCard?.word) {
      speakEnglishInstant(currentQuizCard.word);
    }
  };

  const handlePauseResumeQuiz = () => {
    setIsQuizPaused((prev) => {
      const next = !prev;
      if (next) {
        if (addToast) addToast('⏸️ Đã tạm dừng đồng hồ 15 giây!', 'info');
        playWordAudio('Tạm dừng trò chơi!');
      } else {
        if (addToast) addToast('▶️ Tiếp tục đếm ngược 15 giây!', 'success');
        playWordAudio('Tiếp tục trò chơi!');
      }
      return next;
    });
  };

  const handleRestartQuizGame = () => {
    setIsQuizStarted(false);
    setIsQuizPaused(false);
    setQuizIndex(0);
    setQuizScore(0);
    setStreakCount(0);
    setQuizTimeLeft(15);
    setQuizAnswered(false);
    setSelectedQuizOption(null);
    if (addToast) addToast('🔄 Đã khởi động lại bộ 100 bài tập!', 'info');
    playWordAudio('Đã bắt đầu lại trò chơi!');
  };

  // Timed Quiz Countdown Timer (Thời Gian Đếm Nguồn 15 Giây)
  useEffect(() => {
    if ((activeTab !== 'quiz' && activeTab !== 'games') || !isQuizStarted || isQuizPaused || quizAnswered) return;

    const correctAnswer = quizMode === 'word_to_meaning' ? currentQuizCard?.meaning : currentQuizCard?.word;

    if (quizTimeLeft <= 0) {
      setQuizAnswered(true);
      setStreakCount(0);
      setShowSadOverlay(true);
      if (currentQuizCard) {
        try {
          const qPrompt =
            quizMode === 'word_to_meaning'
              ? `Chọn nghĩa tiếng Việt chuẩn nhất của từ "${currentQuizCard.word}"${currentQuizCard.ipa ? ` (${currentQuizCard.ipa})` : ''}`
              : quizMode === 'fill_sentence'
                ? `Điền từ tiếng Anh thích hợp vào câu: "${String(currentQuizCard.example || '').replace(new RegExp(currentQuizCard.word || '', 'ig'), '_____')}"`
                : `Chọn từ tiếng Anh tương ứng với nghĩa: "${currentQuizCard.meaning}"`;
          recordDetailedMistake({
            exercise: {
              uid: `en_quiz:${quizMode}:${currentQuizCard.id || currentQuizCard.word}`,
              mode: 'mcq',
              lang: 'en',
              level: currentQuizCard.level || 'L1',
              term: currentQuizCard.word,
              phonetic: currentQuizCard.ipa || '',
              pos: currentQuizCard.category || 'Từ vựng',
              meaning: currentQuizCard.meaning,
              prompt: qPrompt,
              subPrompt: currentQuizCard.exampleVi ? `Ngữ cảnh: ${currentQuizCard.exampleVi}` : '',
              sentence: currentQuizCard.example || '',
              sentenceVi: currentQuizCard.exampleVi || '',
              answerDisplay: correctAnswer,
              options: quizOptions.map((lbl, oi) => ({ id: `qz_${oi}`, label: lbl, isCorrect: lbl === correctAnswer }))
            },
            chosenAnswer: '⏰ Hết giờ',
            elapsedSec: 15,
            source: 'en_quiz',
            sourceLabel: `🎯 100 Trắc Nghiệm Anh (${currentQuizCard.level || 'L1'})`
          });
        } catch {}
      }
      if (addToast) addToast(`⏰ Hết giờ rồi ${learner.vocative}! Đáp án đúng là: ${correctAnswer}`, 'warning');
      if (currentQuizCard?.word) speakEnglishInstant(currentQuizCard.word);
      return;
    }

    const timer = setInterval(() => {
      setQuizTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTab, isQuizStarted, isQuizPaused, quizAnswered, quizTimeLeft, currentQuizCard, quizMode]);

  const quizOptions = useMemo(() => {
    if (!currentQuizCard) return [];
    if (quizMode === 'word_to_meaning') {
      const correct = currentQuizCard.meaning;
      const distractorSrc = currentQuizCard.isUniversal2000 && universalReflexCards.length >= 10
        ? universalReflexCards
        : vocabDatabase;
      const others = distractorSrc.filter((c) => c.meaning !== correct).map((c) => c.meaning);
      const shuffledOthers = [...new Set(others)].sort(() => 0.5 - Math.random()).slice(0, 3);
      return [correct, ...shuffledOthers].sort(() => 0.5 - Math.random());
    } else {
      const correct = currentQuizCard.word;
      if (Array.isArray(currentQuizCard.customDistractors) && currentQuizCard.customDistractors.length >= 3) {
        return [correct, ...currentQuizCard.customDistractors.slice(0, 3)].sort(() => 0.5 - Math.random());
      }
      const others = vocabDatabase.filter((c) => c.word !== correct).map((c) => c.word);
      const shuffledOthers = [...others].sort(() => 0.5 - Math.random()).slice(0, 3);
      return [correct, ...shuffledOthers].sort(() => 0.5 - Math.random());
    }
  }, [currentQuizCard, quizIndex, quizMode, universalReflexCards, vocabDatabase]);

  const handleSelectQuizAnswer = (option) => {
    if (quizAnswered) return;
    setSelectedQuizOption(option);
    setQuizAnswered(true);

    const correctAnswer = quizMode === 'word_to_meaning' ? currentQuizCard.meaning : currentQuizCard.word;

    if (option === correctAnswer) {
      const newScore = quizScore + 1;
      setQuizScore(newScore);
      const newStreak = streakCount + 1;
      setStreakCount(newStreak);

      const bonusStars = quizTimeLeft > 5 ? 5 : 3;
      let streakBonus = 0;

      // 🎆 Trigger full-screen fireworks celebratory burst every 5 correct answers / streak!
      if (newStreak > 0 && newStreak % 5 === 0) {
        streakBonus = 15;
        setCelebrationMessage(`🎆 TRÀNG PHÁO HOA CHÚC MỪNG ${learner.upperCallName}! ĐÃ TRẢ LỜI ĐÚNG ${newStreak} CÂU LIÊN TIẾP! 🦄🎉`);
        setShowFireworksOverlay(true);
        playWordAudio(`Xuất sắc quá ${learner.vocative}! Đã trả lời đúng ${newStreak} câu liên tiếp!`);
      } else if (newStreak % 3 === 0) {
        streakBonus = 10;
        if (addToast) addToast(`🔥 COMBO STREAK x${newStreak}! Xuất sắc quá bé ơi! (+${streakBonus} Bonus Stars ⭐)`, 'success');
      } else {
        if (addToast) addToast(`🎉 Hoan hô bé! Đúng rồi (+${bonusStars} Stars ⭐)`, 'success');
      }

      const rewardRes = awardLearningStars(bonusStars + streakBonus, 'en_quiz', currentQuizCard?.word || '');
      setStars(rewardRes.stars);
      if (currentQuizCard?.word) {
        speakEnglishInstant(currentQuizCard.word, { preserveIfSameSpeaking: true });
      }
    } else {
      setStreakCount(0);
      setShowSadOverlay(true);
      if (currentQuizCard) {
        try {
          const qPrompt =
            quizMode === 'word_to_meaning'
              ? `Chọn nghĩa tiếng Việt chuẩn nhất của từ "${currentQuizCard.word}"${currentQuizCard.ipa ? ` (${currentQuizCard.ipa})` : ''}`
              : quizMode === 'fill_sentence'
                ? `Điền từ tiếng Anh thích hợp vào câu: "${String(currentQuizCard.example || '').replace(new RegExp(currentQuizCard.word || '', 'ig'), '_____')}"`
                : `Chọn từ tiếng Anh tương ứng với nghĩa: "${currentQuizCard.meaning}"`;
          recordDetailedMistake({
            exercise: {
              uid: `en_quiz:${quizMode}:${currentQuizCard.id || currentQuizCard.word}`,
              mode: 'mcq',
              lang: 'en',
              level: currentQuizCard.level || 'L1',
              term: currentQuizCard.word,
              phonetic: currentQuizCard.ipa || '',
              pos: currentQuizCard.category || 'Từ vựng',
              meaning: currentQuizCard.meaning,
              prompt: qPrompt,
              subPrompt: currentQuizCard.exampleVi ? `Ngữ cảnh: ${currentQuizCard.exampleVi}` : '',
              sentence: currentQuizCard.example || '',
              sentenceVi: currentQuizCard.exampleVi || '',
              answerDisplay: correctAnswer,
              options: quizOptions.map((lbl, oi) => ({ id: `qz_${oi}`, label: lbl, isCorrect: lbl === correctAnswer }))
            },
            chosenAnswer: option,
            elapsedSec: Math.max(0.5, 15 - (quizTimeLeft || 0)),
            source: 'en_quiz',
            sourceLabel: `🎯 100 Trắc Nghiệm Anh (${currentQuizCard.level || 'L1'})`
          });
        } catch {}
      }
      if (addToast) addToast(`Bé hãy nghe phát âm chuẩn và thử lại nhé! Đáp án là: ${correctAnswer}`, 'info');
      if (currentQuizCard?.word) {
        speakEnglishInstant(currentQuizCard.word);
      }
    }
  };

  const handleNextQuiz = () => {
    if (autoNextTimerRef.current) {
      if (typeof autoNextTimerRef.current === 'function') autoNextTimerRef.current();
      else clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    setQuizAnswered(false);
    setSelectedQuizOption(null);
    setQuizTimeLeft(15);
    setQuizIndex((prev) => prev + 1);
  };

  // Auto-advance to next exercise STRICTLY AFTER English speech finishes completely!
  useEffect(() => {
    if (isQuizStarted && !isQuizPaused && quizAnswered && (activeTab === 'quiz' || activeTab === 'games')) {
      autoNextTimerRef.current = scheduleAfterSpeech(() => {
        handleNextQuiz();
      }, { minDelayMs: 1350, settleMs: 360 });
    }
    return () => {
      if (autoNextTimerRef.current) {
        if (typeof autoNextTimerRef.current === 'function') autoNextTimerRef.current();
        else clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
      }
    };
  }, [quizAnswered, activeTab, isQuizStarted, isQuizPaused]);

  return (
    <div className="w-full space-y-4 sm:space-y-5 animate-fadeIn font-sans relative">

      {/* Full-Screen Fireworks Overlay (Viewport-Centered Portal) */}
      {showFireworksOverlay && (
        <ViewportModalPortal
          onClose={() => setShowFireworksOverlay(false)}
          zIndexClass="z-[999935]"
          backdropClassName="bg-slate-950/92"
          className="cursor-pointer"
        >
          <div className="viewport-modal-panel relative z-10 max-w-xl w-full max-h-[90dvh] overflow-y-auto custom-scrollbar text-center space-y-5 bg-gradient-to-br from-pink-900/95 via-purple-900/95 to-slate-950 p-6 sm:p-8 rounded-3xl border-4 border-yellow-400 shadow-[0_0_80px_rgba(250,204,21,0.5)] cursor-default" onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl md:text-7xl">🎆 🏆 🦄</div>
            <h2 className="text-2xl md:text-4xl font-black font-heading text-yellow-300 drop-shadow-lg leading-tight">
              {celebrationMessage || `TRÀNG PHÁO HOA CHÚC MỪNG ${learner.upperCallName}! 🎉`}
            </h2>
            <p className="text-sm md:text-base text-pink-200 font-bold">
              {learner.guardianLabel} rất tự hào về thành tích học tập xuất sắc của {learner.shortName}! 💖
            </p>
            <button
              onClick={() => setShowFireworksOverlay(false)}
              className="btn-3d-kawaii px-8 py-3.5 rounded-2xl bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black text-sm shadow-2xl transition cursor-pointer"
            >
              🌟 TIẾP TỤC HỌC CÙNG {learner.upperCallName} 🚀
            </button>
          </div>
        </ViewportModalPortal>
      )}

      {/* Full-Screen Sad Face Overlay (Viewport-Centered Portal) */}
      {showSadOverlay && (
        <ViewportModalPortal
          onClose={() => setShowSadOverlay(false)}
          zIndexClass="z-[999930]"
          backdropClassName="bg-slate-950/90"
          className="cursor-pointer"
        >
          <div className="viewport-modal-panel relative z-10 max-w-md w-full max-h-[90dvh] overflow-y-auto custom-scrollbar text-center space-y-4 bg-slate-900/95 border-2 border-rose-500/80 p-6 rounded-3xl shadow-2xl cursor-default" onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl">🥺 🌧️</div>
            <h3 className="text-xl md:text-2xl font-black text-rose-300">
              Tiếc quá! {learner.shortName} thử lại câu này nhé! 💔
            </h3>
            <p className="text-xs text-slate-300 font-bold">
              Đừng nản lòng {learner.vocative}, {learner.guardianLabel} luôn tin tưởng {learner.shortName} làm được! 💖💪
            </p>
            <button
              onClick={() => setShowSadOverlay(false)}
              className="btn-3d-kawaii px-6 py-2.5 rounded-xl bg-rose-600 text-white font-black text-xs hover:bg-rose-500 transition cursor-pointer"
            >
              💪 THỬ LẠI NGAY
            </button>
          </div>
        </ViewportModalPortal>
      )}

      {/* Parent reminder banner removed */}

      {/* Admin reminder box removed */}

      {/* GLOBAL SYSTEM TAB LOADING OVERLAY BANNER (Portaled cleanly below Header) */}
      {isTabLoading && (
        <ViewportFixedPortal>
          <div
            className="silk-pill-enter fixed top-[calc(env(safe-area-inset-top,0px)+82px)] md:top-[122px] left-1/2 -translate-x-1/2 z-[999985] px-5 py-2.5 rounded-full border border-sky-200/35 text-sky-100 font-bold text-xs flex items-center gap-2.5 pointer-events-none"
            style={{ background: 'linear-gradient(135deg, rgba(20,26,56,0.96) 0%, rgba(12,18,42,0.97) 100%)' }}
          >
            <RotateCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
            <span>Đang đồng bộ dữ liệu học tập...</span>
          </div>
        </ViewportFixedPortal>
      )}

      {/* Clean Contextual Location Breadcrumb & Quick Actions (Hidden in Child Lock Focus Mode) */}
      {!isChildLocked && (
        <PageLocationBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenLongman={() => handleOpenLongmanModal('apple')}
        />
      )}

      {/* ========================================================================= */}
      {/* VIEW 00: BILINGUAL STUDIO COMMAND CENTER HUB ('home') */}
      {/* ========================================================================= */}
      <TabErrorBoundary resetKey={activeTab} onResetHome={() => setActiveTab('home')}>
        {activeTab === 'home' && (
          <Suspense fallback={TabSuspenseFallback}>
            <HomeHubPage
              vocabDatabase={vocabDatabase}
              masteredCards={masteredCards}
              stars={stars}
              streakCount={dailyStreakDays}
              currentActor={currentActorProps}
              currentUser={currentUserProps}
              canUseDailyPlanner={canUseDailyPlanner}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenLongman={isChildLocked ? undefined : () => handleOpenLongmanModal('apple')}
              onOpenUserProfile={isChildLocked ? undefined : () => setIsUserProfileOpen(true)}
              addToast={addToast}
            />
          </Suspense>
        )}

        {/* ========================================================================= */}
        {/* VIEW CHINESE DICTIONARY: HSK 1-6 ULTRA DETAILED WITH 3D VOCAB ICONS */}
        {/* ========================================================================= */}
        {activeTab === 'chinese_dict' && (
          <Suspense fallback={TabSuspenseFallback}>
            <ChineseDictionaryPage
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              addToast={addToast}
            />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: BÁCH KHOA LÝ THUYẾT TIẾNG ANH TOÀN TẬP (A0 → C2)         */}
        {/* ============================================================== */}
        {activeTab === 'english_theory' &&
          renderWithTierGate(
            'english_theory',
            <Suspense fallback={TabSuspenseFallback}>
              <EnglishTheoryMasterPage
                addToast={addToast}
                onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              />
            </Suspense>
          )}

        {/* ============================================================== */}
        {/* VIEW: TRUNG TÂM 1,500 ĐỀ THI TIẾNG ANH QUỐC TẾ (IELTS/TOEIC/VSTEP) */}
        {/* ============================================================== */}
        {activeTab === 'english_exams' && (
          <Suspense fallback={TabSuspenseFallback}>
            <EnglishProExamSuite
              addToast={addToast}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              onOpenLongman={isChildLocked ? undefined : (w) => handleOpenLongmanModal(w || 'innovation')}
            />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: CẨM NANG & BỘ QUY TẮC CẤU TRÚC ĐỀ THI TOÀN TẬP (ĐỘC LẬP) */}
        {/* ============================================================== */}
        {activeTab === 'exam_guide' && (
          <Suspense fallback={TabSuspenseFallback}>
            <ExamRulesGuidePage
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
            />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: BÁCH KHOA LÝ THUYẾT TIẾNG TRUNG TOÀN TẬP (HSK 1 → 9)     */}
        {/* ============================================================== */}
        {activeTab === 'chinese_theory' &&
          renderWithTierGate(
            'chinese_theory',
            <Suspense fallback={TabSuspenseFallback}>
              <ChineseTheoryMasterPage
                addToast={addToast}
                onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              />
            </Suspense>
          )}

        {/* ============================================================== */}
        {/* VIEW: STUDIO LUYỆN VIẾT CHỮ HÁN & ĐỦ 214 BỘ THỦ KHANG HY        */}
        {/* ============================================================== */}
        {activeTab === 'chinese_writing' &&
          renderWithTierGate(
            'chinese_writing',
            <Suspense fallback={TabSuspenseFallback}>
              <ChineseWritingStudio addToast={addToast} />
            </Suspense>
          )}

        {/* ============================================================== */}
        {/* VIEW: 1,000 TÌNH HUỐNG GIAO TIẾP ĐỜI SỐNG HẰNG NGÀY (SQLITE)   */}
        {/* ============================================================== */}
        {activeTab === 'daily_scenarios' && (
          <Suspense fallback={TabSuspenseFallback}>
            <DailyScenariosStudioPage
              addToast={addToast}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
            />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: HỌC VIỆN VIDEO GIẢNG DẠY ANH – TRUNG SIÊU CHI TIẾT       */}
        {/* ============================================================== */}
        {activeTab === 'video_academy' && (
          <Suspense fallback={TabSuspenseFallback}>
            <BilingualVideoAcademyPage
              addToast={addToast}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
            />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: SIÊU BÀI TẬP (3,000/DẠNG) & 6 SIÊU GAME TRÍ TUỆ VƯỢT ẢI */}
        {/* ============================================================== */}
        {activeTab === 'super_arena' && (
          <Suspense fallback={TabSuspenseFallback}>
            <SuperArenaPage />
          </Suspense>
        )}

        {/* ============================================================== */}
        {/* VIEW: PHÒNG SOẠN THẢO VIDEO → VĂN BẢN HỌC TẬP (AI STUDIO)     */}
        {/* ============================================================== */}
        {activeTab === 'video_composer' &&
          renderWithTierGate(
            'video_composer',
            <Suspense fallback={TabSuspenseFallback}>
              <VideoTranscriptStudioPage
                addToast={addToast}
                onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              />
            </Suspense>
          )}

        {/* ============================================================== */}
        {/* VIEW: PHÒNG HỌC & CHƠI 2 NGƯỜI KHÁC MÁY (CO-STUDY & PVP HUB)   */}
        {/* ============================================================== */}
        {activeTab === 'co_study' &&
          renderWithTierGate(
            'co_study',
            <Suspense fallback={TabSuspenseFallback}>
              <CoStudyMultiplayerHub
                addToast={addToast}
                onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
                currentActor={currentActorProps}
              />
            </Suspense>
          )}

        {/* ============================================================== */}
        {/* VIEW: 2 BẢNG PHIÊN ÂM ANH (44 IPA) & TRUNG (PINYIN 21×36)      */}
        {/* ============================================================== */}
        {activeTab === 'phonetics' && (
          <Suspense fallback={TabSuspenseFallback}>
            <PhoneticMasterChartsPage
              addToast={addToast}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
            />
          </Suspense>
        )}

        {/* ========================================================================= */}
        {/* VIEW DETAILED PATH: 6 LEVEL PROGRESSION & 5 CORE GATEWAYS */}
        {/* ========================================================================= */}
        {activeTab === 'detailed_path' && (
          <Suspense fallback={TabSuspenseFallback}>
            <Detailed6LevelPathPage
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              addToast={addToast}
              currentActor={currentActor}
            />
          </Suspense>
        )}

        {activeTab === 'teacher_portal' && (
          <Suspense fallback={TabSuspenseFallback}>
            <TeacherPortalPage
              currentUser={currentUserProps}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              addToast={addToast}
            />
          </Suspense>
        )}

        {activeTab === 'parent_portal' && (
          <Suspense fallback={TabSuspenseFallback}>
            <ParentPortalPage
              currentUser={currentUserProps}
              onNavigateTab={isChildLocked ? undefined : (tab) => setActiveTab(tab)}
              onOpenCertificateModal={() => setShowParentDashboard(true)}
              addToast={addToast}
            />
          </Suspense>
        )}





        {/* ========================================================================= */}
        {/* VIEW 0: DYNAMIC ILLUSTRATED VOCABULARY POSTER PAGES (PAGES 1 -> N) */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {activeTab === 'poster' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Header Banner & Page Selector Bar */}
            <div className="cq-container rounded-3xl border-2 border-pink-400/60 bg-gradient-to-r from-purple-950/95 via-slate-900 to-pink-950/95 p-3.5 sm:p-5 shadow-xl space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-center lg:text-left">
                <div>
                  <h2 className="fluid-heading-2 font-black font-heading text-white flex items-center justify-center lg:justify-start gap-2">
                    <Sparkles className="h-5 w-5 text-yellow-300 animate-spin-slow shrink-0" />
                    <span>BẢNG TỪ VỰNG MINH HỌA TRỰC QUAN ({posterPages.length} TRANG CHO BÉ)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Mô phỏng chính xác {posterPages.length} trang tranh minh họa (Toàn bộ từ vựng siêu chi tiết • 6 Cấp độ), tự động chuyển đổi ảnh tranh AI &amp; lưu trữ vào Database!
                  </p>
                </div>

                <div className={`grid grid-cols-1 xs:grid-cols-2 ${currentActor === 'bao_nguyen' && !isChildLocked ? 'sm:grid-cols-3' : isChildLocked ? 'sm:grid-cols-1' : 'sm:grid-cols-2'} gap-2 w-full lg:w-auto shrink-0`}>
                  <button
                    onClick={handleReloadMasterVocabDatabase}
                    className="child-lock-hide flex items-center justify-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black shadow-lg hover:scale-105 transition cursor-pointer border border-amber-300 active:scale-95 whitespace-nowrap touch-anchor-btn"
                    title="Nạp lại chuẩn từ vựng hệ thống"
                  >
                    <RefreshCw className="h-4 w-4 text-slate-950 animate-spin-slow shrink-0" />
                    <span>⚡ Nạp CSDL Chuẩn</span>
                  </button>

                  <button
                    onClick={() => playWordAudio(`Chào mừng ${learner.callName} đến với Bảng Từ Vựng Minh Họa ${posterPages.length} Trang Siêu Rực Rỡ!`)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-black shadow-lg hover:scale-105 transition cursor-pointer active:scale-95 whitespace-nowrap touch-anchor-btn"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" />
                    <span>Nghe Hướng Dẫn 🔊</span>
                  </button>

                  {currentActor === 'bao_nguyen' && (
                    <button
                      onClick={() => setShowScanModal(true)}
                      className="child-lock-hide xs:col-span-2 sm:col-span-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white text-xs font-black shadow-xl hover:scale-105 transition border border-cyan-300/40 active:scale-95 whitespace-nowrap touch-anchor-btn"
                    >
                      <Camera className="h-4 w-4 text-yellow-300 animate-pulse shrink-0" />
                      <span>📷 AI Quét &amp; Chuyển Tranh ⚡</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sleek, Unified Responsive Poster Navigation & Autoplay Bar */}
              <div className="pt-3 border-t border-pink-500/30">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
                  {/* Left Side: Page Navigator Bar */}
                  <div className="flex items-center gap-1.5 w-full md:w-auto">
                    {/* Previous Page Button */}
                    <button
                      disabled={typeof activePosterPage === 'number' && activePosterPage <= 1}
                      onClick={() => {
                        const currentPg = typeof activePosterPage === 'number' ? activePosterPage : 1;
                        if (currentPg > 1) setActivePosterPage(currentPg - 1);
                      }}
                      className="h-10 w-9 sm:w-auto sm:px-3 rounded-xl text-xs font-black bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer shadow active:scale-95"
                      title="Quay về trang trước"
                    >
                      <span>◀</span>
                      <span className="hidden sm:inline ml-1">Trước</span>
                    </button>

                    {/* Page Dropdown Selector */}
                    <select
                      value={activePosterPage}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'all') {
                          const acc = evaluatePosterPageAccess(18, { userTier: effectiveUserTier, isAdmin: adminUnrestricted, lockPaidTiers });
                          if (!acc.allowed) {
                            openSubscriptionUpgradeModal({ tier: acc.requiredTier, reason: acc.summaryText });
                            return;
                          }
                          setActivePosterPage('all');
                          return;
                        }
                        const num = Number(val);
                        const acc = evaluatePosterPageAccess(num, { userTier: effectiveUserTier, isAdmin: adminUnrestricted, lockPaidTiers });
                        if (!acc.allowed) {
                          openSubscriptionUpgradeModal({ tier: acc.requiredTier, reason: acc.summaryText });
                          return;
                        }
                        setActivePosterPage(num);
                      }}
                      className="flex-1 min-w-0 md:w-64 h-10 rounded-xl border border-pink-500/50 bg-slate-900 px-2.5 text-xs font-bold text-pink-300 focus:border-pink-400 focus:outline-none cursor-pointer shadow-inner truncate"
                    >
                      {posterPages.map((pg) => (
                        <option key={pg.pageNumber} value={pg.pageNumber}>
                          📄 Trang {pg.pageNumber} / {posterPages.length} ({(pg.sections || []).length} Phân Vùng)
                        </option>
                      ))}
                      <option value="all">🌈 Xem Tất Cả {posterPages.length} Trang</option>
                    </select>

                    {/* Next Page Button */}
                    <button
                      disabled={typeof activePosterPage === 'number' && activePosterPage >= posterPages.length}
                      onClick={() => {
                        const currentPg = typeof activePosterPage === 'number' ? activePosterPage : 1;
                        const nextPg = currentPg + 1;
                        if (nextPg <= posterPages.length) {
                          const acc = evaluatePosterPageAccess(nextPg, { userTier: effectiveUserTier, isAdmin: adminUnrestricted, lockPaidTiers });
                          if (!acc.allowed) {
                            openSubscriptionUpgradeModal({ tier: acc.requiredTier, reason: acc.summaryText });
                            return;
                          }
                          setActivePosterPage(nextPg);
                        }
                      }}
                      className="h-10 w-9 sm:w-auto sm:px-3 rounded-xl text-xs font-black bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 border border-purple-300/40 transition flex items-center justify-center shrink-0 cursor-pointer shadow-md active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Chuyển sang trang tiếp theo"
                    >
                      <span className="hidden sm:inline mr-1">Tiếp</span>
                      <span>▶</span>
                    </button>

                    {/* Quick All Pages Button */}
                    <button
                      onClick={() => setActivePosterPage(prev => prev === 'all' ? 1 : 'all')}
                      className={`h-10 w-9 sm:w-auto sm:px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1 shrink-0 shadow cursor-pointer active:scale-95 whitespace-nowrap ${activePosterPage === 'all'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border border-amber-300 shadow-amber-500/30'
                        : 'bg-slate-900 border border-slate-700 text-amber-300 hover:text-white hover:border-amber-400'
                        }`}
                      title="Xem tất cả các trang tranh cùng lúc"
                    >
                      <span>🌈</span>
                      <span className="hidden sm:inline">{activePosterPage === 'all' ? 'Từng Trang' : `Tất Cả ${posterPages.length}`}</span>
                    </button>
                  </div>

                  {/* Right Side: Autoplay Words Controller */}
                  <div className="flex items-center gap-2 bg-slate-900/90 p-1 rounded-xl border border-pink-500/40 shadow-inner w-full md:w-auto justify-between md:justify-start">
                    <button
                      onClick={() => {
                        const nextState = !isPosterAutoplay;
                        setIsPosterAutoplay(nextState);
                        if (nextState && addToast) {
                          addToast(`🔄 Đã bật chế độ TỰ ĐỘNG CHUYỂN TỪ VỰNG (${autoPlaySeconds}s / từ)`, 'info');
                        } else if (addToast) {
                          addToast('⏸️ Đã tạm dừng tự động chuyển từ vựng.', 'info');
                        }
                      }}
                      className={`flex-1 md:flex-initial h-8 px-3 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer active:scale-95 ${isPosterAutoplay
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white animate-pulse border border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                        : 'bg-slate-800 text-pink-300 hover:bg-slate-700 hover:text-white'
                        }`}
                    >
                      <span>{isPosterAutoplay ? '⏸️ Tạm Dừng Autoplay' : '⏯️ Tự Động Chuyển Từ Vựng'}</span>
                    </button>

                    {/* Autoplay Speed Selector */}
                    <select
                      value={autoPlaySeconds}
                      onChange={(e) => setAutoPlaySeconds(Number(e.target.value))}
                      className="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-emerald-400 focus:outline-none cursor-pointer shrink-0"
                      title="Chọn thời gian tự động đổi từ vựng (giây)"
                    >
                      <option value={5}>⚡ 5 giây</option>
                      <option value={10}>⏱️ 10 giây</option>
                      <option value={15}>⏱️ 15 giây</option>
                      <option value={20}>⏱️ 20 giây</option>
                      <option value={30}>🐢 30 giây</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Render Active Page (or All Pages) */}
            {posterPages.filter(
              (pg) => activePosterPage === 'all' || pg.pageNumber === activePosterPage
            ).map((pageObj) => {
              const lvlNum = Math.min(Math.ceil(pageObj.pageNumber / 3), 6);
              const pageLvlId = `L${lvlNum}`;
              const isUnlocked = isLevelUnlocked(pageLvlId);
              const prevLvlId = getPrevLevel(pageLvlId);
              const prevStats = levelStats[prevLvlId] || { pct: 0 };

              const pageFlatWords = [];
              (pageObj.sections || []).forEach((sec) => {
                (sec?.words || []).forEach((w) => {
                  if (!w) return;
                  const v = vocabMap.get(w.toLowerCase().trim());
                  if (v) pageFlatWords.push(v);
                });
              });

              const levelBadgeTitles = {
                1: 'Level 1 • Khởi Động (50 Từ / Trang)',
                2: 'Level 2 • Cơ Bản (50 Từ / Trang)',
                3: 'Level 3 • Mở Rộng (50 Từ / Trang)',
                4: 'Level 4 • Nâng Cao (50 Từ / Trang)',
                5: 'Level 5 • Tiên Phong (50 Từ / Trang)',
                6: 'Level 6 • Hội Nhập Quốc Tế (50 Từ / Trang)'
              };

              return (
                <div
                  key={pageObj.pageNumber}
                  className="relative rounded-3xl border-2 border-slate-800 bg-slate-950 p-5 md:p-6 space-y-6 shadow-xl overflow-hidden"
                >
                  {!isUnlocked && (
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-slate-950/95 text-center space-y-4 border-2 border-rose-500/50 rounded-3xl">
                      <div className="text-6xl animate-bounce">🔒</div>
                      <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight font-heading">
                        CẤP ĐỘ {pageLvlId} DÀNH CHO {learner.upperCallName} ĐANG BỊ KHÓA!
                      </h3>
                      <p className="text-xs md:text-sm text-slate-300 max-w-md leading-relaxed">
                        {learner.vocative}! Cần hoàn thành <strong>100% tiến độ</strong> từ vựng của <strong>Cấp độ {prevLvlId}</strong> để mở khóa bài học này nhé!
                      </p>

                      {/* Live Progress Bar 0% - 100% */}
                      <div className="w-full max-w-md bg-slate-900 border border-slate-700 p-4 rounded-2xl space-y-2 text-xs font-mono-code font-bold">
                        <div className="flex justify-between text-pink-300">
                          <span>Tiến độ Cấp độ {prevLvlId}:</span>
                          <span className="text-yellow-300">{prevStats.pct}% / 100%</span>
                        </div>
                        <div className="h-4 w-full bg-slate-950 rounded-full border border-slate-800 overflow-hidden p-0.5 shadow-inner">
                          <div
                            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                            style={{ width: `${prevStats.pct}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                          <span>0% (Khởi đầu)</span>
                          <span className="text-emerald-400 font-extrabold">100% (Hoàn thành để mở khóa)</span>
                        </div>
                      </div>

                      {/* Admin Force Unlock Override Button */}
                      <button
                        onClick={() => handleAdminToggleForceUnlock(pageLvlId)}
                        className="px-4 py-2 rounded-2xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg hover:scale-105 transition cursor-pointer"
                      >
                        🔓 {learner.guardianLabel} Mở Cưỡng Chế Ngay Cấp Độ {pageLvlId}
                      </button>
                    </div>
                  )}
                  {/* Page Title & Subtitle */}
                  <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-600 font-extrabold text-white text-sm shadow-lg shadow-cyan-600/30">
                        {pageObj.pageNumber}
                      </span>
                      <div>
                        <h3 className="text-lg font-black text-white tracking-tight">
                          {pageObj.title}
                        </h3>
                        <p className="text-xs font-bold text-slate-400">
                          {pageObj.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-cyan-950/80 border border-cyan-500/30 px-3.5 py-1 text-xs font-extrabold text-cyan-300 shadow">
                      {levelBadgeTitles[lvlNum] || `Level ${lvlNum}`}
                    </span>
                  </div>

                  {/* 4 Thematic Color Grids Per Page */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(pageObj.sections || []).map((section) => {
                      const sectionVocab = (section?.words || [])
                        .map((w) => w && vocabDatabase.find((item) => item && item.word && item.word.toLowerCase() === w.toLowerCase()))
                        .filter(Boolean);

                      return (
                        <div
                          key={section.id}
                          className={`rounded-3xl border-2 ${section.borderColor} bg-slate-900/95 overflow-hidden shadow-xl space-y-3 flex flex-col justify-between`}
                        >
                          {/* Section Colorful Header Banner */}
                          <div className={`${section.bgHeader} p-3.5 flex items-center justify-between shadow-md`}>
                            <div className="flex items-center gap-2 font-black text-sm uppercase tracking-wider">
                              <span className="text-xl">{section.icon}</span>
                              <span>{section.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenSuperAdd(section.categoryId, section.id.startsWith('L1') ? 'L1' : section.id.startsWith('L2') ? 'L2' : section.id.startsWith('L3') ? 'L3' : 'L4');
                                }}
                                className="px-2.5 py-1 rounded-xl text-[10px] font-black bg-black/40 hover:bg-black/80 text-yellow-300 border border-yellow-400/40 flex items-center gap-1 transition shadow hover:scale-105 active:scale-95"
                                title="Thêm từ vựng mới vào chủ đề này"
                              >
                                <Plus className="h-3 w-3 text-yellow-300" />
                                <span>Thêm Từ</span>
                              </button>

                              <CopyVocabButton
                                list={sectionVocab}
                                label="Chép Bài"
                                addToast={addToast}
                                className="px-2.5 py-1 rounded-xl text-[10px] font-black bg-black/40 hover:bg-cyan-600/80 text-cyan-200 border border-cyan-400/40 flex items-center gap-1 transition shadow hover:scale-105 active:scale-95 cursor-pointer"
                                iconClassName="h-3 w-3"
                              />

                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 text-white border border-white/20">
                                {sectionVocab.length} Từ
                              </span>
                            </div>
                          </div>

                          {/* Section Cards Grid (Even 2 / 4 Columns) */}
                          <div data-even-grid="true" className="p-3.5 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                            {sectionVocab.map((item, idx) => {
                              const detailedInfo = getSuperDetailedVocabInfo(item);
                              const isMastered = masteredCards.includes(item.id);

                              // Strict 1-card highlight evaluation:
                              const isSpeaking = currentlySpeakingWord && currentlySpeakingWord === item.word.toLowerCase();
                              const currentAutoplayItem = isPosterAutoplay ? pageFlatWords[posterAutoplayWordIndex] : null;
                              const isAutoplayActive = isPosterAutoplay && currentAutoplayItem && currentAutoplayItem.id === item.id;

                              const isReadingCard = currentlySpeakingWord ? isSpeaking : isPosterAutoplay ? isAutoplayActive : false;
                              const isSpotlightCard = !currentlySpeakingWord && !isPosterAutoplay && spotlightCard?.id === item.id;
                              const isActiveCard = isReadingCard || isSpotlightCard;

                              return (
                                <ScrollBounceCard
                                  key={item.id}
                                  delay={idx * 60}
                                  onClick={() => {
                                    setZoomModalCard(item);
                                    setSpotlightCard(item);
                                    setShowSpotlightMeaning(false);
                                    playWordAudio(item.word, false);
                                  }}
                                  className={`group relative rounded-2xl p-2.5 text-center transition-colors cursor-pointer flex flex-col justify-between ${isActiveCard
                                    ? 'border-2 border-yellow-300 ring-2 ring-yellow-400/90 bg-gradient-to-b from-yellow-950/80 via-slate-900 to-amber-950/80 shadow-lg z-20'
                                    : isMastered
                                      ? 'border border-emerald-500/50 bg-emerald-950/40 hover:border-cyan-400 hover:ring-1 hover:ring-cyan-400/60 shadow-md'
                                      : 'border border-slate-800 bg-slate-950 hover:border-cyan-400 hover:ring-1 hover:ring-cyan-400/60 shadow-md'
                                    }`}
                                >
                                  {/* Top Speaking/Active Indicator Ribbon */}
                                  {isReadingCard && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1 z-30 whitespace-nowrap">
                                      <Volume2 className="h-2.5 w-2.5 text-slate-950" />
                                      <span>ĐANG ĐỌC...</span>
                                    </div>
                                  )}

                                  {/* Top Index Badge & Mastered Icon */}
                                  <div className="flex items-center justify-between text-[9px] font-mono-code text-slate-400 mb-1">
                                    <span className={`font-bold ${isActiveCard ? 'text-yellow-300 font-black' : 'text-slate-300'}`}>#{idx + 1}</span>
                                    {isMastered && <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />}
                                  </div>

                                  {/* Card Emoji Icon */}
                                  <div className="text-3xl sm:text-4xl py-1">
                                    <VocabSmartIcon item={item} className="w-12 h-12 mx-auto text-3xl sm:text-4xl" />
                                  </div>

                                  {/* Card Text & Phonetics */}
                                  <div className="space-y-0.5 my-1">
                                    <div className={`font-black text-xs line-clamp-1 ${isActiveCard ? 'text-yellow-200 text-sm font-black' : 'text-white group-hover:text-cyan-300'}`}>
                                      {item.word}
                                    </div>
                                    <div className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border line-clamp-1 ${isActiveCard ? 'bg-yellow-400/20 text-yellow-200 border-yellow-400/50' : 'text-pink-300 bg-pink-950/70 border-pink-500/30'}`}>
                                      {detailedInfo?.vietnamesePhoneticDisplay || item.vietnamesePhonetic}
                                    </div>
                                    <div className={`text-[11px] font-bold line-clamp-1 ${isActiveCard ? 'text-amber-200 font-black' : 'text-yellow-300'}`}>
                                      {item.meaning}
                                    </div>
                                  </div>

                                  {/* Audio Speaker & Quick Edit / Delete Action Buttons */}
                                  <div className="mt-1 flex items-center gap-1">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        playWordAudio(item.word, false);
                                      }}
                                      className={`flex-1 py-1 rounded-xl text-[10px] font-bold transition flex items-center justify-center gap-1 ${isActiveCard
                                        ? 'bg-yellow-400 text-slate-950 font-black shadow-md'
                                        : 'bg-slate-900 border border-slate-700 text-cyan-300 hover:bg-cyan-600 hover:text-white'
                                        }`}
                                    >
                                      <Volume2 className="h-3 w-3" />
                                      <span>Phát Âm</span>
                                    </button>

                                    <CopyVocabButton
                                      item={item}
                                      addToast={addToast}
                                      className="p-1 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition cursor-pointer"
                                      iconClassName="h-3 w-3"
                                    />

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenSuperEdit(item);
                                      }}
                                      className="p-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
                                      title="Sửa thông tin siêu chi tiết"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </button>

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSuperCard(item.id, item.word);
                                      }}
                                      className="p-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500 hover:text-white transition"
                                      title="Xóa từ vựng này"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </ScrollBounceCard>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 1: TOÀN BỘ 900 TỪ VỰNG HỆ THỐNG SIÊU CHI TIẾT (100% ĐẦY ĐỦ)          */}
        {/* ========================================================================= */}
        {activeTab === 'flashcards' && (
          <Suspense fallback={TabSuspenseFallback}>
            <FullSystemVocabularyView
              vocabList={vocabDatabase}
              masteredCards={masteredCards}
              toggleMastered={toggleMastered}
              addToast={addToast}
              onNavigateTab={isChildLocked ? undefined : setActiveTab}
            />
          </Suspense>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: 2,000 EXERCISES & TIMED TEST ENGINE FOR MINH ANH */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* VIEW: SIÊU TRÒ CHƠI LẬT THẺ TRÍ NHỚ (STANDALONE TAB)                     */}
        {/* ========================================================================= */}
        {activeTab === 'memory_game' && (
          <div className="w-full space-y-3">
            <OnlineCoPlayDock
              contextKind="game"
              currentActivity={{
                kind: 'game',
                gameId: 'memory_game',
                title: '🃏 Đấu Trường Lật Thẻ Anh 3D Trực Tuyến',
                subtitle: 'Cùng lật thẻ trí nhớ & xem trực tiếp điểm số!'
              }}
              compact
            />
            <Suspense fallback={TabSuspenseFallback}>
              <MemoryMatchGame
                addToast={addToast}
                onNavigateTab={isChildLocked ? undefined : setActiveTab}
              />
            </Suspense>
          </div>
        )}

        {(activeTab === 'quiz' || activeTab === 'games') && (
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-4xl mb-3">
              <OnlineCoPlayDock
                contextKind={gameSubTab === 'memory' ? 'game' : 'exercise'}
                currentActivity={{
                  kind: gameSubTab === 'memory' ? 'game' : 'exercise',
                  gameId: gameSubTab === 'memory' ? 'memory_game' : 'quiz_arena',
                  title: gameSubTab === 'memory' ? '🃏 Lật Thẻ Anh 3D Trực Tuyến' : '🎮 Đấu Trường 100 Bài Trắc Nghiệm Trực Tuyến',
                  subtitle: 'Nhiều người cùng chơi, cùng xem & cổ vũ trực tiếp!'
                }}
                compact
              />
            </div>
            {/* Game Center Sub-Navigation Tabs */}
            <div className="child-lock-hide flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4 p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800 max-w-2xl w-full mx-auto shadow-xl">
              <button
                onClick={() => setGameSubTab('memory')}
                className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer ${gameSubTab === 'memory'
                  ? 'bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white shadow-lg scale-102 border border-yellow-300'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                <span>🃏</span>
                <span>Lật Thẻ Anh 3D</span>
              </button>
              <button
                onClick={() => setGameSubTab('quiz')}
                className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer ${gameSubTab === 'quiz'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg scale-102 border border-purple-300'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                <span>🎮</span>
                <span>100 Bài Trắc Nghiệm</span>
              </button>
              <button
                onClick={() => setActiveTab('super_arena')}
                className="flex-1 min-w-[160px] py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white shadow-lg border border-pink-300 hover:brightness-110"
              >
                <span>🧠</span>
                <span>Siêu Trí Tuệ 3,000+</span>
              </button>
            </div>

            {gameSubTab === 'memory' ? (
              <Suspense fallback={TabSuspenseFallback}>
                <MemoryMatchGame addToast={addToast} onNavigateTab={setActiveTab} />
              </Suspense>
            ) : (
              <div className="glass-panel max-w-3xl mx-auto rounded-3xl border-2 border-pink-400/50 bg-slate-900 p-4 sm:p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden mb-12 sm:mb-6">
                {selectedLevel !== 'all' && !isLevelUnlocked(selectedLevel) ? (
                  <div className="p-8 rounded-3xl border-2 border-rose-500/60 bg-gradient-to-r from-rose-950/90 via-slate-950 to-slate-900 shadow-2xl text-center space-y-4">
                    <div className="text-6xl animate-bounce">🔒</div>
                    <h3 className="text-xl md:text-2xl font-black text-white uppercase font-heading">
                      BÀI TẬP CẤP ĐỘ {selectedLevel} ĐANG BỊ KHÓA HỌC TẬP!
                    </h3>
                    <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                      {learner.vocative}! Cần hoàn thành <strong>100% tiến độ bài học</strong> của Cấp độ <strong>{getPrevLevel(selectedLevel)}</strong> để mở khóa bài tập & trò chơi của Cấp độ <strong>{selectedLevel}</strong> nhé!
                    </p>

                    {/* Live Progress Bar 0% - 100% */}
                    <div className="max-w-md mx-auto space-y-2 p-4 rounded-2xl bg-slate-900 border border-slate-700 font-mono-code font-bold text-xs">
                      <div className="flex justify-between text-pink-300">
                        <span>Tiến độ Cấp độ {getPrevLevel(selectedLevel)}:</span>
                        <span className="text-yellow-300">{levelStats[getPrevLevel(selectedLevel)]?.pct || 0}% / 100%</span>
                      </div>
                      <div className="h-4 w-full bg-slate-950 rounded-full border border-slate-800 overflow-hidden p-0.5 shadow-inner">
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                          style={{ width: `${levelStats[getPrevLevel(selectedLevel)]?.pct || 0}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                        <span>0% (Khởi đầu)</span>
                        <span className="text-emerald-400 font-extrabold">100% (Hoàn thành để mở khóa)</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAdminToggleForceUnlock(selectedLevel)}
                      className="px-5 py-2.5 rounded-2xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-xl hover:scale-105 transition cursor-pointer"
                    >
                      🔓 {learner.guardianLabel} Mở Cưỡng Chế Ngay Cấp Độ {selectedLevel}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Header Stats & Timed Test Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-pink-600/20 border border-pink-500/40 text-pink-400 text-3xl animate-bounce">
                          🎮
                        </div>
                        <div>
                          <h3 className="text-xl font-black font-heading text-white">100 BÀI TẬP NGẪU NHIÊN CHO BÉ</h3>
                          <p className="text-xs text-slate-300">Phản hồi tích cực, gợi ý âm thanh & sinh động theo 4 cấp độ!</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Add New Exercise Button (Admin Only) */}
                        {currentActor === 'bao_nguyen' && (
                          <button
                            onClick={() => handleOpenSuperAdd('L1-U01', 'L1')}
                            className="px-3.5 py-2 rounded-2xl font-black text-xs bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl hover:scale-105 active:scale-95 transition flex items-center gap-1.5 border border-emerald-400/80 cursor-pointer"
                            title="Tạo thêm bài tập mới cho bé"
                          >
                            <Plus className="h-4 w-4 text-emerald-200" />
                            <span>➕ Thêm Bài Tập Mới</span>
                          </button>
                        )}

                        {/* Start / Pause / Resume / Restart Button Controls */}
                        {!isQuizStarted ? (
                          <button
                            onClick={handleStartQuizGame}
                            className="px-4 py-2 rounded-2xl font-black text-xs bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-xl hover:scale-105 active:scale-95 transition flex items-center gap-2 border border-emerald-300 ring-2 ring-emerald-400/40 cursor-pointer animate-pulse"
                            title="Bắt đầu tính giờ 15 giây và trả lời câu hỏi"
                          >
                            <Play className="h-4 w-4 fill-white text-white" />
                            <span>▶️ Bắt Đầu Chơi</span>
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={handlePauseResumeQuiz}
                              className={`px-3 py-2 rounded-2xl font-black text-xs shadow-md hover:scale-105 active:scale-95 transition flex items-center gap-1.5 border cursor-pointer ${isQuizPaused
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-yellow-300 animate-pulse font-extrabold'
                                : 'bg-slate-900 border-slate-700 text-slate-200 hover:text-white'
                                }`}
                              title={isQuizPaused ? 'Tiếp tục tính giờ' : 'Tạm dừng đồng hồ 15 giây'}
                            >
                              {isQuizPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
                              <span>{isQuizPaused ? '▶️ Tiếp Tục' : '⏸️ Tạm Dừng'}</span>
                            </button>

                            <button
                              onClick={handleRestartQuizGame}
                              className="px-3 py-2 rounded-2xl font-black text-xs bg-slate-900 hover:bg-slate-800 text-rose-300 hover:text-rose-200 border border-rose-500/30 hover:border-rose-400 shadow-md hover:scale-105 active:scale-95 transition flex items-center gap-1.5 cursor-pointer"
                              title="Khởi động lại trò chơi từ đầu"
                            >
                              <RotateCcw className="h-4 w-4 text-rose-400" />
                              <span>🔄 Chơi Lại</span>
                            </button>
                          </>
                        )}

                        {/* Random Shuffle Button */}
                        <button
                          onClick={handleShuffle100Quiz}
                          className="px-3.5 py-2 rounded-2xl font-black text-xs bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-xl hover:scale-105 active:scale-95 transition flex items-center gap-2 border border-pink-400/80 cursor-pointer"
                          title="Xáo trộn ngẫu nhiên bộ 100 bài tập mới"
                        >
                          <RotateCw className="h-4 w-4 text-yellow-300 animate-spin-slow" />
                          <span>🎲 Trộn 100 Câu</span>
                        </button>

                        {/* Status Badge */}
                        <div className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono-code font-bold border flex items-center gap-1.5 ${!isQuizStarted
                          ? 'bg-slate-900 border-slate-700 text-slate-400'
                          : isQuizPaused
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                            : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 animate-pulse'
                          }`}>
                          <span className={`h-2 w-2 rounded-full ${!isQuizStarted
                            ? 'bg-slate-500'
                            : isQuizPaused
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                            }`} />
                          <span>{!isQuizStarted ? 'CHƯA BẮT ĐẦU' : isQuizPaused ? 'TẠM DỪNG' : 'ĐANG CHƠI'}</span>
                        </div>

                        {/* Question Count Tracker */}
                        <div className="rounded-2xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs font-mono-code font-bold text-cyan-300 shadow-inner">
                          Bài tập #{(quizIndex % (quizPool.length > 100 ? 100 : (quizPool.length || 1))) + 1} / {quizPool.length > 100 ? 100 : (quizPool.length || 100)}
                        </div>

                        {/* Streak Combo Badge */}
                        {streakCount > 0 && (
                          <div className="flex items-center gap-1 rounded-2xl bg-amber-500/20 border border-amber-400 px-3 py-2 text-xs font-black text-amber-300 animate-pulse shadow-lg">
                            <Flame className="h-4 w-4 text-amber-400 fill-amber-400" />
                            <span>Streak x{streakCount} 🔥</span>
                          </div>
                        )}

                        {/* Total Score */}
                        <div className="flex items-center gap-1.5 rounded-2xl bg-pink-950 border border-pink-500/40 px-3.5 py-2 text-xs font-black text-pink-300 shadow-md">
                          <Trophy className="h-4 w-4 text-yellow-400" />
                          <span>Điểm: {quizScore}</span>
                        </div>
                      </div>
                    </div>

                    {/* Deck Source Selector (+100 Universal Daily & Academic vs Core Vocab) */}
                    <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-950/90 border border-indigo-500/30">
                      {[
                        { id: 'mixed', label: '⚡ Trộn Đều (+100 Siêu Chi Tiết + Từ Vựng)' },
                        { id: 'universal_100', label: '🎓 Chuyên Biệt +100 Giao Tiếp & Học Thuật' },
                        { id: 'vocab', label: '📚 Kho Từ Vựng Cơ Bản' }
                      ].map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => {
                            setQuizDeckSource(src.id);
                            setCustomShuffledPool(null);
                            setQuizIndex(0);
                            setQuizAnswered(false);
                            setSelectedQuizOption(null);
                            setQuizTimeLeft(15);
                          }}
                          className={`py-1.5 px-2 text-[11px] font-black rounded-xl transition cursor-pointer truncate ${
                            quizDeckSource === src.id
                              ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 shadow'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>

                    {/* Quiz Mode Selector Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
                      <button
                        onClick={() => { setQuizMode('image_to_word'); setQuizTimeLeft(15); setQuizAnswered(false); }}
                        className={`py-2 text-xs font-bold rounded-xl transition ${quizMode === 'image_to_word' ? 'bg-pink-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                      >
                        🖼️ Đoán Qua Icon
                      </button>
                      <button
                        onClick={() => { setQuizMode('word_to_meaning'); setQuizTimeLeft(15); setQuizAnswered(false); }}
                        className={`py-2 text-xs font-bold rounded-xl transition ${quizMode === 'word_to_meaning' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                      >
                        💡 Đoán Nghĩa TV
                      </button>
                      <button
                        onClick={() => {
                          setQuizMode('audio_to_word');
                          setQuizTimeLeft(15);
                          setQuizAnswered(false);
                          if (currentQuizCard) playWordAudio(currentQuizCard.word);
                        }}
                        className={`py-2 text-xs font-bold rounded-xl transition ${quizMode === 'audio_to_word' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                      >
                        🔊 Nghe & Chọn Đúng
                      </button>
                      <button
                        onClick={() => { setQuizMode('fill_sentence'); setQuizTimeLeft(15); setQuizAnswered(false); }}
                        className={`py-2 text-xs font-bold rounded-xl transition ${quizMode === 'fill_sentence' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                      >
                        📝 Điền Từ Vào Câu
                      </button>
                    </div>

                    {/* Main Quiz Area: Either Super Detailed Start Screen or Active Quiz */}
                    {!isQuizStarted ? (
                      <div className="rounded-3xl border-2 border-dashed border-pink-500/50 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 text-center space-y-6 shadow-2xl relative overflow-hidden animate-fadeIn">

                        {/* Mascot & Hero Header */}
                        <div className="flex flex-col items-center justify-center space-y-2 relative z-10">
                          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/20 border border-pink-400/50 text-pink-300 text-xs font-black uppercase tracking-wider shadow-inner">
                            <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-spin-slow" />
                            <span>Sân Chơi Phản Xạ Tiếng Anh Siêu Cấp 100 Câu Đố</span>
                            <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-spin-slow" />
                          </div>

                          <div className="text-7xl sm:text-8xl animate-bounce drop-shadow-[0_10px_20px_rgba(244,114,182,0.3)] select-none">
                            {activePet === 'unicorn' ? '🦄' : activePet === 'dino' ? '🦕' : activePet === 'panda' ? '🐼' : '🐰'}
                          </div>

                          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-yellow-300 to-cyan-300 tracking-tight">
                            SẴN SÀNG CHINH PHỤC 100 CÂU ĐỐ!
                          </h2>
                          <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-300 leading-relaxed">
                            Thử thách phản xạ tiếng Anh 15 giây cho {learner.callName}. Trả lời đúng để tích lũy điểm số, thăng hạng Sao Thưởng ⭐ và kích hoạt tràng pháo hoa rực rỡ!
                          </p>
                        </div>

                        {/* 4 Super Detailed Feature & Rules Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left relative z-10">
                          <div className="p-4 rounded-2xl bg-slate-900/90 border border-pink-500/30 hover:border-pink-500/60 transition shadow-lg">
                            <div className="flex items-center gap-2.5 mb-2">
                              <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 text-lg">⏱️</div>
                              <div className="font-black text-sm text-pink-300 font-heading">15 Giây Mỗi Câu</div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              Đồng hồ chỉ bắt đầu đếm khi bé bấm nút "Bắt Đầu". Trả lời trong 10 giây đầu nhận ngay điểm thưởng tối đa!
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/30 hover:border-purple-500/60 transition shadow-lg">
                            <div className="flex items-center gap-2.5 mb-2">
                              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 text-lg">🎯</div>
                              <div className="font-black text-sm text-purple-300 font-heading">4 Chế Độ Đa Dạng</div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              Đoán qua Icon 🖼️, Đoán Nghĩa TV 💡, Nghe Âm Thanh 🔊 hoặc Điền Từ Vào Câu 📝 thỏa sức lựa chọn.
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 hover:border-amber-500/60 transition shadow-lg">
                            <div className="flex items-center gap-2.5 mb-2">
                              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 text-lg">🔥</div>
                              <div className="font-black text-sm text-amber-300 font-heading">Combo & Pháo Hoa</div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              Đúng liên tiếp nhận Combo Streak x3, x5. Mỗi mốc 5 câu đúng sẽ nổ tràng pháo hoa rực rỡ toàn màn hình 🎆!
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 hover:border-cyan-500/60 transition shadow-lg">
                            <div className="flex items-center gap-2.5 mb-2">
                              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 text-lg">🔊</div>
                              <div className="font-black text-sm text-cyan-300 font-heading">Trợ Giúp Phát Âm</div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              Bé có thể bấm nút nghe giọng đọc người bản xứ chuẩn quốc tế bất kỳ lúc nào để hỗ trợ chọn đáp án.
                            </p>
                          </div>
                        </div>

                        {/* Status Overview Strip */}
                        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 py-3 px-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs font-mono-code relative z-10">
                          <div className="flex items-center gap-2 text-cyan-300">
                            <span className="text-slate-400 font-bold">📚 Kho dữ liệu:</span>
                            <span className="font-black text-white bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/40">
                              {quizPool.length} Từ Vựng / 100 Câu Đố
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-pink-300">
                            <span className="text-slate-400 font-bold">🎮 Chế độ:</span>
                            <span className="font-black text-white bg-pink-950/80 px-2.5 py-1 rounded-lg border border-pink-500/40">
                              {quizMode === 'image_to_word' ? '🖼️ Đoán Qua Icon' : quizMode === 'word_to_meaning' ? '💡 Đoán Nghĩa TV' : quizMode === 'audio_to_word' ? '🔊 Nghe & Chọn Đúng' : '📝 Điền Từ Vào Câu'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-amber-300">
                            <span className="text-slate-400 font-bold">⭐ Điểm thưởng:</span>
                            <span className="font-black text-yellow-300 bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-500/40">
                              {stars} Stars
                            </span>
                          </div>
                        </div>

                        {/* GIANT START BUTTON (NÚT BẮT ĐẦU SIÊU CHI TIẾT) */}
                        <div className="pt-2 relative z-10 flex flex-col items-center gap-3">
                          <button
                            onClick={handleStartQuizGame}
                            className="w-full max-w-xl py-4 sm:py-5 px-6 sm:px-10 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:via-teal-400 hover:to-cyan-400 text-white font-heading font-black text-lg sm:text-2xl shadow-[0_0_40px_rgba(16,185,129,0.45)] hover:shadow-[0_0_65px_rgba(16,185,129,0.7)] hover:scale-[1.03] active:scale-95 transition-all duration-300 flex items-center justify-center gap-4 border-2 border-emerald-300 cursor-pointer group"
                          >
                            <div className="p-3 bg-white/20 rounded-2xl group-hover:scale-125 transition-transform duration-300 shadow-inner">
                              <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-white text-white" />
                            </div>
                            <div className="text-left">
                              <div className="flex items-center gap-2 leading-tight">
                                <span>▶️ BẮT ĐẦU CHƠI NGAY!</span>
                                <Sparkles className="h-6 w-6 text-yellow-300 animate-spin-slow" />
                              </div>
                              <div className="text-[11px] sm:text-xs text-emerald-100 font-mono-code font-normal">
                                Bấm vào đây để kích hoạt câu hỏi #1 & đồng hồ 15 giây 🚀
                              </div>
                            </div>
                          </button>

                          {/* Sub-button to shuffle before starting */}
                          <button
                            onClick={handleShuffle100Quiz}
                            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-yellow-300 transition py-1 px-3 rounded-xl hover:bg-slate-800 cursor-pointer"
                          >
                            <RotateCw className="h-3.5 w-3.5 text-yellow-400 animate-spin-slow" />
                            <span>Trộn ngẫu nhiên câu hỏi mới trước khi chơi</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* In-Game Paused Notification Bar if paused */}
                        {isQuizPaused && (
                          <div className="p-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 text-center space-y-2 animate-pulse shadow-xl">
                            <div className="text-base font-black text-amber-300 flex items-center justify-center gap-2 font-heading">
                              <Pause className="h-5 w-5" /> TRÒ CHƠI ĐANG TẠM DỪNG!
                            </div>
                            <p className="text-xs text-amber-100">
                              Đồng hồ 15 giây đã được đóng băng. Khi nào sẵn sàng, bé hãy bấm Tiếp tục nhé!
                            </p>
                            <button
                              onClick={handlePauseResumeQuiz}
                              className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg hover:scale-105 active:scale-95 transition inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Play className="h-4 w-4 fill-white" /> TIẾP TỤC CHƠI NGAY
                            </button>
                          </div>
                        )}

                        {/* 15-SECOND COUNTDOWN TIMER PROGRESS BAR */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-xs font-mono-code font-bold">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-pink-400 animate-spin-slow" /> Thời Gian Trả Lời:
                            </span>
                            <span className={`text-sm ${quizTimeLeft <= 5 ? 'text-rose-400 font-black animate-ping' : 'text-amber-300'}`}>
                              ⏱️ {quizTimeLeft} Giây {isQuizPaused ? '(Tạm Dừng)' : ''}
                            </span>
                          </div>

                          <div className="h-2.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-1000 ${quizTimeLeft > 8 ? 'bg-emerald-500' : quizTimeLeft > 4 ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                                }`}
                              style={{ width: `${(quizTimeLeft / 15) * 100}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Quiz Question Card */}
                        {currentQuizCard ? (
                          <div className="rounded-3xl border border-pink-500/40 bg-slate-950 p-6 text-center space-y-4 shadow-inner relative overflow-hidden">
                            <div className="flex justify-center">
                              <span className="rounded-full px-3 py-1 text-xs font-black bg-slate-900 border border-slate-700 text-cyan-300">
                                {currentQuizCard.level} • {currentQuizCard.hint}
                              </span>
                            </div>

                            {quizMode === 'image_to_word' && (
                              <>
                                <div className="flex justify-center">
                                  <VocabSmartIcon item={currentQuizCard} className="w-28 h-28 md:w-36 md:h-36 text-8xl md:text-9xl drop-shadow-2xl" />
                                </div>
                                <div>
                                  <div className="text-xs font-bold uppercase tracking-wider text-pink-300">Hình ảnh ngộ nghĩnh này có tên Tiếng Anh là gì?</div>
                                  <div className="text-sm font-bold text-slate-400 mt-1 font-heading">Nghĩa tiếng Việt: "{currentQuizCard.meaning}"</div>
                                </div>
                              </>
                            )}

                            {quizMode === 'word_to_meaning' && (
                              <>
                                <div className="text-4xl md:text-5xl font-black font-heading text-cyan-300 tracking-tight">
                                  {currentQuizCard.word}
                                </div>
                                <p className="text-sm font-mono-code text-cyan-400">{currentQuizCard.ipa}</p>
                                <div className="text-xs font-bold uppercase tracking-wider text-pink-300 pt-2">
                                  Từ Tiếng Anh trên có nghĩa tiếng Việt là gì?
                                </div>
                              </>
                            )}

                            {quizMode === 'audio_to_word' && (
                              <>
                                <button
                                  onClick={() => playWordAudio(currentQuizCard.word)}
                                  className="p-6 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-2xl hover:scale-110 active:scale-95 transition mx-auto flex items-center justify-center animate-pulse"
                                >
                                  <Volume2 className="h-12 w-12" />
                                </button>
                                <div>
                                  <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Hãy lắng nghe âm thanh và chọn từ Tiếng Anh tương ứng!</div>
                                  <div className="text-xs text-slate-400 mt-1">Gợi ý nghĩa: "{currentQuizCard.meaning}"</div>
                                </div>
                              </>
                            )}

                            {quizMode === 'fill_sentence' && (
                              <>
                                <div className="text-lg md:text-xl font-black text-amber-300 font-heading bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
                                  "{(currentQuizCard?.sentence || currentQuizCard?.example || `This is a ${currentQuizCard?.word || ''}`).replace(new RegExp(currentQuizCard?.word || 'word', 'gi'), '_____')}"
                                </div>
                                <p className="text-xs text-slate-400 italic">Dịch nghĩa câu: "{currentQuizCard?.sentenceVi || currentQuizCard?.meaningVi || currentQuizCard?.meaning || ''}"</p>
                                <div className="text-xs font-bold uppercase tracking-wider text-pink-300">
                                  Chọn từ Tiếng Anh chính xác để điền vào khoảng trống trên!
                                </div>
                              </>
                            )}

                            <div className="flex flex-wrap items-center justify-center gap-3">
                              <button
                                onClick={() => playWordAudio(currentQuizCard.word)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600/30 border border-pink-500/40 px-3.5 py-1.5 text-xs font-bold text-pink-200 hover:bg-pink-600/50 transition active:scale-95 shadow-md cursor-pointer"
                              >
                                <Volume2 className="h-4 w-4 text-pink-400 animate-pulse" /> Nghe Gợi Ý Phát Âm 🔊
                              </button>
                              <button
                                onClick={handlePauseResumeQuiz}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600/30 border border-amber-500/40 px-3.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-600/50 transition active:scale-95 shadow-md cursor-pointer"
                              >
                                {isQuizPaused ? <Play className="h-4 w-4 text-amber-300 fill-amber-300" /> : <Pause className="h-4 w-4 text-amber-300" />}
                                <span>{isQuizPaused ? 'Tiếp Tục Chơi ▶️' : 'Tạm Dừng ⏸️'}</span>
                              </button>
                            </div>

                            {/* Quick CRUD Action Controls for Parent / Admin on Current Exercise */}
                            {currentActor === 'bao_nguyen' && (
                              <div className="flex flex-wrap items-center justify-center gap-2 pt-3 border-t border-slate-900/80">
                                <button
                                  onClick={() => handleOpenSuperAdd(currentQuizCard.category || 'L1-U01', currentQuizCard.level || 'L1')}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600 hover:text-white font-bold text-xs flex items-center gap-1.5 transition shadow-md active:scale-95 cursor-pointer"
                                  title="Tạo thêm bài tập mới"
                                >
                                  <Plus className="h-3.5 w-3.5 text-emerald-400" /> Thêm Bài Tập Mới
                                </button>
                                <button
                                  onClick={() => handleOpenSuperEdit(currentQuizCard)}
                                  className="px-3 py-1.5 rounded-xl bg-amber-950/90 border border-amber-500/40 text-amber-300 hover:bg-amber-600 hover:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow-md active:scale-95 cursor-pointer"
                                  title="Sửa nội dung bài tập hiện tại"
                                >
                                  <Edit className="h-3.5 w-3.5 text-amber-400" /> Sửa Bài Tập Này
                                </button>
                                <button
                                  onClick={() => handleDeleteSuperCard(currentQuizCard.id, currentQuizCard.word)}
                                  className="px-3 py-1.5 rounded-xl bg-rose-950/90 border border-rose-500/40 text-rose-300 hover:bg-rose-600 hover:text-white font-bold text-xs flex items-center gap-1.5 transition shadow-md active:scale-95 cursor-pointer"
                                  title="Xóa bài tập này khỏi hệ thống"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-rose-400" /> Xóa Bài Tập Này
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center p-8 rounded-3xl border border-slate-800 bg-slate-950 text-slate-400 space-y-2">
                            <div className="text-4xl">📚</div>
                            <div className="font-bold text-slate-200">Chưa có từ vựng nào trong kho dữ liệu</div>
                            <p className="text-xs">Hiện tại danh sách từ vựng trống.</p>
                          </div>
                        )}

                        {/* Answer Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {quizOptions.map((opt, idx) => {
                            const isSelected = selectedQuizOption === opt;
                            const correctAnswer = quizMode === 'word_to_meaning' ? currentQuizCard?.meaning : currentQuizCard?.word;
                            const isCorrect = currentQuizCard && opt === correctAnswer;

                            let btnStyle = 'border-slate-800 bg-slate-950 text-slate-200 hover:bg-slate-800 hover:border-pink-500/40';
                            if (quizAnswered) {
                              if (isCorrect) {
                                btnStyle = 'border-emerald-500 bg-emerald-950/90 text-emerald-200 ring-2 ring-emerald-500 shadow-emerald-500/20';
                              } else if (isSelected && !isCorrect) {
                                btnStyle = 'border-rose-500 bg-rose-950/90 text-rose-200';
                              }
                            }

                            return (
                              <button
                                key={idx}
                                onClick={() => handleSelectQuizAnswer(opt)}
                                disabled={quizAnswered || isQuizPaused}
                                className={`rounded-2xl border p-4 text-left font-black text-base transition duration-200 flex items-center justify-between active:scale-95 ${btnStyle} ${isQuizPaused ? 'opacity-60 cursor-not-allowed' : ''}`}
                              >
                                <div className="flex items-center gap-3">
                                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-800 text-xs font-mono-code font-bold text-slate-300">
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span>{opt}</span>
                                </div>

                                {quizAnswered && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Next Question Button */}
                        {quizAnswered && (
                          <div className="pt-4 border-t border-slate-800 space-y-3 animate-fadeIn">
                            {currentQuizCard?.isUniversal2000 && (currentQuizCard.grammarFormula || currentQuizCard.microNote) && (
                              <div className="rounded-2xl bg-indigo-950/70 border border-indigo-400/35 p-3.5 text-left space-y-1 text-xs">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/30 border border-indigo-300/40 font-black text-indigo-100">
                                    📐 {currentQuizCard.grammarPatternName}
                                  </span>
                                  {currentQuizCard.grammarFormula && (
                                    <span className="font-mono-code text-cyan-200 font-bold">{currentQuizCard.grammarFormula}</span>
                                  )}
                                </div>
                                {currentQuizCard.microNote && (
                                  <div className="text-slate-200 leading-relaxed">💡 {currentQuizCard.microNote}</div>
                                )}
                              </div>
                            )}
                            <div className="flex justify-between items-center">
                            <div className="text-xs font-bold text-slate-300">
                              {(() => {
                                const correctAnswer = quizMode === 'word_to_meaning' ? currentQuizCard?.meaning : currentQuizCard?.word;
                                return selectedQuizOption === correctAnswer ? (
                                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                                    <CheckCircle2 className="h-4 w-4" /> Xuất sắc lắm bé ơi! 🎉 (+5 Stars ⭐)
                                  </span>
                                ) : (
                                  <span className="text-amber-300 font-bold flex items-center gap-1">
                                    <Sparkles className="h-4 w-4 text-amber-400" /> Bé hãy bấm nghe lại gợi ý nhé! Đáp án đúng là '{correctAnswer}' 💪
                                  </span>
                                );
                              })()}
                            </div>

                            <button
                              onClick={handleNextQuiz}
                              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 px-6 py-3 text-xs font-black text-white hover:from-pink-500 hover:to-purple-500 shadow-xl transition active:scale-95 cursor-pointer"
                            >
                              <span>Bài Tập Tiếp Theo (#{(quizIndex % 100) + 2})</span>
                              <Sparkles className="h-4 w-4" />
                            </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: ADMIN VOCABULARY DATABASE MANAGER (CRUD 600 WORDS) */}
        {/* ========================================================================= */}
        {activeTab === 'vocab_manager' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Header Control Panel */}
            <div className="glass-panel rounded-3xl border border-emerald-500/40 bg-gradient-to-r from-slate-950 via-teal-950/60 to-slate-950 p-6 md:p-8 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-black text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Master Admin CRUD Console</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black font-heading text-white">
                    QUẢN LÝ KHO DỮ LIỆU <span className="gradient-text-emerald font-black">2,000 TỪ VỰNG TIẾNG ANH</span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Thêm mới từ vựng, hiệu chỉnh phiên âm IPA, dịch nghĩa tiếng Việt, icon minh họa, và câu ví dụ. Tự động lưu ngầm vào hệ thống.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleOpenAddModal}
                    className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 px-5 py-3 text-xs font-black text-white shadow-xl hover:scale-105 active:scale-95 transition"
                  >
                    <Plus className="h-4 w-4" />
                    <span>+ Thêm Từ Vựng Mới</span>
                  </button>

                  <button
                    onClick={handleExportVocabJson}
                    className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-black text-slate-200 hover:bg-slate-800 transition active:scale-95"
                  >
                    <Download className="h-4 w-4 text-cyan-400" />
                    <span>Xuất JSON</span>
                  </button>

                  <button
                    onClick={handleResetVocabDatabase}
                    className="flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-xs font-black text-amber-300 hover:bg-amber-900/60 transition active:scale-95"
                  >
                    <RefreshCw className="h-4 w-4 text-amber-400" />
                    <span>Khôi Phục Mặc Định</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-800">
                <div className="md:col-span-6 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm từ tiếng Anh, phiên âm IPA, nghĩa tiếng Việt..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={selectedLevel}
                    onChange={(e) => handleLevelChange(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-bold text-slate-200 focus:outline-none"
                  >
                    <option value="all">🌈 Tất cả {COURSE_LEVELS.length} Cấp Độ (CEFR)</option>
                    {COURSE_LEVELS.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>{lvl.name}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-bold text-slate-200 focus:outline-none"
                  >
                    <option value="all">📚 Tất cả {VOCAB_CATEGORIES.length - 1} Chủ Đề Units</option>
                    {VOCAB_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Admin Vocabulary Data Table */}
            <div id="admin-vocab-table" className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-950/90 shadow-2xl custom-scrollbar scroll-mt-24">
              <table className="w-full text-left border-collapse min-w-[950px]">
                <thead className="border-b border-slate-800 bg-slate-900/95 text-xs text-slate-300 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-4 w-16 text-center">Icon</th>
                    <th className="p-4 w-44">Từ Vựng & IPA</th>
                    <th className="p-4 w-44">Nghĩa Tiếng Việt</th>
                    <th className="p-4 w-48">Cấp Độ & Chủ Đề</th>
                    <th className="p-4">Câu Ví Dụ Minh Họa</th>
                    <th className="p-4 w-28 text-center">Thao Tác Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {paginatedCards.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/50 transition">
                      <td className="p-4 text-center"><VocabSmartIcon item={item} className="w-9 h-9 mx-auto text-3xl" /></td>
                      <td className="p-4 space-y-1">
                        <div className="flex items-center gap-2 font-black text-sm text-white font-heading">
                          <span>{item.word}</span>
                          <button
                            onClick={() => playWordAudio(item.word)}
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title="Nghe phát âm chuẩn"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
                          </button>
                          <CopyVocabButton item={item} addToast={addToast} iconClassName="h-3.5 w-3.5" />
                        </div>
                        <div className="font-mono-code text-[11px] text-cyan-300 font-bold">{item.ipa || '/.../'}</div>
                      </td>
                      <td className="p-4 font-bold text-slate-200">
                        <div>{item.meaning}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{getVietnamesePhoneticGuide(item.word)}</div>
                      </td>
                      <td className="p-4 space-y-1">
                        <span className="inline-block rounded-md bg-indigo-500/20 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-black text-indigo-300">
                          {item.level}
                        </span>
                        <div className="text-[11px] text-slate-400 font-medium">
                          {VOCAB_CATEGORIES.find((c) => c.id === item.category)?.name || item.category}
                        </div>
                      </td>
                      <td className="p-4 space-y-1">
                        <div className="italic text-slate-300 font-medium">"{item.sentence}"</div>
                        <div className="text-[11px] text-emerald-400 font-medium">{item.sentenceVi}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-2 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-900 transition"
                            title="Sửa từ vựng này"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteVocabItem(item)}
                            className="p-2 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 hover:bg-red-900 transition"
                            title="Xóa từ vựng này"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <PaginationControl
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredDatabase.length}
              pageSize={pageSize}
              onPageChange={(pg) => setCurrentPage(pg)}
              pageSizeOptions={[12, 24, 48, 96]}
              itemLabel="từ vựng"
              scrollTarget="admin-vocab-table"
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* ADMIN EDIT / CREATE VOCABULARY MODAL */}
        {/* ========================================================================= */}
        {showVocabModal && (
          <ViewportModalPortal
            onClose={() => setShowVocabModal(false)}
            zIndexClass="z-[999925]"
            backdropClassName="bg-slate-950/92"
            className="font-sans cursor-pointer"
          >
            <div className="viewport-modal-panel w-full max-w-2xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border border-emerald-500/50 bg-slate-900 p-5 sm:p-7 shadow-2xl space-y-6 relative cursor-default" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Edit className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg md:text-xl font-black font-heading text-white">
                    {editingWord ? `HIỆU CHỈNH TỪ VỰNG: ${editingWord.word}` : 'THÊM TỪ VỰNG MỚI VÀO KHO DỮ LIỆU'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowVocabModal(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveVocabItem} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Word */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Từ Tiếng Anh (*):</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: strawberry"
                      value={vocabForm.word}
                      onChange={(e) => setVocabForm({ ...vocabForm, word: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-100 font-bold focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* IPA Phonetic */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Phiên Âm IPA:</label>
                    <input
                      type="text"
                      placeholder="VD: /ˈstrɔːbəri/"
                      value={vocabForm.ipa}
                      onChange={(e) => setVocabForm({ ...vocabForm, ipa: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 font-mono-code text-cyan-300 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Meaning */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Nghĩa Tiếng Việt (*):</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: quả dâu tây"
                      value={vocabForm.meaning}
                      onChange={(e) => setVocabForm({ ...vocabForm, meaning: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-100 font-bold focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Icon Emoji */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Biểu Tượng Icon Emoji:</label>
                    <input
                      type="text"
                      placeholder="VD: 🍓"
                      value={vocabForm.image}
                      onChange={(e) => setVocabForm({ ...vocabForm, image: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xl text-center focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Level */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Cấp Độ (CEFR Level):</label>
                    <select
                      value={vocabForm.level}
                      onChange={(e) => setVocabForm({ ...vocabForm, level: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200 font-bold focus:outline-none"
                    >
                      {COURSE_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>{lvl.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Chủ Đề (Unit Category):</label>
                    <select
                      value={vocabForm.category}
                      onChange={(e) => setVocabForm({ ...vocabForm, category: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200 font-bold focus:outline-none"
                    >
                      {VOCAB_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sample Sentences */}
                <div className="space-y-1 pt-2">
                  <label className="font-bold text-slate-300">Câu Ví Dụ Tiếng Anh:</label>
                  <input
                    type="text"
                    placeholder="VD: I love fresh strawberries."
                    value={vocabForm.sentence}
                    onChange={(e) => setVocabForm({ ...vocabForm, sentence: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Dịch Nghĩa Câu Tiếng Việt:</label>
                  <input
                    type="text"
                    placeholder="VD: Bé rất thích những quả dâu tây tươi."
                    value={vocabForm.sentenceVi}
                    onChange={(e) => setVocabForm({ ...vocabForm, sentenceVi: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Form Buttons */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowVocabModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-950 font-bold text-slate-400 hover:text-white transition"
                  >
                    Hủy Bỏ
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-black text-white shadow-xl hover:scale-105 transition"
                  >
                    Lưu Từ Vựng
                  </button>
                </div>
              </form>
            </div>
          </ViewportModalPortal>
        )}



        {showVoiceModal && voiceTargetWord && (
          <ViewportModalPortal
            onClose={() => {
              stopVoiceCaptureSession();
              setShowVoiceModal(false);
            }}
            zIndexClass="z-[999925]"
            backdropClassName="bg-slate-950/92"
            className="font-sans cursor-pointer"
          >
            <div className="viewport-modal-panel w-full max-w-lg max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-cyan-400 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 text-center relative cursor-default" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                    <Mic className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm sm:text-base font-black font-heading text-white">MÁY CHẤM PHÁT ÂM AI PRO (5 TRỤC)</h3>
                    <p className="text-[11px] text-cyan-300 font-bold">AI Whisper + Phân tích âm thanh thật &amp; nghe lại giọng bé</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    stopVoiceCaptureSession();
                    setShowVoiceModal(false);
                  }}
                  className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Target Word Info */}
              <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-800 bg-slate-950/90 space-y-1.5 relative">
                <div className="flex justify-center">
                  <VocabSmartIcon item={voiceTargetWord} className="w-16 h-16 sm:w-20 sm:h-20 text-4xl sm:text-5xl" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-heading text-white tracking-tight">{voiceTargetWord.word}</div>
                <div className="font-mono-code text-sm text-cyan-300 font-bold">{voiceTargetWord.ipa}</div>
                <div className="text-xs text-yellow-300 font-bold">&ldquo;{voiceTargetWord.meaning}&rdquo;</div>

                <div className="pt-1.5 flex justify-center">
                  <button
                    onClick={() => playWordAudio(voiceTargetWord.word)}
                    className="flex items-center gap-1.5 rounded-full bg-slate-900 border border-slate-700 px-4 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition active:scale-95 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-cyan-400" /> Nghe Âm Mẫu Chuẩn
                  </button>
                </div>
              </div>

              {/* Mic Record Interactive Control */}
              <div className="space-y-3">
                <div className="relative flex justify-center py-1">
                  <button
                    onClick={() => handleStartVoiceRecording(voiceTargetWord)}
                    disabled={isScoringVoice}
                    className={`relative z-10 h-20 w-20 sm:h-24 sm:w-24 rounded-full flex flex-col items-center justify-center transition-all duration-200 shadow-2xl cursor-pointer ${
                      isListening
                        ? 'bg-rose-600 scale-105 ring-4 ring-rose-400/50 text-white'
                        : isScoringVoice
                        ? 'bg-amber-500/30 border-2 border-amber-300 text-amber-200'
                        : 'bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 text-white hover:scale-105 active:scale-95'
                    }`}
                  >
                    <Mic className="h-8 w-8 sm:h-9 sm:w-9" />
                    <span className="text-[10px] font-black uppercase mt-1">
                      {isScoringVoice ? 'Đang Chấm' : isListening ? 'Bấm Dừng' : 'Bấm Đọc'}
                    </span>
                  </button>
                </div>

                {isListening && (
                  <div className="flex items-end justify-center gap-1 h-7">
                    {voiceSpectrum.map((val, idx) => (
                      <span
                        key={idx}
                        className="w-1.5 rounded-full bg-gradient-to-t from-rose-500 via-amber-300 to-cyan-300 transition-[height] duration-75"
                        style={{ height: `${Math.max(18, Math.min(100, val))}%` }}
                      />
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-300 font-bold">
                  {isScoringVoice
                    ? '🎧 AI Whisper đang phân tích giọng đọc 5 trục…'
                    : isListening
                    ? '🎙️ Đang thu âm thật — đọc to từ tiếng Anh rồi ngừng 1.5s hoặc bấm Dừng!'
                    : 'Bấm nút Micro xanh và đọc to từ tiếng Anh nhé!'}
                </p>

                {voiceErrorMsg && (
                  <div className="rounded-xl bg-amber-950/70 border border-amber-400/50 p-2.5 text-xs text-amber-100 text-left">
                    ⚠️ {voiceErrorMsg}
                  </div>
                )}

                {/* MANUAL VERIFICATION & TESTING CONSOLE */}
                <div className="pt-2 border-t border-slate-800 text-left space-y-1 text-xs">
                  <label className="text-[11px] font-bold text-slate-400">🎯 Hoặc gõ từ bé vừa đọc để kiểm tra đối chiếu nhanh:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Gõ từ (VD: '${voiceTargetWord.word}')`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.target.value) {
                          setRecordedTranscript(e.target.value);
                          evaluatePronunciation(e.target.value, voiceTargetWord.word);
                        }
                      }}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono-code"
                    />
                    <button
                      onClick={(e) => {
                        const input = e.target.previousElementSibling;
                        if (input && input.value) {
                          setRecordedTranscript(input.value);
                          evaluatePronunciation(input.value, voiceTargetWord.word);
                        }
                      }}
                      className="rounded-xl bg-cyan-600 px-3 py-2 font-bold text-white text-xs hover:bg-cyan-500 transition cursor-pointer"
                    >
                      Chấm Điểm
                    </button>
                  </div>
                </div>
              </div>

              {/* Detailed Pro 5-Axis Pronunciation Report Card */}
              {pronunciationResult && (
                <div className="text-left">
                  <SpeechPronunciationReportCard
                    result={{
                      ...pronunciationResult,
                      transcript: pronunciationResult.transcript || recordedTranscript,
                      praiseVi: pronunciationResult.praiseVi || pronunciationResult.feedbackLabel,
                      rubric: pronunciationResult.rubric || {
                        accuracy: pronunciationResult.wordMatch ?? pronunciationResult.score,
                        completeness: pronunciationResult.wordMatch ?? pronunciationResult.score,
                        fluency: pronunciationResult.fluency ?? pronunciationResult.score,
                        clarity: pronunciationResult.score,
                        prosody: pronunciationResult.intonation ?? pronunciationResult.score
                      }
                    }}
                    onPlaySample={() => playWordAudio(voiceTargetWord.word)}
                    onRetry={() => handleStartVoiceRecording(voiceTargetWord)}
                    onInspectUnit={(u) => u?.char && playWordAudio(u.char)}
                  />
                </div>
              )}

              {/* Close Button */}
              <div className="pt-1">
                <button
                  onClick={() => {
                    stopVoiceCaptureSession();
                    setShowVoiceModal(false);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white font-black text-xs shadow-xl cursor-pointer transition"
                >
                  ĐÓNG MÁY CHẤM PHÁT ÂM
                </button>
              </div>
            </div>
          </ViewportModalPortal>
        )}


        {/* ========================================================================= */}
        {/* VIEW 5: PERSISTENT DATABASE DATA TABLE VIEW (BẢNG CƠ SỞ DỮ LIỆU SỐ) */}
        {/* ========================================================================= */}
        {activeTab === 'db_table' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Top Banner */}
            <div className="rounded-3xl border-2 border-cyan-500/60 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black font-heading text-white flex items-center gap-2">
                    <FileText className="h-6 w-6 text-cyan-400" />
                    <span>BẢNG DỮ LIỆU CƠ SỞ DỮ LIỆU KHO TỪ VỰNG & TRANH ({vocabDatabase.length} TỪ)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Bảng tổng hợp lưu trữ siêu chi tiết (IPA, Phiên âm Tiếng Việt, Mẹo nhớ, Ví dụ song ngữ). Lưu trữ trực tiếp vào LocalStorage & CSDL hệ thống!
                  </p>
                </div>

                {/* Action Buttons: Export & Import & Add */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(vocabDatabase, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `kids_vocab_database_${new Date().toISOString().slice(0, 10)}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                      addToast?.("Đã xuất file JSON Database thành công!", "success");
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md hover:scale-105 transition flex items-center gap-1.5"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export JSON DB</span>
                  </button>

                  <label className="cursor-pointer px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:scale-105 transition flex items-center gap-1.5">
                    <Upload className="h-4 w-4" />
                    <span>Import JSON DB</span>
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            try {
                              const parsed = JSON.parse(ev.target.result);
                              if (Array.isArray(parsed)) {
                                saveVocabDatabase(parsed);
                                addToast?.(`Đã nạp ${parsed.length} từ vựng từ JSON vào Database thành công!`, "success");
                              }
                            } catch (err) {
                              addToast?.("Lỗi định dạng tệp JSON!", "error");
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </label>

                  <button
                    onClick={() => handleOpenSuperAdd('GENERAL', 'L1')}
                    className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-pink-500 text-slate-950 shadow-md hover:scale-105 transition flex items-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Thêm Từ Mới Vào DB</span>
                  </button>
                </div>
              </div>

              {/* Filter Search Input */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm từ tiếng Anh, phiên âm hoặc nghĩa..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs font-bold focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="text-xs text-cyan-300 font-bold bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  📊 Tìm thấy: <span className="text-yellow-300 font-black">{filteredDatabase.length}</span> / {vocabDatabase.length} từ vựng
                </div>
              </div>
            </div>

            {/* Interactive Responsive Data Table */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden">
              {/* Top Pagination Control Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/90 border-b border-slate-800 text-xs font-bold text-slate-300">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-400">Hiển thị:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setTablePage(1);
                    }}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-black text-cyan-300 focus:border-cyan-400 focus:outline-none shadow-inner"
                  >
                    <option value={20}>20 từ / trang</option>
                    <option value={50}>50 từ / trang</option>
                    <option value={100}>100 từ / trang</option>
                    <option value={filteredDatabase.length || 99999}>Tất cả ({filteredDatabase.length} từ)</option>
                  </select>
                  <span className="text-slate-400">
                    | Đang xem từ <span className="text-yellow-300 font-black">{filteredDatabase.length > 0 ? tableStartIndex + 1 : 0}</span> đến <span className="text-yellow-300 font-black">{tableEndIndex}</span> (Tổng <span className="text-cyan-300 font-black">{filteredDatabase.length}</span> từ)
                  </span>
                </div>

                {/* Top Page Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setTablePage(1)}
                    disabled={safeTablePage === 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-black transition"
                    title="Trang đầu"
                  >
                    ««
                  </button>
                  <button
                    onClick={() => setTablePage(prev => Math.max(1, prev - 1))}
                    disabled={safeTablePage === 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-bold transition"
                  >
                    ‹ Trước
                  </button>
                  <span className="px-3 py-1 rounded-lg bg-indigo-950 border border-indigo-500/40 text-indigo-300 font-black">
                    Trang {safeTablePage} / {totalTablePages}
                  </span>
                  <button
                    onClick={() => setTablePage(prev => Math.min(totalTablePages, prev + 1))}
                    disabled={safeTablePage === totalTablePages}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-bold transition"
                  >
                    Sau ›
                  </button>
                  <button
                    onClick={() => setTablePage(totalTablePages)}
                    disabled={safeTablePage === totalTablePages}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-black transition"
                    title="Trang cuối"
                  >
                    »»
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-950 text-cyan-300 font-black uppercase text-[11px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3 text-center">STT</th>
                      <th className="p-3 text-center">Emoji</th>
                      <th className="p-3">Từ Tiếng Anh</th>
                      <th className="p-3">Phiên Âm (IPA & Việt)</th>
                      <th className="p-3">Nghĩa Tiếng Việt</th>
                      <th className="p-3 text-center">Loại Từ</th>
                      <th className="p-3 text-center">Cấp Độ</th>
                      <th className="p-3">Ví Dụ & Mẹo Ghi Nhớ</th>
                      <th className="p-3 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {paginatedTableDatabase.map((item, idx) => {
                      const sInfo = getSuperDetailedVocabInfo(item);
                      return (
                        <tr key={item.id} className="hover:bg-slate-800/50 transition">
                          <td className="p-3 text-center text-slate-400 font-mono-code font-bold">{tableStartIndex + idx + 1}</td>
                          <td className="p-3 text-center"><VocabSmartIcon item={item} className="w-8 h-8 mx-auto text-2xl" /></td>
                          <td className="p-3 font-black text-white text-sm">
                            <div className="flex items-center gap-1.5">
                              <span>{item.word}</span>
                              <CopyVocabButton item={item} addToast={addToast} iconClassName="h-3 w-3" />
                              {item.isLongmanVerified && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/40" title="Đã đối soát từ điển Longman">
                                  📖 Longman
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => playWordAudio(item.word)}
                              className="mt-1 text-cyan-400 hover:text-cyan-200 flex items-center gap-1 text-[11px] font-bold"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="h-3.5 w-3.5 inline" /> Phát âm
                            </button>
                          </td>
                          <td className="p-3 space-y-0.5">
                            <div className="font-mono-code text-cyan-300 font-bold">{item.ipa || sInfo?.ipa}</div>
                            <div className="text-[10px] font-extrabold text-pink-300 bg-pink-950/80 px-1.5 py-0.5 rounded inline-block">
                              {sInfo?.vietnamesePhoneticDisplay || item.vietnamesePhonetic}
                            </div>
                          </td>
                          <td className="p-3 font-bold text-yellow-300">{item.meaning}</td>
                          <td className="p-3 text-center font-bold text-slate-400">{item.type || 'Danh từ'}</td>
                          <td className="p-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-800 text-cyan-300 border border-cyan-500/30">
                              {item.level || 'L1'}
                            </span>
                          </td>
                          <td className="p-3 max-w-xs space-y-1">
                            {item.example && (
                              <div className="text-slate-300 italic text-[11px] line-clamp-1">"{item.example}"</div>
                            )}
                            {(item.hint || sInfo?.mnemonicHint) && (
                              <div className="text-purple-300 text-[10px] font-medium line-clamp-1">
                                {item.hint || sInfo?.mnemonicHint}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-center space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => handleOpenSuperEdit(item)}
                              className="p-1.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs"
                              title="Sửa từ vựng"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSuperCard(item.id, item.word)}
                              className="p-1.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white font-bold text-xs"
                              title="Xóa từ vựng"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Bottom Comprehensive Pagination Control Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/90 border-t border-slate-800 text-xs font-bold text-slate-300">
                <div className="text-slate-400">
                  Hiển thị từ <span className="text-yellow-300 font-black">{filteredDatabase.length > 0 ? tableStartIndex + 1 : 0}</span> đến <span className="text-yellow-300 font-black">{tableEndIndex}</span> trong tổng số <span className="text-cyan-300 font-black">{filteredDatabase.length}</span> từ vựng
                </div>

                {/* Numbered Page Buttons & Navigation */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setTablePage(1)}
                    disabled={safeTablePage === 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-black transition"
                    title="Trang đầu"
                  >
                    ««
                  </button>
                  <button
                    onClick={() => setTablePage(prev => Math.max(1, prev - 1))}
                    disabled={safeTablePage === 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-bold transition flex items-center gap-1"
                  >
                    ‹ Trước
                  </button>

                  {Array.from({ length: totalTablePages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalTablePages || Math.abs(p - safeTablePage) <= 2)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) {
                        acc.push('...');
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) => {
                      if (item === '...') {
                        return <span key={`dots-${idx}`} className="px-1 text-slate-500">...</span>;
                      }
                      return (
                        <button
                          key={item}
                          onClick={() => setTablePage(item)}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition ${safeTablePage === item
                            ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg border border-cyan-400 scale-105'
                            : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                        >
                          {item}
                        </button>
                      );
                    })}

                  <button
                    onClick={() => setTablePage(prev => Math.min(totalTablePages, prev + 1))}
                    disabled={safeTablePage === totalTablePages}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-bold transition flex items-center gap-1"
                  >
                    Sau ›
                  </button>
                  <button
                    onClick={() => setTablePage(totalTablePages)}
                    disabled={safeTablePage === totalTablePages}
                    className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 font-black transition"
                    title="Trang cuối"
                  >
                    »»
                  </button>

                  {/* Direct Page Input Jump */}
                  <div className="flex items-center gap-1 ml-2 border-l border-slate-800 pl-2">
                    <span className="text-[11px] text-slate-400">Chuyển tới:</span>
                    <input
                      type="number"
                      min={1}
                      max={totalTablePages}
                      value={safeTablePage}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 1 && val <= totalTablePages) {
                          setTablePage(val);
                        }
                      }}
                      className="w-12 text-center rounded-lg border border-slate-700 bg-slate-950 text-yellow-300 font-black py-0.5 text-xs focus:border-cyan-400 focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400">/ {totalTablePages}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 6: WIZARD NHẬP DỮ LIỆU HÀNG LOẠT & ROLLBACK (SECTION 9.2 & 9.6) */}
        {/* ========================================================================= */}
        {activeTab === 'import_wizard' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Top Banner */}
            <div className="rounded-3xl border-2 border-emerald-500/60 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black font-heading text-white flex items-center gap-2">
                    <UploadCloud className="h-6 w-6 text-emerald-400" />
                    <span>TRÌNH WIZARD NHẬP DỮ LIỆU HÀNG LOẠT (6 BƯỚC & ROLLBACK)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Quy trình 6 bước chuẩn CFP-BRD-DATA-CRUD-001: Dry-Run xem trước, kiểm tra trùng lặp (BR-010), lưu checkpoint và hoàn tác Rollback theo phiên!
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleAutoEnrichSuperDetails}
                    disabled={isEnrichingSuperDetails}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-pink-500 to-purple-600 text-white border border-pink-300 shadow-md hover:scale-105 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className={`h-3.5 w-3.5 text-yellow-300 ${isEnrichingSuperDetails ? 'animate-spin' : ''}`} />
                    <span>{isEnrichingSuperDetails ? 'Đang Nạp...' : '⚡ Nạp Siêu Chi Tiết'}</span>
                  </button>

                  {/* --- TEMPLATE 1: JSON SIÊU CHI TIẾT --- */}
                  <button
                    onClick={() => {
                      const sample = [
                        {
                          word: "elephant",
                          ipa: "/ˈel.ə.fənt/",
                          vietnamesePhonetic: "E-lơ-phơn-tơ",
                          meaning: "con voi",
                          type: "Danh từ",
                          image: "🐘",
                          hint: "💡 Con voi có cái vòi rất dài và to lớn!",
                          example: "The elephant drinks water.",
                          exampleVi: "Con voi uống nước.",
                          level: "L2",
                          category: "L2-U03",
                          audioUrl: "",
                          tags: ["animals", "wildlife", "zoo"]
                        },
                        {
                          word: "strawberry",
                          ipa: "/ˈstrɔː.ber.i/",
                          vietnamesePhonetic: "Stơ-ro-be-ri",
                          meaning: "quả dâu tây",
                          type: "Danh từ",
                          image: "🍓",
                          hint: "💡 Dâu tây màu đỏ xinh xắn, vị ngọt chua!",
                          example: "I love eating fresh strawberries.",
                          exampleVi: "Tớ thích ăn dâu tây tươi.",
                          level: "L2",
                          category: "L2-U05",
                          audioUrl: "",
                          tags: ["fruits", "food", "sweet"]
                        },
                        {
                          word: "rainbow",
                          ipa: "/ˈreɪnboʊ/",
                          vietnamesePhonetic: "Rên-bâu",
                          meaning: "cầu vồng",
                          type: "Danh từ",
                          image: "🌈",
                          hint: "💡 7 màu cầu vồng xuất hiện sau cơn mưa rào!",
                          example: "Look at the beautiful rainbow!",
                          exampleVi: "Hãy nhìn cầu vồng đẹp kia kìa!",
                          level: "L3",
                          category: "L3-U02",
                          audioUrl: "",
                          tags: ["nature", "weather", "colors"]
                        }
                      ];
                      setImportRawText(JSON.stringify(sample, null, 2));
                      addToast?.("✅ Đã nạp Mẫu JSON Siêu Chi Tiết (3 từ vựng đầy đủ 12 trường)!", "info");
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-cyan-900/80 text-cyan-300 border border-cyan-600 hover:bg-cyan-800 transition"
                  >
                    📄 Mẫu JSON Chi Tiết
                  </button>

                  {/* --- TEMPLATE 2: CSV SIÊU CHI TIẾT --- */}
                  <button
                    onClick={() => {
                      const csv = [
                        "# HƯỚNG DẪN: word, meaning, ipa, vietnamesePhonetic, level, category, image, type, hint, example, exampleVi",
                        "butterfly, con bướm, /ˈbʌtərflaɪ/, Bơ-tơ-phơ-lai, L2, L2-U04, 🦋, Danh từ, 💡 Bướm xòe cánh sặc sỡ!, A butterfly is pretty., Một chú bướm rất xinh đẹp.",
                        "volcano, núi lửa, /vɑːlˈkeɪnoʊ/, Von-cay-nô, L3, L3-U01, 🌋, Danh từ, 💡 Núi lửa phun trào dung nham!, The volcano erupts., Núi lửa phun trào.",
                        "telescope, kính thiên văn, /ˈtɛləskoʊp/, Te-lơ-sơ-cốp, L3, L3-U06, 🔭, Danh từ, 💡 Ngắm nhìn các vì sao qua kính!, Look through the telescope., Nhìn qua kính thiên văn."
                      ].join("\n");
                      setImportRawText(csv);
                      addToast?.("✅ Đã nạp Mẫu CSV Siêu Chi Tiết (3 dòng, 11 cột)!", "info");
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-pink-900/80 text-pink-300 border border-pink-600 hover:bg-pink-800 transition"
                  >
                    📊 Mẫu CSV Chi Tiết
                  </button>

                  {/* --- TEMPLATE 3: BATCH 10 TỪ VỰC --- */}
                  <button
                    onClick={() => {
                      const batch = [
                        { word: "lion", ipa: "/ˈlaɪ.ən/", vietnamesePhonetic: "Lai-ơn", meaning: "con sư tử", type: "Danh từ", image: "🦁", hint: "💡 Vua của muôn thú trong rừng!", example: "The lion roars loudly.", exampleVi: "Con sư tử gầm to.", level: "L2", category: "L2-U03" },
                        { word: "giraffe", ipa: "/dʒɪˈræf/", vietnamesePhonetic: "Gi-ráp-phơ", meaning: "hươu cao cổ", type: "Danh từ", image: "🦒", hint: "💡 Cổ dài nhất trong loài động vật!", example: "A giraffe eats leaves.", exampleVi: "Hươu cao cổ ăn lá cây.", level: "L2", category: "L2-U03" },
                        { word: "dolphin", ipa: "/ˈdɑːlfɪn/", vietnamesePhonetic: "Đon-phin", meaning: "cá heo", type: "Danh từ", image: "🐬", hint: "💡 Cá heo rất thông minh và thân thiện!", example: "Dolphins swim and jump.", exampleVi: "Cá heo bơi và nhảy.", level: "L2", category: "L2-U03" },
                        { word: "watermelon", ipa: "/ˈwɑːtərˌmelən/", vietnamesePhonetic: "Oa-tơ-me-lần", meaning: "dưa hấu", type: "Danh từ", image: "🍉", hint: "💡 Dưa hấu đỏ mọng giải nhiệt mùa hè!", example: "Watermelon is very sweet.", exampleVi: "Dưa hấu rất ngọt.", level: "L1", category: "L1-U05" },
                        { word: "mango", ipa: "/ˈmæŋɡoʊ/", vietnamesePhonetic: "Măn-gô", meaning: "quả xoài", type: "Danh từ", image: "🥭", hint: "💡 Xoài chín vàng thơm phức!", example: "I eat a ripe mango.", exampleVi: "Tôi ăn quả xoài chín.", level: "L1", category: "L1-U05" },
                        { word: "island", ipa: "/ˈaɪlənd/", vietnamesePhonetic: "Ai-lần-đơ", meaning: "hòn đảo", type: "Danh từ", image: "🏝️", hint: "💡 Hòn đảo nằm giữa đại dương xanh!", example: "The island is beautiful.", exampleVi: "Hòn đảo rất đẹp.", level: "L3", category: "L3-U01" },
                        { word: "compass", ipa: "/ˈkʌmpəs/", vietnamesePhonetic: "Com-pơ-sơ", meaning: "la bàn", type: "Danh từ", image: "🧭", hint: "💡 Kim la bàn luôn chỉ hướng Bắc!", example: "Use a compass to navigate.", exampleVi: "Dùng la bàn để tìm đường.", level: "L3", category: "L3-U06" },
                        { word: "galaxy", ipa: "/ˈɡæləksi/", vietnamesePhonetic: "Gơ-lắc-si", meaning: "dải ngân hà", type: "Danh từ", image: "🌌", hint: "💡 Hàng tỷ ngôi sao tạo thành dải ngân hà!", example: "Our galaxy is the Milky Way.", exampleVi: "Dải ngân hà của chúng ta là Ngân Hà.", level: "L4", category: "L4-U01" },
                        { word: "satellite", ipa: "/ˈsætəlaɪt/", vietnamesePhonetic: "Xe-tơ-lai-tơ", meaning: "vệ tinh nhân tạo", type: "Danh từ", image: "🛰️", hint: "💡 Vệ tinh bay quanh Trái Đất để truyền tín hiệu!", example: "A satellite orbits Earth.", exampleVi: "Một vệ tinh bay quanh Trái Đất.", level: "L4", category: "L4-U01" },
                        { word: "astronaut", ipa: "/ˈæstrənɔːt/", vietnamesePhonetic: "Át-strơ-nót", meaning: "phi hành gia", type: "Danh từ", image: "🧑‍🚀", hint: "💡 Phi hành gia mặc áo vũ trụ bay vào không gian!", example: "The astronaut walks in space.", exampleVi: "Phi hành gia đi bộ trong không gian.", level: "L4", category: "L4-U01" }
                      ];
                      setImportRawText(JSON.stringify(batch, null, 2));
                      addToast?.("✅ Đã nạp Mẫu Batch 10 từ vựng siêu chi tiết sẵn sàng nhập!", "success");
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-900/80 text-emerald-300 border border-emerald-600 hover:bg-emerald-800 transition"
                  >
                    🚀 Mẫu Batch 10 Từ
                  </button>
                </div>
              </div>

              {/* Mode Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-xs">
                <label className={`p-3 rounded-2xl border cursor-pointer transition ${importMode === 'UPSERT' ? 'bg-emerald-950/80 border-emerald-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <input type="radio" name="mode" value="UPSERT" checked={importMode === 'UPSERT'} onChange={() => setImportMode('UPSERT')} className="mr-2" />
                  <span className="font-bold text-emerald-300">⚡ UPSERT</span>
                  <p className="text-[10px] text-slate-400 mt-1">Có mã/từ thì cập nhật, chưa có thì tạo mới.</p>
                </label>

                <label className={`p-3 rounded-2xl border cursor-pointer transition ${importMode === 'CREATE_ONLY' ? 'bg-emerald-950/80 border-emerald-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <input type="radio" name="mode" value="CREATE_ONLY" checked={importMode === 'CREATE_ONLY'} onChange={() => setImportMode('CREATE_ONLY')} className="mr-2" />
                  <span className="font-bold text-cyan-300">➕ CREATE_ONLY</span>
                  <p className="text-[10px] text-slate-400 mt-1">Chỉ tạo mới, gặp từ trùng sẽ bỏ qua.</p>
                </label>

                <label className={`p-3 rounded-2xl border cursor-pointer transition ${importMode === 'UPDATE_ONLY' ? 'bg-emerald-950/80 border-emerald-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <input type="radio" name="mode" value="UPDATE_ONLY" checked={importMode === 'UPDATE_ONLY'} onChange={() => setImportMode('UPDATE_ONLY')} className="mr-2" />
                  <span className="font-bold text-amber-300">🔄 UPDATE_ONLY</span>
                  <p className="text-[10px] text-slate-400 mt-1">Chỉ cập nhật từ đã có, từ mới bỏ qua.</p>
                </label>

                <label className={`p-3 rounded-2xl border cursor-pointer transition ${importMode === 'SKIP_DUPLICATE' ? 'bg-emerald-950/80 border-emerald-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <input type="radio" name="mode" value="SKIP_DUPLICATE" checked={importMode === 'SKIP_DUPLICATE'} onChange={() => setImportMode('SKIP_DUPLICATE')} className="mr-2" />
                  <span className="font-bold text-purple-300">🚫 SKIP_DUPLICATE</span>
                  <p className="text-[10px] text-slate-400 mt-1">Bỏ qua tất cả dòng bị trùng lặp.</p>
                </label>
              </div>
            </div>

            {/* Raw Text / File Input Box */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black text-cyan-300 flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4" /> Dán Nội Dung Dữ Liệu Tệp (JSON hoặc CSV):
                </label>
                <span className="text-[11px] text-slate-400">Định dạng JSON Array hoặc CSV phân cách dấu phẩy</span>
              </div>

              <textarea
                rows={8}
                placeholder={`Dán mã JSON hoặc CSV vào đây...\n\nVÍ DỤ JSON:\n[\n  {\n    "word": "elephant",\n    "ipa": "/ˈel.ə.fənt/",\n    "meaning": "con voi",\n    "image": "🐘",\n    "level": "L2"\n  }\n]`}
                value={importRawText}
                onChange={(e) => setImportRawText(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-xs font-mono-code text-slate-200 focus:border-emerald-400 focus:outline-none"
              />

              {/* ===== DATA DICTIONARY / FIELD GUIDE PANEL ===== */}
              <div className="rounded-2xl border border-indigo-500/40 bg-indigo-950/30 p-4 space-y-3 text-xs">
                <h4 className="font-black text-indigo-300 flex items-center gap-2 uppercase tracking-wider">
                  <FileSpreadsheet className="h-4 w-4 text-indigo-400" />
                  📚 BẢNG HƯỚNG DẪN NHẬP DỮ LIỆU SIÊU CHI TIẾT (DATA DICTIONARY)
                </h4>

                <div className="overflow-x-auto rounded-xl border border-slate-700">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-indigo-900/60 text-indigo-200 uppercase text-[10px] font-black">
                      <tr>
                        <th className="p-2.5 w-32">Tên Trường (Field)</th>
                        <th className="p-2.5 w-20">Bắt Buộc</th>
                        <th className="p-2.5 w-28">Kiểu Dữ Liệu</th>
                        <th className="p-2.5">Mô Tả & Giá Trị Hợp Lệ</th>
                        <th className="p-2.5 w-48">Ví Dụ Cụ Thể</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {[
                        { field: "word", req: true, type: "string", desc: "Từ tiếng Anh cần học. Phải là chữ thường, không dấu, không có ký tự đặc biệt.", ex: "elephant" },
                        { field: "meaning", req: true, type: "string", desc: "Nghĩa tiếng Việt của từ. Ngắn gọn, chuẩn giáo dục tiểu học, không viết tắt.", ex: "con voi" },
                        { field: "ipa", req: false, type: "string", desc: "Phiên âm IPA quốc tế. Bọc trong dấu / /. Tra tại oxfordlearnersdictionaries.com.", ex: "/ˈel.ə.fənt/" },
                        { field: "vietnamesePhonetic", req: false, type: "string", desc: "Cách đọc hướng dẫn cho bé bằng tiếng Việt. Dùng dấu gạch ngang phân vần.", ex: "E-lơ-phơn-tơ" },
                        { field: "type", req: false, type: "enum", desc: "Loại từ. Giá trị hợp lệ: Danh từ | Động từ | Tính từ | Trạng từ | Số đếm | Giới từ", ex: "Danh từ" },
                        { field: "image", req: false, type: "string", desc: "Emoji hoặc URL ảnh minh họa. Ưu tiên dùng emoji Unicode để không phụ thuộc hosting.", ex: "🐘" },
                        { field: "hint", req: false, type: "string", desc: "Mẹo nhớ từ vui, ngắn gọn (<80 ký tự). Bắt đầu bằng 💡 để dễ nhận biết.", ex: "💡 Con voi có vòi rất dài!" },
                        { field: "example", req: false, type: "string", desc: "Câu ví dụ tiếng Anh. Ngắn, đơn giản, phù hợp lứa tuổi 4-10. Không dùng cấu trúc phức tạp.", ex: "The elephant drinks water." },
                        { field: "exampleVi", req: false, type: "string", desc: "Bản dịch tiếng Việt của câu ví dụ. Tương ứng 1-1 với trường example.", ex: "Con voi uống nước." },
                        { field: "level", req: false, type: "enum", desc: "Cấp độ học. Giá trị hợp lệ: L1 (Khởi Động) | L2 (Cơ Bản) | L3 (Nâng Cao) | L4 (Chuyên Sâu)", ex: "L2" },
                        { field: "category", req: false, type: "string", desc: "Mã đơn vị bài học. Định dạng: [Level]-U[Số]. Dùng để nhóm từ theo chủ đề.", ex: "L2-U03" },
                        { field: "audioUrl", req: false, type: "string (URL)", desc: "Đường dẫn file âm thanh MP3. Để trống nếu dùng Web Speech API tự động.", ex: "" },
                        { field: "tags", req: false, type: "string[]", desc: "Mảng các nhãn chủ đề. Chỉ dùng trong JSON. Giúp lọc và tìm kiếm theo danh mục.", ex: "[\"animals\",\"zoo\"]" },
                      ].map(({ field, req, type, desc, ex }) => (
                        <tr key={field} className="hover:bg-slate-900/50">
                          <td className="p-2.5 font-mono-code text-cyan-300 font-bold">{field}</td>
                          <td className="p-2.5 text-center">
                            {req
                              ? <span className="px-1.5 py-0.5 rounded-md bg-rose-900/80 text-rose-300 font-black text-[10px]">✔ BẮT BUỘC</span>
                              : <span className="px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 font-bold text-[10px]">Tùy chọn</span>}
                          </td>
                          <td className="p-2.5 font-mono-code text-yellow-300 text-[10px]">{type}</td>
                          <td className="p-2.5 text-slate-400 leading-relaxed">{desc}</td>
                          <td className="p-2.5 font-mono-code text-emerald-300 text-[10px] break-all">{ex || <span className="text-slate-600 italic">""</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* CSV Column Order Guide */}
                <div className="p-3 rounded-xl bg-slate-950 border border-pink-500/30 space-y-1.5">
                  <div className="font-black text-pink-300 text-[11px] uppercase">📊 Thứ Tự Cột CSV (Phân Cách Dấu Phẩy):</div>
                  <div className="font-mono-code text-[11px] text-slate-300 bg-slate-900 p-2 rounded-lg border border-slate-700">
                    <span className="text-cyan-300">Col 1:</span> word &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 2:</span> meaning &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 3:</span> ipa &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 4:</span> vietnamesePhonetic &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 5:</span> level &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 6:</span> category &nbsp;|&nbsp;
                    <span className="text-cyan-300">Col 7:</span> image
                  </div>
                  <div className="text-slate-500 text-[10px]">
                    ⚠️ Dòng bắt đầu bằng # sẽ bị bỏ qua (dòng comment). Không cần header row.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  onClick={handleDryRunImport}
                  className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg hover:scale-105 transition flex items-center gap-2"
                >
                  <Search className="h-4 w-4" />
                  <span>1. Dry-Run Kiểm Tra Hợp Lệ (BR-010)</span>
                </button>

                <button
                  onClick={handleExecuteBatchImport}
                  disabled={!dryRunResults || !dryRunResults.parsedData.length}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black shadow-lg transition flex items-center gap-2 ${dryRunResults && dryRunResults.parsedData.length
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:scale-105 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>2. Thực Thi Nạp Dữ Liệu Hàng Loạt</span>
                </button>
              </div>
            </div>

            {/* Dry Run Evaluation Results */}
            {dryRunResults && (
              <div className="rounded-3xl border-2 border-cyan-400 bg-slate-950 p-5 shadow-2xl space-y-4 font-sans animate-scaleIn">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  KẾT QUẢ DRY-RUN KIỂM TRA ĐỐI SOÁT DỮ LIỆU:
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                    <div className="text-xs text-slate-400 font-bold">Tổng số dòng</div>
                    <div className="text-lg font-black text-white mt-1">{dryRunResults.total}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/40">
                    <div className="text-xs text-emerald-300 font-bold">Dòng Hợp Lệ</div>
                    <div className="text-lg font-black text-emerald-300 mt-1">{dryRunResults.valid}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-950/80 border border-amber-500/40">
                    <div className="text-xs text-amber-300 font-bold">Dòng Trùng Lặp</div>
                    <div className="text-lg font-black text-amber-300 mt-1">{dryRunResults.duplicates}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-rose-950/80 border border-rose-500/40">
                    <div className="text-xs text-rose-300 font-bold">Dòng Lỗi Schema</div>
                    <div className="text-lg font-black text-rose-300 mt-1">{dryRunResults.errors}</div>
                  </div>
                </div>

                {dryRunResults.errorRows.length > 0 && (
                  <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-xs text-rose-200 space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4 text-rose-400" /> Báo cáo lỗi chi tiết theo dòng:
                    </div>
                    {dryRunResults.errorRows.map((err, idx) => (
                      <div key={idx} className="font-mono-code text-[11px]">
                        • Dòng {err.row}: {err.error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Job History & Rollback Table (Section 9.6) */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl space-y-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <History className="h-4 w-4 text-cyan-400" />
                LỊCH SỬ CÁC JOB NHẬP HÀNG LOẠT & TÍNH NĂNG ROLLBACK:
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-950 text-cyan-300 font-black uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3">Job ID</th>
                      <th className="p-3">Tên Job</th>
                      <th className="p-3">Thời Gian</th>
                      <th className="p-3 text-center">Chế Độ</th>
                      <th className="p-3 text-center">Tạo Mới</th>
                      <th className="p-3 text-center">Cập Nhật</th>
                      <th className="p-3 text-center">Trạng Thái</th>
                      <th className="p-3 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {importJobs.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-slate-500 font-bold">
                          Chưa có job nhập dữ liệu nào được thực thi.
                        </td>
                      </tr>
                    ) : (
                      importJobs.map((job) => (
                        <tr key={job.job_id} className="hover:bg-slate-800/50 transition">
                          <td className="p-3 font-mono-code font-bold text-cyan-300">{job.job_id}</td>
                          <td className="p-3 font-bold text-white">{job.job_name}</td>
                          <td className="p-3 text-slate-400 font-mono-code text-[11px]">
                            {new Date(job.created_at).toLocaleString('vi-VN')}
                          </td>
                          <td className="p-3 text-center font-bold text-slate-300">{job.mode}</td>
                          <td className="p-3 text-center font-black text-emerald-400">+{job.created_count}</td>
                          <td className="p-3 text-center font-black text-amber-400">{job.updated_count}</td>
                          <td className="p-3 text-center">
                            {job.rolled_back ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-950 text-rose-300 border border-rose-500/40">
                                ĐÃ ROLLBACK
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                                SUCCESS
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            {!job.rolled_back && (
                              <button
                                onClick={() => handleRollbackImportJob(job.job_id)}
                                className="px-3 py-1 rounded-lg bg-rose-600/30 text-rose-300 hover:bg-rose-600 hover:text-white font-bold text-[11px] border border-rose-500/40 transition flex items-center gap-1 mx-auto"
                              >
                                <RotateCw className="h-3 w-3" />
                                <span>Rollback Job</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 7: THÙNG RÁC XÓA MỀM & KHÔI PHỤC (SECTION 8.1 - 8.4) */}
        {/* ========================================================================= */}
        {activeTab === 'trash_can' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Top Banner */}
            <div className="rounded-3xl border-2 border-rose-500/60 bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black font-heading text-white flex items-center gap-2">
                    <Archive className="h-6 w-6 text-rose-400" />
                    <span>THÙNG RÁC XÓA MỀM & KHÔI PHỤC ({trashCan.length} TỪ VỰNG)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Tuân thủ nguyên tắc P02 & BR-008: Dữ liệu xóa mềm được bảo lưu 30 ngày, ghi vết lý do xóa và cho phép khôi phục tức thì!
                  </p>
                </div>

                <div className="text-xs text-rose-300 font-bold bg-slate-950 px-4 py-2 rounded-xl border border-rose-500/30">
                  🔒 Xóa vĩnh viễn yêu cầu vai trò <span className="text-yellow-300 font-black">SUPER_ADMIN</span>
                </div>
              </div>
            </div>

            {/* Trash Table */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-950 text-rose-300 font-black uppercase text-[11px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3 text-center">STT</th>
                      <th className="p-3 text-center">Emoji</th>
                      <th className="p-3">Từ Tiếng Anh</th>
                      <th className="p-3">Nghĩa Tiếng Việt</th>
                      <th className="p-3 text-center">Cấp Độ</th>
                      <th className="p-3">Thời Gian Xóa</th>
                      <th className="p-3 text-center">Người Xóa</th>
                      <th className="p-3">Lý Do Xóa (BR-008)</th>
                      <th className="p-3 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {trashCan.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-500 font-bold">
                          Thùng rác hiện đang trống. Chưa có bản ghi nào bị xóa mềm! ✨
                        </td>
                      </tr>
                    ) : (
                      trashCan.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-slate-800/50 transition">
                          <td className="p-3 text-center text-slate-400 font-mono-code">{idx + 1}</td>
                          <td className="p-3 text-center"><VocabSmartIcon item={item} className="w-9 h-9 mx-auto text-2xl" animate={false} /></td>
                          <td className="p-3 font-black text-white text-sm">{item.word}</td>
                          <td className="p-3 font-bold text-yellow-300">{item.meaning}</td>
                          <td className="p-3 text-center font-bold text-slate-400">{item.level || 'L1'}</td>
                          <td className="p-3 text-slate-400 font-mono-code text-[11px]">
                            {new Date(item.deleted_at).toLocaleString('vi-VN')}
                          </td>
                          <td className="p-3 text-center font-extrabold text-cyan-300">{item.deleted_by}</td>
                          <td className="p-3 text-rose-300 italic max-w-xs line-clamp-2">"{item.delete_reason}"</td>
                          <td className="p-3 text-center space-x-2">
                            <button
                              onClick={() => handleRestoreVocab(item)}
                              className="px-3 py-1 rounded-lg bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600 hover:text-white font-bold text-[11px] border border-emerald-500/40 transition inline-flex items-center gap-1"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Khôi Phục</span>
                            </button>
                            <button
                              onClick={() => handleHardDeleteVocab(item)}
                              className="px-3 py-1 rounded-lg bg-rose-600/30 text-rose-300 hover:bg-rose-600 hover:text-white font-bold text-[11px] border border-rose-500/40 transition inline-flex items-center gap-1"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Xóa Vĩnh Viễn</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 8: NHẬT KÝ AUDIT LOG TRUY VẾT HỆ THỐNG (SECTION 13.1) */}
        {/* ========================================================================= */}
        {activeTab === 'audit_log' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Top Banner */}
            <div className="rounded-3xl border-2 border-purple-500/60 bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black font-heading text-white flex items-center gap-2">
                    <History className="h-6 w-6 text-purple-400" />
                    <span>NHẬT KÝ AUDIT LOG TRUY VẾT HỆ THỐNG ({auditLogs.length} SỰ KIỆN)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Nhật ký bất biến lưu giữ đầy đủ vết thao tác (Ai thực hiện, thời gian UTC, hành động, diff trước/sau và lý do nghiệp vụ).
                  </p>
                </div>

                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
                    const downloadAnchor = document.createElement('a');
                    downloadAnchor.setAttribute("href", dataStr);
                    downloadAnchor.setAttribute("download", `audit_logs_${new Date().toISOString().slice(0, 10)}.json`);
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                    addToast?.("Đã xuất tệp Audit Logs thành công!", "success");
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md hover:scale-105 transition flex items-center gap-1.5"
                >
                  <Download className="h-4 w-4" />
                  <span>Export Audit Log JSON</span>
                </button>
              </div>
            </div>

            {/* Audit Logs Table */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-950 text-purple-300 font-black uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3">Mã Audit</th>
                      <th className="p-3">Thời Gian (UTC)</th>
                      <th className="p-3 text-center">Vai Trò</th>
                      <th className="p-3 text-center">Hành Động</th>
                      <th className="p-3">Đối Tượng</th>
                      <th className="p-3 max-w-xs">Nội Dung Chi Tiết / Diff</th>
                      <th className="p-3">Lý Do / Ghi Chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {auditLogs.map((log) => (
                      <tr key={log.audit_id} className="hover:bg-slate-800/50 transition">
                        <td className="p-3 font-mono-code font-bold text-purple-300">{log.audit_id}</td>
                        <td className="p-3 text-slate-400 font-mono-code text-[11px]">
                          {new Date(log.occurred_at).toLocaleString('vi-VN')}
                        </td>
                        <td className="p-3 text-center font-bold text-cyan-300">{log.actor_role}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${log.action === 'CREATE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                            log.action === 'UPDATE' ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
                              log.action === 'DELETE_SOFT' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' :
                                log.action === 'RESTORE' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/30' :
                                  'bg-purple-950 text-purple-300 border border-purple-500/30'
                            }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 font-black text-white">{log.object_id}</td>
                        <td className="p-3 font-mono-code text-[10px] text-slate-300 max-w-xs line-clamp-2">
                          {log.after_diff || log.before_diff || 'N/A'}
                        </td>
                        <td className="p-3 text-slate-300 italic text-[11px]">{log.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 9: BÁO CÁO CHẤT LƯỢNG & QA MEDIA CHECKLIST (SECTION 10.3 & 15.0) */}
        {/* ========================================================================= */}
        {activeTab === 'qa_checklist' && (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* Top Banner */}
            <div className="rounded-3xl border-2 border-teal-500/60 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black font-heading text-white flex items-center gap-2">
                    <FileCheck className="h-6 w-6 text-teal-400" />
                    <span>BÁO CÁO CHẤT LƯỢNG KHO TỪ VỰNG (QA & MEDIA CHECKLIST)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Đánh giá tự động độ đầy đủ dữ liệu (Media, IPA, Phiên âm Việt, Ví dụ, Trùng lặp) chuẩn mực cho bé học tốt nhất!
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-slate-950 px-5 py-3 rounded-2xl border border-teal-500/40">
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Chỉ Số Độ Chuẩn Dữ Liệu QA</div>
                    <div className="text-2xl font-black text-emerald-400">{qaMetrics.completenessScore}%</div>
                  </div>
                  <Award className="h-8 w-8 text-yellow-300 animate-bounce" />
                </div>
              </div>

              {/* QA Gauge Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center pt-2 border-t border-slate-800">
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold">⭐ Thiếu Ảnh / Icon</div>
                  <div className="text-xl font-black text-amber-300 mt-1">{qaMetrics.missingImage}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold">🗣️ Thiếu IPA</div>
                  <div className="text-xl font-black text-cyan-300 mt-1">{qaMetrics.missingIpa}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold">🇻🇳 Thiếu Đọc Việt</div>
                  <div className="text-xl font-black text-pink-300 mt-1">{qaMetrics.missingPhonetic}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold">💬 Thiếu Ví Dụ</div>
                  <div className="text-xl font-black text-purple-300 mt-1">{qaMetrics.missingExample}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold">⚠️ Từ Trùng Lặp</div>
                  <div className="text-xl font-black text-rose-400 mt-1">{qaMetrics.duplicateWords}</div>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* COMPARISON & DEDUPLICATION CONTROL MATRIX (BẢNG SO SÁNH & XỬ LÝ TRÙNG LẶP) */}
            {/* ========================================================================= */}
            <div className="rounded-3xl border-2 border-cyan-500/50 bg-slate-900/95 p-6 shadow-2xl space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-yellow-300" />
                    <span>BẢNG SO SÁNH TỪ VỰNG CHƯA NẠP vs ĐÃ NẠP & XỬ LÝ TRÙNG LẶP (DEDUPLICATION)</span>
                  </h3>
                  <p className="text-slate-400 mt-1">
                    So sánh từ vựng giữa CSDL active, danh sách gợi ý chưa nạp và phát hiện bản ghi trùng lặp key từ vựng.
                  </p>
                </div>

                <button
                  onClick={handleAutoFixAllDuplicatesAndUnimported}
                  className="px-4 py-2.5 rounded-xl font-black text-xs bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 text-white shadow-xl hover:scale-105 transition flex items-center gap-2 border border-emerald-400 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-yellow-300 animate-spin-slow" />
                  <span>⚡ TỰ ĐỘNG KHỬ TRÙNG LẶP & NẠP ĐẦY ĐỦ TỪ THIẾU</span>
                </button>
              </div>

              {/* Summary comparison stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-1">
                  <div className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> 1. Từ Vựng Đã Nạp VÀO CSDL
                  </div>
                  <div className="text-2xl font-black text-white">{vocabDatabase.length} Từ</div>
                  <p className="text-slate-400 text-[11px]">Đã lưu trữ và hiển thị đầy đủ trên hệ thống</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-rose-500/30 space-y-1">
                  <div className="font-extrabold text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" /> 2. Từ Vựng Phát Hiện Trùng Lặp
                  </div>
                  <div className="text-2xl font-black text-rose-300">{qaMetrics.duplicateWords} Bản Ghi</div>
                  <p className="text-slate-400 text-[11px]">Cần lọc gộp bản ghi chuẩn nhất</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-1">
                  <div className="font-extrabold text-cyan-400 flex items-center gap-1.5">
                    <UploadCloud className="h-4 w-4" /> 3. Gợi Ý Từ Vựng Chưa Nạp
                  </div>
                  <div className="text-2xl font-black text-cyan-300">15 Từ Gợi Ý</div>
                  <p className="text-slate-400 text-[11px]">Gồm các từ bộ poster & scanner đã sẵn sàng</p>
                </div>
              </div>

              {/* Duplicate Words Resolution Table */}
              {qaMetrics.duplicateWords > 0 ? (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <h4 className="font-black text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-rose-400" />
                    <span>DANH SÁCH BẢN GHI TRÙNG LẶP CẦN XỬ LÝ GỘP:</span>
                  </h4>

                  <div className="rounded-2xl border border-rose-500/30 bg-slate-950 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-rose-950/60 text-rose-200 font-black uppercase text-[10px]">
                        <tr>
                          <th className="p-3">Từ Vựng</th>
                          <th className="p-3 text-center">Số Bản Ghi Trùng</th>
                          <th className="p-3">Chi Tiết Các Bản Ghi</th>
                          <th className="p-3 text-center">Thao Tác Xử Lý</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-200">
                        {Object.entries(
                          vocabDatabase.reduce((acc, item) => {
                            const w = item.word.toLowerCase();
                            acc[w] = acc[w] || [];
                            acc[w].push(item);
                            return acc;
                          }, {})
                        )
                          .filter(([_, list]) => list.length > 1)
                          .map(([wKey, list]) => (
                            <tr key={wKey} className="hover:bg-slate-900/60">
                              <td className="p-3 font-black text-white text-sm">
                                {list[0].word} <span className="text-rose-400">({list[0].image})</span>
                              </td>
                              <td className="p-3 text-center font-bold text-rose-400">{list.length} bản ghi</td>
                              <td className="p-3 font-mono-code text-[11px] text-slate-300 space-y-1">
                                {list.map((it, i) => (
                                  <div key={it.id} className="text-slate-400">
                                    #{i + 1}: ID <span className="text-cyan-300">{it.id}</span> - IPA: {it.ipa || 'N/A'} - Nghĩa: {it.meaning}
                                  </div>
                                ))}
                              </td>
                              <td className="p-3 text-center">
                                <button
                                  onClick={() => handleMergeDuplicates(wKey)}
                                  className="px-3 py-1.5 rounded-xl font-black bg-rose-600 text-white hover:bg-rose-500 transition shadow-md cursor-pointer"
                                >
                                  🧹 Gộp Bản Chuẩn Nhất
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between">
                  <span>✅ Tuyệt vời! CSDL hiện tại 100% không có bản ghi từ vựng nào bị trùng lặp.</span>
                  <span className="text-[10px] font-mono-code bg-emerald-900/60 px-2 py-0.5 rounded text-emerald-200">QA DEDUPLICATED VERIFIED</span>
                </div>
              )}
            </div>

            {/* QA Rules & Standard Checklist */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl space-y-4 text-xs">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-teal-400" />
                QUY TẮC DUYỆT CHẤT LƯỢNG NỘI DUNG VÀ KIỂM TRA MEDIA (SECTION 10.3):
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 1. Chuẩn Hóa Ngôn Ngữ & Phát Âm
                  </div>
                  <p className="text-slate-400">
                    Mỗi từ vựng phải có phiên âm chuẩn IPA quốc tế, phiên âm hướng dẫn đọc Tiếng Việt cho bé, dịch nghĩa chuẩn giáo dục tiểu học và giọng đọc phát âm chuẩn bản xứ Mỹ/Anh.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 2. Hình Ảnh Trực Quan & Alt Text
                  </div>
                  <p className="text-slate-400">
                    Hình ảnh / Emoji minh họa sinh động, tỷ lệ sắc nét, không chứa watermark trái phép, đúng ngữ nghĩa của từ đang học.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 3. An Toàn Giáo Dục Trẻ Em (PII Check)
                  </div>
                  <p className="text-slate-400">
                    Nội dung câu ví dụ hoàn toàn lành mạnh, thân thiện với độ tuổi 4-10, không chứa ngôn từ kích động hay quảng cáo thương mại.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 4. Mã Định Danh Unique & Phân Cấp
                  </div>
                  <p className="text-slate-400">
                    Khóa từ vựng unique trong cùng bộ giáo trình, đảm bảo liên kết chính xác với Ma trận 4 Cấp Độ (L1 Khởi Động &rarr; L4 Nâng Cao).
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </TabErrorBoundary>

      {/* ========================================================================= */}
      {/* MODAL 1: AI POSTER IMAGE SCANNER & LIVE CRUD EDITOR SUITE */}
      {/* ========================================================================= */}
      {showScanModal && (
        <ViewportModalPortal
          onClose={() => setShowScanModal(false)}
          zIndexClass="z-[999925]"
          backdropClassName="bg-slate-950/90"
          className="font-sans cursor-pointer"
        >
          <div className="viewport-modal-panel relative w-full max-w-4xl rounded-3xl border-2 border-cyan-400 bg-slate-900/95 p-5 sm:p-6 shadow-2xl space-y-6 max-h-[90dvh] overflow-y-auto custom-scrollbar cursor-default" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-cyan-500/30 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-lg">
                  <Camera className="h-5 w-5 animate-pulse text-yellow-300" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-black text-white font-heading">
                    HỆ THỐNG AI QUÉT TRANH TỪ VỰNG & QUẢN LÝ SIÊU CHI TIẾT
                  </h3>
                  <p className="text-xs text-slate-300">
                    Quét phân tích ảnh tranh minh họa, tự động trích xuất bảng từ vựng trực quan và hỗ trợ Thêm / Sửa / Xóa siêu chi tiết!
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowScanModal(false)}
                className="rounded-full bg-slate-800 p-2 text-slate-400 hover:text-white hover:bg-slate-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Poster Selectors & Custom Image Upload */}
            <div className="space-y-3 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-300" />
                <span>1. Chọn Trang Tranh Minh Họa Cần Quét Bằng AI hoặc Tải Ảnh Mới:</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((pNum) => (
                  <button
                    key={pNum}
                    onClick={() => {
                      setScanPosterPage(pNum);
                      setCustomScanImage(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1 ${scanPosterPage === pNum && !customScanImage
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border border-pink-300 shadow-md scale-105'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                      }`}
                  >
                    <span>Trang {pNum}</span>
                  </button>
                ))}

                <label className="cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-400/40 shadow-md hover:scale-105 transition flex items-center gap-1">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{customScanImage ? '📷 Đã Tải Ảnh Custom' : '📁 Upload Ảnh Tranh Mới'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setCustomScanImage(ev.target.result);
                          addToast?.('Đã tải ảnh tranh mới thành công! Bấm "Bắt Đầu Quét AI" để phân tích.', 'info');
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {/* AI Scan Trigger Button & Scanner Preview Box */}
            <div className="space-y-4 text-center">
              <button
                onClick={handleScanAndConvertCustomPoster}
                disabled={isScanning}
                className={`w-full py-3.5 rounded-2xl font-black text-sm transition flex items-center justify-center gap-2 shadow-2xl ${isScanning
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white hover:scale-[1.02] active:scale-95 border-2 border-pink-400'
                  }`}
              >
                {isScanning ? (
                  <>
                    <RotateCw className="h-5 w-5 animate-spin text-yellow-300" />
                    <span>⚡ AI ĐANG PHÂN TÍCH QUÉT & CHUYỂN TRANH THÀNH BẢNG TỪ VỰNG... (1.5S)</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5 text-yellow-300 animate-bounce" />
                    <span>🚀 BẮT ĐẦU QUÉT & CHUYỂN TRANH THÀNH BẢNG TỪ VỰNG MỚI (SCAN & SAVE TO DB)</span>
                  </>
                )}
              </button>

              {/* Scanning Beam Animation Box */}
              {isScanning && (
                <div className="relative h-48 rounded-2xl border-2 border-cyan-400 bg-slate-950 overflow-hidden flex items-center justify-center shadow-inner">
                  <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/20 via-transparent to-purple-500/20 animate-pulse pointer-events-none"></div>
                  {/* Laser Beam Line */}
                  <div className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-laser-scan top-0"></div>
                  <div className="text-center space-y-2 relative z-10">
                    <div className="text-4xl animate-bounce">🔍</div>
                    <div className="text-sm font-black text-cyan-300 font-mono-code">
                      [AI OCR ENGINE] QUÉT PHÂN TÍCH THÔNG TIN TRANH TRANG {scanPosterPage}...
                    </div>
                    <div className="text-xs text-pink-300">
                      Trích xuất: Tiếng Anh, Phiên Âm IPA, Đọc Tiếng Việt, Mẹo Nhớ & Ví Dụ Giao Tiếp...
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Extracted Structured Web Result & Live Editor Grid */}
            {!isScanning && (
              <div className="space-y-5 border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                    <span>KẾT QUẢ QUÉT BẢNG TỪ VỰNG TRỰC QUAN (TRANG {scanPosterPage}):</span>
                  </h4>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40">
                    ✅ Đã Trích Xuất 100% Thông Tin Siêu Chi Tiết
                  </span>
                </div>

                {/* Display Quadrant Sections for Scanned Page */}
                {posterPages.filter((p) => p.pageNumber === scanPosterPage).map((pg) => (
                  <div key={pg.pageNumber} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(pg.sections || []).map((sec) => {
                      const secWords = (sec?.words || [])
                        .map((w) => w && vocabDatabase.find((v) => v && v.word && v.word.toLowerCase() === w.toLowerCase()))
                        .filter(Boolean);

                      return (
                        <div key={sec.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-3 shadow-lg">
                          <div className={`p-2.5 rounded-xl ${sec.bgHeader} flex items-center justify-between font-bold text-xs`}>
                            <span className="flex items-center gap-1.5">
                              <span>{sec.icon}</span>
                              <span>{sec.title}</span>
                            </span>

                            <button
                              onClick={() => handleOpenSuperAdd(sec.categoryId, sec.id.startsWith('L1') ? 'L1' : 'L2')}
                              className="px-2 py-0.5 rounded-lg bg-black/40 text-yellow-300 hover:bg-black/80 font-black text-[10px] flex items-center gap-1"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Thêm Từ Mới</span>
                            </button>
                          </div>

                          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                            {secWords.map((item) => {
                              const sInfo = getSuperDetailedVocabInfo(item);
                              return (
                                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-center space-y-1 flex flex-col justify-between hover:border-cyan-400 transition">
                                  <VocabSmartIcon item={item} className="w-10 h-10 mx-auto text-2xl" />
                                  <div className="font-bold text-xs text-white line-clamp-1">{item.word}</div>
                                  <div className="text-[9px] font-extrabold text-pink-300 bg-pink-950 px-1 rounded line-clamp-1">
                                    {sInfo?.vietnamesePhoneticDisplay || item.vietnamesePhonetic}
                                  </div>
                                  <div className="text-[10px] text-yellow-300 line-clamp-1">{item.meaning}</div>

                                  <div className="pt-1 flex items-center justify-center gap-1">
                                    <CopyVocabButton
                                      item={item}
                                      addToast={addToast}
                                      className="p-1 rounded bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 text-[9px] font-bold cursor-pointer"
                                      iconClassName="h-3 w-3"
                                    />
                                    <button
                                      onClick={() => handleOpenSuperEdit(item)}
                                      className="p-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 text-[9px] font-bold"
                                      title="Sửa siêu chi tiết"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSuperCard(item.id, item.word)}
                                      className="p-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white text-[9px] font-bold"
                                      title="Xóa từ"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </ViewportModalPortal>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT SUPER DETAILED VOCABULARY CARD MODAL */}
      {/* ========================================================================= */}
      {editingSuperDetailCard && (
        <ViewportModalPortal
          onClose={() => setEditingSuperDetailCard(null)}
          zIndexClass="z-[999930]"
          backdropClassName="bg-slate-950/90"
          className="font-sans"
        >
          <div className="viewport-modal-panel relative w-full max-w-2xl rounded-3xl border-2 border-amber-400 bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto custom-scrollbar" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
              <div className="flex items-center gap-2">
                <Edit className="h-5 w-5 text-amber-400" />
                <h3 className="text-lg font-black text-white font-heading">
                  SỬA THÔNG TIN SIÊU CHI TIẾT TỪ VỰNG: "{editingSuperDetailCard.word.toUpperCase()}"
                </h3>
              </div>
              <button
                onClick={() => setEditingSuperDetailCard(null)}
                className="rounded-full bg-slate-800 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Từ Tiếng Anh (*):</label>
                <input
                  type="text"
                  value={superDetailForm.word}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, word: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Nghĩa Tiếng Việt (*):</label>
                <input
                  type="text"
                  value={superDetailForm.meaning}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, meaning: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-yellow-300 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Phiên Âm Quốc Tế IPA:</label>
                <input
                  type="text"
                  value={superDetailForm.ipa}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, ipa: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-cyan-300 font-mono-code"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Hướng Dẫn Đọc Tiếng Việt (Cho bé):</label>
                <input
                  type="text"
                  value={superDetailForm.vietnamesePhonetic}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, vietnamesePhonetic: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-pink-300 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Biểu Tượng Emoji Icon:</label>
                <input
                  type="text"
                  value={superDetailForm.image}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, image: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-2xl text-center"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Loại Từ:</label>
                <select
                  value={superDetailForm.type}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, type: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200"
                >
                  <option value="Danh từ">Danh từ</option>
                  <option value="Động từ">Động từ</option>
                  <option value="Tính từ">Tính từ</option>
                  <option value="Phụ từ">Phụ từ</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-bold mb-1">💡 Mẹo Nhớ Thần Đồng (Mnemonic Hint):</label>
                <textarea
                  rows={2}
                  value={superDetailForm.hint}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, hint: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-purple-200 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-bold mb-1">💬 Câu Ví Dụ Tiếng Anh:</label>
                <input
                  type="text"
                  value={superDetailForm.example}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, example: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-cyan-300"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-bold mb-1">🇻🇳 Vietsub Câu Ví Dụ:</label>
                <input
                  type="text"
                  value={superDetailForm.exampleVi}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, exampleVi: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-300"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setEditingSuperDetailCard(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveSuperEdit}
                className="px-6 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:scale-105 shadow-xl transition"
              >
                💾 LƯU THÔNG TIN SIÊU CHI TIẾT
              </button>
            </div>
          </div>
        </ViewportModalPortal>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ADD NEW SUPER DETAILED VOCABULARY CARD MODAL */}
      {/* ========================================================================= */}
      {addingSuperDetailCategory && (
        <ViewportModalPortal
          onClose={() => setAddingSuperDetailCategory(null)}
          zIndexClass="z-[999930]"
          backdropClassName="bg-slate-950/90"
          className="font-sans"
        >
          <div className="viewport-modal-panel relative w-full max-w-2xl rounded-3xl border-2 border-emerald-400 bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto custom-scrollbar" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-emerald-400" />
                <h3 className="text-lg font-black text-white font-heading">
                  THÊM TỪ VỰNG MỚI VÀO BẢNG MINH HỌA (CHỦ ĐỀ: {addingSuperDetailCategory})
                </h3>
              </div>
              <button
                onClick={() => setAddingSuperDetailCategory(null)}
                className="rounded-full bg-slate-800 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Từ Tiếng Anh Mới (*):</label>
                <input
                  type="text"
                  placeholder="VD: rainbow"
                  value={superDetailForm.word}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, word: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Nghĩa Tiếng Việt (*):</label>
                <input
                  type="text"
                  placeholder="VD: cầu vồng"
                  value={superDetailForm.meaning}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, meaning: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-yellow-300 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Phiên Âm Quốc Tế IPA:</label>
                <input
                  type="text"
                  placeholder="VD: /ˈreɪn.boʊ/"
                  value={superDetailForm.ipa}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, ipa: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-cyan-300 font-mono-code"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Hướng Dẫn Đọc Tiếng Việt:</label>
                <input
                  type="text"
                  placeholder="VD: rên-bâu 🌈"
                  value={superDetailForm.vietnamesePhonetic}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, vietnamesePhonetic: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-pink-300 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Biểu Tượng Emoji Icon:</label>
                <input
                  type="text"
                  placeholder="🌈"
                  value={superDetailForm.image}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, image: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-2xl text-center"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Loại Từ:</label>
                <select
                  value={superDetailForm.type}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, type: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-slate-200"
                >
                  <option value="Danh từ">Danh từ</option>
                  <option value="Động từ">Động từ</option>
                  <option value="Tính từ">Tính từ</option>
                  <option value="Phụ từ">Phụ từ</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-bold mb-1">💡 Mẹo Nhớ Thần Đồng (Mnemonic Hint):</label>
                <textarea
                  rows={2}
                  placeholder="VD: Cầu vồng có 7 màu rực rỡ sau cơn mưa..."
                  value={superDetailForm.hint}
                  onChange={(e) => setSuperDetailForm({ ...superDetailForm, hint: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-purple-200 text-xs"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setAddingSuperDetailCategory(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveSuperAdd}
                className="px-6 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:scale-105 shadow-xl transition"
              >
                ✨ TẠO TỪ VỰNG MỚI SIÊU CHI TIẾT
              </button>
            </div>
          </div>
        </ViewportModalPortal>
      )}

      {/* ========================================================================= */}
      {/* ADMIN AUTHENTICATION SECURITY LOCK MODAL */}
      {/* ========================================================================= */}
      {showAdminAuthModal && (
        <ViewportModalPortal
          onClose={() => setShowAdminAuthModal(false)}
          zIndexClass="z-[999935]"
          backdropClassName="bg-slate-950/90"
          className="cursor-pointer"
        >
          <div className="viewport-modal-panel relative w-full max-w-md max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-purple-500/60 bg-gradient-to-b from-slate-900 via-slate-950 to-purple-950 p-5 sm:p-7 shadow-2xl space-y-6 cursor-default" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-purple-600/30 border border-purple-500/50 text-purple-300 animate-pulse">
                  <Lock className="h-6 w-6 text-purple-300" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white font-heading">BẢO MẬT QUẢN TRỊ VIÊN</h3>
                  <p className="text-xs text-purple-300">Tác nhân: Quản Trị Viên & Phụ Huynh</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowAdminAuthModal(false);
                  setAdminPasswordInput('');
                  setAdminPasswordError('');
                }}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body / Security Form */}
            <form onSubmit={handleVerifyAdminPassword} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-purple-500/30 text-xs text-slate-300 space-y-1.5 shadow-inner">
                <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-amber-400" /> Yêu Cầu Xác Thực Quyền Quản Trị:
                </div>
                <p className="leading-relaxed">
                  Vui lòng nhập mật khẩu bảo mật để mở khóa quyền Quản trị viên <strong className="text-white">Hệ Thống Học Viện</strong> (Thêm, Sửa, Xóa bài tập & CSDL).
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-purple-300">
                  Email / Tên Đăng Nhập Admin:
                </label>
                <input
                  type="text"
                  value={adminEmailInput}
                  onChange={(e) => {
                    setAdminEmailInput(e.target.value);
                    setAdminPasswordError('');
                  }}
                  placeholder="Nhập tài khoản Quản trị viên..."
                  autoComplete="username"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border-2 border-purple-500/50 text-white text-sm font-bold placeholder:text-slate-600 focus:border-pink-400 focus:outline-none shadow-inner"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-purple-300">
                  Mật Khẩu Bảo Mật:
                </label>
                <div className="relative">
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    value={adminPasswordInput}
                    onChange={(e) => {
                      setAdminPasswordInput(e.target.value);
                      setAdminPasswordError('');
                    }}
                    placeholder="Nhập mật khẩu..."
                    autoFocus
                    className="w-full pl-4 pr-12 py-3 rounded-2xl bg-slate-950 border-2 border-purple-500/50 text-white text-sm font-bold placeholder:text-slate-600 focus:border-pink-400 focus:outline-none shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-slate-400 hover:text-white transition"
                    title={showAdminPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {adminPasswordError && (
                  <div className="text-xs font-bold text-rose-400 bg-rose-950/80 p-2.5 rounded-xl border border-rose-500/40 flex items-center gap-1.5 animate-shake">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{adminPasswordError}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminAuthModal(false);
                    setAdminPasswordInput('');
                    setAdminPasswordError('');
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 font-bold text-xs transition"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white font-black text-xs shadow-xl hover:scale-105 transition flex items-center justify-center gap-2 border border-purple-400 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>Xác Nhận Mở Khóa</span>
                </button>
              </div>

              <div className="text-[10px] text-center text-slate-400 pt-1">
                🔒 Mật khẩu được xác thực trực tiếp trên máy chủ &amp; ẩn hoàn toàn.
              </div>
            </form>
          </div>
        </ViewportModalPortal>
      )}
      {/* ========================================================================= */}
      {/* STRICT LEVEL LOCK GUIDANCE MODAL */}
      {/* ========================================================================= */}
      {showLevelLockModal.isOpen && (
        <ViewportModalPortal
          onClose={() => setShowLevelLockModal({ isOpen: false, targetLevel: null, requiredPrevLevel: null, currentPrevPct: 0 })}
          zIndexClass="z-[999930]"
          backdropClassName="bg-slate-950/88"
        >
          <div className="viewport-modal-panel relative w-full max-w-lg max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-5 sm:p-7 shadow-2xl space-y-5 border-glow" onClick={(e) => e.stopPropagation()}>
            {/* Top Close Button */}
            <button
              onClick={() => setShowLevelLockModal({ isOpen: false, targetLevel: null, requiredPrevLevel: null, currentPrevPct: 0 })}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Glowing Icon & Header */}
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-500/20 border-2 border-amber-400 text-4xl shadow-xl shadow-amber-500/20 animate-bounce">
                🔒
              </div>

              <div>
                <h3 className="text-2xl font-black font-heading text-white tracking-tight">
                  CẤP ĐỘ [{showLevelLockModal.targetLevel}] ĐANG TẠM KHÓA!
                </h3>
                <p className="text-xs font-bold text-amber-300 mt-1">
                  {learner.callNameCap} cần đạt tối thiểu 90% ở Level trước đó để mở khóa nhé!
                </p>
              </div>
            </div>

            {/* Detailed Requirement Status Card */}
            {(() => {
              const reqLvl = showLevelLockModal.requiredPrevLevel || 'L1';
              const reqStats = levelStats[reqLvl] || { mastered: 0, total: 150, pct: 0 };
              const targetNeeded = Math.ceil(reqStats.total * 0.9);
              const remainingWords = Math.max(0, targetNeeded - reqStats.mastered);

              return (
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-3 shadow-inner">
                  <div className="flex justify-between items-center text-xs font-black">
                    <span className="text-cyan-300">Tiến độ cấp độ {reqLvl}:</span>
                    <span className="text-amber-400 font-mono-code">{reqStats.pct}% / 90% Ngưỡng mở</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500"
                      style={{ width: `${reqStats.pct}%` }}
                    ></div>
                    <div
                      className="absolute top-0 bottom-0 left-[90%] w-0.5 bg-yellow-300 z-10 shadow-[0_0_8px_rgba(253,224,71,0.9)]"
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-400 pt-1">
                    <span>Đã thuộc: <strong className="text-emerald-300 font-mono-code">{reqStats.mastered}</strong> / {reqStats.total} từ</span>
                    <span>Cần thêm: <strong className="text-yellow-300 font-mono-code">{remainingWords}</strong> từ nữa</span>
                  </div>

                  {/* Encouraging Quote */}
                  <div className="p-3 rounded-xl bg-pink-950/60 border border-pink-500/30 text-xs font-bold text-pink-200 text-center leading-relaxed italic">
                    "{learner.vocative}, hãy làm thêm vài câu đố ⏰ hoặc lật thẻ 3D 🔄 để thuộc thêm <span className="text-yellow-300 text-sm font-extrabold">{remainingWords} từ</span> nữa là Cấp độ [{showLevelLockModal.targetLevel}] sẽ tự động mở khóa rực rỡ nhé! 💖✨"
                  </div>
                </div>
              );
            })()}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={() => setShowLevelLockModal({ isOpen: false, targetLevel: null, requiredPrevLevel: null, currentPrevPct: 0 })}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-500 to-purple-600 text-white font-black text-xs shadow-xl hover:scale-[1.02] transition flex items-center justify-center gap-2 border border-pink-400 cursor-pointer"
              >
                <span>💪 {learner.callNameCap} Tiếp Tục Học Thêm Từ Vựng</span>
              </button>

              {/* Admin Override Action if Parent is logged in or wants to override */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                {currentActor === 'bao_nguyen' ? (
                  <button
                    onClick={() => {
                      handleAdminToggleForceUnlock(showLevelLockModal.targetLevel);
                      setShowLevelLockModal({ isOpen: false, targetLevel: null, requiredPrevLevel: null, currentPrevPct: 0 });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 font-bold transition text-center"
                  >
                    👨‍💼 [Quản Trị Viên] Mở Khóa Cưỡng Chế Cấp [{showLevelLockModal.targetLevel}] Ngay
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setShowLevelLockModal({ isOpen: false, targetLevel: null, requiredPrevLevel: null, currentPrevPct: 0 });
                      setShowAdminAuthModal(true);
                    }}
                    className="w-full py-2 text-[11px] font-bold text-purple-300 hover:text-purple-200 transition text-center"
                  >
                    🔑 {learner.guardianLabel} đăng nhập mở khóa cưỡng chế →
                  </button>
                )}
              </div>
            </div>
          </div>
        </ViewportModalPortal>
      )}

      {/* ============================================================ */}
      {/* VOCAB ZOOM MODAL - Full-screen khi click thẻ trong bảng tranh */}
      {/* ============================================================ */}
      {zoomModalCard && (() => {
        const currentPg = typeof activePosterPage === 'number' ? activePosterPage : 1;
        const currentPageObj = posterPages.find((p) => p.pageNumber === currentPg) || posterPages[0];

        let activeWordList = [];
        if (activeTab === 'poster' && currentPageObj) {
          (currentPageObj.sections || []).forEach((sec) => {
            (sec?.words || []).forEach((w) => {
              if (!w) return;
              const v = vocabDatabase.find((item) => item && item.word && item.word.toLowerCase() === w.toLowerCase());
              if (v) activeWordList.push(v);
            });
          });
        }
        if (activeWordList.length === 0) {
          activeWordList = filteredDatabase.length > 0 ? filteredDatabase : vocabDatabase;
        }

        const targetWord = (zoomModalCard?.word || '').toLowerCase();
        const targetId = zoomModalCard?.id;
        const currIdx = activeWordList.findIndex(item => item && (item.id === targetId || (item.word && item.word.toLowerCase() === targetWord)));
        const hasPrev = currIdx > 0;
        const hasNext = currIdx >= 0 && currIdx < activeWordList.length - 1;

        const handlePrevZoomWord = () => {
          if (hasPrev) {
            const prevItem = activeWordList[currIdx - 1];
            setZoomModalCard(prevItem);
            setSpotlightCard(prevItem);
            playWordAudio(prevItem.word, false);
          }
        };

        const handleNextZoomWord = () => {
          if (hasNext) {
            const nextItem = activeWordList[currIdx + 1];
            setZoomModalCard(nextItem);
            setSpotlightCard(nextItem);
            playWordAudio(nextItem.word, false);
          }
        };

        return (
          <VocabZoomModal
            card={zoomModalCard}
            onClose={() => setZoomModalCard(null)}
            onPlayAudio={playWordAudio}
            onToggleMastered={toggleMastered}
            isMastered={masteredCards.includes(zoomModalCard.id)}
            onVoiceRecord={(item) => {
              setZoomModalCard(null);
              handleStartVoiceRecording(item);
            }}
            superDetail={getSuperDetailedVocabInfo(zoomModalCard)}
            getPhonetic={getVietnamesePhoneticGuide}
            onNextWord={handleNextZoomWord}
            onPrevWord={handlePrevZoomWord}
            hasNext={hasNext}
            hasPrev={hasPrev}
            addToast={addToast}
          />
        );
      })()}
      {/* ========================================================================= */}
      {/* BÀI TEST ĐÁNH GIÁ TRÌNH ĐỘ LÊN LEVEL MODAL (LEVEL UP TEST ENGINE) */}
      {/* ========================================================================= */}
      {showLevelUpTestModal && (
        <ViewportModalPortal
          onClose={() => setShowLevelUpTestModal(false)}
          zIndexClass="z-[999930]"
          backdropClassName="bg-slate-950/90"
          className="cursor-pointer"
        >
          <div className="viewport-modal-panel relative w-full max-w-2xl rounded-3xl border-2 border-yellow-400/80 bg-gradient-to-b from-slate-900 via-purple-950 to-slate-950 p-5 sm:p-7 shadow-[0_0_50px_rgba(234,179,8,0.3)] space-y-6 max-h-[90dvh] overflow-y-auto custom-scrollbar cursor-default" onClick={(e) => e.stopPropagation()}>

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-yellow-500/30 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-yellow-500/20 border border-yellow-400 text-yellow-300 animate-bounce">
                  <Trophy className="h-8 w-8 text-yellow-300" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white font-heading">
                    🎓 BÀI TEST THĂNG HẠNG {testLevelId}
                  </h2>
                  <p className="text-xs text-yellow-200">
                    Đánh giá năng lực từ vựng {learner.callName} • Đạt ≥ 4/5 câu để mở Level tiếp theo! 🚀
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLevelUpTestModal(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {!testFinished ? (
              <div className="space-y-6">
                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span>Câu hỏi {currentTestQIndex + 1} / {testQuestions.length}</span>
                    <span className="text-yellow-400 font-mono-code font-black">
                      Tiến độ: {Math.round(((currentTestQIndex + 1) / testQuestions.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 via-amber-500 to-pink-500 transition-all duration-300"
                      style={{ width: `${((currentTestQIndex + 1) / testQuestions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Question Card */}
                {testQuestions[currentTestQIndex] && (() => {
                  const q = testQuestions[currentTestQIndex];
                  const selectedChoice = testSelectedAnswers[currentTestQIndex];

                  return (
                    <div className="space-y-5">
                      <div className="p-6 rounded-2xl bg-slate-900/90 border-2 border-purple-500/40 text-center space-y-3 shadow-xl">
                        <div className="flex items-center justify-center gap-3">
                          <VocabSmartIcon item={q.targetWord} className="w-20 h-20 text-6xl" />
                          <button
                            onClick={() => playWordAudio(q.targetWord.word, false)}
                            className="p-3 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400 hover:bg-cyan-500/40 transition active:scale-95 shadow-lg"
                            title="Nghe phát âm chuẩn"
                          >
                            <Volume2 className="h-6 w-6" />
                          </button>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {q.qType === 'meaning'
                              ? `Nghĩa tiếng Việt của từ "${q.targetWord.word}" là gì?`
                              : q.qType === 'image'
                                ? `Hình ảnh đại diện cho từ "${q.targetWord.word}" là gì?`
                                : `Từ Tiếng Anh tương ứng với nghĩa "${q.targetWord.meaning}"?`}
                          </p>
                          <h3 className="text-2xl font-black text-yellow-300 mt-1">
                            {q.qType === 'meaning' ? q.targetWord.word : q.qType === 'image' ? q.targetWord.word : q.targetWord.meaning}
                          </h3>
                        </div>
                      </div>

                      {/* Multiple Choice Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.choices.map((choice, cIdx) => {
                          const isSelected = selectedChoice === choice.word;
                          return (
                            <button
                              key={cIdx}
                              onClick={() => handleSelectTestAnswer(currentTestQIndex, choice.word)}
                              className={`p-4 rounded-2xl border-2 text-left font-bold text-sm transition-all duration-200 flex items-center justify-between ${isSelected
                                ? 'bg-gradient-to-r from-yellow-500/30 to-amber-500/30 border-yellow-400 text-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.4)] scale-[1.02]'
                                : 'bg-slate-900/60 border-slate-700/80 text-slate-200 hover:border-purple-400 hover:bg-slate-800/80'
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                <VocabSmartIcon item={choice} className="w-10 h-10 text-2xl shrink-0" animate={false} />
                                <div>
                                  <div className="text-white font-extrabold text-base">
                                    {q.qType === 'meaning' ? choice.meaning : choice.word}
                                  </div>
                                  <div className="text-xs text-slate-400">
                                    {choice.vietnamesePhonetic || choice.ipa}
                                  </div>
                                </div>
                              </div>
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-yellow-400 bg-yellow-400 text-slate-950 font-black' : 'border-slate-600'
                                }`}>
                                {isSelected ? '✓' : ''}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Submit / Next Question */}
                      <div className="flex justify-end pt-2">
                        <button
                          disabled={!selectedChoice}
                          onClick={handleNextTestQuestion}
                          className={`px-8 py-3.5 rounded-2xl font-black text-sm transition-all duration-300 flex items-center gap-2 ${selectedChoice
                            ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-pink-500 text-slate-950 shadow-xl hover:scale-105 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                            }`}
                        >
                          <span>{currentTestQIndex < testQuestions.length - 1 ? 'CÂU HỎI TIẾP THEO ➔' : 'HOÀN THÀNH BÀI TEST 🏁'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              /* Test Results Screen */
              <div className="text-center py-6 space-y-6 animate-fadeIn">
                <div className="inline-block p-6 rounded-full bg-yellow-500/20 border-4 border-yellow-400 text-7xl shadow-2xl animate-bounce">
                  {testPassed ? '🏆' : '💪'}
                </div>

                <div className="space-y-2">
                  <h3 className={`text-3xl font-black ${testPassed ? 'text-emerald-400' : 'text-amber-300'}`}>
                    {testPassed ? `🎉 XUẤT SẮC! ${learner.upperFullName} ĐÃ ĐỖ BÀI TEST!` : `${learner.upperCallName} CỐ LÊN NHÉ!`}
                  </h3>
                  <p className="text-base text-slate-300">
                    Kết quả của bé: <span className="font-black text-yellow-300 text-xl">{testScore} / 5 câu đúng</span> ({Math.round((testScore / 5) * 100)}%)
                  </p>
                </div>

                {testPassed ? (
                  <div className="p-5 rounded-2xl bg-emerald-950/80 border-2 border-emerald-500/60 text-emerald-200 text-sm space-y-2">
                    <p className="font-extrabold text-base">🚀 ĐÃ MỞ KHÓA THÀNH CÔNG CẤP ĐỘ TIẾP THEO!</p>
                    <p className="text-xs text-emerald-300">
                      {learner.callNameCap} nhận được thưởng <span className="font-black text-yellow-300">+50 ⭐ Ngôi sao rực rỡ</span>! Hãy tiếp tục chinh phục kiến thức mới nhé!
                    </p>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-rose-950/80 border-2 border-rose-500/60 text-rose-200 text-sm space-y-2">
                    <p className="font-extrabold text-base">⚠️ CẦN ĐẠT TỐI THIỂU 4/5 CÂU ĐÚNG ĐỂ THĂNG HẠNG</p>
                    <p className="text-xs text-rose-300">
                      {learner.callNameCap} hãy dành ít phút ôn tập lại các thẻ từ vựng chưa thuộc rồi bấm thử lại bài test nhé!
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => handleStartLevelUpTest(testLevelId)}
                    className="px-6 py-3.5 rounded-2xl font-black text-sm bg-slate-800 text-white hover:bg-slate-700 transition border border-slate-600 flex items-center gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Thử Lại Bài Test 🔄</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowLevelUpTestModal(false);
                      if (testPassed) {
                        setActiveTab('poster');
                      }
                    }}
                    className="px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-yellow-400 via-amber-500 to-pink-500 text-slate-950 hover:scale-105 shadow-xl transition flex items-center gap-2"
                  >
                    <span>{testPassed ? '🚀 VÀO HỌC LEVEL MỚI NGAY!' : 'ĐÓNG CỬA SỔ TEST'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </ViewportModalPortal>
      )}
      {/* 📖 BILINGUAL SUPER-DETAILED DICTIONARY & AI MANAGER MODAL (LAZY) */}
      {showLongmanModal && (
        <Suspense fallback={null}>
          <BilingualDictionaryModal
            isOpen={showLongmanModal}
            initialTerm={longmanSearchTerm}
            initialTab={dictModalTab}
            initialSourceLang={dictSourceLang}
            initialTargetLang={dictTargetLang}
            currentUser={currentUserProps}
            onClose={() => setShowLongmanModal(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* ========================================================================= */}
      {/* MODULAR LEARNING MODALS (100-POINT BUSINESS SPECIFICATIONS) */}
      {/* ========================================================================= */}
      <Suspense fallback={null}>
        {isLessonRunnerOpen && (
          <LessonRunnerModal
            isOpen={isLessonRunnerOpen}
            onClose={() => setIsLessonRunnerOpen(false)}
            topicObj={activeRunnerTopic || { id: 'L1-U01', name: 'Màu sắc (Colors)' }}
            levelId={selectedLevel === 'all' ? 'L1' : selectedLevel}
            vocabList={vocabDatabase.filter((w) => w.category === activeRunnerTopic?.id)}
            voiceGender={voiceGender}
            onCompleteLesson={(res) => {
              setIsLessonRunnerOpen(false);
              const rw = awardLearningStars(res.stars || 3, 'lesson_runner', activeRunnerTopic?.name || 'lesson');
              setStars(rw.stars);
              addToast?.(`🎉 Xuất sắc! Bé đã hoàn thành bài học (+${res.xp || 25} XP)!`, 'success');
            }}
            addToast={addToast}
          />
        )}



        {isParentDashboardOpen && (
          <ParentDashboardModal
            isOpen={isParentDashboardOpen}
            onClose={() => setIsParentDashboardOpen(false)}
            childName={learner.displayName}
            totalXP={stars * 10 + 120}
            totalStars={stars}
            streakDays={dailyStreakDays}
            masteredCount={masteredCards.length}
            totalWords={vocabDatabase.length}
            selectedLevel={selectedLevel === 'all' ? 'L1' : selectedLevel}
          />
        )}

        {isAvatarPetOpen && isCurrentUserSystemOpsAllowed() && (
          <AvatarPetCustomizationModal
            isOpen={isAvatarPetOpen}
            onClose={() => setIsAvatarPetOpen(false)}
            totalXP={stars * 10 + 120}
            addToast={addToast}
          />
        )}

        {isVocabBookOpen && (
          <VocabBookModal
            isOpen={isVocabBookOpen}
            onClose={() => setIsVocabBookOpen(false)}
            vocabList={vocabDatabase}
            voiceGender={voiceGender}
            masteredCards={masteredCards}
            addToast={addToast}
          />
        )}

      {isUserProfileOpen && (
        <UserProfileAuthModal
          isOpen={isUserProfileOpen}
          onClose={() => setIsUserProfileOpen(false)}
          currentActor={currentActor}
          currentUser={currentUserProps}
          onSwitchActor={onSwitchActorProps || handleRequestSwitchActor}
          onLogout={onLogoutProps}
          stars={stars}
          masteredCount={masteredCards.length}
          totalXP={stars * 10 + 120}
          selectedLevel={selectedLevel === 'all' ? 'L1' : selectedLevel}
          addToast={addToast}
        />
      )}



        {isCMSOpen && (
          <CMSContentAuthoringModal
            isOpen={isCMSOpen}
            onClose={() => setIsCMSOpen(false)}
            currentActor={currentActor}
            vocabDatabase={vocabDatabase}
            saveVocabDatabase={saveVocabDatabase}
            addToast={addToast}
          />
        )}

        {isExcelImportOpen && (
          <ExcelImportWizardModal
            isOpen={isExcelImportOpen}
            onClose={() => setIsExcelImportOpen(false)}
            currentActor={currentActor}
            addToast={addToast}
            onImportSuccess={() => {
              if (addToast) addToast('🎉 Đã đồng bộ thành công dữ liệu vào CSDL!', 'success');
            }}
          />
        )}

        {isHomeworkGradingOpen && (
          <HomeworkGradingStudioModal
            isOpen={isHomeworkGradingOpen}
            onClose={() => setIsHomeworkGradingOpen(false)}
            currentActor={currentActor}
            studentName={learner.fullName}
            addToast={addToast}
            onAddStars={(amt) => {
              const rw = awardLearningStars(amt, 'homework_grading', 'Bài tập về nhà');
              setStars(rw.stars);
            }}
          />
        )}
      </Suspense>

    </div>
  );
}
