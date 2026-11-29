import React, { useState, useEffect, useRef, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Loader2, X, MessageSquareHeart } from 'lucide-react';
import { putSubsystemToSleep } from '../services/resourceLifecycleManager.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { playEmotePopSound, playClickSound } from '../utils/gameAudio.js';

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
  const [showGreeting, setShowGreeting] = useState(true);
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

  // Mascot Blinking micro-loop (every 3.6s, blinks for 160ms)
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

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
          className={`no-print select-none touch-none ${
            customPos
              ? ''
              : 'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+78px)] right-3 md:bottom-6 md:right-6 z-[47]'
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

          {/* 3D Kawaii Floating Chat Bubble Mascot */}
          <button
            type="button"
            onClick={handleOpenClick}
            className={`btn-3d-kawaii group relative flex items-center justify-center w-13 h-13 sm:w-15 sm:h-15 rounded-full p-0.5 border-2 border-white/60 shadow-[0_12px_36px_rgba(168,85,247,0.55),inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-3px_6px_rgba(0,0,0,0.35)] cursor-pointer transition-transform duration-200 ${
              isDragging ? 'scale-105 cursor-grabbing' : 'hover:scale-108 active:scale-95'
            }`}
            style={{
              background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 45%, #06b6d4 100%)'
            }}
            title="Bong bóng Chat Siêu Gia Sư AI V10 (Bấm để mở, kéo để di chuyển bất kỳ đâu)"
            aria-label="Mở Siêu Gia Sư AI Song Ngữ"
          >
            {/* Specular 3D Gloss Highlight Crescent on top-left */}
            <div className="absolute top-1 left-2 w-5 h-3 rounded-full bg-gradient-to-b from-white/70 via-white/20 to-transparent rotate-[-25deg] pointer-events-none" />

            {/* Glowing Online Ring / Ripple */}
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-fuchsia-500/30 to-cyan-400/30 blur-sm pointer-events-none animate-pulse-glow" />

            {/* Kawaii Mascot Face Screen */}
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-950/85 border border-white/20 shadow-inner flex flex-col items-center justify-center overflow-hidden">
              {/* Golden Head Antenna with pulsing light */}
              <div className="absolute top-0.5 w-1 h-1.5 bg-amber-400/80 rounded-t-sm flex items-start justify-center">
                <div className="w-1.5 h-1.5 -mt-1 rounded-full bg-amber-300 shadow-[0_0_8px_#f59e0b] animate-ping" />
              </div>

              {/* Kawaii Expressive Eyes */}
              <div className="flex items-center gap-2 mt-1 transition-all duration-150">
                {isHovered ? (
                  // Happy Arc Eyes on hover ^ ‿ ^
                  <>
                    <span className="text-[11px] font-black text-cyan-300 leading-none">^</span>
                    <span className="text-[11px] font-black text-cyan-300 leading-none">^</span>
                  </>
                ) : isBlinking ? (
                  // Blinking slit eyes
                  <>
                    <div className="w-2 h-0.5 rounded-full bg-cyan-300" />
                    <div className="w-2 h-0.5 rounded-full bg-cyan-300" />
                  </>
                ) : (
                  // Cute round glowing eyes with sparkle pupils
                  <>
                    <div className="relative w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                    <div className="relative w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-white absolute top-0.5 left-0.5" />
                    </div>
                  </>
                )}
              </div>

              {/* Rosy Kawaii Blushing Cheeks & Smile */}
              <div className="flex items-center justify-between w-7 px-0.5 mt-0.5">
                <div className="w-1.5 h-1 rounded-full bg-pink-400/80 blur-[0.3px]" />
                <div className="w-2 h-1 border-b-2 border-white/80 rounded-full" />
                <div className="w-1.5 h-1 rounded-full bg-pink-400/80 blur-[0.3px]" />
              </div>
            </div>

            {/* Top-Right Badge: AI V10 */}
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 font-black text-[9px] shadow-md border border-white flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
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
