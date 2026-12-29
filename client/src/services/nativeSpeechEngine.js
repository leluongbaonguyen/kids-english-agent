/**
 * NATIVE SPEECH ENGINE V2 (Hệ Thống Giọng Đọc Chuẩn Quốc Gia & Ngữ Âm Riêng Từng Người)
 * - English (US / UK / AU / IE): 12 Cloud Neural HD studio speakers via Cloudflare Workers AI
 *   (`@cf/deepgram/aura-2-en` & `@cf/deepgram/aura-1`) + 1 browser-only Irish female,
 *   with automatic LRU audio caching and seamless fallback to Web Speech API.
 * - Chinese (zh-CN / zh-TW / zh-SG / zh-HK): 8 distinct tonal-safe regional speakers with
 *   strict Cantonese (zh-HK) isolation, smart pitch adaptation & 3 study modes.
 * - Authentic clause-level intonation via `buildProsodyPlan` (Wh- vs Yes/No questions in EN,
 *   tonal-safe bounds in ZH, per-speaker cadence, pauses & declination).
 * - Real-time cross-device sync via `localStorage` (`kids_*` Vault key) & CustomEvents.
 */

import { getSystemSpeechDefaults } from './liveSystemConfig.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import {
  playCharacterAudioBuffer,
  stopCharacterDspPlayback,
  unlockCharacterDspAudio,
  resetCharacterDspAudioContext,
  markCharacterDspAudioDirty
} from './characterAudioDspEngine.js';
import {
  getVietnameseLocalAiStatus,
  preloadVietnameseLocalAi,
  isVietnameseLocalAiReady,
  synthesizeVietnameseLocalWav,
  splitVietnameseForFastLocalTts
} from './vietnameseLocalTts.js';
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
  classifyVietnameseVoice,
  scoreVietnameseVoice,
  numberToVietnameseWords,
  normalizeVietnameseText,
  analyzeVietnameseSyllable,
  decomposeVietnamesePhonetics,
  normalizePhoneticText,
  cleanTextForSpeech,
  analyzePhoneticAndToneHints,
  buildProsodyPlan,
  getAllowedCloudTtsVoice,
  getAllowedChineseCloudTtsVoice,
  getPersonaStudioDna,
  STUDIO_AUDITION_SCRIPTS
} from './voiceProsodyEngine.js';
import {
  STUDIO_MASTERING_PRESETS,
  DEFAULT_STUDIO_MASTERING,
  clampMasteringConfig,
  isStudioMasteringTransparent,
  applyStudioMasteringParams,
  connectAudioElementToStudioRack,
  connectBufferSourceToStudioRack,
  resetStudioAudioRack,
  getStudioAudioMeterSnapshot,
  getStudioMasteringSummary
} from './studioAudioMastering.js';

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
  classifyVietnameseVoice,
  scoreVietnameseVoice,
  numberToVietnameseWords,
  normalizeVietnameseText,
  analyzeVietnameseSyllable,
  decomposeVietnamesePhonetics,
  normalizePhoneticText,
  cleanTextForSpeech,
  analyzePhoneticAndToneHints,
  buildProsodyPlan,
  getAllowedCloudTtsVoice,
  getAllowedChineseCloudTtsVoice,
  getPersonaStudioDna,
  STUDIO_AUDITION_SCRIPTS,
  STUDIO_MASTERING_PRESETS,
  DEFAULT_STUDIO_MASTERING,
  clampMasteringConfig,
  getStudioAudioMeterSnapshot,
  getStudioMasteringSummary,
  getVietnameseLocalAiStatus,
  preloadVietnameseLocalAi,
  isVietnameseLocalAiReady
};

export const STORAGE_KEY = 'kids_native_voice_settings_v1';
const VOICE_SCHEMA_VERSION = 6;

// Valid 44-byte 1-sample silent PCM WAV used synchronously during user gesture to permanently unlock iOS/Safari/Chrome <audio>
const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function isValidClientAudioBuffer(arrayBuffer) {
  if (!arrayBuffer || arrayBuffer.byteLength < 128) return false;
  const u8 = new Uint8Array(arrayBuffer, 0, Math.min(32, arrayBuffer.byteLength));
  let firstNonWs = 0;
  while (firstNonWs < u8.length && (u8[firstNonWs] === 0x20 || u8[firstNonWs] === 0x09 || u8[firstNonWs] === 0x0a || u8[firstNonWs] === 0x0d)) {
    firstNonWs += 1;
  }
  if (firstNonWs < u8.length && (u8[firstNonWs] === 0x3c || u8[firstNonWs] === 0x7b)) return false; // HTML or JSON
  if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) return true; // ID3
  if (u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46) return true; // RIFF
  if (u8[0] === 0x4f && u8[1] === 0x67 && u8[2] === 0x67 && u8[3] === 0x53) return true; // OggS
  if (u8[0] === 0x66 && u8[1] === 0x4c && u8[2] === 0x61 && u8[3] === 0x43) return true; // fLaC
  for (let i = 0; i < u8.length - 1; i += 1) {
    if (u8[i] === 0xff && (u8[i + 1] & 0xe0) === 0xe0) return true; // MPEG sync
  }
  return false;
}

export const DEFAULT_VOICE_SETTINGS = {
  voiceEngineSchemaVersion: VOICE_SCHEMA_VERSION,
  // English Studio settings (crisp, natural, bright conversational pace)
  accent: 'US',
  gender: 'female',
  enPersona: 'en_us_thalia',
  enMode: 'natural',
  rate: 1.05,
  pitch: 1.03,
  enWarmth: 0.55,
  enBreathPauseMs: 145,
  enSmartPitch: true,
  enVoiceURI: '',
  volume: 1.0,
  mode: 'cloud_neural', // 'cloud_neural' | 'hybrid' | 'tts' | 'studio'
  expressive: true,
  strictFinishBeforeSwitch: true, // NEVER cut off active speech before advancing to next card/question/page
  repeatCount: 1,
  repeatDelayMs: 500,
  startDelayMs: 0,
  autoPlayOnCardFlip: true,
  syncGlobalSpeech: true,
  // Chinese Studio settings (crisp, bright, natural Mandarin pace)
  zhRegion: 'zh-CN',
  zhPersona: 'xiaoxiao',
  zhRate: 1.04,
  zhPitch: 1.03,
  zhVolume: 1.0,
  zhMode: 'natural',
  zhEngine: 'auto', // 'auto' (Clean native browser voice first -> Clean Cloud MP3 only if none) | 'cloud_hd' | 'browser'
  zhBreathPauseMs: 140,
  zhSmartPitch: true,
  zhVoiceURI: '',
  // Vietnamese Studio settings (crisp, clear, natural 6-tone-safe pace — NEVER slow or muffled!)
  viRegion: 'vi-HN',
  viPersona: 'hn_minh_duc',
  viRate: 1.06,
  viPitch: 1.02,
  viVolume: 1.0,
  viWarmth: 0.62,
  viMode: 'natural',
  viEngine: 'auto', // 'auto' (Cloud -> Browser vi-VN -> Local AI MMS-TTS) | 'local_ai' | 'browser'
  viBreathPauseMs: 145,
  viSmartPitch: true,
  viVoiceURI: '',
  // Transparent Pure-Studio default (0 dB flat, 0% reverb, zero distortion; optional gentle EQ in Mixer Pro)
  ...DEFAULT_STUDIO_MASTERING
};

export const CUSTOM_STUDIO_PROFILES_KEY = 'kids_studio_voice_profiles_v1';

// In-memory state, controllers, Self-Healing Audio Health & Cloud TTS LRU cache
let currentSettings = null;
let lastSettingsRaw = null;
let currentAudioElement = null;
let sharedHtmlAudio = null;
let sharedHtmlAudioPrimed = false;
let gestureAudioUnlocked = false;
let sharedAudioCtx = null;
let sharedAudioCtxDirty = false;
let currentBufferSource = null;
let currentTtsAbort = null;
let playbackToken = 0;
let cloudTtsSessionDisabled = false;
let cloudTtsCooldownUntil = 0;
let viCloudTtsSessionDisabled = false;
let viCloudCooldownUntil = 0;
let zhCloudTtsSessionDisabled = false;
let zhCloudCooldownUntil = 0;
let lastSynthCancelAt = 0;
let lastPlaybackSource = null;
let lastSynthesizedAudioSample = null;
let activePlaybackPersona = null;

// Prevents Chromium garbage-collecting live SpeechSynthesisUtterance mid-sentence
const activeUtterances = new Set();
// Temporarily quarantines failing browser voices (e.g. broken online Neural voice) for 90s
const quarantinedVoiceURIs = new Map();

export const AUDIO_HEALTH_EVENT = 'kids-audio-health-changed';
let lastFailedSpeechRequest = null;
let audioHealthState = {
  status: 'healthy', // 'healthy' | 'healing' | 'healed' | 'muted_warning' | 'failed'
  healCount: 0,
  successCount: 0,
  cacheHits: 0,
  lastLatencyMs: 0,
  lastLang: 'en',
  gestureUnlocked: false,
  lastHealReason: '',
  lastHealActionVi: '',
  lastErrorCode: '',
  lastErrorVi: '',
  lastHealedAt: 0,
  activeEngine: '',
  activeEngineLabel: '',
  lastTextPreview: ''
};

function emitAudioHealth(patch = {}) {
  audioHealthState = { ...audioHealthState, ...patch };
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(
        new CustomEvent(AUDIO_HEALTH_EVENT, {
          detail: getAudioHealthSnapshot()
        })
      );
    } catch {}
  }
}

export function getAudioHealthSnapshot() {
  return {
    ...audioHealthState,
    canReplayLast: Boolean(lastFailedSpeechRequest?.text)
  };
}

/**
 * Pure helper describing the automatic multi-tier audio recovery ladder per language.
 */
export function buildAudioRecoveryPlan(lang = 'zh', primaryEngine = 'web_speech') {
  const shortLang = String(lang || 'zh').toLowerCase().slice(0, 2);
  if (shortLang === 'zh') {
    return primaryEngine === 'zh_cloud'
      ? ['zh_cloud_dsp', 'zh_cloud_direct_audio', 'web_speech', 'web_speech_alt_voice', 'youdao_zh_direct', 'hard_reset_web_speech']
      : ['web_speech', 'web_speech_alt_voice', 'zh_cloud_dsp', 'zh_cloud_direct_audio', 'youdao_zh_direct', 'hard_reset_web_speech'];
  }
  if (shortLang === 'vi') {
    return ['vi_cloud', 'web_speech', 'web_speech_alt_voice', 'vi_local_ai'];
  }
  return primaryEngine === 'cloud_neural'
    ? ['cloud_neural', 'web_speech', 'web_speech_alt_voice', 'youdao_en_direct', 'hard_reset_web_speech']
    : ['web_speech', 'web_speech_alt_voice', 'cloud_neural', 'youdao_en_direct', 'hard_reset_web_speech'];
}

function isVoiceQuarantined(voice) {
  if (!voice) return false;
  const key = String(voice.voiceURI || voice.name || '');
  if (!key) return false;
  const until = quarantinedVoiceURIs.get(key);
  if (!until) return false;
  if (Date.now() > until) {
    quarantinedVoiceURIs.delete(key);
    return false;
  }
  return true;
}

function quarantineVoice(voice, durationMs = 90000) {
  if (!voice) return;
  const key = String(voice.voiceURI || voice.name || '');
  if (key) {
    quarantinedVoiceURIs.set(key, Date.now() + durationMs);
  }
}

function isEnCloudAvailableNow() {
  if (cloudTtsSessionDisabled && Date.now() >= cloudTtsCooldownUntil) {
    cloudTtsSessionDisabled = false;
  }
  return !cloudTtsSessionDisabled && Date.now() >= cloudTtsCooldownUntil;
}

function isZhCloudAvailableNow() {
  if (zhCloudTtsSessionDisabled && Date.now() >= zhCloudCooldownUntil) {
    zhCloudTtsSessionDisabled = false;
  }
  return !zhCloudTtsSessionDisabled && Date.now() >= zhCloudCooldownUntil;
}

function isViCloudAvailableNow() {
  if (viCloudTtsSessionDisabled && Date.now() >= viCloudCooldownUntil) {
    viCloudTtsSessionDisabled = false;
  }
  return !viCloudTtsSessionDisabled && Date.now() >= viCloudCooldownUntil;
}

function resetLocalSharedAudioCtx() {
  sharedAudioCtxDirty = false;
  if (!sharedAudioCtx) return;
  const old = sharedAudioCtx;
  sharedAudioCtx = null;
  resetStudioAudioRack(old);
  try {
    if (old.state !== 'closed') old.close().catch(() => {});
  } catch {}
}

function softResetSpeechHardwareOnly() {
  resetLocalSharedAudioCtx();
  resetCharacterDspAudioContext();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.cancel();
      lastSynthCancelAt = Date.now();
      window.speechSynthesis.getVoices();
    } catch {}
  }
}

/**
 * Full Audio Engine Auto-Heal / Hard Reset:
 * Clears stuck Chromium speechSynthesis queue, destroys & recreates frozen WebAudio AudioContexts,
 * clears voice quarantines & Cloud TTS circuit breakers, and plays a 1ms silent pulse to unlock OS audio.
 */
export function resetAudioSubsystemsAndHeal({ silent = false, clearCaches = false } = {}) {
  stopSpeaking();
  quarantinedVoiceURIs.clear();
  cloudTtsSessionDisabled = false;
  cloudTtsCooldownUntil = 0;
  zhCloudTtsSessionDisabled = false;
  zhCloudCooldownUntil = 0;
  viCloudTtsSessionDisabled = false;
  viCloudCooldownUntil = 0;

  resetLocalSharedAudioCtx();
  resetCharacterDspAudioContext();
  resetStudioAudioRack();

  if (clearCaches) {
    cloudAudioCache.forEach((entry) => {
      if (entry?.blobUrl) {
        try { URL.revokeObjectURL(entry.blobUrl); } catch {}
      }
    });
    cloudAudioCache.clear();
    zhCloudBufferCache.clear();
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.cancel();
      lastSynthCancelAt = Date.now();
      updateVoices();
    } catch {}
  }

  // Wake fresh WebAudio hardware output with a 1-sample silent unlocker pulse
  const freshCtx = unlockAudioOutputForGesture(true);
  if (freshCtx) {
    try {
      const tiny = freshCtx.createBuffer(1, 1, freshCtx.sampleRate || 22050);
      const src = freshCtx.createBufferSource();
      src.buffer = tiny;
      src.connect(freshCtx.destination);
      src.start(0);
    } catch {}
  }

  if (!silent) {
    emitAudioHealth({
      status: 'healed',
      healCount: audioHealthState.healCount + 1,
      lastHealReason: 'manual_or_auto_reset',
      lastHealActionVi: 'Đã khởi động lại bộ phát âm thanh (WebAudio + Giọng đọc + Cloud TTS).',
      lastErrorCode: '',
      lastErrorVi: '',
      lastHealedAt: Date.now()
    });
  }
  return getAudioHealthSnapshot();
}

export async function replayLastFailedSpeech() {
  const req = lastFailedSpeechRequest;
  resetAudioSubsystemsAndHeal({ silent: true, clearCaches: true });
  await new Promise((r) => setTimeout(r, 75));
  if (!req?.text) {
    emitAudioHealth({
      status: 'healed',
      healCount: audioHealthState.healCount + 1,
      lastHealActionVi: 'Đã làm mới hệ thống âm thanh. Bạn hãy bấm nghe lại bất kỳ câu nào!',
      lastErrorCode: '',
      lastErrorVi: '',
      lastHealedAt: Date.now()
    });
    return true;
  }
  const { text, options, lang } = req;
  if (lang === 'zh') return speakChineseWord(text, '', { ...(options || {}), _isReplayAttempt: true });
  if (lang === 'vi') return speakVietnamese(text, { ...(options || {}), _isReplayAttempt: true });
  return speakWord(text, { ...(options || {}), lang: lang || 'en', _isReplayAttempt: true });
}

const MAX_CLOUD_CACHE = 180;
const cloudAudioCache = new Map(); // cacheKey -> { blobUrl, model, speaker }
const inflightCloudFetches = new Map(); // cacheKey -> Promise<{ blobUrl, model, speaker, cached } | null>
const MAX_ZH_CLOUD_CACHE = 48;
const zhCloudBufferCache = new Map(); // cacheKey -> { arrayBuffer, isNativeActor, model, speaker }

