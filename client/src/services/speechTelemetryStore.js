/**
 * speechTelemetryStore.js — Per-Account Pronunciation History & Weak-Sound Tracker (V31.0)
 *
 * Tracks scored speaking attempts across ALL modules (Daily Scenarios, Live AI Dialogue,
 * English Flashcards, Lesson Runner, HSKK Prep, Video Shadowing) so learners & parents
 * can monitor real progress, average accuracy, and top weak characters/words to drill.
 */

const STORAGE_KEY = 'kids_speech_telemetry_v1';
const MAX_ATTEMPTS = 80;

function safeReadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { attempts: [], weakUnits: {} };
    const parsed = JSON.parse(raw);
    return {
      attempts: Array.isArray(parsed?.attempts) ? parsed.attempts.slice(0, MAX_ATTEMPTS) : [],
      weakUnits: parsed?.weakUnits && typeof parsed.weakUnits === 'object' ? parsed.weakUnits : {}
    };
  } catch {
    return { attempts: [], weakUnits: {} };
  }
}

function safeWriteStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function recordSpeechAttempt({
  moduleId = 'general',
  lang = 'zh',
  expectedText = '',
  transcript = '',
  score = 0,
  grade = 'C',
  rubric = null,
  weakUnits = [],
  engine = ''
} = {}) {
  const store = safeReadStore();
  const cleanScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const nowIso = new Date().toISOString();

  const entry = {
    id: `sp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    at: nowIso,
    moduleId: String(moduleId || 'general').slice(0, 40),
    lang: String(lang || 'zh').slice(0, 8),
    expectedText: String(expectedText || '').slice(0, 120),
    transcript: String(transcript || '').slice(0, 120),
    score: cleanScore,
    grade: String(grade || 'C').slice(0, 4),
    rubric: rubric && typeof rubric === 'object' ? {
      accuracy: Number(rubric.accuracy) || cleanScore,
      completeness: Number(rubric.completeness) || cleanScore,
      fluency: Number(rubric.fluency) || cleanScore,
      clarity: Number(rubric.clarity) || cleanScore,
      prosody: Number(rubric.prosody) || cleanScore
    } : null,
    engine: String(engine || '').slice(0, 40)
  };

  store.attempts = [entry, ...store.attempts].slice(0, MAX_ATTEMPTS);

  if (Array.isArray(weakUnits)) {
    for (const unit of weakUnits.slice(0, 12)) {
      const key = String(unit?.unit || unit || '').trim();
      if (!key) continue;
      const prev = store.weakUnits[key] || { unit: key, lang: entry.lang, misses: 0, pinyin: '', lastSeenAt: nowIso };
      store.weakUnits[key] = {
        unit: key,
        lang: entry.lang,
        misses: (Number(prev.misses) || 0) + 1,
        pinyin: unit?.pinyin || prev.pinyin || '',
        lastSeenAt: nowIso
      };
    }
  }

  // Reward recovery: if user nailed >= 90 on expectedText, decrement miss count on matched units
  if (cleanScore >= 90 && expectedText) {
    for (const k of Object.keys(store.weakUnits)) {
      if (expectedText.includes(k) && store.weakUnits[k].misses > 0) {
        store.weakUnits[k].misses = Math.max(0, store.weakUnits[k].misses - 1);
        if (store.weakUnits[k].misses === 0) delete store.weakUnits[k];
      }
    }
  }

  // Keep weakUnits map bounded to top 60 entries
  const weakList = Object.values(store.weakUnits)
    .sort((a, b) => (b.misses - a.misses) || String(b.lastSeenAt).localeCompare(String(a.lastSeenAt)))
    .slice(0, 60);
  const prunedWeak = {};
  for (const w of weakList) prunedWeak[w.unit] = w;
  store.weakUnits = prunedWeak;

  safeWriteStore(store);
  return entry;
}

export function getSpeechTelemetrySnapshot() {
  const store = safeReadStore();
  const attempts = store.attempts;
  const totalAttempts = attempts.length;
  const avgScore = totalAttempts > 0
    ? Math.round(attempts.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / totalAttempts)
    : 0;
  const bestScore = totalAttempts > 0
    ? attempts.reduce((mx, a) => Math.max(mx, Number(a.score) || 0), 0)
    : 0;

  let recentStreakHigh = 0;
  for (const a of attempts) {
    if ((Number(a.score) || 0) >= 80) recentStreakHigh += 1;
    else break;
  }

  const weakUnitsTop = Object.values(store.weakUnits)
    .filter((w) => (Number(w?.misses) || 0) > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, 10);

  return {
    totalAttempts,
    avgScore,
    bestScore,
    recentStreakHigh,
    weakUnitsTop,
    recentAttempts: attempts.slice(0, 12)
  };
}

export function clearSpeechTelemetry() {
  safeWriteStore({ attempts: [], weakUnits: {} });
}
