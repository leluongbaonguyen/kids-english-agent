import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Volume2,
  X,
  Sparkles,
  Sliders,
  Check,
  Radio,
  RotateCcw,
  BookmarkCheck,
  Globe,
  UserCheck,
  Play,
  Square,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  Cloud,
  Waves,
  Download,
  Headphones,
  Save,
  Trash2,
  ShieldCheck,
  Mic
} from 'lucide-react';
import {
  DEFAULT_VOICE_SETTINGS,
  getVoiceSettings,
  saveVoiceSettings,
  subscribeVoiceSettings,
  updateMasterAudioControls,
  stopSpeaking,
  speakWord,
  speakChineseWord,
  speakChineseDetailed,
  speakChineseShadowing,
  speakVietnamese,
  speakVietnameseDetailed,
  speakSpeakerSequence,
  runLiveBilingualAudioSelfTest,
  resetAudioSubsystemsAndHeal,
  getLastPlaybackSource,
  getLastSynthesizedAudioSample,
  getCustomStudioProfiles,
  saveCustomStudioProfile,
  deleteCustomStudioProfile,
  getEnglishVoiceDiagnostics,
  getChineseVoiceDiagnostics,
  getVietnameseVoiceDiagnostics,
  getVietnameseLocalAiStatus,
  preloadVietnameseLocalAi,
  getEnglishPersonasByAccent,
  resolveEnglishPersona,
  getContrastingEnglishPersona,
  getContrastingChinesePersona,
  getContrastingVietnamesePersona,
  SPEED_PRESETS,
  ACCENT_PROFILES,
  ENGLISH_VOICE_PERSONAS,
  ENGLISH_READING_MODES,
  SAMPLE_TEST_WORDS,
  CHINESE_REGIONS,
  CHINESE_VOICE_PERSONAS,
  CHINESE_READING_MODES,
  CHINESE_SAMPLE_PHRASES,
  VIETNAMESE_REGIONS,
  VIETNAMESE_VOICE_PERSONAS,
  VIETNAMESE_READING_MODES,
  VIETNAMESE_SAMPLE_PHRASES,
  STUDIO_MASTERING_PRESETS,
  STUDIO_AUDITION_SCRIPTS,
  getPersonaStudioDna,
  getStudioAudioMeterSnapshot,
  getStudioMasteringSummary,
  normalizeVietnameseText,
  decomposeVietnamesePhonetics,
  buildProsodyPlan,
  analyzePhoneticAndToneHints
} from '../services/nativeSpeechEngine.js';