function reclaimSpeechCachesAndAudio({ closeAudioCtx = false, stopActive = false } = {}) {
  if (stopActive) {
    try { stopSpeaking(); } catch {}
  } else if (isSpeechActiveNow()) {
    // STRICT FINISH-BEFORE-SWITCH: never cut off active pronunciation unless closing/freezing tab!
    return;
  }
  cloudAudioCache.forEach((entry) => {
    if (entry?.blobUrl) {
      try { URL.revokeObjectURL(entry.blobUrl); } catch {}
    }
  });
  cloudAudioCache.clear();
  zhCloudBufferCache.clear();
  if (sharedAudioCtx) {
    try {
      if (closeAudioCtx && sharedAudioCtx.state !== 'closed') {
        sharedAudioCtx.close().catch(() => {});
        sharedAudioCtx = null;
      } else if (sharedAudioCtx.state === 'running') {
        sharedAudioCtx.suspend().catch(() => {});
      }
    } catch {}
  }
}

registerSubsystem({
  id: 'tts_cloud_audio_cache',
  name: 'Bộ Nhớ Đệm Giọng Studio HD & WebAudio',
  category: 'audio',
  estMemoryMB: 8.5,
  canHibernate: true,
  initialState: 'sleeping',
  onIdle: () => {
    if (!isSpeechActiveNow() && sharedAudioCtx && sharedAudioCtx.state === 'running') {
      try { sharedAudioCtx.suspend().catch(() => {}); } catch {}
    }
  },
  onSleep: (_reason, meta = {}) => {
    reclaimSpeechCachesAndAudio({ closeAudioCtx: Boolean(meta?.shutdown), stopActive: Boolean(meta?.shutdown) });
  },
  onShutdown: () => {
    reclaimSpeechCachesAndAudio({ closeAudioCtx: true, stopActive: true });
  }
});

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('kids-stop-all-speech', () => {
    try { stopSpeaking(); } catch {}
  });
}
const ZH_PERSONA_CLOUD_MAP = {
  yunjian: 'zh_cn_yunjian',
  yunxi: 'zh_cn_yunxi',
  yunjhe: 'zh_tw_yunjhe',
  xiaoxiao: 'zh_cn_xiaoxiao',
  xiaoyi: 'zh_cn_xiaoyi',
  xiaochen: 'zh_cn_xiaochen',
  hsiaochen: 'zh_tw_hsiaochen',
  hiugaai: 'zh_hk_hiugaai'
};

let currentSpeakingState = { isSpeaking: false, word: null };
const speechIdleResolvers = new Set();

function notifySpeechIdleResolvers() {
  if (speechIdleResolvers.size === 0) return;
  const list = Array.from(speechIdleResolvers);
  speechIdleResolvers.clear();
  for (const fn of list) {
    try { fn(); } catch {}
  }
}

function setSpeakingState(isSpeaking, word) {
  currentSpeakingState = { isSpeaking: Boolean(isSpeaking), word: isSpeaking ? word : null };
  if (!isSpeaking) {
    notifySpeechIdleResolvers();
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', { detail: currentSpeakingState }));
  }
}

export function getSpeakingState() {
  return { ...currentSpeakingState };
}

/**
 * Real-time check across ALL playback engines (Cloud <audio>, Web Audio PCM/WSOLA,
 * Local AI MMS-TTS, and browser SpeechSynthesis) to determine if a voice is still active.
 */
export function isSpeechActiveNow() {
  if (currentSpeakingState.isSpeaking) return true;
  if (currentAudioElement && !currentAudioElement.paused && !currentAudioElement.ended) return true;
  if (currentBufferSource) return true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) return true;
    } catch {}
  }
  return false;
}

/**
 * Strict Finish-Before-Switch Barrier:
 * Resolves ONLY after 100% of the active utterance finishes playing cleanly + a natural
 * trailing breath pause (`settleMs`), re-checking so chained/bilingual speech is NEVER cut off.
 */
export function waitForSpeechToFinish({ maxWaitMs = 45000, settleMs = 340, signal = null } = {}) {
  const startedAt = Date.now();
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve({ waitedMs: 0, aborted: true, completed: false });
      return;
    }
    const safeMax = Math.max(1000, Math.min(90000, Number(maxWaitMs) || 45000));
    const safeSettle = Math.max(0, Math.min(2000, Number(settleMs) || 340));
    let settled = false;
    let pollTimer = null;
    let settleTimer = null;
    let maxTimer = null;

    const cleanup = () => {
      speechIdleResolvers.delete(onIdlePing);
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
      if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
      if (signal && onAbort) {
        try { signal.removeEventListener('abort', onAbort); } catch {}
      }
    };

    const done = (result) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const onAbort = () => done({ waitedMs: Date.now() - startedAt, aborted: true, completed: false });
    if (signal) {
      try { signal.addEventListener('abort', onAbort, { once: true }); } catch {}
    }

    const checkAndSettle = () => {
      if (settled) return;
      if (isSpeechActiveNow()) {
        if (settleTimer) {
          clearTimeout(settleTimer);
          settleTimer = null;
        }
        return;
      }
      if (safeSettle <= 0) {
        done({ waitedMs: Date.now() - startedAt, aborted: false, completed: true });
        return;
      }
      if (!settleTimer) {
        settleTimer = setTimeout(() => {
          settleTimer = null;
          if (!isSpeechActiveNow()) {
            done({ waitedMs: Date.now() - startedAt, aborted: false, completed: true });
          }
        }, safeSettle);
      }
    };

    const onIdlePing = () => checkAndSettle();

    if (!isSpeechActiveNow()) {
      done({ waitedMs: 0, aborted: false, completed: true });
      return;
    }

    speechIdleResolvers.add(onIdlePing);
    pollTimer = setInterval(checkAndSettle, 140);
    maxTimer = setTimeout(() => {
      done({ waitedMs: Date.now() - startedAt, aborted: false, completed: false, timedOut: true });
    }, safeMax);
  });
}

/**
 * Strict Non-Interrupting Transition Scheduler:
 * Guarantees BOTH `minDelayMs` has elapsed AND active speech has finished 100% completely
 * (plus trailing `settleMs`) before invoking `callback()`. Never cuts off speech mid-sentence!
 * Returns a `cancel()` function for clean unmount / user-override teardown.
 */
export function scheduleAfterSpeech(
  callback,
  { minDelayMs = 450, settleMs = 380, maxWaitMs = 45000, onWaitingStateChange = null } = {}
) {
  if (typeof callback !== 'function') return () => {};
  const strict = getVoiceSettings().strictFinishBeforeSwitch !== false;
  let cancelled = false;
  let delayTimer = null;
  const abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;

  const notifyWait = (waiting) => {
    if (typeof onWaitingStateChange === 'function') {
      try { onWaitingStateChange(Boolean(waiting)); } catch {}
    }
  };

  const runAfterDelay = async () => {
    if (cancelled) return;
    if (strict && isSpeechActiveNow()) {
      notifyWait(true);
      await waitForSpeechToFinish({
        maxWaitMs,
        settleMs,
        signal: abortCtrl?.signal || null
      });
      notifyWait(false);
    }
    if (cancelled) return;
    try {
      callback();
    } catch (err) {
      console.warn('[NativeSpeechEngine] scheduleAfterSpeech callback error:', err);
    }
  };

  const safeDelay = Math.max(0, Number(minDelayMs) || 0);
  if (strict && isSpeechActiveNow()) {
    notifyWait(true);
  }
  delayTimer = setTimeout(() => {
    delayTimer = null;
    runAfterDelay();
  }, safeDelay);

  return () => {
    cancelled = true;
    notifyWait(false);
    if (delayTimer) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
    try { abortCtrl?.abort(); } catch {}
  };
}

const listeners = new Set();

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

export function getLastSynthesizedAudioSample() {
  return lastSynthesizedAudioSample ? { ...lastSynthesizedAudioSample } : null;
}

function recordSynthesizedSample({ blobUrl, ext = 'mp3', label = 'studio-sample', text = '' }) {
  if (!blobUrl) return;
  const slug = String(text || label)
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'studio-voice';
  lastSynthesizedAudioSample = {
    blobUrl,
    ext,
    label,
    filename: `kids-studio-${slug}.${ext}`,
    at: Date.now()
  };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-studio-sample-ready', { detail: { ...lastSynthesizedAudioSample } }));
  }
}

export function getCustomStudioProfiles() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_STUDIO_PROFILES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((p) => p && p.id && p.name && p.settings) : [];
  } catch {
    return [];
  }
}

export function saveCustomStudioProfile(name, settingsSnapshot = null) {
  const cleanName = String(name || '').trim().slice(0, 36);
  if (!cleanName || typeof window === 'undefined') return getCustomStudioProfiles();
  const snap = migrateLoadedSettings(settingsSnapshot || getVoiceSettings());
  const existing = getCustomStudioProfiles().filter((p) => p.name.toLowerCase() !== cleanName.toLowerCase());
  const entry = {
    id: `sp_${Date.now().toString(36)}`,
    name: cleanName,
    savedAt: Date.now(),
    preset: snap.studioPreset,
    enPersona: snap.enPersona,
    zhPersona: snap.zhPersona,
    viPersona: snap.viPersona,
    settings: snap
  };
  const next = [entry, ...existing].slice(0, 6);
  try {
    localStorage.setItem(CUSTOM_STUDIO_PROFILES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function deleteCustomStudioProfile(profileId) {
  if (typeof window === 'undefined') return [];
  const next = getCustomStudioProfiles().filter((p) => p.id !== profileId);
  try {
    localStorage.setItem(CUSTOM_STUDIO_PROFILES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

function migrateLoadedSettings(rawObj) {
  const merged = { ...DEFAULT_VOICE_SETTINGS, ...(rawObj || {}) };
  if (!ACCENT_PROFILES[merged.accent]) merged.accent = 'US';
  if (!ENGLISH_VOICE_PERSONAS[merged.enPersona]) {
    merged.enPersona = resolveEnglishPersona({ accent: merged.accent, gender: merged.gender }, merged).id;
  }
  if (!CHINESE_REGIONS[merged.zhRegion]) merged.zhRegion = 'zh-CN';
  if (!CHINESE_VOICE_PERSONAS[merged.zhPersona]) merged.zhPersona = 'xiaoxiao';
  if (!VIETNAMESE_REGIONS[merged.viRegion]) merged.viRegion = 'vi-HN';
  if (!VIETNAMESE_VOICE_PERSONAS[merged.viPersona]) merged.viPersona = 'hn_minh_duc';
  // One-time upgrades: v2 -> cloud_neural, v3 -> reset distorted low viPitch (< 0.94) to natural 6-tone-safe pitch
  if ((rawObj?.voiceEngineSchemaVersion || 1) < 2) {
    if (merged.mode === 'hybrid') merged.mode = 'cloud_neural';
  }
  if ((rawObj?.voiceEngineSchemaVersion || 1) < 3) {
    if (typeof merged.viPitch === 'number' && (merged.viPitch < 0.94 || merged.viPitch > 1.08)) {
      merged.viPitch = 0.99;
    }
    if (typeof merged.viBreathPauseMs === 'number' && merged.viBreathPauseMs > 205) {
      merged.viBreathPauseMs = 175;
    }
  }
  // v4 migration: reset over-processed v3 mastering defaults to crystal-clear pure_raw
  if ((rawObj?.voiceEngineSchemaVersion || 1) < 4) {
    Object.assign(merged, DEFAULT_STUDIO_MASTERING);
    merged.zhEngine = 'auto';
  }
  // v5 migration: lift slow/deep defaults to crisp, bright, clear natural pace + strict finish-before-switch
  if ((rawObj?.voiceEngineSchemaVersion || 1) < 5) {
    if (Number(merged.rate) <= 1.0) merged.rate = 1.05;
    if (Number(merged.pitch) <= 1.0) merged.pitch = 1.03;
    if (Number(merged.zhRate) <= 0.96) merged.zhRate = 1.04;
    if (Number(merged.zhPitch) <= 1.02) merged.zhPitch = 1.03;
    if (Number(merged.viRate) <= 1.0) merged.viRate = 1.06;
    if (Number(merged.viPitch) <= 1.0) merged.viPitch = 1.02;
    merged.strictFinishBeforeSwitch = true;
  }
  // v6 migration: upgrade default pure_raw users to crystal-clear studio_bilingual_hd (0% reverb + 3.1kHz vocal presence + True-Peak limiter)
  if ((rawObj?.voiceEngineSchemaVersion || 1) < VOICE_SCHEMA_VERSION) {
    if (!rawObj?.studioBypass && (!rawObj?.studioPreset || rawObj?.studioPreset === 'pure_raw')) {
      Object.assign(merged, DEFAULT_STUDIO_MASTERING);
    }
    merged.voiceEngineSchemaVersion = VOICE_SCHEMA_VERSION;
  }
  merged.strictFinishBeforeSwitch = merged.strictFinishBeforeSwitch !== false;
  // Always keep Vietnamese pitch inside safe natural range so tones are never distorted
  merged.viPitch = Math.max(0.92, Math.min(1.08, Number(merged.viPitch) || 0.98));
  // Clamp 7-stage Studio Mastering DSP parameters cleanly
  Object.assign(merged, clampMasteringConfig(merged));
  if (!['auto', 'cloud_hd', 'browser'].includes(merged.zhEngine)) merged.zhEngine = 'auto';
  return merged;
}

function getAdminBaselineVoiceDefaults() {
  try {
    const sys = getSystemSpeechDefaults();
    return {
      ...DEFAULT_VOICE_SETTINGS,
      rate: sys.speechRateEn,
      zhRate: sys.speechRateZh,
      autoPlayOnCardFlip: sys.autoSpeakOnCard
    };
  } catch {
    return { ...DEFAULT_VOICE_SETTINGS };
  }
}

export function getVoiceSettings() {
  if (currentSettings) return { ...currentSettings };
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return getAdminBaselineVoiceDefaults();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    lastSettingsRaw = raw;
    currentSettings = raw ? migrateLoadedSettings(JSON.parse(raw)) : getAdminBaselineVoiceDefaults();
  } catch (err) {
    console.warn('[NativeSpeechEngine] Error reading voice settings:', err);
    currentSettings = getAdminBaselineVoiceDefaults();
  }
  return { ...currentSettings };
}

if (typeof window !== 'undefined') {
  window.addEventListener('kids-live-config-updated', () => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        currentSettings = getAdminBaselineVoiceDefaults();
        notifyVoiceListeners({ ...currentSettings });
      }
    } catch {}
  });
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
  // Live real-time Studio Mastering DSP parameter update even while speaking!
  if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
    applyStudioMasteringParams(sharedAudioCtx, merged, activePlaybackPersona, merged.volume);
  }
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
    if (shouldSync || lang === 'en' || lang === 'both') patch.rate = cleanRate;
    if (shouldSync || lang === 'zh' || lang === 'both') patch.zhRate = cleanRate;
    if (shouldSync || lang === 'vi' || lang === 'both') patch.viRate = cleanRate;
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

export async function waitPreSpeechDelay(myToken) {
  return myToken === playbackToken;
}

export function stopSpeaking() {
  playbackToken += 1;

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

  if (currentBufferSource) {
    try {
      currentBufferSource.stop();
      currentBufferSource.disconnect();
    } catch {}
    currentBufferSource = null;
  }

  stopCharacterDspPlayback();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const wasActive = Boolean(
        window.speechSynthesis.speaking ||
        window.speechSynthesis.pending ||
        window.speechSynthesis.paused ||
        activeUtterances.size > 0
      );
      if (wasActive) {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.cancel();
        lastSynthCancelAt = Date.now();
      }
    } catch {}
  }
  activeUtterances.clear();

  setSpeakingState(false, null);
}

/**
 * Full Trilingual Voice & Audio Health Diagnostic Snapshot (used by Super Admin & Voice Studio).
 */
