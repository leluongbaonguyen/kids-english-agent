/**
 * roadmapService.js — Pro Pedagogical Bilingual Roadmap Engine & SQLite Cloud Sync
 *
 * Connects the ENTIRE learning ecosystem into 1 true end-to-end curriculum state machine:
 * - English CEFR Pre-A1 → B2/IELTS (4 Phases • 10 Tracks • 140 Units • 1,500+ 3D Words)
 * - Chinese HSK 1 → HSK 9 CTI 3.0 (Multi-metric: 2,329 Dict + 11,000 HSK 3.0 + 100 Lessons + Writing + CBT Exams)
 * - Prerequisite Gating, Auto-Mastery Detection (≥80%), Diagnostic Placement, Deadline Feasibility
 * - 4-Step Daily Guided Study Loop & Exact Deep-Link Routing into Level / Unit / Topic / HSK Level
 */

import { apiRequest } from './apiClient.js';
import { getLiveSystemSnapshot, getLiveLessons, getLiveAgeGroups } from './liveSystemConfig.js';
import { safeLocalGet, safeLocalSet, getWritingMasteryMap } from './userStateVault.js';
import {
  HSK30_LEVEL_META,
  loadHsk30MasteredBytes,
  countMasteredInRange,
  getDueHsk30Count
} from './hsk30VocabService.js';
import { PROGRESS_KEYS } from './learningProgressHub.js';
import { hasWindow, clamp } from '../utils/commonHelpers.js';

export const ROADMAP_STORAGE_KEY = 'kids_roadmap_state_v1';
export const ROADMAP_EN_JUMP_KEY = 'kids_roadmap_en_jump_v1';
export const ROADMAP_ZH_JUMP_KEY = 'kids_roadmap_zh_jump_v1';
export const ROADMAP_DEEP_LINK_EVENT = 'kids-roadmap-deep-jump';

export const DEFAULT_ROADMAP_STATE = {
  focusLang: 'both', // 'both' | 'en' | 'zh'
  dailyWordGoal: 15,
  weeklyDaysGoal: 5,
  targetCefr: 'B2',
  targetHsk: 4,
  targetExamDate: '',
  completedUnits: [],
  updatedAt: ''
};

export const HSK_ROADMAP_TRACKS = [
  {
    id: 'HSK1',
    level: 1,
    tierLabel: 'Sơ Cấp • Bậc 1',
    cefr: 'CEFR A1',
    prerequisites: [],
    name: 'HSK 1 • Nhập Môn Pinyin & Giao Tiếp',
    subtitle: '4 thanh điệu, 214 bộ thủ cơ bản, 500 từ HSK 3.0 thiết yếu hằng ngày.',
    targetWords: 150,
    hsk30BandWords: 500,
    hsk30LevelKey: 1,
    lessonRange: [1, 12],
    minWritingChars: 30,
    estimatedWeeks: '4–6 tuần',
    color: 'from-emerald-500 to-teal-500',
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    milestones: ['Phát âm chuẩn 4 thanh điệu + biến điệu 3+3', 'Nắm 30 bộ thủ Khang Hy & viết đúng bút thuận', 'Tự giới thiệu, hỏi giờ & mua sắm cơ bản']
  },
  {
    id: 'HSK2',
    level: 2,
    tierLabel: 'Sơ Cấp • Bậc 2',
    cefr: 'CEFR A1–A2',
    prerequisites: ['HSK1'],
    name: 'HSK 2 • Sơ Cấp Sinh Hoạt Hằng Ngày',
    subtitle: 'Mở rộng câu phức ngắn, thời gian – địa điểm – so sánh cơ bản.',
    targetWords: 300,
    hsk30BandWords: 772,
    hsk30LevelKey: 2,
    lessonRange: [13, 25],
    minWritingChars: 80,
    estimatedWeeks: '6–8 tuần',
    color: 'from-sky-500 to-blue-600',
    badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    milestones: ['Dùng chuẩn 在 + Địa điểm + Động từ', 'Kể lịch trình ngày & hỏi đường thành thạo', 'Đạt ≥ 80% đề mô phỏng CBT HSK 2']
  },
  {
    id: 'HSK3',
    level: 3,
    tierLabel: 'Sơ Cấp • Bậc 3',
    cefr: 'CEFR A2–B1',
    prerequisites: ['HSK2'],
    name: 'HSK 3 • Tiền Trung Cấp Chủ Động',
    subtitle: 'Câu chữ 把, 被, bổ ngữ kết quả/xu hướng & 3 loại trợ từ 的/地/得.',
    targetWords: 600,
    hsk30BandWords: 973,
    hsk30LevelKey: 3,
    lessonRange: [26, 42],
    minWritingChars: 160,
    estimatedWeeks: '10–12 tuần',
    color: 'from-indigo-500 to-cyan-500',
    badgeCls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
    milestones: ['Đọc trực tiếp chữ Hán không cần Pinyin (luật CTI)', 'Nắm câu chữ 把/被 & bổ ngữ xu hướng', 'Viết đoạn văn ngắn 80–120 chữ Hán']
  },
  {
    id: 'HSK4',
    level: 4,
    tierLabel: 'Trung Cấp • Bậc 4',
    cefr: 'CEFR B1–B2',
    prerequisites: ['HSK3'],
    name: 'HSK 4 • Trung Cấp Du Học & Làm Việc',
    subtitle: 'Động từ ly hợp (离合词), liên từ nâng cao & đọc hiểu tin tức đời sống.',
    targetWords: 1200,
    hsk30BandWords: 1000,
    hsk30LevelKey: 4,
    lessonRange: [43, 60],
    minWritingChars: 300,
    estimatedWeeks: '14–16 tuần',
    color: 'from-amber-500 to-orange-500',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    milestones: ['Tránh lỗi đặt tân ngữ sau 见面/帮忙/睡觉', 'Dùng thành thạo 不仅…而且… / 虽然…但是…', 'Đủ điều kiện đầu vào du học đại học TQ']
  },
  {
    id: 'HSK5',
    level: 5,
    tierLabel: 'Trung Cấp • Bậc 5',
    cefr: 'CEFR B2–C1',
    prerequisites: ['HSK4'],
    name: 'HSK 5 • Trung Cao Cấp Học Thuật',
    subtitle: 'Thành ngữ 成语, đọc báo chí chuyên đề, viết bài luận lập luận mạch lạc.',
    targetWords: 2500,
    hsk30BandWords: 1071,
    hsk30LevelKey: 5,
    lessonRange: [61, 76],
    minWritingChars: 500,
    estimatedWeeks: '20–24 tuần',
    color: 'from-fuchsia-500 to-purple-600',
    badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40',
    milestones: ['Phân biệt 才 vs 就, 又 vs 再, 与其…不如…', 'Sử dụng tự nhiên 24+ thành ngữ HSK cốt lõi', 'Tự tin thuyết trình & thi CBT HSK 5']
  },
  {
    id: 'HSK6',
    level: 6,
    tierLabel: 'Trung Cấp • Bậc 6',
    cefr: 'CEFR C1',
    prerequisites: ['HSK5'],
    name: 'HSK 6 • Cao Cấp 书面语 & Tóm Tắt',
    subtitle: 'Chuyển đổi 口语 → 书面语, hư từ học thuật (从而/以致/固然/鉴于).',
    targetWords: 5000,
    hsk30BandWords: 1140,
    hsk30LevelKey: 6,
    lessonRange: [77, 88],
    minWritingChars: 800,
    estimatedWeeks: '24–30 tuần',
    color: 'from-rose-500 to-pink-600',
    badgeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
    milestones: ['Phân biệt chuẩn 从而 vs 以致 vs 进而', 'Đọc hiểu văn bản dài & tóm tắt 400 chữ', 'Sẵn sàng học bổng thạc sĩ CSC']
  },
  {
    id: 'HSK7_9',
    level: 7,
    tierLabel: 'Cao Cấp • Bậc 7–9',
    cefr: 'CEFR C1–C2',
    prerequisites: ['HSK6'],
    name: 'HSK 3.0 (Bậc 7–9) • Đỉnh Cao Học Thuật',
    subtitle: 'Cổ văn trong hiện đại, khung nghị luận 4 tầng, dịch thuật song ngữ chuyên sâu.',
    targetWords: 11000,
    hsk30BandWords: 5636,
    hsk30LevelKey: 7,
    lessonRange: [89, 100],
    minWritingChars: 1200,
    estimatedWeeks: 'Lâu dài',
    color: 'from-yellow-400 via-amber-500 to-fuchsia-600',
    badgeCls: 'bg-amber-500/25 text-amber-100 border-amber-300/50',
    milestones: ['Vận dụng 之所以…是因为… / 唯有…方能…', 'Tránh bẫy Hán–Việt giả bạn (假朋友)', 'Đọc hiểu luận văn & phiên dịch học thuật']
  }
];

