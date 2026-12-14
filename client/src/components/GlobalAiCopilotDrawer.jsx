import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Send,
  X,
  Volume2,
  PenTool,
  BookOpen,
  Settings,
  Trash2,
  Bot,
  Loader2,
  Key,
  Zap,
  ChevronDown,
  ShieldCheck,
  CheckCircle
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import {
  upsertDailyPlanItem,
  batchImportDailyPlan,
  deleteDailyPlanItem
} from '../services/dailyPlannerService.js';
import {
  AI_MODES,
  GEMINI_KEY_STORAGE,
  getContextPresetPrompts,
  probeAiEngineStatus,
  askGlobalAiTutor,
  saveUserGeminiKey
} from '../services/globalAiEngine.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import {
  VAULT_AI_HISTORY_KEY,
  safeLocalGet,
  safeLocalSet,
  saveAiMessageToVault,
  recordUserAction
} from '../services/userStateVault.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

function renderFormattedLine(line, idx) {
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

function parseAiMessageContent(rawContent) {
  const text = String(rawContent || '');
  const actionMatch = text.match(/:::system_action\s*([\s\S]*?)\s*:::/i);
  let action = null;
  let cleanText = text;

  if (actionMatch) {
    try {
      action = JSON.parse(actionMatch[1]);
      cleanText = text.replace(/:::system_action[\s\S]*?:::/gi, '').trim();
    } catch (e) {
      console.warn('Failed to parse system action JSON:', e);
    }
  }

  return { cleanText, action };
}

export default function GlobalAiCopilotDrawer({
  activeTab = 'home',
  currentUser = null,
  onNavigateTab,
  addToast,
  initialPrompt = '',
  initialMode = 'tutor',
  autoSendToken = 0,
  onClose
}) {
  const [mode, setMode] = useState(initialMode || 'tutor');
  const [input, setInput] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => safeLocalGet(GEMINI_KEY_STORAGE, '') || '');
  const [isExecutingAction, setIsExecutingAction] = useState(null);
  const [executedActions, setExecutedActions] = useState({});
  const [engineStatus, setEngineStatus] = useState({
    workersAiReady: false,
    hasGeminiKey: false,
    activeLabel: '⚡ AI Song Ngữ V11 3D'
  });

  const [messages, setMessages] = useState(() => {
    const saved = safeLocalGet(VAULT_AI_HISTORY_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return [
      {
        id: 'welcome_ai_v11',
        role: 'assistant',
        providerLabel: '⚡ Siêu Trí Tuệ Quản Trị & Song Ngữ V11.0 3D',
        content:
          'Xin chào! Mình là **Siêu Trí Tuệ Quản Trị & Gia Sư AI Toàn Diện V11.0**.\n\n• **Dành cho Học Viên:** Hỏi ngữ pháp A0–C2 / HSK 1–9, sửa câu nâng band, chiết tự 214 bộ thủ & lập lộ trình.\n• **Dành cho Quản Trị Viên (Admin Autopilot):** Gõ lệnh chẩn đoán hệ thống, bật/tắt bảo trì, đổi theme 3D, thêm từ vựng, hoặc dọn lỗi — Mình sẽ chuẩn bị sẵn nút **"⚡ Thực thi ngay"** vào Cloudflare SQLite!',
        ts: Date.now()
      }
    ];
  });

  const scrollEndRef = useRef(null);
  const lastTokenRef = useRef(0);
  const presetPrompts = useMemo(() => getContextPresetPrompts(activeTab, mode), [activeTab, mode]);

  const handleExecuteAction = async (msgId, action) => {
    if (!action || !action.type) return;
    setIsExecutingAction(msgId);
    playClickSound();

    try {
      let resultMsg = '✅ Đã thực thi thành công tác vụ vào hệ thống thật!';
      switch (action.type) {
        case 'UPDATE_CONFIG':
          await adminApi.updateConfig(action.payload || {});
          resultMsg = '✅ Đã cập nhật cấu hình hệ thống lên Cloudflare SQLite!';
          break;
        case 'TOGGLE_MODULE':
          if (action.payload?.moduleKey) {
            await adminApi.updateModule(action.payload.moduleKey, {
              enabled: action.payload.enabled !== undefined ? action.payload.enabled : true
            });
            resultMsg = `✅ Đã thay đổi trạng thái module "${action.payload.moduleKey}"!`;
          }
          break;
        case 'ADD_VOCAB':
          await adminApi.saveVocab({ ...(action.payload || {}), action: 'upsert' });
          resultMsg = `✅ Đã lưu từ vựng Tiếng Anh "${action.payload?.word || ''}" vào SQLite!`;
          break;
        case 'ADD_CHINESE':
          await adminApi.saveChinese({ ...(action.payload || {}), action: 'upsert' });
          resultMsg = `✅ Đã lưu từ Tiếng Trung HSK "${action.payload?.hanzi || ''}" vào SQLite!`;
          break;
        case 'ADD_LESSON':
          await adminApi.saveLesson(action.payload || {});
          resultMsg = `✅ Đã tạo Unit bài học "${action.payload?.title || ''}"!`;
          break;
        case 'ADD_HOMEWORK':
          await adminApi.saveHomework(action.payload || {});
          resultMsg = `✅ Đã lưu bài tập cho học viên!`;
          break;
        case 'CLEAR_ERRORS':
          await adminApi.clearResolvedErrors();
          resultMsg = '🧹 Đã dọn sạch toàn bộ log lỗi đã xử lý!';
          break;
        case 'PURGE_TRASH':
          await adminApi.purgeTrash(action.payload?.id || null);
          resultMsg = '🔥 Đã dọn sạch các mục trong Thùng Rác!';
          break;
        case 'SET_FEATURE_FLAG':
          await adminApi.saveFeatureFlag(action.payload || {});
          resultMsg = `🚩 Đã lưu Feature Flag "${action.payload?.name || ''}"!`;
          break;
        case 'BACKUP_SYSTEM': {
          const backupData = await adminApi.exportBackup();
          const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `kids_academy_backup_${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          resultMsg = '📦 Đã xuất và tải về bản sao lưu SQLite thành công!';
          break;
        }
        case 'ADMIN_HEALTH_AUTOFIX': {
          const fix = await adminApi.runOmniAutofix();
          resultMsg = `⚡ Omni Auto-Fix hoàn tất! Dọn ${fix.clearedResolvedErrors || 0} lỗi resolved • ${fix.plannerCount || 0} lịch trình • Rev #${fix.revision || 1}`;
          break;
        }
        case 'PLANNER_UPSERT_ITEM':
          await upsertDailyPlanItem(action.payload || {});
          resultMsg = `📅 Đã lưu "${action.payload?.title || 'Mục lịch mới'}" vào Kế Hoạch Hằng Ngày!`;
          onNavigateTab?.('daily_planner');
          break;
        case 'PLANNER_BATCH_GENERATE': {
          const batchItems = Array.isArray(action.payload?.items) ? action.payload.items : [];
          await batchImportDailyPlan(batchItems, action.payload?.mode || 'merge');
          resultMsg = `📅 Siêu AI đã nạp thành công ${batchItems.length} mốc vào Kế Hoạch Hằng Ngày!`;
          onNavigateTab?.('daily_planner');
          break;
        }
        case 'PLANNER_DELETE_ITEM':
          if (action.payload?.id) {
            await deleteDailyPlanItem(action.payload.id);
            resultMsg = '🗑️ Đã xóa mục khỏi Kế Hoạch Hằng Ngày!';
          }
          break;
        case 'TEST_CUTE_BELL':
          window.dispatchEvent(
            new CustomEvent('kids-trigger-cute-alarm', {
              detail: { toneId: action.payload?.toneId || 'kitty_bell', isTest: true }
            })
          );
          resultMsg = '🔔 Đã kích hoạt Chuông Báo Siêu Cute!';
          break;
        case 'NAVIGATE_TO_TAB':
          if (action.payload?.tab) {
            onNavigateTab?.(action.payload.tab);
            onClose?.();
            resultMsg = `🚀 Đang mở phân hệ "${action.payload.tab}"!`;
          }
          break;
        default:
          throw new Error(`Hành động AI "${action.type || 'UNKNOWN'}" không được hỗ trợ hoặc không nằm trong danh sách cho phép.`);
      }

      setExecutedActions((prev) => ({ ...prev, [msgId]: true }));
      addToast?.(resultMsg, 'success');
      try { playMatchSound(); } catch {}
      window.dispatchEvent(new CustomEvent('kids-system-config-updated'));
    } catch (err) {
      console.error('Execution error:', err);
      addToast?.(
        err?.status === 401
          ? '🔒 Yêu cầu đăng nhập tài khoản Quản Trị Viên để thực thi!'
          : `❌ Lỗi thực thi: ${err?.message || 'Không thể áp dụng'}`,
        'error'
      );
    } finally {
      setIsExecutingAction(null);
    }
  };

  useEffect(() => {
    probeAiEngineStatus().then(setEngineStatus);
  }, []);

  useEffect(() => {
    setTimeout(() => scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [messages.length]);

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

  useEffect(() => {
    if (autoSendToken && autoSendToken !== lastTokenRef.current && initialPrompt) {
      lastTokenRef.current = autoSendToken;
      setMode(initialMode || 'tutor');
      handleSend(initialPrompt, initialMode || 'tutor');
    }
  }, [autoSendToken, initialPrompt, initialMode]);

  const handleSaveGeminiKey = () => {
    saveUserGeminiKey(geminiKeyInput);
    probeAiEngineStatus().then(setEngineStatus);
    setShowSettings(false);
    addToast?.(
      geminiKeyInput.trim()
        ? '✨ Đã lưu Google Gemini API Key vào Vault!'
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
        content: '✨ Đã làm mới đoạn chat! Hãy nhập câu hỏi Tiếng Anh, Tiếng Trung hoặc Chữ Hán ngay.',
        ts: Date.now()
      }
    ];
    setMessages(reset);
    safeLocalSet(VAULT_AI_HISTORY_KEY, reset);
  };

  const drawerUi = (
    <>
      {/* Mobile Dim Backdrop with fast close on tap outside */}
      <div
        className="no-print fixed inset-0 z-[99994] bg-slate-950/75 backdrop-blur-sm sm:hidden animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="no-print fixed inset-x-0 bottom-0 top-[env(safe-area-inset-top,0px)] sm:top-auto sm:inset-auto sm:bottom-6 sm:right-6 z-[99995] w-full sm:w-[480px] md:w-[510px] h-[calc(100dvh-env(safe-area-inset-top,0px))] sm:h-[660px] sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 border-fuchsia-400/50 bg-[#070b16]/98 backdrop-blur-2xl shadow-[0_20px_80px_rgba(0,0,0,0.9)] overflow-hidden animate-fadeIn pb-[env(safe-area-inset-bottom,0px)] sm:pb-0">
        
        {/* Mobile Pull Handle Indicator */}
        <div
          className="w-full flex justify-center py-1 sm:hidden cursor-pointer bg-slate-950/60"
          onClick={onClose}
          title="Vuốt hoặc bấm để đóng"
        >
          <div className="w-12 h-1 rounded-full bg-white/30" />
        </div>

        <div className="px-4 py-3 bg-gradient-to-r from-fuchsia-950/90 via-indigo-950/90 to-slate-900 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black text-white truncate flex items-center gap-1.5">
              <span>Siêu Trí Tuệ Omni-Governor AI V12</span>
              {mode === 'admin_ops' && (
                <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 text-[9px] font-black uppercase shadow">
                  ⚡ Omni
                </span>
              )}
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
            title="Cấu hình Gemini Key & Engine"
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
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            title="Đóng & Cho AI ngủ đông để giải phóng RAM"
          >
            <ChevronDown className="w-4 h-4 sm:hidden" />
            <X className="w-4 h-4 hidden sm:block" />
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="p-3 bg-slate-900/95 border-b border-amber-400/25 space-y-2 text-xs shrink-0">
          <div className="font-black text-amber-300 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" /> Tùy chọn: Google Gemini API Key cá nhân
          </div>
          <p className="text-[11px] text-slate-300">
            Mặc định chạy <strong>Cloudflare Workers AI Edge</strong> miễn phí không cần Key.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={geminiKeyInput}
              onChange={(e) => setGeminiKeyInput(e.target.value)}
              placeholder="AIza... (Để trống để dùng Workers AI)"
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

      <div className="px-3 py-2 bg-slate-950/90 border-b border-white/[0.07] grid grid-cols-2 sm:grid-cols-5 gap-1.5 shrink-0">
        {AI_MODES.map((m) => {
          const isActive = mode === m.id;
          const isAdmin = m.id === 'admin_ops';
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`w-full px-2 py-1.5 rounded-xl text-[10.5px] sm:text-[11px] font-black border cursor-pointer truncate text-center transition ${
                isActive
                  ? isAdmin
                    ? 'bg-gradient-to-r from-amber-500/30 to-fuchsia-500/30 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                    : 'bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/30 border-cyan-400 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
              }`}
              title={m.desc}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const { cleanText, action } = isUser
            ? { cleanText: msg.content, action: null }
            : parseAiMessageContent(msg.content);

          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}>
              <div
                className={`max-w-[94%] sm:max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] space-y-1.5 ${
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
                  {cleanText.split('\n').map((line, idx) => renderFormattedLine(line, idx))}
                </div>

                {/* 1-Click Interactive Action Execution Card for Master System Brain */}
                {action && (
                  <div className="mt-2.5 p-3 rounded-2xl bg-gradient-to-br from-indigo-950/90 via-slate-900/95 to-slate-950 border border-cyan-400/50 shadow-xl space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                      <span className="text-[11px] font-black text-cyan-300 flex items-center gap-1.5 truncate">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        {action.label || 'Lệnh Quản Trị Hệ Thống'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[9px] font-bold uppercase tracking-wider shrink-0">
                        {action.type}
                      </span>
                    </div>

                    {action.summary && (
                      <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                        {action.summary}
                      </p>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        disabled={isExecutingAction === msg.id || executedActions[msg.id]}
                        onClick={() => handleExecuteAction(msg.id, action)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          executedActions[msg.id]
                            ? 'bg-emerald-500/30 border border-emerald-400 text-emerald-200'
                            : isExecutingAction === msg.id
                            ? 'bg-cyan-500/30 border border-cyan-400 text-cyan-200 animate-pulse'
                            : 'bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-cyan-500 text-white shadow-lg hover:scale-102 active:scale-98'
                        }`}
                      >
                        {executedActions[msg.id] ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-300" /> Đã thực thi thành công!
                          </>
                        ) : isExecutingAction === msg.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300" /> Đang ghi vào SQLite...
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5 text-amber-300 fill-current" /> Thực thi vào Hệ thống thật ⚡
                          </>
                        )}
                      </button>

                      <span className="text-[9px] text-slate-400 font-mono-code">
                        Cloudflare SQLite
                      </span>
                    </div>
                  </div>
                )}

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
                          openInChineseWritingStudio(msg.hanziChars.join(''));
                          onNavigateTab?.('chinese_writing');
                          onClose?.();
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
                          onClose?.();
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
                          onClose?.();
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
            <span>Siêu AI đang nạp tri thức &amp; trả lời...</span>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      <div className="px-3 py-2 border-t border-white/[0.06] bg-slate-950/80 flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto custom-scrollbar shrink-0">
        {presetPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(p)}
            className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-indigo-500/25 border border-white/10 hover:border-indigo-400/50 text-[10.5px] sm:text-[11px] text-slate-300 hover:text-white cursor-pointer transition text-left"
          >
            ✨ {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-slate-950 border-t border-white/10 flex items-center gap-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi ngữ pháp Anh/Trung, chiết tự chữ Hán, hoặc sửa câu..."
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
  </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(drawerUi, document.body);
  }
  return drawerUi;
}
