// Progressive 10-Stage Campaign Configuration for Memory Match Game
// Strictly ordered from Basic Early-Childhood Vocabulary (L1) -> Thematic Foundations -> Academic & IELTS (L6)

export const CAMPAIGN_STORAGE_KEY = 'kids_memory_campaign_v1';

export const MEMORY_CAMPAIGN_STAGES = [
  {
    stageNumber: 1,
    id: 'stage-1',
    levelId: 'L1',
    defaultDifficulty: 'easy',
    icon: '🐣',
    title: 'Mầm Non Khởi Động',
    vocabTier: 'Siêu Cơ Bản • 4–5 tuổi',
    tierBadgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    gradient: 'from-amber-500 to-orange-500',
    description: 'Từ đơn quen thuộc & ngắn gọn: màu sắc, số 1–10, gia đình, thú cưng',
    simplicityBias: 'simple_first'
  },
  {
    stageNumber: 2,
    id: 'stage-2',
    levelId: 'COLOR',
    defaultDifficulty: 'starter',
    icon: '🎨',
    title: 'Thế Giới Sắc Màu',
    vocabTier: 'Cơ Bản • Sắc Màu',
    tierBadgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    gradient: 'from-fuchsia-500 to-rose-500',
    description: 'Nhận diện bảng màu từ sắc cơ bản đến gam màu nghệ thuật',
    simplicityBias: 'simple_first'
  },
  {
    stageNumber: 3,
    id: 'stage-3',
    levelId: 'NUM',
    defaultDifficulty: 'starter',
    icon: '🔢',
    title: 'Số Đếm & Toán Vui',
    vocabTier: 'Cơ Bản • Số Học',
    tierBadgeColor: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    gradient: 'from-orange-500 to-amber-500',
    description: 'Số đếm, số thứ tự, phân số và phép tính tiếng Anh',
    simplicityBias: 'simple_first'
  },
  {
    stageNumber: 4,
    id: 'stage-4',
    levelId: 'L2',
    defaultDifficulty: 'medium',
    icon: '🦁',
    title: 'Sinh Hoạt Hằng Ngày',
    vocabTier: 'Sơ Trung Cấp • 5–7 tuổi',
    tierBadgeColor: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
    gradient: 'from-blue-500 to-cyan-500',
    description: 'Ngôi nhà, quần áo, thời tiết, giao thông & lớp học',
    simplicityBias: 'balanced'
  },
  {
    stageNumber: 5,
    id: 'stage-5',
    levelId: 'BIO',
    defaultDifficulty: 'medium',
    icon: '🌿',
    title: 'Thế Giới Sinh Vật',
    vocabTier: 'Trung Cấp • Sinh Học',
    tierBadgeColor: 'bg-lime-500/20 text-lime-300 border-lime-400/40',
    gradient: 'from-emerald-500 to-lime-500',
    description: 'Động vật hoang dã, đại dương sâu, cổ thụ & muôn hoa',
    simplicityBias: 'balanced'
  },
  {
    stageNumber: 6,
    id: 'stage-6',
    levelId: 'L3',
    defaultDifficulty: 'hard',
    icon: '🚀',
    title: 'Khám Phá Xã Hội',
    vocabTier: 'Mở Rộng • 7–9 tuổi',
    tierBadgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    gradient: 'from-teal-500 to-emerald-500',
    description: 'Giao tiếp thực tế, du lịch, sức khỏe & công nghệ',
    simplicityBias: 'balanced'
  },
  {
    stageNumber: 7,
    id: 'stage-7',
    levelId: 'ENC',
    defaultDifficulty: 'hard',
    icon: '🦕',
    title: 'Bách Khoa Thế Giới',
    vocabTier: 'Khám Phá • Bách Khoa',
    tierBadgeColor: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    gradient: 'from-sky-500 to-indigo-500',
    description: 'Khủng long, kỳ quan thế giới, phát minh & hệ mặt trời',
    simplicityBias: 'balanced'
  },
  {
    stageNumber: 8,
    id: 'stage-8',
    levelId: 'L4',
    defaultDifficulty: 'hard',
    icon: '👑',
    title: 'Khoa Học & Tư Duy',
    vocabTier: 'Nâng Cao • 8–10 tuổi',
    tierBadgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    gradient: 'from-purple-500 to-pink-500',
    description: 'Thí nghiệm khoa học, vũ trụ, thể thao Olympic & kiến trúc',
    simplicityBias: 'advanced_first'
  },
  {
    stageNumber: 9,
    id: 'stage-9',
    levelId: 'L5',
    defaultDifficulty: 'master',
    icon: '🌟',
    title: 'Học Thuật Tiên Phong',
    vocabTier: 'Tiên Phong • 10–12 tuổi',
    tierBadgeColor: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    gradient: 'from-rose-500 to-purple-600',
    description: 'Sinh học tế bào, hóa học, năng lượng & lập trình máy tính',
    simplicityBias: 'advanced_first'
  },
  {
    stageNumber: 10,
    id: 'stage-10',
    levelId: 'L6',
    defaultDifficulty: 'legendary',
    icon: '🌎',
    title: 'Thần Đồng Quốc Tế',
    vocabTier: 'Đỉnh Cao • IELTS 12+ tuổi',
    tierBadgeColor: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    gradient: 'from-amber-400 via-rose-500 to-cyan-500',
    description: 'Từ vựng học thuật quốc tế, thành ngữ & tư duy hệ thống',
    simplicityBias: 'advanced_first'
  }
];

