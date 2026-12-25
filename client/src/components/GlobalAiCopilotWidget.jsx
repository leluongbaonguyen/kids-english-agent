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

// True On-Demand Lazy Drawer with stale-chunk auto-recovery
const GlobalAiCopilotDrawer = lazyWithRetry(() => import('./GlobalAiCopilotDrawer.jsx'));

const BUBBLE_STORAGE_KEY = 'kids_float_pos_ai_v1';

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
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Free-floating persistent dragging physics (localStorage + viewport auto-clamp)
  const aiFloat = useFreeFloatingPosition({
    storageKey: BUBBLE_STORAGE_KEY,
    margins: { left: 8, right: 8, top: 8, bottom: 8 }
  });
  const blinkTimeoutRef = useRef(null);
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
  }, [isOpen]);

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

  // Mascot blinking micro-loop (every 3.8s, paused when hidden/open/eco/lite)
  useEffect(() => {
    if (isOpen) {
      setIsBlinking(false);
      return undefined;
    }
    const interval = setInterval(() => {
      if (document.hidden || getEcoMode() === 'eco' || getEffectivePerfTier() === 'lite') return;
      setIsBlinking(true);
      if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
      blinkTimeoutRef.current = setTimeout(() => {
        blinkTimeoutRef.current = null;
        setIsBlinking(false);
      }, 160);
    }, 3800);
    return () => {
      clearInterval(interval);
      if (blinkTimeoutRef.current) {
        clearTimeout(blinkTimeoutRef.current);
        blinkTimeoutRef.current = null;
      }
    };
  }, [isOpen]);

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
      {!isOpen && (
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
          className={`no-print select-none touch-none hidden md:block ${
            aiFloat.hasCustomPos ? '' : 'fixed md:bottom-5 md:right-5 z-[47]'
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

          {/* Compact 3D Floating AI Copilot Trigger */}
          <button
            type="button"
            onClick={handleOpenClick}
            className={`group relative flex items-center justify-center w-12 h-12 rounded-full p-0.5 border border-white/60 shadow-[0_5px_0_rgba(15,10,40,0.85),0_12px_26px_rgba(168,85,247,0.45)] opacity-95 hover:opacity-100 transition-transform duration-150 ${
              aiFloat.isDragging ? 'scale-105 cursor-grabbing opacity-100' : 'cursor-grab hover:-translate-y-0.5 active:translate-y-0.5'
            }`}
            style={{
              background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 48%, #06b6d4 100%)'
            }}
            title={
              urgentCount > 0
                ? `Gia Sư AI V21.0 — ${urgentCount} nhắc nhở ưu tiên (Bấm mở, kéo để di chuyển)`
                : 'Gia Sư AI Toàn Diện V21.0 (Bấm mở, kéo để di chuyển)'
            }
            aria-label="Mở Gia Sư AI Toàn Diện"
          >
            <div className="relative w-10 h-10 rounded-full bg-slate-950/92 border border-white/20 shadow-inner flex flex-col items-center justify-center overflow-hidden">
              <div className="flex items-center gap-1.5 mt-0.5 transition-all duration-150">
                {isHovered ? (
                  <>
                    <span className="text-[10px] font-black text-cyan-300 leading-none">^</span>
                    <span className="text-[10px] font-black text-cyan-300 leading-none">^</span>
                  </>
                ) : isBlinking ? (
                  <>
                    <div className="w-2 h-0.5 rounded-full bg-cyan-300" />
                    <div className="w-2 h-0.5 rounded-full bg-cyan-300" />
                  </>
                ) : (
                  <>
                    <div className="relative w-2 h-2 rounded-full bg-cyan-400">
                      <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                    <div className="relative w-2 h-2 rounded-full bg-cyan-400">
                      <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center justify-between w-6 px-0.5 mt-0.5">
                <div className="w-1 h-0.5 rounded-full bg-pink-400/80" />
                <div className="w-2 h-1 border-b border-white/85 rounded-full" />
                <div className="w-1 h-0.5 rounded-full bg-pink-400/80" />
              </div>
            </div>

            <span
              className={`absolute -top-1 -right-1 min-w-[18px] px-1 py-[1px] rounded-full font-black text-[8.5px] leading-tight text-center shadow border border-white ${
                urgentCount > 0
                  ? 'bg-rose-500 text-white'
                  : hasLiveContext
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-amber-400 text-slate-950'
              }`}
            >
              {urgentCount > 0 ? (urgentCount > 9 ? '9+' : urgentCount) : hasLiveContext ? '🎯' : 'AI'}
            </span>
          </button>
        </div>
      )}

      {isOpen && (
        <Suspense
          fallback={
            <div className="no-print fixed bottom-24 right-4 z-[99995] px-4 py-3 rounded-2xl bg-slate-950 border border-fuchsia-400/50 text-xs text-white font-black flex items-center gap-2 shadow-2xl">
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              Đang mở Gia Sư AI V21.0...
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