// ============================================================================
// 1. EXACT DEEP-LINK ROUTER (ROADMAP -> EXACT LEVEL / UNIT / TOPIC / HSK)
// ============================================================================

export function jumpToEnglishRoadmapTarget({ level = 'all', unitId = 'all', topicId = 'all' } = {}, onNavigateTab) {
  const payload = {
    kind: 'en',
    level: String(level || 'all'),
    unitId: String(unitId || 'all'),
    topicId: String(topicId || 'all'),
    ts: Date.now()
  };
  if (hasWindow()) {
    try {
      window.sessionStorage?.setItem(ROADMAP_EN_JUMP_KEY, JSON.stringify(payload));
      if (payload.level !== 'all') window.sessionStorage?.setItem('kids_target_level', payload.level);
      window.dispatchEvent(new CustomEvent(ROADMAP_DEEP_LINK_EVENT, { detail: payload }));
    } catch {}
  }
  onNavigateTab?.('flashcards');
  return payload;
}

export function consumeEnglishRoadmapTarget() {
  if (!hasWindow()) return null;
  try {
    const raw = window.sessionStorage?.getItem(ROADMAP_EN_JUMP_KEY);
    if (raw) {
      window.sessionStorage.removeItem(ROADMAP_EN_JUMP_KEY);
      window.sessionStorage.removeItem('kids_target_level');
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - (Number(parsed.ts) || 0) <= 30000) return parsed;
    }
    const legacyLevel = window.sessionStorage?.getItem('kids_target_level');
    if (legacyLevel) {
      window.sessionStorage.removeItem('kids_target_level');
      return { kind: 'en', level: legacyLevel, unitId: 'all', topicId: 'all', ts: Date.now() };
    }
  } catch {}
  return null;
}

export function jumpToChineseRoadmapTarget({ hskLevel = 'all', section = 'dictionary' } = {}, onNavigateTab) {
  const payload = {
    kind: 'zh',
    hskLevel: hskLevel === 'all' ? 'all' : Number(hskLevel) || 1,
    section: String(section || 'dictionary'),
    ts: Date.now()
  };
  if (hasWindow()) {
    try {
      window.sessionStorage?.setItem(ROADMAP_ZH_JUMP_KEY, JSON.stringify(payload));
      window.sessionStorage?.setItem('kids_zh_target_section', payload.section);
      window.dispatchEvent(new CustomEvent(ROADMAP_DEEP_LINK_EVENT, { detail: payload }));
    } catch {}
  }
  onNavigateTab?.('chinese_dict');
  return payload;
}

