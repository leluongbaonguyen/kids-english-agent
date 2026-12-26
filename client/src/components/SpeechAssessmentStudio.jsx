import { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Headphones,
  Loader2,
  Mic,
  RefreshCw,
  RotateCcw,
  Search,
  Sliders,
  Sparkles,
  Square,
  Volume2,
  X
} from 'lucide-react';
import {
  runMicHealthTest,
  scanAndSelectWorkingMic,
  listAudioInputDevices,
  getPreferredMicDeviceId,
  setPreferredMicDeviceId,
  getRawMicMode,
  setRawMicMode,
  MIC_PREFS_CHANGED_EVENT
} from '../services/speechCaptureEngine.js';
import { convertPinyinSyllableToVi } from '../utils/pinyinToVi.js';

const RUBRIC_META = [
  { key: 'accuracy', label: 'Chính xác', icon: '🎯' },
  { key: 'completeness', label: 'Đầy đủ', icon: '📋' },
  { key: 'fluency', label: 'Trôi chảy', icon: '⚡' },
  { key: 'clarity', label: 'Rõ nét', icon: '🔊' },
  { key: 'prosody', label: 'Ngữ điệu', icon: '🎵' }
];

function getScoreTone(score = 0) {
  const n = Number(score) || 0;
  if (n >= 90) {
    return {
      badge: 'bg-emerald-400 text-slate-950 border-emerald-200',
      bar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
      border: 'border-emerald-400/55',
      text: 'text-emerald-300'
    };
  }
  if (n >= 75) {
    return {
      badge: 'bg-cyan-400 text-slate-950 border-cyan-200',
      bar: 'bg-gradient-to-r from-cyan-400 to-sky-400',
      border: 'border-cyan-400/50',
      text: 'text-cyan-300'
    };
  }
  if (n >= 55) {
    return {
      badge: 'bg-amber-400 text-slate-950 border-amber-200',
      bar: 'bg-gradient-to-r from-amber-400 to-orange-400',
      border: 'border-amber-400/50',
      text: 'text-amber-300'
    };
  }
  return {
    badge: 'bg-rose-500 text-white border-rose-300',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-500',
    border: 'border-rose-400/50',
    text: 'text-rose-300'
  };
}

function getEngineLabel(engine = '') {
  if (engine === 'workers_ai_whisper_v3_turbo' || engine === 'workers_ai_whisper_v3_turbo_auto') {
    return 'AI Whisper v3 Turbo';
  }
  if (engine === 'workers_ai_whisper') return 'AI Whisper Edge';
  if (engine === 'browser_speech') return 'Web Speech';
  if (engine === 'local_fallback') return 'Chấm Offline';
  return 'AI Phân Tích';
}

function formatTimerSec(ms = 0) {
  const sec = Math.max(0, Number(ms) || 0) / 1000;
  return `${sec.toFixed(1)}s`;
}

/**
 * Compact, expandable 5-Axis Pronunciation Report Card with A/B Audio Replay & Interactive Unit Heatmap.
 * Works across Daily Scenarios, Live AI Dialogue, Flashcards, Lesson Runner, HSKK & Video Shadowing.
 */