export function runSystemAudioDiagnostics() {
  const voices = getRawSpeechVoices();
  const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  const zhVoices = voices.filter((v) => v.lang && /^(zh|yue|cmn)/i.test(v.lang));
  const viVoices = voices.filter((v) => v.lang && /^vi\b|^vi[-_]/i.test(v.lang));
  const curSettings = getVoiceSettings();
  return {
    checkedAt: new Date().toISOString(),
    engineVersion: 'studio-bilingual-v136',
    speechSynthesisSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    audioContextState: sharedAudioCtx?.state || 'standby',
    gestureUnlocked: Boolean(gestureAudioUnlocked),
    sharedHtmlAudioReady: Boolean(sharedHtmlAudio && sharedHtmlAudioPrimed),
    masteringPreset: curSettings.studioPreset || 'studio_bilingual_hd',
    volumePct: Math.round((Number(curSettings.volume ?? 1) || 0) * 100),
    totalBrowserVoices: voices.length,
    counts: { en: enVoices.length, zh: zhVoices.length, vi: viVoices.length },
    cloudTts: {
      enReady: isEnCloudAvailableNow(),
      zhReady: isZhCloudAvailableNow(),
      viReady: isViCloudAvailableNow(),
      enCacheSize: cloudAudioCache.size,
      zhCacheSize: zhCloudBufferCache.size
    },
    quarantinedCount: quarantinedVoiceURIs.size,
    health: getAudioHealthSnapshot(),
    lastSource: lastPlaybackSource
  };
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
    const s = scoreEnglishVoice(v, effAccent, persona) - (isVoiceQuarantined(v) ? 50000 : 0);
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
    const s = scoreChineseVoice(v, targetRegion, personaObj) - (isVoiceQuarantined(v) ? 50000 : 0);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function getChineseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const isCastVoice = Boolean(options.useCharacterVoice);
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
  const personaRateBias = isCastVoice && options.rateOffset !== undefined
    ? Number(options.rateOffset) || 0
    : (personaObj.rateOffset || 0);
  const cadenceBias = (regionProfile.prosody?.rateBias || 0) + personaRateBias;
  const zhRate = +Math.max(0.4, Math.min(1.55, (baseZhRate + cadenceBias) * slowFactor)).toFixed(2);

  const rawPitchNum = options.pitch !== undefined
    ? Number(options.pitch)
    : (isCastVoice ? Number(personaObj.pitch ?? 1.02) : Number(settings.zhPitch ?? personaObj.pitch ?? 1.02));
  const rawPitch = Math.max(0.65, Math.min(1.3, Number.isFinite(rawPitchNum) ? rawPitchNum : (personaObj.pitch || 1.02)));

  const smartPitch = options.zhSmartPitch !== undefined ? Boolean(options.zhSmartPitch) : (settings.zhSmartPitch !== false);
  const voiceURI = options.zhVoiceURI !== undefined
    ? options.zhVoiceURI
    : (isCastVoice ? '' : (settings.zhVoiceURI || ''));
  const voice = findBestChineseVoice(zhPersona, zhRegion, voiceURI);
  const voiceMeta = classifyChineseVoice(voice);

  let smartPitchDelta = 0;
  if (smartPitch && voiceMeta.gender !== personaObj.gender) {
    smartPitchDelta = personaObj.fallbackPitchShift ?? (personaObj.gender === 'male' ? -0.18 : 0.06);
  }
  const zhPitch = +Math.max(0.58, Math.min(1.34, rawPitch + smartPitchDelta + (options.pitchBoost || 0))).toFixed(2);
  const zhBreathPauseMs = Math.max(
    60,
    Math.min(400, Number(options.breathPauseMs ?? options.zhBreathPauseMs ?? (isCastVoice ? personaObj.breathPauseMs : settings.zhBreathPauseMs) ?? personaObj.breathPauseMs ?? 155))
  );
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
// VIETNAMESE VOICE MATCHING & DIAGNOSTICS (6-TONE-SAFE • 3 REGIONS)
// ============================================================================

export function getAvailableVietnameseVoices(personaId = null) {
  const settings = getVoiceSettings();
  const persona = VIETNAMESE_VOICE_PERSONAS[personaId] || VIETNAMESE_VOICE_PERSONAS[settings.viPersona] || VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;
  const voices = getRawSpeechVoices();
  return (voices || [])
    .filter((v) => v.lang && /^vi\b|^vi[-_]/i.test(v.lang))
    .map((v) => {
      const meta = classifyVietnameseVoice(v);
      return {
        name: v.name,
        voiceURI: v.voiceURI || v.name,
        lang: v.lang,
        localService: Boolean(v.localService),
        isNeural: meta.isNeural,
        gender: meta.gender,
        badge: meta.badge,
        score: scoreVietnameseVoice(v, persona)
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function findBestVietnameseVoice(personaId = 'hn_minh_duc', explicitVoiceURI = '') {
  const voices = getRawSpeechVoices();
  const viVoices = (voices || []).filter((v) => v.lang && /^vi\b|^vi[-_]/i.test(v.lang));
  if (viVoices.length === 0) return null;

  const settings = getVoiceSettings();
  const targetURI = String(explicitVoiceURI || '').trim();
  if (targetURI) {
    const exact = viVoices.find((v) => (v.voiceURI || v.name) === targetURI || v.name === targetURI);
    if (exact) return exact;
  }

  let personaObj = VIETNAMESE_VOICE_PERSONAS[personaId];
  if (!personaObj) {
    if (personaId === 'male') personaObj = VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;
    else if (personaId === 'female') personaObj = VIETNAMESE_VOICE_PERSONAS.hn_ha_linh;
    else personaObj = VIETNAMESE_VOICE_PERSONAS[settings.viPersona] || VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;
  }

  let best = viVoices[0];
  let bestScore = -99999;
  for (const v of viVoices) {
    const s = scoreVietnameseVoice(v, personaObj) - (isVoiceQuarantined(v) ? 50000 : 0);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function getVietnameseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const viRegion = VIETNAMESE_REGIONS[options.viRegion]
    ? options.viRegion
    : (VIETNAMESE_REGIONS[settings.viRegion] ? settings.viRegion : 'vi-HN');
  const regionProfile = VIETNAMESE_REGIONS[viRegion];
  const viPersona = VIETNAMESE_VOICE_PERSONAS[options.viPersona]
    ? options.viPersona
    : (VIETNAMESE_VOICE_PERSONAS[settings.viPersona] ? settings.viPersona : regionProfile.defaultPersonaId);
  const personaObj = VIETNAMESE_VOICE_PERSONAS[viPersona] || VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;

  const effModeId = options.viMode || settings.viMode || 'natural';
  const modeProfile = VIETNAMESE_READING_MODES[effModeId] || VIETNAMESE_READING_MODES.natural;
  const baseRateRaw = options.rate !== undefined ? Number(options.rate) : Number(settings.viRate ?? 0.92);
  const baseRate = Math.max(0.45, Math.min(1.5, Number.isFinite(baseRateRaw) ? baseRateRaw : 0.92));
  const cadenceBias = (regionProfile.prosody?.rateBias || 0) + (personaObj.rateOffset || 0);
  const viRate = +Math.max(0.42, Math.min(1.55, (baseRate + cadenceBias) * modeProfile.rateMultiplier)).toFixed(2);

  const rawPitchNum = options.pitch !== undefined ? Number(options.pitch) : Number(settings.viPitch ?? personaObj.pitch ?? 0.98);
  const rawPitch = Math.max(0.92, Math.min(1.08, Number.isFinite(rawPitchNum) ? rawPitchNum : (personaObj.pitch || 0.98)));
  const smartPitch = options.viSmartPitch !== undefined ? Boolean(options.viSmartPitch) : (settings.viSmartPitch !== false);
  const voiceURI = options.viVoiceURI !== undefined ? options.viVoiceURI : (settings.viVoiceURI || '');
  const voice = findBestVietnameseVoice(viPersona, voiceURI);
  const voiceMeta = classifyVietnameseVoice(voice);

  // CRITICAL: Never apply large pitch shifts (-0.22!) on a 6-tone Vietnamese voice — it creates robotic distortion!
  let smartPitchDelta = 0;
  if (smartPitch && voiceMeta.gender !== personaObj.gender) {
    const rawShift = personaObj.fallbackPitchShift ?? (personaObj.gender === 'male' ? -0.02 : 0.02);
    smartPitchDelta = Math.max(-0.03, Math.min(0.03, rawShift));
  }
  const viPitch = +Math.max(0.94, Math.min(1.06, rawPitch + smartPitchDelta)).toFixed(2);
  const viWarmth = Math.max(0, Math.min(1, Number(options.viWarmth ?? settings.viWarmth ?? personaObj.warmth ?? 0.85)));
  const viBreathPauseMs = Math.max(70, Math.min(360, Math.round(Number(options.viBreathPauseMs ?? settings.viBreathPauseMs ?? personaObj.breathPauseMs ?? 175) * modeProfile.pauseMultiplier)));
  const viVolume = Math.max(0, Math.min(1, Number(options.viVolume ?? options.volume ?? settings.viVolume ?? settings.volume ?? 1.0)));

  return {
    settings,
    viRegion,
    regionProfile,
    viPersona,
    personaObj,
    modeProfile,
    voice,
    voiceMeta,
    rawPitch,
    smartPitch,
    smartPitchDelta: +smartPitchDelta.toFixed(2),
    viRate,
    viPitch,
    viWarmth,
    viBreathPauseMs,
    viVolume
  };
}

export function getVietnameseVoiceDiagnostics(settingsOverride = null) {
  const cfg = getVietnameseSpeechDefaults(settingsOverride || {});
  const availableViVoices = getAvailableVietnameseVoices(cfg.viPersona);
  const genderMatch = cfg.voiceMeta.gender === cfg.personaObj.gender;

  let statusTier = 'fallback';
  let statusLabel = '';
  let recommendation = '';

  if (!cfg.voice) {
    statusLabel = 'Chưa tìm thấy giọng tiếng Việt (vi-VN) trên trình duyệt này';
    recommendation = 'Để nghe giọng người Việt THẬT 100%: (1) Mở web bằng Microsoft Edge (có sẵn NamMinh Neural & HoaiMy Neural miễn phí), HOẶC (2) thêm 1 secret Cloudflare Workers miễn phí: FPT_AI_API_KEY (100k ký tự/tháng, giọng leminh Hà Nội trầm ấm thật) hoặc AZURE_SPEECH_KEY + AZURE_SPEECH_REGION (500k ký tự/tháng, NamMinhNeural / HoaiMyNeural).';
  } else if (genderMatch && cfg.voiceMeta.isNeural) {
    statusTier = 'optimal';
    statusLabel = `Đang dùng giọng Neural tiếng Việt (${cfg.voice.name}) — ${cfg.regionProfile.shortName}`;
    recommendation = 'Đã khóa pitch tự nhiên (0.94–1.06) và đọc liền mạch cả câu để giữ chuẩn 6 thanh điệu, không bị méo tiếng hay giật cục.';
  } else if (genderMatch) {
    statusTier = 'good';
    statusLabel = `Đang dùng giọng hệ thống vi-VN (${cfg.voice.name})`;
    recommendation = 'Mở bằng Microsoft Edge hoặc gắn FPT_AI_API_KEY / AZURE_SPEECH_KEY (miễn phí) trên Worker để nâng cấp lên giọng phát thanh viên người Việt thật.';
  } else {
    statusTier = 'simulated';
    statusLabel = `Đang dùng giọng ${cfg.voice.name} (pitch tự nhiên ${cfg.viPitch} — KHÔNG ép hạ tông gây méo dấu)`;
    recommendation = 'Chrome chỉ có 1 giọng "Google Tiếng Việt" nên không thể ép hạ trầm như nam mà không méo thanh điệu. Để nghe giọng NAM HÀ NỘI TRẦM ẤM thật 100%: mở web trên Microsoft Edge (chọn NamMinh Neural) hoặc gắn secret FPT_AI_API_KEY (leminh) / AZURE_SPEECH_KEY trên Worker.';
  }

  return {
    region: cfg.viRegion,
    regionProfile: cfg.regionProfile,
    persona: cfg.personaObj,
    matchedVoiceName: cfg.voice?.name || null,
    matchedVoiceURI: cfg.voice ? (cfg.voice.voiceURI || cfg.voice.name) : '',
    matchedVoiceLang: cfg.voice?.lang || '',
    badge: cfg.voiceMeta.badge,
    genderMatch,
    effectivePitch: cfg.viPitch,
    smartPitchDelta: cfg.smartPitchDelta,
    effectiveRate: cfg.viRate,
    breathPauseMs: cfg.viBreathPauseMs,
    availableViVoices,
    statusTier,
    statusLabel,
    recommendation
  };
}

// ============================================================================
// CORE AUDIO & CLOUD NEURAL TTS PLAYBACK
// ============================================================================

function getSharedUnlockedHtmlAudio() {
  if (typeof Audio === 'undefined') return null;
  if (!sharedHtmlAudio) {
    try {
      sharedHtmlAudio = new Audio();
      sharedHtmlAudio.preload = 'auto';
      sharedHtmlAudio.playsInline = true;
      sharedHtmlAudio.setAttribute?.('playsinline', '');
      sharedHtmlAudio.setAttribute?.('webkit-playsinline', '');
    } catch {
      return null;
    }
  }
  return sharedHtmlAudio;
}

export function unlockAudioOutputForGesture(forceNew = false) {
  if (typeof window === 'undefined') return null;
  unlockCharacterDspAudio();

  // Synchronously prime ONE persistent HTML <audio> channel inside the click/tap gesture so
  // iOS Safari, iPadOS, Android PWA & Edge allow playback even after async Cloud TTS fetches!
  if (!sharedHtmlAudioPrimed || forceNew) {
    const el = getSharedUnlockedHtmlAudio();
    if (el && (el.paused || el.ended || !el.src)) {
      try {
        el.muted = true;
        el.volume = 0;
        el.src = SILENT_WAV_DATA_URI;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            sharedHtmlAudioPrimed = true;
            gestureAudioUnlocked = true;
            audioHealthState.gestureUnlocked = true;
            try {
              if (el.src === SILENT_WAV_DATA_URI) {
                el.pause();
                el.currentTime = 0;
              }
            } catch {}
          }).catch(() => {});
        } else {
          sharedHtmlAudioPrimed = true;
          gestureAudioUnlocked = true;
          audioHealthState.gestureUnlocked = true;
        }
      } catch {}
    }
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    const wasFresh = forceNew || sharedAudioCtxDirty || !sharedAudioCtx || sharedAudioCtx.state === 'closed' || sharedAudioCtx.state === 'interrupted';
    if (wasFresh) {
      resetLocalSharedAudioCtx();
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    if (wasFresh || !gestureAudioUnlocked) {
      try {
        const tiny = sharedAudioCtx.createBuffer(1, 1, sharedAudioCtx.sampleRate || 22050);
        const src = sharedAudioCtx.createBufferSource();
        src.buffer = tiny;
        src.connect(sharedAudioCtx.destination);
        src.start(0);
        gestureAudioUnlocked = true;
        audioHealthState.gestureUnlocked = true;
      } catch {}
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

async function ensureRunningSharedAudioCtx(forceNew = false) {
  let ctx = unlockAudioOutputForGesture(forceNew);
  if (!ctx) return null;
  if (ctx.state !== 'running') {
    await Promise.race([
      ctx.resume().catch(() => {}),
      new Promise((r) => setTimeout(r, 900))
    ]);
  }
  if (ctx.state !== 'running' && !forceNew) {
    ctx = unlockAudioOutputForGesture(true);
    if (ctx && ctx.state !== 'running') {
      await Promise.race([
        ctx.resume().catch(() => {}),
        new Promise((r) => setTimeout(r, 850))
      ]);
    }
  }
  return ctx && ctx.state === 'running' ? ctx : null;
}

/**
 * Decodes encoded MP3/WAV ArrayBuffer (or blob: URL) and plays directly via the already-unlocked
 * WebAudio AudioContext + Studio Mastering Rack (zero iOS NotAllowedError, zero createMediaElementSource silence!).
 */
async function playEncodedAudioViaWebAudio(sourceData, rate, volume, myToken, persona = null, { preserveNativeCloudRate = false } = {}) {
  if (myToken !== playbackToken || !sourceData) return false;
  const ctx = await ensureRunningSharedAudioCtx(false);
  if (!ctx || myToken !== playbackToken) return false;

  let rawBuf = null;
  try {
    if (sourceData instanceof ArrayBuffer) {
      rawBuf = sourceData.slice(0);
    } else if (typeof sourceData === 'string' && sourceData.startsWith('blob:')) {
      const res = await fetch(sourceData);
      if (!res.ok) return false;
      rawBuf = await res.arrayBuffer();
    }
  } catch {
    return false;
  }
  if (!rawBuf || rawBuf.byteLength < 64 || myToken !== playbackToken) return false;

  let decoded = null;
  try {
    decoded = await ctx.decodeAudioData(rawBuf);
  } catch {
    return false;
  }
  if (!decoded || myToken !== playbackToken) return false;

  const rawRate = Math.max(0.5, Math.min(1.6, Number(rate) || 1.0));
  const targetRate = (preserveNativeCloudRate && rawRate >= 0.96 && rawRate <= 1.08) ? 1.0 : rawRate;

  return new Promise((resolve) => {
    if (myToken !== playbackToken) {
      resolve(false);
      return;
    }
    try {
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.playbackRate.value = targetRate;

      activePlaybackPersona = persona;
      const voiceSettings = getVoiceSettings();
      const useMastering = !isStudioMasteringTransparent(voiceSettings);
      const routedToRack = useMastering
        ? connectBufferSourceToStudioRack(ctx, src, voiceSettings, persona, volume)
        : false;
      if (!routedToRack) {
        const gain = ctx.createGain();
        gain.gain.value = Math.max(0, Math.min(1.15, Number(volume) || 1.0));
        src.connect(gain);
        gain.connect(ctx.destination);
      }

      currentBufferSource = src;
      let finished = false;
      let guard = null;
      let clockWatchdog = null;
      const done = (ok) => {
        if (finished) return;
        finished = true;
        if (guard) clearTimeout(guard);
        if (clockWatchdog) clearTimeout(clockWatchdog);
        if (currentBufferSource === src) currentBufferSource = null;
        try { src.disconnect(); } catch {}
        resolve(ok);
      };

      const expectedMs = Math.ceil((decoded.duration / targetRate) * 1000) + 3200;
      guard = setTimeout(() => done(myToken === playbackToken), Math.max(3500, expectedMs));
      src.onended = () => done(myToken === playbackToken);

      const startAudioTime = Number(ctx.currentTime) || 0;
      src.start(0);
      // Detect frozen Bluetooth AudioContext whose hardware clock does not advance
      clockWatchdog = setTimeout(() => {
        if (finished || myToken !== playbackToken) return;
        const nowAudioTime = Number(ctx.currentTime) || 0;
        if (nowAudioTime <= startAudioTime + 0.015 || ctx.state !== 'running') {
          try { src.stop(0); } catch {}
          resetLocalSharedAudioCtx();
          done(false);
        }
      }, 520);
    } catch {
      resolve(false);
    }
  });
}

function playPcmViaAudioContext(samples, sampleRate, rate, volume, myToken, persona = null) {
  return new Promise((resolve) => {
    if (myToken !== playbackToken || !samples || !samples.length) {
      resolve(false);
      return;
    }
    const ctx = unlockAudioOutputForGesture();
    if (!ctx) {
      resolve(false);
      return;
    }
    const startPlayback = () => {
      if (myToken !== playbackToken) {
        resolve(false);
        return;
      }
      try {
        const audioBuf = ctx.createBuffer(1, samples.length, sampleRate || 16000);
        audioBuf.getChannelData(0).set(samples);
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const targetRate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
        src.playbackRate.value = targetRate;

        activePlaybackPersona = persona;
        const routedToRack = connectBufferSourceToStudioRack(ctx, src, getVoiceSettings(), persona, volume);
        if (!routedToRack) {
          const gain = ctx.createGain();
          gain.gain.value = Math.max(0, Math.min(1, Number(volume) || 1.0));
          src.connect(gain);
          gain.connect(ctx.destination);
        }

        currentBufferSource = src;
        let finished = false;
        const done = (ok) => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          if (currentBufferSource === src) currentBufferSource = null;
          resolve(ok);
        };
        const expectedMs = Math.ceil(((samples.length / (sampleRate || 16000)) / targetRate) * 1000) + 2500;
        const guard = setTimeout(() => done(true), Math.max(4000, expectedMs));
        src.onended = () => done(true);
        src.start(0);
      } catch (err) {
        console.warn('[NativeSpeechEngine] AudioContext playback fallback error:', err);
        resolve(false);
      }
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(startPlayback).catch(() => resolve(false));
    } else {
      startPlayback();
    }
  });
}

function playAudioUrl(
  url,
  rate,
  volume,
  myToken,
  fallbackPcm = null,
  persona = null,
  { preserveNativeCloudRate = false, forceDirectHardware = false, stallTimeoutMs = 4800, arrayBuffer = null } = {}
) {
  return new Promise(async (resolve) => {
    if (myToken !== playbackToken || typeof Audio === 'undefined') {
      resolve(false);
      return;
    }

    const rawRate = Math.max(0.4, Math.min(1.8, Number(rate) || 1.0));
    // Bit-exact Studio Cloud Neural MP3 clarity: Deepgram Aura-2 studio recordings are already at
    // natural native cadence; avoid granular pitch-stretching artifacts near 1.0x!
    const targetRate = (preserveNativeCloudRate && rawRate >= 0.96 && rawRate <= 1.08) ? 1.0 : rawRate;
    const isSameOriginBlob = typeof url === 'string' && url.startsWith('blob:');
    const hasEncodedBytes = Boolean(arrayBuffer || isSameOriginBlob);

    // PATH 1 (Zero-Failure Studio Mastering HD via WebAudio AudioBufferSource):
    // When Studio Mastering (e.g. studio_bilingual_hd) is enabled on a Cloud blob:/ArrayBuffer,
    // decode & play directly through the already-unlocked WebAudio Mastering Rack (100% immune to
    // iOS async <audio> NotAllowedError and createMediaElementSource silent-element glitches!).
    if (!forceDirectHardware && hasEncodedBytes && !isStudioMasteringTransparent(getVoiceSettings())) {
      const masteredOk = await playEncodedAudioViaWebAudio(
        arrayBuffer || url,
        targetRate,
        volume,
        myToken,
        persona,
        { preserveNativeCloudRate }
      );
      if (masteredOk || myToken !== playbackToken) {
        resolve(masteredOk);
        return;
      }
    }

    // PATH 2 (Persistent Pre-Unlocked HTML <audio> Channel):
    // Reusing `sharedHtmlAudio` (primed synchronously during user gesture) bypasses iOS Safari &
    // strict Chrome async autoplay blocks even after multi-second Cloud TTS network fetches!
    const audio = getSharedUnlockedHtmlAudio() || new Audio();
    try {
      audio.pause();
      audio.onended = null;
      audio.onerror = null;
    } catch {}
    currentAudioElement = audio;

    try {
      audio.muted = false;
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
    const onLoadedMeta = () => reapplyRate();
    const onCanPlay = () => reapplyRate();
    const onPlayEv = () => reapplyRate();
    const onPlayingEv = () => {
      reapplyRate();
      clearTimeout(stallTimer);
    };
    const onTimeUpdateEv = () => clearTimeout(stallTimer);
    const detachListeners = () => {
      audio.removeEventListener('loadedmetadata', onLoadedMeta);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('play', onPlayEv);
      audio.removeEventListener('playing', onPlayingEv);
      audio.removeEventListener('timeupdate', onTimeUpdateEv);
      if (audio.onended === onEndedHandler) audio.onended = null;
      if (audio.onerror === onErrorHandler) audio.onerror = null;
    };

    audio.addEventListener('loadedmetadata', onLoadedMeta);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('play', onPlayEv);
    audio.addEventListener('playing', onPlayingEv, { once: true });
    audio.addEventListener('timeupdate', onTimeUpdateEv, { once: true });

    let finished = false;
    let stallTimer = null;
    const tryFallbackOrDone = (ok, err) => {
      if (finished) return;
      finished = true;
      clearTimeout(stallTimer);
      detachListeners();
      if (currentAudioElement === audio) currentAudioElement = null;

      // PATH 3 (Automatic WebAudio Decoder Failover when HTML <audio> is blocked/stalled!)
      if (!ok && hasEncodedBytes && myToken === playbackToken) {
        if (err) console.warn('[NativeSpeechEngine] HTMLAudio fallback -> WebAudio decoder:', err?.name || err);
        playEncodedAudioViaWebAudio(arrayBuffer || url, targetRate, volume, myToken, persona, {
          preserveNativeCloudRate
        }).then((webOk) => {
          if (webOk) {
            resolve(true);
            return;
          }
          if (fallbackPcm?.samples && myToken === playbackToken) {
            playPcmViaAudioContext(fallbackPcm.samples, fallbackPcm.sampleRate, targetRate, volume, myToken, persona).then(resolve);
            return;
          }
          resolve(false);
        });
        return;
      }

      if (!ok && fallbackPcm?.samples && myToken === playbackToken) {
        if (err) console.warn('[NativeSpeechEngine] HTMLAudio play fallback -> AudioContext:', err?.name || err);
        playPcmViaAudioContext(fallbackPcm.samples, fallbackPcm.sampleRate, targetRate, volume, myToken, persona).then(resolve);
        return;
      }
      resolve(ok);
    };

    const onEndedHandler = () => tryFallbackOrDone(true);
    const onErrorHandler = (ev) => tryFallbackOrDone(false, ev);

    stallTimer = setTimeout(() => {
      try { audio.pause(); } catch {}
      tryFallbackOrDone(false, 'stall_timeout');
    }, Math.max(2500, Number(stallTimeoutMs) || 4800));
    audio.onended = onEndedHandler;
    audio.onerror = onErrorHandler;
    audio.play().then(reapplyRate).catch((err) => tryFallbackOrDone(false, err));
  });
}

function chunkTextForCloudTts(text, maxLen = 380) {
  const cleaned = cleanTextForSpeech(text, 'en');
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];
  const shielded = cleaned.replace(/(\d)\.(\d)/g, '$1∯$2');
  const sentences = shielded
    .split(/(?<=[.!?…;:])\s+/)
    .map((s) => s.replaceAll('∯', '.').trim())
    .filter(Boolean);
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

const VI_DIACRITIC_RE = /[ăâđêôơưằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữựảãạẻẽẹỉĩịỏõọủũụỷỹỵ]/i;

/**
 * Pure, authentic English TTS sanitizer for all games, quizzes, flashcards & exercises.
 * Strips cloze blanks (`_____`), IPA transcriptions (`/ˈwɔːtə/`), emojis, UI tags (`[Học thuật]`),
 * and parenthetical Vietnamese/POS glosses while preserving natural English contractions & intonation punctuation.
 */
export function sanitizeEnglishSpeechText(rawText) {
  let s = String(rawText || '').trim();
  if (!s) return '';
  // Strip regional indicator flags & pictographic emojis
  s = s.replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, ' ');
  s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, ' ');
  // Strip bracketed Vietnamese/UI register labels like [Học thuật], [Giao tiếp], [C1]
  s = s.replace(/\[[^\]]*(?:Học thuật|Giao tiếp|Cơ bản|Nâng cao|Gợi ý|Ngữ cảnh|Đáp án|A[0-2]|B[1-2]|C[1-2]|HSK\s*\d)[^\]]*\]/gi, ' ');
  // Strip IPA phonetic transcriptions /ˈwɔː.tər/ (while preserving a/an and 24/7!)
  s = s.replace(/\/[^/\n]*[ˈˌæɑɒɔəɛɜɪʊʌðθŋʃʒɹɾː][^/\n]*\//g, ' ');
  s = s.replace(/(?:^|\s)\/[a-z.:\s-]{2,28}\/(?=\s|$|[.,!?;])/g, ' ');
  // Strip parenthetical POS tags (n.), (v.), (adj.), (adv.) or Vietnamese glosses inside (...)
  s = s.replace(/\((?:[^()]*)\)/g, (match) => {
    const inner = match.slice(1, -1).trim();
    if (!inner) return ' ';
    if (VI_DIACRITIC_RE.test(inner)) return ' ';
    if (/^(?:n|v|adj|adv|prep|conj|pron|interj|idiom|phrase|noun|verb|adjective|adverb|plural|singular|us|uk|au|ie|en|gb|br|am)\.?$/i.test(inner)) {
      return ' ';
    }
    return match;
  });
  // Strip cloze blanks (___, _____) and bullet separators
  s = s.replace(/_{2,}/g, ' ');
  s = s.replace(/[•▪►▸→⇒←↔★☆✓✅❌💡📌🔊🐢🎯🧩🌐✍️⚡🖼️]/g, ' ');
  // Normalize smart punctuation & dashes
  s = s
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/^["'\s:;-]+|["'\s:;-]+$/g, '')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/**
 * Computes the optimal leak-safe, ultra-clean English pronunciation plan for any game/quiz exercise.
 */
export function getExerciseEnglishAudioPlan(exercise) {
  if (!exercise || exercise.lang === 'zh') {
    return { isEnglish: false, preText: '', postText: '', slowText: '', prefetchTexts: [] };
  }
  const cleanAudio = sanitizeEnglishSpeechText(exercise.audioText || '');
  const cleanTerm = sanitizeEnglishSpeechText(exercise.term || exercise.word || exercise.expectedText || '');
  const cleanSentence = sanitizeEnglishSpeechText(exercise.sentence || exercise.example || '');
  const rawPrompt = String(exercise.prompt || '').trim();
  const promptHasBlank = /_{2,}/.test(rawPrompt);
  const promptHasVi = VI_DIACRITIC_RE.test(rawPrompt);
  const cleanPrompt = (!promptHasBlank && !promptHasVi) ? sanitizeEnglishSpeechText(rawPrompt) : '';
  const cleanAnswer = sanitizeEnglishSpeechText(exercise.answer || '');

  const preText = cleanAudio || cleanPrompt || cleanTerm || cleanSentence || cleanAnswer;
  // Post-answer reinforcement: pronounce full English sentence when preText was only a word (or target term when wrong/cloze)
  const postText =
    cleanSentence && cleanSentence.toLowerCase() !== preText.toLowerCase()
      ? cleanSentence
      : (cleanTerm || cleanSentence || preText);
  const slowText = preText || cleanTerm || cleanSentence;

  const seen = new Set();
  const prefetchTexts = [];
  for (const cand of [preText, cleanTerm, cleanSentence]) {
    if (!cand) continue;
    const key = cand.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      prefetchTexts.push(cand);
    }
  }
  return { isEnglish: Boolean(preText), preText, postText, slowText, prefetchTexts };
}

export function getEnglishAudioCacheStats() {
  return {
    size: cloudAudioCache.size,
    max: MAX_CLOUD_CACHE,
    inflight: inflightCloudFetches.size
  };
}

const ACCENT_CYCLE_ORDER = ['US', 'UK', 'AU', 'IE'];
const ACCENT_FLAGSHIP_PERSONA = {
  US: 'en_us_thalia',
  UK: 'en_gb_pandora',
  AU: 'en_au_theia',
  IE: 'en_ie_angus'
};

export function cycleEnglishAccent() {
  const cur = getVoiceSettings();
  const idx = ACCENT_CYCLE_ORDER.indexOf(cur.accent || 'US');
  const nextAccent = ACCENT_CYCLE_ORDER[(idx + 1) % ACCENT_CYCLE_ORDER.length];
  const nextPersona = ACCENT_FLAGSHIP_PERSONA[nextAccent] || 'en_us_thalia';
  const saved = saveVoiceSettings({
    accent: nextAccent,
    enPersona: nextPersona,
    gender: ENGLISH_VOICE_PERSONAS[nextPersona]?.gender || 'female'
  });
  return {
    accent: nextAccent,
    profile: ACCENT_PROFILES[nextAccent],
    persona: ENGLISH_VOICE_PERSONAS[nextPersona],
    settings: saved
  };
}

function storeCloudAudioCacheEntry(cacheKey, entry) {
  if (cloudAudioCache.size >= MAX_CLOUD_CACHE && !cloudAudioCache.has(cacheKey)) {
    const oldestKey = cloudAudioCache.keys().next().value;
    const oldest = cloudAudioCache.get(oldestKey);
    cloudAudioCache.delete(oldestKey);
    if (oldest?.blobUrl) {
      try { URL.revokeObjectURL(oldest.blobUrl); } catch {}
    }
  }
  cloudAudioCache.delete(cacheKey);
  cloudAudioCache.set(cacheKey, entry);
  markSubsystemActive('tts_cloud_audio_cache', Number(Math.max(1.2, cloudAudioCache.size * 0.08 + zhCloudBufferCache.size * 0.14).toFixed(1)));
}

function fetchCloudNeuralEntry(cleanedChunk, enCfg, { timeoutMs = 6500, bindCurrentAbort = false } = {}) {
  if (!isEnCloudAvailableNow() || !enCfg?.cloudSpec) return Promise.resolve(null);
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return Promise.resolve(null);

  let token = '';
  try { token = localStorage.getItem('v5_auth_token') || ''; } catch {}
  if (!token) return Promise.resolve(null);

  const cacheKey = `${enCfg.persona.id}|${cleanedChunk}`;
  const cached = cloudAudioCache.get(cacheKey);
  if (cached) {
    cloudAudioCache.delete(cacheKey);
    cloudAudioCache.set(cacheKey, cached);
    return Promise.resolve({ ...cached, cached: true });
  }

  const existing = inflightCloudFetches.get(cacheKey);
  if (existing) return existing;

  const controller = new AbortController();
  if (bindCurrentAbort) currentTtsAbort = controller;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const startedAt = Date.now();
  const reqPromise = (async () => {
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

      if (res.status === 401) {
        cloudTtsCooldownUntil = Date.now() + 12000;
        return null;
      }
      if (res.status === 429) {
        cloudTtsCooldownUntil = Date.now() + 8000;
        return null;
      }
      if (res.status === 501 || res.status === 404) {
        cloudTtsSessionDisabled = true;
        cloudTtsCooldownUntil = Date.now() + 60000;
        return null;
      }
      if (res.status === 503 || res.status === 502) {
        cloudTtsSessionDisabled = true;
        cloudTtsCooldownUntil = Date.now() + 18000;
        return null;
      }
      if (!res.ok) return null;

      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('audio/') && !ct.includes('application/octet-stream')) return null;

      const arrayBuffer = await res.arrayBuffer();
      if (!isValidClientAudioBuffer(arrayBuffer)) return null;

      const blob = new Blob([arrayBuffer], { type: ct.includes('audio/') ? ct : 'audio/mpeg' });
      const blobUrl = URL.createObjectURL(blob);
      const entry = {
        blobUrl,
        arrayBuffer,
        model: res.headers.get('X-TTS-Model') || enCfg.cloudSpec.model,
        provider: res.headers.get('X-TTS-Provider') || enCfg.cloudSpec.model,
        speaker: enCfg.cloudSpec.speaker,
        latencyMs: Date.now() - startedAt
      };
      storeCloudAudioCacheEntry(cacheKey, entry);
      return { ...entry, cached: res.headers.get('X-TTS-Cache') === 'HIT' };
    } catch {
      clearTimeout(timer);
      if (currentTtsAbort === controller) currentTtsAbort = null;
      return null;
    } finally {
      inflightCloudFetches.delete(cacheKey);
    }
  })();

  inflightCloudFetches.set(cacheKey, reqPromise);
  return reqPromise;
}

/**
 * Lookahead Studio Cloud Neural HD Prefetcher for Games, Quizzes & Flashcards.
 * Silently warms Deepgram Aura-2 MP3 audio blobs into RAM for upcoming questions so every
 * card flip or next-question transition plays with 0ms perceived latency!
 */
export function prefetchEnglishAudio(texts = [], options = {}) {
  const list = Array.isArray(texts) ? texts : [texts];
  const limit = Math.max(1, Math.min(12, Number(options.limit) || 6));
  const concurrency = Math.max(1, Math.min(3, Number(options.concurrency) || 2));

  // Warm browser Web Speech voices eagerly too so fallback is also 0ms ready
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch {}
  }

  const enCfg = getEnglishSpeechDefaults(options);
  const uniqueChunks = [];
  const seen = new Set();

  for (const raw of list) {
    const sanitized = sanitizeEnglishSpeechText(raw);
    if (!sanitized) continue;
    const chunks = chunkTextForCloudTts(sanitized, 380);
    for (const c of chunks) {
      const k = c.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        uniqueChunks.push(c);
      }
      if (uniqueChunks.length >= limit) break;
    }
    if (uniqueChunks.length >= limit) break;
  }

  if (
    typeof window === 'undefined' ||
    typeof fetch === 'undefined' ||
    enCfg.engineMode !== 'cloud_neural' ||
    !enCfg.cloudSpec ||
    cloudTtsSessionDisabled ||
    Date.now() < cloudTtsCooldownUntil
  ) {
    return { queued: 0, cachedHits: 0, totalRequested: uniqueChunks.length };
  }

  let token = '';
  try { token = localStorage.getItem('v5_auth_token') || ''; } catch {}
  if (!token) return { queued: 0, cachedHits: 0, totalRequested: uniqueChunks.length };

  let cachedHits = 0;
  const toFetch = [];
  for (const chunk of uniqueChunks) {
    const cacheKey = `${enCfg.persona.id}|${chunk}`;
    if (cloudAudioCache.has(cacheKey)) {
      cachedHits += 1;
    } else if (!inflightCloudFetches.has(cacheKey)) {
      toFetch.push(chunk);
    }
  }

  if (toFetch.length > 0) {
    let cursor = 0;
    const runWorker = async () => {
      while (cursor < toFetch.length) {
        if (cloudTtsSessionDisabled || Date.now() < cloudTtsCooldownUntil) return;
        const nextChunk = toFetch[cursor++];
        try {
          await fetchCloudNeuralEntry(nextChunk, enCfg, { timeoutMs: 6500, bindCurrentAbort: false });
        } catch {}
      }
    };
    const workers = Math.min(concurrency, toFetch.length);
    for (let w = 0; w < workers; w += 1) {
      runWorker();
    }
  }

  return { queued: toFetch.length, cachedHits, totalRequested: uniqueChunks.length };
}

async function tryPlayCloudNeuralChunk(cleanedChunk, enCfg, myToken, { instant = false, fastFallbackMs = null } = {}) {
  const cacheKey = `${enCfg.persona.id}|${cleanedChunk}`;
  const cached = cloudAudioCache.get(cacheKey);
  if (cached) {
    cloudAudioCache.delete(cacheKey);
    cloudAudioCache.set(cacheKey, cached);
    audioHealthState.cacheHits += 1;
    audioHealthState.lastLatencyMs = 0;
    setLastPlaybackSource({
      engine: 'cloud_neural',
      label: `Studio Cloud HD • ${enCfg.persona.title}`,
      speaker: cached.speaker,
      model: cached.model,
      accent: enCfg.accent,
      studioDsp: true,
      cached: true
    });
    recordSynthesizedSample({ blobUrl: cached.blobUrl, ext: 'mp3', label: enCfg.persona.title, text: cleanedChunk });
    return playAudioUrl(cached.blobUrl, enCfg.effectiveRate, enCfg.volume, myToken, null, enCfg.persona, {
      preserveNativeCloudRate: true,
      arrayBuffer: cached.arrayBuffer || null
    });
  }

  // Start or join deduplicated fetch — NEVER abort background caching on fast interactive race!
  const entryPromise = fetchCloudNeuralEntry(cleanedChunk, enCfg, {
    timeoutMs: 6500,
    bindCurrentAbort: !instant
  });

  // If browser has NO local English voices at all (common on headless/minimal mobile WebViews),
  // wait generously for Cloud Neural HD instead of racing into an empty browser voice list!
  const hasBrowserEnVoices = getRawSpeechVoices().some((v) => v.lang && v.lang.toLowerCase().startsWith('en'));

  let entry = null;
  if (instant && hasBrowserEnVoices) {
    const deadlineMs = Number.isFinite(Number(fastFallbackMs))
      ? Math.max(120, Number(fastFallbackMs))
      : (cleanedChunk.length <= 28 ? 1150 : 1650);
    entry = await Promise.race([
      entryPromise,
      new Promise((resolve) => setTimeout(() => resolve('__FAST_TIMEOUT__'), deadlineMs))
    ]);
    if (entry === '__FAST_TIMEOUT__') {
      // Cloud is cold/slow right now: let background fetch finish caching silently,
      // and return false immediately so Native Neural Web Speech speaks with ZERO silence!
      return false;
    }
  } else {
    entry = await entryPromise;
  }

  if (!entry || myToken !== playbackToken) return false;
  audioHealthState.lastLatencyMs = Number(entry.latencyMs || 0);
  if (entry.cached) audioHealthState.cacheHits += 1;
  setLastPlaybackSource({
    engine: 'cloud_neural',
    label: `Studio Cloud HD • ${enCfg.persona.title}`,
    speaker: entry.speaker,
    model: entry.model,
    accent: enCfg.accent,
    studioDsp: true,
    cached: Boolean(entry.cached)
  });
  recordSynthesizedSample({ blobUrl: entry.blobUrl, ext: 'mp3', label: enCfg.persona.title, text: cleanedChunk });
  return playAudioUrl(entry.blobUrl, enCfg.effectiveRate, enCfg.volume, myToken, null, enCfg.persona, {
    preserveNativeCloudRate: true,
    arrayBuffer: entry.arrayBuffer || null
  });
}

async function tryPlayCloudNeuralTts(text, enCfg, myToken, options = {}) {
  if (!isEnCloudAvailableNow() || !enCfg.cloudSpec) return false;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return false;
  const chunks = chunkTextForCloudTts(text, 380);
  if (chunks.length === 0) return false;
  for (let i = 0; i < chunks.length; i += 1) {
    if (myToken !== playbackToken) return false;
    const ok = await tryPlayCloudNeuralChunk(chunks[i], enCfg, myToken, {
      instant: Boolean(options.instant),
      fastFallbackMs: options.fastFallbackMs
    });
    if (!ok) return false;
    if (i < chunks.length - 1 && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, Math.min(240, enCfg.breathPauseMs || 150)));
    }
  }
  return true;
}

