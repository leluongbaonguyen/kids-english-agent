import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Loader2, X, Clock } from 'lucide-react';
import { getEcoMode, putSubsystemToSleep } from '../services/resourceLifecycleManager.js';
import { getEffectivePerfTier } from '../services/devicePerformanceEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { playEmotePopSound, playClickSound } from '../utils/gameAudio.js';
import { useFreeFloatingPosition } from '../hooks/useFreeFloatingPosition.js';
import {
  AI_OPEN_COPILOT_EVENT,
  AI_REMINDER_COUNT_EVENT,
  AI_LIVE_CONTEXT_EVENT,
  collectSystemAnalyticsSnapshot,
  evaluateSmartReminders,
  getAiCoachPrefs,
  snoozeReminder,
  getAiLiveContext
} from '../services/aiCoachHub.js';
import { getExamDndState, subscribeExamDnd } from '../services/examFocusDndEngine.js';

// True On-Demand Lazy Drawer with stale-chunk auto-recovery
const GlobalAiCopilotDrawer = lazyWithRetry(() => import('./GlobalAiCopilotDrawer.jsx'));

const BUBBLE_STORAGE_KEY = 'kids_float_pos_ai_v1';
const BUBBLE_HIDDEN_KEY = 'kids_float_pinned_ai_v115';

