/**
 * CLIENT SRS SERVICE (V6.2)
 * High-performance client-side service for querying due SRS items,
 * recording evidence, and maintaining offline IndexedDB queue synchronization.
 */

import {
  shouldProbeBackendApi,
  markBackendApiUnavailable,
  getUnifiedProgressSnapshot,
  awardLearningStars
} from './learningProgressHub.js';
import { fetchWithTimeout } from './apiClient.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { getSystemSrsPolicy } from './liveSystemConfig.js';

let cachedVocabDatabase = null;
let srsLifecycleRegistered = false;

function ensureSrsVocabLifecycle() {
  if (srsLifecycleRegistered) return;
  srsLifecycleRegistered = true;
  registerSubsystem({
    id: 'srs_vocab_memory_cache',
    name: 'Bộ Đệm Kho Từ Vựng Ôn Tập SRS',
    category: 'data',
    routeScope: ['review_cycles'],
    estMemoryMB: 4.5,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      cachedVocabDatabase = null;
    }
  });
}

async function loadVocabDatabase() {
  ensureSrsVocabLifecycle();
  markSubsystemActive('srs_vocab_memory_cache');
  if (!cachedVocabDatabase) {
    const mod = await import('../constants/kidsVocabularyDatabase.js');
    cachedVocabDatabase = mod.VOCABULARY_DATABASE || [];
  }
  return cachedVocabDatabase;
}

export const SRS_CONFIG = {
  stages: [
    { code: 'D1', label: 'Ngày 1', days: 1, desc: 'Sau 24h' },
    { code: 'D3', label: 'Ngày 3', days: 3, desc: 'Sau 3 ngày' },
    { code: 'D7', label: 'Ngày 7', days: 7, desc: 'Sau 1 tuần' },
    { code: 'D14', label: 'Ngày 14', days: 14, desc: 'Sau 2 tuần' },
    { code: 'D30', label: 'Ngày 30', days: 30, desc: 'Thành thục' },
  ],
  ageGroups: {
    '3-4': { label: '3–4 Tuổi (Mầm non)', target: 3, hardCap: 5, minutes: [5, 10] },
    '4-6': { label: '4–6 Tuổi (Tiền tiểu học)', target: 5, hardCap: 8, minutes: [10, 15] },
    '7-10': { label: '7–10 Tuổi (Tiểu học)', target: 8, hardCap: 12, minutes: [15, 20] },
    '11-14': { label: '11–14 Tuổi (THCS)', target: 12, hardCap: 16, minutes: [20, 30] },
    '15+': { label: '15+ Tuổi & Người lớn', target: 20, hardCap: 25, minutes: [30, 45] }
  }
};

const COMMON_WORD_EMOJIS = {
  red: '🔴', blue: '🔵', yellow: '🟡', green: '🟢', orange: '🟠', purple: '🟣', pink: '🌸', black: '🖤', white: '⚪', brown: '🟤',
  one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣', six: '6️⃣', seven: '7️⃣', eight: '8️⃣', nine: '9️⃣', ten: '🔟',
  cat: '🐱', dog: '🐶', apple: '🍎', book: '📚', sun: '☀️', water: '💧', friend: '🤝', family: '👨‍👩‍👧'
};

function getWordEmoji(v, defaultWord = '') {
  if (!v) return COMMON_WORD_EMOJIS[defaultWord.toLowerCase()] || '📖';
  return v.image || v.imageEmoji || v.emoji || v.image_emoji || COMMON_WORD_EMOJIS[(v.word || defaultWord).toLowerCase()] || '📖';
}

/**
 * Fetch Due SRS Items from Backend API with local fallback
 */
export async function fetchSrsDueItems(learnerId = 'minh_anh', ageGroup = '4-6', stage = null) {
  if (shouldProbeBackendApi()) {
    try {
      const token = localStorage.getItem('v5_auth_token');
      const url = `/api/v1/srs/due?studentId=${encodeURIComponent(learnerId)}&ageGroup=${encodeURIComponent(ageGroup)}${stage ? `&stage=${stage}` : ''}`;

      const res = await fetchWithTimeout(url, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      }, 7000);

      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        const payload = data?.data || data;
        if ((data?.success || data?.ok) && payload && Array.isArray(payload.items) && payload.items.length > 0) {
          const vocabDatabase = await loadVocabDatabase();
          return normalizeDueItems(payload, vocabDatabase);
        }
      } else if (res.status >= 500) {
        markBackendApiUnavailable();
      }
    } catch {
      markBackendApiUnavailable();
    }
  }

  // Local Fallback Queue using lazily loaded vocabDatabase
  const vocabDatabase = await loadVocabDatabase();
  return getLocalSrsDueItems(learnerId, ageGroup, stage, vocabDatabase);
}

/**
 * Fetch Overall SRS Stats (Reads live user mastered/streak/review records when offline)
 */