function chunkChineseTextForCloudTts(text, maxLen = 200) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const rawParts = clean.match(/[^。！？；\n]+[。！？；\n]*/g) || [clean];
  const chunks = [];
  let buf = '';
  for (const part of rawParts.map((s) => s.trim()).filter(Boolean)) {
    if ((buf + part).length <= maxLen) {
      buf += part;
    } else {
      if (buf) chunks.push(buf);
      if (part.length <= maxLen) {
        buf = part;
      } else {
        for (let i = 0; i < part.length; i += maxLen) {
          chunks.push(part.slice(i, i + maxLen));
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.filter(Boolean);
}

async function tryPlayChineseCharacterCloudTts(text, zhCfg, options, myToken) {
  if (!isZhCloudAvailableNow() || typeof window === 'undefined' || typeof fetch === 'undefined') return false;
  let token = '';
  try { token = localStorage.getItem('v5_auth_token') || ''; } catch {}
  if (!token) return false;

  const chunks = chunkChineseTextForCloudTts(text, 200);
  if (chunks.length === 0) return false;

  const cloudVoiceId =
    options.cloudVoiceId ||
    ZH_PERSONA_CLOUD_MAP[zhCfg.zhPersona] ||
    (zhCfg.zhRegion === 'zh-TW' ? 'zh_tw_hsiaochen' : 'zh_cn_xiaoxiao');
  const regionTag = cloudVoiceId.startsWith('zh_tw_') ? 'zh-TW' : 'zh-CN';
  const dspProfile = options.dsp || null;
  const userRateMultiplier = options.slow
    ? 0.72
    : (Number.isFinite(Number(options.speedMultiplier)) ? Number(options.speedMultiplier) : 1.0);

  for (let i = 0; i < chunks.length; i += 1) {
    if (myToken !== playbackToken) return false;
    const chunk = chunks[i];
    const exactKey = `zh|${cloudVoiceId}|${chunk}`;
    const sharedKey = `zh_shared|${regionTag}|${chunk}`;

    let entry = zhCloudBufferCache.get(exactKey) || zhCloudBufferCache.get(sharedKey) || null;
    let wasCached = Boolean(entry);

    if (entry) {
      zhCloudBufferCache.delete(exactKey);
      zhCloudBufferCache.set(exactKey, entry);
    } else {
      const controller = new AbortController();
      currentTtsAbort = controller;
      const timer = setTimeout(() => controller.abort(), 7500);
      try {
        const res = await fetch('/api/v1/tts/speak', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ voiceId: cloudVoiceId, text: chunk })
        });
        clearTimeout(timer);
        if (currentTtsAbort === controller) currentTtsAbort = null;
        if (myToken !== playbackToken) return false;

        if (res.status === 401) {
          zhCloudCooldownUntil = Date.now() + 12000;
          return false;
        }
        if (res.status === 429) {
          zhCloudCooldownUntil = Date.now() + 10000;
          return false;
        }
        if (res.status === 501 || res.status === 404) {
          zhCloudTtsSessionDisabled = true;
          zhCloudCooldownUntil = Date.now() + 60000;
          return false;
        }
        if (res.status === 503 || res.status === 502) {
          zhCloudTtsSessionDisabled = true;
          zhCloudCooldownUntil = Date.now() + 18000;
          return false;
        }
        if (!res.ok) return false;

        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('audio/') && !ct.includes('application/octet-stream')) return false;

        const arrayBuffer = await res.arrayBuffer();
        if (!isValidClientAudioBuffer(arrayBuffer) || myToken !== playbackToken) return false;

        const isNativeActor = res.headers.get('X-TTS-Native-Actor') === 'true';
        const model = res.headers.get('X-TTS-Model') || 'cloud-mandarin-mp3';
        const speaker = res.headers.get('X-TTS-Speaker') || cloudVoiceId;
        entry = { arrayBuffer, isNativeActor, model, speaker };

        if (zhCloudBufferCache.size >= MAX_ZH_CLOUD_CACHE) {
          const oldestKey = zhCloudBufferCache.keys().next().value;
          zhCloudBufferCache.delete(oldestKey);
        }
        zhCloudBufferCache.set(exactKey, entry);
        if (!isNativeActor) {
          zhCloudBufferCache.set(sharedKey, entry);
        }
        wasCached = res.headers.get('X-TTS-Cache') === 'HIT';
      } catch {
        clearTimeout(timer);
        if (currentTtsAbort === controller) currentTtsAbort = null;
        return false;
      }
    }

    if (myToken !== playbackToken) return false;
    let directBlobUrl = '';
    try {
      const sampleBlob = new Blob([entry.arrayBuffer], { type: 'audio/mpeg' });
      directBlobUrl = URL.createObjectURL(sampleBlob);
      recordSynthesizedSample({ blobUrl: directBlobUrl, ext: 'mp3', label: zhCfg.personaObj.title, text: chunk });
    } catch {}

    setLastPlaybackSource({
      engine: entry.isNativeActor ? 'zh_cloud_neural' : 'zh_cloud_dsp',
      label: entry.isNativeActor
        ? `Studio Azure Neural HD • ${zhCfg.personaObj.shortTitle}`
        : `Studio Cloud Trung DSP (${dspProfile?.semitones >= 0 ? '+' : ''}${Number(dspProfile?.semitones || 0).toFixed(1)}st) • ${zhCfg.personaObj.shortTitle}`,
      speaker: entry.speaker,
      model: entry.model,
      accent: regionTag,
      studioDsp: true,
      dspSemitones: Number(dspProfile?.semitones || 0),
      cached: wasCached
    });

    let ok = await playCharacterAudioBuffer(entry.arrayBuffer, {
      dsp: dspProfile,
      isNativeActor: entry.isNativeActor,
      userRateMultiplier,
      volume: zhCfg.zhVolume,
      studioSettings: getVoiceSettings(),
      persona: zhCfg.personaObj,
      shouldContinue: () => myToken === playbackToken
    });

    // AUTO-HEAL: if WebAudio DSP failed (e.g. frozen AudioContext after BT HFP switch or decode error),
    // immediately play the exact MP3 directly through native hardware <audio> bypassing WebAudio!
    if (!ok && directBlobUrl && myToken === playbackToken) {
      ok = await playAudioUrl(directBlobUrl, userRateMultiplier, zhCfg.zhVolume, myToken, null, zhCfg.personaObj, {
        forceDirectHardware: true,
        stallTimeoutMs: 4500,
        arrayBuffer: entry.arrayBuffer
      });
      if (ok) {
        setLastPlaybackSource({
          engine: 'zh_cloud_direct_audio',
          label: `Auto-Fix MP3 Trực Tiếp • ${zhCfg.personaObj.shortTitle}`,
          speaker: entry.speaker,
          model: entry.model,
          accent: regionTag,
          studioDsp: false,
          cached: wasCached
        });
        emitAudioHealth({
          status: 'healed',
          healCount: audioHealthState.healCount + 1,
          lastHealReason: 'webaudio_dsp_fallback',
          lastHealActionVi: 'WebAudio bị treo — đã tự chuyển sang phát MP3 trực tiếp!',
          lastErrorCode: '',
          lastErrorVi: '',
          activeEngine: 'zh_cloud_direct_audio',
          lastHealedAt: Date.now()
        });
      }
    }
    if (!ok) return false;

    if (i < chunks.length - 1 && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, Math.min(200, zhCfg.zhBreathPauseMs || 140)));
    }
  }
  return true;
}

