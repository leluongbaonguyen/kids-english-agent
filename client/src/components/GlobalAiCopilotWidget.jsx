import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles, Send, X, Volume2, PenTool, BookOpen, Settings, Trash2,
  Bot, User, Loader2, Key, Zap, ChevronDown
} from 'lucide-react';
import {
  AI_MODES,
  GEMINI_KEY_STORAGE,
  getContextPresetPrompts,
  probeAiEngineStatus,
  askGlobalAiTutor,
  saveUserGeminiKey
} from '../services/globalAiEngine.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import {
  VAULT_AI_HISTORY_KEY,
  safeLocalGet,
  safeLocalSet,
  saveAiMessageToVault,
  recordUserAction
} from '../services/userStateVault.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

function renderFormattedLine(line, idx) {
  // Simple lightweight bold + code span formatter without extra deps
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <div key={idx} className="leading-relaxed">
      {parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={pIdx} className="text-amber-200 font-black">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={pIdx}
              className="px-1.5 py-0.5 rounded bg-slate-900 border border-cyan-400/30 text-cyan-200 font-mono-code text-[11px]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={pIdx}>{part}</React.Fragment>;
      })}
    </div>
  );
}

export default function GlobalAiCopilotWidget({
  activeTab = 'home',
  currentUser = null,
  onNavigateTab,
  addToast
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('tutor');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => safeLocalGet(GEMINI_KEY_STORAGE, '') || '');
  const [engineStatus, setEngineStatus] = useState({
    workersAiReady: false,
    hasGeminiKey: false,
    activeLabel: '⚡ AI Song Ngữ V8.0'
  });

  const [messages, setMessages] = useState(() => {
    const saved = safeLocalGet(VAULT_AI_HISTORY_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return [
      {
        id: 'welcome_ai_v8',
        role: 'assistant',
        providerLabel: '⚡ Siêu Gia Sư Song Ngữ V8.0',
        content:
          'Xin chào! Mình là **Siêu Gia Sư AI Song Ngữ Anh – Trung** tích hợp toàn hệ thống (Cloudflare Workers AI Edge + Google Gemini + Kho Tri Thức 1,500 Từ Anh / 2,310 Từ Trung / 214 Bộ Thủ / Ngữ Pháp A0–C2 & HSK 1–9).\n\nBạn có thể hỏi bất kỳ điều gì, gửi câu cần sửa chuẩn IELTS/HSK, hoặc bấm **"Chiết tự chữ Hán"** để mình tách bộ thủ & bật chế độ tập viết từng nét ngay!',
        ts: Date.now()
      }
    ];
  });

  const scrollEndRef = useRef(null);
  const presetPrompts = useMemo(() => getContextPresetPrompts(activeTab), [activeTab]);

  useEffect(() => {
    if (isOpen) {
      probeAiEngineStatus().then(setEngineStatus);
      setTimeout(() => scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 120);
    }
  }, [isOpen, messages.length]);

  const handleSend = async (overridePrompt = null, overrideMode = null) => {
    const query = String(overridePrompt ?? input).trim();
    if (!query || isLoading) return;

    const useMode = overrideMode || mode;
    if (!overridePrompt) setInput('');
    playClickSound();

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: query,
      ts: Date.now()
    };

    setMessages((prev) => [...prev.slice(-50), userMsg]);
    saveAiMessageToVault(userMsg);
    recordUserAction('ai_ask', `Hỏi AI (${useMode}): "${query.slice(0, 48)}"`, { tab: activeTab });

    setIsLoading(true);
    try {
      const res = await askGlobalAiTutor({
        query,
        mode: useMode,
        history: messages,
        activeTab,
        userProfile: currentUser
      });

      const assistantMsg = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        providerLabel: res.providerLabel,
        hanziChars: res.rag?.hanziChars || [],
        hasEnTopics: (res.rag?.matches?.enTopics?.length || 0) > 0,
        hasZhTopics: (res.rag?.matches?.zhTopics?.length || 0) > 0,
        ts: Date.now()
      };

      setMessages((prev) => [...prev.slice(-50), assistantMsg]);
      saveAiMessageToVault(assistantMsg);
      playMatchSound();
    } catch (err) {
      addToast?.(`⚠️ Trợ lý AI tạm bận: ${err?.message || 'Thử lại sau'}`, 'warning');
    } finally {
      setIsLoading(false);
    }
  };

  // Global listener so any screen ("AI Chiết Tự", Theory Book, Dictionary...) can summon Copilot!
  useEffect(() => {
    const handler = (e) => {
      const prompt = e?.detail?.prompt || '';
      const requestedMode = e?.detail?.mode || 'tutor';
      setMode(requestedMode);
      setIsOpen(true);
      if (prompt) {
        if (e?.detail?.autoSend) {
          setTimeout(() => handleSend(prompt, requestedMode), 120);
        } else {
          setInput(prompt);
        }
      }
    };
    window.addEventListener('kids-open-ai-copilot', handler);
    return () => window.removeEventListener('kids-open-ai-copilot', handler);
  });

  const handleSaveGeminiKey = () => {
    saveUserGeminiKey(geminiKeyInput);
    probeAiEngineStatus().then(setEngineStatus);
    setShowSettings(false);
    addToast?.(
      geminiKeyInput.trim()
        ? '✨ Đã lưu Google Gemini API Key vào Vault bảo mật trình duyệt!'
        : '⚡ Đã chuyển sang chế độ Cloudflare Workers AI Edge mặc định.',
      'success'
    );
  };

  const handleClearChat = () => {
    const reset = [
      {
        id: `welcome_${Date.now()}`,
        role: 'assistant',
        providerLabel: engineStatus.activeLabel,
        content: '✨ Đã làm mới khung trò chuyện! Mình sẵn sàng hỗ trợ Tiếng Anh A0–C2, Tiếng Trung HSK 1–9 & 214 Bộ Thủ ngay.',
        ts: Date.now()
      }
    ];
    setMessages(reset);
    safeLocalSet(VAULT_AI_HISTORY_KEY, reset);
  };

  const ui = (
    <>
      {/* Floating AI Copilot Dock Launcher Button (above MobileBottomBar on mobile) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setIsOpen(true);
          }}
          className="no-print fixed bottom-20 md:bottom-5 left-3 sm:left-5 z-[9990] group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-cyan-500 text-white font-black text-xs sm:text-sm shadow-[0_8px_28px_rgba(168,85,247,0.5)] border border-white/30 hover:scale-105 active:scale-95 transition cursor-pointer"
          title="Mở Siêu Gia Sư AI Song Ngữ Anh – Trung Toàn Hệ Thống"
        >
          <Sparkles className="w-4 h-4 text-amber-200 animate-pulse shrink-0" />
          <span>Siêu Gia Sư AI</span>
          <span className="hidden sm:inline px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
            V8.0
          </span>
        </button>
      )}

      {/* Full Featured Floating AI Copilot Drawer */}
      {isOpen && (
        <div className="no-print fixed inset-0 sm:inset-auto sm:bottom-4 sm:left-4 z-[99995] w-full sm:w-[460px] md:w-[510px] h-[100dvh] sm:h-[640px] sm:max-h-[88vh] flex flex-col sm:rounded-3xl border border-fuchsia-400/40 bg-[#070b16]/98 backdrop-blur-xl shadow-[0_20px_70px_rgba(0,0,0,0.85)] overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-fuchsia-950/90 via-indigo-950/90 to-slate-900 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate flex items-center gap-1.5">
                  Siêu Gia Sư AI Toàn Hệ Thống
                </div>
                <div className="text-[10px] font-bold text-cyan-300 truncate">
                  {engineStatus.activeLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                className={`p-1.5 rounded-xl border cursor-pointer transition ${
                  showSettings
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                }`}
                title="Cấu hình Gemini Key (Tùy chọn) & Engine"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-rose-300 cursor-pointer"
                title="Làm mới đoạn chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                title="Thu gọn"
              >
                <ChevronDown className="w-4 h-4 sm:hidden" />
                <X className="w-4 h-4 hidden sm:block" />
              </button>
            </div>
          </div>

          {/* Optional BYOK Gemini Settings Strip */}
          {showSettings && (
            <div className="p-3 bg-slate-900/95 border-b border-amber-400/25 space-y-2 text-xs shrink-0">
              <div className="font-black text-amber-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" /> Tùy chọn: Nâng cấp thêm bằng Google Gemini API Key cá nhân
              </div>
              <p className="text-[11px] text-slate-300">
                Mặc định hệ thống đã chạy <strong>Cloudflare Workers AI Edge</strong> miễn phí không cần Key. Bạn có thể dán Gemini API Key (từ Google AI Studio) nếu muốn ưu tiên mô hình Gemini 2.0 Flash:
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder="AIza... (Để trống để dùng Cloudflare Workers AI)"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleSaveGeminiKey}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black cursor-pointer shrink-0"
                >
                  Lưu Key
                </button>
              </div>
            </div>
          )}

          {/* Mode Selector Tabs */}
          <div className="px-3 py-2 bg-slate-950/90 border-b border-white/[0.07] flex items-center gap-1.5 overflow-x-auto shrink-0">
            {AI_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer whitespace-nowrap shrink-0 transition ${
                  mode === m.id
                    ? 'bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/30 border-cyan-400 text-white'
                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Chat Message Stream */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] space-y-1.5 ${
                      isUser
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold rounded-br-sm'
                        : 'bg-slate-900/95 border border-white/12 text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    {!isUser && msg.providerLabel && (
                      <div className="text-[10px] font-black text-fuchsia-300 flex items-center gap-1 pb-0.5 border-b border-white/[0.06]">
                        <Zap className="w-3 h-3 text-amber-300" />
                        <span>{msg.providerLabel}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      {String(msg.content || '')
                        .split('\n')
                        .map((line, idx) => renderFormattedLine(line, idx))}
                    </div>

                    {/* Smart Action Bridges inside Assistant Messages */}
                    {!isUser && (
                      <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => {
                            const text = String(msg.content || '').replace(/[*`#]/g, '').slice(0, 260);
                            if (/[\u4e00-\u9fff]/.test(text)) {
                              const zhOnly = text.match(/[\u4e00-\u9fff，。！？]+/g)?.join(' ') || text;
                              speakChineseWord(zhOnly, '', { slow: true, zhMode: 'natural', delayMs: 0 });
                            } else {
                              speakWord(text, { delayMs: 0 });
                            }
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-cyan-500/20 border border-white/10 text-[10px] font-bold text-cyan-300 cursor-pointer flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" /> Đọc mẫu
                        </button>

                        {Array.isArray(msg.hanziChars) && msg.hanziChars.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateTab?.('chinese_writing');
                              setIsOpen(false);
                            }}
                            className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-[10px] font-bold text-amber-200 cursor-pointer flex items-center gap-1"
                          >
                            <PenTool className="w-3 h-3" /> Tập Viết "{msg.hanziChars.slice(0, 2).join('')}"
                          </button>
                        )}

                        {msg.hasEnTopics && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateTab?.('english_theory');
                              setIsOpen(false);
                            }}
                            className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/35 text-[10px] font-bold text-sky-200 cursor-pointer flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3" /> Mở Sách Anh A0–C2
                          </button>
                        )}

                        {msg.hasZhTopics && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateTab?.('chinese_theory');
                              setIsOpen(false);
                            }}
                            className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-[10px] font-bold text-rose-200 cursor-pointer flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3" /> Mở Sách Trung HSK 1–9
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-fuchsia-400/35 text-xs text-fuchsia-200 w-fit">
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                <span>Siêu AI đang tra cứu toàn bộ 3,800+ từ &amp; lý thuyết để trả lời...</span>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Context-aware Preset Prompt Chips */}
          <div className="px-3 py-2 border-t border-white/[0.06] bg-slate-950/80 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {presetPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-indigo-500/25 border border-white/10 hover:border-indigo-400/50 text-[11px] text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0 transition"
              >
                ✨ {p}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-slate-950 border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi ngữ pháp Anh/Trung, gõ chữ Hán cần chiết tự, hoặc nhờ sửa câu..."
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-cyan-500 disabled:opacity-40 text-white font-black text-xs cursor-pointer flex items-center gap-1 shadow-lg shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(ui, document.body);
  }
  return ui;
}