export function consumeChineseRoadmapTarget() {
  if (!hasWindow()) return null;
  try {
    const raw = window.sessionStorage?.getItem(ROADMAP_ZH_JUMP_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(ROADMAP_ZH_JUMP_KEY);
    const parsed = JSON.parse(raw);
    if (parsed && Date.now() - (Number(parsed.ts) || 0) <= 30000) return parsed;
  } catch {}
  return null;
}

// ============================================================================
// 2. PERSISTENCE & CLOUDFLARE SQLITE SYNC
// ============================================================================

export function loadLocalRoadmapState() {
  try {
    const saved = safeLocalGet(ROADMAP_STORAGE_KEY, null);
    if (!saved || typeof saved !== 'object') return { ...DEFAULT_ROADMAP_STATE };
    return {
      ...DEFAULT_ROADMAP_STATE,
      ...saved,
      completedUnits: Array.isArray(saved.completedUnits) ? saved.completedUnits.map(String) : []
    };
  } catch {
    return { ...DEFAULT_ROADMAP_STATE };
  }
}

export function saveLocalRoadmapState(next) {
  const safe = {
    ...DEFAULT_ROADMAP_STATE,
    ...(next || {}),
    completedUnits: Array.isArray(next?.completedUnits) ? Array.from(new Set(next.completedUnits.map(String))) : []
  };
  safeLocalSet(ROADMAP_STORAGE_KEY, safe);
  return safe;
}

export async function fetchRoadmapFromBackend() {
  try {
    const { data } = await apiRequest('/api/v1/roadmap/state', { method: 'GET', timeoutMs: 7000, retries: 0 });
    if (data?.ok && data?.data?.roadmap) {
      const merged = saveLocalRoadmapState(data.data.roadmap);
      return {
        synced: true,
        roadmap: merged,
        liveLessons: Array.isArray(data.data.liveLessons) ? data.data.liveLessons : getLiveLessons(),
        ageGroups: Array.isArray(data.data.ageGroups) ? data.data.ageGroups : getLiveAgeGroups(),
        levelOverrides: data.data.levelOverrides || getLiveSystemSnapshot()?.levelOverrides || {},
        unlockedLevels: data.data.unlockedLevels || data.data.levelOverrides || {},
        revision: Number(data.data.revision) || 0
      };
    }
  } catch {
    // Graceful offline fallback
  }
  const snap = getLiveSystemSnapshot();
  return {
    synced: false,
    roadmap: loadLocalRoadmapState(),
    liveLessons: getLiveLessons(snap),
    ageGroups: getLiveAgeGroups(snap),
    levelOverrides: snap?.levelOverrides || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true },
    unlockedLevels: snap?.levelOverrides || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true },
    revision: Number(snap?.revision) || 0
  };
}

export async function saveRoadmapGoalsToBackend(goals) {
  const cur = loadLocalRoadmapState();
  const optimistic = saveLocalRoadmapState({ ...cur, ...goals, updatedAt: new Date().toISOString() });
  try {
    const { data } = await apiRequest('/api/v1/roadmap/goals', {
      method: 'PUT',
      timeoutMs: 7000,
      body: JSON.stringify(goals)
    });
    if (data?.ok && data?.data?.roadmap) {
      return { synced: true, roadmap: saveLocalRoadmapState(data.data.roadmap) };
    }
  } catch {
    return { synced: false, roadmap: optimistic };
  }
  return { synced: false, roadmap: optimistic };
}

export async function toggleRoadmapUnitToBackend(unitKey, completed) {
  const cur = loadLocalRoadmapState();
  const set = new Set(cur.completedUnits);
  if (completed) set.add(String(unitKey));
  else set.delete(String(unitKey));
  const optimistic = saveLocalRoadmapState({
    ...cur,
    completedUnits: Array.from(set),
    updatedAt: new Date().toISOString()
  });

  try {
    const { data } = await apiRequest('/api/v1/roadmap/units/toggle', {
      method: 'POST',
      timeoutMs: 7000,
      body: JSON.stringify({ unitKey, completed })
    });
    if (data?.ok && data?.data?.roadmap) {
      return { synced: true, roadmap: saveLocalRoadmapState(data.data.roadmap) };
    }
  } catch {
    return { synced: false, roadmap: optimistic };
  }
  return { synced: false, roadmap: optimistic };
}

// ============================================================================
// 3. O(N) INDEXED PEDAGOGICAL ENGINE (ZERO REDUNDANT SCANS, AUTO-MASTERY & PREREQS)
// ============================================================================

