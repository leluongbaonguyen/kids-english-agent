/**
 * NATIVE SPEECH ENGINE V2 (Hệ Thống Giọng Đọc Chuẩn Quốc Gia & Ngữ Âm Riêng Từng Người)
 * - English (US / UK / AU / IE): 12 Cloud Neural HD studio speakers via Cloudflare Workers AI
 *   (`@cf/deepgram/aura-2-en` & `@cf/deepgram/aura-1`) + 1 browser-only Irish female,
 *   with automatic LRU audio caching and seamless fallback to Web Speech API.
 * - Chinese (zh-CN / zh-TW / zh-SG / zh-HK): 8 distinct tonal-safe regional speakers with
 *   strict Cantonese (zh-HK) isolation, smart pitch adaptation & 3 study modes.
 * - Vietnamese (North / Central / South): 7 distinct speakers (default: Anh Minh — Hà Nội
 *   trầm ấm) with 6-tone-safe prosody, smart pitch adaptation & 4 reading modes.
 * - Authentic clause-level intonation via `buildProsodyPlan` (Wh- vs Yes/No questions in EN,
 *   tonal-safe bounds in ZH/VI, per-speaker cadence, pauses & declination).
 * - Real-time cross-device sync via `localStorage` (`kids_*` Vault key) & CustomEvents.
 */

import {
  SPEED_PRESETS,
  VOLUME_PRESETS,
  DELAY_PRESETS,
  ACCENT_PROFILES,
  VOICE_PERSONAS,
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
  getEnglishPersonasByAccent,
  resolveEnglishPersona,
  getContrastingEnglishPersona,
  getContrastingChinesePersona,
  getContrastingVietnamesePersona,
  classifyEnglishVoice,
  scoreEnglishVoice,
  classifyChineseVoice,
  scoreChineseVoice,
  cleanTextForSpeech,
  buildProsodyPlan,
  getAllowedCloudTtsVoice
} from './voiceProsodyEngine.js';

export {
  SPEED_PRESETS,
  VOLUME_PRESETS,
  DELAY_PRESETS,
  ACCENT_PROFILES,
  VOICE_PERSONAS,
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
  getEnglishPersonasByAccent,
  resolveEnglishPersona,
  getContrastingEnglishPersona,
  getContrastingChinesePersona,
  getContrastingVietnamesePersona,
  classifyEnglishVoice,
  scoreEnglishVoice,
  classifyChineseVoice,
  scoreChineseVoice,
  cleanTextForSpeech,
  buildProsodyPlan,
  getAllowedCloudTtsVoice
};

export const STORAGE_KEY = 'kids_native_voice_settings_v1';
const VOICE_SCHEMA_VERSION = 2;

export const DEFAULT_VOICE_SETTINGS = {
  voiceEngineSchemaVersion: VOICE_SCHEMA_VERSION,
  // English Studio settings
  accent: 'US',
  gender: 'female',
  enPersona: 'en_us_thalia',
  enMode: 'natural',
  rate: 0.92,
  pitch: 1.03,
  enWarmth: 0.65,
  enBreathPauseMs: 165,
  enSmartPitch: true,
  enVoiceURI: '',
  volume: 1.0,
  mode: 'cloud_neural', // 'cloud_neural' | 'hybrid' | 'tts' | 'studio'
  expressive: true,
  repeatCount: 1,
  repeatDelayMs: 500,
  startDelayMs: 0,
  autoPlayOnCardFlip: true,
  syncGlobalSpeech: true,
  // Chinese Studio settings
  zhRegion: 'zh-CN',
  zhPersona: 'xiaoxiao',
  zhRate: 0.9,
  zhPitch: 1.03,
  zhVolume: 1.0,
  zhMode: 'natural',
  zhBreathPauseMs: 155,
  zhSmartPitch: true,
  zhVoiceURI: '',
  // Vietnamese Studio settings (Default: Hanoi warm deep male)
  viRegion: 'north',
  viPersona: 'hanoi_male_warm',
  viRate: 0.9,
  viPitch: 0.94,
  viVolume: 1.0,
  viWarmth: 0.85,
  viMode: 'natural',
  viBreathPauseMs: 170,
  viSmartPitch: true,
  viVoiceURI: ''
};

// In-memory state, controllers & Cloud TTS LRU cache
let currentSettings = null;
let lastSettingsRaw = null;
let currentAudioElement = null;
let currentTtsAbort = null;
let playbackToken = 0;
let cloudTtsSessionDisabled = false;
let lastPlaybackSource = null;

const MAX_CLOUD_CACHE = 40;
const cloudAudioCache = new Map(); // cacheKey -> { blobUrl, model, speaker }

let currentSpeakingState = { isSpeaking: false, word: null };
let currentCountdownState = { remainingMs: 0, totalMs: 0, word: null };
let skipDelayFlag = false;

const listeners = new Set();
const countdownListeners = new Set();

function notifyVoiceListeners(merged) {
  listeners.forEach((fn) => {
    try { fn(merged); } catch (e) { console.error(e); }
  });
}

function setLastPlaybackSource(info) {
  lastPlaybackSource = info ? { ...info, at: Date.now() } : null;
  if (typeof window !== 'undefined' && lastPlaybackSource) {
    window.dispatchEvent(new CustomEvent('kids-speech-source-used', { detail: lastPlaybackSource }));
  }
}

export function getLastPlaybackSource() {
  return lastPlaybackSource ? { ...lastPlaybackSource } : null;
}

function migrateLoadedSettings(rawObj) {
  const merged = { ...DEFAULT_VOICE_SETTINGS, ...(rawObj || {}) };
  if (!ACCENT_PROFILES[merged.accent]) merged.accent = 'US';
  if (!ENGLISH_VOICE_PERSONAS[merged.enPersona]) {
    merged.enPersona = resolveEnglishPersona({ accent: merged.accent, gender: merged.gender }, merged).id;
  }
  if (!CHINESE_REGIONS[merged.zhRegion]) merged.zhRegion = 'zh-CN';
  if (!CHINESE_VOICE_PERSONAS[merged.zhPersona]) merged.zhPersona = 'xiaoxiao';
  if (!VIETNAMESE_VOICE_PERSONAS[merged.viPersona]) merged.viPersona = 'hanoi_male_warm';
  // One-time upgrade from legacy 'hybrid' to 'cloud_neural' so users immediately get distinct national voices
  if ((rawObj?.voiceEngineSchemaVersion || 1) < VOICE_SCHEMA_VERSION) {
    if (merged.mode === 'hybrid') merged.mode = 'cloud_neural';
    merged.voiceEngineSchemaVersion = VOICE_SCHEMA_VERSION;
  }
  return merged;
}

export function getVoiceSettings() {
  if (currentSettings) return { ...currentSettings };
  if (typeof window === 'undefined') return { ...DEFAULT_VOICE_SETTINGS };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    lastSettingsRaw = raw;
    currentSettings = raw ? migrateLoadedSettings(JSON.parse(raw)) : { ...DEFAULT_VOICE_SETTINGS };
  } catch (err) {
    console.warn('[NativeSpeechEngine] Error reading voice settings:', err);
    currentSettings = { ...DEFAULT_VOICE_SETTINGS };
  }
  return { ...currentSettings };
}

export function saveVoiceSettings(newSettings) {
  const merged = migrateLoadedSettings({ ...getVoiceSettings(), ...newSettings });
  currentSettings = merged;

  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(merged);
      lastSettingsRaw = serialized;
      localStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new CustomEvent('kids-voice-settings-changed', { detail: merged }));
    } catch (err) {
      console.warn('[NativeSpeechEngine] Error persisting voice settings:', err);
    }
  }

  notifyVoiceListeners(merged);
  return merged;
}

if (typeof window !== 'undefined') {
  const syncFromExternalStorage = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === lastSettingsRaw) return;
      lastSettingsRaw = raw;
      const merged = raw ? migrateLoadedSettings(JSON.parse(raw)) : { ...DEFAULT_VOICE_SETTINGS };
      currentSettings = merged;
      window.dispatchEvent(new CustomEvent('kids-voice-settings-changed', { detail: merged }));
      notifyVoiceListeners(merged);
    } catch { }
  };
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === STORAGE_KEY) syncFromExternalStorage();
  });
  window.addEventListener('kids-vault-updated', (e) => {
    const detail = e?.detail;
    if (!detail || detail.kind === 'cloud_delta' || detail.kind === 'hydrated') {
      if (!Array.isArray(detail?.keys) || detail.keys.includes(STORAGE_KEY)) {
        syncFromExternalStorage();
      }
    }
  });
}

