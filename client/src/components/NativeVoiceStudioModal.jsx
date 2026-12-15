import { useState, useEffect, useMemo } from 'react';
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
  Mic,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw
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
  speakChineseDialogue,
  speakVietnamese,
  getAvailableChineseVoices,
  getVietnameseVoiceDiagnostics,
  SPEED_PRESETS,
  VOLUME_PRESETS,
  ACCENT_PROFILES,
  VOICE_PERSONAS,
  SAMPLE_TEST_WORDS,
  CHINESE_REGIONS,
  CHINESE_VOICE_PERSONAS,
  CHINESE_READING_MODES,
  CHINESE_SAMPLE_PHRASES,
  VIETNAMESE_VOICE_PERSONAS,
  VIETNAMESE_READING_MODES,
  VIETNAMESE_SAMPLE_PHRASES
} from '../services/nativeSpeechEngine.js';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';

const VI_QUICK_RATES = [0.75, 0.85, 0.9, 1.0, 1.15];

export function NativeVoiceStudioModal({ isOpen, onClose, addToast, initialLangTab = 'en' }) {
  const [studioLang, setStudioLang] = useState(initialLangTab); // 'en' | 'zh' | 'vi'
  const [settings, setSettings] = useState(getVoiceSettings);
  const [testInput, setTestInput] = useState('butterfly');
  const [zhTestInput, setZhTestInput] = useState('你好！很高兴认识你！');
  const [viTestInput, setViTestInput] = useState(VIETNAMESE_SAMPLE_PHRASES[0].text);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingWord, setSpeakingWord] = useState(null);
  const [availableZhVoices, setAvailableZhVoices] = useState([]);
  const [voicesVersion, setVoicesVersion] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStudioLang(initialLangTab || 'en');
      setAvailableZhVoices(getAvailableChineseVoices());
      setVoicesVersion((v) => v + 1);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.getVoices(); } catch {}
      }
    }
  }, [isOpen, initialLangTab]);

  // Refresh available voice diagnostics when browser finishes loading voices asynchronously
  useEffect(() => {
    if (!isOpen) return;
    const handleVoicesLoaded = () => {
      setAvailableZhVoices(getAvailableChineseVoices());
      setVoicesVersion((v) => v + 1);
    };
    window.addEventListener('kids-voices-loaded', handleVoicesLoaded);
    const unsubSettings = subscribeVoiceSettings((next) => setSettings(next));
    return () => {
      window.removeEventListener('kids-voices-loaded', handleVoicesLoaded);
      unsubSettings();
    };
  }, [isOpen]);

  const viDiag = useMemo(
    () => (isOpen ? getVietnameseVoiceDiagnostics(settings) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, settings, voicesVersion]
  );

  // Load current settings when modal opens & lock body scroll
  useEffect(() => {
    if (isOpen) {
      setSettings(getVoiceSettings());
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  // Subscribe to speaking state
  useEffect(() => {
    const handleStateChange = (e) => {
      if (e.detail) {
        setIsSpeaking(e.detail.isSpeaking);
        setSpeakingWord(e.detail.word);
      }
    };
    window.addEventListener('kids-speaking-state-changed', handleStateChange);
    return () => {
      window.removeEventListener('kids-speaking-state-changed', handleStateChange);
    };
  }, []);

  if (!isOpen) return null;

  // Handle immediate update & preview
  const updateSetting = (key, val) => {
    const syncBoth = settings.syncGlobalSpeech !== false;
    if (syncBoth && (key === 'rate' || key === 'zhRate')) {
      const merged = updateMasterAudioControls({ rate: val, syncBoth: true });
      setSettings(merged);
      return;
    }
    if (syncBoth && (key === 'volume' || key === 'zhVolume' || key === 'viVolume')) {
      const merged = updateMasterAudioControls({ volume: val, lang: key === 'viVolume' ? 'vi' : 'both', syncBoth: true });
      setSettings(merged);
      return;
    }
    const next = { ...settings, [key]: val };
    setSettings(next);
    saveVoiceSettings(next);
  };

  const applySettingPatch = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveVoiceSettings(next);
    return next;
  };

  const handleTestVoice = (wordToSpeak = testInput) => {
    const target = wordToSpeak || testInput || 'butterfly';
    speakWord(target, {
      ...settings,
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingWord(target);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingWord(null);
      }
    });
  };

  const handleTestChineseVoice = (phraseToSpeak = zhTestInput, modeOverride = null) => {
    const target = String(phraseToSpeak || zhTestInput || '你好！').trim();
    const effMode = modeOverride || settings.zhMode || 'natural';
    const opts = {
      ...settings,
      zhMode: effMode,
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingWord(target);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingWord(null);
      }
    };
    if (effMode === 'char_by_char') speakChineseDetailed(target, '', opts);
    else if (effMode === 'shadowing_3x') speakChineseShadowing(target, opts);
    else speakChineseWord(target, '', { ...opts, zhMode: 'natural' });
  };

  const handleTestVietnameseVoice = (phraseToSpeak = viTestInput, overrides = null) => {
    const target = String(phraseToSpeak || viTestInput || VIETNAMESE_SAMPLE_PHRASES[0].text).trim();
    const cfg = overrides ? { ...settings, ...overrides } : settings;
    speakVietnamese(target, {
      viPersona: cfg.viPersona,
      viMode: cfg.viMode,
      viRate: cfg.viRate,
      viPitch: cfg.viPitch,
      viWarmth: cfg.viWarmth,
      viVolume: cfg.viVolume ?? cfg.volume ?? 1.0,
      viBreathPauseMs: cfg.viBreathPauseMs,
      viSmartPitch: cfg.viSmartPitch,
      viVoiceURI: cfg.viVoiceURI,
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingWord(target);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingWord(null);
      }
    });
  };

  const handleSaveAndApply = () => {
    saveVoiceSettings(settings);
    if (addToast) {
      const viPersonaTitle = (VIETNAMESE_VOICE_PERSONAS[settings.viPersona] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm).title;
      addToast(
        studioLang === 'vi'
          ? `🇻🇳 Đã lưu Giọng Tiếng Việt ${viPersonaTitle} (${Number(settings.viRate ?? 0.9).toFixed(2)}x) và tự động đồng bộ toàn thiết bị!`
          : studioLang === 'zh'
            ? `🀄 Đã lưu Giọng Tiếng Trung ${CHINESE_VOICE_PERSONAS[settings.zhPersona]?.title} (${CHINESE_REGIONS[settings.zhRegion]?.id} • ${(settings.zhRate || 0.9).toFixed(2)}x)!`
            : `🎉 Đã lưu & áp dụng Giọng Chuẩn ${ACCENT_PROFILES[settings.accent]?.name} (${settings.rate}x) cho toàn bộ hệ thống!`,
        'success'
      );
    }
    onClose();
  };

  const handleResetDefaults = () => {
    const def = { ...DEFAULT_VOICE_SETTINGS };
    setSettings(def);
    saveVoiceSettings(def);
    if (addToast) {
      addToast('🔄 Đã khôi phục cấu hình giọng đọc Anh, Trung & Việt (Anh Minh — Hà Nội Trầm Ấm)!', 'info');
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center p-2 xs:p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none overflow-y-auto"
      style={{ margin: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90dvh] min-h-0 m-auto flex flex-col rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-400/50 shadow-[0_0_60px_rgba(99,102,241,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* ================= MODAL HEADER ================= */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 sm:p-5 border-b border-white/10 bg-slate-900/95 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className={`p-2 sm:p-2.5 rounded-2xl text-white shadow-lg border border-white/20 ${
              studioLang === 'vi'
                ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600'
                : studioLang === 'zh'
                  ? 'bg-gradient-to-tr from-rose-500 via-red-500 to-amber-500'
                  : 'bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-600'
            }`}>
              <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white font-heading tracking-tight">
                  Studio Giọng Đọc Đa Ngữ Siêu Chi Tiết
                </h2>
                <span className="hidden xs:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-black uppercase">
                  Neural HD
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-indigo-200/80 font-medium">
                Anh (US/UK/AU) • Trung (HSK 3.0) • Việt (Nam Hà Nội Trầm Ấm • Podcast • Đồng bộ 1s)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-950 border border-white/10 gap-0.5">
              <button
                type="button"
                onClick={() => setStudioLang('en')}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-black cursor-pointer transition ${
                  studioLang === 'en' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                🇺🇸 Anh
              </button>
              <button
                type="button"
                onClick={() => setStudioLang('zh')}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-black cursor-pointer transition ${
                  studioLang === 'zh' ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                🇨🇳 Trung
              </button>
              <button
                type="button"
                onClick={() => setStudioLang('vi')}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-black cursor-pointer transition ${
                  studioLang === 'vi'
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-slate-950 shadow'
                    : 'text-amber-200 hover:text-white'
                }`}
              >
                🇻🇳 Việt (Hà Nội)
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer"
              title="Đóng cửa sổ"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* ================= MODAL SCROLLABLE BODY ================= */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-6 text-slate-200 custom-scrollbar overscroll-contain">

          {studioLang === 'vi' ? (
            <div className="space-y-5 animate-fadeIn">
              {/* Banner chẩn đoán giọng vi-VN thực tế trên trình duyệt */}
              {viDiag && (
                <div className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  viDiag.statusTier === 'optimal'
                    ? 'bg-emerald-950/50 border-emerald-400/50'
                    : viDiag.statusTier === 'good'
                      ? 'bg-cyan-950/45 border-cyan-400/45'
                      : 'bg-amber-950/45 border-amber-400/55'
                }`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {viDiag.statusTier === 'optimal' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : viDiag.statusTier === 'good' ? (
                        <Info className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white leading-snug">
                          {viDiag.statusLabel}
                        </div>
                        <div className="text-[10.5px] text-slate-200/90 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>
                            Bộ máy:{' '}
                            <strong className="text-amber-200">
                              {viDiag.matchedVoiceName || 'Mặc định trình duyệt (vi-VN)'}
                            </strong>
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[9.5px] font-bold">
                            {viDiag.badge}
                          </span>
                          <span className="font-mono-code text-[10px] text-cyan-200">
                            Cao độ thực phát: {viDiag.effectivePitch.toFixed(2)}
                            {viDiag.smartPitchDelta < 0 ? ` (tự hạ ${viDiag.smartPitchDelta.toFixed(2)})` : ' (giọng gốc)'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300/90 mt-1 leading-relaxed">
                          {viDiag.recommendation}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                          try { window.speechSynthesis.getVoices(); } catch {}
                        }
                        setVoicesVersion((v) => v + 1);
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer shrink-0"
                      title="Quét lại danh sách giọng trên thiết bị"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Quét lại ({viDiag.availableViVoices.length})
                    </button>
                  </div>

                  {/* Bộ chọn giọng gốc thủ công */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 pt-1 border-t border-white/10">
                    <label className="text-[10.5px] font-extrabold text-slate-200 shrink-0">
                      Nguồn giọng gốc trên máy:
                    </label>
                    <select
                      value={settings.viVoiceURI || ''}
                      onChange={(e) => {
                        const uri = e.target.value;
                        const next = applySettingPatch({ viVoiceURI: uri });
                        handleTestVietnameseVoice('Xin chào, đây là giọng đọc tiếng Việt đã chọn.', next);
                      }}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="">
                        ✨ Tự động chọn giọng tối ưu nhất (Ưu tiên Microsoft NamMinh Neural Hà Nội)
                      </option>
                      {viDiag.availableViVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} — {v.badge} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* 1. Chọn nhân vật giọng Tiếng Việt */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Mic className="h-4 w-4 text-amber-400" />
                    1. Chọn Chất Giọng Tiếng Việt (Mặc định: Nam Hà Nội Trầm Ấm):
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.values(VIETNAMESE_VOICE_PERSONAS).map((vp, idx) => {
                    const active = (settings.viPersona || 'hanoi_male_warm') === vp.id;
                    const isFeatured = idx === 0;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => {
                          const next = applySettingPatch({
                            viPersona: vp.id,
                            viPitch: vp.pitch,
                            viRate: vp.rate,
                            viWarmth: vp.warmth,
                            viBreathPauseMs: vp.breathPauseMs
                          });
                          handleTestVietnameseVoice(
                            vp.gender === 'male'
                              ? 'Chào bạn, Hà Nội hôm nay thật dễ chịu. Mình cùng học và làm việc thật hiệu quả nhé.'
                              : 'Xin chào bạn, chúc bạn một ngày thật vui vẻ và tràn đầy năng lượng nhé.',
                            next
                          );
                        }}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          isFeatured ? 'sm:col-span-2' : ''
                        } ${
                          active
                            ? 'bg-gradient-to-br from-amber-950/85 via-orange-950/55 to-slate-900 border-amber-400 shadow-[0_0_22px_rgba(245,158,11,0.3)]'
                            : 'bg-slate-900/80 border-white/10 hover:border-amber-400/50 text-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-2xl shrink-0">{vp.icon}</span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs sm:text-sm font-black text-white">{vp.title}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                                  vp.gender === 'male'
                                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                                    : 'bg-pink-500/20 text-pink-200 border-pink-400/40'
                                }`}>
                                  {vp.region} • {vp.badge}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-slate-300/90 mt-0.5 leading-snug">{vp.desc}</div>
                            </div>
                          </div>
                          {active && (
                            <span className="p-1 rounded-full bg-amber-400 text-slate-950 shrink-0">
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Tinh chỉnh âm sắc & nhịp điệu siêu chi tiết */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Cột trái: Cao độ, Độ trầm ấm, Ngắt hơi */}
                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>2. Tinh Chỉnh Âm Sắc Trầm Ấm:</span>
                  </div>

                  {/* Cao độ gốc (Pitch) */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">Độ trầm / Cao độ (Pitch)</span>
                      <span className="font-mono-code font-black text-amber-200">
                        {Number(settings.viPitch ?? 0.94).toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.68"
                      max="1.2"
                      step="0.02"
                      value={settings.viPitch ?? 0.94}
                      onChange={(e) => updateSetting('viPitch', parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span>Rất trầm (0.68)</span>
                      <span>Trầm ấm (0.94)</span>
                      <span>Sáng (1.20)</span>
                    </div>
                  </div>

                  {/* Độ trầm ấm & hạ giọng cuối câu */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">Độ trầm ấm &amp; hạ cuối câu</span>
                      <span className="font-mono-code font-black text-orange-200">
                        {Math.round((settings.viWarmth ?? 0.85) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.viWarmth ?? 0.85}
                      onChange={(e) => updateSetting('viWarmth', parseFloat(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>

                  {/* Nhịp ngắt hơi */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">Nhịp ngắt hơi giữa vế câu</span>
                      <span className="font-mono-code font-black text-cyan-200">
                        {Math.round(settings.viBreathPauseMs ?? 170)} ms
                      </span>
                    </div>
                    <input
                      type="range"
                      min="60"
                      max="360"
                      step="10"
                      value={settings.viBreathPauseMs ?? 170}
                      onChange={(e) => updateSetting('viBreathPauseMs', parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>

                  {/* Toggle tự động hạ trầm thông minh */}
                  <button
                    type="button"
                    onClick={() => updateSetting('viSmartPitch', !(settings.viSmartPitch !== false))}
                    className={`w-full p-2 rounded-xl border text-left flex items-center justify-between gap-2 text-[10.5px] cursor-pointer transition ${
                      settings.viSmartPitch !== false
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-100 font-bold'
                        : 'bg-slate-950/60 border-white/10 text-slate-400'
                    }`}
                  >
                    <span>Tự hạ tông khi máy chỉ có giọng nữ</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/35 text-[9.5px] font-black shrink-0">
                      {settings.viSmartPitch !== false ? 'BẬT' : 'TẮT'}
                    </span>
                  </button>
                </div>

                {/* Cột phải: Tốc độ, Âm lượng & Chế độ diễn cảm */}
                <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                  <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>3. Tốc Độ, Âm Lượng &amp; Phong Cách:</span>
                  </div>

                  {/* Tốc độ tiếng Việt */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">Tốc độ đọc tiếng Việt</span>
                      <span className="font-mono-code font-black text-pink-300">
                        {Number(settings.viRate ?? 0.9).toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.55"
                      max="1.35"
                      step="0.05"
                      value={settings.viRate ?? 0.9}
                      onChange={(e) => updateSetting('viRate', parseFloat(e.target.value))}
                      className="w-full accent-pink-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {VI_QUICK_RATES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updateSetting('viRate', r)}
                          className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono-code font-black border cursor-pointer ${
                            Math.abs((settings.viRate ?? 0.9) - r) < 0.02
                              ? 'bg-pink-500 text-white border-pink-300'
                              : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-pink-400/50'
                          }`}
                        >
                          {r.toFixed(2)}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Âm lượng tiếng Việt */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">Âm lượng</span>
                      <span className="font-mono-code font-black text-emerald-300">
                        {Math.round((settings.viVolume ?? settings.volume ?? 1.0) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.viVolume ?? settings.volume ?? 1.0}
                      onChange={(e) => updateSetting('viVolume', parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>

                  {/* 4 chế độ diễn cảm */}
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    {Object.values(VIETNAMESE_READING_MODES).map((rm) => {
                      const active = (settings.viMode || 'natural') === rm.id;
                      return (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() => updateSetting('viMode', rm.id)}
                          className={`p-2 rounded-xl border text-left cursor-pointer transition ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-white'
                              : 'bg-slate-950/60 border-white/5 text-slate-300 hover:text-white'
                          }`}
                          title={rm.desc}
                        >
                          <div className="text-[10.5px] font-black leading-tight flex items-center gap-1">
                            <span>{rm.icon}</span>
                            <span className="truncate">{rm.title}</span>
                          </div>
                          <div className="text-[9px] text-slate-400 leading-tight mt-0.5 line-clamp-2">{rm.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Bộ thử giọng Tiếng Việt tức thì */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-amber-950/35 to-slate-950 border border-amber-500/45 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-orange-300" />
                    4. Nghe Thử Giọng Hà Nội Trầm Ấm Ngay Tại Đây:
                  </span>
                  {isSpeaking && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[10px] font-black animate-pulse">
                      🔊 Đang đọc...
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {VIETNAMESE_SAMPLE_PHRASES.map((sp) => {
                    const isPlayingThis = isSpeaking && speakingWord === sp.text;
                    const isSelected = viTestInput === sp.text;
                    return (
                      <button
                        key={sp.label}
                        type="button"
                        onClick={() => {
                          setViTestInput(sp.text);
                          handleTestVietnameseVoice(sp.text);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition flex items-center gap-1 ${
                          isPlayingThis || isSelected
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-white text-slate-950 shadow font-black'
                            : 'bg-slate-900 border-white/10 text-slate-200 hover:border-amber-400/50'
                        }`}
                        title={sp.text}
                      >
                        <span>{sp.icon}</span>
                        <span>{sp.label}</span>
                      </button>
                    );
                  })}
                </div>

                <textarea
                  rows={2}
                  value={viTestInput}
                  onChange={(e) => setViTestInput(e.target.value)}
                  placeholder="Nhập bất kỳ câu tiếng Việt nào để nghe thử giọng nam Hà Nội trầm ấm..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-400 resize-none select-text"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">
                    Tự động áp dụng cho nghĩa từ vựng song ngữ, ví dụ hài hước &amp; chuông nhắc lịch hằng ngày.
                  </span>
                  <div className="flex items-center gap-2 ml-auto">
                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={() => stopSpeaking()}
                        className="px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white font-black text-xs cursor-pointer flex items-center gap-1"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        Dừng
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleTestVietnameseVoice(viTestInput)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 text-slate-950 font-black text-xs cursor-pointer shadow-lg flex items-center gap-1.5 active:scale-95 transition"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Nghe Thử Giọng Hà Nội</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : studioLang === 'zh' ? (
            <div className="space-y-5 animate-fadeIn">
              {/* 1. Vùng giọng Trung Quốc */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-rose-400" />
                  1. Vùng Phát Âm Tiếng Trung (Bắc Kinh / Đài Loan / Singapore):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.values(CHINESE_REGIONS).map((reg) => {
                    const active = (settings.zhRegion || 'zh-CN') === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          updateSetting('zhRegion', reg.id);
                          setTimeout(() => speakChineseWord('你好，欢迎来到中文课堂！', '', { ...settings, zhRegion: reg.id }), 30);
                        }}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-gradient-to-br from-rose-950/90 to-amber-950/50 border-rose-400 shadow-lg'
                            : 'bg-slate-900/80 border-white/10 hover:border-rose-400/50 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{reg.flag}</span>
                          {active && (
                            <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[9px] font-black">
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-white mt-1">{reg.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{reg.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Nhân vật giọng đọc Trung Hoa */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-amber-400" />
                  2. Nhân Vật Giọng Đọc HSK (Nữ Phát Thanh / Nam Trầm Ấm / Thiếu Nhi):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.values(CHINESE_VOICE_PERSONAS).map((vp) => {
                    const active = (settings.zhPersona || 'xiaoxiao') === vp.id;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => {
                          const next = { ...settings, zhPersona: vp.id, zhPitch: vp.pitch };
                          setSettings(next);
                          saveVoiceSettings(next);
                          speakChineseWord('今天我们一起练习标准普通话！', '', next);
                        }}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-gradient-to-br from-amber-950/80 to-rose-950/60 border-amber-400 shadow-lg'
                            : 'bg-slate-900/80 border-white/10 hover:border-amber-400/50 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{vp.icon}</span>
                          {active && <Check className="h-4 w-4 text-amber-400 stroke-[3]" />}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-white mt-1">{vp.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{vp.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Chế độ đọc siêu chi tiết + Thanh trượt Tốc độ & Âm lượng tiếng Trung */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-slate-900/85 border border-white/10 space-y-2.5">
                  <div className="text-[11px] font-black text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Tốc Độ &amp; Âm Lượng Tiếng Trung ({(settings.zhRate || 0.9).toFixed(2)}x • {Math.round((settings.zhVolume ?? 1.0) * 100)}%):</span>
                  </div>
                  <GlobalSpeechControlBar langMode="zh" variant="compact" />
                  <div className="flex flex-wrap gap-1">
                    {VOLUME_PRESETS.map((vp) => {
                      const curVol = settings.zhVolume ?? settings.volume ?? 1.0;
                      const active = Math.abs(curVol - vp.value) < 0.04;
                      return (
                        <button
                          key={vp.value}
                          type="button"
                          onClick={() => updateSetting('zhVolume', vp.value)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer ${
                            active
                              ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                              : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-emerald-400/50'
                          }`}
                        >
                          {vp.icon} {vp.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Giọng thiết bị đang khả dụng:{' '}
                    <strong className="text-emerald-300">
                      {availableZhVoices.length > 0
                        ? `${availableZhVoices[0].name} (${availableZhVoices.length} giọng)`
                        : 'Đang dùng chế độ chuẩn trình duyệt zh-CN'}
                    </strong>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-900/85 border border-white/10 space-y-1.5">
                  <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Chế Độ Đọc Chữ Hán:</span>
                  </div>
                  {Object.values(CHINESE_READING_MODES).map((rm) => {
                    const active = (settings.zhMode || 'natural') === rm.id;
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => updateSetting('zhMode', rm.id)}
                        className={`w-full p-2 rounded-xl border text-left flex items-start gap-2 cursor-pointer transition ${
                          active
                            ? 'bg-rose-500/20 border-rose-400 text-white'
                            : 'bg-slate-950/60 border-white/5 text-slate-300 hover:text-white'
                        }`}
                      >
                        <span className="text-base">{rm.icon}</span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-black">{rm.title}</div>
                          <div className="text-[9.5px] text-slate-400 leading-tight">{rm.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Bộ thử giọng Trung + Hội thoại 2 vai Nam Nữ */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-rose-950/35 to-slate-950 border border-rose-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-amber-300" />
                    Thử Giọng Tiếng Trung Siêu Hay &amp; Đối Thoại 2 Vai:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakChineseDialogue([
                        { speaker: 'A', gender: 'female', zh: '你好！你今天学习新HSK 3.0了吗？' },
                        { speaker: 'B', gender: 'male', zh: '学了！我觉得越来越有意思，发音也更标准了！' }
                      ])
                    }
                    className="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/50 text-[11px] font-black cursor-pointer transition"
                  >
                    🎭 Nghe Thử Hội Thoại Nữ–Nam
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {CHINESE_SAMPLE_PHRASES.map((sp) => (
                    <button
                      key={sp.zh}
                      type="button"
                      onClick={() => {
                        setZhTestInput(sp.zh);
                        handleTestChineseVoice(sp.zh);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition flex items-center gap-1 ${
                        zhTestInput === sp.zh
                          ? 'bg-rose-600 border-white text-white shadow'
                          : 'bg-slate-900 border-white/10 text-slate-200 hover:border-rose-400/50'
                      }`}
                      title={`${sp.pinyin} — ${sp.vi}`}
                    >
                      <span>{sp.icon}</span>
                      <span>{sp.zh}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={zhTestInput}
                    onChange={(e) => setZhTestInput(e.target.value)}
                    placeholder="Nhập chữ Hán hoặc câu tiếng Trung để nghe đọc..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-bold focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleTestChineseVoice(zhTestInput, 'natural')}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs cursor-pointer shadow flex items-center gap-1"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Đọc Chuẩn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestChineseVoice(zhTestInput, 'char_by_char')}
                    className="px-3 py-2 rounded-xl bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-400/40 font-black text-xs cursor-pointer"
                  >
                    🧩 Từng Chữ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestChineseVoice(zhTestInput, 'shadowing_3x')}
                    className="px-3 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 font-black text-xs cursor-pointer"
                  >
                    🔁 3 Tốc Độ
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>

          {/* 1. TỐC ĐỘ ĐỌC SIÊU CHI TIẾT (5 PRESETS + FINE TUNER SLIDER) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-pink-400" />
                1. Tốc Độ Đọc Siêu Chi Tiết:
                <span className="text-pink-300 font-mono-code font-extrabold text-sm sm:text-base ml-1">
                  {settings.rate.toFixed(2)}x
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-medium">
                {settings.rate <= 0.6
                  ? '🐢 Bóc tách từng âm'
                  : settings.rate <= 0.85
                  ? '🦥 Chậm rãi cho bé'
                  : settings.rate <= 1.05
                  ? '🚶 Chuẩn tự nhiên'
                  : '🚀 Thần tốc'}
              </span>
            </div>

            {/* 5 Quick Speed Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
              {SPEED_PRESETS.map((p) => {
                const isSelected = Math.abs(settings.rate - p.value) < 0.04;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => {
                      updateSetting('rate', p.value);
                      handleTestVoice();
                    }}
                    className={`p-2 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-b from-pink-500/25 to-purple-600/30 border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.35)] scale-[1.02]'
                        : 'bg-slate-900/80 hover:bg-slate-800/80 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl sm:text-2xl">{p.icon}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-pink-400 stroke-[3]" />
                      )}
                    </div>
                    <div className="mt-1">
                      <div className="text-[11px] sm:text-xs font-black text-white font-mono-code">
                        {p.label}
                      </div>
                      <div className="text-[9px] text-slate-400 leading-tight mt-0.5 truncate">
                        {p.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Fine Tuning Smooth Slider (0.4x -> 1.5x) */}
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/10 flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 font-mono-code shrink-0">0.4x</span>
              <input
                type="range"
                min="0.4"
                max="1.5"
                step="0.05"
                value={settings.rate}
                onChange={(e) => updateSetting('rate', parseFloat(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <span className="text-xs font-bold text-slate-400 font-mono-code shrink-0">1.5x</span>
              <span className="px-2 py-0.5 rounded-lg bg-pink-500/20 text-pink-300 font-mono-code text-xs font-black border border-pink-500/30 shrink-0">
                {settings.rate.toFixed(2)}x
              </span>
            </div>
          </div>

          {/* 1B. ÂM LƯỢNG ĐỌC SIÊU CHI TIẾT (0% -> 100%) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-emerald-400" />
                <span>Âm Lượng Phát Âm Toàn Bộ Từ Vựng:</span>
                <span className="text-emerald-300 font-mono-code font-extrabold text-sm sm:text-base ml-1">
                  {Math.round((settings.volume ?? 1.0) * 100)}%
                </span>
              </label>
              <button
                type="button"
                onClick={() => updateSetting('syncGlobalSpeech', !(settings.syncGlobalSpeech !== false))}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border cursor-pointer ${
                  settings.syncGlobalSpeech !== false
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-slate-800 text-amber-200 border-amber-400/40'
                }`}
              >
                {settings.syncGlobalSpeech !== false ? '🔗 Đồng bộ Anh + Trung' : '🔓 Đang chỉnh riêng Anh'}
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {VOLUME_PRESETS.map((vp) => {
                const curVol = settings.volume ?? 1.0;
                const active = Math.abs(curVol - vp.value) < 0.04;
                return (
                  <button
                    key={vp.value}
                    type="button"
                    onClick={() => updateSetting('volume', vp.value)}
                    className={`p-2 rounded-xl border text-center cursor-pointer transition ${
                      active
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-black shadow'
                        : 'bg-slate-900/80 hover:bg-slate-800 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="text-base">{vp.icon}</div>
                    <div className="text-[11px] font-mono-code font-black">{vp.label}</div>
                    <div className="text-[9px] opacity-80 truncate">{vp.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/10 flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 font-mono-code shrink-0">🔇 0%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.volume ?? 1.0}
                onChange={(e) => updateSetting('volume', parseFloat(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <span className="text-xs font-bold text-slate-400 font-mono-code shrink-0">100%</span>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono-code text-xs font-black border border-emerald-500/30 shrink-0">
                {Math.round((settings.volume ?? 1.0) * 100)}%
              </span>
            </div>
          </div>

          {/* 2. CHỌN CHẤT GIỌNG CHUẨN BẢN NGỮ (US / UK / AU) */}
          <div className="space-y-2.5">
            <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-cyan-400" />
              2. Chất Giọng Chuẩn Bản Ngữ 100%:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {Object.values(ACCENT_PROFILES).map((acc) => {
                const isSelected = settings.accent === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      updateSetting('accent', acc.id);
                      handleTestVoice();
                    }}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-cyan-950/80 via-slate-900 to-indigo-950 border-cyan-400 shadow-[0_0_18px_rgba(6,182,212,0.35)] scale-[1.02]'
                        : 'bg-slate-900/70 hover:bg-slate-800/90 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{acc.flag}</span>
                      {isSelected ? (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 text-[9px] font-black uppercase">
                          Đang chọn
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">○</span>
                      )}
                    </div>
                    <div className="mt-1.5">
                      <div className="text-xs sm:text-sm font-extrabold text-white">
                        {acc.name}
                      </div>
                      <div className="text-[9.5px] text-slate-400 mt-0.5 leading-snug">
                        {acc.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. CHỌN NHÂN VẬT ĐỌC (CÔ GIÁO / THẦY GIÁO / BẠN NHỎ) */}
          <div className="space-y-2.5">
            <label className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-amber-400" />
              3. Nhân Vật Giọng Đọc Thân Thiện Cho Bé:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {Object.values(VOICE_PERSONAS).map((vp) => {
                const isSelected = settings.gender === vp.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      updateSetting('gender', vp.id);
                      handleTestVoice();
                    }}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-amber-950/80 via-slate-900 to-indigo-950 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.35)] scale-[1.02]'
                        : 'bg-slate-900/70 hover:bg-slate-800/90 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{vp.icon}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-amber-400 stroke-[3]" />
                      )}
                    </div>
                    <div className="mt-1.5">
                      <div className="text-xs sm:text-sm font-extrabold text-white">
                        {vp.title}
                      </div>
                      <div className="text-[9.5px] text-slate-400 mt-0.5 leading-snug">
                        {vp.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. CHẾ ĐỘ NGUỒN ÂM THANH & LẶP LẠI (DUAL ENGINE & SHADOWING) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Engine Mode */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
              <div className="text-[11px] font-black text-indigo-300 uppercase tracking-wide flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-indigo-400" />
                Cơ Chế Phát Âm Chuẩn:
              </div>
              <div className="space-y-1.5">
                <label
                  onClick={() => updateSetting('mode', 'hybrid')}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                    settings.mode === 'hybrid'
                      ? 'bg-indigo-600/30 border-indigo-400 text-white font-bold'
                      : 'bg-slate-800/40 border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="text-base">🌟</span>
                  <div className="min-w-0">
                    <div>Giọng Rõ To Truyền Cảm AI Neural + Studio</div>
                    <div className="text-[9px] text-slate-400">Ưu tiên Neural diễn cảm cao, tự dự phòng Studio MP3</div>
                  </div>
                </label>

                <label
                  onClick={() => updateSetting('expressive', !(settings.expressive !== false))}
                  className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                    settings.expressive !== false
                      ? 'bg-pink-600/25 border-pink-400/70 text-pink-100 font-bold'
                      : 'bg-slate-800/40 border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base">✨</span>
                    <span>Đọc Nhấn Nhá Vui Nhộn</span>
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-black/30">
                    {settings.expressive !== false ? 'BẬT' : 'TẮT'}
                  </span>
                </label>

                <label
                  onClick={() => updateSetting('mode', 'tts')}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                    settings.mode === 'tts'
                      ? 'bg-indigo-600/30 border-indigo-400 text-white font-bold'
                      : 'bg-slate-800/40 border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="text-base">🤖</span>
                  <div className="min-w-0">
                    <div>AI Natural Speech (Web Speech API)</div>
                    <div className="text-[9px] text-slate-400">Giọng đọc tổng hợp trực tiếp trên máy</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Repeat / Shadowing Count */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
              <div className="text-[11px] font-black text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                Số Lần Phát Âm (Luyện Shadowing):
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => updateSetting('repeatCount', num)}
                    className={`py-2 px-1 rounded-xl border text-center transition ${
                      settings.repeatCount === num
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-extrabold shadow-sm'
                        : 'bg-slate-800/50 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-sm font-black font-mono-code">{num} Lần</div>
                    <div className="text-[8.5px] text-slate-400">
                      {num === 1 ? 'Đơn lẻ' : num === 2 ? 'Lặp lại' : 'Shadowing'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. KHU VỰC THỬ GIỌNG TỨC THÌ (INTERACTIVE TESTER) */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950/60 to-slate-950 border border-indigo-500/40 shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-yellow-300" />
                Thử Giọng Đọc Ngay Tại Đây:
              </span>
              {isSpeaking && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black animate-pulse border border-pink-500/30">
                  <Volume2 className="h-3 w-3 animate-bounce" /> Đang phát âm...
                </span>
              )}
            </div>

            {/* Quick Test Word Pills */}
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_TEST_WORDS.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => {
                    setTestInput(w.word);
                    handleTestVoice(w.word);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                    testInput === w.word
                      ? 'bg-pink-600 border-white text-white shadow-md'
                      : 'bg-slate-800/80 hover:bg-slate-700 border-white/10 text-slate-200'
                  }`}
                >
                  <span>{w.emoji}</span>
                  <span className="capitalize">{w.word}</span>
                </button>
              ))}
            </div>

            {/* Input & Big Play Button */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Nhập từ hoặc câu tiếng Anh cần nghe..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-pink-400"
              />
              <button
                type="button"
                onClick={() => handleTestVoice()}
                className={`px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 shrink-0 ${
                  isSpeaking
                    ? 'bg-pink-600 text-white animate-pulse'
                    : 'bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 text-white'
                }`}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{isSpeaking ? 'Đang Đọc...' : 'Nghe Thử'}</span>
              </button>
            </div>
          </div>
          </>
          )}

        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-5 border-t border-white/10 bg-slate-900/95 shrink-0 sticky bottom-0 z-20">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5 cursor-pointer"
            title="Khôi phục mặc định"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>Mặc Định</span>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveAndApply}
              className="px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(16,185,129,0.4)] transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <BookmarkCheck className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Lưu &amp; Áp Dụng</span>
              <span className="hidden sm:inline">Lưu &amp; Áp Dụng Toàn Hệ Thống</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}

export default NativeVoiceStudioModal;