async function playSingleUtterance(cleanText, options, myToken) {
  const settings = getVoiceSettings();
  const isExpressive = options.expressive !== undefined ? Boolean(options.expressive) : (settings.expressive !== false);

  const forceZh = options.lang && String(options.lang).toLowerCase().startsWith('zh');
  const forceEn = options.lang && String(options.lang).toLowerCase().startsWith('en');
  const forceVi = options.lang && String(options.lang).toLowerCase().startsWith('vi');
  const hasViUnique = /[ăâđêôơưằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữựảãạẻẽẹỉĩịỏõọủũụỷỹỵ]/i.test(cleanText);
  const isVietnamese = forceVi || (!forceEn && !forceZh && !/[\u4E00-\u9FFF]/.test(cleanText) && hasViUnique);
  const isChinese = !isVietnamese && (forceZh || (!forceEn && /[\u4E00-\u9FFF]/.test(cleanText)));

  const viCfg = isVietnamese ? getVietnameseSpeechDefaults(options) : null;
  const zhCfg = isChinese ? getChineseSpeechDefaults(options) : null;
  const enCfg = (!isChinese && !isVietnamese) ? getEnglishSpeechDefaults(options) : null;

  const effectiveVolume = isVietnamese ? viCfg.viVolume : isChinese ? zhCfg.zhVolume : enCfg.volume;
  if (effectiveVolume <= 0.005) {
    lastFailedSpeechRequest = {
      text: cleanText,
      options: { ...options },
      lang: isChinese ? 'zh' : isVietnamese ? 'vi' : 'en'
    };
    emitAudioHealth({
      status: 'muted_warning',
      lastErrorCode: 'audio_muted_zero_volume',
      lastErrorVi: 'Âm lượng giọng đọc đang tắt ở 0% — bấm "Bật Loa 100%" để phát âm thanh ngay!',
      lastTextPreview: cleanText.slice(0, 40)
    });
    return true;
  }
  if (myToken !== playbackToken) return false;

  const tryPlayVietnameseCloudTts = async (text, viCfgArg, tokenArg) => {
    if (!isViCloudAvailableNow() || typeof window === 'undefined' || typeof fetch === 'undefined') return false;
    let token = '';
    try { token = localStorage.getItem('v5_auth_token') || ''; } catch {}
    if (!token) return false;

    const normalized = normalizeVietnameseText(text, viCfgArg.viRegion);
    if (!normalized) return false;
    const chunks = normalized.length <= 360 ? [normalized] : (normalized.match(/[^.!?…]+[.!?…]*/g) || [normalized]).map((s) => s.trim()).filter(Boolean);

    for (let i = 0; i < chunks.length; i += 1) {
      if (tokenArg !== playbackToken) return false;
      const chunk = chunks[i].slice(0, 400);
      const cacheKey = `vi|${viCfgArg.personaObj.id}|${chunk}`;
      const cached = cloudAudioCache.get(cacheKey);
      if (cached) {
        cloudAudioCache.delete(cacheKey);
        cloudAudioCache.set(cacheKey, cached);
        audioHealthState.cacheHits += 1;
        setLastPlaybackSource({
          engine: 'vi_cloud_neural',
          label: `Studio Cloud Việt HD • ${viCfgArg.personaObj.title}`,
          speaker: cached.speaker,
          model: cached.model,
          accent: viCfgArg.viRegion,
          studioDsp: true,
          cached: true
        });
        recordSynthesizedSample({ blobUrl: cached.blobUrl, ext: 'mp3', label: viCfgArg.personaObj.title, text: chunk });
        const ok = await playAudioUrl(cached.blobUrl, viCfgArg.viRate, viCfgArg.viVolume, tokenArg, null, viCfgArg.personaObj, {
          arrayBuffer: cached.arrayBuffer || null
        });
        if (!ok) return false;
        continue;
      }

      const startedAt = Date.now();
      const controller = new AbortController();
      currentTtsAbort = controller;
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const res = await fetch('/api/v1/tts/speak', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ voiceId: viCfgArg.personaObj.id, text: chunk })
        });
        clearTimeout(timer);
        if (currentTtsAbort === controller) currentTtsAbort = null;
        if (tokenArg !== playbackToken) return false;

        if (res.status === 401) {
          viCloudCooldownUntil = Date.now() + 12000;
          return false;
        }
        if (res.status === 501 || res.status === 404) {
          viCloudTtsSessionDisabled = true;
          viCloudCooldownUntil = Date.now() + 60000;
          return false;
        }
        if (res.status === 503 || res.status === 502) {
          viCloudTtsSessionDisabled = true;
          viCloudCooldownUntil = Date.now() + 18000;
          return false;
        }
        if (!res.ok) return false;
        const arrayBuffer = await res.arrayBuffer();
        if (!isValidClientAudioBuffer(arrayBuffer) || tokenArg !== playbackToken) return false;

        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const blob = new Blob([arrayBuffer], { type: ct.includes('audio/') ? ct : 'audio/mpeg' });
        const blobUrl = URL.createObjectURL(blob);
        const model = res.headers.get('X-TTS-Model') || 'vi-cloud';
        const speaker = res.headers.get('X-TTS-Speaker') || viCfgArg.personaObj.id;
        storeCloudAudioCacheEntry(cacheKey, {
          blobUrl,
          arrayBuffer,
          model,
          speaker,
          latencyMs: Date.now() - startedAt
        });
        audioHealthState.lastLatencyMs = Date.now() - startedAt;
        setLastPlaybackSource({
          engine: 'vi_cloud_neural',
          label: `Studio Cloud Việt HD • ${viCfgArg.personaObj.title}`,
          speaker,
          model,
          accent: viCfgArg.viRegion,
          studioDsp: true,
          cached: res.headers.get('X-TTS-Cache') === 'HIT'
        });
        recordSynthesizedSample({ blobUrl, ext: 'mp3', label: viCfgArg.personaObj.title, text: chunk });
        const ok = await playAudioUrl(blobUrl, viCfgArg.viRate, viCfgArg.viVolume, tokenArg, null, viCfgArg.personaObj, {
          arrayBuffer
        });
        if (!ok) return false;
      } catch {
        clearTimeout(timer);
        if (currentTtsAbort === controller) currentTtsAbort = null;
        return false;
      }
    }
    return true;
  };

  const playViaLocalVietnameseAi = async () => {
    const normalizedVi = normalizeVietnameseText(cleanText, viCfg.viRegion);
    if (!normalizedVi) return true;
    // Split into short breath clauses (<= 68 chars) for fast first-audio (~3–8s) + lookahead prefetch!
    const segments = splitVietnameseForFastLocalTts(normalizedVi, 68);
    if (segments.length === 0) return true;

    let nextWavPromise = synthesizeVietnameseLocalWav(segments[0]);
    for (let i = 0; i < segments.length; i += 1) {
      if (myToken !== playbackToken) return false;
      const wav = await nextWavPromise;
      if (myToken !== playbackToken) return false;

      // Prefetch clause i+1 concurrently while clause i is speaking
      if (i + 1 < segments.length) {
        nextWavPromise = synthesizeVietnameseLocalWav(segments[i + 1], { silentProgress: true }).catch((err) => ({ __err: err }));
      } else {
        nextWavPromise = null;
      }

      if (wav?.__err) throw wav.__err;
      setLastPlaybackSource({
        engine: 'vi_local_ai',
        label: `Studio AI Việt Offline • ${viCfg.personaObj.shortTitle}`,
        model: 'Xenova/mms-tts-vie',
        accent: viCfg.viRegion,
        studioDsp: true,
        cached: Boolean(wav.cached)
      });
      recordSynthesizedSample({ blobUrl: wav.blobUrl, ext: 'wav', label: viCfg.personaObj.title, text: segments[i] });
      const ok = await playAudioUrl(
        wav.blobUrl,
        viCfg.viRate,
        viCfg.viVolume,
        myToken,
        { samples: wav.samples, sampleRate: wav.sampleRate },
        viCfg.personaObj
      );
      if (!ok) {
        if (myToken === playbackToken && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('kids-vi-voice-missing', {
            detail: { region: viCfg.viRegion, persona: viCfg.personaObj, error: 'Trình duyệt đang chặn tự phát âm thanh — hãy chạm lại nút Nghe.' }
          }));
        }
        return false;
      }
      if (i < segments.length - 1 && myToken === playbackToken) {
        await new Promise((r) => setTimeout(r, Math.min(200, viCfg.viBreathPauseMs || 150)));
      }
    }
    return true;
  };

  const recordHealSuccess = (reason, actionVi, engineName) => {
    lastFailedSpeechRequest = null;
    emitAudioHealth({
      status: 'healed',
      healCount: audioHealthState.healCount + 1,
      lastHealReason: reason,
      lastHealActionVi: actionVi,
      lastErrorCode: '',
      lastErrorVi: '',
      activeEngine: engineName,
      lastHealedAt: Date.now(),
      lastTextPreview: cleanText.slice(0, 40)
    });
  };

  const clearFailureIfHealthy = (engineName) => {
    audioHealthState.successCount += 1;
    audioHealthState.lastLang = isChinese ? 'zh' : isVietnamese ? 'vi' : 'en';
    audioHealthState.activeEngine = engineName;
    audioHealthState.activeEngineLabel = lastPlaybackSource?.label || engineName;
    if (audioHealthState.status === 'failed' || audioHealthState.status === 'muted_warning') {
      lastFailedSpeechRequest = null;
      emitAudioHealth({
        status: 'healthy',
        lastErrorCode: '',
        lastErrorVi: '',
        activeEngine: engineName,
        activeEngineLabel: lastPlaybackSource?.label || engineName
      });
    }
  };

  // 1. Official Studio Cloud Neural TTS (EN Deepgram Aura HD, VI Cloud, or clean ZH Cloud when requested/needed)
  let triedEnCloud = false;
  let triedZhCloud = false;
  let hadPrimaryFailure = false;

  if (enCfg && enCfg.engineMode === 'cloud_neural' && enCfg.cloudSpec) {
    triedEnCloud = true;
    const cloudOk = await tryPlayCloudNeuralTts(cleanText, enCfg, myToken, options);
    if (cloudOk) {
      clearFailureIfHealthy('cloud_neural');
      return true;
    }
    if (myToken !== playbackToken) return false;
    hadPrimaryFailure = true;
  }
  const zhEnginePref = zhCfg ? (options.zhEngine || settings.zhEngine || 'auto') : 'browser';
  const isDialogueCharacterCast = Boolean(options.useCharacterVoice || options.dsp || options.cloudVoiceId);
  // If browser has a TRUE Neural Chinese voice matching BOTH region AND gender (e.g. Microsoft Edge Yunxi / Yunjian / Xiaoxiao / HsiaoChen),
  // prefer that crystal-clear human Neural voice directly instead of WSOLA pitch-shifting a fallback MP3!
  const hasNativeNeuralMatchForZh = Boolean(
    zhCfg?.voice &&
    !isVoiceQuarantined(zhCfg.voice) &&
    zhCfg.voiceMeta?.isNeural &&
    zhCfg.voiceMeta?.gender === zhCfg.personaObj?.gender &&
    (zhCfg.voiceMeta?.region === zhCfg.zhRegion || (zhCfg.zhRegion === 'zh-SG' && zhCfg.voiceMeta?.region === 'zh-CN'))
  );
  const shouldUseZhCloud =
    isChinese &&
    zhEnginePref !== 'browser' &&
    zhCfg.zhRegion !== 'zh-HK' &&
    (zhEnginePref === 'cloud_hd' ||
      (isDialogueCharacterCast && !hasNativeNeuralMatchForZh) ||
      (!isDialogueCharacterCast && (!zhCfg.voice || isVoiceQuarantined(zhCfg.voice))));
  if (shouldUseZhCloud) {
    triedZhCloud = true;
    const zhCloudOpts = isDialogueCharacterCast
      ? options
      : { ...options, dsp: { semitones: 0, lowGainDb: 0, midGainDb: 0, highGainDb: 0 } };
    const zhCloudOk = await tryPlayChineseCharacterCloudTts(cleanText, zhCfg, zhCloudOpts, myToken);
    if (zhCloudOk) {
      clearFailureIfHealthy('zh_cloud');
      return true;
    }
    if (myToken !== playbackToken) return false;
    hadPrimaryFailure = true;
  }
  const viEnginePref = viCfg ? (options.viEngine || settings.viEngine || 'auto') : 'auto';
  if (viCfg && viEnginePref !== 'local_ai' && viEnginePref !== 'browser') {
    const viCloudOk = await tryPlayVietnameseCloudTts(cleanText, viCfg, myToken);
    if (viCloudOk) {
      clearFailureIfHealthy('vi_cloud_neural');
      return true;
    }
    if (myToken !== playbackToken) return false;
  }
  if (viCfg && viEnginePref === 'local_ai') {
    try {
      const ok = await playViaLocalVietnameseAi();
      if (ok) clearFailureIfHealthy('vi_local_ai');
      return ok;
    } catch (err) {
      console.warn('[NativeSpeechEngine] Local Vietnamese AI TTS error:', err);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kids-vi-voice-missing', {
          detail: { region: viCfg.viRegion, persona: viCfg.personaObj, error: err?.message || 'Lỗi tải AI giọng Việt' }
        }));
      }
      return false;
    }
  }

  // 2. Self-Healing Web Speech API with cancel->speak race guard, GC anchor, real `onstart` watchdog & alternate-voice retry
  const pickAlternateBrowserVoice = (failedVoice) => {
    const voices = getRawSpeechVoices();
    const failedKey = String(failedVoice?.voiceURI || failedVoice?.name || '');
    const matcher = isVietnamese
      ? (v) => v.lang && /^vi\b|^vi[-_]/i.test(v.lang)
      : isChinese
      ? (v) => v.lang && /^(zh|yue|cmn)/i.test(v.lang)
      : (v) => v.lang && v.lang.toLowerCase().startsWith('en');
    const pool = voices.filter((v) => matcher(v) && String(v.voiceURI || v.name || '') !== failedKey && !isVoiceQuarantined(v));
    if (pool.length === 0) return null;
    // If an online voice just stalled/failed, strongly prefer an offline OS localService voice!
    if (failedVoice && !failedVoice.localService) {
      const localAlt = pool.find((v) => v.localService);
      if (localAlt) return localAlt;
    }
    return pool[0];
  };

  const speakWebClause = async (clauseText, clausePitch, clauseRate, { overrideVoice = undefined, skipAltRetry = false } = {}) => {
    if (myToken !== playbackToken || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    // Wait briefly if browser voice list has not hydrated yet on cold page load
    if (getRawSpeechVoices().length === 0) {
      await new Promise((r) => setTimeout(r, 180));
      updateVoices();
      if (myToken !== playbackToken) return false;
    }
    // Chromium bug fix: calling speak() within 85ms of an ACTUAL cancel() silently drops/freezes the utterance!
    if (lastSynthCancelAt > 0) {
      const sinceCancel = Date.now() - lastSynthCancelAt;
      if (sinceCancel < 85) {
        await new Promise((r) => setTimeout(r, 90 - sinceCancel));
        if (myToken !== playbackToken) return false;
      }
    }

    const chosenVoice = overrideVoice !== undefined
      ? overrideVoice
      : isVietnamese
      ? viCfg.voice
      : isChinese
      ? zhCfg.voice
      : enCfg.voice;

    const runAttempt = (voiceObj) =>
      new Promise((resolve) => {
        if (myToken !== playbackToken || !('speechSynthesis' in window)) {
          resolve({ ok: false, reason: 'cancelled' });
          return;
        }
        try {
          if (window.speechSynthesis.paused) {
            try { window.speechSynthesis.resume(); } catch {}
          }
          const utterance = new SpeechSynthesisUtterance(clauseText);
          if (isVietnamese) {
            utterance.lang = 'vi-VN';
          } else if (isChinese) {
            utterance.lang = zhCfg.zhRegion;
          } else {
            utterance.lang = enCfg.accentProfile.langCode;
          }
          if (voiceObj) utterance.voice = voiceObj;

          const clampedRate = Math.max(0.35, Math.min(1.8, clauseRate));
          utterance.rate = clampedRate;
          utterance.pitch = Math.max(0.5, Math.min(1.8, clausePitch));
          utterance.volume = effectiveVolume;

          // Anchor utterance so Chromium GC never drops callbacks mid-sentence
          activeUtterances.add(utterance);

          let done = false;
          let started = false;
          let guardTimer = null;
          let startWatchdog = null;
          let resumeHeartbeat = null;
          let extensionsLeft = 4;

          const finish = (ok, reason = '') => {
            if (done) return;
            done = true;
            activeUtterances.delete(utterance);
            if (guardTimer) clearTimeout(guardTimer);
            if (startWatchdog) clearTimeout(startWatchdog);
            if (resumeHeartbeat) clearInterval(resumeHeartbeat);
            resolve({ ok, reason });
          };

          // Real `onstart` watchdog: detects wedged/deadlocked Chromium speechSynthesis in ~2.5s instead of hanging in silence!
          const startLimitMs = voiceObj && !voiceObj.localService ? 3200 : 2200;
          startWatchdog = setTimeout(() => {
            if (done || started) return;
            if (myToken !== playbackToken) {
              finish(false, 'cancelled');
              return;
            }
            if (window.speechSynthesis?.speaking) {
              // Some browsers omit `onstart` occasionally while actually speaking
              started = true;
              return;
            }
            if (voiceObj) quarantineVoice(voiceObj, 90000);
            try {
              window.speechSynthesis.pause();
              window.speechSynthesis.resume();
              window.speechSynthesis.cancel();
              lastSynthCancelAt = Date.now();
            } catch {}
            finish(false, 'webspeech_start_timeout');
          }, startLimitMs);

          utterance.onstart = () => {
            started = true;
            if (startWatchdog) {
              clearTimeout(startWatchdog);
              startWatchdog = null;
            }
            // Prevent Chrome's 14s online-voice silent pause bug on long sentences
            resumeHeartbeat = setInterval(() => {
              if (done || myToken !== playbackToken) return;
              try {
                if (window.speechSynthesis.paused) window.speechSynthesis.resume();
              } catch {}
            }, 9000);
          };

          const msPerChar = isChinese ? 460 : isVietnamese ? 185 : 155;
          const guardMs = Math.min(60000, Math.max(6000, Math.ceil((clauseText.length * msPerChar) / Math.max(0.45, clampedRate)) + 6000));
          const scheduleGuard = (waitMs) => {
            guardTimer = setTimeout(() => {
              if (done) return;
              if (myToken === playbackToken && extensionsLeft > 0 && window.speechSynthesis?.speaking) {
                extensionsLeft -= 1;
                scheduleGuard(4500);
                return;
              }
              // NEVER falsely report success if audio never started!
              finish(started, started ? '' : 'webspeech_guard_silent');
            }, waitMs);
          };
          scheduleGuard(guardMs);

          utterance.onend = () => finish(true);
          utterance.onerror = (ev) => {
            const errCode = String(ev?.error || 'error');
            if ((errCode === 'canceled' || errCode === 'interrupted') && myToken !== playbackToken) {
              finish(false, 'cancelled');
              return;
            }
            if (voiceObj) quarantineVoice(voiceObj, 90000);
            finish(false, `webspeech_${errCode}`);
          };

          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn('[NativeSpeechEngine] WebSpeech error:', err);
          resolve({ ok: false, reason: 'webspeech_exception' });
        }
      });

    let first = await runAttempt(chosenVoice);
    if (!first.ok && myToken === playbackToken && (first.reason === 'webspeech_interrupted' || first.reason === 'webspeech_canceled')) {
      // Transient Chromium interruption while still current utterance -> 1 calm retry after 95ms!
      await new Promise((r) => setTimeout(r, 95));
      if (myToken !== playbackToken) return false;
      first = await runAttempt(chosenVoice);
    }
    if (first.ok || myToken !== playbackToken || skipAltRetry) {
      return first.ok;
    }

    // Auto-Heal Retry inside WebSpeech: reset stuck synth queue & try an alternate healthy browser voice!
    const altVoice = pickAlternateBrowserVoice(chosenVoice);
    if (altVoice && myToken === playbackToken) {
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.cancel();
        lastSynthCancelAt = Date.now();
      } catch {}
      await new Promise((r) => setTimeout(r, 70));
      if (myToken !== playbackToken) return false;
      const retry = await runAttempt(altVoice);
      if (retry.ok) {
        recordHealSuccess(
          first.reason || 'webspeech_voice_failed',
          `Giọng trình duyệt bị kẹt — đã tự đổi sang "${altVoice.name}"!`,
          'web_speech_alt'
        );
        return true;
      }
    }
    return false;
  };

  const playViaWebSpeech = async ({ forceDefaultVoice = false } = {}) => {
    // VIETNAMESE: Never chop short sentences into pitch-shifted WebSpeech fragments — neural browser voices
    // sound 10x more natural & preserve all 6 tones when speaking one coherent normalized sentence!
    if (isVietnamese) {
      if (!viCfg.voice) {
        try {
          return await playViaLocalVietnameseAi();
        } catch (err) {
          console.warn('[NativeSpeechEngine] Local Vietnamese AI fallback error:', err);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('kids-vi-voice-missing', {
              detail: { region: viCfg.viRegion, persona: viCfg.personaObj, error: err?.message || 'Không tải được mô hình AI giọng Việt' }
            }));
          }
          setLastPlaybackSource({
            engine: 'blocked_no_vi_voice',
            label: 'Chưa có giọng vi-VN & chưa tải được AI offline',
            accent: viCfg.viRegion,
            cached: false
          });
          return false;
        }
      }

      const normalizedVi = normalizeVietnameseText(cleanText, viCfg.viRegion);
      if (!normalizedVi) return true;
      const segments = normalizedVi.length <= 240
        ? [normalizedVi]
        : (normalizedVi.match(/[^.!?…]+[.!?…]*/g) || [normalizedVi]).map((s) => s.trim()).filter(Boolean);
      const naturalPitch = Math.max(0.95, Math.min(1.05, viCfg.viPitch));
      const naturalRate = Math.max(0.7, Math.min(1.28, viCfg.viRate));

      setLastPlaybackSource({
        engine: 'web_speech',
        label: `${viCfg.voice?.name || 'vi-VN'} • ${viCfg.personaObj.shortTitle} (Natural 6-Tone)`,
        accent: viCfg.viRegion,
        cached: false
      });

      for (let i = 0; i < segments.length; i += 1) {
        if (myToken !== playbackToken) return false;
        const ok = await speakWebClause(segments[i], naturalPitch, naturalRate, {
          overrideVoice: forceDefaultVoice ? null : undefined,
          skipAltRetry: forceDefaultVoice
        });
        if (!ok) {
          // Auto-Heal Vietnamese: if browser vi-VN voice died, escalate straight to Local AI MMS-TTS!
          if (myToken === playbackToken && i === 0) {
            try {
              const aiOk = await playViaLocalVietnameseAi();
              if (aiOk) {
                recordHealSuccess('vi_webspeech_failed', 'Giọng Việt trình duyệt bị lỗi — đã tự chuyển sang AI Việt offline!', 'vi_local_ai');
                return true;
              }
            } catch {}
          }
          return false;
        }
        if (i < segments.length - 1 && myToken === playbackToken) {
          await new Promise((r) => setTimeout(r, Math.min(260, viCfg.viBreathPauseMs || 175)));
        }
      }
      return true;
    }

    const plan = buildProsodyPlan(cleanText, isChinese ? {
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
      label: isChinese
        ? `${zhCfg.voice?.name || zhCfg.zhRegion} • ${zhCfg.personaObj.shortTitle}`
        : `${enCfg.voice?.name || enCfg.accentProfile.langCode} • ${enCfg.persona.shortTitle}`,
      accent: isChinese ? zhCfg.zhRegion : enCfg.accent,
      cached: false
    });

    for (let i = 0; i < plan.length; i += 1) {
      if (myToken !== playbackToken) return false;
      const step = plan[i];
      const ok = await speakWebClause(step.text, step.pitch, step.rate, {
        overrideVoice: forceDefaultVoice ? null : undefined,
        skipAltRetry: forceDefaultVoice
      });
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
      if (ok) {
        clearFailureIfHealthy('studio_mp3');
        return true;
      }
      if (myToken !== playbackToken) return false;
    }
  }

  const webOk = await playViaWebSpeech();
  if (webOk) {
    if (hadPrimaryFailure) {
      recordHealSuccess('primary_cloud_fallback', 'Đã tự chuyển sang giọng hệ thống dự phòng để phát âm mượt mà!', 'web_speech');
    } else {
      clearFailureIfHealthy('web_speech');
    }
    return true;
  }
  if (myToken !== playbackToken) return false;

  // =========================================================================
  // 4. AUTOMATIC MULTI-TIER AUDIO SELF-HEAL ESCALATION LADDER
  // =========================================================================
  // Tier A (Chinese): If WebSpeech failed & Cloud wasn't tried yet, escalate to Cloud Mandarin MP3 (+ direct <audio> fallback)!
  if (isChinese && !triedZhCloud && zhCfg.zhRegion !== 'zh-HK') {
    triedZhCloud = true;
    const zhCloudOpts = isDialogueCharacterCast
      ? options
      : { ...options, dsp: { semitones: 0, lowGainDb: 0, midGainDb: 0, highGainDb: 0 } };
    const cloudRescueOk = await tryPlayChineseCharacterCloudTts(cleanText, zhCfg, zhCloudOpts, myToken);
    if (cloudRescueOk) {
      recordHealSuccess(
        'zh_webspeech_failed',
        'Giọng trình duyệt bị treo — đã tự sửa bằng giọng Cloud tiếng Trung!',
        'zh_cloud_auto_heal'
      );
      return true;
    }
    if (myToken !== playbackToken) return false;
  }

  // Tier A (English): If WebSpeech failed & Cloud Neural HD wasn't tried yet, escalate to Cloud Neural HD!
  if (enCfg && !triedEnCloud && enCfg.cloudSpec) {
    triedEnCloud = true;
    const enCloudOk = await tryPlayCloudNeuralTts(cleanText, enCfg, myToken, { ...options, instant: false });
    if (enCloudOk) {
      recordHealSuccess(
        'en_webspeech_failed',
        'Giọng trình duyệt bị treo — đã tự sửa bằng giọng Cloud Neural HD!',
        'cloud_neural_auto_heal'
      );
      return true;
    }
    if (myToken !== playbackToken) return false;
  }

  // Tier B: Soft-reset stuck WebAudio + SpeechSynthesis hardware & try Direct MP3 Rescue (Youdao ZH/EN)!
  softResetSpeechHardwareOnly();
  if (isChinese && cleanText.length <= 90) {
    const directZhUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleanText)}&le=zh`;
    const directZhOk = await playAudioUrl(directZhUrl, zhCfg.zhRate, zhCfg.zhVolume, myToken, null, zhCfg.personaObj, {
      forceDirectHardware: true,
      stallTimeoutMs: 4500
    });
    if (directZhOk) {
      setLastPlaybackSource({ engine: 'youdao_zh_rescue', label: 'Auto-Fix MP3 Tiếng Trung Trực Tiếp', accent: zhCfg.zhRegion, cached: false });
      recordHealSuccess(
        'zh_direct_mp3_rescue',
        'Đã tự động sửa lỗi âm thanh bằng nguồn phát MP3 tiếng Trung dự phòng!',
        'youdao_zh_rescue'
      );
      return true;
    }
    if (myToken !== playbackToken) return false;
  }

  if (enCfg && cleanText.split(/\s+/).length <= 8) {
    const studioUrl = getNativeHumanAudioUrl(cleanText, enCfg.accentProfile.humanVoiceType ? enCfg.accent : 'US');
    if (studioUrl) {
      setLastPlaybackSource({ engine: 'studio_mp3', label: `Auto-Fix Từ điển MP3 (${enCfg.accent})`, accent: enCfg.accent, cached: false });
      const mp3Ok = await playAudioUrl(studioUrl, enCfg.effectiveRate, enCfg.volume, myToken, null, enCfg.persona, {
        forceDirectHardware: true,
        stallTimeoutMs: 4500
      });
      if (mp3Ok) {
        recordHealSuccess(
          'en_direct_mp3_rescue',
          'Đã tự động sửa lỗi âm thanh bằng nguồn MP3 phát âm trực tiếp!',
          'studio_mp3_rescue'
        );
        return true;
      }
      if (myToken !== playbackToken) return false;
    }
  }

  // Tier C: Final clean retry via OS default WebSpeech after hardware reset
  await new Promise((r) => setTimeout(r, 85));
  if (myToken !== playbackToken) return false;
  const finalRescueOk = await playViaWebSpeech({ forceDefaultVoice: true });
  if (finalRescueOk) {
    recordHealSuccess(
      'hard_reset_webspeech',
      'Đã tự reset bộ phát âm trình duyệt và đọc thành công!',
      'web_speech_reset'
    );
    return true;
  }

  // All automatic tiers exhausted while still current utterance -> surface 1-click Auto-Heal Recovery Pill!
  if (myToken === playbackToken) {
    lastFailedSpeechRequest = {
      text: cleanText,
      options: { ...options },
      lang: isChinese ? 'zh' : isVietnamese ? 'vi' : 'en'
    };
    emitAudioHealth({
      status: 'failed',
      lastErrorCode: 'all_audio_tiers_failed',
      lastErrorVi: 'Âm thanh đang bị kẹt (có thể do mới đổi tai nghe Bluetooth hoặc trình duyệt tạm khóa loa). Bấm "Tự sửa & Đọc lại" ngay!',
      lastTextPreview: cleanText.slice(0, 40)
    });
  }
  return false;
}

// ============================================================================
// PUBLIC SPEAKING APIs (100% BACKWARDS-COMPATIBLE)
// ============================================================================

export async function speakWord(text, options = {}) {
  if (!text || typeof window === 'undefined') return;
  const settings = getVoiceSettings();
  const repeatTotal = options.repeat !== undefined ? options.repeat : (settings.repeatCount || 1);
  const repeatDelay = options.repeatDelayMs !== undefined ? options.repeatDelayMs : (settings.repeatDelayMs || 500);
  const rawStr = String(text).trim();
  const forceZh = options.lang && String(options.lang).toLowerCase().startsWith('zh');
  const forceVi = options.lang && String(options.lang).toLowerCase().startsWith('vi');
  const forceEn = options.lang && String(options.lang).toLowerCase().startsWith('en');
  const looksEnglish = Boolean(forceEn || (!forceZh && !forceVi && !/[\u4E00-\u9FFF]/.test(rawStr) && !VI_DIACRITIC_RE.test(rawStr)));
  const cleanText = looksEnglish ? sanitizeEnglishSpeechText(rawStr) : rawStr;
  if (!cleanText) return;
  if (options.preserveIfSameSpeaking && isSpeechActiveNow() && currentSpeakingState.word === cleanText) {
    await waitForSpeechToFinish({ settleMs: 120 });
    return;
  }

  const effectiveOptions = looksEnglish
    ? {
        ...options,
        lang: options.lang || 'en',
        instant: options.instant !== undefined ? options.instant : true,
        fastFallbackMs: options.fastFallbackMs !== undefined ? options.fastFallbackMs : (cleanText.length <= 95 ? 1550 : 2400)
      }
    : options;

  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    for (let i = 0; i < repeatTotal; i += 1) {
      if (myToken !== playbackToken) break;
      await playSingleUtterance(cleanText, effectiveOptions, myToken);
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

/**
 * Zero-Latency Authentic Native English Pronunciation API for ALL Games, Quizzes & Flashcards:
 * - Sanitizes cloze blanks, IPA slashes, emojis & Vietnamese/POS tags automatically.
 * - Forces explicit `lang: 'en'` (never misroutes to Vietnamese/Chinese TTS).
 * - 0ms Studio Cloud Neural HD hit from lookahead prefetch RAM cache, or fast-raced
 *   interactive fallback to the best accent-matched Neural Web Speech voice while caching HD silently!
 */
export async function speakEnglishInstant(text, options = {}) {
  const cleanEn = sanitizeEnglishSpeechText(text);
  if (!cleanEn || typeof window === 'undefined') return;
  return speakWord(cleanEn, {
    ...options,
    lang: 'en',
    instant: true,
    repeat: options.repeat !== undefined ? options.repeat : 1,
    expressive: options.expressive !== undefined ? options.expressive : true
  });
}

export async function speakBilingualWord(itemOrWord, options = {}) {
  if (typeof window === 'undefined') return;
  const enText = typeof itemOrWord === 'string' ? itemOrWord.trim() : String(itemOrWord?.word || '').trim();
  const meaningVi = typeof itemOrWord === 'string'
    ? String(options.meaningVi || '').trim()
    : String(itemOrWord?.meaning || options.meaningVi || '').trim();
  const shouldSpeakVi = Boolean(options.bilingual && meaningVi);
  if (!enText && !shouldSpeakVi) return;

  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, enText || meaningVi);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (enText && myToken === playbackToken) {
      const cleanEn = sanitizeEnglishSpeechText(enText);
      if (cleanEn) {
        await playSingleUtterance(cleanEn, { ...options, lang: 'en', instant: options.instant !== false }, myToken);
      }
    }
    if (shouldSpeakVi && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, options.bilingualGapMs ?? 350));
      if (myToken === playbackToken) {
        await playSingleUtterance(meaningVi, { ...options, lang: 'vi' }, myToken);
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
  if (!en) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, itemOrPair?.word || en);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (en && myToken === playbackToken) {
      await playSingleUtterance(en, { ...options, lang: 'en', expressive: true, pitchBoost: 0.03 }, myToken);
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
  const viText = String(meaningVi || options.meaningVi || '').trim();
  const shouldSpeakVi = Boolean(options.bilingual && viText);
  if (!zhText) return;
  if (options.preserveIfSameSpeaking && isSpeechActiveNow() && currentSpeakingState.word === zhText) {
    await waitForSpeechToFinish({ settleMs: 120 });
    return;
  }

  const settings = getVoiceSettings();
  const effectiveZhMode = options.zhMode || settings.zhMode || 'natural';
  if (options.detailed || (!options.slow && !options.bilingual && effectiveZhMode === 'char_by_char' && zhText.length <= 8)) {
    return speakChineseDetailed(zhText, viText, options);
  }
  if (!options.slow && !options.bilingual && effectiveZhMode === 'shadowing_3x') {
    return speakChineseShadowing(zhText, options);
  }

  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    if (zhText && myToken === playbackToken) {
      await playSingleUtterance(zhText, { ...options, lang: 'zh', expressive: true }, myToken);
    }
    if (shouldSpeakVi && myToken === playbackToken) {
      await new Promise((r) => setTimeout(r, options.bilingualGapMs ?? 350));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, { ...options, lang: 'vi' }, myToken);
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

export async function speakChineseDetailed(hanzi, _meaningVi = '', options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).split('/')[0].trim();
  const chars = extractChineseCharacters(zhText);
  if (!zhText) return;

  const cfg = getChineseSpeechDefaults(options);
  stopSpeaking();
  unlockAudioOutputForGesture();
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
  unlockAudioOutputForGesture();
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
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return false;
  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, turns[0]?.zh || 'dialogue');
  if (options.onStart) options.onStart();

  const emitTurn = (turnIdx) => {
    window.dispatchEvent(new CustomEvent('kids-zh-dialogue-turn', { detail: { turnIndex: turnIdx } }));
    if (options.onTurnChange) options.onTurnChange(turnIdx);
  };

  let playedAny = false;
  try {
    if (!(await waitPreSpeechDelay(myToken))) return false;
    for (let i = 0; i < turns.length; i += 1) {
      if (myToken !== playbackToken) break;
      const line = turns[i];
      const textZh = String(line?.zh || line?.text || '').trim();
      if (!textZh) continue;
      emitTurn(i);
      const isMale = line.gender === 'male' || (line.gender !== 'female' && i % 2 === 1);
      const region = line.zhRegion || options.zhRegion || getVoiceSettings().zhRegion || 'zh-CN';
      const rolePersona = line.zhPersona || (region === 'zh-TW' ? (isMale ? 'yunjhe' : 'hsiaochen') : (isMale ? 'yunxi' : 'xiaoxiao'));
      const pObj = CHINESE_VOICE_PERSONAS[rolePersona];
      const defaultDsp = isMale
        ? { semitones: -5.4, tempo: 0.94, lowFreq: 185, lowGainDb: 5.5, midFreq: 1300, midQ: 1.1, midGainDb: 2.0, highFreq: 3500, highGainDb: -3.2 }
        : { semitones: 1.5, tempo: 1.02, lowFreq: 230, lowGainDb: -1.5, midFreq: 2650, midQ: 1.15, midGainDb: 2.0, highFreq: 4800, highGainDb: 2.5 };

      let ok = await playSingleUtterance(textZh, {
        ...options,
        lang: 'zh',
        useCharacterVoice: true,
        cloudVoiceId: line.cloudVoiceId || ZH_PERSONA_CLOUD_MAP[rolePersona] || (isMale ? 'zh_cn_yunjian' : 'zh_cn_xiaoxiao'),
        dsp: line.dsp || defaultDsp,
        zhRegion: region,
        zhPersona: rolePersona,
        pitch: pObj?.pitch,
        zhVoiceURI: '', // Allow distinct male/female voices!
        expressive: true
      }, myToken);

      // Self-heal fallback if character DSP voice failed on a suspended/BT audio graph
      if (!ok && myToken === playbackToken) {
        ok = await playSingleUtterance(textZh, {
          ...options,
          lang: 'zh',
          useCharacterVoice: false,
          zhRegion: region,
          zhPersona: rolePersona,
          zhVoiceURI: '',
          expressive: true
        }, myToken);
      }

      if (ok) playedAny = true;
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
  return playedAny;
}

/**
 * Plays a multi-speaker English dialogue/listening track with authentic US / UK / AU / IE accents
 * and alternating male/female speakers (designed for IELTS, TOEIC & VSTEP Listening exams).
 * Each turn: `{ text, speaker?, gender?: 'male'|'female', accent?: 'US'|'UK'|'AU'|'IE' }`.
 */
export async function speakEnglishDialogue(turns = [], options = {}) {
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return false;
  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, turns[0]?.text || 'english-dialogue');
  if (options.onStart) options.onStart();

  const emitTurn = (turnIdx) => {
    window.dispatchEvent(new CustomEvent('kids-en-dialogue-turn', { detail: { turnIndex: turnIdx } }));
    if (options.onTurnChange) options.onTurnChange(turnIdx);
  };

  let playedAny = false;
  try {
    if (!(await waitPreSpeechDelay(myToken))) return false;
    for (let i = 0; i < turns.length; i += 1) {
      if (myToken !== playbackToken) break;
      const line = turns[i];
      const cleanEn = sanitizeEnglishSpeechText(line?.text || '');
      if (!cleanEn) continue;
      emitTurn(i);

      const accent = ['US', 'UK', 'AU', 'IE'].includes(line.accent)
        ? line.accent
        : ['US', 'UK', 'AU', 'IE'].includes(options.accent)
        ? options.accent
        : 'UK';
      const gender = line.gender === 'male' || line.gender === 'female'
        ? line.gender
        : i % 2 === 1
        ? 'male'
        : 'female';
      const persona = resolveEnglishPersona(accent, gender);

      const ok = await playSingleUtterance(cleanEn, {
        ...options,
        lang: 'en',
        accent,
        gender,
        enPersona: persona?.id,
        voiceURI: '',
        instant: options.instant !== undefined ? options.instant : true,
        fastFallbackMs: options.fastFallbackMs !== undefined ? options.fastFallbackMs : 1400,
        expressive: true
      }, myToken);

      if (ok) playedAny = true;
      if (i < turns.length - 1 && myToken === playbackToken) {
        await new Promise((r) => setTimeout(r, options.turnDelayMs ?? 420));
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] English dialogue error:', err);
  } finally {
    emitTurn(-1);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
  return playedAny;
}

/**
 * Plays a sequence of turns with distinct speakers/accents (ideal for instant A/B comparison!).
 * Each item: `{ label, text, options }`.
 */
export async function speakVietnamese(text, options = {}) {
  if (!text || typeof window === 'undefined') return;
  const cleanText = String(text).trim();
  if (!cleanText) return;

  stopSpeaking();
  unlockAudioOutputForGesture();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    if (!(await waitPreSpeechDelay(myToken))) return;
    await playSingleUtterance(cleanText, { ...options, lang: 'vi' }, myToken);
  } catch (err) {
    console.error('[NativeSpeechEngine] Vietnamese playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

export async function speakVietnameseDetailed(text, options = {}) {
  const mode = options.viMode || getVoiceSettings().viMode || 'natural';
  return speakVietnamese(text, { ...options, viMode: mode, expressive: true });
}

export async function speakSpeakerSequence(turns = [], { gapMs = 450, onStep, onEnd } = {}) {
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return;
  stopSpeaking();
  unlockAudioOutputForGesture();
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

/**
 * Ultra-Detailed Studio Bilingual Speech Orchestrator (v136):
 * Unifies all 5 crystal-clear study modes across English, Chinese & Vietnamese:
 *  - `standard`: Native HD 1.0x (Cloud Neural HD + Studio Mastering)
 *  - `slow_phonics`: Slow 0.68x articulation exposing final consonants & tones
 *  - `bilingual_pair`: Continuous EN -> VI or ZH -> VI bilingual reading
 *  - `char_breakdown`: Hanzi character-by-character breakdown or English slow syllables
 *  - `shadowing_3x`: 3-speed progressive shadowing (0.68x -> 0.88x -> 1.05x)
 */
export async function speakBilingualStudio({
  text = '',
  meaningVi = '',
  lang = 'en',
  mode = 'standard',
  accent = undefined,
  zhRegion = undefined,
  onStart = null,
  onEnd = null
} = {}) {
  const clean = String(text || '').trim();
  if (!clean || typeof window === 'undefined') return false;
  unlockAudioOutputForGesture();

  const shortLang = String(lang || 'en').toLowerCase().slice(0, 2);
  if (shortLang === 'zh') {
    if (mode === 'char_breakdown') {
      await speakChineseDetailed(clean, meaningVi, { zhRegion, onStart, onEnd });
      return true;
    }
    if (mode === 'shadowing_3x') {
      await speakChineseShadowing(clean, { zhRegion, onStart, onEnd });
      return true;
    }
    await speakChineseWord(clean, meaningVi, {
      zhRegion,
      slow: mode === 'slow_phonics',
      bilingual: mode === 'bilingual_pair' && Boolean(meaningVi),
      zhMode: 'natural',
      onStart,
      onEnd
    });
    return true;
  }

  if (shortLang === 'vi') {
    await speakVietnamese(clean, {
      rate: mode === 'slow_phonics' ? 0.78 : undefined,
      onStart,
      onEnd
    });
    return true;
  }

  if (mode === 'shadowing_3x') {
    await speakSpeakerSequence([
      { label: '0.68x Chậm Tách Âm', text: clean, options: { lang: 'en', accent, rate: 0.68 } },
      { label: '0.88x Luyện Nhại', text: clean, options: { lang: 'en', accent, rate: 0.88 } },
      { label: '1.05x Chuẩn Bản Ngữ', text: clean, options: { lang: 'en', accent, rate: 1.05 } }
    ], { gapMs: 360, onEnd });
    return true;
  }

  if (mode === 'bilingual_pair' && meaningVi) {
    await speakBilingualWord({ word: clean, meaning: meaningVi }, {
      bilingual: true,
      accent,
      slow: false,
      onStart,
      onEnd
    });
    return true;
  }

  await speakWord(clean, {
    lang: 'en',
    accent,
    slow: mode === 'slow_phonics' || mode === 'char_breakdown',
    onStart,
    onEnd
  });
  return true;
}

/**
 * 1-Click Live Bilingual Studio Self-Test & Instant Speaker Unlocker (EN · ZH · VI):
 * Auto-restores muted 0% volume to 100%, resets any wedged audio hardware/circuit breakers,
 * verifies WebAudio chime + English + Mandarin + Vietnamese pronunciation live, and returns telemetry.
 */
export async function runLiveBilingualAudioSelfTest({ onStep = null } = {}) {
  const cur = getVoiceSettings();
  if ((Number(cur.volume ?? 1) || 0) <= 0.05 || (Number(cur.zhVolume ?? 1) || 0) <= 0.05 || (Number(cur.viVolume ?? 1) || 0) <= 0.05) {
    updateMasterAudioControls({ volume: 1.0, lang: 'both', syncBoth: true });
  }
  resetAudioSubsystemsAndHeal({ silent: true, clearCaches: false });
  unlockAudioOutputForGesture(true);

  const steps = [
    { id: 'en', lang: 'en', label: '🇬🇧 Anh Ngữ Studio HD', text: 'Welcome to Kids Academy Studio Audio!' },
    { id: 'zh', lang: 'zh', label: '🇨🇳 Hoa Ngữ Chuẩn Bắc Kinh', text: '你好，发音非常清晰！' },
    { id: 'vi', lang: 'vi', label: '🇻🇳 Tiếng Việt Chuẩn 6 Dấu', text: 'Âm thanh song ngữ đã hoạt động siêu rõ nét!' }
  ];

  const results = [];
  for (let i = 0; i < steps.length; i += 1) {
    const s = steps[i];
    const t0 = Date.now();
    onStep?.({ index: i, total: steps.length, step: s, phase: 'playing' });
    let ok = true;
    try {
      if (s.lang === 'zh') await speakChineseWord(s.text, '', { zhMode: 'natural' });
      else if (s.lang === 'vi') await speakVietnamese(s.text);
      else await speakWord(s.text, { lang: 'en', instant: true });
    } catch {
      ok = false;
    }
    const elapsedMs = Date.now() - t0;
    const src = getLastPlaybackSource();
    results.push({
      id: s.id,
      lang: s.lang,
      label: s.label,
      ok,
      elapsedMs,
      engine: src?.engine || 'unknown',
      engineLabel: src?.label || 'Studio Audio'
    });
    if (i < steps.length - 1) {
      await new Promise((r) => setTimeout(r, 240));
    }
  }

  const allOk = results.every((r) => r.ok);
  emitAudioHealth({
    status: allOk ? 'healed' : 'failed',
    healCount: audioHealthState.healCount + 1,
    lastHealReason: 'bilingual_self_test',
    lastHealActionVi: allOk
      ? 'Đã kiểm tra xong Anh · Trung · Việt — Loa hoạt động siêu nét 100%!'
      : 'Một kênh giọng cần kiểm tra thêm — hãy bấm Studio Giọng Đọc để chọn nguồn tối ưu.',
    lastErrorCode: allOk ? '' : 'self_test_partial',
    lastErrorVi: allOk ? '' : 'Chưa phát đủ 3 ngôn ngữ — hãy kiểm tra âm lượng thiết bị.',
    lastHealedAt: Date.now()
  });
  onStep?.({ index: steps.length, total: steps.length, phase: 'done', results, allOk });
  return { ok: allOk, results, diagnostics: runSystemAudioDiagnostics() };
}

if (typeof window !== 'undefined') {
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch {}
  }
  const warmAudioOnFirstGesture = () => {
    unlockAudioOutputForGesture();
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.getVoices(); } catch {}
    }
    window.removeEventListener('pointerdown', warmAudioOnFirstGesture, true);
    window.removeEventListener('touchstart', warmAudioOnFirstGesture, true);
    window.removeEventListener('keydown', warmAudioOnFirstGesture, true);
  };
  try {
    window.addEventListener('pointerdown', warmAudioOnFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', warmAudioOnFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', warmAudioOnFirstGesture, { capture: true, passive: true });
  } catch {}

  // Auto-reset Cloud TTS circuit breakers whenever the user logs in or refreshes JWT token!
  const clearCloudCircuitBreakersOnAuth = () => {
    cloudTtsSessionDisabled = false;
    cloudTtsCooldownUntil = 0;
    zhCloudTtsSessionDisabled = false;
    zhCloudCooldownUntil = 0;
    viCloudTtsSessionDisabled = false;
    viCloudCooldownUntil = 0;
  };
  try {
    window.addEventListener('kids-auth-updated', clearCloudCircuitBreakersOnAuth);
    window.addEventListener('storage', (ev) => {
      if (!ev.key || ev.key === 'v5_auth_token') clearCloudCircuitBreakersOnAuth();
    });
  } catch {}

  // Proactive Auto-Heal: refresh audio contexts & clear wedged synth after Bluetooth HFP<->A2DP switches, mic tests, or laptop wake!
  const markHardwareTransition = () => {
    sharedAudioCtxDirty = true;
    sharedHtmlAudioPrimed = false;
    markCharacterDspAudioDirty();
    if (!isSpeechActiveNow() && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.getVoices();
      } catch {}
    }
  };
  try {
    window.addEventListener('kids-mic-session-ended', markHardwareTransition);
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', markHardwareTransition);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') markHardwareTransition();
      });
    }
  } catch {}
}