export function SpeechPronunciationReportCard({
  result,
  onPlaySample,
  onRetry,
  onInspectUnit,
  onClose,
  compact = false
}) {
  const [expanded, setExpanded] = useState(!compact);
  const [isPlayingSelf, setIsPlayingSelf] = useState(false);
  const selfAudioRef = useRef(null);

  useEffect(() => {
    setIsPlayingSelf(false);
    if (selfAudioRef.current) {
      try {
        selfAudioRef.current.pause();
        selfAudioRef.current.currentTime = 0;
      } catch {}
    }
  }, [result?.audioUrl, result?.transcript]);

  useEffect(() => {
    return () => {
      if (selfAudioRef.current) {
        try {
          selfAudioRef.current.pause();
        } catch {}
      }
    };
  }, []);

  if (!result) return null;

  const score = Math.max(0, Math.min(100, Math.round(Number(result.score) || 0)));
  const tone = getScoreTone(score);
  const rubric = result.rubric || {
    accuracy: score,
    completeness: score,
    fluency: score,
    clarity: score,
    prosody: score
  };
  const breakdown = Array.isArray(result.charBreakdown) ? result.charBreakdown : [];
  const tips = Array.isArray(result.coachingTips) && result.coachingTips.length > 0
    ? result.coachingTips
    : result.tipVi
    ? [result.tipVi]
    : [];
  const metrics = result.acousticMetrics || null;

  const handleToggleSelfReplay = () => {
    if (!result.audioUrl) return;
    if (isPlayingSelf && selfAudioRef.current) {
      selfAudioRef.current.pause();
      selfAudioRef.current.currentTime = 0;
      setIsPlayingSelf(false);
      return;
    }
    try {
      if (!selfAudioRef.current) {
        selfAudioRef.current = new Audio();
      }
      const audio = selfAudioRef.current;
      audio.src = result.audioUrl;
      audio.onended = () => setIsPlayingSelf(false);
      audio.onerror = () => setIsPlayingSelf(false);
      setIsPlayingSelf(true);
      audio.play().catch(() => setIsPlayingSelf(false));
    } catch {
      setIsPlayingSelf(false);
    }
  };

  return (
    <div
      data-speech-pro-report="true"
      className={`rounded-2xl bg-[#0c132c]/98 border ${tone.border} p-2.5 sm:p-3 space-y-2.5 text-xs shadow-xl animate-fadeIn`}
    >
      {/* Top Row: Overall Grade + Praise + Spoken Transcript + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
          <span
            className={`px-2.5 py-1 rounded-xl text-xs font-black border shrink-0 shadow-sm ${tone.badge}`}
          >
            {result.grade || 'A'} • {score}/100
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`font-black ${tone.text}`}>
                {result.praiseVi || result.tierLabel || 'Kết quả phát âm'}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[9.5px] font-bold text-slate-300">
                {getEngineLabel(result.engine)}
              </span>
              {metrics?.speakingRateSps > 0 && (
                <span className="hidden sm:inline px-1.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-[9.5px] font-mono-code text-cyan-200">
                  {metrics.speakingRateSps} âm/giây
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-300 truncate mt-0.5">
              🎙️ Bạn nói: <strong className="text-white">&ldquo;{result.transcript}&rdquo;</strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {result.audioUrl && (
            <button
              type="button"
              data-speech-replay-self-btn="true"
              onClick={handleToggleSelfReplay}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition ${
                isPlayingSelf
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-indigo-500/20 hover:bg-indigo-500/35 border-indigo-400/45 text-indigo-100'
              }`}
              title="Nghe lại chính giọng bạn vừa thu để so sánh với giọng mẫu"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span className="hidden min-[380px]:inline">{isPlayingSelf ? 'Đang phát…' : 'Giọng bạn'}</span>
            </button>
          )}
          {onPlaySample && (
            <button
              type="button"
              onClick={onPlaySample}
              className="px-2 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/40 text-cyan-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              title="Nghe lại giọng mẫu chuẩn"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mẫu</span>
            </button>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="px-2 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-[10.5px] font-black text-amber-200 cursor-pointer"
            >
              {expanded ? 'Gọn ▲' : '5 Trục ▼'}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label="Đóng bảng điểm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Character / Word Alignment Heatmap */}
      {breakdown.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
            <span>Phân tích từng chữ (bấm chữ đỏ/vàng để nghe chậm):</span>
            <span className="font-mono-code text-slate-300">
              {result.matchedCount ?? 0}/{result.totalCount ?? breakdown.length} chuẩn
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {breakdown.slice(0, 28).map((item, idx) => {
              const cls =
                item.status === 'match'
                  ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/30'
                  : item.status === 'close'
                  ? 'bg-amber-500/20 border-amber-400/55 text-amber-100 hover:bg-amber-500/35'
                  : 'bg-rose-500/20 border-rose-400/55 text-rose-100 hover:bg-rose-500/35';
              const reasonHint =
                item.reason === 'homophone'
                  ? 'Đồng âm chuẩn Pinyin'
                  : item.reason === 'retroflex'
                  ? 'Lưu ý uốn lưỡi zh/ch/sh ↔ z/c/s'
                  : item.reason === 'nasal_final'
                  ? 'Lưu ý âm mũi -n / -ng'
                  : item.reason === 'nl_confusion'
                  ? 'Lưu ý phụ âm n / l / r'
                  : item.reason === 'missing_ending'
                  ? 'Thiếu âm đuôi cuối từ'
                  : item.reason === 'vi_tone_diff'
                  ? 'Lệch dấu thanh tiếng Việt'
                  : item.status === 'miss'
                  ? 'Chưa nghe rõ — bấm để nghe mẫu'
                  : 'Phát âm chuẩn';
              const viSyl = item.pinyin ? convertPinyinSyllableToVi(item.pinyin).text : '';
              return (
                <button
                  key={`${item.char}_${idx}`}
                  type="button"
                  onClick={() => onInspectUnit?.(item)}
                  title={`${item.char}${item.pinyin ? ` (${item.pinyin}${viSyl ? ` → ${viSyl}` : ''})` : ''}: ${reasonHint}`}
                  className={`px-1.5 py-0.5 rounded-lg border text-xs font-black cursor-pointer transition inline-flex flex-col items-center leading-tight ${cls}`}
                >
                  <span>{item.char}</span>
                  {item.pinyin && (
                    <span className="text-[8.5px] font-mono-code opacity-80">{item.pinyin}</span>
                  )}
                  {viSyl && viSyl !== item.pinyin && (
                    <span className="text-[8.5px] font-black text-pink-200">{viSyl}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5-Axis Pro Rubric Breakdown (Even 2-col mobile + last full-width -> 5-col desktop) */}
      {expanded && (
        <div className="space-y-2 pt-1.5 border-t border-white/10">
          <div
            data-even-mobile="true"
            data-speech-rubric-grid="true"
            className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
          >
            {RUBRIC_META.map((axis) => {
              const val = Math.max(0, Math.min(100, Math.round(Number(rubric[axis.key]) || 0)));
              const axTone = getScoreTone(val);
              return (
                <div
                  key={axis.key}
                  className="rounded-xl bg-slate-950/90 border border-white/[0.08] px-2 py-1.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                    <span className="text-slate-300 truncate">{axis.icon} {axis.label}</span>
                    <span className={`font-mono-code font-black ${axTone.text}`}>{val}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${axTone.bar}`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pinpoint Articulation Coaching & Acoustic Quality Row */}
          {tips.length > 0 && (
            <div className="rounded-xl bg-slate-950/85 border border-amber-400/25 px-2.5 py-2 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-black text-amber-300">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Huấn Luyện Viên Phát Âm AI:
                </span>
                {metrics && Number.isFinite(metrics.snrDb) && (
                  <span className="font-mono-code text-[9.5px] text-slate-400">
                    Đỉnh {metrics.peakDb}dB • SNR {metrics.snrDb}dB
                  </span>
                )}
              </div>
              {tips.slice(0, 2).map((tip, tIdx) => (
                <div key={tIdx} className="text-[11px] text-slate-200 leading-snug">
                  • {tip}
                </div>
              ))}
            </div>
          )}

          {onRetry && (
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500 hover:text-white border border-rose-400/50 text-rose-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Đọc lại để đạt 100 điểm</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Flagship Reusable Bottom Voice Dock for Daily Scenarios & Practice Views:
 *  - Shows clear target sentence + switcher (Character line vs Your reply)
 *  - Live 12-band frequency spectrum + elapsed timer + signal health indicator while recording
 *  - Integrated 1-tap 2s Mic Health Self-Test + Self-Recording Playback + Browser-Mode fallback on local error
 *  - Zero backdrop-filter, zero infinite CSS loops, strictly balanced mobile layout
 */
export default function SpeechAssessmentDock({
  targetText = '',
  targetPinyin = '',
  targetViPhonetic = '',
  targetRoleLabel = '',
  canSwitchTarget = false,
  targetMode = 'auto', // 'character' | 'reply'
  onToggleTargetMode,
  isRecording = false,
  isScoring = false,
  micLevel = 0,
  micSpectrum = [],
  micElapsedMs = 0,
  micSignalState = 'listening',
  micInterim = '',
  micErrorMsg = '',
  lastDiagnostic = null,
  spokenResult = null,
  onClearError,
  onClearResult,
  onPlaySample,
  onStartOrStopMic,
  onCancelMic,
  onRetryMic,
  onRetryBrowserMode,
  onInspectUnit,
  micBtnSlot = null,
  rightAction = null,
  embedded = false,
  extraFooterClass = ''
}) {
  const [testingMic, setTestingMic] = useState(false);
  const [scanningMic, setScanningMic] = useState(false);
  const [scanStatusText, setScanStatusText] = useState('');
  const [micTestReport, setMicTestReport] = useState(null);
  const [testSpectrum, setTestSpectrum] = useState(() => new Array(12).fill(0));
  const [micDevices, setMicDevices] = useState([]);
  const [selectedMicId, setSelectedMicId] = useState(() => getPreferredMicDeviceId());
  const [rawMicMode, setRawMicModeState] = useState(() => getRawMicMode());
  const diagAudioRef = useRef(null);

  useEffect(() => {
    let alive = true;
    const refreshDevices = async () => {
      const list = await listAudioInputDevices();
      if (alive) setMicDevices(list);
    };
    refreshDevices();

    const onPrefsChanged = () => {
      if (!alive) return;
      setSelectedMicId(getPreferredMicDeviceId());
      setRawMicModeState(getRawMicMode());
    };
    const onDeviceChange = () => refreshDevices();

    if (typeof window !== 'undefined') {
      window.addEventListener(MIC_PREFS_CHANGED_EVENT, onPrefsChanged);
    }
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', onDeviceChange);
    }
    return () => {
      alive = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener(MIC_PREFS_CHANGED_EVENT, onPrefsChanged);
      }
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.removeEventListener) {
        navigator.mediaDevices.removeEventListener('devicechange', onDeviceChange);
      }
      try { diagAudioRef.current?.pause(); } catch {}
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(lastDiagnostic?.devices) && lastDiagnostic.devices.length > 0) {
      setMicDevices(lastDiagnostic.devices);
    }
  }, [lastDiagnostic]);

  const busyHardware = testingMic || scanningMic || isRecording || isScoring;

  const handleRunMicTest = async (overrideDeviceId) => {
    if (busyHardware) return;
    setTestingMic(true);
    setMicTestReport(null);
    const res = await runMicHealthTest({
      durationMs: 2600,
      deviceId: typeof overrideDeviceId === 'string' ? overrideDeviceId : undefined,
      onSpectrum: (bars) => setTestSpectrum(bars)
    });
    setTestingMic(false);
    setTestSpectrum(new Array(12).fill(0));
    if (Array.isArray(res?.devices) && res.devices.length > 0) {
      setMicDevices(res.devices);
    }
    setRawMicModeState(getRawMicMode());
    setMicTestReport(res);
  };

  const handleScanWorkingMic = async () => {
    if (busyHardware) return;
    setScanningMic(true);
    setScanStatusText('Đang dò các thiết bị Micro trên máy — hãy nói "A lô 1 2 3"…');
    setMicTestReport(null);
    const res = await scanAndSelectWorkingMic({
      preferAlternateOf: micTestReport?.deviceId || lastDiagnostic?.deviceId || selectedMicId,
      onProgress: (p) => {
        if (p?.message) setScanStatusText(p.message);
      },
      onSpectrum: (bars) => setTestSpectrum(bars)
    });
    setScanningMic(false);
    setScanStatusText('');
    setTestSpectrum(new Array(12).fill(0));
    if (Array.isArray(res?.devices) && res.devices.length > 0) {
      setMicDevices(res.devices);
    }
    setSelectedMicId(getPreferredMicDeviceId());
    if (res?.ok) {
      onClearError?.();
    }
    setMicTestReport(res);
  };

  const handleSelectMicDevice = (nextId, { runTestAfter = false } = {}) => {
    const saved = setPreferredMicDeviceId(nextId);
    setSelectedMicId(saved);
    onClearError?.();
    if (runTestAfter) {
      handleRunMicTest(saved);
    }
  };

  const handleToggleRawMode = () => {
    const next = setRawMicMode(!rawMicMode);
    setRawMicModeState(next);
  };

  const playUrlQuick = (url) => {
    if (!url) return;
    try {
      if (!diagAudioRef.current) diagAudioRef.current = new Audio();
      diagAudioRef.current.src = url;
      diagAudioRef.current.play().catch(() => {});
    } catch {}
  };

  const activeBars = (testingMic || scanningMic)
    ? testSpectrum
    : Array.isArray(micSpectrum) && micSpectrum.length === 12
    ? micSpectrum
    : [0.35, 0.6, 0.85, 1, 0.9, 0.7, 0.95, 0.8, 0.65, 0.85, 0.55, 0.4].map((m) =>
        Math.max(12, Math.min(100, Math.round(micLevel * m)))
      );

  const signalBadge =
    micSignalState === 'voice_active'
      ? { label: '🟢 Đang thu rõ giọng', cls: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/45' }
      : micSignalState === 'dead_mic'
      ? { label: '🔇 Micro Im lặng (0%) — Có thể bị Mute hoặc sai thiết bị!', cls: 'text-rose-200 bg-rose-500/20 border-rose-400/55' }
      : micSignalState === 'quiet'
      ? { label: '⚠️ Giọng hơi nhỏ — nói gần Mic hơn', cls: 'text-amber-200 bg-amber-500/20 border-amber-400/50' }
      : micSignalState === 'calibrating'
      ? { label: '🎛️ Đang cân bằng nền ồn…', cls: 'text-cyan-200 bg-cyan-500/15 border-cyan-400/40' }
      : { label: '🎙️ Bắt đầu đọc to câu mẫu…', cls: 'text-pink-200 bg-pink-500/15 border-pink-400/40' };

  const showBrowserModeRecovery =
    lastDiagnostic &&
    ['local_stt_unavailable', 'whisper_error', 'network_error', 'mic_silent', 'mic_muted', 'no_speech_detected'].includes(lastDiagnostic.diagnosticCode) &&
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition) &&
    typeof onRetryBrowserMode === 'function';

  const diagAlternativeDevices = Array.isArray(lastDiagnostic?.alternativeDevices) && lastDiagnostic.alternativeDevices.length > 0
    ? lastDiagnostic.alternativeDevices
    : micDevices.filter((d) => d.deviceId !== (lastDiagnostic?.deviceId || selectedMicId));

  const formatMicOptionLabel = (d) => {
    const prefix = d.isBluetoothHeadset ? '🎧 ' : d.isVirtual ? '📱(Ảo) ' : '🎤 ';
    return `${prefix}${d.label}`;
  };

  const WrapperTag = embedded ? 'div' : 'footer';
  const wrapperProps = embedded
    ? { className: `space-y-1.5 ${extraFooterClass}` }
    : {
        'data-speech-score-card': 'true',
        className: `border-t border-white/15 bg-[#090e22] px-2.5 sm:px-3.5 py-1.5 space-y-1.5 shrink-0 ${extraFooterClass}`
      };

  return (
    <WrapperTag {...wrapperProps}>
      {/* 1. Target Sentence Strip + Compact Vietnamese Phonetic Cue + 1-Tap Mic Health Check */}
      {targetText && (
        <div className="bg-slate-950/75 border border-white/[0.08] rounded-xl px-2 py-1 space-y-0.5 text-[10.5px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="px-1.5 py-0 rounded bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[9px] font-black shrink-0">
                {targetRoleLabel || 'Câu luyện nói'}
              </span>
              <span className="font-black text-white truncate">{targetText}</span>
              {targetPinyin && (
                <span className="hidden md:inline font-mono-code text-[9.5px] text-rose-300 truncate">
                  ({targetPinyin})
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {canSwitchTarget && onToggleTargetMode && (
                <button
                  type="button"
                  onClick={onToggleTargetMode}
                  className="px-1.5 py-0 rounded bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[9.5px] font-black cursor-pointer transition"
                  title="Chuyển câu chấm điểm giữa lời Nhân vật và lời đáp của Bạn"
                >
                  {targetMode === 'reply' ? '⇄ Câu nhân vật' : '⇄ Lời bạn chọn'}
                </button>
              )}
              {micDevices.length > 0 && (
                <select
                  data-speech-mic-select="true"
                  value={selectedMicId}
                  disabled={busyHardware}
                  onChange={(e) => handleSelectMicDevice(e.target.value, { runTestAfter: false })}
                  className="max-w-[130px] sm:max-w-[185px] px-1.5 py-0 rounded bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 text-[9.5px] font-bold cursor-pointer disabled:opacity-50 truncate focus:outline-none focus:border-cyan-400"
                  title="Chọn thiết bị Micro thu âm (tai nghe Bluetooth / Micro máy / USB)"
                >
                  <option value="">🎤 Micro: Tự động</option>
                  {micDevices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {formatMicOptionLabel(d)}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                data-speech-mic-test-btn="true"
                disabled={busyHardware}
                onClick={() => handleRunMicTest()}
                className="px-1.5 py-0 rounded bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-amber-200 text-[9.5px] font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 transition"
                title="Kiểm tra nhanh phần cứng Micro trong 2.5 giây"
              >
                <Activity className="w-2.5 h-2.5 text-emerald-400" />
                <span>{testingMic ? 'Đang thử…' : 'Test Mic'}</span>
              </button>
            </div>
          </div>
          {targetViPhonetic && (
            <div
              data-speech-target-vi-phonetic="true"
              className="flex items-center gap-1.5 text-[10px] leading-tight"
            >
              <span className="px-1 py-0 rounded bg-pink-500/20 border border-pink-400/35 text-pink-200 text-[9px] font-black shrink-0">
                🗣️ Đọc Việt
              </span>
              <span className="font-bold text-pink-100 truncate">
                {targetViPhonetic}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2. Live 12-Bar Voice Spectrum HUD (when Recording, Testing or Scanning Mic) */}
      {(isRecording || testingMic || scanningMic) && (
        <div
          data-speech-live-spectrum="true"
          className="rounded-xl bg-gradient-to-r from-rose-950/75 via-[#13173a] to-indigo-950/75 border border-rose-400/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 animate-fadeIn"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="flex items-end gap-[3px] h-6 shrink-0" aria-hidden="true">
              {activeBars.map((val, idx) => (
                <span
                  key={idx}
                  className="w-1 rounded-full bg-gradient-to-t from-rose-500 via-amber-300 to-cyan-300 transition-[height] duration-75"
                  style={{ height: `${Math.max(18, Math.min(100, val))}%` }}
                />
              ))}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${
                    scanningMic
                      ? 'text-cyan-200 bg-cyan-500/20 border-cyan-400/50'
                      : testingMic
                      ? 'text-emerald-200 bg-emerald-500/20 border-emerald-400/50'
                      : signalBadge.cls
                  }`}
                >
                  {scanningMic
                    ? `🔍 ${scanStatusText || 'Đang dò Micro hoạt động…'}`
                    : testingMic
                    ? '🧪 Hãy nói to "A lô 1 2 3" để kiểm tra Micro…'
                    : signalBadge.label}
                </span>
                {!testingMic && !scanningMic && (
                  <span className="font-mono-code text-[10.5px] font-black text-amber-200">
                    {formatTimerSec(micElapsedMs)}
                  </span>
                )}
              </div>
              {micInterim && !testingMic && !scanningMic && (
                <div className="text-[11px] font-bold text-white truncate mt-0.5">
                  &ldquo;{micInterim}&rdquo;
                </div>
              )}
            </div>
          </div>

          {!testingMic && !scanningMic && onCancelMic && (
            <button
              type="button"
              onClick={onCancelMic}
              className="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-slate-300 text-[10.5px] font-black cursor-pointer shrink-0"
            >
              Hủy
            </button>
          )}
        </div>
      )}

      {/* 3. Interactive Mic Health Test Result Banner (with 1-Click Mic Switching & Auto-Scan!) */}
      {micTestReport && (
        <div
          className={`rounded-xl border px-3 py-2 text-[11px] space-y-1.5 animate-fadeIn ${
            micTestReport.ok
              ? 'bg-emerald-950/65 border-emerald-400/50 text-emerald-100'
              : 'bg-amber-950/75 border-amber-400/55 text-amber-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="font-black flex items-center gap-1.5 flex-wrap">
                {micTestReport.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> : null}
                <span>{micTestReport.labelVi}</span>
                {micTestReport.deviceLabel && (
                  <span className="text-[10px] font-normal opacity-80 truncate">({micTestReport.deviceLabel})</span>
                )}
              </div>
              <div className="opacity-90 leading-snug">{micTestReport.tipVi}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {micTestReport.audioUrl && (
                <button
                  type="button"
                  onClick={() => playUrlQuick(micTestReport.audioUrl)}
                  className="px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-300/50 text-cyan-100 font-black cursor-pointer inline-flex items-center gap-1"
                >
                  <Headphones className="w-3 h-3" />
                  <span>Nghe thử</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMicTestReport(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Đóng kết quả kiểm tra Mic"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!micTestReport.ok && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
              {Array.isArray(micTestReport.alternativeDevices) &&
                micTestReport.alternativeDevices.slice(0, 3).map((dev) => (
                  <button
                    key={dev.deviceId}
                    type="button"
                    disabled={busyHardware}
                    onClick={() => handleSelectMicDevice(dev.deviceId, { runTestAfter: true })}
                    className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/50 text-emerald-100 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition"
                    title={`Chuyển ngay sang ${dev.label} và thử lại`}
                  >
                    <span>{dev.isBluetoothHeadset ? '🎧' : '🎤'} Dùng: {dev.label}</span>
                  </button>
                ))}
              <button
                type="button"
                data-speech-mic-scan-btn="true"
                disabled={busyHardware}
                onClick={handleScanWorkingMic}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/50 text-cyan-100 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition"
              >
                <Search className="w-3 h-3" />
                <span>Tự dò Micro có tiếng</span>
              </button>
              <button
                type="button"
                disabled={busyHardware}
                onClick={handleToggleRawMode}
                className={`px-2 py-1 rounded-lg border text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition ${
                  rawMicMode
                    ? 'bg-pink-500/25 border-pink-400/55 text-pink-100'
                    : 'bg-slate-900/90 border-white/15 text-slate-300 hover:text-white'
                }`}
                title="Tắt lọc ồn trình duyệt (AEC/NS) — khắc phục lỗi Realtek/Bluetooth bị im lặng trên Windows"
              >
                <Sliders className="w-3 h-3" />
                <span>Mic Thô: {rawMicMode ? 'Đang bật' : 'Tắt'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. Pro 5-Axis Pronunciation Report Card */}
      {spokenResult && (
        <SpeechPronunciationReportCard
          result={spokenResult}
          compact
          onPlaySample={onPlaySample}
          onRetry={onStartOrStopMic}
          onInspectUnit={onInspectUnit}
          onClose={onClearResult}
        />
      )}

      {/* 5. Honest Diagnostic & Recovery Banner (with 1-Click Alternative Mic Switching!) */}
      {micErrorMsg && (
        <div
          data-speech-diagnostic-banner="true"
          className="rounded-xl bg-amber-950/75 border border-amber-400/55 px-3 py-2 text-[11px] text-amber-100 space-y-1.5 animate-fadeIn"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex-1 min-w-[180px] leading-snug">⚠️ {micErrorMsg}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              {lastDiagnostic?.audioUrl && (
                <button
                  type="button"
                  onClick={() => playUrlQuick(lastDiagnostic.audioUrl)}
                  className="px-2 py-1 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <Headphones className="w-3 h-3" />
                  <span>Nghe lại file thu</span>
                </button>
              )}
              {showBrowserModeRecovery && (
                <button
                  type="button"
                  onClick={onRetryBrowserMode}
                  className="px-2 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-300/50 text-cyan-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Thử nhận diện Trình duyệt</span>
                </button>
              )}
              {onClearError && (
                <button type="button" onClick={onClearError} className="text-amber-200 p-0.5 cursor-pointer" aria-label="Đóng thông báo">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {(diagAlternativeDevices.length > 0 ||
            ['mic_silent', 'mic_muted', 'no_speech_detected'].includes(lastDiagnostic?.diagnosticCode)) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
              {diagAlternativeDevices.slice(0, 3).map((dev) => (
                <button
                  key={dev.deviceId}
                  type="button"
                  disabled={busyHardware}
                  onClick={() => {
                    handleSelectMicDevice(dev.deviceId, { runTestAfter: false });
                    if (typeof onRetryMic === 'function') onRetryMic();
                    else handleRunMicTest(dev.deviceId);
                  }}
                  className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/50 text-emerald-100 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition"
                >
                  <span>{dev.isBluetoothHeadset ? '🎧' : '🎤'} Đổi sang: {dev.label}</span>
                </button>
              ))}
              <button
                type="button"
                data-speech-mic-scan-btn="true"
                disabled={busyHardware}
                onClick={handleScanWorkingMic}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/50 text-cyan-100 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition"
              >
                <Search className="w-3 h-3" />
                <span>Tự dò Micro</span>
              </button>
              <button
                type="button"
                disabled={busyHardware}
                onClick={handleToggleRawMode}
                className={`px-2 py-1 rounded-lg border text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition ${
                  rawMicMode
                    ? 'bg-pink-500/25 border-pink-400/55 text-pink-100'
                    : 'bg-slate-900/90 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <Sliders className="w-3 h-3" />
                <span>Mic Thô: {rawMicMode ? 'Bật' : 'Tắt'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 6. Primary Action Bar: [Nghe mẫu] + [Bấm Nói & Chấm Điểm / Dừng & Chấm] + [Right Slot] */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPlaySample}
          className="px-3 sm:px-3.5 h-9 rounded-xl bg-slate-900 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/45 text-cyan-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition"
          title={`Nghe mẫu: ${targetText}`}
        >
          <Volume2 className="w-4 h-4" />
          <span className="hidden min-[360px]:inline">Nghe mẫu</span>
        </button>

        {micBtnSlot || (
          <button
            type="button"
            data-scenario-mic-btn="true"
            disabled={isScoring || testingMic || scanningMic}
            onClick={onStartOrStopMic}
            className={`flex-1 min-w-0 h-9 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-lg ${
              isRecording
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white ring-2 ring-rose-300'
                : isScoring
                ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200'
                : 'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 hover:brightness-110 text-white'
            }`}
            title={`Bấm để đọc và AI Whisper phân tích 5 trục: ${targetText}`}
          >
            {isScoring ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : isRecording ? (
              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Mic className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              {isScoring
                ? 'AI đang phân tích & chấm 5 trục…'
                : isRecording
                ? 'Dừng & Chấm Điểm Ngay'
                : 'Bấm Nói & Chấm Điểm'}
            </span>
          </button>
        )}

        {rightAction}
      </div>
    </WrapperTag>
  );
}
