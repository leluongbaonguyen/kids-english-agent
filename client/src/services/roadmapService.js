/**
 * roadmapService.js — Unified Bilingual Roadmap Engine & SQLite Cloud Sync
 * Connects English (4 Phases • 10 Tracks • 140 Units), Chinese (HSK 1–6 & HSK 3.0 7–9),
 * Admin Live CMS Lessons, Age Groups, Level Locks & Personal Study Goals.
 */

import { apiRequest } from './apiClient.js';
import { getLiveSystemSnapshot, getLiveLessons, getLiveAgeGroups } from './liveSystemConfig.js';
import { safeLocalGet, safeLocalSet } from './userStateVault.js';

export const ROADMAP_STORAGE_KEY = 'kids_roadmap_state_v1';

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
    cefr: 'CEFR A1',
    name: 'HSK 1 • Nhập Môn Pinyin & Giao Tiếp',
    subtitle: '4 thanh điệu, 214 bộ thủ cơ bản, 150–500 từ thiết yếu hằng ngày.',
    targetWords: 150,
    estimatedWeeks: '4–6 tuần',
    color: 'from-emerald-500 to-teal-500',
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    milestones: ['Phát âm chuẩn 4 thanh điệu + biến điệu 3+3', 'Nắm 30 bộ thủ Khang Hy cốt lõi', 'Tự giới thiệu, hỏi giờ & mua sắm cơ bản']
  },
  {
    id: 'HSK2',
    level: 2,
    cefr: 'CEFR A1–A2',
    name: 'HSK 2 • Sơ Cấp Sinh Hoạt Hằng Ngày',
    subtitle: 'Mở rộng câu phức ngắn, thời gian – địa điểm – so sánh cơ bản.',
    targetWords: 300,
    estimatedWeeks: '6–8 tuần',
    color: 'from-sky-500 to-blue-600',
    badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    milestones: ['Dùng chuẩn 在 + Địa điểm + Động từ', 'Kể lịch trình ngày & hỏi đường thành thạo', 'Đạt ≥ 80% đề mô phỏng HSK 2']
  },
  {
    id: 'HSK3',
    level: 3,
    cefr: 'CEFR A2–B1',
    name: 'HSK 3 • Tiền Trung Cấp Chủ Động',
    subtitle: 'Câu chữ 把, 被, bổ ngữ kết quả/xu hướng & 3 loại trợ từ 的/地/得.',
    targetWords: 600,
    estimatedWeeks: '10–12 tuần',
    color: 'from-indigo-500 to-cyan-500',
    badgeCls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
    milestones: ['Phân biệt chính xác 的 · 地 · 得', 'Nắm câu chữ 把 & bổ ngữ xu hướng', 'Viết đoạn văn ngắn 80–120 chữ Hán']
  },
  {
    id: 'HSK4',
    level: 4,
    cefr: 'CEFR B1–B2',
    name: 'HSK 4 • Trung Cấp Du Học & Làm Việc',
    subtitle: 'Động từ ly hợp (离合词), liên từ nâng cao & đọc hiểu tin tức đời sống.',
    targetWords: 1200,
    estimatedWeeks: '14–16 tuần',
    color: 'from-amber-500 to-orange-500',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    milestones: ['Tránh lỗi đặt tân ngữ sau 见面/帮忙/睡觉', 'Dùng thành thạo 不仅…而且… / 虽然…但是…', 'Đủ điều kiện đầu vào du học đại học TQ']
  },
  {
    id: 'HSK5',
    level: 5,
    cefr: 'CEFR B2–C1',
    name: 'HSK 5 • Trung Cao Cấp Học Thuật',
    subtitle: 'Thành ngữ 成语, đọc báo chí chuyên đề, viết bài luận lập luận mạch lạc.',
    targetWords: 2500,
    estimatedWeeks: '20–24 tuần',
    color: 'from-fuchsia-500 to-purple-600',
    badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40',
    milestones: ['Phân biệt 才 vs 就, 又 vs 再, 与其…不如…', 'Sử dụng tự nhiên 24+ thành ngữ HSK cốt lõi', 'Tự tin thuyết trình chuyên đề tiếng Trung']
  },
  {
    id: 'HSK6',
    level: 6,
    cefr: 'CEFR C1',
    name: 'HSK 6 • Cao Cấp 书面语 & Tóm Tắt',
    subtitle: 'Chuyển đổi 口语 → 书面语, hư từ học thuật (从而/以致/固然/鉴于).',
    targetWords: 5000,
    estimatedWeeks: '24–30 tuần',
    color: 'from-rose-500 to-pink-600',
    badgeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
    milestones: ['Phân biệt chuẩn 从而 vs 以致 vs 进而', 'Đọc hiểu văn bản dài & tóm tắt 400 chữ', 'Sẵn sàng học bổng thạc sĩ CSC']
  },
  {
    id: 'HSK7_9',
    level: 7,
    cefr: 'CEFR C1–C2',
    name: 'HSK 3.0 (Bậc 7–9) • Đỉnh Cao Học Thuật',
    subtitle: 'Cổ văn trong hiện đại, khung nghị luận 4 tầng, dịch thuật song ngữ chuyên sâu.',
    targetWords: 11000,
    estimatedWeeks: 'Lâu dài',
    color: 'from-yellow-400 via-amber-500 to-fuchsia-600',
    badgeCls: 'bg-amber-500/25 text-amber-100 border-amber-300/50',
    milestones: ['Vận dụng 之所以…是因为… / 唯有…方能…', 'Tránh bẫy Hán–Việt giả bạn (假朋友)', 'Đọc hiểu luận văn & bình luận học thuật']
  }
];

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
    const nextEn = enTracks.find((t) => (trackMetrics[t.id]?.percent || 0) < 100);
    if (nextEn) {
      const m = trackMetrics[nextEn.id] || { masteredCount: 0, totalWords: 0, percent: 0 };
      steps.push({
        id: `next_en_${nextEn.id}`,
        icon: nextEn.icon || '🇬🇧',
        badge: 'TIẾNG ANH',
        title: `Tiếp tục ${nextEn.title}`,
        detail: `Đã thuộc ${m.masteredCount}/${m.totalWords} từ (${m.percent}%) • Nhắm mục tiêu tiếp theo trong ${nextEn.cefr}`,
        cta: 'Học Từ Vựng 3D',
        targetTab: 'flashcards',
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
      cta: 'Mở Từ Điển HSK 3.0',
      targetTab: 'chinese_dict',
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
      detail: `${nextCms.wordCount} từ • Điểm đạt ≥ ${nextCms.passingScore}% • Bản ${nextCms.version}`,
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
