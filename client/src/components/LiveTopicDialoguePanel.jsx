import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bot,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import { sendLiveRoleplayTurn } from '../services/dailyScenariosApi.js';
import { speakChineseWord, speakWord, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import {
  getAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';

const SPEECH_LANG_OPTIONS = [
  { id: 'zh-CN', short: '🇨🇳 Nói Trung', hint: 'Nói tiếng Trung trực tiếp' },
  { id: 'vi-VN', short: '🇻🇳 Nói Việt', hint: 'Nói tiếng Việt — Máy tự chỉ cách nói tiếng Trung chuẩn bản xứ!' }
];

function nowTimeLabel() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function LiveTopicDialoguePanel({
  themes = [],
  initialThemeId = 'cafe_boba',
  scenarioContext = null,
  onBack,
  onSelectTokenForDict,
  addToast
}) {
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const [activeThemeId, setActiveThemeId] = useState(() => initialThemeId || themes[0]?.id || 'cafe_boba');
  const [profile, setProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [stageIndex, setStageIndex] = useState(0);
  const [missionDone, setMissionDone] = useState(0);
  const [isNaturalEnd, setIsNaturalEnd] = useState(false);
  const [rewardedSession, setRewardedSession] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [handsFreeAuto, setHandsFreeAuto] = useState(() => {
    const cfg = getAutopilotConfig();
    return Boolean(cfg.masterEnabled && (cfg.autoSpeak || cfg.autoMicDialogue));
  });
  const [autoSpeakOn, setAutoSpeakOn] = useState(() => {
    const cfg = getAutopilotConfig();
    return Boolean(cfg.masterEnabled && cfg.autoSpeak);
  });
  const [autoMicOn, setAutoMicOn] = useState(() => {
    const cfg = getAutopilotConfig();
    return Boolean(cfg.masterEnabled && cfg.autoMicDialogue);
  });
  const [speechLang, setSpeechLang] = useState('zh-CN');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [inputText, setInputText] = useState('');
  const [livePhase, setLivePhase] = useState('idle'); // 'idle' | 'speaking' | 'listening' | 'scoring' | 'thinking'
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [chatScrollPct, setChatScrollPct] = useState(100);

  const speechSessionRef = useRef(null);
  const micUnlockedRef = useRef(false);
  const chatViewportRef = useRef(null);
  const scrollEndRef = useRef(null);
  const aliveRef = useRef(true);
  const listenTimerRef = useRef(null);
  const messagesRef = useRef([]);
  const stageIndexRef = useRef(0);
  const activeThemeIdRef = useRef(activeThemeId);
  const scenarioCtxRef = useRef(scenarioContext);

  messagesRef.current = messages;
  stageIndexRef.current = stageIndex;
  activeThemeIdRef.current = activeThemeId;
  scenarioCtxRef.current = scenarioContext;

  const activeThemeObj = useMemo(
    () => themes.find((t) => t.id === activeThemeId) || themes[0] || null,
    [themes, activeThemeId]
  );

  const micSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(navigator?.mediaDevices?.getUserMedia || window.SpeechRecognition || window.webkitSpeechRecognition);
  }, []);

  const syncChatScrollMetrics = useCallback(() => {
    const el = chatViewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    if (maxScroll <= 10) setChatScrollPct(100);
    else setChatScrollPct(Math.max(0, Math.min(100, Math.round((el.scrollTop / maxScroll) * 100))));
  }, []);

  const scrollChatToPct = useCallback((pct) => {
    const el = chatViewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    el.scrollTo({ top: (clamped / 100) * maxScroll, behavior: 'auto' });
    setChatScrollPct(clamped);
  }, []);

  const scrollChatByDelta = useCallback((deltaPx) => {
    chatViewportRef.current?.scrollBy({ top: deltaPx, behavior: 'smooth' });
  }, []);

  const stopAllAudioAndMic = useCallback(() => {
    if (listenTimerRef.current) {
      clearTimeout(listenTimerRef.current);
      listenTimerRef.current = null;
    }
    try {
      speechSessionRef.current?.cancel();
    } catch {}
    speechSessionRef.current = null;
    setIsListening(false);
    setMicLevel(0);
    setLiveTranscript('');
    stopSpeaking();
    setLivePhase('idle');
  }, []);

  const startVoiceListenRef = useRef(null);

  const speakMachineLineAndLoop = useCallback(
    async (zhText, allowAutoMicAfter = true) => {
      if (!zhText || !aliveRef.current) return;
      if (listenTimerRef.current) {
        clearTimeout(listenTimerRef.current);
        listenTimerRef.current = null;
      }
      if (autoSpeakOn) {
        setLivePhase('speaking');
        try {
          await speakChineseWord(String(zhText), '', { bilingual: false });
        } catch {}
      }
      if (!aliveRef.current) return;
      setLivePhase('idle');
      // Only auto-wake mic once user explicitly granted/started mic in this session (prevents unwanted permission popups!)
      if (allowAutoMicAfter && handsFreeAuto && autoMicOn && micSupported && micUnlockedRef.current) {
        listenTimerRef.current = setTimeout(() => {
          if (aliveRef.current) {
            startVoiceListenRef.current?.();
          }
        }, 550);
      }
    },
    [autoSpeakOn, handsFreeAuto, autoMicOn, micSupported]
  );

  const submitUserMessage = useCallback(
    async (rawText, { speakUserFirst = false, speechEval = null } = {}) => {
      const clean = String(rawText || '').trim();
      if (!clean || isSending) return;
      if (listenTimerRef.current) {
        clearTimeout(listenTimerRef.current);
        listenTimerRef.current = null;
      }
      try {
        speechSessionRef.current?.cancel();
      } catch {}
      speechSessionRef.current = null;
      setIsListening(false);
      setMicLevel(0);
      setLiveTranscript('');
      setMicErrorMsg('');
      setInputText('');

      const userMsgId = `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const nextHistory = [
        ...messagesRef.current,
        {
          id: userMsgId,
          role: 'user',
          text: clean,
          zh: clean,
          time: nowTimeLabel(),
          speechEval,
          coach: null
        }
      ];
      setMessages(nextHistory);
      setIsSending(true);
      setLivePhase('thinking');

      if (speakUserFirst && /[\u4e00-\u9fff]/.test(clean) && autoSpeakOn) {
        try {
          await speakChineseWord(clean, '', { bilingual: false });
        } catch {}
      }

      try {
        const compactHistory = nextHistory.slice(-10).map((m) => ({
          role: m.role,
          zh: m.zh || m.text || ''
        }));
        const res = await sendLiveRoleplayTurn({
          themeId: activeThemeIdRef.current,
          scenarioTitleVi: scenarioCtxRef.current?.titleVi || '',
          scenarioTitleZh: scenarioCtxRef.current?.titleZh || '',
          hskLevel: scenarioCtxRef.current?.hskLevel || 3,
          userMessage: clean,
          history: compactHistory,
          stageIndex: stageIndexRef.current
        });

        if (!aliveRef.current) return;

        if (!res?.ok || !res.machineReply) {
          addToast?.(`⚠️ ${res?.error || 'Không thể kết nối máy đối thoại. Thử lại nhé!'}`, 'error');
          setLivePhase('idle');
          return;
        }

        if (res.profile) setProfile(res.profile);
        setStageIndex(Number(res.stageIndex || 0));
        setMissionDone(Math.max(0, Math.min(4, Number(res.missionCompletedCount || 0))));
        setQuickReplies(Array.isArray(res.quickReplies) ? res.quickReplies : []);
        const ended = Boolean(res.isNaturalEnd);
        setIsNaturalEnd(ended);

        const aiMsg = {
          id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          zh: res.machineReply.zh,
          pinyin: res.machineReply.pinyin || '',
          vi: res.machineReply.vi || '',
          en: res.machineReply.en || '',
          emotion: res.machineReply.emotion || 'Tự nhiên',
          actionNote: res.machineReply.actionNote || '',
          tokens: Array.isArray(res.machineReply.tokens) ? res.machineReply.tokens : [],
          engine: res.engine || 'domain_dialogue_v2',
          time: nowTimeLabel()
        };

        setMessages((prev) =>
          prev
            .map((m) => (m.id === userMsgId ? { ...m, coach: res.userCoach || null } : m))
            .concat(aiMsg)
        );

        if (ended && !rewardedSession) {
          setRewardedSession(true);
          awardLearningStars(10, 'live_topic_dialogue', `Hoàn thành đối thoại thực tế chủ đề ${activeThemeObj?.nameVi || activeThemeIdRef.current}`);
          addToast?.('🏆 Xuất sắc! Bạn vừa hoàn thành trọn vẹn cuộc đối thoại thực tế với máy (+10 ⭐)!', 'success');
        }

        // Automatically speak the machine's reply and resume hands-free listening if not ended!
        speakMachineLineAndLoop(aiMsg.zh, !ended);
      } catch (err) {
        if (aliveRef.current) {
          addToast?.(`⚠️ ${err?.message || 'Lỗi kết nối đối thoại với máy.'}`, 'error');
          setLivePhase('idle');
        }
      } finally {
        if (aliveRef.current) setIsSending(false);
      }
    },
    [isSending, autoSpeakOn, rewardedSession, activeThemeObj, addToast, speakMachineLineAndLoop]
  );

  const startVoiceListening = useCallback(async () => {
    // If already listening, stop immediately & send recorded audio to Cloudflare Whisper!
    if (isListening && speechSessionRef.current) {
      speechSessionRef.current.stop();
      return;
    }
    if (!micSupported) {
      const msg = 'Trình duyệt này chưa hỗ trợ Micro. Bạn có thể bấm 1 chạm các câu gợi ý hoặc gõ trực tiếp bên dưới!';
      setMicErrorMsg(msg);
      addToast?.(`⚠️ ${msg}`, 'warning');
      return;
    }
    stopSpeaking();
    setMicErrorMsg('');
    setLiveTranscript('');

    // Give Whisper domain vocabulary hints from current quick replies so Chinese recognition is razor sharp!
    const expectedHint = quickReplies.map((q) => q.zh).slice(0, 2).join(' ');

    const session = await startUniversalSpeechCapture({
      lang: speechLang,
      expectedText: '',
      autoStopOnSilence: true,
      silenceStopMs: 1550,
      maxDurationMs: 14000,
      onLevel: (lv) => {
        if (aliveRef.current) setMicLevel(lv);
      },
      onInterim: (txt) => {
        if (aliveRef.current) setLiveTranscript(txt);
      },
      onPhase: (ph) => {
        if (!aliveRef.current) return;
        if (ph === 'listening') {
          micUnlockedRef.current = true;
          setIsListening(true);
          setLivePhase('listening');
        } else if (ph === 'scoring') {
          setIsListening(false);
          setLivePhase('scoring');
        } else {
          setIsListening(false);
          setLivePhase('idle');
        }
      },
      onError: (errMsg) => {
        if (!aliveRef.current) return;
        speechSessionRef.current = null;
        setIsListening(false);
        setMicLevel(0);
        setLivePhase('idle');
        setMicErrorMsg(errMsg);
        addToast?.(`🎙️ ${errMsg}`, 'warning');
      },
      onFinish: (res) => {
        speechSessionRef.current = null;
        if (!aliveRef.current) return;
        setIsListening(false);
        setMicLevel(0);
        setLiveTranscript('');
        if (!res || res.noSpeechDetected || !res.transcript) {
          setLivePhase('idle');
          const tip = res?.tipVi || 'Chưa nghe rõ giọng nói. Hãy nói gần Micro hơn rồi bấm Nói ngay!';
          setMicErrorMsg(tip);
          addToast?.(`🎙️ ${tip}`, 'info');
          return;
        }
        submitUserMessage(res.transcript, {
          speakUserFirst: false,
          speechEval: {
            score: Number(res.score) || 85,
            grade: res.grade || 'A',
            praiseVi: res.praiseVi || '',
            engine: res.engine || 'whisper',
            expectedHint
          }
        });
      }
    });

    if (session) {
      speechSessionRef.current = session;
    }
  }, [micSupported, isListening, speechLang, quickReplies, addToast, submitUserMessage]);

  startVoiceListenRef.current = startVoiceListening;

  const startNewTopicSession = useCallback(
    async (targetThemeId) => {
      stopAllAudioAndMic();
      const tid = targetThemeId || activeThemeIdRef.current || 'cafe_boba';
      setActiveThemeId(tid);
      setMessages([]);
      setQuickReplies([]);
      setStageIndex(0);
      setMissionDone(0);
      setIsNaturalEnd(false);
      setRewardedSession(false);
      setIsSending(true);
      setLivePhase('thinking');

      try {
        const res = await sendLiveRoleplayTurn({
          themeId: tid,
          scenarioTitleVi: scenarioCtxRef.current?.themeId === tid ? scenarioCtxRef.current?.titleVi || '' : '',
          scenarioTitleZh: scenarioCtxRef.current?.themeId === tid ? scenarioCtxRef.current?.titleZh || '' : '',
          hskLevel: scenarioCtxRef.current?.hskLevel || 3,
          userMessage: '',
          history: [],
          stageIndex: 0
        });
        if (!aliveRef.current) return;
        if (res?.ok && res.machineReply) {
          setProfile(res.profile || null);
          setQuickReplies(Array.isArray(res.quickReplies) ? res.quickReplies : []);
          const openMsg = {
            id: `open_${Date.now()}`,
            role: 'assistant',
            zh: res.machineReply.zh,
            pinyin: res.machineReply.pinyin || '',
            vi: res.machineReply.vi || '',
            en: res.machineReply.en || '',
            emotion: res.machineReply.emotion || 'Hiếu khách • Tự nhiên',
            actionNote: res.machineReply.actionNote || '',
            tokens: Array.isArray(res.machineReply.tokens) ? res.machineReply.tokens : [],
            engine: res.engine || 'domain_dialogue_v2',
            time: nowTimeLabel()
          };
          setMessages([openMsg]);
          // Automatically greet aloud on open -> automatically listen for user!
          speakMachineLineAndLoop(openMsg.zh, true);
        } else {
          setLivePhase('idle');
        }
      } catch (err) {
        if (aliveRef.current) {
          addToast?.(`⚠️ ${err?.message || 'Không thể khởi tạo phiên đối thoại.'}`, 'error');
          setLivePhase('idle');
        }
      } finally {
        if (aliveRef.current) setIsSending(false);
      }
    },
    [stopAllAudioAndMic, speakMachineLineAndLoop, addToast]
  );

  useEffect(() => {
    aliveRef.current = true;
    startNewTopicSession(initialThemeId || themes[0]?.id || 'cafe_boba');
    return () => {
      aliveRef.current = false;
      stopAllAudioAndMic();
    };
  }, [initialThemeId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return subscribeAutopilot((cfg) => {
      setAutopilotCfg(cfg);
      setHandsFreeAuto(Boolean(cfg.masterEnabled));
      setAutoSpeakOn(Boolean(cfg.masterEnabled && cfg.autoSpeak));
      setAutoMicOn(Boolean(cfg.masterEnabled && cfg.autoMicDialogue));
    });
  }, []);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const t = setTimeout(syncChatScrollMetrics, 100);
    return () => clearTimeout(t);
  }, [messages.length, isSending, liveTranscript, syncChatScrollMetrics]);

  const handleNextTheme = () => {
    if (!themes.length) return;
    const idx = themes.findIndex((t) => t.id === activeThemeId);
    const nextTheme = themes[(idx + 1) % themes.length];
    if (nextTheme) startNewTopicSession(nextTheme.id);
  };

  const missions = Array.isArray(profile?.missions) ? profile.missions : [];
  const phaseBadge =
    livePhase === 'speaking'
      ? { cls: 'bg-cyan-500/25 border-cyan-400 text-cyan-200 animate-pulse', text: '🔊 Máy đang nói chuyện với bạn…' }
      : livePhase === 'listening'
      ? { cls: 'bg-rose-500/25 border-rose-400 text-rose-100 animate-pulse', text: '🎙️ Đang thu âm Micro… (ngừng nói 1.5s tự gửi)' }
      : livePhase === 'scoring'
      ? { cls: 'bg-amber-500/25 border-amber-400 text-amber-200 animate-pulse', text: '🎧 AI Whisper đang nhận diện & chấm phát âm…' }
      : livePhase === 'thinking'
      ? { cls: 'bg-amber-500/25 border-amber-400 text-amber-200', text: '✨ Máy đang phản hồi tự nhiên…' }
      : { cls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200', text: handsFreeAuto ? '🤖 Sẵn sàng • Bấm Nói ngay để mở Mic rảnh tay' : '💬 Sẵn sàng đối thoại' };

  return (
    <div
      data-live-topic-dialogue="true"
      data-dialogue-split-layout="true"
      className="dialogue-fit-shell space-y-2.5 animate-fadeIn"
    >
      {/* 1. COMPACT TOP CONTROL BAR */}
      <div className="rounded-2xl border border-cyan-400/35 bg-[#101631]/95 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xl">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                stopAllAudioAndMic();
                onBack();
              }}
              className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white text-xs font-black flex items-center gap-1 cursor-pointer shrink-0 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Quay lại</span>
            </button>
          )}

          {/* Instant 20-Theme Switcher (1 tap switches live conversation partner!) */}
          <select
            data-live-dialogue-theme-select="true"
            value={activeThemeId}
            onChange={(e) => startNewTopicSession(e.target.value)}
            aria-label="Chọn chủ đề đối thoại trực tiếp với máy"
            className="min-w-0 max-w-[240px] sm:max-w-[300px] rounded-xl bg-slate-950 border border-amber-300/45 px-3 py-1.5 text-xs font-black text-amber-200 cursor-pointer focus:outline-none"
          >
            {themes.length > 0 ? (
              themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.nameVi} ({t.nameZh})
                </option>
              ))
            ) : (
              <option value={activeThemeId}>🧋 Quán Trà Sữa &amp; Cà Phê</option>
            )}
          </select>
        </div>

        {/* Minimal Hands-Free Auto Controls */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            data-live-handsfree-toggle="true"
            onClick={() => {
              const next = !handsFreeAuto;
              setHandsFreeAuto(next);
              setAutoSpeakOn(next);
              setAutoMicOn(next);
              if (!next) stopAllAudioAndMic();
              addToast?.(
                next
                  ? '🤖 Đã bật Đối Thoại Tự Động Rảnh Tay (Tự đọc + Tự bật Mic nghe bạn)!'
                  : '⏸️ Đã chuyển sang đối thoại chủ động.',
                'info'
              );
            }}
            className={`px-2.5 h-8 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition ${
              handsFreeAuto
                ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 border-emerald-200 shadow'
                : 'bg-slate-900 text-slate-300 border-white/15'
            }`}
            title="Bật/tắt đối thoại rảnh tay tự động hoàn toàn"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{handsFreeAuto ? 'Tự Động: BẬT' : 'Tự Động: TẮT'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoSpeakOn((v) => !v)}
            className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition ${
              autoSpeakOn
                ? 'bg-pink-400 text-slate-950 border-pink-200'
                : 'bg-slate-900 text-slate-400 border-white/15'
            }`}
            title="Tự động đọc lời máy nói"
          >
            {autoSpeakOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className={`w-8 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${
              showPinyin ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-900 text-slate-400 border-white/15'
            }`}
            title="Bật/tắt Pinyin"
          >
            拼
          </button>

          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className={`w-8 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${
              showTranslation ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-slate-900 text-slate-400 border-white/15'
            }`}
            title="Bật/tắt dịch tiếng Việt"
          >
            译
          </button>

          <button
            type="button"
            onClick={() => startNewTopicSession(activeThemeId)}
            className="w-8 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            title="Bắt đầu lại cuộc đối thoại mới"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* CLEARLY DIVIDED 2-ZONE SPLIT WORKSPACE (KHU 1: HỘI THOẠI | KHU 2: NÓI, GÕ & GỢI Ý) */}
      <div className="dialogue-fit-grid">
        {/* ══════════ KHU 1 (LEFT): ĐỐI THOẠI TRỰC TIẾP VỚI MÁY & THANH TRƯỢT ══════════ */}
        <section
          data-live-zone="conversation"
          className="dialogue-fit-main rounded-3xl border-2 border-emerald-400/45 bg-[#0a0f24] overflow-hidden shadow-2xl flex flex-col"
        >
          <div className="dialogue-scene-compact relative px-3.5 py-2.5 border-b border-white/10">
            {activeThemeObj?.coverImage && (
              <div className="absolute inset-0">
                <img
                  src={activeThemeObj.coverImage}
                  alt={activeThemeObj.nameVi}
                  className="w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#090f24] via-[#0a122a]/85 to-[#090f24]/92" />
              </div>
            )}

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 flex items-center justify-center text-xl shadow shrink-0 ring-2 ring-emerald-200">
                  <span>{profile?.avatar || activeThemeObj?.icon || '🤖'}</span>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[9.5px] font-black">
                      KHU 1 • ĐỐI THOẠI
                    </span>
                    <h2 className="text-sm sm:text-base font-black text-white truncate">
                      {profile?.personaName || 'Bạn Đối Thoại AI'}
                    </h2>
                    <span className="text-[10.5px] text-cyan-200 font-bold truncate hidden sm:inline">
                      ({profile?.personaRole || 'Người bản xứ'})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    📍 {profile?.venueVi || activeThemeObj?.nameVi}
                  </div>
                </div>
              </div>

              <div className={`px-2.5 py-1 rounded-full border text-[10.5px] font-black inline-flex items-center gap-1 shrink-0 ${phaseBadge.cls}`}>
                <span className="truncate max-w-[220px]">{phaseBadge.text}</span>
              </div>
            </div>

            {missions.length > 0 && (
              <div className="relative z-10 grid grid-cols-2 gap-1 mt-2">
                {missions.slice(0, 4).map((mLabel, mIdx) => {
                  const done = mIdx < missionDone;
                  return (
                    <div
                      key={mIdx}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100'
                          : 'bg-slate-950/75 border-white/10 text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className={`w-3 h-3 shrink-0 ${done ? 'text-emerald-300' : 'text-slate-600'}`} />
                      <span className="truncate">{mLabel}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Up/Down Scrollbar Slider Rail */}
          <div
            data-dialogue-vertical-slider="true"
            className="px-3 py-1.5 border-b border-white/10 bg-[#0d142e]/95 flex items-center justify-between gap-2 text-[11px]"
          >
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => scrollChatByDelta(-180)}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/35 text-cyan-200 font-black inline-flex items-center gap-0.5 cursor-pointer transition"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lên</span>
              </button>
              <button
                type="button"
                onClick={() => scrollChatByDelta(180)}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/35 text-emerald-200 font-black inline-flex items-center gap-0.5 cursor-pointer transition"
              >
                <ArrowDown className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Xuống</span>
              </button>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-[90px]">
              <input
                type="range"
                min={0}
                max={100}
                value={chatScrollPct}
                onChange={(e) => scrollChatToPct(Number(e.target.value))}
                aria-label="Thanh trượt lên xuống khung đối thoại với máy"
                className="dialogue-scroll-slider flex-1 w-full"
              />
              <span className="font-mono-code text-[10px] font-black text-cyan-200 w-8 text-right shrink-0">
                {chatScrollPct}%
              </span>
            </div>
            <button
              type="button"
              onClick={() => scrollChatToPct(100)}
              className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer shrink-0 transition"
            >
              ↓ Mới nhất
            </button>
          </div>

          {/* Scrollable Live Conversation Feed */}
          <div
            ref={chatViewportRef}
            onScroll={syncChatScrollMetrics}
            data-live-dialogue-messages="true"
            className="dialogue-fit-viewport p-3.5 space-y-3 dialogue-vertical-scrollbar bg-gradient-to-b from-[#0a0f24] to-[#0d132c]"
          >
          {messages.map((msg) => {
            if (msg.role === 'assistant') {
              return (
                <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3 animate-fadeIn">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center text-lg shrink-0 ring-2 ring-emerald-200/80 shadow">
                    {profile?.avatar || '🗣️'}
                  </div>
                  <div className="flex-1 min-w-0 max-w-[90%] rounded-2xl rounded-tl-sm border-2 border-emerald-400/65 border-l-[5px] border-l-emerald-400 bg-[#0d1d2e]/95 p-3.5 sm:p-4 space-y-2 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <strong className="text-emerald-300 font-black">{profile?.personaName || 'Máy'}</strong>
                        {msg.emotion && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[10px] font-black">
                            {msg.emotion}
                          </span>
                        )}
                        <span className="font-mono-code text-slate-400 text-[10px]">{msg.time}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChineseWord(msg.zh, '', { bilingual: false })}
                        className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/40 text-cyan-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe</span>
                      </button>
                    </div>

                    {msg.actionNote && (
                      <div className="text-[11px] italic text-amber-200/85">
                        * {msg.actionNote} *
                      </div>
                    )}

                    {/* Clickable Tokenized Hanzi on a razor-sharp horizontal baseline (Tap any word -> Dictionary & Strokes!) */}
                    {Array.isArray(msg.tokens) && msg.tokens.length > 0 ? (
                      <div className="flex flex-wrap items-baseline gap-y-1 leading-snug py-0.5">
                        {msg.tokens.map((tk, tIdx) => {
                          const isHanzi = /[\u4e00-\u9fff]/.test(tk.zh);
                          if (!isHanzi) {
                            return (
                              <span key={`${tk.zh}_${tIdx}`} className="text-lg sm:text-xl font-black text-slate-300">
                                {tk.zh}
                              </span>
                            );
                          }
                          return (
                            <button
                              key={`${tk.zh}_${tIdx}`}
                              type="button"
                              onClick={() => {
                                stopAllAudioAndMic();
                                onSelectTokenForDict?.(tk);
                                speakChineseWord(tk.zh, '', { bilingual: false });
                              }}
                              className="inline-flex items-baseline px-[1.5px] py-0.5 rounded-md hover:bg-amber-400/25 border border-transparent hover:border-amber-300/60 cursor-pointer transition text-lg sm:text-xl font-black text-white"
                              title={`Bấm tra từ "${tk.zh}"${tk.pinyin ? ` (${tk.pinyin})` : ''} & xem nét viết`}
                            >
                              {tk.zh}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-lg sm:text-xl font-black text-white leading-snug">{msg.zh}</div>
                    )}

                    {showPinyin && msg.pinyin && (
                      <div className="text-xs font-mono-code font-bold text-rose-300/95 leading-snug">{msg.pinyin}</div>
                    )}

                    {showTranslation && (
                      <div className="pt-2 border-t border-white/10 space-y-1">
                        <div className="text-xs sm:text-sm font-bold text-emerald-100 leading-relaxed">{msg.vi}</div>
                        {msg.en && (
                          <div className="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                            <span>🇬🇧 {msg.en}</span>
                            <button
                              type="button"
                              onClick={() => speakWord(msg.en, { repeat: 1 })}
                              className="px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 text-[10px] font-bold cursor-pointer shrink-0"
                            >
                              🔊 EN
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // USER MESSAGE + REAL-TIME NATIVE CHINESE COACH CARD
            return (
              <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3 flex-row-reverse animate-fadeIn">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 flex items-center justify-center text-lg shrink-0 ring-2 ring-cyan-200/80 shadow">
                  🧑
                </div>
                <div className="flex-1 min-w-0 max-w-[88%] rounded-2xl rounded-tr-sm border-2 border-cyan-400/55 bg-cyan-950/55 p-3.5 space-y-2 shadow-lg">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] flex-wrap">
                    <span className="font-black text-cyan-200">🧑 Bạn nói • {msg.time}</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {msg.speechEval && (
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-black border bg-cyan-500/20 border-cyan-400/50 text-cyan-100">
                          🎙️ Phát âm {msg.speechEval.score}/100 ({msg.speechEval.grade})
                        </span>
                      )}
                      {msg.coach && (
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                            msg.coach.naturalScore >= 88
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                              : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                          }`}
                        >
                          ✨ Tự nhiên {msg.coach.naturalScore}/100
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-sm sm:text-base font-black text-white leading-snug">{msg.text}</div>

                  {msg.coach && (
                    <div
                      data-live-native-coach="true"
                      className="rounded-xl bg-slate-950/75 border border-amber-400/30 p-2.5 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-black text-amber-300">
                          💡 {msg.coach.understoodIntentVi}
                        </span>
                        {msg.coach.betterZh && (
                          <button
                            type="button"
                            onClick={() => speakChineseWord(msg.coach.betterZh, '', { bilingual: false })}
                            className="px-2 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400 hover:text-slate-950 text-amber-200 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Nghe chuẩn</span>
                          </button>
                        )}
                      </div>
                      {msg.coach.betterZh && (
                        <div className="text-xs sm:text-sm font-black text-white">{msg.coach.betterZh}</div>
                      )}
                      {showPinyin && msg.coach.betterPinyin && (
                        <div className="text-[10.5px] font-mono-code text-rose-300">{msg.coach.betterPinyin}</div>
                      )}
                      {msg.coach.tipVi && (
                        <div className="text-[11px] text-emerald-200/95">{msg.coach.tipVi}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isListening && (
            <div className="flex justify-end animate-fadeIn">
              <div className="px-3.5 py-2 rounded-2xl bg-rose-500/20 border border-rose-400/55 text-xs font-black text-rose-100 inline-flex items-center gap-2.5">
                <div className="flex items-end gap-0.5 h-4">
                  {[0.4, 0.75, 1, 0.85, 0.55, 0.9].map((mul, bIdx) => (
                    <span
                      key={bIdx}
                      className="w-1 rounded-full bg-gradient-to-t from-rose-400 to-amber-300 transition-all duration-75"
                      style={{ height: `${Math.max(22, Math.min(100, Math.round(micLevel * mul)))}%` }}
                    />
                  ))}
                </div>
                <span>{liveTranscript ? `Đang nghe: "${liveTranscript}"` : 'Đang nghe giọng bạn… (ngừng nói 1.5s tự gửi hoặc bấm Dừng)'}</span>
              </div>
            </div>
          )}

          {livePhase === 'scoring' && (
            <div className="flex justify-end animate-fadeIn">
              <div className="px-3.5 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/55 text-xs font-black text-amber-100 inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>🎧 AI Whisper đang nhận diện &amp; chấm phát âm…</span>
              </div>
            </div>
          )}

          {micErrorMsg && (
            <div className="rounded-xl bg-amber-950/65 border border-amber-400/50 px-3 py-2 text-xs text-amber-100 flex items-center justify-between gap-2">
              <span>⚠️ {micErrorMsg}</span>
              <button
                type="button"
                onClick={() => setMicErrorMsg('')}
                className="p-1 rounded-lg hover:bg-white/10 text-amber-200 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isSending && (
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{profile?.personaName || 'Máy'} đang trả lời tự nhiên theo tình huống…</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
        </section>

        {/* ══════════ KHU 2 (RIGHT): NÓI TRỰC TIẾP, GÕ & 3 GỢI Ý 1 CHẠM ══════════ */}
        <aside
          data-live-zone="interaction"
          className="dialogue-fit-sidepane rounded-3xl border border-cyan-400/35 bg-[#101631]/95 p-3 sm:p-3.5 shadow-2xl space-y-3 dialogue-vertical-scrollbar"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 text-[10.5px] font-black">
              KHU 2 • NÓI &amp; PHẢN HỒI
            </span>
            <span className="text-[10.5px] font-bold text-slate-400">
              {missionDone}/4 mục tiêu
            </span>
          </div>

          {isNaturalEnd && (
            <div className="rounded-2xl border border-emerald-400/50 bg-emerald-950/45 p-3 space-y-2">
              <div className="text-xs sm:text-sm font-black text-emerald-200">
                🏆 Hoàn thành cuộc đối thoại đời thực (+10 ⭐)!
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => startNewTopicSession(activeThemeId)}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-black text-white cursor-pointer"
                >
                  🔄 Luyện lại
                </button>
                <button
                  type="button"
                  onClick={handleNextTheme}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black cursor-pointer shadow"
                >
                  Chủ đề tiếp →
                </button>
              </div>
            </div>
          )}

          {/* SUB-ZONE A: VOICE MIC + LANGUAGE SWITCH + TEXT COMPOSER */}
          <div className="rounded-2xl border border-rose-400/35 bg-slate-950/75 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-rose-200">🎙️ Nói trực tiếp hoặc gõ</span>
              <button
                type="button"
                onClick={() => setSpeechLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
                className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-300/40 text-[10.5px] font-black text-amber-200 cursor-pointer shrink-0"
              >
                {SPEECH_LANG_OPTIONS.find((x) => x.id === speechLang)?.short}
              </button>
            </div>

            <button
              type="button"
              onClick={startVoiceListening}
              disabled={isSending || livePhase === 'scoring'}
              data-live-mic-btn="true"
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition shadow-lg ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse ring-2 ring-rose-300'
                  : livePhase === 'scoring'
                  ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200'
                  : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
              }`}
              title="Bấm nói chuyện trực tiếp với máy (Cloudflare Whisper AI + tự gửi khi ngừng nói)"
            >
              {livePhase === 'scoring' ? <Loader2 className="w-4 h-4 animate-spin" /> : isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{livePhase === 'scoring' ? 'AI Whisper đang chấm…' : isListening ? '⏹️ Dừng & Gửi ngay' : '🎙️ Bấm Nói Ngay Với Máy'}</span>
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitUserMessage(inputText, { speakUserFirst: false });
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                data-live-dialogue-input="true"
                value={inputText}
                onFocus={() => {
                  if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
                }}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Hoặc gõ tiếng Trung / Việt..."
                className="flex-1 min-w-0 rounded-xl bg-slate-900 border border-white/15 focus:border-cyan-400 px-3 py-2 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                data-live-dialogue-send="true"
                className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-40 transition"
              >
                {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Gửi</span>
              </button>
            </form>
          </div>

          {/* SUB-ZONE B: 3 ULTRA-NATURAL 1-TAP REPLY CHIPS */}
          {quickReplies.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10.5px] font-black">
                <span className="text-amber-200">⚡ 3 Gợi ý đáp lại (1 chạm gửi ngay)</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {quickReplies.slice(0, 3).map((qr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSending}
                    data-live-quick-reply="true"
                    onClick={() => submitUserMessage(qr.zh, { speakUserFirst: true })}
                    className="rounded-xl border border-white/15 bg-[#121938] hover:border-cyan-400 hover:bg-[#16224a] p-2.5 text-left space-y-0.5 transition cursor-pointer disabled:opacity-50"
                  >
                    {showPinyin && qr.pinyin && (
                      <div className="text-[10px] font-mono-code font-bold text-rose-300 truncate">{qr.pinyin}</div>
                    )}
                    <div className="text-xs sm:text-[13px] font-black text-white leading-snug">{qr.zh}</div>
                    {showTranslation && (
                      <div className="text-[11px] text-slate-300 leading-snug">{qr.vi}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {autopilotCfg.masterEnabled && (
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 px-1">
              <Bot className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Tự động phát âm • Chấm điểm AI Whisper • Nhấn chữ Hán bất kỳ bên trái để tra từ</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
