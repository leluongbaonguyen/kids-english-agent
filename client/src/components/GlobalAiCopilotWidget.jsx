import { useState, useEffect, useRef, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Loader2, X } from 'lucide-react';
import { getEcoMode, putSubsystemToSleep } from '../services/resourceLifecycleManager.js';
import { getEffectivePerfTier } from '../services/devicePerformanceEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { playEmotePopSound } from '../utils/gameAudio.js';

// True On-Demand Lazy Drawer with stale-chunk auto-recovery
const GlobalAiCopilotDrawer = lazyWithRetry(() => import('./GlobalAiCopilotDrawer.jsx'));

const BUBBLE_STORAGE_KEY = 'kids_ai_bubble_pos_v10';

export default function GlobalAiCopilotWidget({
  activeTab = 'home',
  currentUser = null,
  onNavigateTab,
  addToast
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [launchState, setLaunchState] = useState({ prompt: '', mode: 'tutor', token: 0 });
  const [showGreeting, setShowGreeting] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Dragging physics & positioning
  const [customPos, setCustomPos] = useState(() => {
    try {
      const saved = sessionStorage.getItem(BUBBLE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0, hasMoved: false });
  const bubbleRef = useRef(null);

  // Auto-hide greeting bubble after 6s to keep viewport clean
  useEffect(() => {
    const tid = setTimeout(() => setShowGreeting(false), 6000);
    return () => clearTimeout(tid);
  }, []);

  const blinkTimeoutRef = useRef(null);

  // Mascot Blinking micro-loop (every 3.6s, blinks for 160ms; paused when hidden/open/eco/lite)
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
    }, 3600);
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
      const prompt = e?.detail?.prompt || '';
      const mode = e?.detail?.mode || 'tutor';
      const autoSend = Boolean(e?.detail?.autoSend);
      setLaunchState((prev) => ({
        prompt,
        mode,
        token: autoSend ? prev.token + 1 : prev.token
      }));
      setIsOpen(true);
      setShowGreeting(false);
      try { playEmotePopSound(); } catch {}
    };
    window.addEventListener('kids-open-ai-copilot', handler);
    return () => window.removeEventListener('kids-open-ai-copilot', handler);
  }, []);

  // Automatically hibernate AI RAG cache 20s after closing AI Drawer to keep RAM near 0
  useEffect(() => {
    if (isOpen) return undefined;
    const tid = setTimeout(() => {
      putSubsystemToSleep('ai_knowledge_rag', 'Đóng khung AI Copilot');
    }, 20000);
    return () => clearTimeout(tid);
  }, [isOpen]);

  // Pointer drag event handlers for zero-collision freedom
  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const elem = bubbleRef.current;
    if (!elem) return;

    const rect = elem.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: rect.left,
      initialY: rect.top,
      hasMoved: false
    };
    setIsDragging(true);
    elem.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      dragRef.current.hasMoved = true;
    }

    const bubbleW = bubbleRef.current?.offsetWidth || 60;
    const bubbleH = bubbleRef.current?.offsetHeight || 60;
    const winW = window.innerWidth;
    const winH = window.innerHeight;

    // Viewport bounds with safe margins
    const newX = Math.max(10, Math.min(winW - bubbleW - 10, dragRef.current.initialX + dx));
    const newY = Math.max(50, Math.min(winH - bubbleH - 74, dragRef.current.initialY + dy));

    setCustomPos({ x: newX, y: newY });
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      bubbleRef.current?.releasePointerCapture(e.pointerId);
    } catch {}

    if (dragRef.current.hasMoved) {
      // Snap slightly towards closest screen edge (optional gentle magnetism)
      if (customPos) {
        try {
          sessionStorage.setItem(BUBBLE_STORAGE_KEY, JSON.stringify(customPos));
        } catch {}
      }
    } else {
      // Tap without drag -> Open Drawer!
      setShowGreeting(false);
      try { playEmotePopSound(); } catch {}
      setIsOpen(true);
    }
  };

  const handleOpenClick = () => {
    if (dragRef.current.hasMoved) return;
    setShowGreeting(false);
    try { playEmotePopSound(); } catch {}
    setIsOpen(true);
  };

  const ui = (
    <>
      {!isOpen && (
        <div
          ref={bubbleRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={
            customPos
              ? {
                  position: 'fixed',
                  left: `${customPos.x}px`,
                  top: `${customPos.y}px`,
                  zIndex: 47,
                  touchAction: 'none'
                }
              : undefined
          }
          className={`no-print select-none touch-none hidden md:block ${
            customPos
              ? ''
              : 'fixed md:bottom-5 md:right-5 z-[47]'
          }`}
        >
          {/* Adorable Floating Greeting Speech Bubble (Auto-fades or closeable) */}
          {showGreeting && (
            <div
              className="absolute -top-14 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-44 sm:w-48 p-2 rounded-2xl bg-gradient-to-r from-slate-950/95 via-indigo-950/95 to-purple-950/95 border-2 border-fuchsia-400/80 shadow-[0_8px_24px_rgba(168,85,247,0.45)] backdrop-blur-xl animate-fadeIn flex items-center justify-between gap-1.5 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenClick();
              }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 animate-wiggle" />
                <div className="min-w-0 text-left">
                  <div className="text-[11px] font-black text-white truncate">Hỏi Siêu Gia Sư AI ✨</div>
                  <div className="text-[9px] font-bold text-fuchsia-300 truncate">Song ngữ Anh – Trung V10</div>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowGreeting(false);
                }}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer shrink-0"
                title="Đóng bong bóng chào"
              >
                <X className="w-3 h-3" />
              </button>

              {/* Speech bubble pointer notch */}
              <div className="absolute -bottom-1.5 right-6 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-3 h-3 bg-indigo-950 border-r-2 border-b-2 border-fuchsia-400/80 rotate-45" />
            </div>
          )}

          {/* Compact Floating AI Copilot Trigger (Unobtrusive & Balanced Across All Screens) */}
          <button
            type="button"
            onClick={handleOpenClick}
            className={`group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full p-0.5 border border-white/55 shadow-[0_8px_22px_rgba(168,85,247,0.4)] cursor-pointer opacity-90 hover:opacity-100 transition-all duration-200 ${
              isDragging ? 'scale-105 cursor-grabbing opacity-100' : 'hover:scale-105 active:scale-95'
            }`}
            style={{
              background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 45%, #06b6d4 100%)'
            }}
            title="Hỏi Gia Sư AI Song Ngữ (Bấm để mở, kéo để di chuyển)"
            aria-label="Mở Gia Sư AI Song Ngữ"
          >
            {/* Kawaii Mascot Face Screen */}
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-950/90 border border-white/20 shadow-inner flex flex-col items-center justify-center overflow-hidden">
              {/* Kawaii Expressive Eyes */}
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
                    <div className="relative w-2 h-2 rounded-full bg-cyan-400 flex items-center justify-center">
                      <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                    <div className="relative w-2 h-2 rounded-full bg-cyan-400 flex items-center justify-center">
                      <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                  </>
                )}
              </div>

              {/* Rosy Cheeks & Smile */}
              <div className="flex items-center justify-between w-6 px-0.5 mt-0.5">
                <div className="w-1 h-0.5 rounded-full bg-pink-400/80" />
                <div className="w-2 h-1 border-b border-white/85 rounded-full" />
                <div className="w-1 h-0.5 rounded-full bg-pink-400/80" />
              </div>
            </div>

            {/* Compact AI Tag */}
            <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black text-[8.5px] shadow border border-white">
              AI
            </span>
          </button>
        </div>
      )}

      {isOpen && (
        <Suspense
          fallback={
            <div className="no-print fixed bottom-24 right-4 z-[99995] px-4 py-3 rounded-2xl bg-slate-950/95 border border-fuchsia-400/50 text-xs text-white font-black flex items-center gap-2 shadow-2xl">
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              Đang mở Bong Bóng Chat Siêu Gia Sư AI...
            </div>
          }
        >
          <GlobalAiCopilotDrawer
            activeTab={activeTab}
            currentUser={currentUser}
            onNavigateTab={onNavigateTab}
            addToast={addToast}
            initialPrompt={launchState.prompt}
            initialMode={launchState.mode}
            autoSendToken={launchState.token}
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