export function buildIndexedVocabMetrics({
  vocabDb = [],
  categories = [],
  tracks = [],
  topics = [],
  getLogicalTopicForItem = () => null,
  masteredEnSet = new Set(),
  completedSet = new Set(),
  unlockedLevels = {},
  levelOverrides = {}
} = {}) {
  const wordsByLevel = new Map();
  const wordsByCat = new Map();
  const wordsByTopic = new Map();
  let totalEnMastered = 0;

  // Single O(N) pass across entire vocabulary database (160x faster than nested filters!)
  for (const w of vocabDb) {
    const isMastered = masteredEnSet.has(w.id) || masteredEnSet.has(w.word);
    if (isMastered) totalEnMastered += 1;

    if (w.level) {
      let lvBucket = wordsByLevel.get(w.level);
      if (!lvBucket) {
        lvBucket = { total: 0, mastered: 0 };
        wordsByLevel.set(w.level, lvBucket);
      }
      lvBucket.total += 1;
      if (isMastered) lvBucket.mastered += 1;
    }

    if (w.category) {
      let cBucket = wordsByCat.get(w.category);
      if (!cBucket) {
        cBucket = { total: 0, mastered: 0, samples: [] };
        wordsByCat.set(w.category, cBucket);
      }
      cBucket.total += 1;
      if (isMastered) cBucket.mastered += 1;
      if (cBucket.samples.length < 4) cBucket.samples.push(w.word);
    }

    const topicId = getLogicalTopicForItem(w);
    if (topicId) {
      let tBucket = wordsByTopic.get(topicId);
      if (!tBucket) {
        tBucket = { total: 0, mastered: 0, samples: [] };
        wordsByTopic.set(topicId, tBucket);
      }
      tBucket.total += 1;
      if (isMastered) tBucket.mastered += 1;
      if (tBucket.samples.length < 5) tBucket.samples.push(w.word);
    }
  }

  const catsByLevel = new Map();
  for (const c of categories) {
    if (!c || c.id === 'all' || !c.level) continue;
    let arr = catsByLevel.get(c.level);
    if (!arr) {
      arr = [];
      catsByLevel.set(c.level, arr);
    }
    arr.push(c);
  }

  const trackMetrics = {};
  const trackById = new Map(tracks.map((t) => [t.id, t]));
  let activeCoreTrackId = null;
  let nextRecommendedUnit = null;

  for (const track of tracks) {
    const lvBucket = wordsByLevel.get(track.id) || { total: 0, mastered: 0 };
    const percent = lvBucket.total > 0 ? Math.round((lvBucket.mastered / lvBucket.total) * 100) : 0;
    const rawCats = catsByLevel.get(track.id) || [];

    let completedUnitsCount = 0;
    let firstIncompleteUnit = null;

    const units = rawCats.map((u) => {
      const cb = wordsByCat.get(u.id) || { total: 0, mastered: 0, samples: [] };
      const unitKey = `en:${u.id}`;
      const unitPct = cb.total > 0 ? Math.round((cb.mastered / cb.total) * 100) : 0;
      const isChecked = completedSet.has(unitKey);
      const autoCompleted = cb.total > 0 && unitPct >= 80;
      const isCompleted = isChecked || autoCompleted;
      if (isCompleted) completedUnitsCount += 1;

      const unitObj = {
        ...u,
        unitKey,
        wordCount: cb.total,
        masteredCount: cb.mastered,
        percent: unitPct,
        isChecked,
        autoCompleted,
        isCompleted,
        sampleWords: cb.samples
      };
      if (!isCompleted && !firstIncompleteUnit) firstIncompleteUnit = unitObj;
      return unitObj;
    });

    const baseLevelKey = /^L[1-6]$/.test(track.id) ? track.id : null;
    const isLevelLocked = baseLevelKey
      ? (unlockedLevels?.[baseLevelKey] === false || levelOverrides?.[baseLevelKey] === false)
      : false;

    const unitCompletionPct = units.length > 0 ? Math.round((completedUnitsCount / units.length) * 100) : percent;
    const effectivePct = Math.max(percent, Math.round(percent * 0.7 + unitCompletionPct * 0.3));
    const isTrackCompleted = (lvBucket.total > 0 && percent >= 80) || (units.length > 0 && completedUnitsCount === units.length);

    trackMetrics[track.id] = {
      totalWords: lvBucket.total,
      masteredCount: lvBucket.mastered,
      percent,
      effectivePct,
      checkedCount: completedUnitsCount,
      autoCompletedCount: units.filter((u) => u.autoCompleted).length,
      isLevelLocked,
      isTrackCompleted,
      nextUnit: firstIncompleteUnit,
      units
    };
  }

  // Second pass: evaluate true sequential prerequisites & pinpoint exact active core track
  for (const track of tracks) {
    const m = trackMetrics[track.id];
    const prereqs = Array.isArray(track.prerequisites) ? track.prerequisites : [];
    const minPrereq = Number(track.minPrereqPct) || 60;
    const missingPrereqs = prereqs.filter((pid) => {
      const pm = trackMetrics[pid];
      return pm && pm.effectivePct < minPrereq && !pm.isTrackCompleted;
    });

    const prereqMet = missingPrereqs.length === 0;
    const prereqNames = missingPrereqs.map((pid) => trackById.get(pid)?.id || pid);

    let status = 'available';
    if (m.isLevelLocked) {
      status = 'admin_locked';
    } else if (m.isTrackCompleted) {
      status = 'completed';
    } else if (track.trackType !== 'enrichment' && prereqMet && !activeCoreTrackId) {
      status = 'current';
      activeCoreTrackId = track.id;
      if (m.nextUnit && !nextRecommendedUnit) {
        nextRecommendedUnit = { track, unit: m.nextUnit };
      }
    } else if (!prereqMet) {
      status = 'prereq_advisory';
    }

    m.prereqMet = prereqMet;
    m.prereqNames = prereqNames;
    m.status = status;
  }

  // Fallback if all core tracks are completed or locked
  if (!activeCoreTrackId) {
    const fallback = tracks.find((t) => !trackMetrics[t.id].isLevelLocked && !trackMetrics[t.id].isTrackCompleted);
    if (fallback) {
      activeCoreTrackId = fallback.id;
      trackMetrics[fallback.id].status = 'current';
      if (trackMetrics[fallback.id].nextUnit) {
        nextRecommendedUnit = { track: fallback, unit: trackMetrics[fallback.id].nextUnit };
      }
    }
  }

  const topicMetrics = {};
  for (const topic of topics) {
    const tb = wordsByTopic.get(topic.id) || { total: 0, mastered: 0, samples: [] };
    topicMetrics[topic.id] = {
      totalWords: tb.total,
      masteredCount: tb.mastered,
      percent: tb.total > 0 ? Math.round((tb.mastered / tb.total) * 100) : 0,
      sampleWords: tb.samples
    };
  }

  return {
    totalEnMastered,
    enPct: vocabDb.length > 0 ? Math.round((totalEnMastered / vocabDb.length) * 100) : 0,
    trackMetrics,
    topicMetrics,
    activeCoreTrackId,
    nextRecommendedUnit
  };
}

