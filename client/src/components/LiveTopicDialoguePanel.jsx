import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import { sendLiveRoleplayTurn } from '../services/dailyScenariosApi.js';
import { speakChineseWord, speakWord, stopSpeaking, waitForSpeechToFinish } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import {
  getAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';
import { startUniversalSpeechCapture, setPreferredMicDeviceId } from '../services/speechCaptureEngine.js';
import {
  resolveCharacterVoice,
  resolveUserDialogueVoice,
  getUserDialogueVoicePref,
  cycleUserDialogueVoicePref,
  VOICE_SHOWCASE_SAMPLES
} from '../services/dialogueVoiceCastingEngine.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import ChineseViReadingCard from './ChineseViReadingCard.jsx';

const SPEECH_LANG_OPTIONS = [
  { id: 'zh-CN', short: '🇨🇳 Trung', hint: 'Đang thu âm tiếng Trung' },
  { id: 'vi-VN', short: '🇻🇳 Việt', hint: 'Nói tiếng Việt — Máy tự chỉ cách nói tiếng Trung!' }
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
  const [activeThemeId, setActiveThemeId] = useState(() => initialThemeId || themes[0]?.id || 'cafe_boba');
  const [profile, setProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [stageIndex, setStageIndex] = useState(0);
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
  const [showViPhonetic, setShowViPhonetic] = useState(true);
  const [expandedPhoneticMsgId, setExpandedPhoneticMsgId] = useState(null);
  const [showTranslation, setShowTranslation] = useState(true);
  const [inputText, setInputText] = useState('');
  const [livePhase, setLivePhase] = useState('idle'); // 'idle' | 'speaking' | 'listening' | 'scoring' | 'thinking'
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [micSpectrum, setMicSpectrum] = useState(() => new Array(12).fill(0));
  const [micElapsedMs, setMicElapsedMs] = useState(0);
  const [lastMicDiag, setLastMicDiag] = useState(null);
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [userVoicePref, setUserVoicePref] = useState(() => getUserDialogueVoicePref());
  const [showVoiceLab, setShowVoiceLab] = useState(false);
  const [testingVoiceId, setTestingVoiceId] = useState(null);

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

  const partnerVoice = useMemo(
    () => resolveCharacterVoice(profile?.personaName || '', profile?.personaRole || activeThemeObj?.nameVi || ''),
    [profile?.personaName, profile?.personaRole, activeThemeObj?.nameVi]
  );
  const userVoice = useMemo(
    () => resolveUserDialogueVoice(partnerVoice, userVoicePref),
    [partnerVoice, userVoicePref]
  );
  const partnerVoiceRef = useRef(partnerVoice);
  const userVoiceRef = useRef(userVoice);
  partnerVoiceRef.current = partnerVoice;
  userVoiceRef.current = userVoice;

  const micSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(navigator?.mediaDevices?.getUserMedia || window.SpeechRecognition || window.webkitSpeechRecognition);
  }, []);

  const handleChatScroll = useCallback(() => {
    const el = chatViewportRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.clientHeight - el.scrollTop;
    setIsScrolledUp(distanceFromBottom > 80);
  }, []);

  const scrollToLatest = useCallback(() => {
    const el = chatViewportRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
    setIsScrolledUp(false);
  }, []);

  const stopAllAudioAndMic = useCallback(() => {
    if (listenTimerRef.current) {
      clearTimeout(listenTimerRef.current);
      listenTimerRef.current = null;
    }
    try {
      speechSessionRef.current?.cancel();
    } catch { }
    speechSessionRef.current = null;
    setIsListening(false);
    setMicLevel(0);
    setLiveTranscript('');
    stopSpeaking();
    setLivePhase('idle');
  }, []);

  const startVoiceListenRef = useRef(null);

  const speakMachineLineAndLoop = useCallback(
    async (zhText, allowAutoMicAfter = true, voiceProfileOverride = null) => {
      if (!zhText || !aliveRef.current) return;
      if (listenTimerRef.current) {
        clearTimeout(listenTimerRef.current);
        listenTimerRef.current = null;
      }
      if (autoSpeakOn) {
        setLivePhase('speaking');
        try {
          const castOpts = (voiceProfileOverride || partnerVoiceRef.current)?.speechOptions || { bilingual: false };
          await speakChineseWord(String(zhText), '', castOpts);
          // STRICT FINISH-BEFORE-SWITCH: guarantee trailing audio fully finishes before waking mic!
          await waitForSpeechToFinish({ settleMs: 380 });
        } catch { }
      }
      if (!aliveRef.current) return;
      setLivePhase('idle');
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
      } catch { }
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
          await speakChineseWord(clean, '', userVoiceRef.current?.speechOptions || { bilingual: false });
        } catch { }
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
          tokens: Array.isArray(res.machineReply.tokens) ? res.machineReply.tokens : [],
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
          addToast?.('🏆 Xuất sắc! Bạn vừa hoàn thành cuộc đối thoại với máy (+10 ⭐)!', 'success');
        }

        const nextVoice = res.profile
          ? resolveCharacterVoice(res.profile.personaName || '', res.profile.personaRole || '')
          : partnerVoiceRef.current;
        speakMachineLineAndLoop(aiMsg.zh, !ended, nextVoice);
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

  const startVoiceListening = useCallback(async (captureMode = 'auto') => {
    if (isListening && speechSessionRef.current) {
      speechSessionRef.current.stop();
      return;
    }
    if (!micSupported) {
      const msg = 'Trình duyệt này chưa hỗ trợ Micro. Bạn hãy chọn 1 câu gợi ý hoặc gõ bên dưới nhé!';
      setMicErrorMsg(msg);
      addToast?.(`⚠️ ${msg}`, 'warning');
      return;
    }
    stopSpeaking();
    setMicErrorMsg('');
    setLastMicDiag(null);
    setLiveTranscript('');
    setMicElapsedMs(0);

    const session = await startUniversalSpeechCapture({
      lang: speechLang,
      expectedText: '',
      autoStopOnSilence: true,
      silenceStopMs: 1650,
      maxDurationMs: 15000,
      moduleId: 'live_topic_dialogue',
      mode: captureMode === 'browser_only' ? 'browser_only' : 'auto',
      onLevel: (lv) => {
        if (aliveRef.current) setMicLevel(lv);
      },
      onSpectrum: (bars) => {
        if (aliveRef.current) setMicSpectrum(bars);
      },
      onElapsed: (ms) => {
        if (aliveRef.current) setMicElapsedMs(ms);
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
        setMicSpectrum(new Array(12).fill(0));
        setLivePhase('idle');
        setMicErrorMsg(errMsg);
        addToast?.(`🎙️ ${errMsg}`, 'warning');
      },
      onFinish: (res) => {
        speechSessionRef.current = null;
        if (!aliveRef.current) return;
        setIsListening(false);
        setMicLevel(0);
        setMicSpectrum(new Array(12).fill(0));
        setLiveTranscript('');
        if (!res || res.noSpeechDetected || !res.transcript) {
          setLivePhase('idle');
          const tip = res?.tipVi || 'Chưa nghe rõ giọng nói. Hãy nói gần Micro hơn rồi thử lại nhé!';
          setLastMicDiag(res || null);
          setMicErrorMsg(tip);
          addToast?.(`🎙️ ${tip}`, 'info');
          return;
        }
        submitUserMessage(res.transcript, {
          speakUserFirst: false,
          speechEval: {
            score: Number(res.score) || 85,
            grade: res.grade || 'A',
            rubric: res.rubric || null,
            praiseVi: res.praiseVi || '',
            audioUrl: res.audioUrl || '',
            engine: res.engine || ''
          }
        });
      }
    });

    if (session) {
      speechSessionRef.current = session;
    }
  }, [micSupported, isListening, speechLang, addToast, submitUserMessage]);

  startVoiceListenRef.current = startVoiceListening;

  const startNewTopicSession = useCallback(
    async (targetThemeId) => {
      stopAllAudioAndMic();
      const tid = targetThemeId || activeThemeIdRef.current || 'cafe_boba';
      setActiveThemeId(tid);
      setMessages([]);
      setQuickReplies([]);
      setStageIndex(0);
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
            tokens: Array.isArray(res.machineReply.tokens) ? res.machineReply.tokens : [],
            time: nowTimeLabel()
          };
          setMessages([openMsg]);
          const openVoice = res.profile
            ? resolveCharacterVoice(res.profile.personaName || '', res.profile.personaRole || '')
            : partnerVoiceRef.current;
          speakMachineLineAndLoop(openMsg.zh, true, openVoice);
        } else {
          setLivePhase('idle');
        }
      } catch (err) {
        if (aliveRef.current) {
          addToast?.(`⚠️ ${err?.message || 'Không thể khởi tạo cuộc trò chuyện.'}`, 'error');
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
      setHandsFreeAuto(Boolean(cfg.masterEnabled));
      setAutoSpeakOn(Boolean(cfg.masterEnabled && cfg.autoSpeak));
      setAutoMicOn(Boolean(cfg.masterEnabled && cfg.autoMicDialogue));
    });
  }, []);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setIsScrolledUp(false);
  }, [messages.length, isSending, liveTranscript]);

  const handleNextTheme = () => {
    if (!themes.length) return;
    const idx = themes.findIndex((t) => t.id === activeThemeId);
    const nextTheme = themes[(idx + 1) % themes.length];
    if (nextTheme) startNewTopicSession(nextTheme.id);
  };

  const statusText =
    livePhase === 'speaking'
      ? '🔊 Đang nói…'
      : livePhase === 'listening'
        ? '🎙️ Đang nghe bạn nói…'
        : livePhase === 'scoring'
          ? '🎧 Đang chấm phát âm…'
          : livePhase === 'thinking'
            ? '✨ Đang trả lời…'
            : '● Sẵn sàng trò chuyện';

  return (
    <div
      data-live-topic-dialogue="true"
      className="dialogue-simple-shell max-w-4xl mx-auto w-full animate-fadeIn"
    >
      {/* SINGLE FAMILIAR ZALO / CHATGPT-STYLE VOICE CHAT WINDOW */}
      <div className="dialogue-chat-card rounded-3xl border border-cyan-400/35 bg-[#0b1026] shadow-2xl overflow-hidden flex flex-col">
        {/* 1. CLEAN TOP HEADER (2 NEAT ROWS ON MOBILE SO NOTHING SQUISHES, 1 ROW ON DESKTOP) */}
        <header className="px-3 sm:px-4 py-2.5 border-b border-white/10 bg-[#101736]/95 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 w-full">
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  stopAllAudioAndMic();
                  onBack();
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Quay lại</span>
              </button>
            )}

            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 flex items-center justify-center text-lg shadow shrink-0">
              {profile?.avatar || activeThemeObj?.icon || '🤖'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm font-black text-white truncate">
                  🎭 {profile?.personaName || 'Bạn AI'}
                </h2>
                <span
                  data-live-partner-voice="true"
                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-black shrink-0 ${partnerVoice.badgeCls}`}
                  title={partnerVoice.toneDescVi}
                >
                  🎙️ {partnerVoice.shortLabel}
                </span>
                <span className="text-[11px] font-bold text-emerald-300 truncate">
                  {statusText}
                </span>
              </div>
              <select
                data-live-dialogue-theme-select="true"
                value={activeThemeId}
                onChange={(e) => startNewTopicSession(e.target.value)}
                aria-label="Chọn chủ đề trò chuyện"
                className="mt-0.5 w-full sm:w-auto max-w-full rounded-lg bg-slate-950/90 border border-amber-300/35 px-2 py-0.5 text-[11px] font-bold text-amber-200 cursor-pointer focus:outline-none"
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
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-1.5 flex-wrap shrink-0">
            <button
              type="button"
              data-live-user-voice-btn="true"
              onClick={() => {
                const next = cycleUserDialogueVoicePref(userVoicePref);
                setUserVoicePref(next);
                const resolved = resolveUserDialogueVoice(partnerVoice, next);
                addToast?.(`🧑 Giọng của Bạn: ${resolved.shortLabel} (${resolved.toneDescVi})`, 'info');
              }}
              className="px-2 h-8 rounded-xl border border-cyan-400/45 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 text-[11px] font-black cursor-pointer transition inline-flex items-center gap-1"
              title="Đổi giọng của Bạn (Tự đối lập / Nữ / Nam / Thiếu nhi) để phân biệt rõ với nhân vật"
            >
              <span>🧑</span>
              <span className="truncate max-w-[115px]">{userVoice.shortLabel}</span>
            </button>

            <button
              type="button"
              data-live-voice-lab-btn="true"
              onClick={() => setShowVoiceLab((v) => !v)}
              className={`px-2 h-8 rounded-xl border text-[11px] font-black cursor-pointer transition inline-flex items-center gap-1 ${
                showVoiceLab
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-amber-500/15 border-amber-400/45 text-amber-200 hover:bg-amber-500/25'
              }`}
              title="Nghe thử 6 giọng thật (Nam Già • Nam Trẻ • Mẹ • Nữ Trẻ • Thiếu Nhi • HSK)"
            >
              <span>🎙️</span>
              <span className="hidden md:inline">Thử 6 giọng</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPinyin((v) => !v)}
              className={`px-2.5 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${showPinyin ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-400 border-white/15'
                }`}
            >
              Pinyin
            </button>

            <button
              type="button"
              data-live-vi-phonetic-toggle="true"
              onClick={() => setShowViPhonetic((v) => !v)}
              className={`px-2.5 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${showViPhonetic ? 'bg-pink-500 text-white border-pink-300 shadow' : 'bg-slate-900 text-slate-400 border-white/15'
                }`}
              title="Bật/tắt phiên âm tiếng Việt siêu chi tiết trong hội thoại"
            >
              🇻🇳 Đọc Việt
            </button>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`px-2.5 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${showTranslation ? 'bg-emerald-400 text-slate-950 border-emerald-300' : 'bg-slate-900 text-slate-400 border-white/15'
                }`}
            >
              Dịch
            </button>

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
                  next ? '⚡ Đã bật tự đọc & tự nghe sau mỗi câu!' : '⏸️ Đã chuyển sang bấm thủ công.',
                  'info'
                );
              }}
              className={`px-2.5 h-8 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer transition ${handsFreeAuto
                ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                : 'bg-slate-900 text-slate-400 border-white/15'
                }`}
              title="Bật/tắt chế độ tự đọc và tự mở Mic"
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{handsFreeAuto ? 'Tự động' : 'Thủ công'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoSpeakOn((v) => !v)}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition ${autoSpeakOn ? 'bg-pink-400 text-slate-950 border-pink-300' : 'bg-slate-900 text-slate-400 border-white/15'
                }`}
              title={autoSpeakOn ? 'Tắt tự động đọc' : 'Bật tự động đọc'}
            >
              {autoSpeakOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => startNewTopicSession(activeThemeId)}
              className="px-2.5 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer transition"
              title="Bắt đầu lại cuộc trò chuyện"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nói lại</span>
            </button>
          </div>
        </header>

        {showVoiceLab && (
          <div
            data-live-voice-lab-panel="true"
            className="px-3 sm:px-4 py-2 border-b border-amber-400/35 bg-[#12193a] shrink-0 space-y-1.5 animate-fadeIn"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-amber-200">
                🎙️ Nghe Thử 6 Giọng Thật (Nam Già ↔ Nam Trẻ ↔ Mẹ ↔ Nữ Trẻ ↔ Thiếu Nhi ↔ HSK)
              </span>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setTestingVoiceId(null);
                  setShowVoiceLab(false);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5">
              {VOICE_SHOWCASE_SAMPLES.map((s) => {
                const active = testingVoiceId === s.id;
                const st = s.archetype.dsp.semitones;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={async () => {
                      setTestingVoiceId(s.id);
                      try {
                        await speakChineseWord(s.sampleZh, '', s.speechOptions);
                      } finally {
                        setTestingVoiceId((cur) => (cur === s.id ? null : cur));
                      }
                    }}
                    className={`text-left px-2 py-1 rounded-xl border transition cursor-pointer flex items-center justify-between gap-1.5 ${
                      active
                        ? 'bg-amber-400/20 border-amber-300 ring-1 ring-amber-300/70'
                        : 'bg-slate-900/90 border-white/10 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-white truncate">
                        {s.icon} {s.label}
                      </div>
                      <div className="text-[9.5px] text-slate-400 truncate">
                        {s.sub} • {st >= 0 ? `+${st}` : st}st
                      </div>
                    </div>
                    <Volume2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-amber-300 animate-pulse' : 'text-cyan-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. NATURAL VERTICAL SCROLLABLE CHAT FEED (ZERO ARTIFICIAL SLIDERS!) */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          <div
            ref={chatViewportRef}
            onScroll={handleChatScroll}
            data-live-dialogue-messages="true"
            className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 dialogue-vertical-scrollbar"
          >
            {messages.map((msg) => {
              if (msg.role === 'assistant') {
                return (
                  <div key={msg.id} className="flex items-start gap-2.5 animate-fadeIn">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center text-base shrink-0 shadow">
                      {profile?.avatar || '🗣️'}
                    </div>
                    <div className="min-w-0 max-w-[85%] rounded-2xl rounded-tl-sm border border-emerald-400/45 bg-[#101e34] p-3.5 space-y-1.5 shadow-lg">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-emerald-300">
                            🎭 Nhân vật • {profile?.personaName || 'Máy'}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-black border ${partnerVoice.badgeCls}`}>
                            {partnerVoice.shortLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChineseWord(msg.zh, '', partnerVoice.speechOptions)}
                          className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Nghe</span>
                        </button>
                      </div>

                      {/* Clickable Hanzi words (tap any word to open Dictionary & Strokes!) */}
                      {Array.isArray(msg.tokens) && msg.tokens.length > 0 ? (
                        <div className="flex flex-wrap items-baseline gap-y-0.5 leading-snug">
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
                                className="inline-flex items-baseline px-[1.5px] py-0.5 rounded-md hover:bg-amber-400/25 cursor-pointer transition text-lg sm:text-xl font-black text-white"
                                title={`Bấm tra từ "${tk.zh}"`}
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
                        <div className="text-xs font-mono-code font-bold text-rose-300">{msg.pinyin}</div>
                      )}

                      {showViPhonetic && msg.pinyin && (
                        <div className="space-y-1.5">
                          <div
                            data-live-msg-vi-phonetic="true"
                            className="rounded-xl bg-pink-950/35 border border-pink-400/35 px-2.5 py-1.5 flex items-start justify-between gap-2"
                          >
                            <div className="text-xs font-bold text-pink-100 leading-snug">
                              🗣️ {convertPinyinSentenceToVi(msg.pinyin, { hanziContext: msg.zh })}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPhoneticMsgId((cur) => (cur === msg.id ? null : msg.id))
                              }
                              className="px-2 py-0.5 rounded-md bg-pink-500/25 hover:bg-pink-500 text-pink-100 hover:text-white border border-pink-400/45 text-[10px] font-black shrink-0 cursor-pointer transition"
                              title="Mở phân tích khẩu hình từng âm tiết tiếng Việt"
                            >
                              {expandedPhoneticMsgId === msg.id ? '▲ Ẩn' : '🔍 Soi âm'}
                            </button>
                          </div>
                          {expandedPhoneticMsgId === msg.id && (
                            <ChineseViReadingCard
                              hanzi={msg.zh}
                              pinyin={msg.pinyin}
                              meaning={msg.vi}
                              compact
                            />
                          )}
                        </div>
                      )}

                      {showTranslation && (
                        <div className="pt-1.5 border-t border-white/10 space-y-0.5">
                          <div className="text-xs sm:text-sm font-bold text-emerald-100 leading-relaxed">{msg.vi}</div>
                          {msg.en && (
                            <div className="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                              <span>🇬🇧 {msg.en}</span>
                              <button
                                type="button"
                                onClick={() => speakWord(msg.en, { repeat: 1 })}
                                className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 text-[10px] font-bold cursor-pointer shrink-0"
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

              // USER MESSAGE BUBBLE (RIGHT SIDE — LIKE ZALO!)
              return (
                <div key={msg.id} className="flex items-start gap-2.5 flex-row-reverse animate-fadeIn">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 flex items-center justify-center text-base shrink-0 shadow">
                    🧑
                  </div>
                  <div className="min-w-0 max-w-[85%] rounded-2xl rounded-tr-sm border border-cyan-400/50 bg-cyan-950/60 p-3.5 space-y-2 shadow-lg">
                    <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-black text-cyan-200">🧑 Bạn (Người đối thoại) • {msg.time}</span>
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 text-[9.5px] font-black">
                          {userVoice.shortLabel}
                        </span>
                      </div>
                      {msg.speechEval && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-black">
                            🎙️ Phát âm {msg.speechEval.score}/100 ({msg.speechEval.grade})
                          </span>
                          {msg.speechEval.audioUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                try {
                                  const a = new Audio(msg.speechEval.audioUrl);
                                  a.play().catch(() => {});
                                } catch {}
                              }}
                              className="px-2 py-0.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/45 border border-indigo-400/50 text-indigo-100 text-[10px] font-black cursor-pointer"
                              title="Nghe lại giọng bạn vừa nói"
                            >
                              🎧 Nghe lại
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-base font-black text-white leading-snug">{msg.text}</div>

                    {msg.coach && (msg.coach.betterZh || msg.coach.tipVi) && (
                      <div
                        data-live-native-coach="true"
                        className="rounded-xl bg-slate-950/75 border border-amber-400/30 p-2.5 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-amber-300">💡 Cách nói tự nhiên hơn:</span>
                          {msg.coach.betterZh && (
                            <button
                              type="button"
                              onClick={() => speakChineseWord(msg.coach.betterZh, '', userVoice.speechOptions)}
                              className="px-2 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400 hover:text-slate-950 text-amber-200 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Volume2 className="w-3 h-3" />
                              <span>Nghe</span>
                            </button>
                          )}
                        </div>
                        {msg.coach.betterZh && (
                          <div className="text-sm font-black text-white">{msg.coach.betterZh}</div>
                        )}
                        {showPinyin && msg.coach.betterPinyin && (
                          <div className="text-[11px] font-mono-code text-rose-300">{msg.coach.betterPinyin}</div>
                        )}
                        {showViPhonetic && msg.coach.betterPinyin && (
                          <div className="text-[11px] font-bold text-pink-200 bg-pink-500/12 border border-pink-400/30 rounded-lg px-2 py-0.5 leading-snug">
                            🗣️ {convertPinyinSentenceToVi(msg.coach.betterPinyin, { hanziContext: msg.coach.betterZh })}
                          </div>
                        )}
                        {msg.coach.tipVi && (
                          <div className="text-[11px] text-emerald-200">{msg.coach.tipVi}</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isListening && (
              <div className="flex justify-end animate-fadeIn">
                <div className="px-3.5 py-2 rounded-2xl bg-rose-500/25 border border-rose-400 text-xs font-black text-rose-100 inline-flex items-center gap-2.5">
                  <div className="flex items-end gap-[2.5px] h-5">
                    {(micSpectrum.length === 12 ? micSpectrum : new Array(12).fill(micLevel)).map((val, bIdx) => (
                      <span
                        key={bIdx}
                        className="w-1 rounded-full bg-gradient-to-t from-rose-400 via-amber-300 to-cyan-300 transition-[height] duration-75"
                        style={{ height: `${Math.max(20, Math.min(100, val))}%` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono-code text-amber-200 text-[10.5px]">
                    {(micElapsedMs / 1000).toFixed(1)}s
                  </span>
                  <span>{liveTranscript ? `"${liveTranscript}"` : 'Đang nghe bạn nói… (ngừng 1.6s tự gửi)'}</span>
                </div>
              </div>
            )}

            {livePhase === 'scoring' && (
              <div className="flex justify-end animate-fadeIn">
                <div className="px-3.5 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/55 text-xs font-black text-amber-100 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>🎧 AI Whisper đang phân tích &amp; chấm phát âm…</span>
                </div>
              </div>
            )}

            {micErrorMsg && (
              <div className="rounded-xl bg-amber-950/65 border border-amber-400/50 px-3 py-2 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span className="flex-1 min-w-[180px]">⚠️ {micErrorMsg}</span>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {Array.isArray(lastMicDiag?.alternativeDevices) &&
                    lastMicDiag.alternativeDevices.slice(0, 2).map((dev) => (
                      <button
                        key={dev.deviceId}
                        type="button"
                        onClick={() => {
                          setPreferredMicDeviceId(dev.deviceId);
                          setMicErrorMsg('');
                          setLastMicDiag(null);
                          startVoiceListening('auto');
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/50 text-emerald-100 text-[10.5px] font-black cursor-pointer"
                      >
                        {dev.isBluetoothHeadset ? '🎧' : '🎤'} Dùng: {dev.label}
                      </button>
                    ))}
                  {lastMicDiag?.audioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        try { new Audio(lastMicDiag.audioUrl).play().catch(() => {}); } catch {}
                      }}
                      className="px-2 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/50 text-indigo-100 text-[10.5px] font-black cursor-pointer"
                    >
                      🎧 Nghe file thu
                    </button>
                  )}
                  {lastMicDiag &&
                    ['local_stt_unavailable', 'whisper_error', 'network_error', 'mic_silent', 'mic_muted', 'no_speech_detected'].includes(lastMicDiag.diagnosticCode) &&
                    typeof window !== 'undefined' &&
                    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition) && (
                      <button
                        type="button"
                        onClick={() => startVoiceListening('browser_only')}
                        className="px-2 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-[10.5px] font-black cursor-pointer"
                      >
                        🌐 Thử Trình duyệt
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => {
                      setMicErrorMsg('');
                      setLastMicDiag(null);
                    }}
                    className="p-0.5 text-amber-200 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {isSending && (
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{profile?.personaName || 'Máy'} đang trả lời…</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Subtle floating scroll-to-bottom pill ONLY when user scrolled up */}
          {isScrolledUp && (
            <button
              type="button"
              onClick={scrollToLatest}
              className="absolute bottom-3 right-4 px-3 py-1.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-black inline-flex items-center gap-1 shadow-xl cursor-pointer transition"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Xuống mới nhất</span>
            </button>
          )}
        </div>

        {/* 3. PINNED BOTTOM DOCK: 3 QUICK REPLIES + FAMILIAR ZALO VOICE/TEXT INPUT BAR */}
        <footer className="border-t border-white/10 bg-[#101736]/95 px-3 sm:px-4 py-2.5 space-y-2.5 shrink-0">
          {isNaturalEnd && (
            <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-emerald-200">
                🏆 Hoàn thành cuộc trò chuyện (+10 ⭐)!
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startNewTopicSession(activeThemeId)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-black text-white cursor-pointer"
                >
                  🔄 Nói lại
                </button>
                <button
                  type="button"
                  onClick={handleNextTheme}
                  className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Chủ đề tiếp →
                </button>
              </div>
            </div>
          )}

          {/* 3 Compact 1-Tap Suggested Replies (Horizontal strip on phones so messages stay huge!) */}
          {quickReplies.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-slate-400">
                Gợi ý trả lời nhanh:
              </div>
              <div className="flex sm:grid sm:grid-cols-3 gap-1.5 overflow-x-auto pb-0.5">
                {quickReplies.slice(0, 3).map((qr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSending}
                    data-live-quick-reply="true"
                    onClick={() => submitUserMessage(qr.zh, { speakUserFirst: true })}
                    className="shrink-0 w-[210px] sm:w-auto rounded-xl border border-white/15 bg-slate-950/80 hover:border-cyan-400 hover:bg-[#16234d] px-2.5 py-1.5 text-left transition cursor-pointer disabled:opacity-50"
                  >
                    <div className="text-xs font-black text-white line-clamp-1">{qr.zh}</div>
                    {showViPhonetic && qr.pinyin && (
                      <div className="text-[10.5px] font-bold text-pink-200 line-clamp-1">
                        🗣️ {convertPinyinSentenceToVi(qr.pinyin, { hanziContext: qr.zh })}
                      </div>
                    )}
                    {showTranslation && (
                      <div className="text-[10.5px] text-slate-300 line-clamp-1">{qr.vi}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Familiar Zalo-style Voice Mic + Input + Send Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitUserMessage(inputText, { speakUserFirst: false });
            }}
            className="flex items-center gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => startVoiceListening('auto')}
              disabled={isSending || livePhase === 'scoring'}
              data-live-mic-btn="true"
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition shadow-lg ${isListening
                ? 'bg-rose-500 text-white animate-pulse ring-2 ring-rose-300'
                : livePhase === 'scoring'
                  ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200'
                  : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
                }`}
              title="Bấm nói chuyện trực tiếp với máy (AI Whisper tự nghe và chấm phát âm)"
            >
              {livePhase === 'scoring' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              <span>{livePhase === 'scoring' ? 'Đang chấm…' : isListening ? 'Dừng' : 'Nói'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeechLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
              className="px-2.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-300/35 text-xs font-black text-amber-200 cursor-pointer shrink-0 transition"
              title="Đổi ngôn ngữ nói (Trung hoặc Việt)"
            >
              {SPEECH_LANG_OPTIONS.find((x) => x.id === speechLang)?.short}
            </button>

            <input
              type="text"
              data-live-dialogue-input="true"
              value={inputText}
              onFocus={() => {
                if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
              }}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Gõ tiếng Trung hoặc tiếng Việt..."
              className="flex-1 min-w-0 rounded-xl bg-slate-950 border border-white/15 focus:border-cyan-400 px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none"
            />

            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              data-live-dialogue-send="true"
              className="px-3.5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-40 transition"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Gửi</span>
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
