/**
 * voiceSettingsLite.js — Zero-Dependency Lightweight Voice Settings Reader (<1.5 KB)
 *
 * Allows boot-critical shell chrome (Header) to display the learner's active speech rate &
 * volume without pulling the 166 KB TTS/Prosody/Vietnamese Neural Speech engines into the
 * initial boot bundle. Stays 100% synced with nativeSpeechEngine via localStorage + events.
 */

const STORAGE_KEY = 'kids_native_voice_settings_v1';

const LITE_DEFAULTS = {
  rate: 0.92,
  zhRate: 0.9,
  volume: 1.0,
  zhVolume: 1.0,
  syncGlobalSpeech: true
};

export function getVoiceSettingsLite() {
  if (typeof window === 'undefined') return { ...LITE_DEFAULTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...LITE_DEFAULTS };
    const parsed = JSON.parse(raw);
    return { ...LITE_DEFAULTS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return { ...LITE_DEFAULTS };
  }
}

export function subscribeVoiceSettingsLite(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const emitLatest = (nextObj) => {
    try {
      callback(nextObj && typeof nextObj === 'object' ? { ...LITE_DEFAULTS, ...nextObj } : getVoiceSettingsLite());
    } catch {}
  };
  const onChanged = (e) => emitLatest(e?.detail);
  const onStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY) emitLatest();
  };
  const onVault = (e) => {
    const d = e?.detail;
    if (!d || d.kind === 'cloud_delta' || d.kind === 'hydrated') {
      if (!Array.isArray(d?.keys) || d.keys.includes(STORAGE_KEY)) emitLatest();
    }
  };
  window.addEventListener('kids-voice-settings-changed', onChanged);
  window.addEventListener('storage', onStorage);
  window.addEventListener('kids-vault-updated', onVault);
  return () => {
    window.removeEventListener('kids-voice-settings-changed', onChanged);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('kids-vault-updated', onVault);
  };
}