export function subscribeVoiceSettings(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function updateMasterAudioControls({ rate, volume, delayMs, lang = 'both', syncBoth } = {}) {
  const cur = getVoiceSettings();
  const shouldSync = syncBoth !== undefined ? Boolean(syncBoth) : (cur.syncGlobalSpeech !== false || lang === 'both');
  const patch = {};

  if (rate !== undefined && Number.isFinite(Number(rate))) {
    const cleanRate = Math.max(0.4, Math.min(1.5, +Number(rate).toFixed(2)));
    if (lang === 'vi') {
      patch.viRate = Math.max(0.55, Math.min(1.4, cleanRate));
    } else {
      if (shouldSync || lang === 'en' || lang === 'both') patch.rate = cleanRate;
      if (shouldSync || lang === 'zh' || lang === 'both') patch.zhRate = cleanRate;
    }
  }

  if (volume !== undefined && Number.isFinite(Number(volume))) {
    const cleanVol = Math.max(0.0, Math.min(1.0, +Number(volume).toFixed(2)));
    if (shouldSync || lang === 'en' || lang === 'both') patch.volume = cleanVol;
    if (shouldSync || lang === 'zh' || lang === 'both') patch.zhVolume = cleanVol;
    if (shouldSync || lang === 'vi' || lang === 'both') patch.viVolume = cleanVol;
  }

  if (delayMs !== undefined && Number.isFinite(Number(delayMs))) {
    patch.startDelayMs = Math.max(0, Math.min(5000, Math.round(Number(delayMs) / 100) * 100));
  }

  return saveVoiceSettings(patch);
}

function emitCountdownState(remainingMs, totalMs, word) {
  currentCountdownState = { remainingMs, totalMs, word };
  countdownListeners.forEach((fn) => {
    try { fn(currentCountdownState); } catch {}
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-speech-countdown', { detail: currentCountdownState }));
  }
}

export function subscribeSpeechCountdown(callback) {
  countdownListeners.add(callback);
  return () => countdownListeners.delete(callback);
}

export function getCountdownState() {
  return { ...currentCountdownState };
}

export function skipPreSpeechDelay() {
  skipDelayFlag = true;
}

export async function waitPreSpeechDelay(myToken) {
  emitCountdownState(0, 0, null);
  skipDelayFlag = false;
  return myToken === playbackToken;
}

export function stopSpeaking() {
  playbackToken += 1;
  skipDelayFlag = false;
  emitCountdownState(0, 0, null);

  if (currentTtsAbort) {
    try { currentTtsAbort.abort(); } catch {}
    currentTtsAbort = null;
  }

  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch {}
    currentAudioElement = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.cancel();
    } catch {}
  }

  setSpeakingState(false, null);
}

function setSpeakingState(isSpeaking, word) {
  currentSpeakingState = { isSpeaking, word };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', { detail: currentSpeakingState }));
  }
}

export function getSpeakingState() {
  return { ...currentSpeakingState };
}

/**
 * Dictionary MP3 URL — ONLY for US & UK (never fakes AU/IE with a US recording!).
 */
