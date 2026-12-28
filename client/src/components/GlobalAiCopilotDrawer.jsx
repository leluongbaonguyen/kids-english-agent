import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  CheckCircle,
  MessageSquare,
  BarChart3,
  Target,
  Bell,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  Maximize2,
  Minimize2,
  RefreshCw,
  ArrowRight,
  Lock,
  Unlock
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import {
  runClientRootDiagnostic,
  runClientRootSelfHeal
} from '../services/rootSystemGovernance.js';
import {
  jumpToEnglishRoadmapTarget,
  jumpToChineseRoadmapTarget,
  saveRoadmapGoalsToBackend
} from '../services/roadmapService.js';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import {
  upsertDailyPlanItem,
  batchImportDailyPlan,
  deleteDailyPlanItem,
  toggleDailyPlanItemDone,
  addTodayWaterMl
} from '../services/dailyPlannerService.js';
import { claimDailyQuestReward } from '../services/learningProgressHub.js';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import {
  AI_MODES,
  GEMINI_KEY_STORAGE,
  getContextPresetPrompts,
  probeAiEngineStatus,
  askGlobalAiTutor,
  saveUserGeminiKey,
  extractSpeakableSnippet
} from '../services/globalAiEngine.js';
import {
  AI_LIVE_CONTEXT_EVENT,
  EN_VOCAB_TOTAL,
  GAME_CATALOG_META,
  collectSystemAnalyticsSnapshot,
  evaluateSmartReminders,
  getAiCoachPrefs,
  saveAiCoachPrefs,
  snoozeReminder,
  toggleMuteReminder,
  clearMutedAndSnoozedReminders,
  getAiLiveContext,
  dispatchArenaCommand,
  openHanziStudioLightweight,
  buildLiveExerciseHint,
  buildGameStrategyGuide,
  parseAllSystemActions
} from '../services/aiCoachHub.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import {
  VAULT_AI_HISTORY_KEY,
  safeLocalGet,
  safeLocalSet,
  saveAiMessageToVault,
  recordUserAction
} from '../services/userStateVault.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';
import {
  getLiveSystemSnapshot,
  refreshLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  getActiveAiPersonas
} from '../services/liveSystemConfig.js';

const DRAWER_VIEWS = [
  { id: 'chat', icon: MessageSquare, label: 'Chat AI' },
  { id: 'analytics', icon: BarChart3, label: 'Phân tích' },
  { id: 'coach', icon: Target, label: 'Giải bài' },
  { id: 'reminders', icon: Bell, label: 'Nhắc nhở' }
];

function renderFormattedLine(line, idx) {
  const trimmed = line.trim();
  if (!trimmed) return <div key={idx} className="h-1" />;
  const isHeading = /^#{1,3}\s+/.test(trimmed);
  const content = isHeading ? trimmed.replace(/^#{1,3}\s+/, '') : line;
  const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <div key={idx} className={isHeading ? 'font-black text-amber-200 text-xs sm:text-sm pt-1' : 'leading-relaxed'}>
      {parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={pIdx} className="text-amber-200 font-black">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={pIdx}
              className="px-1.5 py-[1px] rounded bg-slate-950 border border-cyan-400/30 text-cyan-200 font-mono text-[11px]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <em key={pIdx} className="text-cyan-100/95">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <React.Fragment key={pIdx}>{part}</React.Fragment>;
      })}
    </div>
  );
}