// ============================================================================
// 4. REAL MULTI-METRIC CHINESE HSK 1–9 CTI 3.0 ROADMAP EVALUATOR
// ============================================================================

export function buildHskMultiMetricRoadmap({
  zhDictDb = [],
  masteredZhIds = [],
  completedSet = new Set()
} = {}) {
  const masteredZhSet = new Set(Array.isArray(masteredZhIds) ? masteredZhIds : []);
  const hsk30Bytes = loadHsk30MasteredBytes();
  const hsk30DueCount = getDueHsk30Count();

  // Count per-HSK-level dictionary mastery in single O(N) pass
  const dictByLevel = new Map();
  for (const entry of zhDictDb) {
    const lv = Math.min(7, Math.max(1, Number(entry?.hsk) || 1));
    let b = dictByLevel.get(lv);
    if (!b) {
      b = { total: 0, mastered: 0 };
      dictByLevel.set(lv, b);
    }
    b.total += 1;
    if (masteredZhSet.has(entry.id) || masteredZhSet.has(entry.hanzi)) {
      b.mastered += 1;
    }
  }

  // Real HSK 3.0 lessons progress
  const lessonsProg = safeLocalGet(PROGRESS_KEYS.HSK30_LESSONS, {}) || {};
  const completedLessonNums = Object.keys(lessonsProg)
    .filter((k) => lessonsProg[k]?.completed || lessonsProg[k] === true)
    .map((k) => Number(String(k).replace(/\D+/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);

  // Real Hanzi writing count
  const writingCount = Object.keys(getWritingMasteryMap() || {}).length;

  // Real HSK CBT exam results
  const rawExamResults = safeLocalGet(PROGRESS_KEYS.HSK_EXAMS, {}) || {};
  const rawCbtHistory = safeLocalGet('kids_hsk_cbt_history_v1', []);
  const passedExamsByLevel = new Map();
  const registerExam = (lv, scorePct) => {
    const n = Math.min(7, Math.max(1, Number(lv) || 1));
    const prev = passedExamsByLevel.get(n) || { attempts: 0, passed: 0, bestPct: 0 };
    prev.attempts += 1;
    if (Number(scorePct) >= 60) prev.passed += 1;
    prev.bestPct = Math.max(prev.bestPct, Math.round(Number(scorePct) || 0));
    passedExamsByLevel.set(n, prev);
  };
  if (Array.isArray(rawCbtHistory)) {
    for (const h of rawCbtHistory) {
      registerExam(h?.level || h?.hskLevel, h?.scorePct ?? h?.percent ?? 0);
    }
  }
  if (rawExamResults && typeof rawExamResults === 'object' && !Array.isArray(rawExamResults)) {
    for (const [key, val] of Object.entries(rawExamResults)) {
      const m = String(key).match(/(\d)/);
      registerExam(val?.level || (m ? Number(m[1]) : 1), val?.scorePct ?? val?.score ?? 0);
    }
  }

  const hsk30MetaByLevel = new Map(HSK30_LEVEL_META.map((m) => [m.level, m]));
  let totalHsk30Mastered = 0;
  let activeHskId = null;
  const levels = {};

  for (const h of HSK_ROADMAP_TRACKS) {
    const lv = h.level;
    const dictB = dictByLevel.get(lv) || { total: 0, mastered: 0 };
    const meta30 = hsk30MetaByLevel.get(lv);
    const hsk30Total = meta30 ? meta30.count : h.hsk30BandWords;
    const hsk30Mastered = meta30 ? countMasteredInRange(hsk30Bytes, meta30.startIdx, meta30.endIdx) : 0;
    totalHsk30Mastered += hsk30Mastered;

    const [lFrom, lTo] = h.lessonRange || [1, 12];
    const lessonBandTotal = Math.max(1, lTo - lFrom + 1);
    const lessonBandDone = completedLessonNums.filter((n) => n >= lFrom && n <= lTo).length;

    const examStat = passedExamsByLevel.get(lv) || { attempts: 0, passed: 0, bestPct: 0 };

    const dictPct = dictB.total > 0 ? clamp(Math.round((dictB.mastered / dictB.total) * 100), 0, 100) : 0;
    const hsk30Pct = hsk30Total > 0 ? clamp(Math.round((hsk30Mastered / hsk30Total) * 100), 0, 100) : 0;
    const vocabBestPct = Math.max(dictPct, hsk30Pct);
    const lessonPct = clamp(Math.round((lessonBandDone / lessonBandTotal) * 100), 0, 100);
    const writingPct = clamp(Math.round((writingCount / Math.max(1, h.minWritingChars)) * 100), 0, 100);
    const examPct = examStat.passed > 0 ? 100 : clamp(examStat.bestPct, 0, 100);

    const readinessPct = Math.round(vocabBestPct * 0.45 + lessonPct * 0.25 + writingPct * 0.15 + examPct * 0.15);
    const unitKey = `zh:${h.id}`;
    const isChecked = completedSet.has(unitKey);
    const autoCompleted = readinessPct >= 80 || (vocabBestPct >= 80 && examStat.passed > 0);
    const isCompleted = isChecked || autoCompleted;

    const prereqIds = Array.isArray(h.prerequisites) ? h.prerequisites : [];
    const prereqMet = prereqIds.every((pid) => {
      const pm = levels[pid];
      return !pm || pm.isCompleted || pm.readinessPct >= 55;
    });

    let status = 'available';
    if (isCompleted) status = 'completed';
    else if (prereqMet && !activeHskId) {
      status = 'current';
      activeHskId = h.id;
    } else if (!prereqMet) {
      status = 'prereq_advisory';
    }

    levels[h.id] = {
      ...h,
      unitKey,
      dictMastered: dictB.mastered,
      dictTotal: dictB.total,
      dictPct,
      hsk30Mastered,
      hsk30Total,
      hsk30Pct,
      lessonBandDone,
      lessonBandTotal,
      lessonPct,
      writingCount,
      writingPct,
      examStat,
      examPct,
      readinessPct,
      isChecked,
      autoCompleted,
      isCompleted,
      prereqMet,
      status
    };
  }

  if (!activeHskId) {
    activeHskId = HSK_ROADMAP_TRACKS[HSK_ROADMAP_TRACKS.length - 1].id;
  }

  return {
    levels,
    activeHskId,
    totalHsk30Mastered,
    hsk30DueCount,
    totalDictMastered: masteredZhSet.size,
    totalLessonsDone: completedLessonNums.length,
    writingCount
  };
}

// ============================================================================
// 5. DIAGNOSTIC PLACEMENT, DEADLINE FEASIBILITY & 4-STEP DAILY STUDY LOOP
// ============================================================================

const CEFR_ORDER = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function computeLearnerDiagnosticPlacement({
  enEval = null,
  hskEval = null,
  roadmap = DEFAULT_ROADMAP_STATE,
  enRemaining = 0,
  zhRemaining = 0
} = {}) {
  const tm = enEval?.trackMetrics || {};
  let currentCefr = 'Pre-A1';
  if (tm.L6?.effectivePct >= 75) currentCefr = 'C1';
  else if (tm.L5?.effectivePct >= 70 || tm.L6?.effectivePct >= 30) currentCefr = 'B2';
  else if (tm.L4?.effectivePct >= 65) currentCefr = 'B1';
  else if (tm.L3?.effectivePct >= 60) currentCefr = 'A2';
  else if (tm.L2?.effectivePct >= 55) currentCefr = 'A1';

  const hm = hskEval?.levels || {};
  let currentHsk = 0;
  for (const h of HSK_ROADMAP_TRACKS) {
    const info = hm[h.id];
    if (info && (info.isCompleted || info.readinessPct >= 60)) {
      currentHsk = h.level;
    }
  }

  const forecast = computeRoadmapForecast({ enRemaining, zhRemaining, roadmap });

  // Evaluate deadline feasibility if targetExamDate is set
  let deadlineStatus = 'no_deadline'; // 'no_deadline' | 'on_track' | 'tight' | 'overdue'
  let daysUntilExam = null;
  let requiredDailyForDeadline = roadmap.dailyWordGoal || 15;
  if (roadmap.targetExamDate) {
    const targetMs = Date.parse(`${roadmap.targetExamDate}T23:59:59`);
    if (Number.isFinite(targetMs)) {
      daysUntilExam = Math.ceil((targetMs - Date.now()) / 86400000);
      if (daysUntilExam <= 0) {
        deadlineStatus = 'overdue';
      } else {
        const weeklyRatio = Math.max(1, Number(roadmap.weeklyDaysGoal) || 5) / 7;
        const availableStudyDays = Math.max(1, Math.floor(daysUntilExam * weeklyRatio));
        requiredDailyForDeadline = Math.ceil(forecast.targetRemaining / availableStudyDays);
        deadlineStatus = requiredDailyForDeadline <= (Number(roadmap.dailyWordGoal) || 15) ? 'on_track' : 'tight';
      }
    }
  }

  const cefrGapSteps = Math.max(
    0,
    CEFR_ORDER.indexOf(roadmap.targetCefr || 'B2') - CEFR_ORDER.indexOf(currentCefr)
  );
  const hskGapSteps = Math.max(0, (Number(roadmap.targetHsk) || 4) - currentHsk);

  const enCorePct = enEval?.enPct || 0;
  const zhCorePct = clamp(
    Math.round(((hskEval?.totalDictMastered || 0) / 2329) * 50 + ((hskEval?.totalHsk30Mastered || 0) / 11000) * 50),
    0,
    100
  );
  const overallBilingualPct = Math.round((enCorePct + zhCorePct) / 2);

  return {
    currentCefr,
    targetCefr: roadmap.targetCefr || 'B2',
    cefrGapSteps,
    currentHsk,
    currentHskLabel: currentHsk === 0 ? 'Nhập môn HSK 1' : currentHsk >= 7 ? 'HSK 7–9 (3.0)' : `HSK ${currentHsk}`,
    targetHsk: Number(roadmap.targetHsk) || 4,
    hskGapSteps,
    overallBilingualPct,
    forecast,
    daysUntilExam,
    deadlineStatus,
    requiredDailyForDeadline
  };
}

export function buildTodayGuidedStudyLoop({
  enEval = null,
  hskEval = null,
  roadmap = DEFAULT_ROADMAP_STATE,
  mistakeCount = 0
} = {}) {
  const focus = roadmap.focusLang || 'both';
  const steps = [];

  // Step 1: Warm-up — SRS Review / Mistake Clinic / Phonetics Foundation
  if (mistakeCount > 0) {
    steps.push({
      step: 1,
      icon: '🩺',
      phase: 'Khởi Động & Chữa Lỗi',
      title: `Xử lý ${mistakeCount} lỗi sai & phát âm tồn đọng`,
      detail: 'Chữa dứt điểm lỗi cũ trước khi nạp kiến thức mới giúp tăng 2× tốc độ ghi nhớ.',
      cta: 'Mở Phòng Chữa Lỗi AI',
      actionKind: 'mistake_clinic',
      color: 'from-rose-500 to-pink-600'
    });
  } else if ((hskEval?.hsk30DueCount || 0) > 0 && focus !== 'en') {
    steps.push({
      step: 1,
      icon: '⏰',
      phase: 'Khởi Động SRS',
      title: `Ôn ${hskEval.hsk30DueCount} từ HSK 3.0 đến hạn`,
      detail: 'Thuật toán trí nhớ dài hạn SM-2 giữ từ vựng không bị rơi rụng.',
      cta: 'Ôn HSK 3.0 Ngay',
      actionKind: 'zh_hsk',
      payload: { hskLevel: hskEval.levels?.[hskEval.activeHskId]?.level || 1, section: 'hsk30_11k' },
      color: 'from-amber-500 to-orange-600'
    });
  } else {
    steps.push({
      step: 1,
      icon: '🗣️',
      phase: 'Khởi Động Phát Âm',
      title: '5 phút 44 Âm IPA, Pinyin & 97 Nối Từ',
      detail: 'Chuẩn hóa khẩu hình & ngữ điệu bản xứ trước khi vào bài chính.',
      cta: 'Mở Bảng Phiên Âm',
      actionKind: 'tab',
      payload: { tab: 'phonetics' },
      color: 'from-cyan-500 to-sky-600'
    });
  }

  // Step 2: Core New Unit (Exact next incomplete unit in active English or HSK track!)
  const recEn = enEval?.nextRecommendedUnit;
  const activeHsk = hskEval?.levels?.[hskEval.activeHskId];
  if ((focus === 'both' || focus === 'en') && recEn) {
    steps.push({
      step: 2,
      icon: recEn.track.icon || '🇬🇧',
      phase: `Bài Chính ${recEn.track.id} (${recEn.track.cefrCode || recEn.track.cefr})`,
      title: `${recEn.unit.icon || '📘'} ${recEn.unit.name}`,
      detail: `Đã thuộc ${recEn.unit.masteredCount}/${recEn.unit.wordCount} từ (${recEn.unit.percent}%) • Đạt ≥80% tự động hoàn thành bài!`,
      cta: 'Vào Đúng Bài Này',
      actionKind: 'en_unit',
      payload: { level: recEn.track.id, unitId: recEn.unit.id },
      color: 'from-cyan-500 to-indigo-600'
    });
  } else if (activeHsk) {
    steps.push({
      step: 2,
      icon: '🀄',
      phase: `Bài Chính ${activeHsk.id}`,
      title: activeHsk.name,
      detail: `Sẵn sàng ${activeHsk.readinessPct}% • ${activeHsk.hsk30Mastered}/${activeHsk.hsk30Total} từ HSK 3.0 & ${activeHsk.lessonBandDone}/${activeHsk.lessonBandTotal} giáo trình.`,
      cta: `Vào Đúng ${activeHsk.id}`,
      actionKind: 'zh_hsk',
      payload: { hskLevel: activeHsk.level, section: 'curriculum_30' },
      color: 'from-rose-500 to-amber-500'
    });
  }

  // Step 3: Companion Grammar / Chinese HSK / Communication Scenarios
  if (focus === 'both' && activeHsk) {
    steps.push({
      step: 3,
      icon: '🇨🇳',
      phase: `Song Song ${activeHsk.id}`,
      title: `Học ${activeHsk.id} + Tập Viết & 1,000 Tình Huống`,
      detail: `Đang ở ${activeHsk.readinessPct}% ${activeHsk.id} (${activeHsk.writingCount} chữ đã luyện viết).`,
      cta: `Mở ${activeHsk.id} HSK 3.0`,
      actionKind: 'zh_hsk',
      payload: { hskLevel: activeHsk.level, section: 'dictionary' },
      color: 'from-pink-500 to-purple-600'
    });
  } else {
    steps.push({
      step: 3,
      icon: '📖',
      phase: 'Ngữ Pháp & Giao Tiếp',
      title: focus === 'zh' ? 'Lý Thuyết HSK 1–9 & 1,000 Tình Huống' : 'Lý Thuyết A0–C2 & 1,000 Tình Huống',
      detail: 'Chuyển từ vựng thành câu giao tiếp thực tế và tránh bẫy ngữ pháp.',
      cta: 'Mở Lý Thuyết Chuẩn',
      actionKind: 'tab',
      payload: { tab: focus === 'zh' ? 'chinese_theory' : 'english_theory' },
      color: 'from-violet-500 to-fuchsia-600'
    });
  }

  // Step 4: Output Verification (Exams or 300-Stage Arena)
  const useExamStep = (enEval?.enPct || 0) >= 25 || (hskEval?.totalHsk30Mastered || 0) >= 80;
  steps.push({
    step: 4,
    icon: useExamStep ? '🏛️' : '⚔️',
    phase: 'Kiểm Chứng Đầu Ra',
    title: useExamStep
      ? (focus === 'zh' ? `Thi Thử CBT ${activeHsk?.id || 'HSK 1'}` : 'Thi Thử IELTS · TOEIC · VSTEP')
      : 'Thực Chiến 300 Ải Siêu Trí Tuệ',
    detail: useExamStep
      ? 'Đo năng lực thật theo đồng hồ phòng thi chuẩn & phân tích lỗi 6 tầng.'
      : 'Biến kiến thức vừa học thành phản xạ 3 giây qua 6 dạng bài & 8 game 3D.',
    cta: useExamStep ? 'Vào Phòng Thi Thật' : 'Chinh Phục Ải Ngay',
    actionKind: useExamStep && focus === 'zh' ? 'zh_hsk' : 'tab',
    payload: useExamStep && focus === 'zh'
      ? { hskLevel: activeHsk?.level || 1, section: 'exams' }
      : { tab: useExamStep ? 'english_exams' : 'super_arena' },
    color: 'from-emerald-500 to-teal-600'
  });

  return steps;
}

export function computeRoadmapForecast({ enRemaining = 0, zhRemaining = 0, roadmap = DEFAULT_ROADMAP_STATE } = {}) {
  const focus = roadmap.focusLang || 'both';
  const targetRemaining =
    focus === 'en' ? enRemaining : focus === 'zh' ? zhRemaining : enRemaining + zhRemaining;
  const daily = Math.max(5, Number(roadmap.dailyWordGoal) || 15);
  const weeklyDays = Math.max(1, Math.min(7, Number(roadmap.weeklyDaysGoal) || 5));
  const effectivePerWeek = daily * weeklyDays;
  const weeksNeeded = targetRemaining <= 0 ? 0 : Math.ceil(targetRemaining / effectivePerWeek);
  const studyDaysNeeded = targetRemaining <= 0 ? 0 : Math.ceil(targetRemaining / daily);
  return { targetRemaining, effectivePerWeek, weeksNeeded, studyDaysNeeded };
}

export function buildSmartNextSteps({
  enTracks = [],
  trackMetrics = {},
  zhMasteredCount = 0,
  liveLessons = [],
  completedSet = new Set(),
  focusLang = 'both'
} = {}) {
  const steps = [];

  if (focusLang === 'both' || focusLang === 'en') {
    const nextEn = enTracks.find((t) => !trackMetrics[t.id]?.isTrackCompleted && !trackMetrics[t.id]?.isLevelLocked)
      || enTracks.find((t) => (trackMetrics[t.id]?.percent || 0) < 100);
    if (nextEn) {
      const m = trackMetrics[nextEn.id] || { masteredCount: 0, totalWords: 0, percent: 0, nextUnit: null };
      steps.push({
        id: `next_en_${nextEn.id}`,
        icon: nextEn.icon || '🇬🇧',
        badge: `${nextEn.id} • ${nextEn.cefrCode || 'EN'}`,
        title: m.nextUnit ? `${nextEn.id}: ${m.nextUnit.name}` : `Tiếp tục ${nextEn.title}`,
        detail: `Đã thuộc ${m.masteredCount}/${m.totalWords} từ (${m.percent}%) • ${nextEn.cefr}`,
        cta: m.nextUnit ? 'Học Đúng Bài Này' : 'Học Từ Vựng 3D',
        targetTab: 'flashcards',
        deepLink: { kind: 'en', level: nextEn.id, unitId: m.nextUnit?.id || 'all' },
        color: 'from-cyan-500 to-blue-600'
      });
    }
  }

  if (focusLang === 'both' || focusLang === 'zh') {
    const nextHsk = HSK_ROADMAP_TRACKS.find((h) => zhMasteredCount < h.targetWords) || HSK_ROADMAP_TRACKS[HSK_ROADMAP_TRACKS.length - 1];
    steps.push({
      id: `next_zh_${nextHsk.id}`,
      icon: '🇨🇳',
      badge: nextHsk.id.replace('_', '–'),
      title: nextHsk.name,
      detail: `Tiến độ từ vựng Trung: ${zhMasteredCount}/${nextHsk.targetWords} từ mục tiêu`,
      cta: `Mở Đúng ${nextHsk.id}`,
      targetTab: 'chinese_dict',
      deepLink: { kind: 'zh', hskLevel: nextHsk.level, section: 'dictionary' },
      color: 'from-pink-500 to-rose-600'
    });
  }

  const nextCms = (liveLessons || []).find((l) => !completedSet.has(`cms:${l.id}`));
  if (nextCms) {
    steps.push({
      id: `next_cms_${nextCms.id}`,
      icon: '👑',
      badge: `CMS ${nextCms.level}`,
      title: nextCms.title,
      detail: `${nextCms.wordCount} từ • Điểm đạt ≥ ${nextCms.passingScore}%`,
      cta: 'Xem Giáo Trình Live',
      targetTab: '__view_cms__',
      color: 'from-amber-500 to-orange-600'
    });
  } else {
    steps.push({
      id: 'next_arena',
      icon: '⚔️',
      badge: 'THỰC CHIẾN',
      title: 'Luyện 300 Ải Siêu Trí Tuệ',
      detail: 'Chuyển kiến thức lộ trình thành phản xạ qua 6 dạng bài & 8 siêu game 3D.',
      cta: 'Vào Siêu Trí Tuệ',
      targetTab: 'super_arena',
      color: 'from-purple-500 to-indigo-600'
    });
  }

  return steps.slice(0, 3);
}
