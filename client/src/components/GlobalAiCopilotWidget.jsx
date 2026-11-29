import React, { useState, useEffect, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Loader2 } from 'lucide-react';
import { putSubsystemToSleep } from '../services/resourceLifecycleManager.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';

// True On-Demand Lazy Drawer with stale-chunk auto-recovery
const GlobalAiCopilotDrawer = lazyWithRetry(() => import('./GlobalAiCopilotDrawer.jsx'));

export default function GlobalAiCopilotWidget({
  activeTab = 'home',
  currentUser = null,
  onNavigateTab,
  addToast
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [launchState, setLaunchState] = useState({ prompt: '', mode: 'tutor', token: 0 });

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

  const ui = (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="no-print fixed bottom-[calc(env(safe-area-inset-bottom,0px)+76px)] right-2.5 md:bottom-4 md:right-4 z-[46] group flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-cyan-500 text-white font-black text-[11px] sm:text-sm shadow-[0_8px_28px_rgba(168,85,247,0.45)] border border-white/30 hover:scale-105 active:scale-95 transition cursor-pointer"
          title="Mở Siêu Gia Sư AI Song Ngữ (Đang ngủ tiết kiệm RAM — Bấm để đánh thức)"
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-200 shrink-0" />
          <span className="sm:hidden">Gia Sư AI</span>
          <span className="hidden sm:inline">Siêu Gia Sư AI</span>
          <span className="hidden sm:inline px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
            V8.0
          </span>
        </button>
      )}

      {isOpen && (
        <Suspense
          fallback={
            <div className="no-print fixed bottom-24 right-4 z-[99995] px-4 py-3 rounded-2xl bg-slate-950/95 border border-fuchsia-400/50 text-xs text-white font-black flex items-center gap-2 shadow-2xl">
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              Đang đánh thức Siêu Gia Sư AI...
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