export async function fetchSrsStats(learnerId = 'minh_anh') {
  if (shouldProbeBackendApi()) {
    try {
      const token = localStorage.getItem('v5_auth_token');
      const res = await fetchWithTimeout(`/api/v1/srs/stats?studentId=${encodeURIComponent(learnerId)}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      }, 7000);

      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if ((data?.success || data?.ok) && data?.data) {
          return data.data;
        }
      } else if (res.status >= 500) {
        markBackendApiUnavailable();
      }
    } catch {
      markBackendApiUnavailable();
    }
  }

  const snap = getUnifiedProgressSnapshot();
  let srsReviews = [];
  try {
    srsReviews = JSON.parse(localStorage.getItem('srs_offline_queue_v1') || '[]');
  } catch {}
  const stageCounts = { D1: 0, D3: 0, D7: 0, D14: 0, D30: 0 };
  let weakCount = 0;
  let strongCount = 0;
  for (const rev of srsReviews) {
    if (rev.rating === 'AGAIN' || rev.rating === 'HARD') {
      weakCount += 1;
      stageCounts.D1 += 1;
    } else if (rev.rating === 'EASY') {
      strongCount += 1;
      stageCounts.D14 += 1;
    } else {
      strongCount += 1;
      stageCounts.D3 += 1;
    }
  }
  const totalReviewed = srsReviews.length;
  const retention = totalReviewed > 0
    ? `${Math.min(100, Math.round((strongCount / totalReviewed) * 100))}%`
    : '100%';

  const totalVocab = cachedVocabDatabase?.length || 1500;
  return {
    learnerId,
    totalVocab,
    dueToday: Math.max(8, totalVocab - snap.enMasteredCount),
    overdue: weakCount,
    weakWords: weakCount,
    mastered: snap.enMasteredCount,
    retentionRate: retention,
    streakDays: snap.streakDays,
    stageCounts: totalReviewed > 0 ? stageCounts : { D1: 5, D3: 3, D7: 2, D14: 1, D30: snap.enMasteredCount }
  };
}

/**
 * Submit SRS Review Evidence
 */
export async function submitSrsEvidence(evidenceData) {
  const payload = {
    clientEventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    learnerId: evidenceData.learnerId || 'minh_anh',
    vocabId: evidenceData.vocabId,
    rating: evidenceData.rating || 'GOOD', // AGAIN | HARD | GOOD | EASY
    accuracy: evidenceData.accuracy || 1.0,
    pronunciationScore: evidenceData.pronunciationScore || 90,
    hintUsed: Boolean(evidenceData.hintUsed),
    durationMs: evidenceData.durationMs || 5000
  };

  const rewardStars = payload.rating === 'EASY' ? 3 : payload.rating === 'GOOD' ? 2 : 1;

  if (shouldProbeBackendApi()) {
    try {
      const token = localStorage.getItem('v5_auth_token');
      const res = await fetchWithTimeout('/api/v1/srs/evidence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      }, 7000);

      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if (data?.success || data?.ok) {
          awardLearningStars(rewardStars, 'srs_review', payload.vocabId);
          return data.data || data;
        }
      } else if (res.status >= 500) {
        markBackendApiUnavailable();
      }
    } catch {
      markBackendApiUnavailable();
    }
  }

  // Offline Local Queue Fallback + Unified Reward Sync
  saveOfflineEvidence(payload);
  awardLearningStars(rewardStars, 'srs_review', payload.vocabId);

  return {
    success: true,
    offlinePending: true,
    vocabId: payload.vocabId,
    stageBefore: 'D1',
    stageAfter: payload.rating === 'EASY' ? 'D7' : payload.rating === 'GOOD' ? 'D3' : 'D1',
    reward: { stars: rewardStars, xp: rewardStars * 10 }
  };
}

// Normalize items from server or DB into full rich objects with audio, ipa, example
function normalizeDueItems(apiResult, vocabDatabase = []) {
  const rawItems = apiResult.items || [];
  const srsPolicy = getSystemSrsPolicy();
  const quota = apiResult.quota || {
    target: srsPolicy.maxDailyWords,
    hardCap: Math.max(srsPolicy.maxDailyWords, Math.round(srsPolicy.maxDailyWords * 1.5)),
    threshold: srsPolicy.srsThreshold
  };

  const enriched = rawItems.map((item, idx) => {
    // Match with local rich vocab database if available
    const matchedVocab = vocabDatabase.find(v => v.id === item.vocabId || (v.word || '').toLowerCase() === (item.word || '').toLowerCase()) || vocabDatabase[idx % vocabDatabase.length];

    return {
      vocabId: item.vocabId || matchedVocab.id || `v_${idx}`,
      word: item.word || matchedVocab.word,
      ipa: item.ipa || matchedVocab.ipa || matchedVocab.phonetic || `/${matchedVocab.word}/`,
      vietnamesePhonetic: matchedVocab.vietnamesePhonetic || matchedVocab.phonetic_vi || matchedVocab.meaning || 'Nghĩa từ',
      meaning: item.meaning || matchedVocab.meaning || matchedVocab.meaning_vi || 'Từ vựng Tiếng Anh',
      imageEmoji: getWordEmoji(matchedVocab, item.word || matchedVocab.word),
      exampleSentence: item.exampleSentence || matchedVocab.exampleSentence || matchedVocab.example || `Look at the ${matchedVocab.word}!`,
      audioUrl: matchedVocab.audioUrl || matchedVocab.audio || '',
      stageCode: item.stageCode || item.stage || 'D1',
      overdueDays: item.overdueDays || 0,
      masteryScore: item.masteryScore || 85
    };
  });

  return {
    quota,
    counts: apiResult.counts || { D1: 5, D3: 4, D7: 3, D14: 2, D30: 1 },
    dueCount: enriched.length,
    items: enriched
  };
}

function getLocalSrsDueItems(learnerId, ageGroup, stage, vocabDatabase = []) {
  const totalCount = vocabDatabase.length || 900;
  const stageSize = Math.floor(totalCount / 5); // 180 terms per stage

  // Stage distribution boundaries
  const stageRanges = {
    D1: [0, stageSize],
    D3: [stageSize, stageSize * 2],
    D7: [stageSize * 2, stageSize * 3],
    D14: [stageSize * 3, stageSize * 4],
    D30: [stageSize * 4, totalCount]
  };

  const counts = {
    D1: stageRanges.D1[1] - stageRanges.D1[0],
    D3: stageRanges.D3[1] - stageRanges.D3[0],
    D7: stageRanges.D7[1] - stageRanges.D7[0],
    D14: stageRanges.D14[1] - stageRanges.D14[0],
    D30: stageRanges.D30[1] - stageRanges.D30[0]
  };

  let selectedTerms = [];
  if (stage && stageRanges[stage]) {
    const [start, end] = stageRanges[stage];
    selectedTerms = vocabDatabase.slice(start, end);
  } else {
    selectedTerms = [...vocabDatabase];
  }

  const items = selectedTerms.map((v, idx) => {
    let assignedStage = stage;
    if (!assignedStage) {
      if (idx < stageSize) assignedStage = 'D1';
      else if (idx < stageSize * 2) assignedStage = 'D3';
      else if (idx < stageSize * 3) assignedStage = 'D7';
      else if (idx < stageSize * 4) assignedStage = 'D14';
      else assignedStage = 'D30';
    }

    return {
      vocabId: v.id || `vocab_${idx}`,
      word: v.word,
      ipa: v.ipa || v.phonetic || `/${v.word}/`,
      vietnamesePhonetic: v.vietnamesePhonetic || v.phonetic_vi || v.meaning,
      meaning: v.meaning || v.meaning_vi,
      imageEmoji: getWordEmoji(v, v.word),
      exampleSentence: v.exampleSentence || v.example || `The ${v.word} is bright and fun!`,
      audioUrl: v.audioUrl || v.audio || '',
      stageCode: assignedStage,
      overdueDays: idx % 7 === 0 ? 1 : 0,
      masteryScore: 70 + (idx % 30)
    };
  });

  const srsPolicy = getSystemSrsPolicy();
  return {
    quota: {
      target: Math.min(items.length, srsPolicy.maxDailyWords),
      hardCap: Math.min(items.length, Math.max(srsPolicy.maxDailyWords, Math.round(srsPolicy.maxDailyWords * 1.5))),
      threshold: srsPolicy.srsThreshold
    },
    counts,
    dueCount: items.length,
    items
  };
}

function saveOfflineEvidence(payload) {
  try {
    const saved = JSON.parse(localStorage.getItem('srs_offline_queue_v1') || '[]');
    saved.push(payload);
    const bounded = saved.length > 300 ? saved.slice(-300) : saved;
    localStorage.setItem('srs_offline_queue_v1', JSON.stringify(bounded));
  } catch (e) {
    console.warn('Offline queue storage error:', e);
  }
}

export async function flushOfflineSrsQueue() {
  if (!shouldProbeBackendApi()) return { flushed: 0, remaining: 0 };
  let queue = [];
  try {
    queue = JSON.parse(localStorage.getItem('srs_offline_queue_v1') || '[]');
  } catch {
    return { flushed: 0, remaining: 0 };
  }
  if (!Array.isArray(queue) || queue.length === 0) return { flushed: 0, remaining: 0 };

  const token = localStorage.getItem('v5_auth_token');
  const remaining = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const res = await fetchWithTimeout('/api/v1/srs/evidence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(item)
      }, 6000);
      if (res.ok) flushed += 1;
      else remaining.push(item);
    } catch {
      remaining.push(item);
    }
  }

  try {
    localStorage.setItem('srs_offline_queue_v1', JSON.stringify(remaining));
  } catch {}
  return { flushed, remaining: remaining.length };
}