function MiniRadarPentagon({ axes = [] }) {
  if (!axes.length) return null;
  const cx = 110;
  const cy = 96;
  const radius = 64;
  const count = axes.length;
  const pointAt = (i, r) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };
  const rings = [0.25, 0.5, 0.75, 1];
  const dataPts = axes
    .map((a, i) => pointAt(i, (Math.max(6, Number(a.value) || 0) / 100) * radius).join(','))
    .join(' ');

  return (
    <svg viewBox="0 0 220 192" className="w-full max-w-[200px] h-auto mx-auto select-none" aria-label="Biểu đồ radar 5 trục năng lực">
      {rings.map((k) => (
        <polygon
          key={k}
          points={axes.map((_, i) => pointAt(i, radius * k).join(',')).join(' ')}
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="1"
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pointAt(i, radius);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(148,163,184,0.18)" strokeWidth="1" />;
      })}
      <polygon points={dataPts} fill="rgba(168,85,247,0.34)" stroke="#22d3ee" strokeWidth="2" />
      {axes.map((a, i) => {
        const [px, py] = pointAt(i, (Math.max(6, Number(a.value) || 0) / 100) * radius);
        const [lx, ly] = pointAt(i, radius + 19);
        return (
          <g key={a.id || i}>
            <circle cx={px} cy={py} r="3.2" fill={a.color || '#22d3ee'} stroke="#0f172a" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#e2e8f0"
              fontSize="8.5"
              fontWeight="800"
            >
              {a.label}
            </text>
            <text
              x={lx}
              y={ly + 10}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={a.color || '#67e8f9'}
              fontSize="8"
              fontWeight="900"
            >
              {a.value}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function GlobalAiCopilotDrawer({
  activeTab = 'home',
  currentUser = null,
  canUseDailyPlanner = false,
  onNavigateTab,
  addToast,
  launchState = null,
  isOrbHidden = false,
  onToggleOrbHidden = null,
  onRemindersChanged,
  onClose
}) {
  const [activeView, setActiveView] = useState(launchState?.view || 'chat');
  const learner = useLearnerIdentity(currentUser);
  const [mode, setMode] = useState(launchState?.mode || 'tutor');
  const [input, setInput] = useState(launchState?.prompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isWide, setIsWide] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => safeLocalGet(GEMINI_KEY_STORAGE, '') || '');
  const [isExecutingKey, setIsExecutingKey] = useState(null);
  const [executedKeys, setExecutedKeys] = useState({});
  const [snapshot, setSnapshot] = useState(() => collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner }));
  const [prefs, setPrefs] = useState(() => getAiCoachPrefs());
  const [liveCtx, setLiveCtx] = useState(() => getAiLiveContext());
  const [hintStep, setHintStep] = useState(1);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState(() => getAiLiveContext()?.gameId || 'monopoly');
  const [liveSysSnap, setLiveSysSnap] = useState(() => getLiveSystemSnapshot());
  const [rootDiag, setRootDiag] = useState(() => runClientRootDiagnostic());
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [pasteQuestion, setPasteQuestion] = useState('');
  const [engineStatus, setEngineStatus] = useState({
    workersAiReady: false,
    hasGeminiKey: false,
    activeLabel: '⚡ Gia Sư AI'
  });

  const [messages, setMessages] = useState(() => {
    const saved = safeLocalGet(VAULT_AI_HISTORY_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    const greetName = learner.hasRealUser ? ` **${learner.callNameCap}**` : '';
    return [
      {
        id: 'welcome_ai_v21',
        role: 'assistant',
        providerLabel: '⚡ Siêu Gia Sư & Cố Vấn AI Toàn Diện',
        content:
          `Xin chào${greetName}! Mình là **Siêu Gia Sư AI** — đồng hành xuyên suốt mọi hoạt động trên **Kids Academy Pro**.\n\n` +
          '• **📊 Phân tích:** Xem điểm sẵn sàng 5 trục, tiến độ Anh 3D / HSK 1–9 (11,000 từ), 300 ải Arena (10 Đại Cõi), 8 siêu game & Sổ lỗi sai.\n' +
          '• **🎯 Giải bài & Ải:** Gợi ý từng bước (chưa lộ đáp án) cho câu đang làm + chiến thuật thắng **Cờ Tỉ Phú 3D** & 7 siêu game.\n' +
          (canUseDailyPlanner
            ? '• **🔔 Nhắc nhở:** Tự động gom lịch kế hoạch, nhiệm vụ có quà, cây chín, HSK SRS, thú cưng, nước uống & thực thi 1 chạm.\n' +
              '• **⚡ Quản trị (Admin):** Chẩn đoán Cloudflare SQLite, Auto-Fix, mở khóa 300 ải & lập lịch trực tiếp.'
            : '• **🔔 Nhắc nhở:** Tự động gom nhiệm vụ có quà, cây chín, HSK SRS, thú cưng & thực thi 1 chạm.\n' +
              '• **⚡ Quản trị (Admin):** Chẩn đoán Cloudflare SQLite, Auto-Fix & mở khóa 300 ải trực tiếp.'),
        ts: Date.now()
      }
    ];
  });

  const scrollEndRef = useRef(null);
  const lastLaunchSeqRef = useRef(0);
  const isAdminUser = Boolean(
    currentUser?.role === 'admin' || safeLocalGet('v5_user_info', null)?.role === 'admin'
  );

  const activePersonas = useMemo(() => getActiveAiPersonas(liveSysSnap), [liveSysSnap]);

  useEffect(() => subscribeLiveSystemConfig(setLiveSysSnap), []);

  const refreshData = useCallback(() => {
    setSnapshot(collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner }));
    setRootDiag(runClientRootDiagnostic());
    setPrefs(getAiCoachPrefs());
    setLiveCtx(getAiLiveContext());
    onRemindersChanged?.();
  }, [onRemindersChanged, canUseDailyPlanner]);

  const reminders = useMemo(() => evaluateSmartReminders(snapshot, prefs), [snapshot, prefs]);
  const presetPrompts = useMemo(
    () => getContextPresetPrompts(activeTab, mode, liveCtx, snapshot),
    [activeTab, mode, liveCtx, snapshot]
  );

  // Sync live context & workspace progress events while drawer is open
  useEffect(() => {
    probeAiEngineStatus().then(setEngineStatus);
    const onLive = () => {
      const next = getAiLiveContext();
      setLiveCtx(next);
      setHintStep(1);
      setRevealAnswer(Boolean(next?.feedback));
      if (next?.gameId) setSelectedGameId(next.gameId);
    };
    const onRefresh = () => {
      setSnapshot(collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner }));
      onRemindersChanged?.();
    };
    window.addEventListener(AI_LIVE_CONTEXT_EVENT, onLive);
    window.addEventListener('kids-progress-updated', onRefresh);
    window.addEventListener('kids-super-arena-updated', onRefresh);
    if (canUseDailyPlanner) window.addEventListener('kids-daily-planner-updated', onRefresh);
    return () => {
      window.removeEventListener(AI_LIVE_CONTEXT_EVENT, onLive);
      window.removeEventListener('kids-progress-updated', onRefresh);
      window.removeEventListener('kids-super-arena-updated', onRefresh);
      if (canUseDailyPlanner) window.removeEventListener('kids-daily-planner-updated', onRefresh);
    };
  }, [onRemindersChanged, canUseDailyPlanner]);

  useEffect(() => {
    if (activeView === 'chat') {
      setTimeout(() => scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 90);
    }
  }, [messages.length, activeView]);

  const handleExecuteAction = useCallback(async (execKey, rawAction) => {
    if (!rawAction || !rawAction.type) return;
    const actionType = String(rawAction.type).toUpperCase();
    const payload = rawAction.payload || {};

    if (rawAction.isAdminAction && !isAdminUser) {
      addToast?.('🔒 Lệnh này yêu cầu tài khoản Quản Trị Viên (Admin)!', 'error');
      return;
    }

    setIsExecutingKey(execKey);
    playClickSound();

    try {
      let resultMsg = '✅ Đã thực thi thành công!';
      switch (actionType) {
        // ---- Learner & Activity Actions (Safe, Account-Scoped) ----
        case 'NAVIGATE_TO_TAB':
          if (payload.tab) {
            onNavigateTab?.(payload.tab);
            onClose?.();
            resultMsg = `🚀 Đang mở "${payload.tab}"!`;
          }
          break;
        case 'ARENA_OPEN':
          onNavigateTab?.('super_arena');
          dispatchArenaCommand(payload);
          onClose?.();
          resultMsg = '🎮 Đang chuyển thẳng vào Siêu Trí Tuệ!';
          break;
        case 'ARENA_CLAIM_ALL_MISSIONS': {
          const storage = await import('../services/superArenaStorage.js');
          let count = 0;
          for (const id of ['solve_10', 'streak_5', 'play_game_1']) {
            const r = storage.claimDailyArenaMission(id);
            if (r?.ok) count += 1;
          }
          resultMsg = count > 0 ? `🎁 Đã nhận thưởng ${count} nhiệm vụ Arena!` : 'ℹ️ Hiện chưa có nhiệm vụ Arena mới để nhận.';
          break;
        }
        case 'ARENA_CLAIM_CHEST': {
          const storage = await import('../services/superArenaStorage.js');
          const r = storage.claimDailyArenaChest();
          if (!r?.ok) throw new Error(r?.error || 'Chưa đủ điều kiện mở rương.');
          resultMsg = '👑 Đã mở Rương Bí Ẩn (+150 XP • +120 🪙 • +1 ✨ • +3 💧)!';
          break;
        }
        case 'ARENA_HARVEST_ALL': {
          const storage = await import('../services/superArenaStorage.js');
          const r = storage.harvestAllReadyGardenPlots({ xpMult: 1, starMult: 1 });
          resultMsg = r?.count > 0
            ? `🌻 Đã thu hoạch ${r.count} cây (+${r.bonusXp} XP • +${r.bonusCoins} 🪙)!`
            : 'ℹ️ Hiện chưa có cây nào chín rộ để thu hoạch.';
          break;
        }
        case 'ARENA_PLANT_ALL': {
          const storage = await import('../services/superArenaStorage.js');
          const r = storage.plantAllEmptyGardenPlots(payload.seedType || 'mcq', 'Cây Tri Thức');
          resultMsg = r?.planted > 0
            ? `🌱 Đã gieo nhanh ${r.planted} luống đất trống!`
            : 'ℹ️ Khu vườn đã được gieo kín!';
          break;
        }
        case 'ARENA_PET_INTERACT': {
          const storage = await import('../services/superArenaStorage.js');
          storage.interactArenaPet(payload.action === 'rest' ? 'rest' : 'play');
          resultMsg = '🦄 Đã chăm sóc thú cưng thành công!';
          break;
        }
        case 'HUB_CLAIM_ALL_QUESTS': {
          const curSnap = collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner });
          let starsTotal = 0;
          let claimedCnt = 0;
          for (const q of curSnap.hubQuestsReady) {
            const r = claimDailyQuestReward(q.id);
            if (r?.ok) {
              claimedCnt += 1;
              starsTotal += Number(r.rewardStars) || 0;
            }
          }
          resultMsg = claimedCnt > 0 ? `⭐ Đã nhận ${claimedCnt} nhiệm vụ (+${starsTotal} ⭐)!` : 'ℹ️ Không có nhiệm vụ chờ nhận.';
          break;
        }
        case 'PLANNER_ADD_WATER':
          if (!canUseDailyPlanner) throw new Error('Tính năng Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          addTodayWaterMl(Number(payload.delta) || 250);
          resultMsg = `💧 Đã ghi nhận +${Number(payload.delta) || 250}ml nước hôm nay!`;
          break;
        case 'PLANNER_TOGGLE_DONE':
          if (!canUseDailyPlanner) throw new Error('Tính năng Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          if (payload.id) {
            await toggleDailyPlanItemDone(payload.id);
            resultMsg = '✅ Đã cập nhật trạng thái mục Kế Hoạch Ngày!';
          }
          break;
        case 'PLANNER_UPSERT_ITEM':
          if (!canUseDailyPlanner) throw new Error('Tính năng Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          await upsertDailyPlanItem(payload);
          resultMsg = `📅 Đã lưu "${payload.title || 'Mục lịch mới'}" vào Kế Hoạch Ngày!`;
          break;
        case 'PLANNER_BATCH_GENERATE': {
          if (!canUseDailyPlanner) throw new Error('Tính năng Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          const batchItems = Array.isArray(payload.items) ? payload.items : [];
          await batchImportDailyPlan(batchItems, payload.mode || 'merge');
          resultMsg = `📅 Đã nạp ${batchItems.length} mốc vào Kế Hoạch Hằng Ngày!`;
          onNavigateTab?.('daily_planner');
          break;
        }
        case 'PLANNER_DELETE_ITEM':
          if (!canUseDailyPlanner) throw new Error('Tính năng Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          if (payload.id) {
            await deleteDailyPlanItem(payload.id);
            resultMsg = '🗑️ Đã xóa mục khỏi Kế Hoạch Hằng Ngày!';
          }
          break;
        case 'DICT_LOOKUP':
          window.dispatchEvent(
            new CustomEvent('kids-open-bilingual-dict', {
              detail: {
                term: payload.term || payload.word || '',
                tab: payload.tab || 'lookup',
                sl: payload.sl || 'hy',
                tl: payload.tl || 'vi'
              }
            })
          );
          onClose?.();
          resultMsg = payload.tab === 'translate'
            ? '🌐 Đã mở Trình Dịch Đa Ngôn Ngữ (Armenia hy ↔ Việt vi)!'
            : `📖 Đã mở Từ Điển Song Ngữ cho "${payload.term || payload.word || 'love'}"!`;
          break;
        case 'DICT_AUDIT': {
          const { LongmanEngine, preloadLocalBilingualDatabases } = await import('../services/longmanDictionary.js');
          const { enDb, zhDb } = await preloadLocalBilingualDatabases();
          const report = LongmanEngine.auditDictionaryQuality(enDb, zhDb, getLiveSystemSnapshot());
          resultMsg = `🛡️ Kiểm duyệt xong! Điểm sức khỏe: ${report.healthScore}% • ${report.enTotal} EN / ${report.zhTotal} ZH • IPA thiếu: ${report.enMissingIpa}, Pinyin thiếu: ${report.zhMissingPinyin}, Trùng: ${report.enDuplicates + report.zhDuplicates}`;
          window.dispatchEvent(
            new CustomEvent('kids-open-bilingual-dict', {
              detail: { term: payload.term || 'love' }
            })
          );
          break;
        }
        case 'OPEN_HANZI_STUDIO':
          openHanziStudioLightweight(payload.text || payload.char || '', payload.char || '');
          onNavigateTab?.('chinese_writing');
          onClose?.();
          resultMsg = '✍️ Đang mở Studio Luyện Viết Chữ Hán!';
          break;
        case 'OPEN_STUDY_CLOCK':
          openStudyClockStudio({
            mode: payload.mode || 'pomodoro',
            minutes: payload.minutes || undefined,
            subjectId: payload.subjectId || undefined,
            sessionLabel: payload.sessionLabel || '',
            autoStart: Boolean(payload.autoStart),
            tab: payload.tab || 'clock'
          });
          onClose?.();
          resultMsg = payload.autoStart
            ? `⏱️ AI đã khởi động Đồng Hồ 3D (${payload.minutes || 25} phút)!`
            : '⏱️ Đã mở Đồng Hồ Học Tập Siêu 3D & Gia Sư AI!';
          break;
        case 'TEST_CUTE_BELL':
          if (!canUseDailyPlanner) throw new Error('Tính năng chuông nhắc Kế hoạch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.');
          window.dispatchEvent(
            new CustomEvent('kids-trigger-cute-alarm', {
              detail: { toneId: payload.toneId || 'kitty_bell', isTest: true }
            })
          );
          resultMsg = '🔔 Đã kích hoạt Chuông Báo Siêu Cute!';
          break;
        case 'ROADMAP_JUMP':
          if (payload.lang === 'zh' || payload.hskLevel) {
            jumpToChineseRoadmapTarget(
              { hskLevel: payload.hskLevel || 1, section: payload.section || 'dictionary' },
              onNavigateTab
            );
            resultMsg = `🀄 Đang mở đúng lộ trình HSK ${payload.hskLevel || 1}!`;
          } else if (payload.level || payload.unitId || payload.topicId) {
            jumpToEnglishRoadmapTarget(
              { level: payload.level || 'all', unitId: payload.unitId || 'all', topicId: payload.topicId || 'all' },
              onNavigateTab
            );
            resultMsg = `🇬🇧 Đang mở đúng bài lộ trình ${payload.unitId || payload.level || payload.topicId}!`;
          } else {
            onNavigateTab?.('detailed_path');
            resultMsg = '🗺️ Đang mở Lộ Trình Học Song Ngữ!';
          }
          onClose?.();
          break;
        case 'ROADMAP_UPDATE_GOALS': {
          const r = await saveRoadmapGoalsToBackend(payload);
          resultMsg = r?.synced
            ? '🎯 Đã cập nhật mục tiêu lộ trình lên Cloudflare SQLite!'
            : '💾 Đã cập nhật mục tiêu lộ trình cục bộ!';
          break;
        }
        case 'OPEN_MISTAKE_CLINIC':
          openGlobalMistakeNotebook({
            tab: payload.tab || 'overview',
            source: payload.source || 'all'
          });
          onClose?.();
          resultMsg = '🩺 Đã mở Trung Tâm Phân Tích & Chữa Lỗi AI!';
          break;
        case 'CLIENT_SELF_HEAL': {
          const heal = runClientRootSelfHeal(activeTab);
          setRootDiag(heal.diagnostic);
          resultMsg = `🧹 Tự chữa lành xong! Sửa ${heal.repairedKeys.length} khóa lỗi • Xả ${heal.reclaimedCount} cache • Sức khỏe: ${heal.healthAfter}/100`;
          break;
        }

        // ---- Admin SQLite Root Governance Actions (Server-Enforced Bearer RBAC) ----
        case 'SYSTEM_ROOT_AUDIT': {
          const clientDiag = runClientRootDiagnostic();
          setRootDiag(clientDiag);
          const serverAudit = await adminApi.runLogicAudit();
          const issues = serverAudit?.issues?.length ?? serverAudit?.warnings?.length ?? 0;
          resultMsg = `🔍 Root Audit xong! Client: ${clientDiag.healthScore}/100 (${clientDiag.okCount}/10 tầng OK) • SQLite Logic Issues: ${issues}`;
          break;
        }
        case 'SYSTEM_OPTIMIZE': {
          const opt = await adminApi.optimizeSystem({
            mode: payload.mode || 'ultra_smooth',
            pruneSessions: payload.pruneSessions !== false,
            pruneLogs: payload.pruneLogs !== false,
            pruneChat: Boolean(payload.pruneChat)
          });
          const heal = runClientRootSelfHeal(activeTab);
          setRootDiag(heal.diagnostic);
          await refreshLiveSystemSnapshot(true);
          resultMsg = `⚡ Tối ưu toàn hệ thống xong! Chế độ: ${opt?.mode || payload.mode || 'ultra_smooth'} • Sức khỏe Client: ${heal.healthAfter}/100`;
          break;
        }
        case 'USER_UNLOCK_ACCOUNT':
          if (!payload.userId) throw new Error('Thiếu userId cần mở khóa.');
          await adminApi.unlockUser(payload.userId);
          resultMsg = `🔓 Đã mở khóa tài khoản "${payload.userId}"!`;
          break;
        case 'USER_REVOKE_SESSIONS':
          if (!payload.userId) throw new Error('Thiếu userId cần thu hồi phiên.');
          await adminApi.revokeUserSessions(payload.userId);
          resultMsg = `🛡️ Đã thu hồi toàn bộ phiên thiết bị của "${payload.userId}"!`;
          break;
        case 'LEARNER_SET_LEVELS':
          if (!payload.learnerId) throw new Error('Thiếu learnerId cần điều chỉnh lộ trình.');
          await adminApi.updateLearnerLevels(
            payload.learnerId,
            payload.unlockedLevels || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true },
            Boolean(payload.overrideAutoProgression)
          );
          await refreshLiveSystemSnapshot(true);
          resultMsg = `🗺️ Đã cập nhật phân quyền lộ trình cho "${payload.learnerId}"!`;
          break;
        case 'BROADCAST_ANNOUNCEMENT':
          await adminApi.updateConfig({
            announcementEnabled: payload.enabled !== false,
            announcementText: String(payload.text || '').trim(),
            ...(payload.type ? { announcementType: payload.type } : {})
          });
          if (payload.alsoChat && payload.text) {
            await adminApi.broadcastChatAnnouncement({
              channel: payload.channel || 'general',
              text: String(payload.text).trim()
            });
          }
          await refreshLiveSystemSnapshot(true);
          resultMsg = '📢 Đã phát sóng thông báo toàn hệ thống ngay lập tức!';
          break;
        case 'CHAT_MUTE_USER':
          await adminApi.muteChatUser(payload);
          resultMsg = `🔇 Đã cập nhật trạng thái hạn chế chat cho người dùng!`;
          break;
        case 'RELEASE_ROLLBACK':
          if (!payload.id) throw new Error('Thiếu mã bản snapshot cần khôi phục.');
          await adminApi.rollbackRelease(payload.id);
          await refreshLiveSystemSnapshot(true);
          resultMsg = `⏪ Đã khôi phục cấu hình hệ thống về snapshot #${payload.id}!`;
          break;

        // ---- Admin SQLite Actions (Server-Enforced Bearer RBAC) ----
        case 'UPDATE_CONFIG':
          await adminApi.updateConfig(payload);
          resultMsg = '✅ Đã cập nhật cấu hình hệ thống lên Cloudflare SQLite!';
          break;
        case 'TOGGLE_MODULE':
          if (payload.moduleKey) {
            await adminApi.updateModule(payload.moduleKey, {
              enabled: payload.enabled !== undefined ? payload.enabled : true
            });
            resultMsg = `✅ Đã cập nhật module "${payload.moduleKey}"!`;
          }
          break;
        case 'SET_FEATURE_FLAG':
          await adminApi.saveFeatureFlag(payload);
          resultMsg = `🚩 Đã lưu Feature Flag "${payload.name || ''}"!`;
          break;
        case 'ADD_VOCAB':
          await adminApi.saveVocab({ ...payload, action: 'upsert' });
          await refreshLiveSystemSnapshot(true);
          resultMsg = `✅ Đã lưu & đồng bộ từ Tiếng Anh "${payload.word || ''}"!`;
          break;
        case 'ADD_CHINESE':
          await adminApi.saveChinese({ ...payload, action: 'upsert' });
          await refreshLiveSystemSnapshot(true);
          resultMsg = `✅ Đã lưu & đồng bộ từ Tiếng Trung "${payload.hanzi || ''}"!`;
          break;
        case 'ADD_VIDEO':
          await adminApi.saveVideo({ ...payload, action: 'upsert' });
          resultMsg = `🎬 Đã lưu video "${payload.title || ''}"!`;
          break;
        case 'ADD_LESSON':
          await adminApi.saveLesson(payload);
          resultMsg = `✅ Đã lưu Unit "${payload.title || ''}"!`;
          break;
        case 'ADD_HOMEWORK':
          await adminApi.saveHomework(payload);
          resultMsg = '✅ Đã lưu bài tập cho học viên!';
          break;
        case 'CLEAR_ERRORS':
          await adminApi.clearResolvedErrors();
          resultMsg = '🧹 Đã dọn sạch log lỗi đã xử lý!';
          break;
        case 'PURGE_TRASH':
          await adminApi.purgeTrash(payload.id || null);
          resultMsg = '🔥 Đã dọn sạch Thùng Rác!';
          break;
        case 'SAVE_RELEASE':
          await adminApi.saveRelease(payload);
          resultMsg = '🏷️ Đã tạo Release Snapshot mới!';
          break;
        case 'ARENA_UNLOCK_ALL':
          await adminApi.unlockAllArenaContent({
            targetId: payload.targetId || 'global',
            unlock: payload.unlock !== undefined ? Boolean(payload.unlock) : true,
            includeLevelsL1L6: payload.includeLevelsL1L6 !== false,
            includeArena300: payload.includeArena300 !== false && payload.includeArena40 !== false,
            includeArena40: payload.includeArena40 !== false,
            includeMemory10: payload.includeMemory10 !== false
          });
          resultMsg = payload.unlock === false
            ? '🔒 Admin: Đã khóa lại toàn bộ theo lộ trình mặc định!'
            : '🔓 Admin: Đã mở khóa full 300 ải & 8 Siêu Game!';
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
          resultMsg = '📦 Đã tải về bản sao lưu SQLite JSON!';
          break;
        }
        case 'ADMIN_HEALTH_AUTOFIX': {
          const fix = await adminApi.runOmniAutofix();
          resultMsg = `⚡ Auto-Fix xong! Dọn ${fix.clearedResolvedErrors || 0} lỗi • ${fix.plannerCount || 0} lịch • Rev #${fix.revision || 1}`;
          break;
        }
        default:
          throw new Error(`Hành động AI "${actionType}" không nằm trong danh sách cho phép.`);
      }

      setExecutedKeys((prev) => ({ ...prev, [execKey]: true }));
      addToast?.(resultMsg, 'success');
      try { playMatchSound(); } catch {}
      window.dispatchEvent(new CustomEvent('kids-system-config-updated'));
      refreshData();
    } catch (err) {
      addToast?.(
        err?.status === 401 || err?.status === 403
          ? '🔒 Yêu cầu đăng nhập tài khoản Quản Trị Viên hợp lệ!'
          : `❌ Lỗi thực thi: ${err?.message || 'Không thể áp dụng'}`,
        'error'
      );
    } finally {
      setIsExecutingKey(null);
    }
  }, [isAdminUser, onNavigateTab, onClose, addToast, refreshData]);

  const handleSend = useCallback(async (overridePrompt = null, overrideMode = null) => {
    const query = String(overridePrompt ?? input).trim();
    if (!query || isLoading) return;

    const useMode = overrideMode || mode;
    setActiveView('chat');
    if (overrideMode) setMode(overrideMode);
    if (overridePrompt === null) setInput('');
    playClickSound();

    const userMsg = { id: `u_${Date.now()}`, role: 'user', content: query, ts: Date.now() };
    setMessages((prev) => [...prev.slice(-50), userMsg]);
    saveAiMessageToVault(userMsg);
    recordUserAction('ai_ask', `Hỏi AI (${useMode}): "${query.slice(0, 48)}"`, { tab: activeTab });

    setIsLoading(true);
    try {
      const freshSnap = collectSystemAnalyticsSnapshot(new Date(), { includePlanner: canUseDailyPlanner });
      const freshCtx = getAiLiveContext();
      const res = await askGlobalAiTutor({
        query,
        mode: useMode,
        history: messages,
        activeTab,
        userProfile: currentUser,
        liveContext: freshCtx,
        snapshot: freshSnap,
        agentId: selectedAgentId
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
      setSnapshot(freshSnap);
      playMatchSound();
    } catch (err) {
      addToast?.(`⚠️ Trợ lý AI tạm bận: ${err?.message || 'Thử lại sau'}`, 'warning');
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, mode, activeTab, messages, currentUser, addToast]);

  // Respond to external launch triggers even when Drawer is already mounted
  useEffect(() => {
    if (!launchState || !launchState.seq || launchState.seq === lastLaunchSeqRef.current) return;
    lastLaunchSeqRef.current = launchState.seq;
    if (launchState.view) setActiveView(launchState.view);
    if (launchState.mode) setMode(launchState.mode);
    refreshData();
    if (launchState.autoSend && launchState.prompt) {
      handleSend(launchState.prompt, launchState.mode || 'tutor');
    } else if (launchState.prompt) {
      setInput(launchState.prompt);
    }
  }, [launchState, handleSend, refreshData]);

  const handleSaveGeminiKey = () => {
    saveUserGeminiKey(geminiKeyInput);
    probeAiEngineStatus().then(setEngineStatus);
    setShowSettings(false);
    addToast?.(
      geminiKeyInput.trim()
        ? '✨ Đã lưu Google Gemini API Key cá nhân!'
        : '⚡ Đã chuyển sang Cloudflare Workers AI Edge mặc định.',
      'success'
    );
  };

  const handleClearChat = () => {
    const reset = [
      {
        id: `welcome_${Date.now()}`,
        role: 'assistant',
        providerLabel: engineStatus.activeLabel,
        content: '✨ Đã làm mới đoạn chat! Hãy hỏi bài tập, chiến thuật game, ngữ pháp Anh–Trung hoặc xem tab **Phân tích / Nhắc nhở** ngay.',
        ts: Date.now()
      }
    ];
    setMessages(reset);
    safeLocalSet(VAULT_AI_HISTORY_KEY, reset);
  };

  const updatePref = (partial) => {
    const next = saveAiCoachPrefs(partial);
    setPrefs(next);
    onRemindersChanged?.();
  };

  const liveHint = useMemo(
    () => (liveCtx?.kind === 'exercise' ? buildLiveExerciseHint(liveCtx, hintStep, { reveal: revealAnswer }) : null),
    [liveCtx, hintStep, revealAnswer]
  );
  const selectedGameGuide = useMemo(
    () => buildGameStrategyGuide(selectedGameId, snapshot),
    [selectedGameId, snapshot]
  );
  const activeSnoozeCount = useMemo(() => {
    const nowMs = Date.now();
    return Object.values(prefs.snoozedUntil || {}).filter((t) => Number(t) > nowMs).length;
  }, [prefs.snoozedUntil]);

  const drawerUi = (
    <>
      <div
        className="no-print fixed inset-0 z-[99994] bg-slate-950/75 sm:hidden animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`no-print fixed inset-x-0 bottom-0 top-[env(safe-area-inset-top,0px)] sm:top-auto sm:inset-auto sm:bottom-5 sm:right-5 z-[99995] w-full ${
          isWide ? 'sm:w-[560px] lg:w-[680px]' : 'sm:w-[490px] md:w-[520px]'
        } h-[calc(100dvh-env(safe-area-inset-top,0px))] sm:h-[700px] sm:max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 border-fuchsia-400/55 bg-[#080c18] shadow-[0_24px_80px_rgba(0,0,0,0.92)] overflow-hidden animate-fadeIn pb-[env(safe-area-inset-bottom,0px)] sm:pb-0 transition-[width] duration-200`}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-pink-500 via-amber-400 to-cyan-400 shrink-0" aria-hidden="true" />

        <div
          className="w-full flex justify-center py-1 sm:hidden cursor-pointer bg-slate-950/80"
          onClick={onClose}
          title="Bấm để đóng"
        >
          <div className="w-12 h-1 rounded-full bg-white/30" />
        </div>

        {/* Header */}
        <div className="px-3.5 sm:px-4 py-2.5 bg-gradient-to-r from-fuchsia-950 via-indigo-950 to-slate-900 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] sm:text-sm font-black text-white truncate flex items-center gap-1.5">
                <span>Gia Sư AI Toàn Diện</span>
              </div>
              <div className="text-[10px] font-bold text-cyan-300 truncate">
                {engineStatus.activeLabel} • Sẵn sàng {snapshot.readinessScore}/100
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsWide((w) => !w)}
              className="hidden lg:inline-flex p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              title={isWide ? 'Thu gọn khung' : 'Mở rộng khung'}
            >
              {isWide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            {onToggleOrbHidden && (
              <button
                type="button"
                onClick={() => onToggleOrbHidden(!isOrbHidden)}
                className={`p-1.5 rounded-xl border cursor-pointer transition ${
                  isOrbHidden
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 hover:text-white'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-amber-200'
                }`}
                title={isOrbHidden ? 'Hiện lại nút Gia Sư AI nổi ngoài màn hình' : 'Ẩn nút Gia Sư AI nổi cho gọn màn hình'}
                aria-label={isOrbHidden ? 'Hiện lại nút Gia Sư AI nổi' : 'Ẩn nút Gia Sư AI nổi'}
              >
                {isOrbHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => { playClickSound(); refreshData(); }}
              className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-cyan-300 cursor-pointer"
              title="Làm mới số liệu phân tích & nhắc nhở"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            {isAdminUser && (
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                className={`p-1.5 rounded-xl border cursor-pointer transition ${
                  showSettings
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                }`}
                title="Cấu hình Gemini Key & Nhắc nhở"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            )}
            {activeView === 'chat' && (
              <button
                type="button"
                onClick={handleClearChat}
                className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-rose-300 cursor-pointer"
                title="Làm mới đoạn chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              title="Đóng & cho AI ngủ đông"
            >
              <ChevronDown className="w-4 h-4 sm:hidden" />
              <X className="w-4 h-4 hidden sm:block" />
            </button>
          </div>
        </div>

        {/* 4 Symmetric Primary Views */}
        <div className="px-3 py-2 bg-slate-950 border-b border-white/10 grid grid-cols-4 gap-1.5 shrink-0">
          {DRAWER_VIEWS.map((v) => {
            const Icon = v.icon;
            const isActive = activeView === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveView(v.id);
                  if (v.id !== 'chat') refreshData();
                }}
                className={`relative py-2 px-1.5 rounded-xl border text-[10.5px] sm:text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition ${
                  isActive
                    ? 'bg-gradient-to-r from-fuchsia-500/35 to-cyan-500/35 border-cyan-300 text-white shadow'
                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{v.label}</span>
                {v.id === 'reminders' && reminders.urgentCount > 0 && (
                  <span className="px-1 py-[1px] rounded-full bg-rose-500 text-white text-[8.5px] font-black leading-none">
                    {reminders.urgentCount > 9 ? '9+' : reminders.urgentCount}
                  </span>
                )}
                {v.id === 'coach' && liveCtx && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Đang kết nối bài tập/game trực tiếp" />
                )}
              </button>
            );
          })}
        </div>

        {/* Collapsible Settings (Admin System Setting Only!) */}
        {isAdminUser && showSettings && (
          <div className="p-3 bg-slate-900 border-b border-amber-400/25 space-y-2.5 text-xs shrink-0">
            <div className="font-black text-amber-300 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5" /> Tùy chọn: Google Gemini API Key cá nhân
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                value={geminiKeyInput}
                onChange={(e) => setGeminiKeyInput(e.target.value)}
                placeholder="AIza... (Để trống dùng Workers AI miễn phí)"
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300 pt-1 border-t border-white/10">
              <span>{snapshot.syncStatus?.connected ? '☁️ Cloud Vault Sync <1s Online' : '💾 Tự lưu cục bộ & chờ đồng bộ'}</span>
              <span>Vai trò: <strong className={isAdminUser ? 'text-amber-300' : 'text-cyan-300'}>{isAdminUser ? 'Quản trị viên' : 'Học viên'}</strong></span>
            </div>
          </div>
        )}

        {/* ==================== VIEW 1: CHAT AI ==================== */}
        {activeView === 'chat' && (
          <>
            {/* AI Modes (Admin Ops mode strictly hidden on student accounts!) */}
            <div className="px-3 py-2 bg-slate-950/90 border-b border-white/[0.07] grid grid-cols-2 sm:grid-cols-3 gap-1.5 shrink-0">
              {AI_MODES.filter((m) => isAdminUser || m.id !== 'admin_ops').map((m) => {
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
                          ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/30 border-amber-400 text-amber-200'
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

            {/* Admin-Managed AI Persona Selector (live synced from Cloudflare SQLite) */}
            {activePersonas.length > 0 && (
              <div className="px-3 py-1.5 bg-slate-950/75 border-b border-white/[0.06] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedAgentId('')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition ${
                    !selectedAgentId
                      ? 'bg-cyan-500/25 border-cyan-300/70 text-cyan-100'
                      : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  ✨ Mặc định
                </button>
                {activePersonas.map((ag) => {
                  const active = selectedAgentId === String(ag.id);
                  return (
                    <button
                      key={ag.id}
                      type="button"
                      onClick={() => setSelectedAgentId(active ? '' : String(ag.id))}
                      title={ag.role || ag.name}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition ${
                        active
                          ? 'bg-fuchsia-500/30 border-fuchsia-300/75 text-white'
                          : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      🤖 {ag.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Live Connected Exercise / Game Strip */}
            {liveCtx && (
              <div className="px-3 py-2 bg-emerald-950/60 border-b border-emerald-400/30 flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0 text-[10.5px]">
                  <span className="font-black text-emerald-300">
                    {liveCtx.kind === 'exercise' ? '🎯 Đang làm bài:' : '🎮 Đang chơi:'}
                  </span>{' '}
                  <span className="text-slate-100 font-semibold truncate">
                    {liveCtx.kind === 'exercise' ? String(liveCtx.prompt || '').slice(0, 56) : liveCtx.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('coach')}
                  className="px-2 py-1 rounded-lg bg-emerald-400 text-slate-950 text-[10px] font-black shrink-0 cursor-pointer"
                >
                  Gợi ý 3 bước →
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const { cleanText, actions } = isUser
                  ? { cleanText: msg.content, actions: [] }
                  : parseAllSystemActions(msg.content);

                return (
                  <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}>
                    <div
                      className={`max-w-[94%] sm:max-w-[91%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] space-y-1.5 ${
                        isUser
                          ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold rounded-br-sm'
                          : 'bg-slate-900 border border-white/12 text-slate-100 rounded-bl-sm'
                      }`}
                    >
                      {!isUser && msg.providerLabel && (
                        <div className="text-[10px] font-black text-fuchsia-300 flex items-center gap-1 pb-0.5 border-b border-white/[0.06]">
                          <Zap className="w-3 h-3 text-amber-300 shrink-0" />
                          <span className="truncate">{msg.providerLabel}</span>
                        </div>
                      )}

                      <div className="space-y-1 break-words">
                        {cleanText.split('\n').map((line, idx) => renderFormattedLine(line, idx))}
                      </div>

                      {/* Multi-Action Execution Cards */}
                      {actions.map((action, aIdx) => {
                        const execKey = `${msg.id}_${aIdx}`;
                        const done = Boolean(executedKeys[execKey]);
                        const busy = isExecutingKey === execKey;
                        const isBlockedAdmin = action.isAdminAction && !isAdminUser;
                        return (
                          <div
                            key={execKey}
                            className={`mt-2 p-2.5 rounded-2xl border space-y-1.5 ${
                              action.isAdminAction
                                ? 'bg-amber-950/35 border-amber-400/45'
                                : 'bg-indigo-950/60 border-cyan-400/45'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-black text-cyan-200 flex items-center gap-1.5 truncate">
                                <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${action.isAdminAction ? 'text-amber-300' : 'text-emerald-300'}`} />
                                <span className="truncate">{action.label || 'Thực thi hành động'}</span>
                              </span>
                              <span className={`px-1.5 py-[1px] rounded-full text-[8.5px] font-black uppercase shrink-0 ${
                                action.isAdminAction ? 'bg-amber-500/25 text-amber-200' : 'bg-cyan-500/20 text-cyan-200'
                              }`}>
                                {action.isAdminAction ? 'ADMIN' : '1-CHẠM'}
                              </span>
                            </div>
                            {action.summary && (
                              <p className="text-[10.5px] text-slate-300 leading-snug">{action.summary}</p>
                            )}
                            <button
                              type="button"
                              disabled={busy || done || !action.isSupported || isBlockedAdmin}
                              onClick={() => handleExecuteAction(execKey, action)}
                              className={`w-full sm:w-auto px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center justify-center gap-1.5 transition ${
                                done
                                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-default'
                                  : isBlockedAdmin || !action.isSupported
                                    ? 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-cyan-500 text-white shadow cursor-pointer hover:scale-[1.02] active:scale-[0.98]'
                              }`}
                            >
                              {done ? (
                                <><CheckCircle className="w-3.5 h-3.5" /> Đã thực thi!</>
                              ) : busy ? (
                                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Đang xử lý...</>
                              ) : isBlockedAdmin ? (
                                <><Lock className="w-3 h-3" /> Chỉ dành cho Admin</>
                              ) : (
                                <><Zap className="w-3.5 h-3.5 text-amber-300" /> Thực thi ngay</>
                              )}
                            </button>
                          </div>
                        );
                      })}

                      {!isUser && (
                        <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-white/[0.08]">
                          {(() => {
                            const snippet = extractSpeakableSnippet(msg.content);
                            if (!snippet) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  if (snippet.lang === 'zh') {
                                    speakChineseWord(snippet.text, '', { slow: true, zhMode: 'natural', delayMs: 0 });
                                  } else {
                                    speakWord(snippet.text, { delayMs: 0 });
                                  }
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-cyan-500/20 border border-white/10 text-[10px] font-bold text-cyan-300 cursor-pointer flex items-center gap-1"
                              >
                                <Volume2 className="w-3 h-3" /> Đọc {snippet.lang === 'zh' ? 'Trung' : 'Anh'}
                              </button>
                            );
                          })()}

                          {Array.isArray(msg.hanziChars) && msg.hanziChars.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                openHanziStudioLightweight(msg.hanziChars.join(''));
                                onNavigateTab?.('chinese_writing');
                                onClose?.();
                              }}
                              className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-[10px] font-bold text-amber-200 cursor-pointer flex items-center gap-1"
                            >
                              <PenTool className="w-3 h-3" /> Tập viết "{msg.hanziChars.slice(0, 2).join('')}"
                            </button>
                          )}

                          {msg.hasEnTopics && (
                            <button
                              type="button"
                              onClick={() => { onNavigateTab?.('english_theory'); onClose?.(); }}
                              className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/35 text-[10px] font-bold text-sky-200 cursor-pointer flex items-center gap-1"
                            >
                              <BookOpen className="w-3 h-3" /> Sách Anh A0–C2
                            </button>
                          )}

                          {msg.hasZhTopics && (
                            <button
                              type="button"
                              onClick={() => { onNavigateTab?.('chinese_theory'); onClose?.(); }}
                              className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-[10px] font-bold text-rose-200 cursor-pointer flex items-center gap-1"
                            >
                              <BookOpen className="w-3 h-3" /> Sách Trung HSK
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
                  <span>Gia sư AI đang phân tích dữ liệu thật &amp; trả lời...</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            <div className="px-3 py-1.5 border-t border-white/[0.06] bg-slate-950/90 flex gap-1.5 overflow-x-auto shrink-0">
              {presetPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-indigo-500/25 border border-white/10 hover:border-indigo-400/50 text-[10.5px] text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  ✨ {p}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="p-3 bg-slate-950 border-t border-white/10 flex items-center gap-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === 'exercise_coach'
                    ? 'Dán câu bài tập hoặc hỏi chiến thuật game...'
                    : mode === 'admin_ops'
                      ? 'Nhập lệnh quản trị, chẩn đoán, mở khóa...'
                      : 'Hỏi bài Anh/Trung, chiết tự, phân tích, lập lịch...'
                }
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-cyan-500 disabled:opacity-40 text-white font-black text-xs cursor-pointer flex items-center gap-1 shadow-lg shrink-0"
                aria-label="Gửi câu hỏi"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}

        {/* ==================== VIEW 2: ANALYTICS & ROOT GOVERNANCE COCKPIT ==================== */}
        {activeView === 'analytics' && (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-white">
            {/* Root 10-Subsystem Live Telemetry & Self-Healing Governance Console (Admin System Setting Only!) */}
            {isAdminUser && (
              <div
                data-ai-root-governance-panel="true"
                className="rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-slate-950 via-emerald-950/25 to-indigo-950/50 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Giám Sát Gốc Rễ 10 Tầng Hệ Thống</span>
                    </div>
                    <div className="text-[10px] text-slate-300 mt-0.5">
                      OK: <strong className="text-emerald-300">{rootDiag.okCount}/10</strong> • Cảnh báo: <strong className="text-amber-300">{rootDiag.warnCount}</strong> • Nghiêm trọng: <strong className="text-rose-300">{rootDiag.criticalCount}</strong>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-black font-mono-code border shrink-0 ${
                    rootDiag.healthScore >= 85
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : rootDiag.healthScore >= 65
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-rose-500/25 border-rose-400/60 text-rose-200'
                  }`}>
                    {rootDiag.healthScore}/100
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px]">
                  {rootDiag.subsystems.map((sub) => (
                    <div
                      key={sub.id}
                      className={`px-2 py-1.5 rounded-xl border flex items-start gap-1.5 ${
                        sub.status === 'critical'
                          ? 'bg-rose-950/40 border-rose-400/45'
                          : sub.status === 'warn'
                            ? 'bg-amber-950/35 border-amber-400/40'
                            : 'bg-slate-900/80 border-white/10'
                      }`}
                    >
                      <span className="shrink-0 mt-0.5">{sub.status === 'ok' ? '🟢' : sub.status === 'warn' ? '🟡' : '🔴'}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-black text-white truncate">{sub.icon} {sub.name}</div>
                        <div className="text-[9.5px] text-slate-300 truncate" title={sub.detail}>{sub.metric}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={Boolean(isExecutingKey)}
                    onClick={() => handleExecuteAction('quick_self_heal', { type: 'CLIENT_SELF_HEAL', payload: {} })}
                    className="py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-100 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🧹 Tự Chữa Lành &amp; Xả RAM
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(isExecutingKey)}
                    onClick={() => handleExecuteAction('quick_roadmap_open', { type: 'ROADMAP_JUMP', payload: {} })}
                    className="py-1.5 px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🗺️ Mở Lộ Trình Học
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(isExecutingKey)}
                    onClick={() => handleExecuteAction('quick_root_audit', { type: 'SYSTEM_ROOT_AUDIT', isAdminAction: true, payload: {} })}
                    className="py-1.5 px-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/50 text-indigo-100 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🔍 Root Audit SQLite
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(isExecutingKey)}
                    onClick={() => handleExecuteAction('quick_sys_opt', { type: 'SYSTEM_OPTIMIZE', isAdminAction: true, payload: { mode: 'ultra_smooth', pruneSessions: true, pruneLogs: true } })}
                    className="py-1.5 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-100 text-[10.5px] font-black cursor-pointer transition"
                  >
                    ⚡ Tối Ưu Toàn Cục
                  </button>
                </div>
              </div>
            )}

            {/* Readiness + 5-Axis Radar */}
            <div className="rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-950 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Chỉ Số Sẵn Sàng Toàn Hệ Thống</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                    {snapshot.readinessScore}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">/ 100 điểm</span>
                </div>
                <div className="text-xs font-bold text-slate-200">
                  {snapshot.rankInfo.icon} {snapshot.rankInfo.title}
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Công thức: 20% Anh • 20% Trung HSK • 25% Siêu Game • 15% Viết/Video • 20% Kỷ luật (dữ liệu cục bộ đồng bộ Vault).
                </p>
                <button
                  type="button"
                  onClick={() => handleSend('Phân tích siêu chi tiết tiến độ toàn hệ thống, chỉ rõ điểm mạnh, điểm yếu và lập kế hoạch 20 phút tối ưu hôm nay.', 'study_plan')}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white text-[11px] font-black cursor-pointer hover:brightness-110"
                >
                  🤖 Nhờ AI phân tích sâu &amp; lập lộ trình
                </button>
              </div>
              <MiniRadarPentagon axes={snapshot.radarAxes} />
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3">
                <div className="text-[10px] text-slate-400">🇬🇧 Anh 3D • 🇨🇳 HSK 3.0</div>
                <div className="text-sm font-black text-cyan-300 mt-0.5">
                  {snapshot.enMastered.toLocaleString()}/{EN_VOCAB_TOTAL.toLocaleString()} • {snapshot.hsk30MasteredTotal.toLocaleString()}/11k
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">SRS đến hạn: <strong className="text-amber-300">{snapshot.hsk30DueCount}</strong></div>
              </div>
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3">
                <div className="text-[10px] text-slate-400">🗺️ Siêu Arena</div>
                <div className="text-sm font-black text-fuchsia-300 mt-0.5">
                  {snapshot.arena.stagesCleared}/300 ải • {snapshot.arena.accuracyPct}% đúng
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Cấp {snapshot.arena.highestTier}/10 • Chuỗi max <strong className="text-orange-300">{snapshot.arena.bestStreak}</strong>
                </div>
              </div>
              {canUseDailyPlanner ? (
                <div className="rounded-2xl bg-slate-900 border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">📅 Kế Hoạch &amp; Nước</div>
                  <div className="text-sm font-black text-emerald-300 mt-0.5">
                    {snapshot.planner.doneToday}/{snapshot.planner.totalToday} ({snapshot.planner.planPct}%)
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    💧 {snapshot.planner.waterMl}/{snapshot.planner.waterGoalMl}ml
                    {snapshot.planner.bmi ? ` • BMI ${snapshot.planner.bmi.bmi}` : ''}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-900 border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">🎲 Cờ Tỉ Phú &amp; Tháp</div>
                  <div className="text-sm font-black text-emerald-300 mt-0.5">
                    {snapshot.arena.games.monopolyWins} thắng • T{snapshot.arena.games.towerBestFloor}/10
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {snapshot.arena.games.monopolySeen}/3,000 bài • Sổ sai: {snapshot.arena.wrongBookCount}
                  </div>
                </div>
              )}
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3">
                <div className="text-[10px] text-slate-400">⭐ Sao &amp; Chuỗi Ngày</div>
                <div className="text-sm font-black text-amber-300 mt-0.5">
                  {snapshot.stars.toLocaleString()} ⭐ • 🔥 {snapshot.streakDays} ngày
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  ✍️ {snapshot.writingCount} chữ • 🎬 {snapshot.watchedVideosCount}/100 video
                </div>
              </div>
            </div>

            {/* HSK 3.0 1–9 Breakdown */}
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-rose-300">
                <span>🀄 Tiến Độ HSK 3.0 (11,000 Từ Chuẩn 2025–2026)</span>
                <span className="text-slate-300">{snapshot.hskExamsTaken} đề đã thi</span>
              </div>
              <div className="space-y-1.5">
                {snapshot.hsk30ByLevel.map((lv) => (
                  <div key={lv.level} className="flex items-center gap-2 text-[10.5px]">
                    <span className="w-16 font-black text-slate-200 shrink-0">{lv.emoji} {lv.code}</span>
                    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400" style={{ width: `${Math.max(lv.mastered > 0 ? 3 : 0, lv.pct)}%` }} />
                    </div>
                    <span className="w-20 text-right font-bold text-slate-300 shrink-0">{lv.mastered}/{lv.total}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 8 Games Snapshot */}
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
              <div className="text-[11px] font-black text-amber-300">🎮 Thành Tích 8 Siêu Game Vũ Trụ</div>
              <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                <div className="rounded-xl bg-slate-950 border border-amber-400/30 px-2.5 py-1.5 col-span-2 flex items-center justify-between">
                  <span className="font-black text-amber-200">🎲 Cờ Tỉ Phú 3D</span>
                  <span className="text-slate-200 font-bold">{snapshot.arena.games.monopolyWins} thắng • {snapshot.arena.games.monopolySeen}/3,000 bài</span>
                </div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🏰 Tháp</span><strong>T{snapshot.arena.games.towerBestFloor}/10</strong></div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🧭 Mê cung</span><strong>{snapshot.arena.games.mazesEscaped} lần</strong></div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🏝️ Kho báu</span><strong>{snapshot.arena.games.treasuresFound} rương</strong></div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🎬 Show IQ</span><strong>{snapshot.arena.games.sprintBestScore}đ</strong></div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🦄 {snapshot.arena.pet.name}</span><strong>{snapshot.arena.pet.xp} XP</strong></div>
                <div className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex justify-between"><span>🌻 Khu vườn</span><strong>{snapshot.arena.garden.harvestedTrees} cây</strong></div>
              </div>
            </div>

            {/* Wrong Book Top 5 */}
            <div className="rounded-2xl bg-slate-900 border border-rose-400/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-rose-300">
                  📓 Top Lỗi Sai ({snapshot.arena.wrongBookCount} Arena + {snapshot.hskWrongCount} HSK)
                </span>
                {snapshot.arena.wrongBookCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('open_wb', { type: 'ARENA_OPEN', payload: { openWrongBook: true } })}
                    className="px-2 py-0.5 rounded-lg bg-rose-500/25 border border-rose-400/40 text-[10px] font-black text-rose-200 cursor-pointer"
                  >
                    Ôn ngay →
                  </button>
                )}
              </div>
              {snapshot.arena.wrongBookTop.length === 0 ? (
                <div className="text-[11px] text-slate-400">🎉 Chưa có câu sai nào trong Sổ Lỗi Sai!</div>
              ) : (
                <div className="space-y-1.5">
                  {snapshot.arena.wrongBookTop.map((w, i) => (
                    <div key={`${w.term}_${i}`} className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
                      <div className="min-w-0 truncate">
                        <strong className="text-white">{w.term}</strong> — <span className="text-amber-200">{w.meaning}</span>{' '}
                        <span className="text-rose-300 text-[10px]">({w.count}x)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSend(`Giải thích sâu từ "${w.term}" (${w.meaning}), cách phân biệt để không sai nữa và cho 2 ví dụ.`, 'tutor')}
                        className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        Hỏi AI
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== VIEW 3: EXERCISE & GAME COACH ==================== */}
        {activeView === 'coach' && (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-white">
            {/* Live Exercise 3-Step Socratic Hint Deck */}
            {liveCtx?.kind === 'exercise' && liveHint ? (
              <div className="rounded-2xl border-2 border-emerald-400/45 bg-emerald-950/35 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-emerald-300 uppercase">🎯 Đang hỗ trợ câu bài tập trực tiếp</span>
                  <span className="px-2 py-[1px] rounded-full bg-white/10 text-[9.5px] font-black text-cyan-200">
                    {liveCtx.lang === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'} • C{liveCtx.tier || 1}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950 border border-white/10 p-2.5 text-xs font-bold text-white">
                  “{liveCtx.prompt}”
                </div>
                <div className="space-y-2">
                  {liveHint.steps.map((st) => {
                    const visible = st.level <= hintStep || (st.level === 3 && (revealAnswer || liveCtx.feedback));
                    return (
                      <div
                        key={st.level}
                        className={`rounded-xl border p-2.5 text-[11px] ${
                          visible ? 'bg-slate-900 border-cyan-400/30 text-slate-100' : 'bg-slate-950/70 border-white/10 text-slate-400'
                        }`}
                      >
                        <div className="font-black text-amber-200 mb-1 flex items-center justify-between">
                          <span>{st.title}</span>
                          {!visible && st.level === 2 && (
                            <button
                              type="button"
                              onClick={() => setHintStep(2)}
                              className="px-2 py-0.5 rounded-lg bg-cyan-500/25 text-cyan-200 text-[10px] cursor-pointer"
                            >
                              Mở bước 2
                            </button>
                          )}
                          {st.level === 3 && st.locked && (
                            <button
                              type="button"
                              onClick={() => { setHintStep(3); setRevealAnswer(true); }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/25 text-amber-200 text-[10px] cursor-pointer"
                            >
                              <Unlock className="w-3 h-3" /> Hiện đáp án
                            </button>
                          )}
                        </div>
                        {visible && <div>{renderFormattedLine(st.text, st.level)}</div>}
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSend(
                      revealAnswer || liveCtx.feedback
                        ? `Giải thích thật chi tiết đáp án, cấu trúc ngữ pháp và bẫy hay sai của câu đang mở.`
                        : `Cho mình thêm gợi ý tư duy (chưa lộ đáp án) để tự giải đúng câu đang mở.`,
                      'exercise_coach'
                    )
                  }
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
                >
                  🤖 Hỏi AI phân tích sâu câu này
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-indigo-400/30 bg-slate-900 p-3 text-xs text-slate-300 space-y-1">
                <div className="font-black text-cyan-300">🎯 Gợi ý bài tập tự động theo thời gian thực</div>
                <p className="text-[11px]">
                  Khi bạn đang làm bất kỳ câu nào trong <strong>6 Siêu Bài Tập</strong>, <strong>300 Ải</strong> hoặc <strong>8 Siêu Game</strong>, bấm nút <strong>🤖 Hỏi AI</strong> ngay trên đề bài để mở bộ gợi ý 3 bước thông minh!
                </p>
              </div>
            )}

            {/* Next Stage Spotlight */}
            <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/50 p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase text-amber-300">Ải Kế Tiếp Trong 300 Ải</div>
                <div className="text-sm font-black text-white">
                  {snapshot.arena.nextStage.isBoss ? '👑 ' : '⚔️ '}
                  Cấp {snapshot.arena.nextStage.tier} – Ải {snapshot.arena.nextStage.stage}
                  {snapshot.arena.nextStage.isBoss ? ' (BOSS)' : ''}
                </div>
                <div className="text-[10.5px] text-slate-300">
                  Dạng cần rèn thêm: <strong className="text-cyan-200">{snapshot.arena.weakestMode?.label}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleExecuteAction('coach_next_stage', { type: 'ARENA_OPEN', payload: { subTab: 'campaign', launchNextStage: true } })}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[11px] font-black shrink-0 cursor-pointer"
              >
                Vào ải →
              </button>
            </div>

            {/* Paste Any Exercise Solver */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pasteQuestion.trim()) return;
                handleSend(`Hãy hướng dẫn mình giải từng bước câu bài tập này (nêu quy tắc, bẫy hay sai và đáp án rõ ràng):\n"${pasteQuestion.trim()}"`, 'exercise_coach');
                setPasteQuestion('');
              }}
              className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2"
            >
              <div className="text-[11px] font-black text-fuchsia-300">📝 Dán đề bài Anh / Trung bất kỳ để AI giải thích</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pasteQuestion}
                  onChange={(e) => setPasteQuestion(e.target.value)}
                  placeholder="VD: She ___ to Beijing twice. A. go B. went C. has been..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-fuchsia-400"
                />
                <button
                  type="submit"
                  disabled={!pasteQuestion.trim()}
                  className="px-3 py-2 rounded-xl bg-fuchsia-600 disabled:opacity-40 text-white text-xs font-black cursor-pointer shrink-0"
                >
                  Giải
                </button>
              </div>
            </form>

            {/* 9-Game Strategy Guide Selector (3×3 symmetric) */}
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
              <div className="text-[11px] font-black text-cyan-300">🎮 Cẩm Nang Chiến Thuật 9 Game (7 Siêu Game + 2 Lật Thẻ)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {GAME_CATALOG_META.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => { playClickSound(); setSelectedGameId(g.id); }}
                    className={`p-2 rounded-xl border text-center cursor-pointer transition ${
                      selectedGameId === g.id
                        ? 'bg-cyan-500/20 border-cyan-300 text-white'
                        : 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="text-lg leading-none">{g.emoji}</div>
                    <div className="text-[9.5px] font-black truncate mt-1">{g.name.replace(' Vũ Trụ', '').replace(' (10 Cấp)', '')}</div>
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-slate-950 border border-white/10 p-3 space-y-2 text-[11px]">
                <div className="font-black text-amber-200 text-xs">{selectedGameGuide.title}</div>
                <div className="text-[10px] text-cyan-300 font-bold">{selectedGameGuide.statLine}</div>
                <div className="space-y-1 text-slate-200">
                  {selectedGameGuide.tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="text-fuchsia-300 font-black">{i + 1}.</span>
                      <div className="flex-1">{renderFormattedLine(tip, i)}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleExecuteAction(`play_${selectedGameId}`, selectedGameGuide.action)}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[11px] font-black cursor-pointer"
                  >
                    {selectedGameGuide.action.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSend(`Cho mình mẹo nâng cao để lập kỷ lục trong ${selectedGameGuide.title}.`, 'exercise_coach')}
                    className="py-1.5 px-2.5 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-[11px] font-bold cursor-pointer"
                  >
                    Hỏi AI thêm
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW 4: REMINDERS & ALL ACTIVITIES ==================== */}
        {activeView === 'reminders' && (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-white">
            {/* Compact Preferences Toggle Bar (EXACT 4 EVEN = 2x2) */}
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-2.5 grid grid-cols-2 gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => updatePref({ enabled: !prefs.enabled })}
                className={`py-1.5 px-2 rounded-xl border font-black cursor-pointer ${
                  prefs.enabled ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-slate-950 border-white/10 text-slate-400'
                }`}
              >
                {prefs.enabled ? '🔔 Nhắc: BẬT' : '🔕 Nhắc: TẮT'}
              </button>
              <button
                type="button"
                onClick={() => updatePref({ proactiveBubble: !prefs.proactiveBubble })}
                className={`py-1.5 px-2 rounded-xl border font-black cursor-pointer ${
                  prefs.proactiveBubble ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200' : 'bg-slate-950 border-white/10 text-slate-400'
                }`}
              >
                {prefs.proactiveBubble ? '💬 Gợi ý: BẬT' : '💬 Gợi ý: TẮT'}
              </button>
              <button
                type="button"
                onClick={() => updatePref({ quietEnabled: !prefs.quietEnabled })}
                className={`py-1.5 px-2 rounded-xl border font-black cursor-pointer ${
                  prefs.quietEnabled ? 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200' : 'bg-slate-950 border-white/10 text-slate-400'
                }`}
                title="Tắt bong bóng nhắc chủ động từ 23:00 đến 06:00"
              >
                {prefs.quietEnabled ? '🌙 23h–6h: BẬT' : '🌙 23h–6h: TẮT'}
              </button>
              <button
                type="button"
                onClick={() => handleExecuteAction('open_clock_ai', { type: 'OPEN_STUDY_CLOCK', payload: { tab: 'ai_coach' } })}
                className="py-1.5 px-2 rounded-xl border font-black cursor-pointer bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-400/45 text-cyan-200"
              >
                ⏱️ Đồng Hồ 3D AI
              </button>
            </div>

            {(prefs.mutedIds.length > 0 || activeSnoozeCount > 0) && (
              <div className="flex items-center justify-between text-[10.5px] px-1 text-slate-300">
                <span>Đang ẩn {prefs.mutedIds.length} • Hoãn {activeSnoozeCount} mục</span>
                <button
                  type="button"
                  onClick={() => { clearMutedAndSnoozedReminders(); refreshData(); }}
                  className="inline-flex items-center gap-1 text-cyan-300 font-bold cursor-pointer hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Hiện lại tất cả
                </button>
              </div>
            )}

            {/* Prioritized Smart Reminders */}
            <div className="space-y-2">
              <div className="text-[11px] font-black text-amber-300 uppercase flex items-center justify-between">
                <span>⚡ Nhắc Nhở Thông Minh ({reminders.totalCount})</span>
                {reminders.suppressedByQuiet && <span className="text-[9.5px] text-indigo-300">Đang trong giờ yên lặng</span>}
              </div>
              {reminders.items.length === 0 ? (
                <div className="rounded-2xl bg-emerald-950/35 border border-emerald-400/30 p-4 text-center text-xs text-emerald-200 font-bold">
                  🎉 Tuyệt vời! Bạn đã xử lý gọn gàng tất cả nhắc nhở hiện tại!
                </div>
              ) : (
                reminders.items.map((r) => {
                  const toneCls =
                    r.priority === 'critical'
                      ? 'border-rose-400/70 bg-rose-950/35'
                      : r.priority === 'high'
                        ? 'border-amber-400/55 bg-amber-950/25'
                        : r.priority === 'medium'
                          ? 'border-cyan-400/35 bg-slate-900'
                          : 'border-white/10 bg-slate-900/80';
                  const execKey = `rem_${r.id}`;
                  return (
                    <div key={r.id} className={`rounded-2xl border p-3 space-y-2 ${toneCls}`}>
                      <div className="flex items-start gap-2.5">
                        <span className="text-xl leading-none shrink-0 mt-0.5">{r.icon}</span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[9.5px] font-black uppercase text-slate-400">{r.category}</div>
                          <div className="text-xs font-black text-white leading-snug">{r.title}</div>
                          <div className="text-[10.5px] text-slate-300 mt-0.5 leading-snug">{r.detail}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isExecutingKey === execKey}
                          onClick={() => handleExecuteAction(execKey, r.action)}
                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white text-[11px] font-black cursor-pointer hover:brightness-110 inline-flex items-center justify-center gap-1"
                        >
                          {isExecutingKey === execKey ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRight className="w-3 h-3" />}
                          <span>{r.cta}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { snoozeReminder(r.id, 30); refreshData(); }}
                          className="py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/15 text-[10px] font-bold text-slate-200 cursor-pointer inline-flex items-center gap-1"
                          title="Hoãn 30 phút"
                        >
                          <Clock className="w-3 h-3" /> 30p
                        </button>
                        <button
                          type="button"
                          onClick={() => { toggleMuteReminder(r.id); refreshData(); }}
                          className="p-1.5 rounded-xl bg-white/10 hover:bg-rose-500/25 text-slate-300 hover:text-rose-200 cursor-pointer"
                          title="Ẩn loại nhắc nhở này"
                          aria-label="Ẩn nhắc nhở"
                        >
                          <EyeOff className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* 10-Activity System Participation Matrix (2×5 symmetric) */}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-black text-cyan-300 uppercase">🌟 Toàn Cảnh 10 Hoạt Động Hệ Thống</div>
              <div className="grid grid-cols-2 gap-2">
                {snapshot.activities.map((act) => {
                  const badge =
                    act.status === 'ready'
                      ? { text: 'Có quà / Mới', cls: 'bg-amber-400 text-slate-950' }
                      : act.status === 'attention'
                        ? { text: 'Cần làm', cls: 'bg-rose-500/30 text-rose-200' }
                        : act.status === 'done'
                          ? { text: 'Tốt ✓', cls: 'bg-emerald-500/25 text-emerald-200' }
                          : act.status === 'active'
                            ? { text: 'Đang chạy', cls: 'bg-cyan-500/20 text-cyan-200' }
                            : { text: 'Bắt đầu', cls: 'bg-white/10 text-slate-300' };
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => {
                        if (act.studyClockAction) {
                          handleExecuteAction(`act_${act.id}`, { type: 'OPEN_STUDY_CLOCK', payload: act.studyClockAction });
                        } else if (act.arenaCmd) {
                          handleExecuteAction(`act_${act.id}`, { type: 'ARENA_OPEN', payload: act.arenaCmd });
                        } else {
                          handleExecuteAction(`act_${act.id}`, { type: 'NAVIGATE_TO_TAB', payload: { tab: act.tab } });
                        }
                      }}
                      className="rounded-2xl bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/45 p-2.5 text-left space-y-1 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-base leading-none">{act.icon}</span>
                        <span className={`px-1.5 py-[1px] rounded-full text-[8.5px] font-black ${badge.cls}`}>{badge.text}</span>
                      </div>
                      <div className="text-[11px] font-black text-white truncate">{act.label}</div>
                      <div className="text-[9.5px] text-slate-400 truncate">{act.metric}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(drawerUi, document.body);
  }
  return drawerUi;
}
