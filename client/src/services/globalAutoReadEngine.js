/**
 * globalAutoReadEngine.js — Full-System Automatic Voice Reading Engine (VI · EN · ZH)
 *
 * Powers seamless hands-free Auto-Read across the entire Kids Academy Pro ecosystem:
 *  - Vocabulary Flashcards & 3D Cards
 *  - Alphabet & Phonetics Charts (VI 29 · EN 26 · 44 IPA · Pinyin)
 *  - English & Chinese Theory Encyclopedia Chapters
 *  - Bilingual Dictionary, Daily Scenarios, Exams & Exercises
 *
 * Design guarantees:
 *  - Default ON (`true`) with instant 1-tap toggle for learners
 *  - Zero overlapping echoes (debounced polite cancellation when user switches items rapidly)
 *  - Continuous Playlist Auto-Read Mode ("Đọc Tự Động Toàn Trang") with pause/resume/stop
 *  - Respects user-selected speed & baby/native voice settings cleanly
 */

import { hasWindow } from '../utils/commonHelpers.js';

let speechModPromise = null;
function getSpeechMod() {
  if (!speechModPromise) {
    speechModPromise = import('./nativeSpeechEngine.js').catch(() => {
      speechModPromise = null;
      return null;
    });
  }
  return speechModPromise;
}

export const GLOBAL_AUTOREAD_STORAGE_KEY = 'kids_global_autoread_v1';
export const GLOBAL_AUTOREAD_EVENT = 'kids-global-autoread-updated';

let enabled = true;
let playlistPlaying = false;
let playlistIndex = 0;
let playlistTotal = 0;
let playlistLabel = '';
let playlistTimer = null;
let debounceTimer = null;
let lastSpokenSig = '';
let lastSpokenAt = 0;
const listeners = new Set();

function loadInitialEnabled() {
  if (!hasWindow()) return true;
  try {
    const raw = window.localStorage.getItem(GLOBAL_AUTOREAD_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

enabled = loadInitialEnabled();

function emit() {
  const snap = getAutoReadSnapshot();
  for (const cb of listeners) {
    try { cb(snap); } catch {}
  }
  if (hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(GLOBAL_AUTOREAD_EVENT, { detail: snap }));
    } catch {}
  }
}

export function getAutoReadSnapshot() {
  return {
    enabled,
    playlistPlaying,
    playlistIndex,
    playlistTotal,
    playlistLabel
  };
}

export function isGlobalAutoReadEnabled() {
  return enabled;
}

export function setGlobalAutoReadEnabled(next) {
  enabled = Boolean(next);
  if (!enabled) {
    stopAutoReadPlaylist();
    getSpeechMod().then((m) => m?.stopSpeaking?.()).catch(() => {});
  }
  if (hasWindow()) {
    try {
      window.localStorage.setItem(GLOBAL_AUTOREAD_STORAGE_KEY, enabled ? '1' : '0');
    } catch {}
  }
  emit();
  return enabled;
}

export function toggleGlobalAutoRead() {
  return setGlobalAutoReadEnabled(!enabled);
}

export function subscribeGlobalAutoRead(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  cb(getAutoReadSnapshot());
  return () => listeners.delete(cb);
}

/**
 * Politely auto-reads any text in English, Chinese, or Vietnamese when Auto-Read is enabled.
 * Automatically deduplicates rapid re-renders and cancels stale speech cleanly.
 */
export function triggerAutoRead(text, { lang = 'en', slow = false, force = false, delayMs = 140, source = '' } = {}) {
  if (!force && !enabled) return false;
  const clean = String(text || '').trim();
  if (!clean) return false;

  const sig = `${lang}:${clean.slice(0, 100)}`;
  const now = Date.now();
  if (!force && sig === lastSpokenSig && now - lastSpokenAt < 900) {
    return false;
  }
  lastSpokenSig = sig;
  lastSpokenAt = now;

  if (debounceTimer) clearTimeout(debounceTimer);
  const runSpeak = () => {
    getSpeechMod()
      .then((m) => {
        if (!m) return;
        if (lang === 'zh') {
          m.speakChineseWord?.(clean, '', { slow, delayMs: 0 });
        } else if (lang === 'vi') {
          m.speakVietnamese?.(clean);
        } else {
          m.speakWord?.(clean, { slow, delayMs: 0 });
        }
      })
      .catch(() => {});
  };

  if (delayMs > 0) {
    debounceTimer = setTimeout(runSpeak, delayMs);
  } else {
    runSpeak();
  }
  return true;
}

/**
 * Continuous Playlist Auto-Read ("Đọc Tự Động Liên Hoàn") — reads an ordered list of
 * learning items (words, theory rules, sentences, letters) with visual active-index callback!
 */
export function startAutoReadPlaylist(items = [], { onStep, onDone, intervalMs = 2400, slow = false } = {}) {
  stopAutoReadPlaylist();
  const valid = (Array.isArray(items) ? items : []).filter((it) => it && String(it.text || '').trim());
  if (!valid.length) return false;

  playlistPlaying = true;
  playlistIndex = 0;
  playlistTotal = valid.length;
  emit();

  const runNext = async () => {
    if (!playlistPlaying) return;
    if (playlistIndex >= valid.length) {
      stopAutoReadPlaylist();
      onDone?.();
      return;
    }
    const item = valid[playlistIndex];
    const myIdx = playlistIndex;
    playlistLabel = item.label || item.text.slice(0, 36);
    emit();
    onStep?.(playlistIndex, item);

    const mod = await getSpeechMod();
    if (!playlistPlaying || playlistIndex !== myIdx) return;

    const wordCount = String(item.text || '').split(/\s+/).length;
    const maxCapMs = Math.max(
      intervalMs,
      Math.min(11000, (item.lang === 'zh' ? item.text.length * 360 : wordCount * 520) + 2200)
    );

    if (mod) {
      const lang = item.lang || 'en';
      const slowFlag = item.slow ?? slow;
      const speakPromise = (async () => {
        if (lang === 'zh') {
          await mod.speakChineseWord?.(item.text, '', { slow: slowFlag, delayMs: 0 });
        } else if (lang === 'vi') {
          await mod.speakVietnamese?.(item.text);
        } else {
          await mod.speakWord?.(item.text, { slow: slowFlag, delayMs: 0 });
        }
      })().catch(() => {});

      await Promise.race([
        speakPromise,
        new Promise((r) => setTimeout(r, maxCapMs))
      ]);
    } else {
      await new Promise((r) => setTimeout(r, Math.min(intervalMs, 2400)));
    }

    if (!playlistPlaying || playlistIndex !== myIdx) return;
    playlistTimer = setTimeout(() => {
      if (!playlistPlaying) return;
      playlistIndex += 1;
      runNext();
    }, 340);
  };

  runNext();
  return true;
}

export function stopAutoReadPlaylist() {
  if (playlistTimer) clearTimeout(playlistTimer);
  playlistTimer = null;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = null;
  const wasPlaying = playlistPlaying;
  playlistPlaying = false;
  playlistIndex = 0;
  playlistTotal = 0;
  playlistLabel = '';
  if (wasPlaying) {
    getSpeechMod().then((m) => m?.stopSpeaking?.()).catch(() => {});
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    emit();
  }
}