export function getCampaignStageByNumber(stageNumber) {
  return (
    MEMORY_CAMPAIGN_STAGES.find((s) => s.stageNumber === Number(stageNumber)) ||
    MEMORY_CAMPAIGN_STAGES[0]
  );
}

export function loadMemoryCampaignState() {
  const fallback = {
    playStyle: 'campaign', // 'campaign' | 'free'
    currentStage: 1,
    unlockedStage: 1,
    unlockAll: false,
    stageRecords: {}
  };
  let adminUnlockAll = false;
  try {
    const bootRaw = localStorage.getItem('kids_live_bootstrap_cache_v9');
    if (bootRaw) {
      const boot = JSON.parse(bootRaw);
      if (boot?.arenaConfig?.unlockAllMemoryStages) adminUnlockAll = true;
    }
  } catch {}

  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) {
      return adminUnlockAll
        ? { ...fallback, unlockAll: true, unlockedStage: MEMORY_CAMPAIGN_STAGES.length }
        : fallback;
    }
    const parsed = JSON.parse(raw);
    const clampStage = (n) =>
      Math.max(1, Math.min(MEMORY_CAMPAIGN_STAGES.length, Number(n) || 1));
    return {
      playStyle: parsed.playStyle === 'free' ? 'free' : 'campaign',
      currentStage: clampStage(parsed.currentStage),
      unlockedStage: adminUnlockAll ? MEMORY_CAMPAIGN_STAGES.length : clampStage(parsed.unlockedStage),
      unlockAll: Boolean(parsed.unlockAll || adminUnlockAll),
      stageRecords: parsed.stageRecords && typeof parsed.stageRecords === 'object' ? parsed.stageRecords : {}
    };
  } catch {
    return adminUnlockAll
      ? { ...fallback, unlockAll: true, unlockedStage: MEMORY_CAMPAIGN_STAGES.length }
      : fallback;
  }
}

export function saveMemoryCampaignState(state) {
  try {
    localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

/**
 * Compute complexity score for a word so beginner stages naturally emphasize
 * shorter/foundational words while advanced stages surface richer academic vocabulary.
 */
function wordComplexityScore(vocab) {
  const word = (vocab?.word || '').trim();
  const hyphenOrSpacePenalty = /[\s-]/.test(word) ? 4 : 0;
  const syllableHint = (vocab?.ipa || '').split(/[.\sˈˌ]/).filter(Boolean).length;
  return word.length + hyphenOrSpacePenalty + syllableHint;
}

export function pickProgressiveVocabSubset(pool, pairsCount, simplicityBias = 'balanced') {
  if (!Array.isArray(pool) || pool.length <= pairsCount) return pool || [];

  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

  if (simplicityBias === 'simple_first') {
    const sorted = [...pool].sort((a, b) => wordComplexityScore(a) - wordComplexityScore(b));
    // Draw primarily from simpler 65% window, blended with fresh variety
    const primaryCutoff = Math.max(pairsCount * 2, Math.ceil(sorted.length * 0.65));
    const simplerSlice = shuffle(sorted.slice(0, primaryCutoff));
    if (simplerSlice.length >= pairsCount) {
      return simplerSlice.slice(0, pairsCount);
    }
    return shuffle(sorted).slice(0, pairsCount);
  }

  if (simplicityBias === 'advanced_first') {
    const sorted = [...pool].sort((a, b) => wordComplexityScore(b) - wordComplexityScore(a));
    const advCutoff = Math.max(pairsCount * 2, Math.ceil(sorted.length * 0.7));
    const advSlice = shuffle(sorted.slice(0, advCutoff));
    if (advSlice.length >= pairsCount) {
      return advSlice.slice(0, pairsCount);
    }
    return shuffle(sorted).slice(0, pairsCount);
  }

  return shuffle(pool).slice(0, pairsCount);
}