export function getNativeHumanAudioUrl(word, accent = 'US') {
  if (!word || typeof word !== 'string') return null;
  const profile = ACCENT_PROFILES[accent];
  if (!profile || !profile.humanVoiceType) return null;
  const clean = word.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '');
  if (!clean) return null;
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=${profile.humanVoiceType}`;
}

let cachedVoices = [];
function updateVoices() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedVoices = v;
        window.dispatchEvent(new CustomEvent('kids-voices-loaded', { detail: { count: v.length } }));
      }
    } catch {}
  }
}
updateVoices();
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  } catch {}
}

function getRawSpeechVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const rawVoices = window.speechSynthesis.getVoices();
    return (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  } catch {
    return cachedVoices;
  }
}

export function hasExpressiveNeuralVoice(langPrefix = 'en') {
  const voices = getRawSpeechVoices();
  return (voices || []).some((v) => {
    const langOk = v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix);
    if (!langOk) return false;
    return /natural|neural|online|google|enhanced|siri/i.test(v.name || '');
  });
}

// ============================================================================
// ENGLISH VOICE MATCHING & DIAGNOSTICS
// ============================================================================

export function getAvailableEnglishVoices(accent = null, personaId = null) {
  const settings = getVoiceSettings();
  const effAccent = ACCENT_PROFILES[accent] ? accent : (settings.accent || 'US');
  const persona = ENGLISH_VOICE_PERSONAS[personaId] || resolveEnglishPersona({ accent: effAccent }, settings);
  const voices = getRawSpeechVoices();
  return (voices || [])
    .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
    .map((v) => {
      const meta = classifyEnglishVoice(v);
      return {
        name: v.name,
        voiceURI: v.voiceURI || v.name,
        lang: v.lang,
        localService: Boolean(v.localService),
        isNeural: meta.isNeural,
        gender: meta.gender,
        region: meta.region,
        badge: meta.badge,
        score: scoreEnglishVoice(v, effAccent, persona)
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function findBestWebSpeechVoice(accent = 'US', genderOrPersona = 'female', explicitVoiceURI = '') {
  const voices = getRawSpeechVoices();
  const enVoices = (voices || []).filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  if (enVoices.length === 0) return voices[0] || null;

  const settings = getVoiceSettings();
  const effAccent = ACCENT_PROFILES[accent] ? accent : 'US';
  const persona = ENGLISH_VOICE_PERSONAS[genderOrPersona]
    || resolveEnglishPersona({ accent: effAccent, gender: genderOrPersona }, settings);

  const targetURI = String(explicitVoiceURI !== undefined && explicitVoiceURI !== '' ? explicitVoiceURI : '').trim();
  if (targetURI) {
    const exact = enVoices.find((v) => (v.voiceURI || v.name) === targetURI || v.name === targetURI);
    if (exact) return exact;
  }

  let best = enVoices[0];
  let bestScore = -99999;
  for (const v of enVoices) {
    const s = scoreEnglishVoice(v, effAccent, persona);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function getEnglishSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const accent = ACCENT_PROFILES[options.accent]
    ? options.accent
    : (ENGLISH_VOICE_PERSONAS[options.enPersona]?.accent || settings.accent || 'US');
  const accentProfile = ACCENT_PROFILES[accent] || ACCENT_PROFILES.US;
  const persona = resolveEnglishPersona({ ...options, accent }, settings);
  const modeKey = options.enMode || settings.enMode || 'natural';
  const readingMode = ENGLISH_READING_MODES[modeKey] || ENGLISH_READING_MODES.natural;

  const baseRateRaw = options.rate !== undefined ? Number(options.rate) : Number(settings.rate ?? 0.92);
  const baseRate = Math.max(0.4, Math.min(1.5, Number.isFinite(baseRateRaw) ? baseRateRaw : 0.92));
  const slowFactor = options.slow ? 0.68 : readingMode.rateMultiplier;
  const cadenceBias = (accentProfile.prosody?.rateBias || 0) + (persona.rateOffset || 0);
  const effectiveRate = +Math.max(0.4, Math.min(1.6, (baseRate + cadenceBias) * slowFactor)).toFixed(2);

  // Honor user's pitch slider (fixes old bug where VOICE_PERSONAS[gender].pitch shadowed settings.pitch!)
  const rawPitchNum = options.pitch !== undefined
    ? Number(options.pitch)
    : Number(settings.pitch ?? persona.pitch ?? 1.03);
  const rawPitch = Math.max(0.6, Math.min(1.38, Number.isFinite(rawPitchNum) ? rawPitchNum : (persona.pitch || 1.03)));

  const smartPitch = options.enSmartPitch !== undefined ? Boolean(options.enSmartPitch) : (settings.enSmartPitch !== false);
  const voiceURI = options.enVoiceURI !== undefined ? options.enVoiceURI : (settings.enVoiceURI || '');
  const voice = findBestWebSpeechVoice(accent, persona.id, voiceURI);
  const voiceMeta = classifyEnglishVoice(voice);

  let smartPitchDelta = 0;
  if (smartPitch && voiceMeta.gender !== persona.gender) {
    smartPitchDelta = persona.fallbackPitchShift ?? (persona.gender === 'male' ? -0.2 : 0.08);
  }
  const warmth = Math.max(0, Math.min(1, Number(options.enWarmth ?? settings.enWarmth ?? persona.warmth ?? 0.65)));
  const warmthOffset = persona.gender === 'male' ? -0.03 * (warmth - 0.5) : 0;
  const effectivePitch = +Math.max(0.56, Math.min(1.42, rawPitch + smartPitchDelta + warmthOffset + (readingMode.pitchOffset || 0) + (options.pitchBoost || 0))).toFixed(2);

  const basePause = Math.max(50, Math.min(420, Number(options.enBreathPauseMs ?? settings.enBreathPauseMs ?? persona.breathPauseMs ?? 165)));
  const breathPauseMs = Math.round(basePause * readingMode.pauseMultiplier);
  const volume = Math.max(0, Math.min(1, Number(options.volume ?? settings.volume ?? 1.0)));
  const engineMode = options.mode || settings.mode || 'cloud_neural';
  const cloudSpec = getAllowedCloudTtsVoice(persona.id);

  return {
    accent,
    accentProfile,
    persona,
    readingMode,
    voice,
    voiceMeta,
    warmth,
    rawPitch,
    smartPitch,
    smartPitchDelta: +smartPitchDelta.toFixed(2),
    effectivePitch,
    effectiveRate,
    breathPauseMs,
    volume,
    engineMode,
    cloudSpec
  };
}

export function getEnglishVoiceDiagnostics(settingsOverride = null) {
  const cfg = getEnglishSpeechDefaults(settingsOverride || {});
  const availableVoices = getAvailableEnglishVoices(cfg.accent, cfg.persona.id);
  const hasToken = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('v5_auth_token'));
  const cloudReady = cfg.engineMode === 'cloud_neural' && Boolean(cfg.cloudSpec) && hasToken && !cloudTtsSessionDisabled;
  const regionMatch = cfg.voiceMeta.region === cfg.accent;
  const genderMatch = cfg.voiceMeta.gender === cfg.persona.gender;

  let statusTier = 'fallback';
  let statusLabel = '';
  let recommendation = '';

  if (cloudReady) {
    const modelShort = cfg.cloudSpec.model.includes('aura-2') ? 'Deepgram Aura-2' : 'Deepgram Aura-1';
    statusTier = 'cloud';
    statusLabel = `Đang dùng Cloud Neural HD thật (${modelShort} • ${cfg.persona.title})`;
    recommendation = `Phát trực tiếp giọng phòng thu ${cfg.accentProfile.country} chuẩn bản xứ trên mọi trình duyệt (kể cả Cốc Cốc/Chrome/Mobile), tự cache để phát lại tức thì.`;
  } else if (cfg.voice && regionMatch && genderMatch && cfg.voiceMeta.isNeural) {
    statusTier = 'optimal';
    statusLabel = `Đang dùng giọng Neural trình duyệt chuẩn ${cfg.accent} (${cfg.voice.name})`;
    recommendation = 'Khớp đúng cả quốc gia lẫn giới tính với chất lượng Neural cao.';
  } else if (cfg.voice && regionMatch && genderMatch) {
    statusTier = 'good';
    statusLabel = `Đang dùng giọng hệ thống ${cfg.accent} (${cfg.voice.name})`;
    recommendation = cfg.cloudSpec
      ? 'Bật chế độ Cloud Neural HD để nghe giọng phòng thu Deepgram Aura-2 tự nhiên hơn hẳn.'
      : 'Khớp đúng vùng miền & giới tính trên máy.';
  } else {
    statusTier = 'simulated';
    const reasons = [];
    if (!regionMatch) reasons.push(`trình duyệt thiếu giọng ${cfg.accentProfile.langCode} (đang mượn ${cfg.voice?.lang || 'en'})`);
    if (!genderMatch) reasons.push(`thiếu giọng ${cfg.persona.gender === 'male' ? 'nam' : 'nữ'} (đã tự chỉnh tông ${cfg.smartPitchDelta >= 0 ? '+' : ''}${cfg.smartPitchDelta.toFixed(2)})`);
    statusLabel = `Chế độ máy: ${reasons.join(' & ') || 'giọng mặc định'}`;
    recommendation = cfg.cloudSpec
      ? 'Hãy chọn nguồn "Cloud Neural HD (Deepgram Aura-2)" ở dưới — hoặc mở trang trên Microsoft Edge — để nghe đúng 100% giọng thật từng quốc gia.'
      : 'Nhân vật này chỉ hỗ trợ giọng Neural en-IE cài sẵn trên trình duyệt (Microsoft Edge / macOS). Hãy chọn Thầy Angus (IE) để dùng giọng Ireland Cloud Neural thật.';
  }

  return {
    accent: cfg.accent,
    accentProfile: cfg.accentProfile,
    persona: cfg.persona,
    readingMode: cfg.readingMode,
    matchedVoiceName: cfg.voice?.name || null,
    matchedVoiceURI: cfg.voice ? (cfg.voice.voiceURI || cfg.voice.name) : '',
    matchedVoiceLang: cfg.voice?.lang || '',
    badge: cloudReady ? 'Cloud Neural HD' : cfg.voiceMeta.badge,
    regionMatch,
    genderMatch,
    cloudReady,
    cloudSpec: cfg.cloudSpec,
    effectivePitch: cfg.effectivePitch,
    smartPitchDelta: cfg.smartPitchDelta,
    effectiveRate: cfg.effectiveRate,
    breathPauseMs: cfg.breathPauseMs,
    availableVoices,
    statusTier,
    statusLabel,
    recommendation
  };
}

// ============================================================================
// CHINESE VOICE MATCHING & DIAGNOSTICS
// ============================================================================

export function getAvailableChineseVoices(region = null, personaId = null) {
  const settings = getVoiceSettings();
  const effRegion = CHINESE_REGIONS[region] ? region : (settings.zhRegion || 'zh-CN');
  const persona = CHINESE_VOICE_PERSONAS[personaId] || CHINESE_VOICE_PERSONAS[settings.zhPersona] || CHINESE_VOICE_PERSONAS.xiaoxiao;
  const voices = getRawSpeechVoices();
  return (voices || [])
    .filter((v) => v.lang && /^(zh|yue|cmn)/i.test(v.lang))
    .map((v) => {
      const meta = classifyChineseVoice(v);
      return {
        name: v.name,
        voiceURI: v.voiceURI || v.name,
        lang: v.lang,
        localService: Boolean(v.localService),
        isNeural: meta.isNeural,
        gender: meta.gender,
        region: meta.region,
        badge: meta.badge,
        score: scoreChineseVoice(v, effRegion, persona)
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function findBestChineseVoice(genderOrPersona = 'xiaoxiao', region = null, explicitVoiceURI = '') {
  const voices = getRawSpeechVoices();
  const zhVoices = (voices || []).filter((v) => v.lang && /^(zh|yue|cmn)/i.test(v.lang));
  if (zhVoices.length === 0) return null;

  const settings = getVoiceSettings();
  const targetRegion = CHINESE_REGIONS[region] ? region : (settings.zhRegion || 'zh-CN');
  const targetURI = String(explicitVoiceURI !== undefined && explicitVoiceURI !== '' ? explicitVoiceURI : '').trim();
  if (targetURI) {
    const exact = zhVoices.find((v) => (v.voiceURI || v.name) === targetURI || v.name === targetURI);
    if (exact) return exact;
  }

  let personaObj = CHINESE_VOICE_PERSONAS[genderOrPersona];
  if (!personaObj) {
    if (genderOrPersona === 'male') personaObj = CHINESE_VOICE_PERSONAS.yunxi;
    else if (genderOrPersona === 'female') personaObj = CHINESE_VOICE_PERSONAS.xiaoxiao;
    else personaObj = CHINESE_VOICE_PERSONAS[settings.zhPersona] || CHINESE_VOICE_PERSONAS.xiaoxiao;
  }

  let best = zhVoices[0];
  let bestScore = -99999;
  for (const v of zhVoices) {
    const s = scoreChineseVoice(v, targetRegion, personaObj);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function getChineseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const zhRegion = CHINESE_REGIONS[options.zhRegion]
    ? options.zhRegion
    : (CHINESE_REGIONS[settings.zhRegion] ? settings.zhRegion : 'zh-CN');
  const regionProfile = CHINESE_REGIONS[zhRegion];
  const zhPersona = CHINESE_VOICE_PERSONAS[options.zhPersona]
    ? options.zhPersona
    : (CHINESE_VOICE_PERSONAS[settings.zhPersona] ? settings.zhPersona : 'xiaoxiao');
  const personaObj = CHINESE_VOICE_PERSONAS[zhPersona];

  const baseZhRateRaw = options.rate !== undefined ? Number(options.rate) : Number(settings.zhRate ?? 0.9);
  const baseZhRate = Math.max(0.4, Math.min(1.5, Number.isFinite(baseZhRateRaw) ? baseZhRateRaw : 0.9));
  const slowFactor = options.slow ? 0.68 : 1.0;
  const cadenceBias = (regionProfile.prosody?.rateBias || 0) + (personaObj.rateOffset || 0);
  const zhRate = +Math.max(0.4, Math.min(1.55, (baseZhRate + cadenceBias) * slowFactor)).toFixed(2);

  const rawPitchNum = options.pitch !== undefined
    ? Number(options.pitch)
    : Number(settings.zhPitch ?? personaObj.pitch ?? 1.02);
  const rawPitch = Math.max(0.65, Math.min(1.3, Number.isFinite(rawPitchNum) ? rawPitchNum : (personaObj.pitch || 1.02)));

  const smartPitch = options.zhSmartPitch !== undefined ? Boolean(options.zhSmartPitch) : (settings.zhSmartPitch !== false);
  const voiceURI = options.zhVoiceURI !== undefined ? options.zhVoiceURI : (settings.zhVoiceURI || '');
  const voice = findBestChineseVoice(zhPersona, zhRegion, voiceURI);
  const voiceMeta = classifyChineseVoice(voice);

  let smartPitchDelta = 0;
  if (smartPitch && voiceMeta.gender !== personaObj.gender) {
    smartPitchDelta = personaObj.fallbackPitchShift ?? (personaObj.gender === 'male' ? -0.18 : 0.06);
  }
  const zhPitch = +Math.max(0.58, Math.min(1.34, rawPitch + smartPitchDelta + (options.pitchBoost || 0))).toFixed(2);
  const zhBreathPauseMs = Math.max(60, Math.min(400, Number(options.zhBreathPauseMs ?? settings.zhBreathPauseMs ?? personaObj.breathPauseMs ?? 155)));
  const zhVolume = Math.max(0, Math.min(1, Number(options.zhVolume ?? options.volume ?? settings.zhVolume ?? settings.volume ?? 1.0)));

  return {
    settings,
    zhRegion,
    regionProfile,
    zhPersona,
    personaObj,
    voice,
    voiceMeta,
    rawPitch,
    smartPitch,
    smartPitchDelta: +smartPitchDelta.toFixed(2),
    zhRate,
    zhPitch,
    zhBreathPauseMs,
    zhVolume
  };
}

export function getChineseVoiceDiagnostics(settingsOverride = null) {
  const cfg = getChineseSpeechDefaults(settingsOverride || {});
  const availableZhVoices = getAvailableChineseVoices(cfg.zhRegion, cfg.zhPersona);
  const regionMatch = cfg.voiceMeta.region === cfg.zhRegion || (cfg.zhRegion === 'zh-SG' && cfg.voiceMeta.region === 'zh-CN');
  const genderMatch = cfg.voiceMeta.gender === cfg.personaObj.gender;
  const missingCantonese = cfg.zhRegion === 'zh-HK' && cfg.voiceMeta.region !== 'zh-HK';

  let statusTier = 'fallback';
  let statusLabel = '';
  let recommendation = '';

  if (!cfg.voice) {
    statusLabel = 'Chưa tìm thấy gói giọng tiếng Trung trên trình duyệt';
    recommendation = 'Mở web bằng Microsoft Edge (có sẵn 10+ giọng Neural miễn phí: Xiaoxiao, Yunxi, Yunjian, HsiaoChen, HiuGaai) hoặc cài gói Chinese (Simplified) trong Windows Settings.';
  } else if (missingCantonese) {
    statusTier = 'simulated';
    statusLabel = `⚠️ Máy chưa có giọng Quảng Đông (zh-HK) — hiện chỉ có ${cfg.voice.name} (${cfg.voice.lang})`;
    recommendation = 'Tiếng Quảng Đông (6 thanh điệu) khác hoàn toàn tiếng Phổ Thông. Hãy mở bằng Microsoft Edge (có sẵn HiuGaai / WanLung zh-HK) để nghe đúng Quảng Đông.';
  } else if (regionMatch && genderMatch && cfg.voiceMeta.isNeural) {
    statusTier = 'optimal';
    statusLabel = `Đang dùng giọng Neural chuẩn ${cfg.zhRegion} (${cfg.voice.name})`;
    recommendation = 'Khớp đúng vùng miền & giới tính. Các thanh điệu được bảo toàn chuẩn xác.';
  } else if (regionMatch && genderMatch) {
    statusTier = 'good';
    statusLabel = `Đang dùng giọng hệ thống ${cfg.zhRegion} (${cfg.voice.name})`;
    recommendation = 'Mở bằng Microsoft Edge để có thêm giọng Neural truyền cảm hơn (Xiaoxiao, Yunxi, Yunjian, HsiaoChen).';
  } else {
    statusTier = 'simulated';
    const notes = [];
    if (!regionMatch) notes.push(`thiếu gói ${cfg.zhRegion} (đang dùng ${cfg.voice.lang})`);
    if (!genderMatch) notes.push(`thiếu giọng ${cfg.personaObj.gender === 'male' ? 'nam' : 'nữ'} (tự chỉnh tông ${cfg.smartPitchDelta >= 0 ? '+' : ''}${cfg.smartPitchDelta.toFixed(2)})`);
    statusLabel = `Đang mô phỏng: ${notes.join(' & ')}`;
    recommendation = 'Cloudflare Workers AI hiện chỉ có TTS tiếng Anh (MeloTTS đã ngừng). Để có đủ 8 giọng Neural tiếng Trung thật (nam/nữ Bắc Kinh, Đài Loan, Hồng Kông), hãy mở web trên Microsoft Edge hoặc cài gói giọng Chinese trên Windows.';
  }

  return {
    region: cfg.zhRegion,
    regionProfile: cfg.regionProfile,
    persona: cfg.personaObj,
    matchedVoiceName: cfg.voice?.name || null,
    matchedVoiceURI: cfg.voice ? (cfg.voice.voiceURI || cfg.voice.name) : '',
    matchedVoiceLang: cfg.voice?.lang || '',
    badge: cfg.voiceMeta.badge,
    regionMatch,
    genderMatch,
    missingCantonese,
    effectivePitch: cfg.zhPitch,
    smartPitchDelta: cfg.smartPitchDelta,
    effectiveRate: cfg.zhRate,
    breathPauseMs: cfg.zhBreathPauseMs,
    availableZhVoices,
    statusTier,
    statusLabel,
    recommendation
  };
}

// ============================================================================
// VIETNAMESE VOICE MATCHING & DIAGNOSTICS
// ============================================================================

export function formatVietnameseForSpeech(rawMeaning) {
  if (!rawMeaning) return '';
  const original = String(rawMeaning).trim();
  const stripped = original
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped || original;
}

function classifyVietnameseVoice(voice) {
  if (!voice) {
    return {
      isNamMinh: false, isMicrosoftAn: false, isHoaiMy: false, isLinh: false,
      isGoogleMale: false, isGoogleFemale: false, isExplicitMale: false, isExplicitFemale: false,
      isNeural: false, isHanoiNeural: false, genderTag: 'unknown', badge: 'Mặc định trình duyệt'
    };
  }
  const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const isNamMinh = /nam\s*minh|vi-vn-namminh/i.test(combined);
  const isMicrosoftAn = /\bmicrosoft\s+an\b|\ban\s+online\b|\ban\s*-\s*vietnamese|\ban\s+desktop/i.test(combined);
  const isHoaiMy = /hoai\s*my|vi-vn-hoaimy/i.test(combined);
  const isLinh = /\blinh\b/i.test(combined);
  const isGoogleMale = /(wavenet|neural2|standard|chirp3?-hd|studio)-[bd]\b/i.test(combined) || /vi-vn-x-gft/i.test(combined);
  const isGoogleFemale = /google\s+ti[eế]ng\s+vi[eệ]t/i.test(combined) || /(wavenet|neural2|standard)-[ac]\b/i.test(combined) || /vi-vn-x-vid/i.test(combined);

  const isExplicitMale = isNamMinh || isMicrosoftAn || isGoogleMale || /\b(male|man)\b/i.test(combined);
  const isExplicitFemale = !isExplicitMale && (isHoaiMy || isLinh || isGoogleFemale || /\b(female|woman)\b/i.test(combined));
  const isNeural = /online\s*\(natural\)|natural|neural|google|enhanced|premium|siri/i.test(combined);
  const isHanoiNeural = isNamMinh && isNeural;

  let badge = 'Giọng hệ thống vi-VN';
  if (isHanoiNeural) badge = 'Neural Nam Hà Nội HD';
  else if (isNamMinh) badge = 'Nam Hà Nội';
  else if (isMicrosoftAn) badge = 'Nam Windows (Offline)';
  else if (isGoogleMale && isNeural) badge = 'Nam Neural';
  else if (isGoogleMale) badge = 'Nam vi-VN';
  else if (isHoaiMy) badge = 'Neural Nữ Hà Nội';
  else if (isLinh) badge = 'Nữ Apple (Linh)';
  else if (isGoogleFemale) badge = 'Nữ Google (Neural)';
  else if (isExplicitMale) badge = 'Giọng Nam vi-VN';
  else if (isExplicitFemale) badge = 'Giọng Nữ vi-VN';

  return {
    isNamMinh, isMicrosoftAn, isHoaiMy, isLinh, isGoogleMale, isGoogleFemale,
    isExplicitMale, isExplicitFemale, isNeural, isHanoiNeural,
    genderTag: isExplicitMale ? 'male' : isExplicitFemale ? 'female' : 'unknown',
    badge
  };
}

function scoreVietnameseVoice(voice, personaObj, isFemaleTarget) {
  const nameLower = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const langNorm = (voice.lang || '').toLowerCase().replace('_', '-');
  const meta = classifyVietnameseVoice(voice);
  let score = 0;

  if (langNorm === 'vi-vn') score += 90;
  else if (langNorm.startsWith('vi')) score += 60;
  if (meta.isNeural) score += 130;
  if (/online\s*\(natural\)|neural/i.test(nameLower)) score += 90;

  if (!isFemaleTarget) {
    if (meta.isNamMinh) score += 460;
    else if (meta.isGoogleMale) score += 290;
    else if (meta.isMicrosoftAn) score += 260;
    else if (meta.isExplicitMale) score += 180;
    if (meta.isExplicitFemale) score -= 280;
  } else {
    if (personaObj?.id === 'saigon_female_soft' && meta.isLinh) score += 420;
    if (personaObj?.id === 'hanoi_female_warm' && meta.isHoaiMy) score += 420;
    if (meta.isExplicitFemale) score += 220;
    if (meta.isExplicitMale) score -= 240;
  }

  (personaObj?.keywords || []).forEach((kw, idx) => {
    if (nameLower.includes(kw)) score += Math.max(20, 120 - idx * 8);
  });
  return score;
}

export function getAvailableVietnameseVoices(personaOrGender = null) {
  const voices = getRawSpeechVoices();
  const settings = getVoiceSettings();
  const key = personaOrGender || settings.viPersona || 'hanoi_male_warm';
  const personaObj = VIETNAMESE_VOICE_PERSONAS[key] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
  const isFemaleTarget = key === 'female' || key === 'kid' || personaObj.gender === 'female';

  return (voices || [])
    .filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('vi'))
    .map((v) => {
      const meta = classifyVietnameseVoice(v);
      return {
        name: v.name,
        voiceURI: v.voiceURI || v.name,
        lang: v.lang,
        localService: Boolean(v.localService),
        isNeural: meta.isNeural,
        isHanoiNeural: meta.isHanoiNeural,
        isTrueMale: meta.isExplicitMale,
        genderTag: meta.genderTag,
        badge: meta.badge,
        score: scoreVietnameseVoice(v, personaObj, isFemaleTarget)
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function findBestVietnameseVoice(personaOrGender = null, explicitVoiceURI = '') {
  const voices = getRawSpeechVoices();
  const viVoices = (voices || []).filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('vi'));
  if (viVoices.length === 0) return null;

  const settings = getVoiceSettings();
  const targetURI = String(explicitVoiceURI !== undefined && explicitVoiceURI !== '' ? explicitVoiceURI : (settings.viVoiceURI || '')).trim();
  if (targetURI) {
    const exact = viVoices.find((v) => (v.voiceURI || v.name) === targetURI || v.name === targetURI);
    if (exact) return exact;
  }

  const key = personaOrGender || settings.viPersona || 'hanoi_male_warm';
  const personaObj = VIETNAMESE_VOICE_PERSONAS[key]
    || (key === 'female' || key === 'kid' ? VIETNAMESE_VOICE_PERSONAS.hanoi_female_warm : VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm);
  const isFemaleTarget = key === 'female' || key === 'kid' || personaObj.gender === 'female';

  let best = viVoices[0];
  let bestScore = -99999;
  for (const v of viVoices) {
    const s = scoreVietnameseVoice(v, personaObj, isFemaleTarget);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function getVietnameseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const viPersonaKey = options.viPersona || settings.viPersona || 'hanoi_male_warm';
  const persona = VIETNAMESE_VOICE_PERSONAS[viPersonaKey] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
  const viModeKey = options.viMode || settings.viMode || 'natural';
  const readingMode = VIETNAMESE_READING_MODES[viModeKey] || VIETNAMESE_READING_MODES.natural;

  const warmth = Math.max(0, Math.min(1, Number(options.viWarmth ?? settings.viWarmth ?? persona.warmth ?? 0.85)));
  const explicitViRate = options.viRate !== undefined ? Number(options.viRate) : undefined;
  const baseRate = Math.max(0.55, Math.min(1.4, Number.isFinite(explicitViRate) ? explicitViRate : Number(settings.viRate ?? persona.rate ?? 0.9)));
  const slowFactor = options.slow ? 0.78 : readingMode.rateMultiplier;
  const effectiveRate = +Math.max(0.5, Math.min(1.45, baseRate * slowFactor)).toFixed(2);

  const explicitViPitch = options.viPitch !== undefined ? Number(options.viPitch) : undefined;
  const rawPitch = Math.max(0.6, Math.min(1.3, Number.isFinite(explicitViPitch) ? explicitViPitch : Number(settings.viPitch ?? persona.pitch ?? 0.94)));

  const smartPitch = options.viSmartPitch !== undefined ? Boolean(options.viSmartPitch) : (settings.viSmartPitch !== false);
  const voiceURI = options.viVoiceURI !== undefined ? options.viVoiceURI : (settings.viVoiceURI || '');
  const voice = findBestVietnameseVoice(viPersonaKey, voiceURI);
  const voiceMeta = classifyVietnameseVoice(voice);

  let smartPitchDelta = 0;
  if (smartPitch && persona.gender === 'male') {
    if (voiceMeta.isHanoiNeural || voiceMeta.isNamMinh) smartPitchDelta = 0;
    else if (voiceMeta.isExplicitMale) smartPitchDelta = -0.04;
    else smartPitchDelta = persona.fallbackPitchShift ?? -0.18;
  } else if (smartPitch && persona.gender === 'female' && voiceMeta.isExplicitMale) {
    smartPitchDelta = 0.14;
  }

  const warmthPitchOffset = persona.gender === 'male' ? -0.04 * (warmth - 0.5) : 0;
  const effectivePitch = +Math.max(0.56, Math.min(1.32, rawPitch + smartPitchDelta + warmthPitchOffset + (readingMode.pitchOffset || 0) + (options.pitchBoost || 0))).toFixed(2);

  const basePause = Math.max(40, Math.min(450, Number(options.viBreathPauseMs ?? settings.viBreathPauseMs ?? persona.breathPauseMs ?? 170)));
  const breathPauseMs = Math.round(basePause * readingMode.pauseMultiplier * (0.85 + warmth * 0.3));
  const volume = Math.max(0, Math.min(1, Number(options.viVolume ?? options.volume ?? settings.viVolume ?? settings.volume ?? 1.0)));

  return {
    persona,
    readingMode,
    voice,
    voiceMeta,
    warmth,
    rawPitch,
    smartPitch,
    smartPitchDelta: +smartPitchDelta.toFixed(2),
    effectivePitch,
    effectiveRate,
    breathPauseMs,
    volume
  };
}

export function getVietnameseVoiceDiagnostics(settingsOverride = null) {
  const cfg = getVietnameseSpeechDefaults(settingsOverride || {});
  const availableViVoices = getAvailableVietnameseVoices(cfg.persona.id);
  const wantsMale = cfg.persona.gender === 'male';

  let statusTier = 'fallback';
  let statusLabel = 'Chưa tìm thấy gói giọng vi-VN trên trình duyệt';
  let recommendation = 'Mở trang bằng Microsoft Edge (có sẵn Microsoft NamMinh Online - giọng nam Hà Nội Neural miễn phí & HoaiMy nữ Hà Nội) hoặc cài gói Tiếng Việt trên Windows.';

  if (cfg.voice) {
    if (wantsMale && cfg.voiceMeta.isHanoiNeural) {
      statusTier = 'optimal';
      statusLabel = 'Đang dùng giọng Neural Nam Hà Nội thật (NamMinh)';
      recommendation = 'Chất lượng tốt nhất: âm sắc nam Hà Nội tự nhiên, trầm ấm & không cần hạ tông giả lập.';
    } else if (wantsMale && cfg.voiceMeta.isExplicitMale) {
      statusTier = 'good';
      statusLabel = `Đang dùng giọng Nam thật (${cfg.voiceMeta.badge})`;
      recommendation = 'Mở web trên Microsoft Edge để nâng cấp lên Microsoft NamMinh Online (Natural) mượt hơn nữa.';
    } else if (wantsMale) {
      statusTier = 'simulated';
      statusLabel = `Trình duyệt chỉ có giọng nền ${cfg.voiceMeta.isExplicitFemale ? 'nữ' : 'mặc định'} — đã tự hạ trầm (${cfg.smartPitchDelta.toFixed(2)})`;
      recommendation = 'Chrome/Cốc Cốc thường chỉ có sẵn Google Tiếng Việt (nữ). Hãy mở web bằng Microsoft Edge để nghe Microsoft NamMinh (Nam Hà Nội thật), hoặc cài Microsoft An trong Windows Settings.';
    } else if (cfg.persona.regionId === 'central') {
      statusTier = 'simulated';
      statusLabel = `Đang dùng ${cfg.voice.name} (mô phỏng nhịp chậm miền Trung)`;
      recommendation = 'Các trình duyệt phổ thông chưa cài sẵn giọng Huế/Đà Nẵng riêng; hệ thống đã điều chỉnh nhịp nghỉ & âm sắc êm chậm nhất có thể.';
    } else {
      statusTier = cfg.voiceMeta.isNeural ? 'optimal' : 'good';
      statusLabel = `Đang dùng ${cfg.voice.name}`;
      recommendation = cfg.persona.regionId === 'south' && !cfg.voiceMeta.isLinh
        ? 'Giọng nữ miền Nam thật (Apple Linh) có sẵn trên iPhone/iPad/Mac; trên Windows hệ thống dùng giọng nữ vi-VN tối ưu kèm nhịp mềm mại.'
        : 'Đã khớp giọng nữ tiếng Việt khả dụng trên thiết bị.';
    }
  }

  return {
    persona: cfg.persona,
    readingMode: cfg.readingMode,
    matchedVoiceName: cfg.voice?.name || null,
    matchedVoiceURI: cfg.voice ? (cfg.voice.voiceURI || cfg.voice.name) : '',
    isTrueMaleVoice: cfg.voiceMeta.isExplicitMale,
    isHanoiNeural: cfg.voiceMeta.isHanoiNeural,
    isNeural: cfg.voiceMeta.isNeural,
    genderTag: cfg.voiceMeta.genderTag,
    badge: cfg.voiceMeta.badge,
    rawPitch: cfg.rawPitch,
    effectivePitch: cfg.effectivePitch,
    smartPitchDelta: cfg.smartPitchDelta,
    effectiveRate: cfg.effectiveRate,
    breathPauseMs: cfg.breathPauseMs,
    availableViVoices,
    statusTier,
    statusLabel,
    recommendation
  };
}

// ============================================================================
// CORE AUDIO & CLOUD NEURAL TTS PLAYBACK
// ============================================================================

function playAudioUrl(url, rate, volume, myToken) {
  return new Promise((resolve) => {
    if (myToken !== playbackToken || typeof Audio === 'undefined') {
      resolve(false);
      return;
    }
    const audio = new Audio();
    currentAudioElement = audio;
    const targetRate = Math.max(0.4, Math.min(1.8, Number(rate) || 1.0));
    try {
      audio.defaultPlaybackRate = targetRate;
      audio.playbackRate = targetRate;
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
    } catch {}
    audio.volume = Math.max(0, Math.min(1, Number(volume) || 1.0));
    audio.src = url;

    const reapplyRate = () => {
      try {
        if (audio) {
          audio.defaultPlaybackRate = targetRate;
          audio.playbackRate = targetRate;
        }
      } catch {}
    };
    ['loadedmetadata', 'canplay', 'play', 'playing'].forEach((ev) => audio.addEventListener(ev, reapplyRate));

    let finished = false;
    let stallTimer = null;
    const done = (ok) => {
      if (finished) return;
      finished = true;
      clearTimeout(stallTimer);
      if (currentAudioElement === audio) currentAudioElement = null;
      resolve(ok);
    };
    audio.addEventListener('playing', () => clearTimeout(stallTimer), { once: true });
    stallTimer = setTimeout(() => {
      try { audio.pause(); } catch {}
      done(false);
    }, 5500);
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    audio.play().then(reapplyRate).catch(() => done(false));
  });
}

function chunkTextForCloudTts(text, maxLen = 380) {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];
  const sentences = cleaned.split(/(?<=[.!?…;:])\s+/).filter(Boolean);
  const chunks = [];
  let buf = '';
  for (const s of sentences) {
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen).trim());
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.filter(Boolean);
}

async function tryPlayCloudNeuralChunk(cleanedChunk, enCfg, myToken) {
  let token = '';
  try { token = localStorage.getItem('v5_auth_token') || ''; } catch {}
  if (!token) return false;
  const cacheKey = `${enCfg.persona.id}|${cleanedChunk}`;

  const cached = cloudAudioCache.get(cacheKey);
  if (cached) {
    cloudAudioCache.delete(cacheKey);
    cloudAudioCache.set(cacheKey, cached);
    setLastPlaybackSource({
      engine: 'cloud_neural',
      label: `Cloud Neural HD • ${enCfg.persona.title}`,
      speaker: cached.speaker,
      model: cached.model,
      accent: enCfg.accent,
      cached: true
    });
    return playAudioUrl(cached.blobUrl, enCfg.effectiveRate, enCfg.volume, myToken);
  }

  const controller = new AbortController();
  currentTtsAbort = controller;
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch('/api/v1/tts/speak', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ voiceId: enCfg.persona.id, text: cleanedChunk })
    });
    clearTimeout(timer);
    if (currentTtsAbort === controller) currentTtsAbort = null;
    if (myToken !== playbackToken) return false;

    if (res.status === 501 || res.status === 503 || res.status === 404) {
      cloudTtsSessionDisabled = true;
      return false;
    }
    if (!res.ok) return false;

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('audio/') && !ct.includes('application/octet-stream')) return false;

    const blob = await res.blob();
    if (!blob || blob.size < 64 || myToken !== playbackToken) return false;

    const blobUrl = URL.createObjectURL(blob);
    if (cloudAudioCache.size >= MAX_CLOUD_CACHE) {
      const oldestKey = cloudAudioCache.keys().next().value;
      const oldest = cloudAudioCache.get(oldestKey);
      cloudAudioCache.delete(oldestKey);
      if (oldest?.blobUrl) {
        try { URL.revokeObjectURL(oldest.blobUrl); } catch {}
      }
    }
    cloudAudioCache.set(cacheKey, {
      blobUrl,
      model: enCfg.cloudSpec.model,
      speaker: enCfg.cloudSpec.speaker
    });
    setLastPlaybackSource({
      engine: 'cloud_neural',
      label: `Cloud Neural HD • ${enCfg.persona.title}`,
      speaker: enCfg.cloudSpec.speaker,
      model: enCfg.cloudSpec.model,
      accent: enCfg.accent,
      cached: res.headers.get('X-TTS-Cache') === 'HIT'
    });
    return playAudioUrl(blobUrl, enCfg.effectiveRate, enCfg.volume, myToken);
  } catch {
    clearTimeout(timer);
    if (currentTtsAbort === controller) currentTtsAbort = null;
    return false;
  }
}

async function tryPlayCloudNeuralTts(text, enCfg, myToken) {
  if (cloudTtsSessionDisabled || !enCfg.cloudSpec) return false;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return false;
  const chunks = chunkTextForCloudTts(text, 380);
  if (chunks.length === 0) return false;
  for (let i = 0; i < chunks.length; i += 1) {
    if (myToken !== playbackToken) return false;
    const ok = await tryPlayCloudNeuralChunk(chunks[i], enCfg, myToken);
    if (!ok) return false;
    if (i < chunks.length - 1 && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, Math.min(240, enCfg.breathPauseMs || 150)));
    }
  }
  return true;
}

async function playSingleUtterance(cleanText, options, myToken) {
  const settings = getVoiceSettings();
  const isExpressive = options.expressive !== undefined ? Boolean(options.expressive) : (settings.expressive !== false);

  const forceVi = options.lang && String(options.lang).toLowerCase().startsWith('vi');
  const forceZh = options.lang && String(options.lang).toLowerCase().startsWith('zh');
  const forceEn = options.lang && String(options.lang).toLowerCase().startsWith('en');
  const isChinese = forceZh || (!forceVi && !forceEn && /[\u4E00-\u9FFF]/.test(cleanText));
  const isVietnamese = !isChinese && (forceVi || (!forceEn && /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(cleanText)));

  const viCfg = isVietnamese ? getVietnameseSpeechDefaults(options) : null;
  const zhCfg = isChinese ? getChineseSpeechDefaults(options) : null;
  const enCfg = (!isChinese && !isVietnamese) ? getEnglishSpeechDefaults(options) : null;

  const effectiveVolume = isVietnamese ? viCfg.volume : isChinese ? zhCfg.zhVolume : enCfg.volume;
  if (effectiveVolume <= 0.005) return true;
  if (myToken !== playbackToken) return false;

  // 1. English Cloud Neural HD (Deepgram Aura-2 / Aura-1) — real distinct studio actors across ALL browsers!
  if (enCfg && enCfg.engineMode === 'cloud_neural' && enCfg.cloudSpec) {
    const cloudOk = await tryPlayCloudNeuralTts(cleanText, enCfg, myToken);
    if (cloudOk || myToken !== playbackToken) return cloudOk;
  }

  // 2. Web Speech API with authentic per-clause prosody contour
  const speakWebClause = (clauseText, clausePitch, clauseRate) => {
    return new Promise((resolve) => {
      if (myToken !== playbackToken || !('speechSynthesis' in window)) {
        resolve(false);
        return;
      }
      try {
        const utterance = new SpeechSynthesisUtterance(clauseText);
        if (isChinese) {
          utterance.lang = zhCfg.zhRegion;
          if (zhCfg.voice) utterance.voice = zhCfg.voice;
        } else if (isVietnamese) {
          utterance.lang = 'vi-VN';
          if (viCfg.voice) utterance.voice = viCfg.voice;
        } else {
          utterance.lang = enCfg.accentProfile.langCode;
          if (enCfg.voice) utterance.voice = enCfg.voice;
        }
        const clampedRate = Math.max(0.35, Math.min(1.8, clauseRate));
        utterance.rate = clampedRate;
        utterance.pitch = Math.max(0.5, Math.min(1.8, clausePitch));
        utterance.volume = effectiveVolume;

        let done = false;
        const finish = (ok) => {
          if (done) return;
          done = true;
          clearTimeout(guardTimer);
          resolve(ok);
        };
        const guardMs = Math.min(18000, Math.max(4000, Math.ceil((clauseText.length * 210) / Math.max(0.45, clampedRate))));
        const guardTimer = setTimeout(() => finish(true), guardMs);
        utterance.onend = () => finish(true);
        utterance.onerror = () => finish(false);
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('[NativeSpeechEngine] WebSpeech error:', err);
        resolve(false);
      }
    });
  };

  const playViaWebSpeech = async () => {
    const plan = buildProsodyPlan(cleanText, isVietnamese ? {
      lang: 'vi',
      persona: viCfg.persona,
      baseRate: viCfg.effectiveRate,
      basePitch: viCfg.effectivePitch,
      warmth: viCfg.warmth,
      breathPauseMs: viCfg.breathPauseMs,
      expressive: isExpressive
    } : isChinese ? {
      lang: 'zh',
      region: zhCfg.zhRegion,
      persona: zhCfg.personaObj,
      baseRate: zhCfg.zhRate,
      basePitch: zhCfg.zhPitch,
      breathPauseMs: zhCfg.zhBreathPauseMs,
      expressive: isExpressive
    } : {
      lang: 'en',
      accent: enCfg.accent,
      persona: enCfg.persona,
      baseRate: enCfg.effectiveRate,
      basePitch: enCfg.effectivePitch,
      warmth: enCfg.warmth,
      breathPauseMs: enCfg.breathPauseMs,
      expressive: isExpressive
    });

    if (plan.length === 0) return true;

    setLastPlaybackSource({
      engine: 'web_speech',
      label: isVietnamese
        ? `${viCfg.voice?.name || 'vi-VN'} • ${viCfg.persona.shortTitle}`
        : isChinese
          ? `${zhCfg.voice?.name || zhCfg.zhRegion} • ${zhCfg.personaObj.shortTitle}`
          : `${enCfg.voice?.name || enCfg.accentProfile.langCode} • ${enCfg.persona.shortTitle}`,
      accent: isVietnamese ? viCfg.persona.region : isChinese ? zhCfg.zhRegion : enCfg.accent,
      cached: false
    });

    for (let i = 0; i < plan.length; i += 1) {
      if (myToken !== playbackToken) return false;
      const step = plan[i];
      const ok = await speakWebClause(step.text, step.pitch, step.rate);
      if (!ok) return false;
      if (step.pauseAfterMs > 0 && myToken === playbackToken) {
        await new Promise((r) => setTimeout(r, step.pauseAfterMs));
      }
    }
    return true;
  };

  // 3. Optional Youdao Studio MP3 for short US/UK words in 'studio' mode (never AU/IE!)
  const isSingleEnglishWord = Boolean(enCfg) && /^[a-zA-Z0-9\s'-]+$/.test(cleanText) && cleanText.split(/\s+/).length <= 3;
  if (isSingleEnglishWord && enCfg.engineMode === 'studio' && enCfg.accentProfile.humanVoiceType) {
    const studioUrl = getNativeHumanAudioUrl(cleanText, enCfg.accent);
    if (studioUrl) {
      setLastPlaybackSource({ engine: 'studio_mp3', label: `Từ điển Studio (${enCfg.accent})`, accent: enCfg.accent, cached: false });
      const ok = await playAudioUrl(studioUrl, enCfg.effectiveRate, enCfg.volume, myToken);
      if (ok || myToken !== playbackToken) return ok;
    }
  }

  const webOk = await playViaWebSpeech();
  if (!webOk && isSingleEnglishWord && enCfg.accentProfile.humanVoiceType && myToken === playbackToken) {
    const studioUrl = getNativeHumanAudioUrl(cleanText, enCfg.accent);
    if (studioUrl) {
      setLastPlaybackSource({ engine: 'studio_mp3', label: `Từ điển Studio (${enCfg.accent})`, accent: enCfg.accent, cached: false });
      return playAudioUrl(studioUrl, enCfg.effectiveRate, enCfg.volume, myToken);
    }
  }
  return webOk;
}

// ============================================================================
// PUBLIC SPEAKING APIs (100% BACKWARDS-COMPATIBLE)
// ============================================================================

export async function speakWord(text, options = {}) {
  if (!text || typeof window === 'undefined') return;
  const settings = getVoiceSettings();
  const repeatTotal = options.repeat !== undefined ? options.repeat : (settings.repeatCount || 1);
  const repeatDelay = options.repeatDelayMs !== undefined ? options.repeatDelayMs : (settings.repeatDelayMs || 500);
  const cleanText = String(text).trim();
  if (!cleanText) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    for (let i = 0; i < repeatTotal; i += 1) {
      if (myToken !== playbackToken) break;
      await playSingleUtterance(cleanText, options, myToken);
      if (myToken !== playbackToken) break;
      if (i < repeatTotal - 1) await new Promise((r) => setTimeout(r, repeatDelay));
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakVietnamese(text, options = {}) {
  if (!text || typeof window === 'undefined') return;
  const cleanText = cleanTextForSpeech(text);
  if (!cleanText) return;

  const { rate, pitch: _p, gender: _g, accent: _a, ...viSafeOpts } = options;
  if (viSafeOpts.viRate === undefined && rate !== undefined && options.accent === undefined) {
    viSafeOpts.viRate = rate;
  }
  const repeatTotal = options.repeat !== undefined ? options.repeat : 1;
  const repeatDelay = options.repeatDelayMs !== undefined ? options.repeatDelayMs : 550;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    for (let i = 0; i < repeatTotal; i += 1) {
      if (myToken !== playbackToken) break;
      await playSingleUtterance(cleanText, {
        ...viSafeOpts,
        lang: 'vi-VN',
        expressive: options.expressive !== undefined ? options.expressive : true
      }, myToken);
      if (myToken !== playbackToken) break;
      if (i < repeatTotal - 1) await new Promise((r) => setTimeout(r, repeatDelay));
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Vietnamese playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

function buildVietnameseFollowupOptions(options = {}) {
  const { rate: _r, pitch: _p, gender: _g, accent: _a, enPersona: _ep, zhPersona: _zp, onStart: _os, onEnd: _oe, ...rest } = options;
  return { ...rest, lang: 'vi-VN', expressive: options.expressive !== undefined ? options.expressive : true };
}

export async function speakBilingualWord(itemOrWord, options = {}) {
  if (typeof window === 'undefined') return;
  const enText = typeof itemOrWord === 'string' ? itemOrWord.trim() : String(itemOrWord?.word || '').trim();
  const rawMeaning = typeof itemOrWord === 'string'
    ? (options.meaning || '')
    : (itemOrWord?.meaning || itemOrWord?.meaning_vi || options.meaning || '');
  const viText = formatVietnameseForSpeech(rawMeaning);
  if (!enText && !viText) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, enText || viText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (enText && myToken === playbackToken) {
      await playSingleUtterance(enText, { ...options, lang: 'en' }, myToken);
    }
    if (viText && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, options.pauseBetweenMs ?? 240));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Bilingual playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakFunnyExample(itemOrPair, options = {}) {
  if (typeof window === 'undefined') return;
  const en = String(itemOrPair?.funnyExample || itemOrPair?.ex || itemOrPair?.example || '').trim();
  const vi = String(itemOrPair?.funnyExampleVi || itemOrPair?.vi || itemOrPair?.exampleVi || '').trim();
  if (!en && !vi) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, itemOrPair?.word || en);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (en && myToken === playbackToken) {
      await playSingleUtterance(en, { ...options, lang: 'en', expressive: true, pitchBoost: 0.03 }, myToken);
    }
    if (vi && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, 260));
      if (myToken === playbackToken) {
        await playSingleUtterance(cleanTextForSpeech(vi) || vi, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Funny example playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

function extractChineseCharacters(text) {
  return String(text || '').match(/[\u4E00-\u9FFF]/g) || [];
}

export async function speakChineseWord(hanzi, meaningVi = '', options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).trim();
  const viText = formatVietnameseForSpeech(meaningVi);
  if (!zhText && !viText) return;

  const settings = getVoiceSettings();
  const effectiveZhMode = options.zhMode || settings.zhMode || 'natural';
  if (options.detailed || (!options.slow && !options.bilingual && effectiveZhMode === 'char_by_char' && zhText.length <= 8)) {
    return speakChineseDetailed(zhText, meaningVi, options);
  }
  if (!options.slow && !options.bilingual && effectiveZhMode === 'shadowing_3x') {
    return speakChineseShadowing(zhText, options);
  }

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (zhText && myToken === playbackToken) {
      await playSingleUtterance(zhText, { ...options, lang: 'zh', expressive: true }, myToken);
    }
    if (viText && options.bilingual && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, options.pauseBetweenMs ?? 240));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese speech error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakChineseDetailed(hanzi, meaningVi = '', options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).split('/')[0].trim();
  const chars = extractChineseCharacters(zhText);
  const viText = formatVietnameseForSpeech(meaningVi);
  if (!zhText) return;

  const cfg = getChineseSpeechDefaults(options);
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  const emitHighlight = (charIndex, char) => {
    window.dispatchEvent(new CustomEvent('kids-zh-char-highlight', { detail: { hanzi: zhText, charIndex, char } }));
    if (options.onCharHighlight) options.onCharHighlight(charIndex, char);
  };

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    await playSingleUtterance(zhText, { ...options, lang: 'zh', rate: Math.min(0.95, cfg.zhRate), expressive: true }, myToken);
    if (chars.length > 1 && myToken === playbackToken) {
      const charSlowRate = Math.max(0.4, Math.min(0.82, +(cfg.zhRate * 0.65).toFixed(2)));
      await new Promise((r) => setTimeout(r, 260));
      for (let i = 0; i < chars.length; i += 1) {
        if (myToken !== playbackToken) break;
        emitHighlight(i, chars[i]);
        await playSingleUtterance(chars[i], { ...options, lang: 'zh', rate: charSlowRate, expressive: false }, myToken);
        if (myToken !== playbackToken) break;
        await new Promise((r) => setTimeout(r, 170));
      }
      emitHighlight(-1, null);
    }
    if (myToken === playbackToken && chars.length > 1) {
      await new Promise((r) => setTimeout(r, 200));
      if (myToken === playbackToken) {
        await playSingleUtterance(zhText, { ...options, lang: 'zh', rate: Math.max(0.88, cfg.zhRate), expressive: true }, myToken);
      }
    }
    if (viText && options.bilingual !== false && options.includeMeaning && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, 240));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese detailed error:', err);
  } finally {
    emitHighlight(-1, null);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakChineseShadowing(hanzi, options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).trim();
  if (!zhText) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  const stages = [
    { rate: 0.6, label: '0.6x' },
    { rate: 0.85, label: '0.85x' },
    { rate: 1.02, label: '1.02x' }
  ];

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    for (let i = 0; i < stages.length; i += 1) {
      if (myToken !== playbackToken) break;
      window.dispatchEvent(new CustomEvent('kids-zh-shadowing-stage', { detail: { stageIndex: i, rate: stages[i].rate, label: stages[i].label } }));
      await playSingleUtterance(zhText, { ...options, lang: 'zh', rate: stages[i].rate, expressive: i > 0 }, myToken);
      if (i < stages.length - 1 && myToken === playbackToken) await new Promise((r) => setTimeout(r, 360));
    }
  } finally {
    window.dispatchEvent(new CustomEvent('kids-zh-shadowing-stage', { detail: { stageIndex: -1 } }));
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakChineseDialogue(turns = [], options = {}) {
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return;
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, turns[0]?.zh || 'dialogue');
  if (options.onStart) options.onStart();

  const emitTurn = (turnIdx) => {
    window.dispatchEvent(new CustomEvent('kids-zh-dialogue-turn', { detail: { turnIndex: turnIdx } }));
    if (options.onTurnChange) options.onTurnChange(turnIdx);
  };

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    for (let i = 0; i < turns.length; i += 1) {
      if (myToken !== playbackToken) break;
      const line = turns[i];
      if (!line?.zh) continue;
      emitTurn(i);
      const isMale = line.gender === 'male' || (line.gender !== 'female' && i % 2 === 1);
      const region = line.zhRegion || options.zhRegion || getVoiceSettings().zhRegion || 'zh-CN';
      const rolePersona = line.zhPersona || (region === 'zh-TW' ? (isMale ? 'yunjhe' : 'hsiaochen') : (isMale ? 'yunxi' : 'xiaoxiao'));
      const pObj = CHINESE_VOICE_PERSONAS[rolePersona];
      await playSingleUtterance(line.zh, {
        ...options,
        lang: 'zh',
        zhRegion: region,
        zhPersona: rolePersona,
        pitch: pObj?.pitch,
        zhVoiceURI: '', // Allow distinct male/female voices!
        expressive: true
      }, myToken);
      if (i < turns.length - 1 && myToken === playbackToken) {
        await new Promise((r) => setTimeout(r, options.turnDelayMs ?? 380));
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese dialogue error:', err);
  } finally {
    emitTurn(-1);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * Plays a sequence of turns with distinct speakers/accents (ideal for instant A/B comparison!).
 * Each item: `{ label, text, options }`.
 */
export async function speakSpeakerSequence(turns = [], { gapMs = 450, onStep, onEnd } = {}) {
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return;
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, turns[0]?.label || turns[0]?.text || 'compare');

  try {
    for (let i = 0; i < turns.length; i += 1) {
      if (myToken !== playbackToken) break;
      const t = turns[i];
      if (!t?.text) continue;
      setSpeakingState(true, t.label || t.text);
      if (onStep) onStep(i, t);
      await playSingleUtterance(t.text, { ...(t.options || {}), expressive: true }, myToken);
      if (i < turns.length - 1 && myToken === playbackToken) {
        await new Promise((r) => setTimeout(r, gapMs));
      }
    }
  } finally {
    if (onStep) onStep(-1, null);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (onEnd) onEnd();
    }
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try { window.speechSynthesis.getVoices(); } catch {}
}