const CONTOUR_BADGE_MAP = {
  wh_question: { label: '↘ Wh-Question', cls: 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200' },
  yesno_question: { label: '↗ Yes/No', cls: 'bg-pink-500/20 border-pink-400/40 text-pink-200' },
  alternative_question: { label: '↘ Chọn A/B', cls: 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200' },
  tag_question: { label: '↗ Câu hỏi đuôi', cls: 'bg-purple-500/20 border-purple-400/40 text-purple-200' },
  question: { label: '↗ Câu hỏi', cls: 'bg-pink-500/20 border-pink-400/40 text-pink-200' },
  a_not_a_question: { label: '≈ Chính phản', cls: 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200' },
  polite_guidance: { label: '🧘 Chỉ dẫn ấm', cls: 'bg-teal-500/20 border-teal-400/40 text-teal-200' },
  exclamation: { label: '↗ Cảm thán', cls: 'bg-amber-500/20 border-amber-400/40 text-amber-200' },
  continuation: { label: '→ Nối vế', cls: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' },
  statement: { label: '↘ Trần thuật', cls: 'bg-slate-800 border-slate-600 text-slate-200' }
};

const PHONETIC_TONE_CLS = {
  cyan: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-100',
  amber: 'bg-amber-500/15 border-amber-400/35 text-amber-100',
  emerald: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-100',
  rose: 'bg-rose-500/15 border-rose-400/35 text-rose-100',
  purple: 'bg-purple-500/15 border-purple-400/35 text-purple-100',
  indigo: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-100'
};

function ProsodyDiagnosticStrip({ text, lang, accent, region, persona, baseRate, basePitch, warmth, breathPauseMs, expressive }) {
  const plan = useMemo(
    () => buildProsodyPlan(text, { lang, accent, region, persona, baseRate, basePitch, warmth, breathPauseMs, expressive }),
    [text, lang, accent, region, persona, baseRate, basePitch, warmth, breathPauseMs, expressive]
  );
  const hints = useMemo(
    () => analyzePhoneticAndToneHints(text, { lang, accent, region }),
    [text, lang, accent, region]
  );
  const normalizedViPreview = useMemo(
    () => (lang === 'vi' ? normalizeVietnameseText(text, region) : ''),
    [lang, text, region]
  );
  const viSyllables = useMemo(
    () => (lang === 'vi' ? decomposeVietnamesePhonetics(text, region, 14) : []),
    [lang, text, region]
  );
  if (!plan.length && !hints.length) return null;

  return (
    <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3 space-y-2 text-[11px]">
      <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
        <Waves className="h-3.5 w-3.5" />
        Bản Đồ Ngữ Điệu &amp; Phân Tích Ngữ Âm Trực Tiếp
      </div>
      {lang === 'vi' && normalizedViPreview && normalizedViPreview !== String(text || '').trim() && (
        <div className="rounded-lg bg-emerald-950/40 border border-emerald-400/30 px-2.5 py-2 text-[10.5px] leading-relaxed text-emerald-100">
          <strong className="text-emerald-300 mr-1">Bản đọc chuẩn hóa ngữ âm ({region === 'vi-SG' ? 'Sài Gòn' : region === 'vi-HUE' ? 'Huế' : 'Hà Nội'}):</strong>
          {normalizedViPreview}
        </div>
      )}
      {plan.length > 0 && (
        <div className="space-y-1">
          {plan.slice(0, 5).map((step, i) => {
            const b = CONTOUR_BADGE_MAP[step.kind] || CONTOUR_BADGE_MAP.statement;
            return (
              <div key={`${i}-${step.text.slice(0, 12)}`} className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-white/5">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-black shrink-0 ${b.cls}`}>
                    {b.label}
                  </span>
                  <span className="text-slate-100 font-semibold truncate">{step.text}</span>
                </div>
                <div className="font-mono-code text-[9.5px] text-slate-400 shrink-0">
                  P:{step.pitch} • R:{step.rate}{step.pauseAfterMs > 0 ? ` • ⏸${step.pauseAfterMs}ms` : ''}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {hints.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {hints.map((h, i) => (
            <div key={i} className={`px-2 py-1 rounded-lg border text-[10px] leading-snug ${PHONETIC_TONE_CLS[h.tone] || PHONETIC_TONE_CLS.cyan}`}>
              <strong className="mr-1">{h.tag}:</strong>
              {h.text}
            </div>
          ))}
        </div>
      )}
      {lang === 'vi' && viSyllables.length > 0 && (
        <div className="pt-2 border-t border-white/10 space-y-1.5">
          <div className="text-[9.5px] font-black uppercase tracking-wider text-emerald-300">
            Bóc Tách Ngữ Âm Từng Tiếng (Âm Đầu • Vần • Âm Cuối • 6 Thanh Điệu):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1.5">
            {viSyllables.map((s, idx) => (
              <div
                key={`${idx}-${s.word}`}
                className="rounded-lg bg-slate-900/90 border border-white/10 px-2 py-1.5 text-[9.5px] space-y-0.5"
                title={`${s.tone.desc}${s.tip ? ` • ${s.tip}` : ''}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-black text-white text-[11px]">{s.word}</span>
                  <span className="px-1 rounded bg-emerald-500/20 text-emerald-200 font-mono-code text-[8.5px]">{s.tone.code}</span>
                </div>
                <div className="text-slate-400">
                  Đ:<strong className="text-cyan-200">{s.initial}</strong> · V:<strong className="text-amber-200">{s.nucleus}</strong> · C:<strong className="text-pink-200">{s.coda}</strong>
                </div>
                <div className="text-[8.5px] text-emerald-300/90 truncate">{s.tone.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const QUICK_RATES_ZH = [0.65, 0.8, 0.9, 1.0, 1.15];
const QUICK_RATES_VI = [0.75, 0.85, 0.92, 1.0, 1.15];

function LiveStudioSpectrumMeter({ isSpeaking, compact = false }) {
  const [meter, setMeter] = useState(() => ({ active: false, peakDb: -60, bands: new Array(24).fill(0) }));
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isSpeaking) {
      setMeter({ active: false, peakDb: -60, bands: new Array(24).fill(0) });
      return undefined;
    }
    let phase = 0;
    const tick = () => {
      phase += 0.19;
      const snap = getStudioAudioMeterSnapshot();
      if (snap.active) {
        setMeter(snap);
      } else {
        // Gentle vocal-formant fallback animation when Web Speech API is driving audio
        const bands = new Array(24);
        for (let i = 0; i < 24; i += 1) {
          const bell = Math.exp(-Math.pow((i - 9) / 7.5, 2));
          const wave = 0.45 + 0.55 * Math.abs(Math.sin(phase * 1.1 + i * 0.55));
          bands[i] = +(bell * wave * 0.78).toFixed(3);
        }
        setMeter({ active: true, peakDb: -16, bands });
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isSpeaking]);

  return (
    <div
      data-studio-spectrum-meter="true"
      className={`flex items-end gap-[2px] ${compact ? 'h-5 px-2' : 'h-12 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/25'}`}
      aria-hidden="true"
    >
      {meter.bands.map((val, idx) => {
        const pct = Math.max(8, Math.round((val || 0) * 100));
        const barColor =
          pct > 84
            ? 'bg-gradient-to-t from-amber-400 to-rose-400'
            : pct > 45
              ? 'bg-gradient-to-t from-cyan-400 to-emerald-300'
              : 'bg-cyan-500/65';
        return (
          <span
            key={idx}
            className={`w-[3px] sm:w-1 rounded-full transition-[height] duration-75 ${isSpeaking ? barColor : 'bg-slate-700/60'}`}
            style={{ height: isSpeaking ? `${pct}%` : '14%' }}
          />
        );
      })}
      {!compact && (
        <span className="ml-2 font-mono-code text-[9.5px] font-black text-cyan-200 self-center shrink-0">
          {isSpeaking ? `${meter.peakDb} dB` : 'IDLE'}
        </span>
      )}
    </div>
  );
}

function PersonaStudioDnaBadge({ persona }) {
  const dna = getPersonaStudioDna(persona);
  if (!dna) return null;
  return (
    <div className="flex flex-wrap items-center gap-1 mt-1.5 text-[9px] font-bold text-slate-300/90">
      <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/35 text-indigo-200">
        🎼 {dna.vocalRegister} ({dna.f0RangeHz})
      </span>
      <span className="px-1.5 py-0.5 rounded bg-slate-950/80 border border-white/10 text-slate-300 truncate max-w-[175px]">
        🎙️ {dna.micCharacter}
      </span>
    </div>
  );
}

function ProsodyMeters({ meters, accentColor = 'bg-cyan-400' }) {
  if (!meters) return null;
  const rows = [
    { label: 'Sáng', val: meters.brightness ?? 50 },
    { label: 'Nhịp', val: meters.pace ?? 50 },
    { label: 'Biểu cảm', val: meters.expressiveness ?? 50 }
  ];
  return (
    <div className="grid grid-cols-3 gap-1.5 pt-2 mt-2 border-t border-white/10">
      {rows.map((r) => (
        <div key={r.label} className="space-y-0.5">
          <div className="flex justify-between text-[8.5px] text-slate-400 font-bold">
            <span>{r.label}</span>
            <span className="font-mono-code text-slate-300">{r.val}%</span>
          </div>
          <div className="h-1 rounded-full bg-slate-950/90 overflow-hidden">
            <div className={`h-full rounded-full ${accentColor}`} style={{ width: `${Math.max(8, Math.min(100, r.val))}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function DiagnosticsBanner({
  tier,
  label,
  matchedName,
  badge,
  effectivePitch,
  smartPitchDelta,
  effectiveRate,
  breathPauseMs,
  recommendation,
  voiceCount,
  selectedURI,
  voices,
  autoOptionLabel,
  onSelectURI,
  onRescan,
  focusBorder = 'focus:border-cyan-400'
}) {
  const toneCls =
    tier === 'cloud'
      ? 'bg-gradient-to-r from-indigo-950/80 via-purple-950/60 to-emerald-950/50 border-emerald-400/55'
      : tier === 'optimal'
        ? 'bg-emerald-950/45 border-emerald-400/50'
        : tier === 'good'
          ? 'bg-cyan-950/40 border-cyan-400/45'
          : 'bg-amber-950/45 border-amber-400/55';

  return (
    <div className={`p-3 sm:p-3.5 rounded-2xl border space-y-2.5 ${toneCls}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          {tier === 'cloud' ? (
            <Cloud className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
          ) : tier === 'optimal' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : tier === 'good' ? (
            <Info className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <div className="text-xs font-black text-white leading-snug">{label}</div>
            <div className="text-[10px] text-slate-200/90 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Nguồn máy: <strong className="text-amber-200">{matchedName || 'Mặc định trình duyệt'}</strong>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[9px] font-black">
                {badge}
              </span>
              <span className="font-mono-code text-cyan-200">
                Pitch: {effectivePitch.toFixed(2)}
                {smartPitchDelta !== 0 ? ` (${smartPitchDelta > 0 ? '+' : ''}${smartPitchDelta.toFixed(2)})` : ''}
              </span>
              <span className="font-mono-code text-pink-200">Tốc độ: {effectiveRate.toFixed(2)}x</span>
              <span className="font-mono-code text-slate-300">Nghỉ: {breathPauseMs}ms</span>
            </div>
            <p className="text-[10px] text-slate-300/90 mt-1 leading-relaxed">{recommendation}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRescan}
          className="px-2.5 py-1 rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer shrink-0"
          title="Quét lại danh sách giọng trên trình duyệt"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Quét ({voiceCount})</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 pt-2 border-t border-white/10">
        <label className="text-[10px] font-extrabold text-slate-200 shrink-0">Giọng gốc trên máy:</label>
        <select
          value={selectedURI || ''}
          onChange={(e) => onSelectURI(e.target.value)}
          className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-white/15 text-white text-[11px] font-bold focus:outline-none ${focusBorder} cursor-pointer`}
        >
          <option value="">{autoOptionLabel}</option>
          {(voices || []).map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} — {v.badge} ({v.lang})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function NativeVoiceStudioModal({ isOpen, onClose, addToast, initialLangTab = 'en' }) {
  const safeInitial = initialLangTab === 'zh' ? 'zh' : initialLangTab === 'vi' ? 'vi' : initialLangTab === 'mixer' ? 'mixer' : 'en';
  const [studioLang, setStudioLang] = useState(safeInitial); // 'en' | 'zh' | 'vi' | 'mixer'
  const [settings, setSettings] = useState(getVoiceSettings);
  const [testInput, setTestInput] = useState(SAMPLE_TEST_WORDS[0].word);
  const [zhTestInput, setZhTestInput] = useState(CHINESE_SAMPLE_PHRASES[0].zh);
  const [viTestInput, setViTestInput] = useState(VIETNAMESE_SAMPLE_PHRASES[0].vi);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingWord, setSpeakingWord] = useState(null);
  const [lastSource, setLastSource] = useState(getLastPlaybackSource);
  const [lastSample, setLastSample] = useState(getLastSynthesizedAudioSample);
  const [customProfiles, setCustomProfiles] = useState(getCustomStudioProfiles);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [voicesVersion, setVoicesVersion] = useState(0);
  const [viBlockedNotice, setViBlockedNotice] = useState(false);
  const [viAiStatus, setViAiStatus] = useState(getVietnameseLocalAiStatus);
  const [isSelfTesting, setIsSelfTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStudioLang(initialLangTab === 'zh' ? 'zh' : initialLangTab === 'vi' ? 'vi' : initialLangTab === 'mixer' ? 'mixer' : 'en');
      setSettings(getVoiceSettings());
      setLastSource(getLastPlaybackSource());
      setLastSample(getLastSynthesizedAudioSample());
      setCustomProfiles(getCustomStudioProfiles());
      setViAiStatus(getVietnameseLocalAiStatus());
      setViBlockedNotice(false);
      setVoicesVersion((v) => v + 1);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.getVoices(); } catch { }
      }
    }
  }, [isOpen, initialLangTab]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onVoices = () => setVoicesVersion((v) => v + 1);
    const onSource = (e) => setLastSource(e.detail || null);
    const onSample = (e) => setLastSample(e.detail || null);
    const onViMissing = () => setViBlockedNotice(true);
    const onViAiProgress = (e) => { if (e.detail) setViAiStatus(e.detail); };
    const onState = (e) => {
      if (e.detail) {
        setIsSpeaking(Boolean(e.detail.isSpeaking));
        setSpeakingWord(e.detail.word || null);
      }
    };
    const unsub = subscribeVoiceSettings((next) => setSettings(next));
    window.addEventListener('kids-voices-loaded', onVoices);
    window.addEventListener('kids-speech-source-used', onSource);
    window.addEventListener('kids-studio-sample-ready', onSample);
    window.addEventListener('kids-vi-voice-missing', onViMissing);
    window.addEventListener('kids-vi-ai-progress', onViAiProgress);
    window.addEventListener('kids-speaking-state-changed', onState);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);

    return () => {
      unsub();
      window.removeEventListener('kids-voices-loaded', onVoices);
      window.removeEventListener('kids-speech-source-used', onSource);
      window.removeEventListener('kids-studio-sample-ready', onSample);
      window.removeEventListener('kids-vi-voice-missing', onViMissing);
      window.removeEventListener('kids-vi-ai-progress', onViAiProgress);
      window.removeEventListener('kids-speaking-state-changed', onState);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const enDiag = useMemo(
    () => (isOpen ? getEnglishVoiceDiagnostics(settings) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, settings, voicesVersion]
  );
  const zhDiag = useMemo(
    () => (isOpen ? getChineseVoiceDiagnostics(settings) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, settings, voicesVersion]
  );
  const viDiag = useMemo(
    () => (isOpen ? getVietnameseVoiceDiagnostics(settings) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, settings, voicesVersion]
  );

  if (!isOpen) return null;

  const rescanVoices = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.getVoices(); } catch { }
    }
    setVoicesVersion((v) => v + 1);
  };

  const applyPatch = (patch) => {
    const merged = saveVoiceSettings({ ...settings, ...patch });
    setSettings(merged);
    return merged;
  };

  const updateSetting = (key, val) => {
    const syncBoth = settings.syncGlobalSpeech !== false;
    if (syncBoth && (key === 'rate' || key === 'zhRate' || key === 'viRate')) {
      const merged = updateMasterAudioControls({ rate: val, syncBoth: true });
      setSettings(merged);
      return merged;
    }
    if (syncBoth && (key === 'volume' || key === 'zhVolume' || key === 'viVolume')) {
      const merged = updateMasterAudioControls({ volume: val, lang: 'both', syncBoth: true });
      setSettings(merged);
      return merged;
    }
    return applyPatch({ [key]: val });
  };

  // Fresh-state preview helpers (ZERO stale React state bug!)
  const playEnglishPreview = (text, overrides = null) => {
    const cfg = overrides || settings;
    const target = String(text || testInput || SAMPLE_TEST_WORDS[0].word).trim();
    speakWord(target, {
      lang: 'en',
      accent: cfg.accent,
      enPersona: cfg.enPersona,
      gender: cfg.gender,
      enMode: cfg.enMode,
      rate: cfg.rate,
      pitch: cfg.pitch,
      enWarmth: cfg.enWarmth,
      enBreathPauseMs: cfg.enBreathPauseMs,
      enSmartPitch: cfg.enSmartPitch,
      enVoiceURI: cfg.enVoiceURI,
      mode: cfg.mode,
      expressive: cfg.expressive,
      volume: cfg.volume,
      repeat: 1
    });
  };

  const playChinesePreview = (text, overrides = null, modeOverride = null) => {
    const cfg = overrides || settings;
    const target = String(text || zhTestInput || CHINESE_SAMPLE_PHRASES[0].zh).trim();
    const effMode = modeOverride || cfg.zhMode || 'natural';
    const opts = {
      zhRegion: cfg.zhRegion,
      zhPersona: cfg.zhPersona,
      zhEngine: cfg.zhEngine || 'auto',
      rate: cfg.zhRate,
      pitch: cfg.zhPitch,
      zhBreathPauseMs: cfg.zhBreathPauseMs,
      zhSmartPitch: cfg.zhSmartPitch,
      zhVoiceURI: cfg.zhVoiceURI,
      zhVolume: cfg.zhVolume ?? cfg.volume ?? 1.0,
      zhMode: effMode
    };
    if (effMode === 'char_by_char') speakChineseDetailed(target, '', opts);
    else if (effMode === 'shadowing_3x') speakChineseShadowing(target, opts);
    else speakChineseWord(target, '', { ...opts, zhMode: 'natural' });
  };

  const playVietnamesePreview = (text, overrides = null, modeOverride = null) => {
    const cfg = overrides || settings;
    const target = String(text || viTestInput || VIETNAMESE_SAMPLE_PHRASES[0].vi).trim();
    const effMode = modeOverride || cfg.viMode || 'natural';
    const opts = {
      viRegion: cfg.viRegion,
      viPersona: cfg.viPersona,
      rate: cfg.viRate,
      pitch: cfg.viPitch,
      viWarmth: cfg.viWarmth,
      viBreathPauseMs: cfg.viBreathPauseMs,
      viSmartPitch: cfg.viSmartPitch,
      viVoiceURI: cfg.viVoiceURI,
      viVolume: cfg.viVolume ?? cfg.volume ?? 1.0,
      viMode: effMode,
      viEngine: cfg.viEngine || 'auto'
    };
    if (effMode === 'natural') speakVietnamese(target, opts);
    else speakVietnameseDetailed(target, opts);
  };

  const activeEnAccent = ACCENT_PROFILES[settings.accent] || ACCENT_PROFILES.US;
  const activeEnPersona = resolveEnglishPersona({ accent: activeEnAccent.id, enPersona: settings.enPersona }, settings);
  const enAccentPersonas = getEnglishPersonasByAccent(activeEnAccent.id);

  const activeZhRegion = CHINESE_REGIONS[settings.zhRegion] || CHINESE_REGIONS['zh-CN'];
  const activeZhPersona = CHINESE_VOICE_PERSONAS[settings.zhPersona] || CHINESE_VOICE_PERSONAS.xiaoxiao;
  const orderedZhPersonas = [
    ...Object.values(CHINESE_VOICE_PERSONAS).filter((p) => p.region === activeZhRegion.id),
    ...Object.values(CHINESE_VOICE_PERSONAS).filter((p) => p.region !== activeZhRegion.id)
  ];

  const activeViRegion = VIETNAMESE_REGIONS[settings.viRegion] || VIETNAMESE_REGIONS['vi-HN'];
  const activeViPersona = VIETNAMESE_VOICE_PERSONAS[settings.viPersona] || VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;
  const orderedViPersonas = [
    ...Object.values(VIETNAMESE_VOICE_PERSONAS).filter((p) => p.region === activeViRegion.id),
    ...Object.values(VIETNAMESE_VOICE_PERSONAS).filter((p) => p.region !== activeViRegion.id)
  ];

  const masteringInfo = getStudioMasteringSummary(settings);

  const applyMasteringPreset = (presetId, previewNow = false) => {
    const preset = STUDIO_MASTERING_PRESETS[presetId];
    if (!preset) return;
    const next = applyPatch({
      studioPreset: preset.id,
      studioBypass: preset.id === 'pure_raw',
      ...preset.params
    });
    if (previewNow) {
      if (studioLang === 'zh') playChinesePreview(zhTestInput, next, 'natural');
      else if (studioLang === 'vi') playVietnamesePreview(viTestInput, next, 'natural');
      else playEnglishPreview(testInput, next);
    }
  };

  const handleDownloadLastSample = () => {
    if (!lastSample?.blobUrl) return;
    try {
      const a = document.createElement('a');
      a.href = lastSample.blobUrl;
      a.download = lastSample.filename || `kids-studio-voice.${lastSample.ext || 'mp3'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      addToast?.(`💾 Đã tải bản thu Studio (${lastSample.filename})!`, 'success');
    } catch {
      addToast?.('⚠️ Không thể tải file âm thanh lúc này.', 'warning');
    }
  };

  const handleSaveAndApply = () => {
    saveVoiceSettings(settings);
    if (addToast) {
      const dspTag = masteringInfo.active ? ` • ${masteringInfo.preset.shortTitle}` : ' • Gốc Bypass';
      addToast(
        studioLang === 'zh'
          ? `🇨🇳 Đã lưu giọng ${activeZhPersona.title} (${activeZhRegion.shortName} • ${Number(settings.zhRate ?? 0.9).toFixed(2)}x${dspTag})!`
          : studioLang === 'vi'
            ? `🇻🇳 Đã lưu giọng ${activeViPersona.title} (${activeViRegion.shortName} • ${Number(settings.viRate ?? 0.96).toFixed(2)}x${dspTag})!`
            : `🌍 Đã lưu giọng ${activeEnPersona.title} (${activeEnAccent.shortName} • ${Number(settings.rate ?? 0.92).toFixed(2)}x${dspTag})!`,
        'success'
      );
    }
    onClose();
  };

  const handleResetDefaults = () => {
    stopSpeaking();
    const def = saveVoiceSettings({ ...DEFAULT_VOICE_SETTINGS });
    setSettings(def);
    addToast?.('🔄 Đã khôi phục cấu hình Phòng Thu Studio Pro (Podcast Ấm • Anh Cloud HD • Trung Xiaoxiao • Việt Minh Đức HN)!', 'info');
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 animate-fadeIn overflow-y-auto"
      style={{ margin: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        data-studio-pro-modal="true"
        className="relative w-full max-w-4xl max-h-[93dvh] min-h-0 m-auto flex flex-col rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 border-2 border-indigo-400/50 shadow-[0_0_65px_rgba(99,102,241,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ================= HEADER ================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 px-4 py-3.5 sm:px-5 sm:py-4 border-b border-white/10 bg-slate-900/95 shrink-0">
          <div className="flex items-center justify-between lg:justify-start gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`p-2 sm:p-2.5 rounded-2xl text-white shadow-lg border border-white/20 shrink-0 ${studioLang === 'zh'
                ? 'bg-gradient-to-tr from-rose-500 via-red-500 to-amber-500'
                : studioLang === 'vi'
                  ? 'bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-400'
                  : studioLang === 'mixer'
                    ? 'bg-gradient-to-tr from-amber-500 via-fuchsia-500 to-cyan-500'
                    : 'bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500'
                }`}>
                {studioLang === 'mixer' ? <Headphones className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-sm sm:text-base lg:text-lg font-black text-white font-heading tracking-tight truncate">
                    Phòng Thu Giọng Đọc Studio Master Pro
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 text-[9px] font-black uppercase shrink-0">
                    24-Bit DSP • Neural HD
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-indigo-200/80 font-medium truncate">
                  27 diễn viên bản ngữ Anh–Trung–Việt • 7 tầng Mastering EQ / De-Esser / Compressor / Limiter • Lưu hồ sơ riêng
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer shrink-0"
              aria-label="Đóng cửa sổ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0">
            <div className="grid grid-cols-4 p-1 rounded-xl bg-slate-950 border border-white/10 gap-0.5 w-full lg:w-auto">
              {[
                { id: 'en', label: '🇺🇸 Anh (13)', activeCls: 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950' },
                { id: 'zh', label: '🇨🇳 Trung (8)', activeCls: 'bg-gradient-to-r from-rose-500 to-amber-500 text-white' },
                { id: 'vi', label: '🇻🇳 Việt (6)', activeCls: 'bg-gradient-to-r from-emerald-400 to-amber-400 text-slate-950' },
                { id: 'mixer', label: '🎚️ Mixer Pro', activeCls: 'bg-gradient-to-r from-amber-400 via-fuchsia-500 to-cyan-400 text-slate-950' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStudioLang(t.id)}
                  className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-black cursor-pointer transition whitespace-nowrap text-center ${studioLang === t.id ? `${t.activeCls} shadow` : 'text-slate-300 hover:text-white'
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="hidden lg:flex p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer shrink-0"
              title="Đóng cửa sổ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Always-accessible 1-Click Broadcast Mastering Preset Strip + Live 24-Band Spectrum + A/B Bypass + Sample Download */}
        <div
          data-studio-mastering-strip="true"
          className="px-3.5 sm:px-5 py-2 bg-slate-950/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] shrink-0"
        >
          <div className="flex items-center gap-1 flex-wrap min-w-0">
            <span className="text-[9.5px] font-black uppercase tracking-wider text-amber-300 mr-1 flex items-center gap-1 shrink-0">
              <Mic className="h-3 w-3" />
              Chất Âm:
            </span>
            {Object.values(STUDIO_MASTERING_PRESETS).map((pr) => {
              const selected = !settings.studioBypass && (settings.studioPreset || 'pure_raw') === pr.id;
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => applyMasteringPreset(pr.id, false)}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-black transition cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-gradient-to-r from-amber-400/25 to-cyan-400/25 border-amber-300 text-white shadow'
                      : 'bg-slate-900/90 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                  }`}
                  title={`${pr.title} (${pr.micModel}) — ${pr.desc}`}
                >
                  {pr.icon} {pr.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {isSpeaking && <LiveStudioSpectrumMeter isSpeaking={isSpeaking} compact={true} />}
            <button
              type="button"
              data-studio-bilingual-selftest-btn="true"
              disabled={isSelfTesting}
              onClick={async () => {
                if (isSelfTesting) return;
                setIsSelfTesting(true);
                try {
                  addToast?.('🔊 Đang test toàn bộ loa Song Ngữ (Anh · Trung · Việt Studio HD)...', 'info');
                  const res = await runLiveBilingualAudioSelfTest();
                  setSettings(getVoiceSettings());
                  setLastSource(getLastPlaybackSource());
                  addToast?.(
                    res?.ok
                      ? '💎 Đã kiểm tra xong Anh · Trung · Việt — âm thanh Studio HD hoạt động siêu nét!'
                      : '⚠️ Đã mở khóa & khởi động lại bộ phát âm thanh!',
                    res?.ok ? 'success' : 'warning'
                  );
                } finally {
                  setIsSelfTesting(false);
                }
              }}
              className="px-2.5 py-1 rounded-lg border text-[9.5px] font-black cursor-pointer transition whitespace-nowrap bg-gradient-to-r from-cyan-500/25 to-emerald-500/25 border-cyan-300/55 text-cyan-100 hover:brightness-110 disabled:opacity-60"
              title="Kiểm tra tức thì 3 kênh Anh · Trung · Việt, tự bật loa 100% và tự sửa mọi lỗi treo âm thanh"
            >
              {isSelfTesting ? '⏳ Đang Test 3 Kênh…' : '🔊 Test Song Ngữ & Cứu Loa'}
            </button>
            <button
              type="button"
              onClick={() => applyPatch({ strictFinishBeforeSwitch: !(settings.strictFinishBeforeSwitch !== false) })}
              className={`px-2 py-1 rounded-lg border text-[9.5px] font-black cursor-pointer transition whitespace-nowrap ${
                settings.strictFinishBeforeSwitch !== false
                  ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200 hover:bg-cyan-500/30'
                  : 'bg-slate-800 border-white/15 text-slate-400 hover:text-white'
              }`}
              title="Bắt buộc đọc xong 100% câu hiện tại mới tự động chuyển câu/trang/thẻ — không bao giờ cắt ngang giọng"
            >
              {settings.strictFinishBeforeSwitch !== false ? '🛡️ Đọc Xong Mới Chuyển' : '⏭️ Chuyển Nhanh'}
            </button>
            <button
              type="button"
              onClick={() => applyPatch({ studioBypass: !settings.studioBypass })}
              className={`px-2 py-1 rounded-lg border text-[9.5px] font-black cursor-pointer transition whitespace-nowrap ${
                masteringInfo.active
                  ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800 border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Bật / Tắt nhanh 7 tầng xử lý Mastering DSP để nghe so sánh trực tiếp (A/B Bypass)"
            >
              {masteringInfo.active ? '🎚️ DSP BẬT' : '⚪ GỐC BYPASS'}
            </button>
            {lastSample?.blobUrl && (
              <button
                type="button"
                onClick={handleDownloadLastSample}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-[9.5px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title={`Tải file âm thanh vừa thu: ${lastSample.filename}`}
              >
                <Download className="h-3 w-3" />
                <span>Tải .{lastSample.ext}</span>
              </button>
            )}
            {isSpeaking && (
              <button
                type="button"
                onClick={() => stopSpeaking()}
                className="px-2 py-1 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white font-black text-[9.5px] flex items-center gap-1 cursor-pointer"
              >
                <Square className="h-2.5 w-2.5 fill-current" />
                <span>Dừng</span>
              </button>
            )}
          </div>
        </div>

        {/* Live last-played audio source strip */}
        {(isSpeaking || lastSource) && (
          <div className="px-4 py-1.5 bg-slate-950/75 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-[10px] shrink-0">
            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
              <Waves className={`h-3.5 w-3.5 shrink-0 ${isSpeaking ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
              <span className="text-slate-300 truncate max-w-[320px] sm:max-w-[460px]">
                {isSpeaking ? (
                  <>Đang đọc: <strong className="text-white">{speakingWord}</strong></>
                ) : (
                  <>Vừa phát bằng: <strong className="text-cyan-200">{lastSource?.label}</strong></>
                )}
              </span>
              {lastSource?.cached && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[9px]">Cache</span>
              )}
              {lastSource?.studioDsp && masteringInfo.active && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/35 text-amber-200 font-black text-[9px]">
                  7-Stage DSP Active
                </span>
              )}
            </div>
            <div className="hidden md:flex items-center gap-1 text-[9px] font-mono-code text-slate-400">
              {masteringInfo.chainTags.slice(0, 4).map((t) => (
                <span key={t} className="px-1.5 py-0.5 rounded bg-slate-900 border border-white/5">{t}</span>
              ))}
            </div>
          </div>
        )}

        {/* ================= BODY ================= */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5 space-y-5 text-slate-200 custom-scrollbar overscroll-contain">

          {/* ============================================================== */}
          {/* TAB 1: ENGLISH (4 COUNTRIES • 13 PERSONAS • CLOUD NEURAL HD)   */}
          {/* ============================================================== */}
          {studioLang === 'en' && (
            <div className="space-y-5 animate-fadeIn">
              {enDiag && (
                <DiagnosticsBanner
                  tier={enDiag.statusTier}
                  label={enDiag.statusLabel}
                  matchedName={enDiag.matchedVoiceName}
                  badge={enDiag.badge}
                  effectivePitch={enDiag.effectivePitch}
                  smartPitchDelta={enDiag.smartPitchDelta}
                  effectiveRate={enDiag.effectiveRate}
                  breathPauseMs={enDiag.breathPauseMs}
                  recommendation={enDiag.recommendation}
                  voiceCount={enDiag.availableVoices.length}
                  selectedURI={settings.enVoiceURI || ''}
                  voices={enDiag.availableVoices}
                  autoOptionLabel="✨ Tự động chọn (Ưu tiên Cloud Neural HD Deepgram Aura-2 / Neural máy)"
                  onSelectURI={(uri) => {
                    const next = applyPatch({ enVoiceURI: uri, mode: uri ? 'tts' : 'cloud_neural' });
                    playEnglishPreview(activeEnPersona.signatureLine, next);
                  }}
                  onRescan={rescanVoices}
                  focusBorder="focus:border-cyan-400"
                />
              )}

              {/* 1. Chọn Quốc Gia / Phương Ngữ */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-cyan-400" />
                    1. Chọn Quốc Gia &amp; Hệ Thống Ngữ Âm Tiếng Anh:
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sample = 'Can you pass me a bottle of water? It tastes much better today!';
                      setTestInput(sample);
                      speakSpeakerSequence([
                        { label: '🇺🇸 Mỹ (Thalia)', text: sample, options: { lang: 'en', accent: 'US', enPersona: 'en_us_thalia', mode: settings.mode, rate: settings.rate, enVoiceURI: '' } },
                        { label: '🇬🇧 Anh (Pandora)', text: sample, options: { lang: 'en', accent: 'UK', enPersona: 'en_gb_pandora', mode: settings.mode, rate: settings.rate, enVoiceURI: '' } },
                        { label: '🇦🇺 Úc (Theia)', text: sample, options: { lang: 'en', accent: 'AU', enPersona: 'en_au_theia', mode: settings.mode, rate: settings.rate, enVoiceURI: '' } }
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🌍 So Sánh US → UK → AU
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.values(ACCENT_PROFILES).map((acc) => {
                    const selected = activeEnAccent.id === acc.id;
                    const count = getEnglishPersonasByAccent(acc.id).length;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          const defPersona = ENGLISH_VOICE_PERSONAS[acc.defaultPersonaId];
                          const next = applyPatch({
                            accent: acc.id,
                            enPersona: defPersona.id,
                            gender: defPersona.roleBucket,
                            pitch: defPersona.pitch,
                            enWarmth: defPersona.warmth,
                            enBreathPauseMs: defPersona.breathPauseMs,
                            enVoiceURI: ''
                          });
                          setTestInput(acc.greetingSample);
                          playEnglishPreview(acc.greetingSample, next);
                        }}
                        className={`p-2.5 rounded-2xl border text-left transition cursor-pointer ${selected
                          ? 'bg-gradient-to-br from-cyan-950/90 via-slate-900 to-indigo-950 border-cyan-400 shadow-[0_0_18px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-900/75 hover:bg-slate-800/90 border-white/10 text-slate-300'
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{acc.flag}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black ${selected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                            {count} người
                          </span>
                        </div>
                        <div className="text-xs font-black text-white mt-1.5 leading-tight">{acc.shortName}</div>
                        <div className="text-[9.5px] text-slate-400 mt-0.5 leading-snug line-clamp-2">{acc.description}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Phonology fingerprint of selected country */}
                <div className="rounded-2xl bg-slate-900/75 border border-cyan-500/25 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
                  <div><strong className="text-cyan-300">Âm /r/:</strong> <span className="text-slate-300">{activeEnAccent.phonology.rhoticity}</span></div>
                  <div><strong className="text-cyan-300">Âm /t/:</strong> <span className="text-slate-300">{activeEnAccent.phonology.tConsonant}</span></div>
                  <div><strong className="text-cyan-300">Nguyên âm:</strong> <span className="text-slate-300">{activeEnAccent.phonology.vowelTrait}</span></div>
                  <div><strong className="text-cyan-300">Ngữ điệu:</strong> <span className="text-slate-300">{activeEnAccent.phonology.intonation}</span></div>
                  <div className="sm:col-span-2 pt-1.5 border-t border-white/10 flex flex-wrap items-center gap-2 font-mono-code text-[10px]">
                    <span className="text-amber-200 font-bold">{activeEnAccent.phonology.sampleWords}</span>
                    <span className="text-emerald-300">{activeEnAccent.phonology.sampleIpa}</span>
                  </div>
                </div>
              </div>

              {/* 2. Chọn Người Đọc Riêng Biệt */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="h-4 w-4 text-amber-400" />
                    2. Chọn Người Đọc {activeEnAccent.flag} {activeEnAccent.country} ({enAccentPersonas.length} nhân vật):
                  </label>
                  <span className="text-[10px] text-slate-400">Bấm vào từng người để nghe câu đặc trưng riêng</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {enAccentPersonas.map((vp) => {
                    const active = activeEnPersona.id === vp.id;
                    return (
                      <div
                        key={vp.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          const next = applyPatch({
                            accent: vp.accent,
                            enPersona: vp.id,
                            gender: vp.roleBucket,
                            pitch: vp.pitch,
                            enWarmth: vp.warmth,
                            enBreathPauseMs: vp.breathPauseMs
                          });
                          playEnglishPreview(vp.signatureLine, next);
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.currentTarget.click(); }}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${active
                          ? 'bg-gradient-to-br from-amber-950/75 via-slate-900 to-indigo-950 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.28)]'
                          : 'bg-slate-900/75 hover:bg-slate-800/90 border-white/10 text-slate-300'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="text-2xl shrink-0">{vp.icon}</span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs sm:text-sm font-black text-white">{vp.title}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-black border ${vp.cloudSpeaker
                                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                                  : 'bg-slate-800 text-slate-300 border-white/10'
                                  }`}>
                                  {vp.cloudSpeaker ? '☁️ Cloud HD' : '🖥️ Máy'}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{vp.desc}</div>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {(vp.traitTags || []).map((tag) => (
                                  <span key={tag} className="px-1.5 py-0.5 rounded-md bg-black/35 border border-white/10 text-[9px] text-cyan-200 font-bold">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <PersonaStudioDnaBadge persona={vp} />
                            </div>
                          </div>
                          {active && (
                            <span className="p-1 rounded-full bg-amber-400 text-slate-950 shrink-0">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <ProsodyMeters meters={vp.meters} accentColor={vp.gender === 'male' ? 'bg-amber-400' : 'bg-cyan-400'} />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Tinh chỉnh âm sắc, tốc độ & nguồn phát */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-cyan-300 uppercase flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>3. Tinh Chỉnh Âm Sắc &amp; Ngữ Điệu:</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Cao độ / Độ trầm (Pitch)</span>
                      <span className="font-mono-code font-black text-amber-200">{Number(settings.pitch ?? 1.03).toFixed(2)}</span>
                    </div>
                    <input
                      type="range" min="0.72" max="1.28" step="0.02"
                      value={settings.pitch ?? 1.03}
                      onChange={(e) => updateSetting('pitch', parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Độ ấm &amp; hạ cuối câu</span>
                      <span className="font-mono-code font-black text-orange-200">{Math.round((settings.enWarmth ?? 0.65) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.enWarmth ?? 0.65}
                      onChange={(e) => updateSetting('enWarmth', parseFloat(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Nghỉ hơi giữa vế câu</span>
                      <span className="font-mono-code font-black text-cyan-200">{Math.round(settings.enBreathPauseMs ?? 165)} ms</span>
                    </div>
                    <input
                      type="range" min="60" max="360" step="10"
                      value={settings.enBreathPauseMs ?? 165}
                      onChange={(e) => updateSetting('enBreathPauseMs', parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => updateSetting('expressive', !(settings.expressive !== false))}
                      className={`p-2 rounded-xl border flex items-center justify-between text-[10.5px] cursor-pointer ${settings.expressive !== false ? 'bg-pink-500/20 border-pink-400/60 text-pink-100 font-bold' : 'bg-slate-950/60 border-white/10 text-slate-400'
                        }`}
                    >
                      <span>Ngữ điệu Wh- xuống / Yes-No lên</span>
                      <span className="px-2 py-0.5 rounded-full bg-black/35 text-[9px] font-black">{settings.expressive !== false ? 'BẬT' : 'TẮT'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSetting('enSmartPitch', !(settings.enSmartPitch !== false))}
                      className={`p-2 rounded-xl border flex items-center justify-between text-[10.5px] cursor-pointer ${settings.enSmartPitch !== false ? 'bg-amber-500/20 border-amber-400/60 text-amber-100 font-bold' : 'bg-slate-950/60 border-white/10 text-slate-400'
                        }`}
                    >
                      <span>Tự chỉnh tông khi máy thiếu đúng giới tính</span>
                      <span className="px-2 py-0.5 rounded-full bg-black/35 text-[9px] font-black">{settings.enSmartPitch !== false ? 'BẬT' : 'TẮT'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-pink-300 uppercase flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1"><Radio className="h-3.5 w-3.5" />4. Tốc Độ, Phong Cách &amp; Nguồn:</span>
                    <span className="font-mono-code text-white">{Number(settings.rate ?? 0.92).toFixed(2)}x</span>
                  </div>
                  <div className="space-y-1">
                    <input
                      type="range" min="0.4" max="1.5" step="0.05"
                      value={settings.rate ?? 0.92}
                      onChange={(e) => updateSetting('rate', parseFloat(e.target.value))}
                      className="w-full accent-pink-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1">
                      {SPEED_PRESETS.map((sp) => (
                        <button
                          key={sp.value}
                          type="button"
                          onClick={() => {
                            const next = updateSetting('rate', sp.value);
                            playEnglishPreview(testInput, next);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono-code font-black border cursor-pointer ${Math.abs((settings.rate ?? 0.92) - sp.value) < 0.03 ? 'bg-pink-500 text-white border-pink-300' : 'bg-slate-950 text-slate-300 border-slate-800'
                            }`}
                        >
                          {sp.value}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Âm lượng</span>
                      <span className="font-mono-code font-black text-emerald-300">{Math.round((settings.volume ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.volume ?? 1}
                      onChange={(e) => updateSetting('volume', parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.values(ENGLISH_READING_MODES).map((rm) => (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => updateSetting('enMode', rm.id)}
                        className={`p-2 rounded-xl border text-left cursor-pointer ${(settings.enMode || 'natural') === rm.id ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-950/60 border-white/5 text-slate-300'
                          }`}
                      >
                        <div className="text-[10px] font-black truncate">{rm.icon} {rm.title}</div>
                        <div className="text-[8.5px] text-slate-400 line-clamp-1 mt-0.5">{rm.desc}</div>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-0.5">
                    {[
                      { id: 'cloud_neural', label: '☁️ Cloud HD', title: 'Deepgram Aura-2/1 thật (mọi trình duyệt)' },
                      { id: 'tts', label: '🧠 Máy', title: 'Web Speech API trên trình duyệt' },
                      { id: 'studio', label: '📖 Từ điển', title: 'MP3 từ điển (chỉ US/UK)' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        title={m.title}
                        onClick={() => {
                          const next = applyPatch({ mode: m.id, enVoiceURI: m.id === 'cloud_neural' ? '' : settings.enVoiceURI });
                          playEnglishPreview(activeEnPersona.signatureLine, next);
                        }}
                        className={`py-1.5 px-1 rounded-xl border text-[10px] font-black cursor-pointer ${(settings.mode || 'cloud_neural') === m.id ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100' : 'bg-slate-950 border-white/10 text-slate-400'
                          }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Thử giọng & So sánh 2 người */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950/55 to-slate-950 border border-indigo-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-indigo-200 uppercase flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-yellow-300" />
                    5. Nghe Thử &amp; So Sánh Chất Giọng:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => updateSetting('repeatCount', n)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${(settings.repeatCount || 1) === n ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-400 border-white/10'
                          }`}
                        title={`Lặp ${n} lần khi bấm đọc từ`}
                      >
                        {n}x
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const other = getContrastingEnglishPersona(activeEnPersona);
                        const phrase = String(testInput || SAMPLE_TEST_WORDS[0].word).trim();
                        speakSpeakerSequence([
                          { label: `${activeEnPersona.icon} ${activeEnPersona.title}`, text: phrase, options: { lang: 'en', accent: activeEnPersona.accent, enPersona: activeEnPersona.id, mode: settings.mode, rate: settings.rate, pitch: activeEnPersona.pitch, enVoiceURI: '' } },
                          { label: `${other.icon} ${other.title}`, text: phrase, options: { lang: 'en', accent: other.accent, enPersona: other.id, mode: settings.mode, rate: settings.rate, pitch: other.pitch, enVoiceURI: '' } }
                        ]);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/45 text-[10.5px] font-black cursor-pointer transition"
                    >
                      🎭 So Sánh 2 Người
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_TEST_WORDS.map((w) => (
                    <button
                      key={w.word}
                      type="button"
                      onClick={() => {
                        setTestInput(w.word);
                        playEnglishPreview(w.word);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${testInput === w.word ? 'bg-pink-600 border-white text-white shadow' : 'bg-slate-900 border-white/10 text-slate-200 hover:border-pink-400/50'
                        }`}
                      title={`${w.ipa} — ${w.meaning}`}
                    >
                      {w.emoji} {w.meaning}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  placeholder="Nhập từ hoặc câu tiếng Anh bất kỳ..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-cyan-400 resize-none select-text"
                />
                <div className="flex justify-end gap-2">
                  {isSpeaking && (
                    <button type="button" onClick={() => stopSpeaking()} className="px-3 py-2 rounded-xl bg-rose-600/80 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                      <Square className="h-3 w-3 fill-current" /> Dừng
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => playEnglishPreview(testInput)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 text-white text-xs font-black shadow-lg flex items-center gap-1.5 cursor-pointer hover:brightness-110"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Nghe {activeEnPersona.shortTitle}</span>
                  </button>
                </div>
                <ProsodyDiagnosticStrip
                  text={testInput}
                  lang="en"
                  accent={activeEnAccent.id}
                  persona={activeEnPersona}
                  baseRate={settings.rate ?? 0.92}
                  basePitch={settings.pitch ?? activeEnPersona.pitch ?? 1.0}
                  warmth={settings.enWarmth ?? activeEnPersona.warmth ?? 0.65}
                  breathPauseMs={settings.enBreathPauseMs ?? activeEnPersona.breathPauseMs ?? 165}
                  expressive={settings.expressive !== false}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: CHINESE (4 REGIONS • 8 PERSONAS • TONAL-SAFE)           */}
          {/* ============================================================== */}
          {studioLang === 'zh' && (
            <div className="space-y-5 animate-fadeIn">
              {zhDiag && (
                <DiagnosticsBanner
                  tier={zhDiag.statusTier}
                  label={zhDiag.statusLabel}
                  matchedName={zhDiag.matchedVoiceName}
                  badge={zhDiag.badge}
                  effectivePitch={zhDiag.effectivePitch}
                  smartPitchDelta={zhDiag.smartPitchDelta}
                  effectiveRate={zhDiag.effectiveRate}
                  breathPauseMs={zhDiag.breathPauseMs}
                  recommendation={zhDiag.recommendation}
                  voiceCount={zhDiag.availableZhVoices.length}
                  selectedURI={settings.zhVoiceURI || ''}
                  voices={zhDiag.availableZhVoices}
                  autoOptionLabel="✨ Tự động chọn giọng đúng vùng & giới tính (Ưu tiên Neural Edge)"
                  onSelectURI={(uri) => {
                    const next = applyPatch({ zhVoiceURI: uri });
                    playChinesePreview(activeZhPersona.signatureLine, next, 'natural');
                  }}
                  onRescan={rescanVoices}
                  focusBorder="focus:border-rose-400"
                />
              )}

              {/* 1. Vùng phát âm */}
              <div className="space-y-2.5">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-rose-400" />
                  1. Vùng Phát Âm Tiếng Trung (Bảo Toàn Thanh Điệu):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.values(CHINESE_REGIONS).map((reg) => {
                    const active = activeZhRegion.id === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          const defP = CHINESE_VOICE_PERSONAS[reg.defaultPersonaId] || CHINESE_VOICE_PERSONAS.xiaoxiao;
                          const next = applyPatch({
                            zhRegion: reg.id,
                            zhPersona: defP.id,
                            zhPitch: defP.pitch,
                            zhBreathPauseMs: defP.breathPauseMs,
                            zhVoiceURI: ''
                          });
                          playChinesePreview(defP.signatureLine, next, 'natural');
                        }}
                        className={`p-2.5 rounded-2xl border text-left transition cursor-pointer ${active ? 'bg-gradient-to-br from-rose-950/90 to-amber-950/50 border-rose-400 shadow-lg' : 'bg-slate-900/80 border-white/10 hover:border-rose-400/50 text-slate-300'
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{reg.flag}</span>
                          {reg.isDistinctDialect && (
                            <span className="px-1 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[8px] font-black">6 thanh</span>
                          )}
                        </div>
                        <div className="text-xs font-black text-white mt-1.5">{reg.shortName}</div>
                        <div className="text-[9.5px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">{reg.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-2xl bg-slate-900/75 border border-rose-500/25 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
                  <div><strong className="text-rose-300">Thanh điệu:</strong> <span className="text-slate-300">{activeZhRegion.phonology.tones}</span></div>
                  <div><strong className="text-rose-300">Uốn lưỡi:</strong> <span className="text-slate-300">{activeZhRegion.phonology.retroflex}</span></div>
                  <div><strong className="text-rose-300">Nhi hóa:</strong> <span className="text-slate-300">{activeZhRegion.phonology.erhua}</span></div>
                  <div><strong className="text-rose-300">Nhịp điệu:</strong> <span className="text-slate-300">{activeZhRegion.phonology.cadence}</span></div>
                </div>
              </div>

              {/* 2. 8 nhân vật tiếng Trung */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-amber-400" />
                  2. Chọn Người Đọc ({orderedZhPersonas.length} nhân vật — sắp xếp đúng vùng trước):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {orderedZhPersonas.map((vp) => {
                    const active = activeZhPersona.id === vp.id;
                    return (
                      <div
                        key={vp.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          const next = applyPatch({
                            zhPersona: vp.id,
                            zhRegion: vp.region,
                            zhPitch: vp.pitch,
                            zhBreathPauseMs: vp.breathPauseMs,
                            zhVoiceURI: ''
                          });
                          playChinesePreview(vp.signatureLine, next, 'natural');
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.currentTarget.click(); }}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${active ? 'bg-gradient-to-br from-amber-950/80 to-rose-950/60 border-amber-400 shadow-lg' : 'bg-slate-900/80 border-white/10 hover:border-amber-400/50 text-slate-300'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="text-2xl shrink-0">{vp.icon}</span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs sm:text-sm font-black text-white">{vp.title}</span>
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/35 text-[8.5px] font-black">
                                  {vp.region}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{vp.desc}</div>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {(vp.traitTags || []).map((tag) => (
                                  <span key={tag} className="px-1.5 py-0.5 rounded-md bg-black/35 border border-white/10 text-[9px] text-amber-200 font-bold">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <PersonaStudioDnaBadge persona={vp} />
                            </div>
                          </div>
                          {active && <Check className="h-4 w-4 text-amber-400 stroke-[3] shrink-0" />}
                        </div>
                        <ProsodyMeters meters={vp.meters} accentColor={vp.gender === 'male' ? 'bg-amber-400' : 'bg-rose-400'} />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Tinh chỉnh tốc độ, pitch & chế độ học */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-amber-300 uppercase flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>3. Tinh Chỉnh Giọng Tiếng Trung:</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Tốc độ đọc</span>
                      <span className="font-mono-code font-black text-rose-300">{Number(settings.zhRate ?? 0.9).toFixed(2)}x</span>
                    </div>
                    <input
                      type="range" min="0.45" max="1.45" step="0.05"
                      value={settings.zhRate ?? 0.9}
                      onChange={(e) => updateSetting('zhRate', parseFloat(e.target.value))}
                      className="w-full accent-rose-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1">
                      {QUICK_RATES_ZH.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updateSetting('zhRate', r)}
                          className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono-code font-black border cursor-pointer ${Math.abs((settings.zhRate ?? 0.9) - r) < 0.03 ? 'bg-rose-500 text-white border-rose-300' : 'bg-slate-950 text-slate-300 border-slate-800'
                            }`}
                        >
                          {r.toFixed(2)}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Cao độ (Pitch)</span>
                      <span className="font-mono-code font-black text-amber-200">{Number(settings.zhPitch ?? 1.03).toFixed(2)}</span>
                    </div>
                    <input
                      type="range" min="0.72" max="1.26" step="0.02"
                      value={settings.zhPitch ?? 1.03}
                      onChange={(e) => updateSetting('zhPitch', parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Nghỉ hơi giữa dấu phẩy/chấm</span>
                      <span className="font-mono-code font-black text-cyan-200">{Math.round(settings.zhBreathPauseMs ?? 155)} ms</span>
                    </div>
                    <input
                      type="range" min="70" max="340" step="10"
                      value={settings.zhBreathPauseMs ?? 155}
                      onChange={(e) => updateSetting('zhBreathPauseMs', parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSetting('zhSmartPitch', !(settings.zhSmartPitch !== false))}
                    className={`w-full p-2 rounded-xl border flex items-center justify-between text-[10.5px] cursor-pointer ${settings.zhSmartPitch !== false ? 'bg-amber-500/20 border-amber-400/60 text-amber-100 font-bold' : 'bg-slate-950/60 border-white/10 text-slate-400'
                      }`}
                  >
                    <span>Tự hạ/nâng tông khi máy thiếu đúng giới tính</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/35 text-[9px] font-black">{settings.zhSmartPitch !== false ? 'BẬT' : 'TẮT'}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-2">
                  <div className="text-[11px] font-black text-cyan-300 uppercase flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>4. Chế Độ Đọc &amp; Âm Lượng:</span>
                  </div>
                  <div className="space-y-1 pb-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Âm lượng tiếng Trung</span>
                      <span className="font-mono-code font-black text-emerald-300">{Math.round((settings.zhVolume ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.zhVolume ?? 1}
                      onChange={(e) => updateSetting('zhVolume', parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  {Object.values(CHINESE_READING_MODES).map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => updateSetting('zhMode', rm.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-start gap-2 cursor-pointer transition ${(settings.zhMode || 'natural') === rm.id ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-slate-950/60 border-white/5 text-slate-300'
                        }`}
                    >
                      <span className="text-base">{rm.icon}</span>
                      <div>
                        <div className="text-[11px] font-black">{rm.title}</div>
                        <div className="text-[9.5px] text-slate-400">{rm.desc}</div>
                      </div>
                    </button>
                  ))}
                  <div className="pt-1.5 border-t border-white/10 space-y-1">
                    <div className="text-[10px] font-black text-amber-200">Nguồn phát tiếng Trung (Studio Cloud DSP):</div>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'auto', label: '✨ Tự động', title: 'Ưu tiên Edge Neural, tự nâng lên Cloud Studio DSP khi máy thiếu giọng' },
                        { id: 'cloud_hd', label: '☁️ Cloud DSP', title: 'Luôn chạy Cloud Trung + WSOLA Vocal-Tract & 7 tầng Studio Mastering' },
                        { id: 'browser', label: '🧠 Máy', title: 'Chỉ dùng Web Speech API trên máy' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.title}
                          onClick={() => {
                            const next = applyPatch({ zhEngine: opt.id });
                            playChinesePreview(activeZhPersona.signatureLine, next, 'natural');
                          }}
                          className={`py-1.5 px-1 rounded-xl border text-[9.5px] font-black cursor-pointer transition ${(settings.zhEngine || 'auto') === opt.id ? 'bg-rose-500/25 border-rose-400 text-rose-100' : 'bg-slate-950 border-white/10 text-slate-400'}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Thử giọng & So sánh 2 vai */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-rose-950/35 to-slate-950 border border-rose-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-rose-200 uppercase flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-amber-300" />
                    5. Nghe Thử &amp; So Sánh 2 Người:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const other = getContrastingChinesePersona(activeZhPersona.id, activeZhRegion.id);
                      const phrase = String(zhTestInput || CHINESE_SAMPLE_PHRASES[0].zh).trim();
                      speakSpeakerSequence([
                        { label: `${activeZhPersona.icon} ${activeZhPersona.title}`, text: phrase, options: { lang: 'zh', zhRegion: activeZhPersona.region, zhPersona: activeZhPersona.id, pitch: activeZhPersona.pitch, zhVoiceURI: '' } },
                        { label: `${other.icon} ${other.title}`, text: phrase, options: { lang: 'zh', zhRegion: other.region, zhPersona: other.id, pitch: other.pitch, zhVoiceURI: '' } }
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/45 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🎭 So Sánh 2 Người
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHINESE_SAMPLE_PHRASES.map((sp) => (
                    <button
                      key={sp.zh}
                      type="button"
                      onClick={() => {
                        setZhTestInput(sp.zh);
                        playChinesePreview(sp.zh, null, 'natural');
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${zhTestInput === sp.zh ? 'bg-rose-600 border-white text-white' : 'bg-slate-900 border-white/10 text-slate-200 hover:border-rose-400/50'
                        }`}
                      title={`${sp.pinyin} — ${sp.vi}`}
                    >
                      {sp.icon} {sp.zh}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={zhTestInput}
                  onChange={(e) => setZhTestInput(e.target.value)}
                  placeholder="Nhập chữ Hán hoặc câu tiếng Trung..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-bold focus:outline-none focus:border-rose-400 resize-none select-text"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => playChinesePreview(zhTestInput, null, 'char_by_char')} className="px-3 py-2 rounded-xl bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-400/40 text-xs font-black cursor-pointer">
                    🧩 Từng Chữ
                  </button>
                  <button type="button" onClick={() => playChinesePreview(zhTestInput, null, 'shadowing_3x')} className="px-3 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-black cursor-pointer">
                    🔁 3 Tốc Độ
                  </button>
                  <button type="button" onClick={() => playChinesePreview(zhTestInput, null, 'natural')} className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-black shadow flex items-center gap-1.5 cursor-pointer">
                    <Play className="h-3.5 w-3.5 fill-current" /> Đọc Chuẩn
                  </button>
                </div>
                <ProsodyDiagnosticStrip
                  text={zhTestInput}
                  lang="zh"
                  region={activeZhRegion.id}
                  persona={activeZhPersona}
                  baseRate={settings.zhRate ?? 0.9}
                  basePitch={settings.zhPitch ?? activeZhPersona.pitch ?? 1.02}
                  breathPauseMs={settings.zhBreathPauseMs ?? activeZhPersona.breathPauseMs ?? 155}
                  expressive={true}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: VIETNAMESE (3 REGIONS • 6 PERSONAS • 6-TONE-SAFE)       */}
          {/* ============================================================== */}
          {studioLang === 'vi' && (
            <div className="space-y-5 animate-fadeIn">
              {viDiag && (
                <DiagnosticsBanner
                  tier={viDiag.statusTier}
                  label={viDiag.statusLabel}
                  matchedName={viDiag.matchedVoiceName}
                  badge={viDiag.badge}
                  effectivePitch={viDiag.effectivePitch}
                  smartPitchDelta={viDiag.smartPitchDelta}
                  effectiveRate={viDiag.effectiveRate}
                  breathPauseMs={viDiag.breathPauseMs}
                  recommendation={viDiag.recommendation}
                  voiceCount={viDiag.availableViVoices.length}
                  selectedURI={settings.viVoiceURI || ''}
                  voices={viDiag.availableViVoices}
                  autoOptionLabel="✨ Tự động chọn giọng vi-VN tốt nhất (Ưu tiên Edge NamMinh / HoaiMy Neural)"
                  onSelectURI={(uri) => {
                    const next = applyPatch({ viVoiceURI: uri });
                    playVietnamesePreview(activeViPersona.signatureLine, next, 'natural');
                  }}
                  onRescan={rescanVoices}
                  focusBorder="focus:border-emerald-400"
                />
              )}

              {/* 1. Chọn Vùng Miền Tiếng Việt */}
              <div className="space-y-2.5">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  1. Chọn Vùng Miền &amp; Chuẩn Ngữ Âm 6 Thanh Điệu:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.values(VIETNAMESE_REGIONS).map((reg) => {
                    const selected = activeViRegion.id === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          const nextPersonaId = VIETNAMESE_VOICE_PERSONAS[reg.defaultPersonaId] ? reg.defaultPersonaId : 'hn_minh_duc';
                          const pObj = VIETNAMESE_VOICE_PERSONAS[nextPersonaId];
                          const next = applyPatch({
                            viRegion: reg.id,
                            viPersona: nextPersonaId,
                            viPitch: pObj.pitch,
                            viWarmth: pObj.warmth,
                            viBreathPauseMs: pObj.breathPauseMs
                          });
                          playVietnamesePreview(pObj.signatureLine, next, 'natural');
                        }}
                        className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${selected
                          ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
                          : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-emerald-400/40'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-lg leading-none">{reg.flag}</span>
                          {selected && <Check className="h-3.5 w-3.5 text-emerald-300" />}
                        </div>
                        <div className="text-xs font-black mt-1.5">{reg.shortName}</div>
                        <div className="text-[9.5px] text-slate-400 leading-snug mt-0.5 line-clamp-2">{reg.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-slate-950/75 border border-emerald-500/25 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
                  <div><span className="font-black text-emerald-300">Thanh điệu:</span> <span className="text-slate-200">{activeViRegion.phonology.tones}</span></div>
                  <div><span className="font-black text-amber-300">Phụ âm đầu:</span> <span className="text-slate-200">{activeViRegion.phonology.initials}</span></div>
                  <div><span className="font-black text-cyan-300">Đọc số &amp; tiền tệ:</span> <span className="text-slate-200">{activeViRegion.phonology.lexicon}</span></div>
                  <div><span className="font-black text-pink-300">Nhịp &amp; ngữ điệu:</span> <span className="text-slate-200">{activeViRegion.phonology.cadence}</span></div>
                  <div className="sm:col-span-2 pt-1 border-t border-white/10 text-slate-300 italic">
                    Ví dụ chuẩn: {activeViRegion.phonology.sampleNote}
                  </div>
                </div>
              </div>

              {/* 2. Chọn Nhân Vật Tiếng Việt */}
              <div className="space-y-2.5">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-amber-300" />
                  2. Chọn Giọng Người Đọc ({orderedViPersonas.length} nhân vật — mặc định Trai Hà Nội Trầm Ấm):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {orderedViPersonas.map((vp) => {
                    const selected = activeViPersona.id === vp.id;
                    return (
                      <div
                        key={vp.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          const next = applyPatch({
                            viRegion: vp.region,
                            viPersona: vp.id,
                            viPitch: vp.pitch,
                            viWarmth: vp.warmth,
                            viBreathPauseMs: vp.breathPauseMs
                          });
                          playVietnamesePreview(vp.signatureLine, next, 'natural');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            const next = applyPatch({
                              viRegion: vp.region,
                              viPersona: vp.id,
                              viPitch: vp.pitch,
                              viWarmth: vp.warmth,
                              viBreathPauseMs: vp.breathPauseMs
                            });
                            playVietnamesePreview(vp.signatureLine, next, 'natural');
                          }
                        }}
                        className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${selected
                          ? 'bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-amber-500/15 border-emerald-400 text-white shadow-lg'
                          : 'bg-slate-900/75 border-white/10 text-slate-300 hover:border-emerald-400/40'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0">{vp.icon}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white truncate">{vp.title}</div>
                              <div className="flex items-center gap-1 flex-wrap mt-0.5">
                                <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase ${vp.gender === 'male' ? 'bg-amber-500/25 text-amber-200' : 'bg-pink-500/25 text-pink-200'}`}>
                                  {vp.gender === 'male' ? 'Nam' : 'Nữ'}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 text-[8.5px] font-bold">
                                  {vp.badge}
                                </span>
                              </div>
                            </div>
                          </div>
                          {selected && <Check className="h-4 w-4 text-emerald-300 shrink-0" />}
                        </div>
                        <p className="text-[10px] text-slate-300/90 leading-snug mt-2">{vp.desc}</p>
                        <PersonaStudioDnaBadge persona={vp} />
                        <ProsodyMeters meters={vp.meters} accentColor={vp.gender === 'male' ? 'bg-amber-400' : 'bg-emerald-400'} />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Tinh chỉnh tốc độ, pitch, nghỉ hơi & chế độ đọc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-emerald-300 uppercase flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>3. Tinh Chỉnh Giọng Tiếng Việt:</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Tốc độ đọc</span>
                      <span className="font-mono-code font-black text-emerald-300">{Number(settings.viRate ?? 0.92).toFixed(2)}x</span>
                    </div>
                    <input
                      type="range" min="0.5" max="1.45" step="0.05"
                      value={settings.viRate ?? 0.92}
                      onChange={(e) => updateSetting('viRate', parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1">
                      {QUICK_RATES_VI.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updateSetting('viRate', r)}
                          className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono-code font-black border cursor-pointer ${Math.abs((settings.viRate ?? 0.92) - r) < 0.03 ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-slate-950 text-slate-300 border-slate-800'
                            }`}
                        >
                          {r.toFixed(2)}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Cao độ (Khóa chuẩn 6 thanh)</span>
                      <span className="font-mono-code font-black text-amber-200">{Number(settings.viPitch ?? 0.98).toFixed(2)}</span>
                    </div>
                    <input
                      type="range" min="0.92" max="1.08" step="0.01"
                      value={Math.max(0.92, Math.min(1.08, Number(settings.viPitch ?? 0.98)))}
                      onChange={(e) => updateSetting('viPitch', parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="text-[9px] text-slate-400">Giữ trong 0.92–1.08 để không méo dấu Hỏi/Ngã/Sắc/Nặng.</div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Nghỉ hơi giữa dấu câu</span>
                      <span className="font-mono-code font-black text-cyan-200">{Math.round(settings.viBreathPauseMs ?? 215)} ms</span>
                    </div>
                    <input
                      type="range" min="90" max="360" step="10"
                      value={settings.viBreathPauseMs ?? 215}
                      onChange={(e) => updateSetting('viBreathPauseMs', parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Độ trầm ấm cuối câu</span>
                      <span className="font-mono-code font-black text-pink-200">{Math.round((settings.viWarmth ?? 0.9) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.viWarmth ?? 0.9}
                      onChange={(e) => updateSetting('viWarmth', parseFloat(e.target.value))}
                      className="w-full accent-pink-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSetting('viSmartPitch', !(settings.viSmartPitch !== false))}
                    className={`w-full p-2 rounded-xl border flex items-center justify-between text-[10.5px] cursor-pointer ${settings.viSmartPitch !== false ? 'bg-amber-500/20 border-amber-400/60 text-amber-100 font-bold' : 'bg-slate-950/60 border-white/10 text-slate-400'
                      }`}
                  >
                    <span>Tự hạ/nâng tông khi thiếu giọng đúng giới tính</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/35 text-[9px] font-black">{settings.viSmartPitch !== false ? 'BẬT' : 'TẮT'}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-2">
                  <div className="text-[11px] font-black text-cyan-300 uppercase flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>4. Chế Độ Đọc &amp; Âm Lượng:</span>
                  </div>
                  <div className="space-y-1 pb-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Âm lượng tiếng Việt</span>
                      <span className="font-mono-code font-black text-emerald-300">{Math.round((settings.viVolume ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.viVolume ?? 1}
                      onChange={(e) => updateSetting('viVolume', parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  {Object.values(VIETNAMESE_READING_MODES).map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => updateSetting('viMode', rm.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-start gap-2 cursor-pointer transition ${(settings.viMode || 'natural') === rm.id ? 'bg-emerald-500/20 border-emerald-400 text-white' : 'bg-slate-950/60 border-white/5 text-slate-300'
                        }`}
                    >
                      <span className="text-base">{rm.icon}</span>
                      <div>
                        <div className="text-[11px] font-black">{rm.title}</div>
                        <div className="text-[9.5px] text-slate-400">{rm.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Thử giọng, chuẩn hóa ngữ âm & So sánh 2 vai */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-emerald-950/35 to-slate-950 border border-emerald-500/40 space-y-3">
                {/* Nguồn phát tiếng Việt (tự động Cloud → Edge → AI Việt Offline MMS-TTS 0 API key!) */}
                <div className="rounded-xl bg-slate-950/85 border border-cyan-500/35 p-3 space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-black text-cyan-200 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      <span>Nguồn phát tiếng Việt (0 giọng Anh giả!):</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[
                        { id: 'auto', label: 'Tự động thông minh' },
                        { id: 'local_ai', label: 'AI Việt Offline (MMS-TTS)' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateSetting('viEngine', opt.id)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition ${(settings.viEngine || 'auto') === opt.id ? 'bg-cyan-400 text-slate-950 border-cyan-200' : 'bg-slate-900 text-slate-300 border-white/10 hover:border-cyan-400/40'}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(viDiag && !viDiag.matchedVoiceName) && (
                    <div className="text-[10.5px] text-emerald-100 leading-snug">
                      Chrome trên máy chưa có giọng <code>vi-VN</code> — khi bấm <strong>Nghe</strong>, web sẽ <strong>tự tải 1 lần AI giọng Việt miễn phí (MMS-TTS, 36.6 MB, 0 API key)</strong> và lưu vĩnh viễn trong trình duyệt để phát tiếng Việt thật 100%!
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {!viAiStatus.ready && (
                      <button
                        type="button"
                        disabled={viAiStatus.status === 'downloading' || viAiStatus.status === 'loading_runtime' || viAiStatus.status === 'compiling'}
                        onClick={() => {
                          preloadVietnameseLocalAi().then(() => {
                            addToast?.('✅ Đã tải xong AI giọng Việt MMS-TTS! Bấm Nghe để trải nghiệm ngay.', 'success');
                          }).catch((err) => {
                            addToast?.(`⚠️ Không tải được AI giọng Việt: ${err?.message || 'Lỗi mạng'}`, 'error');
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-slate-950 font-black text-[10.5px] cursor-pointer"
                      >
                        {viAiStatus.status === 'downloading' ? `⏳ Đang tải ${viAiStatus.percent}%...` : '⚡ Tải Trước AI Giọng Việt (36.6 MB)'}
                      </button>
                    )}
                    {viAiStatus.ready && (
                      <span className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-black text-[10px]">
                        ✅ AI Việt MMS-TTS đã sẵn sàng offline
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        try { navigator.clipboard?.writeText(window.location.href); addToast?.('📋 Đã sao chép link — dán vào Microsoft Edge để nghe NamMinh & Hoài My Neural (0 MB tải)!', 'success'); } catch {}
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-400/90 hover:bg-amber-300 text-slate-950 font-black text-[10.5px] cursor-pointer"
                    >
                      📋 Chép link mở bằng Edge (Nam Minh / Hoài My)
                    </button>
                  </div>
                  {(viAiStatus.status === 'loading_runtime' || viAiStatus.status === 'downloading' || viAiStatus.status === 'compiling' || viAiStatus.status === 'synthesizing' || viAiStatus.status === 'error') && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-300">
                        <span>{viAiStatus.message}</span>
                        {viAiStatus.percent > 0 && <span className="font-mono-code font-bold text-cyan-300">{viAiStatus.percent}%</span>}
                      </div>
                      {viAiStatus.status !== 'error' && (
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style={{ width: `${Math.max(8, Math.min(100, viAiStatus.percent || 15))}%` }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {viBlockedNotice && (
                  <div className="rounded-xl bg-rose-950/60 border border-rose-400/50 p-2.5 text-[10.5px] text-rose-100">
                    <strong className="text-amber-300">Không thể kết nối tải AI giọng Việt</strong> — hãy kiểm tra kết nối mạng (Hugging Face CDN), hoặc bấm <strong>Chép link mở bằng Edge</strong> để nghe giọng Nam Minh Neural ngay lập tức.
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-emerald-200 uppercase flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-amber-300" />
                    5. Nghe Thử, Chuẩn Hóa Ngữ Âm &amp; So Sánh 2 Người:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const other = getContrastingVietnamesePersona(activeViPersona.id, activeViRegion.id);
                      const phrase = String(viTestInput || VIETNAMESE_SAMPLE_PHRASES[0].vi).trim();
                      speakSpeakerSequence([
                        { label: `${activeViPersona.icon} ${activeViPersona.title}`, text: phrase, options: { lang: 'vi', viRegion: activeViPersona.region, viPersona: activeViPersona.id, pitch: activeViPersona.pitch, viVoiceURI: '' } },
                        { label: `${other.icon} ${other.title}`, text: phrase, options: { lang: 'vi', viRegion: other.region, viPersona: other.id, pitch: other.pitch, viVoiceURI: '' } }
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/45 text-[10.5px] font-black cursor-pointer transition"
                  >
                    🎭 So Sánh 2 Người
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {VIETNAMESE_SAMPLE_PHRASES.map((sp) => (
                    <button
                      key={sp.vi}
                      type="button"
                      onClick={() => {
                        setViTestInput(sp.vi);
                        playVietnamesePreview(sp.vi, null, 'natural');
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${viTestInput === sp.vi ? 'bg-emerald-500 border-white text-slate-950' : 'bg-slate-900 border-white/10 text-slate-200 hover:border-emerald-400/50'
                        }`}
                      title={sp.vi}
                    >
                      {sp.icon} {sp.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={viTestInput}
                  onChange={(e) => setViTestInput(e.target.value)}
                  placeholder="Nhập câu tiếng Việt bất kỳ (có thể kèm ngày tháng, 50.000đ, 25°C, TP.HCM, câu hỏi...)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-400 resize-none select-text"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  {(() => {
                    const isViAiBusy = ['loading_runtime', 'downloading', 'compiling', 'synthesizing'].includes(viAiStatus.status);
                    const viBusyLabel = viAiStatus.status === 'downloading'
                      ? `⏳ Đang tải ${viAiStatus.percent || 10}%...`
                      : viAiStatus.status === 'compiling'
                        ? '⏳ Đang khởi tạo AI...'
                        : viAiStatus.status === 'loading_runtime'
                          ? '⏳ Đang nạp WASM...'
                          : '⏳ Đang tạo giọng...';
                    return (
                      <>
                        {isSpeaking && (
                          <button type="button" onClick={() => stopSpeaking()} className="px-3 py-2 rounded-xl bg-rose-600/80 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                            <Square className="h-3 w-3 fill-current" /> Dừng
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isViAiBusy}
                          onClick={() => playVietnamesePreview(viTestInput, null, 'slow_clear')}
                          className="px-3 py-2 rounded-xl bg-cyan-600/30 hover:bg-cyan-600 disabled:opacity-60 disabled:cursor-wait text-cyan-200 hover:text-white border border-cyan-400/40 text-xs font-black cursor-pointer"
                        >
                          {isViAiBusy ? viBusyLabel : '🐢 Chậm Rõ Âm'}
                        </button>
                        <button
                          type="button"
                          disabled={isViAiBusy}
                          onClick={() => playVietnamesePreview(viTestInput, null, 'explain')}
                          className="px-3 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 disabled:opacity-60 disabled:cursor-wait text-purple-200 hover:text-white border border-purple-400/40 text-xs font-black cursor-pointer"
                        >
                          {isViAiBusy ? viBusyLabel : '📚 Giảng Giải'}
                        </button>
                        <button
                          type="button"
                          disabled={isViAiBusy}
                          onClick={() => playVietnamesePreview(viTestInput, null, 'natural')}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 disabled:opacity-75 disabled:cursor-wait text-slate-950 text-xs font-black shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          {isViAiBusy ? (
                            <span>{viBusyLabel}</span>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" />
                              <span>Nghe {activeViPersona.shortTitle}</span>
                            </>
                          )}
                        </button>
                      </>
                    );
                  })()}
                </div>
                {['loading_runtime', 'downloading', 'compiling', 'synthesizing', 'error'].includes(viAiStatus.status) && (
                  <div className="rounded-xl bg-slate-950/90 border border-cyan-500/30 px-3 py-2 space-y-1">
                    <div className="flex justify-between gap-2 text-[10.5px] text-cyan-100">
                      <span>{viAiStatus.message}</span>
                      {viAiStatus.percent > 0 && <span className="font-mono-code font-bold text-cyan-300 shrink-0">{viAiStatus.percent}%</span>}
                    </div>
                    {viAiStatus.status !== 'error' && (
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style={{ width: `${Math.max(8, Math.min(100, viAiStatus.percent || 15))}%` }} />
                      </div>
                    )}
                  </div>
                )}
                <ProsodyDiagnosticStrip
                  text={viTestInput}
                  lang="vi"
                  region={activeViRegion.id}
                  persona={activeViPersona}
                  baseRate={settings.viRate ?? 0.92}
                  basePitch={settings.viPitch ?? activeViPersona.pitch ?? 0.9}
                  warmth={settings.viWarmth ?? activeViPersona.warmth ?? 0.9}
                  breathPauseMs={settings.viBreathPauseMs ?? activeViPersona.breathPauseMs ?? 215}
                  expressive={true}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: MIXER PRO • 7-STAGE BROADCAST MASTERING CONSOLE         */}
          {/* ============================================================== */}
          {studioLang === 'mixer' && (
            <div data-studio-mixer-console="true" className="space-y-5 animate-fadeIn">
              {/* Live 24-Band Spectrum Analyzer + Signal Chain Banner */}
              <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 border border-cyan-400/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                      <Headphones className="h-4 w-4 text-cyan-300" />
                      <span>Bàn Mastering Phòng Thu 7 Tầng (Real-Time Web Audio DSP)</span>
                    </div>
                    <p className="text-[10.5px] text-slate-300 mt-0.5">
                      Chỉnh trực tiếp EQ, khử chói âm gió /s/, nén phát thanh &amp; không gian phòng thu — áp dụng tức thì cả khi giọng đang đọc!
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => playEnglishPreview(activeEnPersona.signatureLine)}
                      className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-[10.5px] font-black cursor-pointer transition"
                    >
                      ▶ Thử Anh
                    </button>
                    <button
                      type="button"
                      onClick={() => playChinesePreview(activeZhPersona.signatureLine, null, 'natural')}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-400 text-rose-200 hover:text-slate-950 border border-rose-400/45 text-[10.5px] font-black cursor-pointer transition"
                    >
                      ▶ Thử Trung
                    </button>
                    <button
                      type="button"
                      onClick={() => playVietnamesePreview(activeViPersona.signatureLine, null, 'natural')}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[10.5px] font-black cursor-pointer transition"
                    >
                      ▶ Thử Việt
                    </button>
                  </div>
                </div>

                <LiveStudioSpectrumMeter isSpeaking={isSpeaking} compact={false} />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {masteringInfo.chainTags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-lg bg-slate-900 border border-cyan-400/25 text-[9.5px] font-mono-code font-bold text-cyan-200">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-amber-200">
                    {masteringInfo.preset.micModel}
                  </span>
                </div>
              </div>

              {/* 1. 6 Broadcast Mastering Presets */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  1. Chọn Cấu Hình Phòng Thu Chuyên Nghiệp (1 Chạm):
                </label>
                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.values(STUDIO_MASTERING_PRESETS).map((pr) => {
                    const selected = !settings.studioBypass && (settings.studioPreset || 'pure_raw') === pr.id;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => applyMasteringPreset(pr.id, true)}
                        className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer space-y-1.5 ${
                          selected
                            ? 'bg-gradient-to-br from-amber-500/20 via-indigo-950/75 to-cyan-500/15 border-amber-400 text-white shadow-lg'
                            : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-cyan-400/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-white flex items-center gap-1.5">
                            <span className="text-base">{pr.icon}</span>
                            <span>{pr.title}</span>
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-black ${selected ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                            {pr.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300/90 leading-snug">{pr.desc}</p>
                        <div className="text-[9px] font-mono-code text-cyan-300/90 pt-1 border-t border-white/10">
                          {pr.micModel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Precision 6-Fader Mastering EQ & Dynamics Rack */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-cyan-300 uppercase flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>2. Bàn EQ 3 Dải Phòng Thu (160Hz • 3.1kHz • 9.8kHz):</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Độ trầm ấm ngực (Bass 160 Hz)</span>
                      <span className="font-mono-code font-black text-amber-200">
                        {Number(settings.studioBassDb ?? 2.5) >= 0 ? '+' : ''}{Number(settings.studioBassDb ?? 2.5).toFixed(1)} dB
                      </span>
                    </div>
                    <input
                      type="range" min="-6" max="6" step="0.5"
                      value={settings.studioBassDb ?? 2.5}
                      onChange={(e) => applyPatch({ studioBassDb: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Độ sắc nét phụ âm (Presence 3.1 kHz)</span>
                      <span className="font-mono-code font-black text-cyan-200">
                        {Number(settings.studioPresenceDb ?? 2.4) >= 0 ? '+' : ''}{Number(settings.studioPresenceDb ?? 2.4).toFixed(1)} dB
                      </span>
                    </div>
                    <input
                      type="range" min="-4" max="6" step="0.5"
                      value={settings.studioPresenceDb ?? 2.4}
                      onChange={(e) => applyPatch({ studioPresenceDb: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Độ sáng thoáng micro (Air 9.8 kHz)</span>
                      <span className="font-mono-code font-black text-pink-200">
                        {Number(settings.studioAirDb ?? 1.4) >= 0 ? '+' : ''}{Number(settings.studioAirDb ?? 1.4).toFixed(1)} dB
                      </span>
                    </div>
                    <input
                      type="range" min="-4" max="5" step="0.5"
                      value={settings.studioAirDb ?? 1.4}
                      onChange={(e) => applyPatch({ studioAirDb: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-pink-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-emerald-300 uppercase flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>3. Khử Chói, Nén Phát Thanh &amp; Không Gian Phòng Thu:</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Khử chói âm gió /s/ /sh/ (De-Esser 7.2 kHz)</span>
                      <span className="font-mono-code font-black text-rose-200">{Math.round((settings.studioDeEsser ?? 0.45) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.studioDeEsser ?? 0.45}
                      onChange={(e) => applyPatch({ studioDeEsser: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-rose-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Nén động lực đều tiếng (Broadcast Comp)</span>
                      <span className="font-mono-code font-black text-emerald-200">{Math.round((settings.studioCompression ?? 0.65) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.05"
                      value={settings.studioCompression ?? 0.65}
                      onChange={(e) => applyPatch({ studioCompression: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold">Không gian phòng thu tiêu âm (Velvet Room)</span>
                      <span className="font-mono-code font-black text-indigo-200">{Math.round((settings.studioRoomAmbience ?? 0.08) * 100)}%</span>
                    </div>
                    <input
                      type="range" min="0" max="0.35" step="0.01"
                      value={settings.studioRoomAmbience ?? 0.08}
                      onChange={(e) => applyPatch({ studioRoomAmbience: parseFloat(e.target.value), studioBypass: false })}
                      className="w-full accent-indigo-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => applyPatch({ strictFinishBeforeSwitch: !(settings.strictFinishBeforeSwitch !== false) })}
                      className={`p-2 rounded-xl border flex items-center justify-between text-[10px] cursor-pointer ${
                        settings.strictFinishBeforeSwitch !== false
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-100 font-bold'
                          : 'bg-slate-950/70 border-white/10 text-slate-400'
                      }`}
                      title="Bắt buộc đọc xong 100% câu hiện tại rồi mới tự chuyển sang câu/trang kế tiếp"
                    >
                      <span>Đọc hết mới chuyển</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/40 text-[8.5px] font-black">
                        {settings.strictFinishBeforeSwitch !== false ? 'BẬT' : 'TẮT'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPatch({ studioClarityBoost: !(settings.studioClarityBoost !== false) })}
                      className={`p-2 rounded-xl border flex items-center justify-between text-[10px] cursor-pointer ${
                        settings.studioClarityBoost !== false
                          ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100 font-bold'
                          : 'bg-slate-950/70 border-white/10 text-slate-400'
                      }`}
                    >
                      <span>Lọc ù 75Hz + Limiter</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/40 text-[8.5px] font-black">
                        {settings.studioClarityBoost !== false ? 'BẬT' : 'TẮT'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPatch({ syncGlobalSpeech: !(settings.syncGlobalSpeech !== false) })}
                      className={`p-2 rounded-xl border flex items-center justify-between text-[10px] cursor-pointer ${
                        settings.syncGlobalSpeech !== false
                          ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-100 font-bold'
                          : 'bg-slate-950/70 border-white/10 text-slate-400'
                      }`}
                    >
                      <span>Đồng bộ 3 ngôn ngữ</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/40 text-[8.5px] font-black">
                        {settings.syncGlobalSpeech !== false ? 'BẬT' : 'TẮT'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Studio Multi-Speaker Broadcast Audition Deck */}
              <div className="p-4 rounded-2xl bg-slate-900/85 border border-indigo-400/35 space-y-2.5">
                <div className="text-xs font-black text-indigo-200 uppercase flex items-center gap-1.5">
                  <Radio className="h-4 w-4 text-pink-400" />
                  <span>4. Đài Thử Giọng Đa Diễn Viên (Kiểm Chứng Mastering Thực Tế):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STUDIO_AUDITION_SCRIPTS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        speakSpeakerSequence(
                          sc.turns.map((t) => ({
                            ...t,
                            options: {
                              ...t.options,
                              mode: settings.mode,
                              zhEngine: settings.zhEngine || 'auto',
                              rate: t.options.lang === 'en' ? settings.rate : t.options.lang === 'zh' ? settings.zhRate : settings.viRate
                            }
                          }))
                        );
                      }}
                      className="p-3 rounded-xl bg-slate-950/85 hover:bg-slate-800/90 border border-white/10 hover:border-cyan-400/50 text-left transition cursor-pointer flex items-start gap-2.5"
                    >
                      <span className="text-xl shrink-0">{sc.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11.5px] font-black text-white truncate">{sc.title}</div>
                        <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{sc.desc}</div>
                      </div>
                      <Play className="h-3.5 w-3.5 text-cyan-300 fill-current shrink-0 mt-1" />
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Custom Saved Studio Profiles (up to 6 personal presets) */}
              <div className="p-4 rounded-2xl bg-slate-900/85 border border-amber-400/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black text-amber-200 uppercase flex items-center gap-1.5">
                    <Save className="h-4 w-4 text-amber-300" />
                    <span>5. Kho Hồ Sơ Phòng Thu Riêng ({customProfiles.length}/6):</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Lưu trọn bộ giọng Anh + Trung + Việt + Mixer</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    maxLength={36}
                    value={profileNameInput}
                    onChange={(e) => setProfileNameInput(e.target.value)}
                    placeholder="VD: IELTS Anh-Anh, HSK 4 Rõ Âm, Kể Truyện Đêm..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = profileNameInput.trim();
                      if (!clean) {
                        addToast?.('⚠️ Hãy đặt tên cho hồ sơ phòng thu trước khi lưu.', 'warning');
                        return;
                      }
                      const updated = saveCustomStudioProfile(clean, settings);
                      setCustomProfiles(updated);
                      setProfileNameInput('');
                      addToast?.(`💾 Đã lưu hồ sơ phòng thu "${clean}"!`, 'success');
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black cursor-pointer shrink-0 flex items-center justify-center gap-1.5"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Lưu Hồ Sơ Hiện Tại</span>
                  </button>
                </div>

                {customProfiles.length > 0 && (
                  <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {customProfiles.map((prof) => {
                      const pr = STUDIO_MASTERING_PRESETS[prof.preset] || STUDIO_MASTERING_PRESETS.podcast_warm;
                      return (
                        <div
                          key={prof.id}
                          className="p-2.5 rounded-xl bg-slate-950/90 border border-white/10 flex items-center justify-between gap-2"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const loaded = saveVoiceSettings(prof.settings);
                              setSettings(loaded);
                              addToast?.(`🎚️ Đã nạp hồ sơ phòng thu "${prof.name}"!`, 'success');
                            }}
                            className="min-w-0 flex-1 text-left cursor-pointer group"
                          >
                            <div className="text-[11px] font-black text-white group-hover:text-amber-300 truncate">
                              {pr.icon} {prof.name}
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {pr.shortTitle} • {prof.settings?.rate || 0.92}x
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomProfiles(deleteCustomStudioProfile(prof.id))}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white cursor-pointer shrink-0 transition"
                            title="Xóa hồ sơ này"
                            aria-label={`Xóa hồ sơ ${prof.name}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ================= FOOTER ================= */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-4 border-t border-white/10 bg-slate-900/95 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Mặc Định</span>
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <button type="button" onClick={onClose} className="px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 cursor-pointer">
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveAndApply}
              className="px-4 sm:px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <BookmarkCheck className="h-4 w-4" />
              <span>Lưu &amp; Áp Dụng Toàn Hệ Thống</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') return createPortal(modalContent, document.body);
  return modalContent;
}

export default NativeVoiceStudioModal;