export default function GlobalAiCopilotWidget({
  activeTab = 'home',
  currentUser = null,
  canUseDailyPlanner = false,
  onNavigateTab,
  addToast
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [launchState, setLaunchState] = useState({
    prompt: '',
    mode: 'tutor',
    view: 'chat',
    autoSend: false,
    seq: 0
  });
  const [activeNudge, setActiveNudge] = useState(null);
  const [urgentCount, setUrgentCount] = useState(0);
  const [hasLiveContext, setHasLiveContext] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [examDndActive, setExamDndActive] = useState(() => getExamDndState().active);
  const [isOrbHidden, setIsOrbHidden] = useState(() => {
    try {
      return localStorage.getItem(BUBBLE_HIDDEN_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const syncDnd = (st) => {
      const active = Boolean(st?.active && st?.hideFloatingChrome !== false);
      setExamDndActive(active);
      if (active) {
        setActiveNudge(null);
        setIsOpen(false);
      }
    };
    syncDnd(getExamDndState());
    return subscribeExamDnd(syncDnd);
  }, []);

  const toggleFloatingOrb = useCallback((nextHidden) => {
    const val = typeof nextHidden === 'boolean' ? nextHidden : !isOrbHidden;
    setIsOrbHidden(val);
    if (val) setActiveNudge(null);
    try {
      localStorage.setItem(BUBBLE_HIDDEN_KEY, val ? '1' : '0');
    } catch {}
    if (val) {
      addToast?.('✨ Đã ẩn nút Gia Sư AI nổi cho gọn màn hình — mở lại bất cứ lúc nào ở Menu → Gia Sư AI!', 'info');
    } else {
      addToast?.('🤖 Đã hiện lại nút Gia Sư AI nổi (kéo di chuyển tự do khắp màn hình).', 'success');
    }
  }, [isOrbHidden, addToast]);

  // Free-floating persistent dragging physics (localStorage + viewport auto-clamp)
  const aiFloat = useFreeFloatingPosition({
    storageKey: BUBBLE_STORAGE_KEY,
    margins: { left: 8, right: 8, top: 8, bottom: 8 }
  });
  const nudgeTimerRef = useRef(null);
  const evalDebounceRef = useRef(null);
  const shownNudgeIdsRef = useRef(new Set());
  const lastBroadcastUrgentRef = useRef(-1);

  const openWith = useCallback(({ prompt = '', mode = 'tutor', view = 'chat', autoSend = false } = {}) => {
    setLaunchState((prev) => ({
      prompt,
      mode,
      view,
      autoSend: Boolean(autoSend),
      seq: prev.seq + 1
    }));
    setActiveNudge(null);
    setIsOpen(true);
    try { playEmotePopSound(); } catch {}
  }, []);

  // Lightweight deterministic reminder evaluation (zero heavy imports, debounced)
  const evaluateRemindersNow = useCallback((allowNudgePopup = false) => {
    try {
      const prefs = getAiCoachPrefs();
      if (!prefs.enabled) {
        setUrgentCount(0);
        setActiveNudge(null);
        if (lastBroadcastUrgentRef.current !== 0) {
          lastBroadcastUrgentRef.current = 0;
          window.dispatchEvent(new CustomEvent(AI_REMINDER_COUNT_EVENT, { detail: { urgentCount: 0, totalCount: 0 } }));
        }
        return;
      }
      const snap = collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner });
      const res = evaluateSmartReminders(snap, prefs);
      setUrgentCount(res.urgentCount);
      if (lastBroadcastUrgentRef.current !== res.urgentCount) {
        lastBroadcastUrgentRef.current = res.urgentCount;
        window.dispatchEvent(
          new CustomEvent(AI_REMINDER_COUNT_EVENT, {
            detail: { urgentCount: res.urgentCount, totalCount: res.totalCount }
          })
        );
      }

      const IMMERSIVE_QUIET_TABS = new Set([
        'daily_scenarios',
        'video_composer',
        'super_arena',
        'hsk_exam',
        'chinese_writing',
        'co_study'
      ]);
      if (
        allowNudgePopup &&
        !isOpen &&
        !isOrbHidden &&
        !IMMERSIVE_QUIET_TABS.has(activeTab) &&
        prefs.proactiveBubble &&
        !res.suppressedByQuiet &&
        !document.hidden &&
        typeof window !== 'undefined' &&
        window.innerWidth >= 768
      ) {
        const candidate = res.items.find(
          (r) => (r.priority === 'critical' || r.priority === 'high') && !shownNudgeIdsRef.current.has(r.id)
        );
        if (candidate) {
          shownNudgeIdsRef.current.add(candidate.id);
          setActiveNudge(candidate);
          if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
          nudgeTimerRef.current = setTimeout(() => {
            nudgeTimerRef.current = null;
            setActiveNudge(null);
          }, 11000);
        }
      }
    } catch {}
  }, [isOpen, isOrbHidden, activeTab, canUseDailyPlanner]);

  // Initial delayed scan (3s after boot) + gentle 5-minute background sweep
  useEffect(() => {
    const bootTid = setTimeout(() => evaluateRemindersNow(true), 3200);
    const sweepInterval = setInterval(() => {
      if (document.hidden || getEcoMode() === 'eco' || isOpen) return;
      evaluateRemindersNow(true);
    }, 5 * 60 * 1000);
    return () => {
      clearTimeout(bootTid);
      clearInterval(sweepInterval);
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    };
  }, [evaluateRemindersNow, isOpen]);

  // Debounced refresh on meaningful learning/planner/arena updates
  useEffect(() => {
    const scheduleEval = () => {
      if (evalDebounceRef.current) clearTimeout(evalDebounceRef.current);
      evalDebounceRef.current = setTimeout(() => {
        evalDebounceRef.current = null;
        evaluateRemindersNow(false);
      }, 1800);
    };
    const onLiveCtx = () => setHasLiveContext(Boolean(getAiLiveContext()));
    const events = [
      'kids-progress-updated',
      'kids-super-arena-updated',
      'kids-daily-planner-updated',
      'kids-vault-updated',
      'kids-hsk30-vocab-progress-updated'
    ];
    events.forEach((ev) => window.addEventListener(ev, scheduleEval));
    window.addEventListener(AI_LIVE_CONTEXT_EVENT, onLiveCtx);
    scheduleEval();
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, scheduleEval));
      window.removeEventListener(AI_LIVE_CONTEXT_EVENT, onLiveCtx);
      if (evalDebounceRef.current) clearTimeout(evalDebounceRef.current);
    };
  }, [activeTab, evaluateRemindersNow]);

  // Listen to cross-system prompt trigger
  useEffect(() => {
    const handler = (e) => {
      openWith({
        prompt: e?.detail?.prompt || '',
        mode: e?.detail?.mode || 'tutor',
        view: e?.detail?.view || 'chat',
        autoSend: Boolean(e?.detail?.autoSend)
      });
    };
    window.addEventListener(AI_OPEN_COPILOT_EVENT, handler);
    return () => window.removeEventListener(AI_OPEN_COPILOT_EVENT, handler);
  }, [openWith]);

  // Automatically hibernate AI RAG cache 20s after closing AI Drawer
  useEffect(() => {
    if (isOpen) return undefined;
    const tid = setTimeout(() => {
      putSubsystemToSleep('ai_knowledge_rag', 'Đóng khung AI Copilot');
    }, 20000);
    return () => clearTimeout(tid);
  }, [isOpen]);

  const handleOpenClick = () => {
    if (aiFloat.consumeWasDragged()) return;
    openWith({ view: hasLiveContext ? 'coach' : 'chat', mode: hasLiveContext ? 'exercise_coach' : 'tutor' });
  };

  // Smart-flip nudge quadrant so reminder card NEVER clips off screen regardless of where bubble is dragged
  const nudgeAlignRight = !aiFloat.pos || (typeof window !== 'undefined' && aiFloat.pos.x > window.innerWidth / 2);
  const nudgeOpenUp = !aiFloat.pos || (typeof window !== 'undefined' && aiFloat.pos.y > window.innerHeight / 2);

  const ui = (
    <>
      {!isOpen && !isOrbHidden && !examDndActive && (
        <div
          ref={aiFloat.containerRef}
          data-ai-copilot-fab="true"
          data-free-pos={aiFloat.hasCustomPos ? 'true' : 'false'}
          {...aiFloat.dragHandlers}
          onDoubleClick={(e) => {
            if (e.target?.closest?.('[data-no-drag="true"]')) return;
            aiFloat.resetPosition();
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={
            aiFloat.hasCustomPos
              ? { ...aiFloat.floatingStyle, zIndex: 47 }
              : { touchAction: 'none' }
          }
          className={`group/aifab no-print select-none touch-none ${
            aiFloat.hasCustomPos
              ? ''
              : 'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+64px)] right-3 md:bottom-5 md:right-5 z-[47]'
          }`}
        >
          {/* Proactive Smart Reminder Nudge Bubble (auto-flips quadrant cleanly, never clips!) */}
          {activeNudge && (
            <div
              data-no-drag="true"
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute ${nudgeOpenUp ? 'bottom-14' : 'top-14'} ${nudgeAlignRight ? 'right-0' : 'left-0'} w-72 p-3 rounded-2xl bg-[#100d24] border-2 border-fuchsia-400/75 shadow-[0_12px_34px_rgba(0,0,0,0.78)] space-y-2 animate-fadeIn`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span className="text-lg leading-none shrink-0 mt-0.5">{activeNudge.icon}</span>
                  <div className="min-w-0">
                    <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                      <Bell className="w-2.5 h-2.5" />
                      <span>Gia Sư AI nhắc • {activeNudge.category}</span>
                    </div>
                    <div className="text-xs font-black text-white leading-snug mt-0.5 line-clamp-2">
                      {activeNudge.title}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveNudge(null);
                  }}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer shrink-0"
                  aria-label="Đóng nhắc nhở"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openWith({ view: 'reminders' });
                  }}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white text-[11px] font-black cursor-pointer hover:brightness-110"
                >
                  Mở &amp; Xem ({urgentCount})
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playClickSound();
                    snoozeReminder(activeNudge.id, 30);
                    setActiveNudge(null);
                    evaluateRemindersNow(false);
                  }}
                  className="inline-flex items-center gap-1 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10.5px] font-bold text-slate-200 cursor-pointer"
                  title="Hoãn nhắc lại sau 30 phút"
                >
                  <Clock className="w-3 h-3" /> 30p
                </button>
              </div>
              <div className={`absolute ${nudgeOpenUp ? '-bottom-1.5 border-r-2 border-b-2' : '-top-1.5 border-l-2 border-t-2'} ${nudgeAlignRight ? 'right-5' : 'left-5'} w-3 h-3 bg-[#100d24] border-fuchsia-400/75 rotate-45`} />
            </div>
          )}

          {/* Super-Cute Pinned Rose-Pink Kawaii AI Chatbox Trigger */}
          <div
            data-ai-cute-pinned="true"
            className="relative inline-flex items-center justify-center"
          >
            <button
              type="button"
              onClick={handleOpenClick}
              className={`kids-cute-ai-pill group relative flex items-center gap-2 h-11 sm:h-12 pl-1.5 pr-2.5 sm:pr-4 rounded-full cursor-pointer ${
                aiFloat.isDragging ? 'scale-105 cursor-grabbing' : ''
              }`}
              title={
                urgentCount > 0
                  ? `Gia Sư AI Siêu Cute — ${urgentCount} nhắc nhở (Chạm để trò chuyện • Kéo di chuyển tự do)`
                  : 'Gia Sư AI Siêu Cute (Ghim cố định • Chạm mở hộp chat • Kéo di chuyển tự do)'
              }
              aria-label="Mở Chatbox Gia Sư AI Siêu Cute"
            >
              {/* Cute Kawaii Mascot Face with Blinking Sparkling Eyes & Rosy Cheeks */}
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1a1033] border border-pink-200/80 flex flex-col items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {/* Tiny Cute Cat Ears Accent */}
                <span aria-hidden="true" className="absolute -top-0.5 left-1.5 w-2 h-2 bg-pink-300/80 rotate-45 rounded-[2px]" />
                <span aria-hidden="true" className="absolute -top-0.5 right-1.5 w-2 h-2 bg-pink-300/80 rotate-45 rounded-[2px]" />
                <div className="relative z-10 flex items-center gap-1.5 mt-1">
                  {isHovered ? (
                    <>
                      <span className="text-[10px] font-black text-pink-200 leading-none">◠</span>
                      <span className="text-[10px] font-black text-pink-200 leading-none">◠</span>
                    </>
                  ) : (
                    <>
                      <div className="relative w-2 h-2 rounded-full bg-pink-300 ai-orb-eye-blink">
                        <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                      </div>
                      <div className="relative w-2 h-2 rounded-full bg-pink-300 ai-orb-eye-blink">
                        <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                      </div>
                    </>
                  )}
                </div>
                <div className="relative z-10 flex items-center justify-between w-6 px-0.5 mt-0.5">
                  <div className="w-1.5 h-1 rounded-full bg-rose-400/90" />
                  <div className="w-2 h-1 border-b-[1.5px] border-pink-100 rounded-full" />
                  <div className="w-1.5 h-1 rounded-full bg-rose-400/90" />
                </div>
              </div>

              {/* Crisp Cute Label */}
              <div className="hidden sm:flex flex-col items-start leading-tight text-left pr-0.5">
                <span className="text-[11.5px] font-black text-white tracking-tight whitespace-nowrap">
                  Gia Sư AI ✨
                </span>
                <span className="text-[9px] font-bold text-pink-100/90 whitespace-nowrap">
                  Hỏi tớ ngay nhé 🌸
                </span>
              </div>

              <span className="sm:hidden text-[10.5px] font-black text-white whitespace-nowrap">
                AI ✨
              </span>

              {urgentCount > 0 ? (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-black text-[9px] leading-[18px] text-center shadow border border-white">
                  {urgentCount > 9 ? '9+' : urgentCount}
                </span>
              ) : (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white shadow" />
              )}
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <Suspense
          fallback={
            <div className="no-print fixed bottom-24 right-4 z-[99995] px-4 py-3 rounded-2xl bg-slate-950 border border-fuchsia-400/50 text-xs text-white font-black flex items-center gap-2 shadow-2xl">
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              Đang mở Gia Sư AI...
            </div>
          }
        >
          <GlobalAiCopilotDrawer
            activeTab={activeTab}
            currentUser={currentUser}
            canUseDailyPlanner={canUseDailyPlanner}
            onNavigateTab={onNavigateTab}
            addToast={addToast}
            launchState={launchState}
            isOrbHidden={isOrbHidden}
            onToggleOrbHidden={toggleFloatingOrb}
            onRemindersChanged={() => evaluateRemindersNow(false)}
            onClose={() => setIsOpen(false)}
          />
        </Suspense>
      )}
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(ui, document.body);
  }
  return ui;
}
