/**
 * superArenaEngine.js — 3,000+ Unique Bilingual (EN + ZH) Exercise Bank,
 * 8-Tier Stage-Locked Progression (Basic -> Cosmic Grandmaster),
 * Maze / Tower / Treasure / Pet / Garden Pure Mechanics & Achievements Engine.
 *
 * Zero fabricated nonsense: 100% of exercises are built from the verified
 * 1,500 EN entries + 2,330 ZH entries (3,830 complete bilingual items with real
 * meanings, IPA/Pinyin, Han-Viet, 3D icons, and real example sentences).
 */

import { VOCABULARY_DATABASE } from '../constants/kidsVocabularyDatabase.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { getVocabIconUrl } from '../constants/vocabIcons.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { getSemanticFluentEmoji } from '../constants/vocabSemanticIcons.js';
import {
  CHINESE_DICTIONARY_DATABASE,
  segmentChineseSentence
} from '../constants/chineseDictionaryDatabase.js';
import {
  convertPinyinSentenceToVi,
  getCharacterReadingBreakdown
} from '../utils/pinyinToVi.js';
import {
  ACADEMIC_LEVEL_LADDER,
  ACADEMIC_2000_PER_TIER,
  ACADEMIC_2000_TOTAL,
  buildAcademic2000Catalog,
  getAcademic2000Summary,
  hasAuthenticVisual
} from '../constants/bilingual2000ArenaBank.js';
import {
  UNIVERSAL_2000_TOTAL,
  UNIVERSAL_2000_PER_BUCKET,
  UNIVERSAL_2000_BUCKETS,
  getUniversal2000Catalog,
  getUniversal2000BucketEntries,
  getUniversal2000Summary,
  getUniversal2000Batch,
  buildUniversalExercise
} from '../constants/universal2000ExerciseBank.js';
import {
  CAMPAIGN_REALMS,
  CAMPAIGN_TOTAL_REALMS,
  CAMPAIGN_STAGES_PER_REALM,
  CAMPAIGN_TOTAL_STAGES,
  CAMPAIGN_MAX_STARS,
  getRealmBlueprint,
  getCampaignStageBlueprint,
  buildAll300StageBlueprints,
  getRealmMilestones,
  findNextCampaignStage
} from '../constants/campaign300Blueprints.js';

export {
  ACADEMIC_LEVEL_LADDER,
  ACADEMIC_2000_PER_TIER,
  ACADEMIC_2000_TOTAL,
  buildAcademic2000Catalog,
  getAcademic2000Summary,
  hasAuthenticVisual,
  UNIVERSAL_2000_TOTAL,
  UNIVERSAL_2000_PER_BUCKET,
  UNIVERSAL_2000_BUCKETS,
  getUniversal2000Catalog,
  getUniversal2000BucketEntries,
  getUniversal2000Summary,
  getUniversal2000Batch,
  buildUniversalExercise,
  CAMPAIGN_REALMS,
  CAMPAIGN_TOTAL_REALMS,
  CAMPAIGN_STAGES_PER_REALM,
  CAMPAIGN_TOTAL_STAGES,
  CAMPAIGN_MAX_STARS,
  getRealmBlueprint,
  getCampaignStageBlueprint,
  buildAll300StageBlueprints,
  getRealmMilestones,
  findNextCampaignStage
};

export const BANK_TARGET_PER_MODE = 3000;
export const TOTAL_TIERS = CAMPAIGN_TOTAL_REALMS; // 10 Realms
export const STAGES_PER_TIER = CAMPAIGN_STAGES_PER_REALM; // 30 stages/realm
export const TOTAL_STAGES = CAMPAIGN_TOTAL_STAGES; // 300 locked stages
export const MAX_CAMPAIGN_STARS = CAMPAIGN_MAX_STARS; // 900 stars
export const STAGE_PASS_PCT = 75;
export const BOSS_PASS_PCT = 80;

export const ARENA_TIERS = CAMPAIGN_REALMS.map((r) => ({
  tier: r.tier,
  code: r.code,
  name: r.name,
  realmTitle: r.realmTitle,
  rankTitle: r.rankTitle,
  subtitle: r.subtitle,
  biome: r.biome,
  lore: r.lore,
  emoji: r.emoji,
  accentHex: r.accentHex,
  gradient: r.gradient,
  surfaceGlow: r.surfaceGlow,
  badgeCls: r.badgeCls,
  questionsPerStage: r.questionsPerStage,
  xpPerCorrect: r.xpPerCorrect,
  stageBonusXp: r.stageBonusXp,
  mazeSize: r.mazeSize,
  stageStart: (r.tier - 1) * STAGES_PER_TIER + 1,
  stageEnd: r.tier * STAGES_PER_TIER,
  chapterNames: r.chapterNames,
  grandBoss: r.grandBoss
}));

export const EXERCISE_MODES = [
  {
    id: 'mcq',
    name: 'Chọn Đáp Án Đúng',
    shortName: 'Trắc Nghiệm',
    emoji: '🎯',
    desc: 'Chọn nghĩa chuẩn, từ vựng đúng hoặc điền từ vào câu thực tế',
    gradient: 'from-cyan-500 to-blue-600',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'scramble',
    name: 'Sắp Xếp Từ Thành Câu',
    shortName: 'Sắp Xếp Câu',
    emoji: '🧩',
    desc: 'Ghép các từ / cụm Hán tự xáo trộn thành câu Anh – Trung hoàn chỉnh',
    gradient: 'from-fuchsia-500 to-purple-600',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'translate',
    name: 'Dịch Nghĩa Đúng Nhất',
    shortName: 'Dịch Câu',
    emoji: '🌐',
    desc: 'Chọn bản dịch tiếng Việt tự nhiên và sát nghĩa nhất của câu gốc',
    gradient: 'from-emerald-500 to-teal-600',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'write_hanzi',
    name: 'Viết Đúng Hán Tự & Đánh Vần',
    shortName: 'Viết Hán Tự',
    emoji: '✍️',
    desc: 'Ghép/gõ đúng từng chữ Hán theo Pinyin & bộ thủ hoặc đánh vần từ Anh',
    gradient: 'from-amber-500 to-rose-600',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'vi_to_build',
    name: 'Đề Việt → Ghép Câu Anh/Trung',
    shortName: 'Việt → Anh/Trung',
    emoji: '⚡',
    desc: 'Đọc câu tiếng Việt rồi ghép hoàn chỉnh câu tiếng Anh / tiếng Trung tương ứng',
    gradient: 'from-indigo-500 to-cyan-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'image_guess',
    name: 'Nhìn Hình Đoán Nghĩa & Từ',
    shortName: 'Nhìn Hình Đoán',
    emoji: '🖼️',
    desc: 'Quan sát hình minh họa 3D siêu cute để đoán đúng từ vựng & ý nghĩa',
    gradient: 'from-pink-500 to-amber-500',
    bankSize: BANK_TARGET_PER_MODE
  }
];

export const BRAIN_GAMES = [
  {
    id: 'tower',
    name: 'Chinh Phục Tháp Trí Tuệ',
    shortName: 'Leo Tháp',
    emoji: '🏰',
    desc: 'Vượt 10 tầng tháp & đánh bại Boss tầng đỉnh mỗi cấp bậc',
    gradient: 'from-indigo-500 via-purple-600 to-fuchsia-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'maze',
    name: 'Vượt Mê Cung Song Ngữ',
    shortName: 'Mê Cung',
    emoji: '🧭',
    desc: 'Di chuyển trong mê cung 2D, giải đố mở cổng khóa để tìm lối thoát',
    gradient: 'from-cyan-500 via-teal-500 to-emerald-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'treasure',
    name: 'Săn Tìm Kho Báu Vũ Trụ',
    shortName: 'Kho Báu',
    emoji: '🏴‍☠️',
    desc: 'Khám phá bản đồ đảo kho báu, thu thập 3 chìa khóa vàng mở rương thần',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'pet',
    name: 'Nuôi Thú Cưng Siêu Trí Tuệ',
    shortName: 'Thú Cưng',
    emoji: '🐣',
    desc: 'Cho ăn & huấn luyện thú cưng tiến hóa 5 cấp từ Trứng Sao → Rồng Thần',
    gradient: 'from-pink-500 via-rose-500 to-amber-400',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'garden',
    name: 'Trồng Cây Kiến Thức',
    shortName: 'Vườn Tri Thức',
    emoji: '🌱',
    desc: 'Gieo hạt 12 ô vườn, tưới nước bằng câu trả lời đúng để thu hoạch cây vàng',
    gradient: 'from-emerald-400 via-green-500 to-teal-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'brain_sprint',
    name: 'Siêu Trí Tuệ Tổng Hợp',
    shortName: 'Siêu Trí Tuệ',
    emoji: '🧠',
    desc: 'Đấu trường tổng lực xoay vòng đủ 6 dạng bài tập & nhân điểm chuỗi thắng',
    gradient: 'from-violet-500 via-pink-500 to-cyan-400',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'monopoly',
    name: 'Cờ Tỉ Phú Vũ Trụ 3D',
    shortName: 'Cờ Tỉ Phú 3D',
    emoji: '🎲',
    desc: 'Bàn cờ vuông 4×30 (120 Quốc Gia) + 300 Ô • 3,000 bài tập song ngữ',
    gradient: 'from-amber-400 via-pink-500 to-indigo-500',
    bankSize: BANK_TARGET_PER_MODE
  },
  {
    id: 'dino_runner',
    name: 'Khủng Long Siêu Cute',
    shortName: 'Khủng Long',
    emoji: '🦖',
    desc: 'Bé Khủng Long siêu dễ thương chạy trên đường đặc 100% qua 50 cảnh đẹp & 42 chướng ngại, tiến hóa 8 loài & nâng cấp không giới hạn!',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
    bankSize: BANK_TARGET_PER_MODE
  }
];

export const PET_EVOLUTIONS = [
  { stage: 1, minXp: 0, name: 'Trứng Sao Mộng Mơ', emoji: '🥚', aura: 'from-pink-400 to-amber-300', desc: 'Quả trứng kỳ diệu đang chờ kiến thức để nở!' },
  { stage: 2, minXp: 150, name: 'Gà Bông Tò Mò', emoji: '🐣', aura: 'from-amber-400 to-orange-400', desc: 'Chú gà con siêu dễ thương thích học từ mới mỗi ngày!' },
  { stage: 3, minXp: 500, name: 'Cáo Thông Thái', emoji: '🦊', aura: 'from-orange-400 to-rose-500', desc: 'Nhanh trí, tinh anh, nhớ siêu lâu cả Anh lẫn Trung!' },
  { stage: 4, minXp: 1200, name: 'Kỳ Lân Ngân Hà', emoji: '🦄', aura: 'from-fuchsia-500 to-cyan-400', desc: 'Tỏa sáng lấp lánh khắp dải ngân hà tri thức!' },
  { stage: 5, minXp: 2500, name: 'Rồng Thần Vũ Trụ', emoji: '🐉', aura: 'from-amber-300 via-fuchsia-500 to-cyan-300', desc: 'Huyền thoại tối thượng của Đấu Trường Siêu Trí Tuệ!' }
];

export const ARENA_ACHIEVEMENTS = [
  { id: 'first_blood', emoji: '🌟', title: 'Khởi Hành Rực Rỡ', desc: 'Hoàn thành 5 bài tập đúng đầu tiên', check: (s) => s.totalCorrect >= 5 },
  { id: 'solved_50', emoji: '📚', title: 'Mọt Sách Đáng Yêu', desc: 'Giải đúng 50 bài tập bất kỳ', check: (s) => s.totalCorrect >= 50 },
  { id: 'solved_250', emoji: '🎓', title: 'Học Bá Song Ngữ', desc: 'Giải đúng 250 bài tập bất kỳ', check: (s) => s.totalCorrect >= 250 },
  { id: 'solved_1000', emoji: '👑', title: 'Bậc Thầy Ngàn Bài', desc: 'Giải đúng 1,000 bài tập bất kỳ', check: (s) => s.totalCorrect >= 1000 },
  { id: 'streak_10', emoji: '🔥', title: 'Chuỗi Lửa 10', desc: 'Đạt chuỗi 10 câu đúng liên tiếp', check: (s) => s.bestStreak >= 10 },
  { id: 'streak_25', emoji: '⚡', title: 'Siêu Phản Xạ 25', desc: 'Đạt chuỗi 25 câu đúng liên tiếp', check: (s) => s.bestStreak >= 25 },
  { id: 'tier_2', emoji: '⭐', title: 'Thăng Cấp Tập Sự', desc: 'Mở khóa Cấp 2 (Tập Sự)', check: (s) => s.highestTier >= 2 },
  { id: 'tier_4', emoji: '💎', title: 'Chạm Đỉnh Học Giả', desc: 'Mở khóa Cấp 4 (Học Giả)', check: (s) => s.highestTier >= 4 },
  { id: 'tier_6', emoji: '🚀', title: 'Chinh Phục Đại Sư', desc: 'Mở khóa Cấp 6 (Đại Sư)', check: (s) => s.highestTier >= 6 },
  { id: 'tier_8', emoji: '⚡', title: 'Chạm Đỉnh Thần Đồng', desc: 'Mở khóa Cấp 8 (Thần Đồng)', check: (s) => s.highestTier >= 8 },
  { id: 'tier_10', emoji: '👑✨', title: 'Siêu Cấp Vũ Trụ', desc: 'Mở khóa Cấp 10 (Ngai Vàng Toàn Tri)', check: (s) => s.highestTier >= 10 },
  { id: 'stages_30', emoji: '🏅', title: 'Bình Minh Toàn Thắng', desc: 'Vượt qua 30 ải chiến dịch đầu tiên', check: (s) => Object.values(s.clearedStages || {}).filter((x) => x?.passed).length >= 30 },
  { id: 'stages_100', emoji: '🏆', title: 'Bách Chiến Bách Thắng', desc: 'Vượt qua 100 ải chiến dịch song ngữ', check: (s) => Object.values(s.clearedStages || {}).filter((x) => x?.passed).length >= 100 },
  { id: 'stages_300', emoji: '🌌', title: 'Hoàng Đế 300 Ải', desc: 'Chinh phục trọn vẹn 300/300 ải Vũ Trụ', check: (s) => Object.values(s.clearedStages || {}).filter((x) => x?.passed).length >= 300 },
  { id: 'tower_10', emoji: '🏰', title: 'Chinh Phục Tháp', desc: 'Leo đạt tầng 10 của Tháp Trí Tuệ', check: (s) => (s.games?.towerBestFloor || 0) >= 10 },
  { id: 'maze_3', emoji: '🧭', title: 'Bậc Thầy Mê Cung', desc: 'Thoát khỏi 3 Mê Cung Song Ngữ', check: (s) => (s.games?.mazesEscaped || 0) >= 3 },
  { id: 'treasure_3', emoji: '🏴‍☠️', title: 'Thợ Săn Kho Báu', desc: 'Mở được 3 Rương Kho Báu Vũ Trụ', check: (s) => (s.games?.treasuresFound || 0) >= 3 },
  { id: 'pet_evolve', emoji: '🦄', title: 'Tri Kỷ Kỳ Lân', desc: 'Nuôi thú cưng tiến hóa từ cấp 3 trở lên', check: (s) => getPetEvolution(s.pet?.xp || 0).stage >= 3 },
  { id: 'garden_3', emoji: '🌳', title: 'Khu Vườn Tri Thức', desc: 'Trồng lớn thành công 3 Cây Tri Thức Vàng', check: (s) => (s.garden?.harvestedTrees || 0) >= 3 },
  { id: 'hanzi_master', emoji: '✍️', title: 'Thư Pháp Hán Tự', desc: 'Giải đúng 30 bài Viết Hán Tự & Đánh Vần', check: (s) => (s.modeSolved?.write_hanzi || 0) >= 30 },
  { id: 'monopoly_win', emoji: '🎲', title: 'Tỉ Phú Song Ngữ 3D', desc: 'Chiến thắng 1 ván Cờ Tỉ Phú Vũ Trụ 3D', check: (s) => (s.games?.monopolyWins || 0) >= 1 },
  { id: 'monopoly_landmark', emoji: '🏰', title: 'Kiến Trúc Sư Kỳ Quan', desc: 'Xây dựng tổng cộng 3 Kỳ Quan Lv3 trong Cờ Tỉ Phú', check: (s) => (s.games?.monopolyLandmarks || 0) >= 3 }
];

export function getPetEvolution(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let current = PET_EVOLUTIONS[0];
  for (const evo of PET_EVOLUTIONS) {
    if (safeXp >= evo.minXp) current = evo;
  }
  const nextEvo = PET_EVOLUTIONS.find((e) => e.stage === current.stage + 1) || null;
  const pct = nextEvo
    ? Math.min(100, Math.round(((safeXp - current.minXp) / Math.max(1, nextEvo.minXp - current.minXp)) * 100))
    : 100;
  return { ...current, xp: safeXp, nextEvo, pct };
}

export function getRankTitleForTier(highestTier = 1, xp = 0) {
  const tierObj = ARENA_TIERS.find((t) => t.tier === Math.max(1, Math.min(TOTAL_TIERS, Number(highestTier) || 1))) || ARENA_TIERS[0];
  if (xp >= 25000 && highestTier >= TOTAL_TIERS) return '👑✨ Bá Chủ Vũ Trụ Toàn Tri';
  return `${tierObj.emoji} ${tierObj.rankTitle}`;
}

// ============================================================================
// UNIFIED BILINGUAL CORPUS INDEX (1,500 EN + 2,330 ZH = 3,830 VERIFIED ITEMS)
// ============================================================================

let cachedPool = null;

registerSubsystem({
  id: 'super_arena_3830_pool',
  name: 'Chỉ Mục Đấu Trường Song Ngữ (3,830 Từ & 8 Game)',
  category: 'data',
  routeScope: ['super_arena', 'games', 'quiz'],
  estMemoryMB: 9.2,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    cachedPool = null;
    try { MONOPOLY_CATALOG_CACHE.clear(); } catch {}
  }
});

function mapEnglishLevelToTier(item, idx) {
  const lv = String(item.level || 'L1').toUpperCase();
  const wordLen = String(item.word || '').trim().length;
  const sentLen = String(item.example || '').split(/\s+/).length;
  if (lv === 'L1' || lv === 'COLOR' || lv === 'NUM') return wordLen >= 7 ? 2 : 1;
  if (lv === 'L2' || lv === 'BIO') return wordLen >= 8 ? 3 : 2;
  if (lv === 'L3') return sentLen >= 9 ? 4 : 3;
  if (lv === 'L4') return sentLen >= 10 || wordLen >= 9 ? 6 : 5;
  if (lv === 'L5') return sentLen >= 11 || wordLen >= 10 ? 7 : 6;
  if (lv === 'L6') return sentLen >= 12 || wordLen >= 10 ? 8 : 7;
  // ENC (World Encyclopedia): spread cleanly across Tiers 8, 9, 10 by lexical complexity
  if (lv === 'ENC') {
    if (wordLen >= 12 || sentLen >= 13 || idx % 3 === 0) return 10;
    if (wordLen >= 9 || sentLen >= 11 || idx % 2 === 0) return 9;
    return 8;
  }
  return Math.max(1, Math.min(TOTAL_TIERS, (idx % TOTAL_TIERS) + 1));
}

function mapChineseHskToTier(item) {
  const hsk = Number(item.hsk) || 1;
  const strokes = Number(item.strokes) || 8;
  const chars = Number(item.charCount) || String(item.hanziClean || item.hanzi || '').length || 1;
  if (hsk <= 1) return 1;
  if (hsk === 2) return strokes >= 18 ? 3 : 2;
  if (hsk === 3) return chars >= 3 || strokes >= 22 ? 4 : 3;
  if (hsk === 4) return strokes >= 26 ? 6 : 5;
  if (hsk === 5) return strokes >= 28 || chars >= 4 ? 7 : 6;
  // HSK 6+: spread across Tiers 8, 9, 10 by character count & stroke complexity
  if (chars >= 4 || strokes >= 36) return 10;
  if (strokes >= 28 || chars >= 3) return 9;
  return 8;
}

function cleanMeaningShort(raw) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getNormalizedBilingualPool() {
  if (cachedPool) return cachedPool;

  const enItems = [];
  for (let i = 0; i < VOCABULARY_DATABASE.length; i += 1) {
    const it = VOCABULARY_DATABASE[i];
    const word = String(it?.word || '').trim();
    const meaning = cleanMeaningShort(it?.meaning);
    const example = String(it?.example || '').trim();
    const exampleVi = String(it?.exampleVi || '').trim();
    if (!word || !meaning || !example || !exampleVi) continue;
    enItems.push({
      uid: `en:${it.id || i}`,
      lang: 'en',
      tier: mapEnglishLevelToTier(it, i),
      term: word,
      phonetic: String(it.ipa || '').trim(),
      subPhonetic: String(it.vietnamesePhonetic || '').trim(),
      meaning,
      pos: String(it.type || 'Từ vựng').trim(),
      topic: String(it.category || it.level || 'General'),
      sentence: example,
      sentencePhonetic: '',
      sentenceVi: exampleVi,
      emoji: String(getSemanticFluentEmoji(it, it.word) || it.image || '✨'),
      icon3dUrl:
        it.icon3dUrl ||
        getVocabIconUrl(it, it.word) ||
        getFluent3DEmojiUrl(getSemanticFluentEmoji(it, it.word) || '') ||
        getFluent3DEmojiUrl(it.image) ||
        null,
      colorHex: String(it.hex || it.colorHex || '').trim(),
      strokes: 0,
      radical: '',
      hanViet: '',
      wordBreakdown: null,
      raw: it
    });
  }

  const zhItems = [];
  for (let i = 0; i < CHINESE_DICTIONARY_DATABASE.length; i += 1) {
    const it = CHINESE_DICTIONARY_DATABASE[i];
    const hanzi = String(
      it?.hanziClean || String(it?.hanzi || '').split('/')[0].replace(/\s*\([^)]*\)/g, '')
    ).trim();
    const meaning = cleanMeaningShort(it?.meaning);
    const exampleZh = String(it?.exampleZh || '').trim();
    const exampleVi = String(it?.exampleVi || '').trim();
    if (!hanzi || !meaning || !exampleZh || !exampleVi) continue;
    zhItems.push({
      uid: `zh:${it.id || i}`,
      lang: 'zh',
      tier: mapChineseHskToTier(it),
      term: hanzi,
      phonetic: String(it.pinyin || '').trim(),
      subPhonetic: String(it.viPhonetic || it.hanViet || '').trim(),
      viPhonetic: String(it.viPhonetic || '').trim(),
      meaning,
      pos: String(it.pos || `HSK ${it.hsk || 1}`).trim(),
      topic: String(it.rawTopic || it.topic || `HSK ${it.hsk || 1}`),
      sentence: exampleZh,
      sentencePhonetic: String(it.examplePinyin || '').trim(),
      sentenceVi: exampleVi,
      emoji: String(getSemanticFluentEmoji(it, it.enWord || '') || it.emoji || '🏮'),
      icon3dUrl:
        it.icon3dUrl ||
        getFluent3DEmojiUrl(getSemanticFluentEmoji(it, it.enWord || '') || '') ||
        getFluent3DEmojiUrl(it.emoji) ||
        null,
      colorHex: String(it.hexColor || it.hex || '').trim(),
      strokes: Number(it.strokes) || 0,
      radical: String(it.radical || '').trim(),
      hanViet: String(it.hanViet || '').trim(),
      wordBreakdown: it.wordBreakdown || null,
      raw: it
    });
  }

  // Pre-compute O(1) distractor indexes (posBucket, semanticDomain, sentenceLen) once per language!
  const buildPoolIndex = (items) => {
    const byPos = new Map();
    const byPosDomain = new Map();
    const byTier = new Map();
    const colors = [];
    for (const it of items) {
      it._posBucket = classifyPosBucket(it);
      it._domain = classifySemanticDomain(it);
      it._sentLen = getSentenceUnitLength(it);
      if (!byPos.has(it._posBucket)) byPos.set(it._posBucket, []);
      byPos.get(it._posBucket).push(it);
      const pdKey = `${it._posBucket}|${it._domain}`;
      if (!byPosDomain.has(pdKey)) byPosDomain.set(pdKey, []);
      byPosDomain.get(pdKey).push(it);
      if (!byTier.has(it.tier)) byTier.set(it.tier, []);
      byTier.get(it.tier).push(it);
      if (it.colorHex) colors.push(it);
    }
    return { byPos, byPosDomain, byTier, colors };
  };

  const enIndex = buildPoolIndex(enItems);
  const zhIndex = buildPoolIndex(zhItems);

  // Interleave EN and ZH cleanly for balanced bilingual progression
  const bothItems = [];
  const maxLen = Math.max(enItems.length, zhItems.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < enItems.length) bothItems.push(enItems[i]);
    if (i < zhItems.length) bothItems.push(zhItems[i]);
  }

  cachedPool = { en: enItems, zh: zhItems, both: bothItems, index: { en: enIndex, zh: zhIndex } };
  markSubsystemActive('super_arena_3830_pool', 9.2);
  return cachedPool;
}

// ============================================================================
// 3,000-EXERCISE UNIQUE BANK CATALOG PER MODE & LANGUAGE
// ============================================================================

/**
 * Returns the exact deterministic 3,000-slot catalog for any (mode, langFilter).
 * - 'both': 3,000 unique items directly from the 3,830 verified EN+ZH entries (1,500 EN + 1,500 ZH).
 * - 'en': 1,500 verified EN entries × 2 distinct authentic angles (variant 0: direct/recognition, variant 1: contextual sentence/reverse) = 3,000 unique exercises.
 * - 'zh': 2,330 verified ZH entries + 670 high-value sentence/reverse variants = 3,000 unique exercises.
 */
function isModeEligibleItem(item, mode) {
  if (!item) return false;
  if (mode === 'image_guess') return hasAuthenticVisual(item);
  if (mode === 'write_hanzi') {
    const t = String(item.term || '').trim();
    if (item.lang === 'zh') {
      const chars = Array.from(t);
      return chars.length >= 1 && chars.length <= 6 && !/[A-Za-z0-9()\s\-/]/.test(t);
    }
    return t.length >= 2 && t.length <= 14 && /^[A-Za-z\s-]+$/.test(t);
  }
  return true;
}

export function buildModeCatalog(mode = 'mcq', langFilter = 'both') {
  const pool = getNormalizedBilingualPool();
  const catalog = [];

  if (langFilter === 'both') {
    const enSlice = pool.en.filter((it) => isModeEligibleItem(it, mode));
    const zhSlice = pool.zh.filter((it) => isModeEligibleItem(it, mode));
    const maxLen = Math.max(enSlice.length, zhSlice.length);
    for (let v = 0; v < 4 && catalog.length < BANK_TARGET_PER_MODE; v += 1) {
      for (let i = 0; i < maxLen && catalog.length < BANK_TARGET_PER_MODE; i += 1) {
        if (enSlice[i]) catalog.push({ bankIdx: catalog.length, variant: (i + v) % 2, item: enSlice[i] });
        if (catalog.length >= BANK_TARGET_PER_MODE) break;
        if (zhSlice[i]) catalog.push({ bankIdx: catalog.length, variant: (i + v + 1) % 2, item: zhSlice[i] });
      }
    }
    return catalog.slice(0, BANK_TARGET_PER_MODE);
  }

  const rawSource = langFilter === 'zh' ? pool.zh : pool.en;
  const source = rawSource.filter((it) => isModeEligibleItem(it, mode));
  if (source.length === 0) return catalog;
  for (let pass = 0; pass < 6 && catalog.length < BANK_TARGET_PER_MODE; pass += 1) {
    for (let i = 0; i < source.length && catalog.length < BANK_TARGET_PER_MODE; i += 1) {
      catalog.push({ bankIdx: catalog.length, variant: pass % 2, item: source[i] });
    }
  }
  return catalog;
}

// Deterministic hash + PRNG helpers
function hashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function normCompareKey(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9\u00C0-\u1EF9\u4e00-\u9fff]+/g, ' ')
    .trim();
}

/**
 * Canonical Part-of-Speech bucket so distractors ALWAYS match the exact grammatical class
 * of the target word (Verbs vs Verbs, Adjectives vs Adjectives, Measure words vs Measure words, etc.).
 */
export function classifyPosBucket(item) {
  if (!item) return 'NOUN';
  if (item.colorHex) return 'COLOR';
  const pos = String(item.pos || '').toLowerCase();
  const topic = String(item.topic || '').toLowerCase();
  const term = String(item.term || '').trim();
  const termLow = term.toLowerCase();
  if (/màu|color/.test(topic) && /tính từ|danh từ|color/.test(pos)) return 'COLOR';
  if (/thành ngữ|tục ngữ|quán dụng|cụm khẩu ngữ|idiom|成语|熟语/.test(pos)) return 'IDIOM';
  if (/cụm động từ|phrasal verb/.test(pos)) return 'VERB';
  if (/phương vị từ|方位词/.test(pos)) return 'LOC';
  if (/lượng từ|量词/.test(pos)) return 'MEAS';
  if (/số thứ tự|ordinal|序数/.test(pos) || (item.lang === 'zh' && /^第/.test(term)) || (item.lang === 'en' && /^(first|second|third|\w+(th|st|nd|rd))$/.test(termLow) && /num|số/.test(pos + topic))) {
    return 'NUM_ORD';
  }
  if (/số từ|数词|number|toán/.test(pos)) {
    if (/[次遍回倍]$/.test(term) || /^(once|twice)$/.test(termLow)) return 'NUM_FREQ';
    return 'NUM';
  }
  if (/đại từ|代词|pronoun/.test(pos)) return 'PRON';
  if (/trợ từ|助词|thán từ|叹词/.test(pos)) return 'PART';
  if (/giới từ|liên từ|介词|连词|preposition|conjunction/.test(pos)) return 'CONJ';
  if (/phó từ|trạng từ|adverb|副词/.test(pos)) return 'ADV';
  if (/^động từ|^verb|动词/.test(pos) && !/danh từ|noun|名词/.test(pos)) return 'VERB';
  if (/^tính từ|^adjective|形容词/.test(pos) && !/danh từ|noun|名词/.test(pos)) return 'ADJ';
  if (/cụm từ|phrase/.test(pos)) return 'IDIOM';
  if (/động từ|verb/.test(pos) && !/danh từ/.test(pos)) return 'VERB';
  if (/tính từ|adjective/.test(pos) && !/danh từ/.test(pos)) return 'ADJ';
  return 'NOUN';
}

function startsWithVowelSoundEn(word) {
  const low = String(word || '').trim().toLowerCase();
  if (!low) return false;
  if (/^(hour|honest|honor|honour|heir|herb|x-ray|mp3|mri|sos|html|xml)/.test(low)) return true;
  if (/^(u[nrstlp]|uni|use|usu|ut|eu|one|once|uk|us)/.test(low)) return false;
  return /^[aeiou]/.test(low);
}

/**
 * Semantic domain clustering so MCQ, Image Guess & Cloze distractors belong to realistic peer categories.
 */
function classifySemanticDomain(item) {
  if (!item) return 'general';
  if (item.colorHex) return 'color';
  const blob = `${item.topic || ''} ${item.meaning || ''} ${item.term || ''}`.toLowerCase();
  if (/màu sắc|color|đỏ|xanh|vàng|tím|hồng|nâu|trắng|đen|xám/.test(blob)) return 'color';
  if (/số đếm|số thứ tự|la mã|number|num|toán|phép cộng|phép trừ/.test(blob)) return 'number';
  if (/\b(circle|square|triangle|rectangle|oval|diamond|star|heart|line|dot)\b|hình tròn|hình vuông|tam giác|chữ nhật|bầu dục|hình thoi/.test(blob)) return 'shape';
  if (/\b(happy|sad|angry|scared|tired|hungry|thirsty|excited|calm|sleepy|proud|worried|surprised|disappointed|confident|nervous|curious|lonely|grateful|embarrassed)\b|cảm xúc|vui vẻ|buồn|tức giận|sợ hãi|hào hứng|bình tĩnh|lo lắng|tự hào|hồi hộp|cô đơn|biết ơn|xấu hổ|开心|高兴|难过|生气|害怕|紧张/.test(blob)) return 'emotion';
  if (/\b(mother|father|sister|brother|grandmother|grandfather|aunt|uncle|cousin|baby|family|parent)\b|gia đình|bố|mẹ|anh trai|chị gái|em bé|ông nội|bà nội|cô\/dì|chú\/cậu|爸爸|妈妈|爷爷|奶奶|哥哥|姐姐|弟弟|妹妹/.test(blob)) return 'family';
  if (/\b(doctor|teacher|nurse|police|firefighter|farmer|cook|driver|pilot|scientist|artist|engineer|chef|dentist|librarian)\b|nghề nghiệp|bác sĩ|giáo viên|y tá|cảnh sát|lính cứu hỏa|nông dân|đầu bếp|tài xế|phi công|医生|老师|护士|警察|司机|厨师/.test(blob)) return 'job';
  if (/\b(shirt|t-shirt|dress|skirt|hat|jacket|shoes|socks|coat|pants|jeans|sweater|scarf)\b|quần áo|trang phục|áo sơ mi|áo thun|áo khoác|váy|quần|mũ|giày|衣服|裤子|裙子|帽子|鞋/.test(blob)) return 'clothes';
  if (/\b(bicycle|motorbike|car|bus|train|plane|boat|taxi|truck|scooter|ship|subway|rocket)\b|phương tiện|xe đạp|xe máy|ô tô|xe buýt|tàu hỏa|máy bay|thuyền|xe tải|汽车|公交|火车|飞机|船|自行车|地铁/.test(blob)) return 'transport';
  if (/\b(book|pen|pencil|ruler|eraser|bag|notebook|desk|chair|classroom|homework)\b|đồ dùng học tập|quyển sách|bút mực|bút chì|thước kẻ|cục tẩy|cặp\/túi|书包|铅笔|橡皮|课本/.test(blob)) return 'school_obj';
  if (/\b(house|living room|bedroom|kitchen|bathroom|garden|bed|sofa|lamp|clock|door|window|table)\b|nhà cửa|nội thất|phòng khách|phòng ngủ|nhà bếp|phòng tắm|giường|cửa sổ|đồng hồ|卧室|客厅|厨房|桌子|椅子/.test(blob)) return 'home_obj';
  if (/động vật|thú|chim|cá|côn trùng|animal|bio|mèo|chó|gấu|sư tử|voi|bướm|rùa|sứa/.test(blob)) return 'animal';
  if (/trái cây|rau|thức ăn|đồ uống|ẩm thực|food|fruit|quả|bánh|cơm|phở|súp|trà|sữa|nước/.test(blob)) return 'food';
  if (/cơ thể|tim|phổi|não|dạ dày|mắt|mũi|miệng|tay|chân|body|sức khỏe|y tế/.test(blob)) return 'body';
  if (/thiên nhiên|thời tiết|mùa|biển|núi|sông|cây|hoa|động đất|lũ|bão|nature|weather/.test(blob)) return 'nature';
  if (/trường|học|sách|toán|lịch sử|địa lý|khoa học|đại học|nghiên cứu|school|học thuật/.test(blob)) return 'study';
  if (/công nghệ|máy tính|phần mềm|thuật toán|internet|ai|tech|khoa học/.test(blob)) return 'tech';
  if (/thời gian|ngày|tháng|năm|tuần|thứ|sáng|trưa|chiều|tối|hôm nay|hôm qua|ngày mai|time|today|tomorrow|yesterday|morning|afternoon|evening|night|monday|sunday/.test(blob)) return 'time';
  if (/địa điểm|thành phố|quốc gia|công viên|thư viện|nhà hàng|bệnh viện|place|hướng/.test(blob)) return 'place';
  return 'general';
}

function getSentenceUnitLength(item) {
  const s = String(item?.sentence || '').trim();
  if (!s) return 0;
  if (item.lang === 'zh') return Array.from(s.replace(/[^\u4e00-\u9fff]/g, '')).length;
  return s.split(/\s+/).filter(Boolean).length;
}

function pickDistinctDistractors(target, sameLangPool, count, rng, keyFn, options = {}) {
  const {
    matchPos = true,
    matchDomain = false,
    matchLength = false,
    strictColor = false,
    onsetFilter = null,
    excludeInPrompt = '',
    poolIndex = null
  } = options;

  const targetKey = String(keyFn(target) || '').toLowerCase().trim();
  const targetTermKey = normCompareKey(target.term);
  const targetMeanKey = normCompareKey(target.meaning);
  const targetPosBucket = target._posBucket || classifyPosBucket(target);
  const targetDomain = target._domain || classifySemanticDomain(target);
  const targetLen = target._sentLen ?? getSentenceUnitLength(target);
  const promptExcludeLow = String(excludeInPrompt || '').toLowerCase();

  const seenKeys = new Set([targetKey]);
  const seenTerms = new Set([targetTermKey]);
  const seenMeans = new Set([targetMeanKey]);
  const picked = [];

  const acceptCandidate = (cand, maxTierDelta = 99, lenRatio = 0, enforceOnset = false) => {
    if (!cand || cand.uid === target.uid) return false;
    if (maxTierDelta < 99 && Math.abs(cand.tier - target.tier) > maxTierDelta) return false;
    if (promptExcludeLow && cand.term) {
      const cTerm = String(cand.term).trim();
      if (cand.lang === 'zh' && cTerm.length >= 1 && excludeInPrompt.includes(cTerm)) return false;
      if (cand.lang === 'en' && cTerm.length >= 2) {
        const escC = cTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`\\b${escC}\\b`, 'i').test(excludeInPrompt)) return false;
      }
    }
    if (enforceOnset && onsetFilter && cand.lang === 'en') {
      const isVowel = startsWithVowelSoundEn(cand.term);
      if ((onsetFilter === 'vowel' && !isVowel) || (onsetFilter === 'consonant' && isVowel)) return false;
    }
    if (lenRatio > 0 && targetLen > 0) {
      const cl = cand._sentLen ?? getSentenceUnitLength(cand);
      const minL = Math.max(2, Math.floor(targetLen * (1 - lenRatio)));
      const maxL = Math.ceil(targetLen * (1 + lenRatio)) + 2;
      if (cl < minL || cl > maxL) return false;
    }
    const k = String(keyFn(cand) || '').toLowerCase().trim();
    const tK = normCompareKey(cand.term);
    const mK = normCompareKey(cand.meaning);
    if (!k || seenKeys.has(k) || seenTerms.has(tK) || seenMeans.has(mK)) return false;
    if (targetMeanKey.length >= 4 && mK.length >= 4 && (mK === targetMeanKey || k === targetKey)) return false;
    seenKeys.add(k);
    if (tK) seenTerms.add(tK);
    if (mK) seenMeans.add(mK);
    picked.push(cand);
    return true;
  };

  const probeBucket = (arr, maxTierDelta = 99, lenRatio = 0, enforceOnset = false) => {
    if (!arr || arr.length === 0 || picked.length >= count) return;
    const maxTries = Math.min(arr.length * 2 + 16, 90);
    for (let t = 0; t < maxTries && picked.length < count; t += 1) {
      acceptCandidate(arr[Math.floor(rng() * arr.length)], maxTierDelta, lenRatio, enforceOnset);
    }
    if (picked.length < count && arr.length <= 60) {
      for (let i = 0; i < arr.length && picked.length < count; i += 1) {
        acceptCandidate(arr[i], maxTierDelta, lenRatio, enforceOnset);
      }
    }
  };

  if (poolIndex) {
    const onsetPasses = onsetFilter ? [true, false] : [false];
    for (const useOnset of onsetPasses) {
      if (picked.length >= count) break;
      if (strictColor && target.colorHex) {
        probeBucket(poolIndex.colors, 2, 0, useOnset);
        probeBucket(poolIndex.colors, 99, 0, useOnset);
      }
      if (matchPos && matchDomain && targetDomain !== 'general') {
        const pdArr = poolIndex.byPosDomain.get(`${targetPosBucket}|${targetDomain}`);
        probeBucket(pdArr, 1, matchLength ? 0.45 : 0, useOnset);
        probeBucket(pdArr, 2, matchLength ? 0.5 : 0, useOnset);
        probeBucket(pdArr, 99, matchLength ? 0.55 : 0, useOnset);
      }
      if (matchLength) {
        probeBucket(poolIndex.byTier.get(target.tier), 1, 0.35, useOnset);
        probeBucket(sameLangPool, 1, 0.4, useOnset);
        probeBucket(sameLangPool, 2, 0.45, useOnset);
      }
      if (matchPos) {
        const posArr = poolIndex.byPos.get(targetPosBucket);
        probeBucket(posArr, 1, 0, useOnset);
        probeBucket(posArr, 2, 0, useOnset);
        probeBucket(posArr, 3, 0, useOnset);
      }
      probeBucket(poolIndex.byTier.get(target.tier), 1, 0, useOnset);
      probeBucket(sameLangPool, 2, 0, useOnset);
    }
    if (picked.length < count && matchPos) {
      probeBucket(poolIndex.byPos.get(targetPosBucket), 99, 0, false);
    }
    if (picked.length < count) {
      probeBucket(sameLangPool, 99, 0, false);
    }
    return picked;
  }

  probeBucket(sameLangPool, 1, matchLength ? 0.4 : 0, Boolean(onsetFilter));
  probeBucket(sameLangPool, 2, matchLength ? 0.45 : 0, false);
  probeBucket(sameLangPool, 99, 0, false);
  return picked;
}

const zhWordSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity: 'word' })
    : null;

const EN_DETERMINERS = new Set([
  'a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'your', 'our', 'their', 'his', 'her', 'its', 'every', 'each', 'some', 'many', 'all', 'both', 'no'
]);
const EN_PREPS = new Set([
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'from', 'by', 'near', 'under', 'after', 'before', 'into', 'over', 'through', 'between', 'around', 'during', 'across', 'about', 'against', 'among', 'without', 'onto', 'throughout', 'inside', 'outside'
]);
const EN_AUX_MODALS = new Set([
  'am', 'is', 'are', 'was', 'were', 'can', 'could', 'will', 'would', 'shall', 'should', 'must', 'may', 'might', 'have', 'has', 'had', 'do', 'does', 'did', "don't", "doesn't", "can't", "won't", 'to'
]);
const EN_SUBJECT_PRONOUNS = new Set(['i', 'you', 'we', 'they', 'he', 'she', 'it', 'there', 'everyone', 'someone', 'anyone', 'nobody', 'who', 'what']);
const EN_LINKERS = new Set(['and', 'or', 'but', 'because', 'if', 'when', 'while', 'than', 'so', 'that', 'which', 'who', 'before', 'after', 'until', 'although', 'though', 'as']);
const EN_ADVERBS = new Set([
  'very', 'so', 'really', 'too', 'super', 'always', 'often', 'usually', 'never', 'quickly', 'slowly', 'carefully', 'gently', 'neatly', 'happily', 'brightly', 'clearly', 'smoothly', 'deeply', 'strongly', 'peacefully', 'gradually', 'widely', 'quietly', 'safely', 'gracefully', 'effortlessly', 'calmly', 'fairly', 'daily', 'together', 'well', 'ahead', 'straight', 'left', 'right', 'outside', 'inside', 'not'
]);

const ZH_PARTICLES_ATTACH_PREV = new Set(['的', '地', '得', '了', '着', '过', '吗', '呢', '吧', '啊', '呀', '们', '上', '下', '里', '中', '后', '前']);

function buildInflectionCandidatesEn(term) {
  const clean = String(term || '').trim();
  const low = clean.toLowerCase();
  if (!low) return [];
  const list = [clean];
  const IRREGULAR = {
    child: ['children'],
    tooth: ['teeth'],
    foot: ['feet'],
    mouse: ['mice'],
    man: ['men'],
    woman: ['women'],
    person: ['people'],
    goose: ['geese'],
    leaf: ['leaves'],
    wolf: ['wolves'],
    knife: ['knives'],
    life: ['lives'],
    shelf: ['shelves'],
    loaf: ['loaves'],
    half: ['halves'],
    go: ['goes', 'went', 'going', 'gone'],
    do: ['does', 'did', 'doing', 'done'],
    be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
    have: ['has', 'had', 'having'],
    eat: ['eats', 'ate', 'eating', 'eaten'],
    drink: ['drinks', 'drank', 'drinking'],
    run: ['runs', 'ran', 'running'],
    swim: ['swims', 'swam', 'swimming'],
    write: ['writes', 'wrote', 'writing', 'written'],
    read: ['reads', 'reading'],
    make: ['makes', 'made', 'making'],
    take: ['takes', 'took', 'taking', 'taken'],
    give: ['gives', 'gave', 'giving', 'given'],
    see: ['sees', 'saw', 'seeing', 'seen'],
    come: ['comes', 'came', 'coming'],
    build: ['builds', 'built', 'building'],
    buy: ['buys', 'bought', 'buying'],
    bring: ['brings', 'brought', 'bringing'],
    teach: ['teaches', 'taught', 'teaching'],
    think: ['thinks', 'thought', 'thinking'],
    feel: ['feels', 'felt', 'feeling'],
    keep: ['keeps', 'kept', 'keeping'],
    hold: ['holds', 'held', 'holding'],
    fly: ['flies', 'flew', 'flying'],
    grow: ['grows', 'grew', 'growing'],
    know: ['knows', 'knew', 'knowing'],
    speak: ['speaks', 'spoke', 'speaking'],
    stand: ['stands', 'stood', 'standing'],
    sit: ['sits', 'sat', 'sitting'],
    sleep: ['sleeps', 'slept', 'sleeping'],
    wake: ['wakes', 'woke', 'waking'],
    win: ['wins', 'won', 'winning'],
    good: ['better', 'best'],
    bad: ['worse', 'worst']
  };
  if (IRREGULAR[low]) list.push(...IRREGULAR[low]);
  if (!low.includes(' ')) {
    list.push(`${low}s`, `${low}es`, `${low}ed`, `${low}d`, `${low}ing`);
    if (low.endsWith('y') && low.length > 2 && !/[aeiou]y$/.test(low)) {
      list.push(`${low.slice(0, -1)}ies`, `${low.slice(0, -1)}ied`);
    }
    if (low.endsWith('e') && low.length > 2) {
      list.push(`${low.slice(0, -1)}ing`, `${low}d`);
    }
    if (low.endsWith('f')) list.push(`${low.slice(0, -1)}ves`);
    if (low.endsWith('fe')) list.push(`${low.slice(0, -2)}ves`);
    if (/[aeiou][bdgmnprt]$/.test(low) && low.length <= 5) {
      const last = low[low.length - 1];
      list.push(`${low}${last}ing`, `${low}${last}ed`);
    }
  } else {
    // Multi-word noun phrase plural on last word (e.g. "oak tree" -> "oak trees")
    const parts = low.split(' ');
    const last = parts[parts.length - 1];
    parts[parts.length - 1] = `${last}s`;
    list.push(parts.join(' '));
  }
  return Array.from(new Set(list));
}

function inflectEnglishPluralSimple(term) {
  const clean = String(term || '').trim();
  if (!clean) return clean;
  const low = clean.toLowerCase();
  const IRREG_PL = {
    child: 'children', tooth: 'teeth', foot: 'feet', mouse: 'mice',
    man: 'men', woman: 'women', person: 'people', goose: 'geese',
    leaf: 'leaves', wolf: 'wolves', knife: 'knives', life: 'lives',
    sheep: 'sheep', fish: 'fish', deer: 'deer', rice: 'rice',
    milk: 'milk', water: 'water', juice: 'juice', bread: 'bread',
    sugar: 'sugar', salt: 'salt', cheese: 'cheese', soup: 'soup',
    meat: 'meat', music: 'music', homework: 'homework', weather: 'weather',
    information: 'information', knowledge: 'knowledge', advice: 'advice'
  };
  if (IRREG_PL[low]) return IRREG_PL[low];
  if (low.endsWith('s') || low.endsWith('x') || low.endsWith('z') || low.endsWith('ch') || low.endsWith('sh')) {
    return `${clean}es`;
  }
  if (low.endsWith('o') && /(tomato|potato|mango|hero|volcano|echo)$/i.test(low)) {
    return `${clean}es`;
  }
  if (low.endsWith('y') && low.length > 2 && !/[aeiou]y$/i.test(low)) {
    return `${clean.slice(0, -1)}ies`;
  }
  return `${clean}s`;
}

function isPhraseBoundaryMergeSafeEn(left, right, lockedTermLow) {
  const lWords = left.split(/\s+/);
  const rWords = right.split(/\s+/);
  const lFirst = lWords[0].toLowerCase().replace(/[^a-z']/g, '');
  const lLast = lWords[lWords.length - 1].toLowerCase().replace(/[^a-z']/g, '');
  const rFirst = rWords[0].toLowerCase().replace(/[^a-z']/g, '');
  // Never merge across locked target term unless merging a determiner/preposition right before it
  if (lockedTermLow && right.toLowerCase() === lockedTermLow) {
    return EN_DETERMINERS.has(lLast) || EN_PREPS.has(lLast);
  }
  if (lockedTermLow && left.toLowerCase() === lockedTermLow) {
    return false;
  }
  // Safe syntactic merges:
  // 1. Determiner + Noun/Adj ("The" + "blue", "a" + "strong")
  if (EN_DETERMINERS.has(lLast) && !EN_AUX_MODALS.has(rFirst) && !EN_PREPS.has(rFirst) && !EN_LINKERS.has(rFirst)) return true;
  // 2. Preposition + Determiner/NP ("in" + "the ocean", "with" + "a spoon")
  if (EN_PREPS.has(lLast) && !EN_AUX_MODALS.has(rFirst) && !EN_LINKERS.has(rFirst)) return true;
  // 3. Aux/Modal/Infinitive "to" + Verb ("can" + "live", "to" + "learn", "is" + "glowing")
  if (EN_AUX_MODALS.has(lLast) && !EN_DETERMINERS.has(rFirst) && !EN_PREPS.has(rFirst)) return true;
  // 4. Adverb + Adj/Verb ("very" + "smart", "always" + "points")
  if (EN_ADVERBS.has(lLast) && lWords.length === 1) return true;
  // 5. Existing Det+Adj phrase + Noun ("The blue" + "whale" — ONLY when right is NOT a verb/modal/prep!)
  if (EN_DETERMINERS.has(lFirst) && lWords.length === 2 && !EN_AUX_MODALS.has(rFirst) && !EN_PREPS.has(rFirst) && !EN_LINKERS.has(rFirst) && !/(s|ed|ing)$/.test(rFirst)) return true;
  return false;
}

function segmentChineseCleanPhrase(text) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  const expectedChars = Array.from(clean);
  if (expectedChars.length <= 1) return expectedChars;

  if (zhWordSegmenter) {
    try {
      const parts = Array.from(zhWordSegmenter.segment(clean))
        .map((s) => String(s?.segment || '').trim())
        .filter(Boolean);
      if (parts.length >= 1 && parts.join('') === clean) return parts;
    } catch {}
  }
  try {
    const tokens = segmentChineseSentence(clean);
    if (Array.isArray(tokens) && tokens.length >= 1) {
      const surfaces = tokens
        .map((t) => (typeof t === 'string' ? t : t?.surface || t?.hanzi || t?.text || ''))
        .map((s) => String(s).trim())
        .filter(Boolean);
      if (surfaces.join('') === clean) return surfaces;
    }
  } catch {}
  if (expectedChars.length <= 5) return expectedChars;
  const pairs = [];
  for (let i = 0; i < expectedChars.length; i += 2) {
    pairs.push(expectedChars.slice(i, i + 2).join(''));
  }
  return pairs;
}

/**
 * Syntactic Phrase-Aware Tokenizer:
 * - Preserves apostrophes & contractions (don't, children's, Rubik's)
 * - Keeps the target vocabulary word/compound intact as 1 unbroken semantic unit
 * - Merges long sentences ONLY along natural grammatical phrase boundaries (never "The polar" + "bear walks"!)
 */
export function tokenizeSentenceForScramble(item) {
  if (item.lang === 'zh') {
    const clean = String(item.sentence || '')
      .replace(/[，。！？、；：""''（）《》,.!?;:()…—\-\s]/g, '')
      .trim();
    const target = String(item.term || '').trim();
    let rawSegs = [];

    // Lock the target vocabulary word intact inside the sentence!
    const tIdx = target && Array.from(target).length >= 2 ? clean.indexOf(target) : -1;
    if (tIdx >= 0) {
      const before = clean.slice(0, tIdx);
      const after = clean.slice(tIdx + target.length);
      rawSegs = [
        ...segmentChineseCleanPhrase(before),
        target,
        ...segmentChineseCleanPhrase(after)
      ].filter(Boolean);
    } else {
      rawSegs = segmentChineseCleanPhrase(clean);
    }

    // Attach single-character grammatical particles (的, 了, 着, 过, 吗, 呢, 吧) onto their preceding head
    const glued = [];
    for (const seg of rawSegs) {
      if (
        glued.length > 0 &&
        seg.length === 1 &&
        ZH_PARTICLES_ATTACH_PREV.has(seg) &&
        glued[glued.length - 1] !== target &&
        Array.from(glued[glued.length - 1]).length <= 3
      ) {
        glued[glued.length - 1] += seg;
      } else {
        glued.push(seg);
      }
    }

    // Smoothly balance down to at most 7 chunks without breaking the locked target word
    const segs = [...glued];
    while (segs.length > 7) {
      let bestIdx = -1;
      let bestScore = Infinity;
      for (let i = 0; i < segs.length - 1; i += 1) {
        const involvesTarget = segs[i] === target || segs[i + 1] === target;
        const len = Array.from(segs[i]).length + Array.from(segs[i + 1]).length;
        const score = len + (involvesTarget ? 10 : 0);
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx < 0) break;
      segs[bestIdx] = `${segs[bestIdx]}${segs[bestIdx + 1]}`;
      segs.splice(bestIdx + 1, 1);
    }
    return segs.length >= 2 ? segs : Array.from(target || clean);
  }

  // English: preserve inner apostrophes (don't, children's) & hyphens, strip outer punctuation only
  const cleanEn = String(item.sentence || '')
    .replace(/[“”""«»]/g, '')
    .replace(/[.!?;:,()—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Lock multi-word target phrase (e.g. "polar bear", "bubble tea", "piece of cake") as one atomic chunk!
  const termClean = String(item.term || '').trim();
  const termLow = termClean.toLowerCase();
  let tokens = [];

  if (termClean.includes(' ')) {
    const escaped = termClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}s?\\b`, 'i');
    const match = cleanEn.match(re);
    if (match && typeof match.index === 'number') {
      const before = cleanEn.slice(0, match.index).trim();
      const matchedPhrase = match[0].trim();
      const after = cleanEn.slice(match.index + match[0].length).trim();
      tokens = [
        ...(before ? before.split(' ') : []),
        matchedPhrase,
        ...(after ? after.split(' ') : [])
      ].filter(Boolean);
    }
  }
  if (tokens.length === 0) {
    tokens = cleanEn.split(' ').filter(Boolean);
  }

  // Syntactic phrase chunking when > 7 tiles: ONLY merge grammatically valid constituents first!
  const maxTiles = 7;
  let guard = 0;
  while (tokens.length > maxTiles && guard < 24) {
    guard += 1;
    let bestIdx = -1;
    let bestLen = Infinity;
    for (let i = 0; i < tokens.length - 1; i += 1) {
      if (isPhraseBoundaryMergeSafeEn(tokens[i], tokens[i + 1], termLow)) {
        const combLen = tokens[i].length + tokens[i + 1].length;
        if (combLen < bestLen) {
          bestLen = combLen;
          bestIdx = i;
        }
      }
    }
    if (bestIdx >= 0) {
      tokens[bestIdx] = `${tokens[bestIdx]} ${tokens[bestIdx + 1]}`;
      tokens.splice(bestIdx + 1, 1);
    } else {
      // Secondary fallback: merge shortest pair that does NOT touch the locked target phrase
      let fbIdx = 0;
      let fbScore = Infinity;
      for (let i = 0; i < tokens.length - 1; i += 1) {
        const touchesLocked =
          termLow && (tokens[i].toLowerCase() === termLow || tokens[i + 1].toLowerCase() === termLow);
        const sc = tokens[i].length + tokens[i + 1].length + (touchesLocked ? 40 : 0);
        if (sc < fbScore) {
          fbScore = sc;
          fbIdx = i;
        }
      }
      tokens[fbIdx] = `${tokens[fbIdx]} ${tokens[fbIdx + 1]}`;
      tokens.splice(fbIdx + 1, 1);
    }
  }

  return tokens.length >= 2 ? tokens : [termClean || 'word', 'is', 'ready'];
}

function isSafeZhClozeBoundary(sent, term, posBucket) {
  if (!zhWordSegmenter) return true;
  const idx = sent.indexOf(term);
  if (idx < 0) return false;
  let pos = 0;
  let containingSeg = '';
  for (const s of zhWordSegmenter.segment(sent)) {
    const seg = s.segment;
    if (idx >= pos && idx < pos + seg.length) {
      containingSeg = seg;
      break;
    }
    pos += seg.length;
  }
  if (!containingSeg || containingSeg === term) return true;
  // Reject if term sits strictly inside the middle of a multi-char compound
  if (!containingSeg.startsWith(term) && !containingSeg.endsWith(term)) return false;

  // Allow cardinal number cleanly preceding a measure/time unit (e.g. 三只, 八只, 九颗, 六点半)
  if (posBucket === 'NUM' && containingSeg.startsWith(term)) {
    const rest = containingSeg.slice(term.length);
    return /^[个只条张本颗根块杯瓶碗盘件套双对次遍回年天月日号岁点分秒元角毛米厘千百亿万倍层班位口座棵朵支把架辆艘台部间栋所场段节篇首句页行步圈]/.test(rest);
  }
  // Allow intact word followed only by grammatical particles/localizers (e.g. 困了, 书桌上)
  if (containingSeg.startsWith(term)) {
    const rest = containingSeg.slice(term.length);
    return /^[了着过的得地上中下里外前后左右们啊吗呢吧呀]+$/.test(rest);
  }
  // Allow intact adjective/adverb/verb preceded by a single degree/negation modifier (e.g. 很高, 不渴)
  if (containingSeg.endsWith(term) && ['ADJ', 'ADV', 'VERB'].includes(posBucket)) {
    const prefix = containingSeg.slice(0, containingSeg.length - term.length);
    return /^[很太真最更不没]$/.test(prefix);
  }
  return false;
}

function buildClozeData(item) {
  const sent = String(item.sentence || '').trim();
  if (!sent || !item.term) return null;

  if (item.lang === 'zh') {
    // Reject multi-sentence strings or dialogue lines in Cloze
    if (/[。！？!?]/.test(sent.slice(0, -1)) || /(?:^|\s)[AB][:：]/.test(sent)) return null;
    // Reject any repeated occurrence so the answer can NEVER leak elsewhere in the sentence!
    const parts = sent.split(item.term);
    if (parts.length !== 2) return null;
    const posBucket = item._posBucket || classifyPosBucket(item);
    // Reject slicing a word out of an unrelated multi-character compound (e.g., 大 inside 大象, 书 inside 图书馆)
    if (!isSafeZhClozeBoundary(sent, item.term, posBucket)) return null;
    return {
      blankedSentence: `${parts[0]}______${parts[1]}`,
      matchedSurface: item.term,
      isExact: true,
      isPluralInflected: false,
      inflectionNote: ''
    };
  }

  // English: reject multi-sentence strings
  const normSent = sent.replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc)\./gi, '$1_').replace(/\d+\.\d+/g, 'NUM');
  if (/[.!?]/.test(normSent.slice(0, -1))) return null;

  // Try exact term first, then inflected forms; enforce STRICT single occurrence (zero answer leak!)
  const candidates = buildInflectionCandidatesEn(item.term);
  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reGlobal = new RegExp(`\\b${escaped}\\b`, 'gi');
    const allMatches = sent.match(reGlobal);
    if (allMatches && allMatches.length === 1) {
      // Also ensure base term itself does not leak in another occurrence (e.g. "asteroid ... asteroid belt")
      const baseEsc = item.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const baseAll = sent.match(new RegExp(`\\b${baseEsc}(?:s|es|ed|ing)?\\b`, 'gi')) || [];
      if (baseAll.length > 1) return null;

      const surface = allMatches[0];
      const exactMatch = surface.toLowerCase() === item.term.toLowerCase();
      const posBucket = item._posBucket || classifyPosBucket(item);
      const isPluralNoun =
        !exactMatch &&
        posBucket === 'NOUN' &&
        (surface.toLowerCase() === inflectEnglishPluralSimple(item.term).toLowerCase() || surface.toLowerCase().endsWith('s'));
      const reOne = new RegExp(`\\b${escaped}\\b`, 'i');
      const blankedSentence = sent.replace(reOne, '______');
      const articleMatch = blankedSentence.match(/\b(a|an)\s+______/i);
      return {
        blankedSentence,
        matchedSurface: surface,
        isExact: exactMatch,
        isPluralInflected: isPluralNoun,
        startsAtBlank: /^______/.test(blankedSentence),
        precedingArticle: articleMatch ? articleMatch[1] : null,
        inflectionNote: exactMatch
          ? ''
          : isPluralNoun
            ? 'Lưu ý ngữ pháp: cần điền dạng Danh từ số nhiều'
            : 'Lưu ý ngữ pháp: cần chọn đúng dạng từ theo cấu trúc câu'
      };
    }
  }
  return null;
}

function maskTermLeakInHint(viHint, term, matchedSurface = '') {
  let out = String(viHint || '').trim();
  if (!out) return '';
  for (const raw of [term, matchedSurface]) {
    const t = String(raw || '').trim();
    if (!t || t.length < 2) continue;
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = /[\u4e00-\u9fff]/.test(t) ? new RegExp(escaped, 'g') : new RegExp(`\\b${escaped}\\b`, 'gi');
    if (re.test(out)) {
      out = out.replace(re, '___');
    }
  }
  return out;
}

/**
 * True Linguistic Structure & Role Analyzer for EVERY English & Chinese Sentence.
 * Accurately identifies clause pattern, formula, Vietnamese phonetic reading (ZH),
 * and per-chunk grammatical roles (never mislabeling imperative verbs as Subjects!).
 */
export function buildAuthenticStructure(item, tokens) {
  const sent = String(item.sentence || '').trim();

  if (item.lang === 'zh') {
    const sentPy = String(item.sentencePhonetic || '').trim();
    const viPhonetic =
      item.viPhonetic ||
      (item.phonetic ? convertPinyinSentenceToVi(item.phonetic, { hanziContext: item.term || '' }) : '');
    const sentenceViPhonetic =
      item.sentenceViPhonetic ||
      (sentPy ? convertPinyinSentenceToVi(sentPy, { hanziContext: sent }) : '');

    let grammarPatternName = 'Câu trần thuật chuẩn SVO';
    let grammarFormula = 'Chủ ngữ (S) + Động từ (V) + Tân ngữ (O)';

    if (/被/.test(sent)) {
      grammarPatternName = 'Câu bị động chữ 被';
      grammarFormula = 'Chủ thể chịu tác động + 被 + (Tác nhân) + Động từ + Thành phần khác';
    } else if (/把/.test(sent)) {
      grammarPatternName = 'Câu xử trí chữ 把';
      grammarFormula = 'Chủ ngữ + 把 + Tân ngữ + Động từ + Bổ ngữ kết quả';
    } else if (/虽然.*(但是|却|可是)/.test(sent)) {
      grammarPatternName = 'Câu phức nhượng bộ (虽然…但是…)';
      grammarFormula = '虽然 + [Mệnh đề 1], 但是/却 + [Mệnh đề tương phản]';
    } else if (/因为.*所以/.test(sent)) {
      grammarPatternName = 'Câu phức nhân quả (因为…所以…)';
      grammarFormula = '因为 + [Nguyên nhân], 所以 + [Kết quả]';
    } else if (/(如果|要是).*就/.test(sent)) {
      grammarPatternName = 'Câu điều kiện giả thiết (如果…就…)';
      grammarFormula = '如果 + [Điều kiện], 就 + [Kết quả]';
    } else if (/只要.*就/.test(sent)) {
      grammarPatternName = 'Câu điều kiện đủ (只要…就…)';
      grammarFormula = '只要 + [Điều kiện cần], 就 + [Kết quả tất yếu]';
    } else if (/不但.*而且/.test(sent)) {
      grammarPatternName = 'Câu phức tăng tiến (不但…而且…)';
      grammarFormula = '不但 + [Ý 1], 而且 + [Ý nâng cao 2]';
    } else if (/比/.test(sent) && !/比赛|比较|比例/.test(sent)) {
      grammarPatternName = 'Câu so sánh chữ 比';
      grammarFormula = 'A + 比 + B + Tính từ / Mức độ';
    } else if (/[？?]$|吗[？?]?$|呢[？?]?$|什么|怎么|哪里|哪儿|多少|几/.test(sent)) {
      grammarPatternName = 'Câu nghi vấn tiếng Trung';
      grammarFormula = 'Giữ nguyên trật tự câu kể + từ hỏi (什么/哪/怎么) hoặc 吗 cuối câu';
    } else if (/^请/.test(sent)) {
      grammarPatternName = 'Câu đề nghị lịch sự (请 + V)';
      grammarFormula = '请 (Xin vui lòng) + Động từ + Tân ngữ';
    } else if (/不要|别/.test(sent)) {
      grammarPatternName = 'Câu khuyên ngăn / Cấm đoán';
      grammarFormula = '不要 / 别 + Động từ + Tân ngữ';
    } else if (/的时候/.test(sent)) {
      grammarPatternName = 'Mệnh đề thời gian (…的时候)';
      grammarFormula = '[Hành động / Thời điểm] + 的时候 + Chủ ngữ + Vị ngữ';
    } else if (/正在|在.{1,6}(里|上|下|中|看|学|吃|做|玩|工作)/.test(sent)) {
      grammarPatternName = 'Cấu trúc vị trí / Đang diễn ra với 在';
      grammarFormula = 'Chủ ngữ + 在 + [Địa điểm / Trạng thái] + Động từ + Tân ngữ';
    } else if (/没有|有/.test(sent) && !/有趣|有用|有名|有效|有时/.test(sent)) {
      grammarPatternName = 'Câu sở hữu / Tồn tại chữ 有';
      grammarFormula = 'Chủ ngữ / Nơi chốn + 有 / 没有 + Danh từ';
    } else if (/是/.test(sent) && !/但是|可是|还是|总是|只是|不是.*而是/.test(sent)) {
      grammarPatternName = 'Câu phán đoán chữ 是';
      grammarFormula = 'Chủ ngữ (A) + 是 (là) + Định danh / Đặc điểm (B)';
    } else if (/(很|非常|特别|真|太).{1,4}(了|。|！)?/.test(sent)) {
      grammarPatternName = 'Câu vị ngữ tính từ';
      grammarFormula = 'Chủ ngữ + Phó từ mức độ (很/非常/太) + Tính từ';
    } else if (/(会|能|可以|想|要|应该|必须)/.test(sent)) {
      grammarPatternName = 'Câu với Động từ năng nguyện';
      grammarFormula = 'Chủ ngữ + 会/能/可以/想/应该 + Động từ chính + Tân ngữ';
    } else if (/Thành ngữ|Tục ngữ|成语/.test(item.pos)) {
      grammarPatternName = 'Thành ngữ / Ngữ cố định 4 chữ';
      grammarFormula = 'Cụm cố định mang nghĩa ẩn dụ — không đảo trật tự chữ';
    }

    const extraUsage = item.raw?.usageNote
      ? ` • ${String(item.raw.usageNote).replace(/^💡\s*/, '').slice(0, 115)}`
      : '';
    const structureTip = `${grammarPatternName} (${grammarFormula}) • Từ khóa "${item.term}" (${item.pos}${viPhonetic ? ` • Đọc Việt: ${viPhonetic}` : ''}${item.hanViet ? ` • Hán–Việt: ${item.hanViet}` : ''})${extraUsage}`;

    const breakdown =
      (Array.isArray(item.wordBreakdown) && item.wordBreakdown.length
        ? item.wordBreakdown
        : Array.isArray(item.raw?.wordBreakdown) && item.raw.wordBreakdown.length
          ? item.raw.wordBreakdown
          : item.phonetic
            ? getCharacterReadingBreakdown(item.term, item.phonetic)
            : null);

    const hvParts = String(item.hanViet || '').split(/[\s-]+/).filter(Boolean);
    const keywordChips = breakdown
      ? breakdown.slice(0, 6).map((b, idx) => ({
          label: b.char || b.hanzi || b,
          note: [
            b.pinyin,
            b.spokenVi || b.vi ? `🗣️ ${b.spokenVi || b.vi}` : '',
            hvParts[idx] ? `HV:${hvParts[idx]}` : ''
          ]
            .filter(Boolean)
            .join(' • ') || 'Ký tự Hán'
        }))
      : Array.from(item.term).map((ch, i) => ({
          label: ch,
          note: `Tự tố #${i + 1}${hvParts[i] ? ` (HV:${hvParts[i]})` : ''}`
        }));

    const explanationWhy = `"${item.term}" (${item.phonetic}${viPhonetic ? ` → 🗣️ ${viPhonetic}` : ''}) là ${item.pos}, mang nghĩa "${item.meaning}". Câu mẫu áp dụng ${grammarPatternName.toLowerCase()}: ${grammarFormula}.`;

    return {
      grammarPatternName,
      grammarFormula,
      structureTip,
      keywordChips,
      viPhonetic,
      sentenceViPhonetic,
      explanationWhy
    };
  }

  // ── ENGLISH TRUE GRAMMATICAL PATTERN & CONSTITUENT ANALYSIS ──
  const posLow = String(item.pos || '').toLowerCase();
  const posBucket = classifyPosBucket(item);
  const words = sent.replace(/[.!?;:,()]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const firstLow = (words[0] || '').toLowerCase();
  const isQuestion = /\?$/.test(sent) || /^(what|where|when|why|who|how|do|does|did|can|could|will|would|is|are|am|have|has)\b/i.test(sent);
  const isThereExist = /^there\s+(is|are|was|were)\b/i.test(sent);
  const isLetImperative = /^(let's|let\s+us|please|don't|do\s+not|always|never)\b/i.test(sent);
  const isBareVerbImperative =
    !isQuestion &&
    !isThereExist &&
    !EN_DETERMINERS.has(firstLow) &&
    !EN_SUBJECT_PRONOUNS.has(firstLow) &&
    /^(look|touch|check|hold|go|turn|open|close|read|write|eat|drink|use|put|cut|boil|fry|wipe|leave|print|clean|attend|practice|solve|learn|study|listen|watch|draw|paint|sing|play|run|jump|walk|sit|stand|stay|keep|remember|think|imagine|classify|calculate|reply|answer|complete|report|compare|describe|explain|observe|predict|create|make|take|give|help|share|protect|save|respect|obey|vote|volunteer|fight|treat|show|ensure|speak|master|reach|pass|track|expand|install|backup|submit|manage|remove|grasp|promote|reduce|facilitate|enjoy|visit|discover|explore|build|carve|mix|hang|wash|brush|count|follow|join|try|ask|smile|clap|wave|wait|stop|start|begin|finish|find|choose|decide|agree|work|care|support|donate|recycle|reuse)$/i.test(firstLow);
  const isImperative = isLetImperative || isBareVerbImperative;

  let grammarPatternName = 'Câu trần thuật hành động (SVO)';
  let grammarFormula = 'Subject (Chủ ngữ) + Verb (Động từ) + Object / Adverbial';

  if (posBucket === 'IDIOM') {
    grammarPatternName = 'Thành ngữ / Cụm cố định (Idiom / Fixed Phrase)';
    grammarFormula = `Giữ nguyên cụm "${item.term}" trong cấu trúc câu hoàn chỉnh`;
  } else if (isQuestion) {
    grammarPatternName = 'Câu nghi vấn (Question)';
    grammarFormula = '(Wh-word) + Auxiliary/Modal + Subject + Main Verb + ...?';
  } else if (isThereExist) {
    grammarPatternName = 'Câu tồn tại (Existential There)';
    grammarFormula = 'There + is / are + Danh từ + Trạng ngữ nơi chốn';
  } else if (isImperative) {
    grammarPatternName = 'Câu mệnh lệnh / Khuyên bảo (Imperative)';
    grammarFormula = '(Please / Let\'s) + V(nguyên thể) + Tân ngữ + Trạng ngữ';
  } else if (/\b(am|is|are|was|were)\s+[a-z]+(ed|en)\b/i.test(sent) && !/\b(is|are|was|were)\s+(excited|interested|tired|worried|surprised|pleased|prepared|connected|balanced|endangered)\b/i.test(sent)) {
    grammarPatternName = 'Câu bị động (Passive Voice)';
    grammarFormula = 'Subject + be + V3/ed (+ by Agent)';
  } else if (/\b(can|could|will|would|should|must|may|might)\s+[a-z]+/i.test(sent)) {
    grammarPatternName = 'Câu với Động từ khuyết thiếu (Modal Verb)';
    grammarFormula = 'Subject + Modal (can/must/should/will) + V(nguyên thể) + Object';
  } else if (/\b(am|is|are|was|were)\s+[a-z]+ing\b/i.test(sent)) {
    grammarPatternName = 'Câu thì Tiếp diễn (Continuous)';
    grammarFormula = 'Subject + be + V-ing + Object / Adverbial';
  } else if (/\b(am|is|are|was|were)\b/i.test(sent)) {
    if (posBucket === 'ADJ' || posBucket === 'COLOR' || posLow.includes('tính từ')) {
      grammarPatternName = 'Câu mô tả tính chất với "to be"';
      grammarFormula = 'Subject + be (am/is/are/was/were) + Adjective';
    } else {
      grammarPatternName = 'Câu định danh / Trạng thái với "to be"';
      grammarFormula = 'Subject + be + Noun Phrase / Complement';
    }
  } else if (posBucket === 'NUM') {
    grammarPatternName = 'Số từ / Số thứ tự trong câu';
    grammarFormula = 'Number / Ordinal + Noun (đếm được) trong mệnh đề chuẩn';
  }

  const targetFormsSet = new Set(buildInflectionCandidatesEn(item.term).map((x) => x.toLowerCase()));
  const termWordsSet = new Set(String(item.term || '').toLowerCase().split(/\s+/).filter(Boolean));
  let mainVerbTagged = false;

  const keywordChips = tokens.slice(0, 7).map((tok, idx) => {
    const tokLow = String(tok).trim().toLowerCase();
    const tokWords = tokLow.split(/\s+/).map((w) => w.replace(/[^a-z0-9'-]/g, '')).filter(Boolean);
    const matchesTarget =
      targetFormsSet.has(tokLow) ||
      tokWords.some((w) => targetFormsSet.has(w) || (termWordsSet.size === 1 && termWordsSet.has(w)));

    let note = '';
    if (matchesTarget) {
      note = `🎯 Từ khóa (${item.pos})`;
      if (idx === 0 && isImperative) mainVerbTagged = true;
    } else if (idx === 0 && isImperative) {
      if (firstLow === 'please' || firstLow === "let's" || firstLow === 'always' || firstLow === 'never') {
        note = 'Từ mở đầu mệnh lệnh';
      } else {
        note = 'Động từ mệnh lệnh (V-imp)';
        mainVerbTagged = true;
      }
    } else if (idx === 0 && !isQuestion) {
      note = 'Chủ ngữ (S)';
    } else if (tokWords.length === 1 && EN_AUX_MODALS.has(tokWords[0])) {
      note = 'Trợ ĐT / To be';
    } else if (tokWords.length >= 2 && EN_AUX_MODALS.has(tokWords[0])) {
      note = 'Cụm Động từ (VP)';
      mainVerbTagged = true;
    } else if (EN_PREPS.has(tokWords[0])) {
      note = tokWords.length > 1 ? 'Cụm Giới từ (PP)' : 'Giới từ (Prep)';
    } else if (tokWords.length === 1 && EN_LINKERS.has(tokWords[0])) {
      note = 'Liên từ nối (Conj)';
    } else if (tokWords.length === 1 && EN_DETERMINERS.has(tokWords[0])) {
      note = 'Mạo từ / Hạn định';
    } else if (tokWords.length === 1 && EN_ADVERBS.has(tokWords[0])) {
      note = 'Trạng từ (Adv)';
    } else if (!mainVerbTagged && idx >= 1 && idx <= 2 && !EN_DETERMINERS.has(tokWords[0])) {
      note = 'Động từ chính (V)';
      mainVerbTagged = true;
    } else {
      note = mainVerbTagged ? 'Tân ngữ / Bổ ngữ (O/C)' : 'Cụm Danh từ (NP)';
    }
    return { label: tok, note };
  });

  const structureTip = `${grammarPatternName} (${grammarFormula}) • Từ khóa "${item.term}" (${item.pos}${item.phonetic ? `, ${item.phonetic}` : ''}${item.subPhonetic ? ` • Đọc: ${item.subPhonetic}` : ''}).`;
  const explanationWhy = `"${item.term}" (${item.phonetic || item.pos}) là ${item.pos}, nghĩa là "${item.meaning}". Câu sử dụng ${grammarPatternName}: ${grammarFormula}.`;

  return {
    grammarPatternName,
    grammarFormula,
    structureTip,
    keywordChips,
    viPhonetic: item.subPhonetic || '',
    sentenceViPhonetic: '',
    explanationWhy
  };
}

/**
 * Transforms any Arena catalog slot into a runnable interactive question object
 * supporting all 6 exercise modes + rich bilingual metadata.
 */
export function buildExerciseFromSlot(slot, mode = 'mcq', seedEntropy = 0) {
  const { bankIdx, variant, item } = slot;
  const pool = getNormalizedBilingualPool();
  const sameLangPool = item.lang === 'zh' ? pool.zh : pool.en;
  const poolIndex = item.lang === 'zh' ? pool.index.zh : pool.index.en;
  const exerciseId = `${mode}:${item.lang}:${bankIdx}:v${variant}`;
  const rng = mulberry32(hashStr(`${exerciseId}:${seedEntropy}`));

  const termChars = Array.from(item.term || '');
  const letterHint =
    termChars.length <= 2
      ? `${termChars[0] || ''}${' _'.repeat(Math.max(0, termChars.length - 1))}`
      : `${termChars[0]}${' _'.repeat(Math.min(6, termChars.length - 2))} ${termChars[termChars.length - 1]} (${termChars.length} ký tự)`;

  const baseTokens = tokenizeSentenceForScramble(item);
  const {
    grammarPatternName,
    grammarFormula,
    structureTip,
    keywordChips,
    viPhonetic,
    sentenceViPhonetic,
    explanationWhy
  } = buildAuthenticStructure(item, baseTokens);

  const baseMeta = {
    exerciseId,
    uid: item.uid,
    bankIdx,
    variant,
    mode,
    lang: item.lang,
    tier: item.tier,
    term: item.term,
    phonetic: item.phonetic,
    subPhonetic: item.subPhonetic,
    viPhonetic,
    meaning: item.meaning,
    pos: item.pos,
    posBucket: classifyPosBucket(item),
    topic: item.topic,
    sentence: item.sentence,
    sentencePhonetic: item.sentencePhonetic,
    sentenceViPhonetic,
    sentenceVi: item.sentenceVi,
    emoji: item.emoji,
    icon3dUrl: item.icon3dUrl,
    colorHex: item.colorHex || '',
    strokes: item.strokes,
    radical: item.radical,
    hanViet: item.hanViet,
    charCount: termChars.length,
    letterHint,
    grammarPatternName,
    grammarFormula,
    structureTip,
    explanationWhy,
    keywordChips
  };

  // 1. MCQ (v0: Term -> Meaning; v1: Inflection-Aware Cloze Sentence; v2: Meaning + Usage -> Exact Term)
  if (mode === 'mcq') {
    const clozeData = variant === 1 ? buildClozeData(item) : null;
    if (clozeData && (clozeData.isExact || clozeData.isPluralInflected || item.lang === 'zh')) {
      const onsetFilter =
        item.lang === 'en' && clozeData.precedingArticle
          ? startsWithVowelSoundEn(clozeData.matchedSurface)
            ? 'vowel'
            : 'consonant'
          : null;
      const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term, {
        matchPos: true,
        matchDomain: true,
        onsetFilter,
        excludeInPrompt: clozeData.blankedSentence,
        poolIndex
      });
      const usePluralLabel = Boolean(item.lang === 'en' && clozeData.isPluralInflected);
      const formatOptLabel = (o) => {
        let lbl = o.uid === item.uid ? clozeData.matchedSurface : (usePluralLabel ? inflectEnglishPluralSimple(o.term) : o.term);
        // Prevent sentence-initial capitalization from giving away the correct option!
        if (item.lang === 'en' && clozeData.startsAtBlank && lbl) {
          lbl = lbl.charAt(0).toUpperCase() + lbl.slice(1);
        }
        return lbl;
      };
      let promptStr = clozeData.blankedSentence;
      // If any chosen EN distractor has a different a/an onset than the article, neutralize "a/an ______" so zero giveaway or grammar clash!
      if (item.lang === 'en' && clozeData.precedingArticle) {
        const expectedVowel = clozeData.precedingArticle.toLowerCase() === 'an';
        const hasMismatch = dists.some((d) => startsWithVowelSoundEn(d.term) !== expectedVowel);
        if (hasMismatch) {
          const isCap = /^[A-Z]/.test(clozeData.precedingArticle);
          promptStr = promptStr.replace(/\b(a|an)(\s+______)/i, `${isCap ? 'A/An' : 'a/an'}$2`);
        }
      }
      const options = shuffleWithRng([item, ...dists], rng).map((o) => {
        const oVi = o.lang === 'zh' ? (o.viPhonetic || convertPinyinSentenceToVi(o.phonetic || '', { hanziContext: o.term })) : '';
        return {
          id: o.uid,
          label: formatOptLabel(o),
          sub: o.lang === 'zh' && oVi ? `${o.phonetic} • 🗣️ ${oVi}` : o.phonetic,
          isCorrect: o.uid === item.uid
        };
      });
      const safeHintVi = maskTermLeakInHint(item.sentenceVi, item.term, clozeData.matchedSurface);
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: '🎯 Điền từ đúng vào cấu trúc câu',
        prompt: promptStr,
        promptSub: `Nghĩa câu: "${safeHintVi}"${clozeData.inflectionNote ? ` • ${clozeData.inflectionNote}` : ''}`,
        audioText: item.sentence,
        options,
        answerDisplay: `${clozeData.matchedSurface} (${item.phonetic}${viPhonetic && item.lang === 'zh' ? ` • 🗣️ ${viPhonetic}` : ''}) — ${item.meaning}`
      };
    }

    if (variant === 1 || variant === 2) {
      const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term, {
        matchPos: true,
        matchDomain: true,
        poolIndex
      });
      const options = shuffleWithRng([item, ...dists], rng).map((o) => {
        const oVi = o.lang === 'zh' ? (o.viPhonetic || convertPinyinSentenceToVi(o.phonetic || '', { hanziContext: o.term })) : '';
        return {
          id: o.uid,
          label: o.term,
          sub: o.lang === 'zh' && oVi ? `${o.phonetic} • 🗣️ ${oVi}` : o.phonetic,
          isCorrect: o.uid === item.uid
        };
      });
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: item.lang === 'zh' ? '🎯 Chọn đúng Chữ Hán theo nghĩa & từ loại' : '🎯 Chọn đúng từ Tiếng Anh theo nghĩa & từ loại',
        prompt: item.meaning,
        promptSub: `${item.pos}${item.hanViet ? ` • Hán–Việt: ${item.hanViet}` : ''}${item.topic ? ` • Chủ đề: ${item.topic}` : ''}`,
        audioText: item.term,
        options,
        answerDisplay: `${item.term} (${item.phonetic}${viPhonetic && item.lang === 'zh' ? ` • 🗣️ ${viPhonetic}` : ''})`
      };
    }

    const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.meaning, {
      matchPos: true,
      matchDomain: true,
      poolIndex
    });
    const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
      id: o.uid,
      label: o.meaning,
      sub: o.pos,
      isCorrect: o.uid === item.uid
    }));
    return {
      ...baseMeta,
      interaction: 'choice',
      badge: '🎯 Chọn nghĩa chuẩn xác nhất',
      prompt: item.term,
      promptSub:
        item.lang === 'zh'
          ? `${item.phonetic}${viPhonetic ? ` • 🗣️ ${viPhonetic}` : ''}${item.hanViet ? ` • HV: ${item.hanViet}` : ''}`
          : `${item.phonetic}${item.pos ? ` • ${item.pos}` : ''}`,
      audioText: item.term,
      options,
      answerDisplay: item.meaning
    };
  }

  // 2. TRANSLATE (Length- & Tier-matched realistic sentence translation!)
  if (mode === 'translate') {
    const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.sentenceVi, {
      matchPos: false,
      matchDomain: false,
      matchLength: true,
      poolIndex
    });
    if (variant === 1) {
      // Reverse: Vietnamese sentence -> pick exact EN/ZH sentence (do NOT leak answer in `sub`!)
      const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
        id: o.uid,
        label: o.sentence,
        sub: o.lang === 'zh' && o.sentencePhonetic ? o.sentencePhonetic : '',
        isCorrect: o.uid === item.uid
      }));
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: item.lang === 'zh' ? '🌐 Chọn câu Tiếng Trung dịch đúng cấu trúc nhất' : '🌐 Chọn câu Tiếng Anh dịch đúng cấu trúc nhất',
        prompt: item.sentenceVi,
        promptSub: `Từ khóa trọng tâm: "${item.meaning}" (${item.pos}) • ${grammarPatternName}`,
        audioText: item.sentence,
        options,
        answerDisplay: item.sentence
      };
    }
    const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
      id: o.uid,
      label: o.sentenceVi,
      sub: '',
      isCorrect: o.uid === item.uid
    }));
    return {
      ...baseMeta,
      interaction: 'choice',
      badge: '🌐 Dịch nghĩa tự nhiên & sát cấu trúc nhất',
      prompt: item.sentence,
      promptSub:
        item.lang === 'zh'
          ? `${item.sentencePhonetic || item.phonetic}${sentenceViPhonetic ? ` • 🗣️ ${sentenceViPhonetic}` : ''}`
          : `Từ trọng tâm: ${item.term} (${item.phonetic || item.pos})`,
      audioText: item.sentence,
      options,
      answerDisplay: item.sentenceVi
    };
  }

  // 3. SCRAMBLE (Syntactically clean phrase tiles -> complete sentence)
  if (mode === 'scramble') {
    const tokens = baseTokens;
    let shuffled = shuffleWithRng(
      tokens.map((t, i) => ({ id: `t_${i}`, text: t })),
      rng
    );
    if (shuffled.length >= 2 && shuffled.every((x, idx) => x.text === tokens[idx])) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: item.lang === 'zh' ? '🧩 Sắp xếp cụm Hán tự đúng cấu trúc câu' : '🧩 Sắp xếp cụm từ đúng cấu trúc câu Tiếng Anh',
      prompt: `Sắp xếp thành câu có nghĩa: "${item.sentenceVi}"`,
      promptSub:
        item.lang === 'zh' && item.sentencePhonetic
          ? `Pinyin: ${item.sentencePhonetic}${sentenceViPhonetic ? ` • 🗣️ ${sentenceViPhonetic}` : ''}`
          : `Cấu trúc: ${grammarPatternName} • Từ khóa: ${item.term}`,
      audioText: item.sentence,
      targetTokens: tokens,
      shuffledTiles: shuffled,
      joiner: item.lang === 'zh' ? '' : ' ',
      answerDisplay: tokens.join(item.lang === 'zh' ? '' : ' ')
    };
  }

  // 4. VI_TO_BUILD (Vietnamese sentence -> construct complete EN/ZH sentence with smart same-POS decoys)
  if (mode === 'vi_to_build') {
    const tokens = baseTokens;
    const extraCount = item.tier >= 4 ? 2 : item.tier >= 2 ? 1 : 0;
    const distractorItems =
      extraCount > 0
        ? pickDistinctDistractors(item, sameLangPool, extraCount, rng, (x) => x.term, {
            matchPos: true,
            matchDomain: true,
            poolIndex
          })
        : [];
    const extraTiles = distractorItems
      .map((d, idx) => ({ id: `x_${idx}`, text: d.term, isDecoy: true }))
      .filter((x) => !tokens.some((tok) => tok.toLowerCase() === x.text.toLowerCase()));

    let allTiles = shuffleWithRng(
      [...tokens.map((t, i) => ({ id: `t_${i}`, text: t, isDecoy: false })), ...extraTiles],
      rng
    );
    if (allTiles.length >= 2 && allTiles.slice(0, tokens.length).every((x, idx) => x.text === tokens[idx])) {
      [allTiles[0], allTiles[allTiles.length - 1]] = [allTiles[allTiles.length - 1], allTiles[0]];
    }
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: item.lang === 'zh' ? '⚡ Đề Tiếng Việt → Ghép Câu Tiếng Trung Chuẩn' : '⚡ Đề Tiếng Việt → Ghép Câu Tiếng Anh Chuẩn',
      prompt: item.sentenceVi,
      promptSub:
        extraTiles.length > 0
          ? `Cấu trúc: ${grammarPatternName} • Ghép ${tokens.length} cụm chuẩn (có ${extraTiles.length} mảnh nhiễu!)`
          : `Cấu trúc: ${grammarPatternName} • Chọn lần lượt ${tokens.length} cụm đúng trật tự`,
      audioText: item.sentence,
      targetTokens: tokens,
      shuffledTiles: allTiles,
      joiner: item.lang === 'zh' ? '' : ' ',
      answerDisplay: tokens.join(item.lang === 'zh' ? '' : ' ')
    };
  }

  // 5. WRITE_HANZI (ZH: write/compose exact Hanzi + Pinyin + 🗣️ Đọc Việt + radical; EN: spell word cleanly)
  if (mode === 'write_hanzi') {
    if (item.lang === 'zh') {
      const targetChars = Array.from(item.term).filter((c) => c.trim().length > 0);
      const dists = pickDistinctDistractors(item, sameLangPool, 4, rng, (x) => x.term, {
        matchPos: true,
        matchDomain: false,
        poolIndex
      });
      const decoyChars = [];
      for (const d of dists) {
        for (const ch of Array.from(d.term)) {
          if (ch.trim().length > 0 && !targetChars.includes(ch) && !decoyChars.includes(ch)) {
            decoyChars.push(ch);
          }
          if (decoyChars.length >= Math.min(6, Math.max(3, 8 - targetChars.length))) break;
        }
      }
      const charTiles = shuffleWithRng(
        [
          ...targetChars.map((c, i) => ({ id: `c_${i}`, text: c })),
          ...decoyChars.map((c, i) => ({ id: `d_${i}`, text: c }))
        ],
        rng
      );
      return {
        ...baseMeta,
        interaction: 'write_construct',
        badge: '✍️ Viết đúng Chữ Hán (Hán tự)',
        prompt: item.meaning,
        promptSub: `Pinyin: ${item.phonetic}${viPhonetic ? ` • 🗣️ Đọc: ${viPhonetic}` : ''}${item.hanViet ? ` • HV: ${item.hanViet}` : ''}${item.strokes ? ` • ${item.strokes} nét` : ''}`,
        hintExtra: item.radical ? `Bộ thủ: ${item.radical}` : '',
        audioText: item.term,
        expectedText: item.term,
        targetTokens: targetChars,
        shuffledTiles: charTiles,
        joiner: '',
        answerDisplay: `${item.term} (${item.phonetic}${viPhonetic ? ` • 🗣️ ${viPhonetic}` : ''})`
      };
    }

    const letters = Array.from(item.term.toLowerCase()).filter((c) => c.trim().length > 0);
    const alpha = 'aeiourstlnmdcbpgkfhvwy';
    const decoys = [];
    let tries = 0;
    while (decoys.length < 3 && tries < 40) {
      tries += 1;
      const ch = alpha[Math.floor(rng() * alpha.length)];
      if (!letters.includes(ch) && !decoys.includes(ch)) decoys.push(ch);
    }
    const letterTiles = shuffleWithRng(
      [
        ...letters.map((c, i) => ({ id: `l_${i}`, text: c })),
        ...decoys.map((c, i) => ({ id: `d_${i}`, text: c }))
      ],
      rng
    );
    const clozeHint = buildClozeData(item);
    return {
      ...baseMeta,
      interaction: 'write_construct',
      badge: '✍️ Đánh vần đúng từ Tiếng Anh',
      prompt: item.meaning,
      promptSub: `IPA: ${item.phonetic || '—'} • ${item.pos}`,
      hintExtra: `Câu ngữ cảnh: ${clozeHint ? clozeHint.blankedSentence : item.sentenceVi}`,
      audioText: item.term,
      expectedText: item.term,
      targetTokens: letters,
      shuffledTiles: letterTiles,
      joiner: '',
      answerDisplay: `${item.term} (${item.phonetic})`
    };
  }

  // 6. IMAGE_GUESS (Peer-category distractors: Colors vs Colors, Animals vs Animals, Food vs Food!)
  const isColorVisual = Boolean(item.colorHex);
  const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term, {
    matchPos: true,
    matchDomain: true,
    strictColor: isColorVisual,
    poolIndex
  });
  const options = shuffleWithRng([item, ...dists], rng).map((o) => {
    const oVi = o.lang === 'zh' ? (o.viPhonetic || convertPinyinSentenceToVi(o.phonetic || '', { hanziContext: o.term })) : '';
    return {
      id: o.uid,
      label: variant === 1 ? o.meaning : `${o.term}`,
      sub:
        variant === 1
          ? `${o.term}${o.phonetic ? ` (${o.phonetic}${oVi ? ` • ${oVi}` : ''})` : ''}`
          : `${o.phonetic ? `${o.phonetic}${oVi ? ` • ${oVi}` : ''} • ` : ''}${o.meaning}`,
      isCorrect: o.uid === item.uid
    };
  });
  return {
    ...baseMeta,
    interaction: 'image_choice',
    badge: isColorVisual ? '🎨 Nhìn sắc màu 3D đoán từ & nghĩa' : '🖼️ Nhìn hình 3D đoán từ & nghĩa',
    prompt: isColorVisual
      ? variant === 1
        ? 'Viên ngọc màu 3D này gọi là màu gì?'
        : 'Từ vựng nào tương ứng với sắc màu này?'
      : variant === 1
        ? 'Hình minh họa 3D này mang ý nghĩa nào?'
        : 'Hình minh họa 3D này tương ứng với từ nào?',
    promptSub: `${item.pos} • ${item.topic}`,
    audioText: item.term,
    options,
    answerDisplay: `${item.term} (${item.phonetic}${viPhonetic && item.lang === 'zh' ? ` • 🗣️ ${viPhonetic}` : ''}) — ${item.meaning}`
  };
}

/**
 * Picks a fresh, non-repeating batch of exercises for a (mode, langFilter, tier)
 * prioritizing unseen bank indices so every play session serves brand-new items!
 */
export function getNextUniqueExerciseBatch({
  mode = 'mcq',
  langFilter = 'both',
  tier = 1,
  count = 8,
  seenIds = [],
  sessionSalt = Date.now(),
  sourceBucket = null,
  includeUniversal2000 = true
} = {}) {
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const rng = mulberry32(hashStr(`${mode}:${langFilter}:${tier}:${sourceBucket || ''}:${sessionSalt}`));

  // For 'brain_sprint' or game modes that rotate all 6 exercise types:
  if (mode === 'mixed' || mode === 'brain_sprint') {
    const modeCycle = EXERCISE_MODES.map((m) => m.id);
    const out = [];
    const usedTerms = new Set();
    for (let i = 0; i < count; i += 1) {
      const mId = modeCycle[(i + Math.floor(rng() * modeCycle.length)) % modeCycle.length];
      const one = getNextUniqueExerciseBatch({
        mode: mId,
        langFilter,
        tier,
        count: 1,
        seenIds: [...seenSet],
        sessionSalt: sessionSalt + i * 997,
        sourceBucket,
        includeUniversal2000
      });
      if (one[0] && !usedTerms.has(one[0].term)) {
        usedTerms.add(one[0].term);
        seenSet.add(one[0].exerciseId);
        out.push(one[0]);
      } else if (one[0]) {
        seenSet.add(one[0].exerciseId);
        out.push(one[0]);
      }
    }
    return out;
  }

  // Seamlessly weave unseen ultra-detailed exercises from the dedicated Universal +2,000 bucket
  const resolvedBucket =
    includeUniversal2000
      ? (sourceBucket || (EXERCISE_MODES.some((m) => m.id === mode) ? `mode_${mode}` : null))
      : null;

  let universalPicks = [];
  if (resolvedBucket) {
    const bucketEntries = getUniversal2000BucketEntries(resolvedBucket).filter(
      (e) => langFilter === 'both' || e.lang === langFilter
    );
    const unseenUniversal = bucketEntries.filter((e) => !seenSet.has(e.exerciseId));
    if (unseenUniversal.length > 0) {
      const wantUniversal =
        count === 1
          ? (hashStr(`u1:${resolvedBucket}:${sessionSalt}`) % 2 === 0 ? 1 : 0)
          : Math.min(unseenUniversal.length, Math.max(1, Math.round(count * 0.4)));
      if (wantUniversal > 0) {
        universalPicks = getUniversal2000Batch({
          bucketId: resolvedBucket,
          mode,
          langFilter,
          tier,
          count: wantUniversal,
          seenIds: [...seenSet],
          sessionSalt: sessionSalt + 401
        }).filter((ex) => !seenSet.has(ex.exerciseId));
        for (const u of universalPicks) seenSet.add(u.exerciseId);
      }
    }
  }

  const remainingNeeded = Math.max(0, count - universalPicks.length);
  if (remainingNeeded === 0) {
    return universalPicks.slice(0, count);
  }

  const catalog = buildModeCatalog(mode, langFilter);
  const exactTier = catalog.filter((s) => s.item.tier === tier);
  const nearTier = catalog.filter((s) => Math.abs(s.item.tier - tier) <= 1);
  const wideTier = catalog.filter((s) => Math.abs(s.item.tier - tier) <= 2);
  const targetPool =
    exactTier.length >= remainingNeeded * 2
      ? exactTier
      : nearTier.length >= remainingNeeded
        ? nearTier
        : wideTier.length >= remainingNeeded
          ? wideTier
          : catalog;

  const isSlotSeen = (s) => seenSet.has(`${mode}:${s.item.lang}:${s.bankIdx}:v${s.variant}`);
  const unseen = shuffleWithRng(targetPool.filter((s) => !isSlotSeen(s)), rng);
  const fallback = shuffleWithRng(targetPool.filter((s) => isSlotSeen(s)), rng);

  // If tier unseen pool is exhausted, also pull unseen items from full 3,000 catalog before recycling
  let chosen = unseen.slice(0, remainingNeeded);
  if (chosen.length < remainingNeeded) {
    const moreUnseen = shuffleWithRng(
      catalog.filter((s) => !isSlotSeen(s) && !chosen.includes(s)),
      rng
    );
    chosen = [...chosen, ...moreUnseen.slice(0, remainingNeeded - chosen.length)];
  }
  if (chosen.length < remainingNeeded) {
    chosen = [...chosen, ...fallback.slice(0, remainingNeeded - chosen.length)];
  }

  const coreBuilt = chosen.slice(0, remainingNeeded).map((slot, idx) =>
    buildExerciseFromSlot(slot, mode, sessionSalt + idx * 131)
  );
  if (universalPicks.length === 0) return coreBuilt;
  return shuffleWithRng([...universalPicks, ...coreBuilt], rng).slice(0, count);
}

// ============================================================================
// DETERMINISTIC 2D MAZE GENERATOR (ALWAYS SOLVABLE WITH LOCKED PUZZLE GATES!)
// ============================================================================

/**
 * Generates a guaranteed-solvable 2D maze grid of size `n x n` (odd or adjusted to odd >= 5).
 * Cell values:
 *  'W' = wall, '.' = open corridor, 'S' = start (1,1), 'E' = exit,
 *  'G' = locked puzzle gate (must solve bilingual exercise to unlock!),
 *  'B' = bonus star gem
 */
export function generatePlayableMaze(tier = 1, stage = 1, salt = 1) {
  const tierMeta = ARENA_TIERS.find((t) => t.tier === tier) || ARENA_TIERS[0];
  const rawSize = tierMeta.mazeSize || 5;
  // Use odd dimensions (5, 7, 9) for clean recursive-backtracker walls + corridors
  const size = rawSize % 2 === 0 ? rawSize + 1 : rawSize;
  const rng = mulberry32(hashStr(`maze:${tier}:${stage}:${salt}`));

  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'W'));
  const dirs = [
    [0, 2],
    [2, 0],
    [0, -2],
    [-2, 0]
  ];

  function carve(r, c) {
    grid[r][c] = '.';
    const order = shuffleWithRng(dirs, rng);
    for (const [dr, dc] of order) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && grid[nr][nc] === 'W') {
        grid[r + dr / 2][c + dc / 2] = '.';
        carve(nr, nc);
      }
    }
  }

  carve(1, 1);

  // Find shortest path via BFS from (1,1) to (size-2, size-2)
  const start = [1, 1];
  const end = [size - 2, size - 2];
  const queue = [[start[0], start[1], [start]]];
  const visited = new Set(['1,1']);
  let shortestPath = [];

  while (queue.length > 0) {
    const [r, c, path] = queue.shift();
    if (r === end[0] && c === end[1]) {
      shortestPath = path;
      break;
    }
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] !== 'W' && !visited.has(key)) {
        visited.add(key);
        queue.push([nr, nc, [...path, [nr, nc]]]);
      }
    }
  }

  // Place 2..4 locked puzzle gates along the solution path so player must solve bilingual challenges!
  const gateCount = Math.min(4, Math.max(2, Math.floor(tier / 2) + 2));
  const gateCoords = [];
  if (shortestPath.length > 3) {
    for (let i = 1; i <= gateCount; i += 1) {
      const idx = Math.floor((i * (shortestPath.length - 1)) / (gateCount + 1));
      const [gr, gc] = shortestPath[idx];
      if (!(gr === start[0] && gc === start[1]) && !(gr === end[0] && gc === end[1])) {
        grid[gr][gc] = 'G';
        gateCoords.push(`${gr},${gc}`);
      }
    }
  }

  // Sprinkle 2 bonus gems + (on 7x7+ maps) 1 pair of linked Quantum Warp Pads on off-path open cells
  const openCells = [];
  for (let r = 1; r < size - 1; r += 1) {
    for (let c = 1; c < size - 1; c += 1) {
      if (grid[r][c] === '.' && !(r === 1 && c === 1) && !(r === end[0] && c === end[1])) {
        openCells.push([r, c]);
      }
    }
  }
  const shuffledOpen = shuffleWithRng(openCells, rng);
  shuffledOpen
    .slice(0, 2)
    .forEach(([br, bc]) => {
      grid[br][bc] = 'B';
    });

  const warpPads = [];
  if (size >= 7 && shuffledOpen.length >= 4) {
    const candidates = shuffledOpen.slice(2);
    // Pick two well-separated open cells for meaningful warp shortcuts
    let bestPair = null;
    let bestDist = -1;
    for (let i = 0; i < Math.min(candidates.length, 10); i += 1) {
      for (let j = i + 1; j < Math.min(candidates.length, 10); j += 1) {
        const d = Math.abs(candidates[i][0] - candidates[j][0]) + Math.abs(candidates[i][1] - candidates[j][1]);
        if (d > bestDist) {
          bestDist = d;
          bestPair = [candidates[i], candidates[j]];
        }
      }
    }
    if (bestPair && bestDist >= 3) {
      bestPair.forEach(([pr, pc]) => {
        grid[pr][pc] = 'P';
        warpPads.push({ r: pr, c: pc, key: `${pr},${pc}` });
      });
    }
  }

  grid[start[0]][start[1]] = 'S';
  grid[end[0]][end[1]] = 'E';

  return {
    size,
    grid,
    start: { r: start[0], c: start[1] },
    end: { r: end[0], c: end[1] },
    gateCount: gateCoords.length,
    pathLength: shortestPath.length,
    warpPads
  };
}

// ============================================================================
// STAGE LOCKING & PROGRESSION HELPERS
// ============================================================================

export function makeStageKey(tier, stage) {
  return `T${tier}_S${stage}`;
}

export function isStageUnlocked(progress, tier, stage, policy = null) {
  const key = makeStageKey(tier, stage);
  if (policy && typeof policy === 'object') {
    if (Array.isArray(policy.lockedStages) && policy.lockedStages.includes(key)) {
      return false;
    }
    if (policy.unlockAllArenaStages) {
      return true;
    }
    const maxTier = Number(policy.unlockedMaxTier) || 1;
    if (maxTier > 1 && tier <= maxTier) {
      return true;
    }
    if (Array.isArray(policy.unlockedStages) && policy.unlockedStages.includes(key)) {
      return true;
    }
  }
  if (tier === 1 && stage === 1) return true;
  const cleared = progress?.clearedStages || {};
  if (stage > 1) {
    return Boolean(cleared[makeStageKey(tier, stage - 1)]?.passed);
  }
  // Stage 1 of Tier N requires passing Boss Stage 30 of Tier N - 1,
  // while preserving backward compatibility if user already earned highestTier >= tier.
  return Boolean(
    cleared[makeStageKey(tier - 1, STAGES_PER_TIER)]?.passed ||
    Number(progress?.highestTier || 1) >= tier
  );
}

export function getMergedArenaTiers(policy = null) {
  const overrides = policy?.tierOverrides && typeof policy.tierOverrides === 'object' ? policy.tierOverrides : {};
  return ARENA_TIERS.map((t) => {
    const ov = overrides[String(t.tier)];
    if (!ov || typeof ov !== 'object') return t;
    return {
      ...t,
      name: ov.name || t.name,
      questionsPerStage: ov.questionsPerStage !== undefined ? Number(ov.questionsPerStage) : t.questionsPerStage,
      xpPerCorrect: ov.xpPerCorrect !== undefined ? Number(ov.xpPerCorrect) : t.xpPerCorrect,
      stageBonusXp: ov.stageBonusXp !== undefined ? Number(ov.stageBonusXp) : t.stageBonusXp
    };
  });
}

export function computeHighestUnlockedTier(clearedStages = {}) {
  let highest = 1;
  for (let t = 2; t <= ARENA_TIERS.length; t += 1) {
    if (clearedStages[makeStageKey(t - 1, STAGES_PER_TIER)]?.passed) {
      highest = t;
    } else {
      break;
    }
  }
  return highest;
}

export function computeUnlockedAchievements(state) {
  return ARENA_ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: Boolean(a.check(state))
  }));
}

// ============================================================================
// V2 AAA SUPER GAME CATALOGS & DEDICATED MECHANICS (6 UNIQUE GAMES!)
// ============================================================================

export const TOWER_GUARDIANS = [
  { floor: 1, name: 'Gà Mây Tập Sự', emoji: '🐣', hp: 1, rewardCoins: 20, weakMode: 'mcq', elementLabel: 'Phong', intentCycle: ['strike', 'strike'], quote: 'Chíp chíp! Giải đúng câu đầu để qua cổng tháp nhé!', color: 'from-emerald-500 to-teal-500' },
  { floor: 2, name: 'Ếch Sao Lấp Lánh', emoji: '🐸', hp: 1, rewardCoins: 25, weakMode: 'scramble', elementLabel: 'Thủy', intentCycle: ['strike', 'guard'], quote: 'Ộp ộp! Cẩn thận trật nhịp ghép câu đấy!', color: 'from-cyan-500 to-sky-500' },
  { floor: 3, name: 'Cáo Sách Tinh Anh', emoji: '🦊', hp: 1, rewardCoins: 40, weakMode: 'translate', elementLabel: 'Hỏa', intentCycle: ['strike', 'heavy'], chest: '🧪 +1 Bình Máu', quote: 'Vượt qua ta ngươi sẽ nhận rương tiếp sức Tầng 3!', color: 'from-amber-500 to-orange-500' },
  { floor: 4, name: 'Cú Học Giả Đêm', emoji: '🦉', hp: 1, rewardCoins: 35, weakMode: 'image_guess', elementLabel: 'Nguyệt', intentCycle: ['strike', 'drain'], quote: 'Mắt ta tinh lắm, chọn nghĩa thật chuẩn nhé!', color: 'from-indigo-500 to-blue-600' },
  { floor: 5, name: 'Sói Sấm Sét', emoji: '🐺', hp: 2, rewardCoins: 55, weakMode: 'write_hanzi', elementLabel: 'Lôi', intentCycle: ['heavy', 'strike', 'drain'], quote: 'Ta có 2 máu! Hãy dùng Combo chí mạng để hạ gục ta!', color: 'from-purple-500 to-indigo-600' },
  { floor: 6, name: 'Sư Tử Hoàng Kim', emoji: '🦁', hp: 2, rewardCoins: 70, weakMode: 'vi_to_build', elementLabel: 'Kim', intentCycle: ['guard', 'heavy', 'strike'], chest: '🛡️ +1 Khiên & ⚡ Sét', quote: 'Nửa chặng đường rồi! Giành lấy Rương Hoàng Kim Tầng 6!', color: 'from-yellow-500 to-amber-600' },
  { floor: 7, name: 'Bạch Tuộc Vũ Trụ', emoji: '🐙', hp: 2, rewardCoins: 65, weakMode: 'write_hanzi', elementLabel: 'Tinh', intentCycle: ['drain', 'strike', 'heavy'], quote: '8 xúc tu trí tuệ đang chờ thử thách Hán tự của ngươi!', color: 'from-fuchsia-500 to-purple-600' },
  { floor: 8, name: 'Kỳ Lân Ánh Sáng', emoji: '🦄', hp: 2, rewardCoins: 80, weakMode: 'translate', elementLabel: 'Quang', intentCycle: ['guard', 'heavy', 'strike'], quote: 'Rất ấn tượng! Chỉ bậc cao thủ mới bước tới tầng này!', color: 'from-pink-500 to-rose-500' },
  { floor: 9, name: 'Phượng Hoàng Lửa', emoji: '🦅', hp: 2, rewardCoins: 95, weakMode: 'vi_to_build', elementLabel: 'Viêm', intentCycle: ['heavy', 'drain', 'heavy'], quote: 'Cửa ải áp chót! Giữ vững trái tim trước khi gặp Rồng Thần!', color: 'from-rose-500 to-red-600' },
  { floor: 10, name: 'Rồng Thần Hán–Anh BOSS', emoji: '🐉', hp: 3, isBoss: true, rewardCoins: 200, weakMode: 'vi_to_build', elementLabel: 'Thiên Hà', intentCycle: ['heavy', 'guard', 'drain', 'heavy'], chest: '👑 Vương Miện Đỉnh Tháp', quote: 'Gầm vang vũ trụ! Hạ 3 HP của ta để khắc tên lên đỉnh tháp!', color: 'from-amber-400 via-pink-500 to-cyan-400' }
];

export const GARDEN_SPECIES = {
  mcq: {
    id: 'mcq',
    name: 'Hướng Dương Trắc Nghiệm',
    shortName: 'Hướng Dương',
    rarity: 'Phổ Thông',
    rarityCls: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/40',
    stages: ['🌱', '🌿', '🌼', '🌻'],
    xpReward: 110,
    starReward: 22,
    coinReward: 40,
    desc: 'Nở rộ nhanh khi giải đúng bài trắc nghiệm từ vựng'
  },
  scramble: {
    id: 'scramble',
    name: 'Cỏ Bốn Lá Ghép Câu',
    shortName: 'Cỏ Bốn Lá',
    rarity: 'Phổ Thông',
    rarityCls: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
    stages: ['🌱', '☘️', '🌿', '🍀'],
    xpReward: 130,
    starReward: 25,
    coinReward: 50,
    desc: 'Mang lại may mắn & XP lớn khi ghép câu chuẩn xác'
  },
  translate: {
    id: 'translate',
    name: 'Sen Ngọc Dịch Thuật',
    shortName: 'Sen Ngọc',
    rarity: 'Quý',
    rarityCls: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
    stages: ['🌱', '🍃', '🌷', '🪷'],
    xpReward: 140,
    starReward: 28,
    coinReward: 55,
    desc: 'Kết tinh vẻ đẹp ngôn ngữ khi dịch câu sát nghĩa nhất'
  },
  write_hanzi: {
    id: 'write_hanzi',
    name: 'Trúc Thư Pháp Hán Tự',
    shortName: 'Trúc Thư Pháp',
    rarity: 'Hiếm',
    rarityCls: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
    stages: ['🌱', '🎋', '🌿', '🎍'],
    xpReward: 165,
    starReward: 34,
    coinReward: 70,
    desc: 'Vững chãi & quý giá, thưởng cực cao cho nét chữ chuẩn'
  },
  vi_to_build: {
    id: 'vi_to_build',
    name: 'Cây Pha Lê Song Ngữ',
    shortName: 'Pha Lê',
    rarity: 'Hiếm',
    rarityCls: 'bg-indigo-500/25 text-indigo-200 border-indigo-400/40',
    stages: ['🌱', '💠', '🌸', '💎'],
    xpReward: 180,
    starReward: 38,
    coinReward: 80,
    desc: 'Lấp lánh ánh sao khi chuyển ngữ Việt → Anh/Trung hoàn hảo'
  },
  image_guess: {
    id: 'image_guess',
    name: 'Đào Tiên Vũ Trụ 3D',
    shortName: 'Đào Tiên',
    rarity: 'Huyền Thoại',
    rarityCls: 'bg-pink-500/25 text-pink-200 border-pink-400/40',
    stages: ['🌱', '🌿', '🌸', '🌺'],
    xpReward: 210,
    starReward: 45,
    coinReward: 95,
    desc: 'Báu vật khu vườn tri thức từ những hình ảnh 3D sống động'
  }
};

export const GARDEN_WEATHERS = [
  { id: 'sunny', emoji: '☀️', label: 'Nắng Đẹp', bonusText: '+20% XP thu hoạch', xpMult: 1.2, starMult: 1 },
  { id: 'rain', emoji: '🌧️', label: 'Mưa Phép Thuật', bonusText: 'Tưới nước cực mát (+10% XP)', xpMult: 1.1, starMult: 1.1 },
  { id: 'rainbow', emoji: '🌈', label: 'Cầu Vồng Rực Rỡ', bonusText: '×1.5 Sao thu hoạch!', xpMult: 1.15, starMult: 1.5 }
];

export const PET_ACCESSORIES = [
  { id: 'none', name: 'Mặc Định', emoji: '✨', price: 0, bonus: 'Dễ thương tự nhiên' },
  { id: 'ribbon', name: 'Nơ Hồng Cute', emoji: '🎀', price: 40, bonus: '+10% độ vui vẻ' },
  { id: 'glasses', name: 'Kính Học Bá', emoji: '🕶️', price: 75, bonus: '+2 Trí tuệ khi học' },
  { id: 'grad', name: 'Mũ Tốt Nghiệp', emoji: '🎓', price: 120, bonus: '+4 Trí tuệ khi học' },
  { id: 'wizard', name: 'Mũ Phù Thủy Sao', emoji: '🎩', price: 180, bonus: '+15% XP thú cưng' },
  { id: 'crown', name: 'Vương Miện Vũ Trụ', emoji: '👑', price: 300, bonus: 'Hào quang Hoàng Gia' }
];

export const PET_FOODS = [
  { id: 'apple', name: 'Táo Sao Giòn', emoji: '🍎', price: 15, hunger: 18, happy: 8, xp: 20, energy: 10 },
  { id: 'boba', name: 'Trà Sữa Pinyin', emoji: '🧋', price: 25, hunger: 14, happy: 22, xp: 30, energy: 15 },
  { id: 'baozi', name: 'Bánh Bao Hán Tự', emoji: '🥟', price: 30, hunger: 28, happy: 12, xp: 35, energy: 12 },
  { id: 'cake', name: 'Bánh Kem IPA', emoji: '🍰', price: 40, hunger: 22, happy: 28, xp: 45, energy: 18 },
  { id: 'sushi', name: 'Sushi Tri Thức', emoji: '🍣', price: 50, hunger: 32, happy: 20, xp: 55, energy: 22 },
  { id: 'starfruit', name: 'Quả Vũ Trụ VIP', emoji: '🌟', price: 80, hunger: 45, happy: 40, xp: 100, energy: 35 }
];

export const PET_SPEECH_LINES = [
  { en: 'Keep shining! You are a genius!', zh: '加油！你太聪明了！(Jiāyóu!)', vi: 'Cố lên nhé! Cậu thông minh quá đi!' },
  { en: 'One more word, one step closer to space!', zh: '每天学一点！(Měitiān xué yīdiǎn!)', vi: 'Thêm một từ mới, tiến gần vũ trụ hơn!' },
  { en: 'I love learning with you!', zh: '我喜欢和你一起学习！', vi: 'Tớ thích học cùng cậu nhất luôn!' },
  { en: 'Your pronunciation sounds awesome!', zh: '你的发音真棒！(Zhēn bàng!)', vi: 'Phát âm của cậu hay tuyệt vời!' },
  { en: 'Feed me some vocabulary please!', zh: '给我吃点单词吧！', vi: 'Cho tớ ăn thêm bánh từ vựng đi nào!' },
  { en: 'Ready to evolve into a Cosmic Dragon?', zh: '准备好进化了吗？', vi: 'Sẵn sàng tiến hóa thành Rồng Thần chưa?' }
];

/**
 * Live BFS shortest path finder for the Maze Compass Hint power-up.
 */
export function findShortestMazePath(grid, from, to) {
  if (!Array.isArray(grid) || !grid.length || !from || !to) return [];
  const size = grid.length;
  const startKey = `${from.r},${from.c}`;
  const queue = [[from.r, from.c, [{ r: from.r, c: from.c }]]];
  const visited = new Set([startKey]);

  while (queue.length > 0) {
    const [r, c, path] = queue.shift();
    if (r === to.r && c === to.c) return path;
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = r + dr;
      const nc = c + dc;
      const k = `${nr},${nc}`;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] !== 'W' && !visited.has(k)) {
        visited.add(k);
        queue.push([nr, nc, [...path, { r: nr, c: nc }]]);
      }
    }
  }
  return [];
}

/**
 * Generates a rich 6x5 (30-cell) Treasure Island map with terrains, 3 golden keys,
 * 1 mythic cosmic chest, coin bags, pearls, quicksand traps & an energy shovel refill.
 */
export function generateTreasureIsland(tier = 1, salt = Date.now(), extraTraps = 0) {
  const rows = 5;
  const cols = 6;
  const total = rows * cols;
  const rng = mulberry32(hashStr(`island:${tier}:${salt}:${extraTraps}`));
  const terrains = [
    { id: 'sand', emoji: '🏝️', label: 'Cát vàng' },
    { id: 'palm', emoji: '🌴', label: 'Rừng dừa' },
    { id: 'rock', emoji: '⛰️', label: 'Hang đá' },
    { id: 'coral', emoji: '🐚', label: 'Bãi san hô' },
    { id: 'temple', emoji: '🏛️', label: 'Đền cổ' }
  ];

  const trapBonus = Math.max(0, Math.min(4, Math.floor(Number(extraTraps) || 0)));
  const contents = [
    'key', 'key', 'key',
    'mythic',
    'coin', 'coin', 'coin', 'coin', 'coin',
    'pearl', 'pearl',
    ...Array.from({ length: 3 + trapBonus }, () => 'trap'),
    'shovel',
    ...Array.from({ length: Math.max(0, total - (15 + trapBonus)) }, () => 'empty')
  ];
  const shuffled = shuffleWithRng(contents, rng);

  const cells = shuffled.map((kind, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const terrain = terrains[Math.floor(rng() * terrains.length)];
    return { index: idx, r, c, kind, terrain };
  });

  return { rows, cols, cells, trapTotal: 3 + trapBonus };
}

/**
 * Generates a Flash Memory round for Super Brain Show Round 2 (real flip-and-remember pairs!).
 */
export function buildFlashMemoryRound(tier = 1, langFilter = 'both', pairCount = 4, salt = Date.now()) {
  const pool = getNormalizedBilingualPool();
  const source = langFilter === 'en' ? pool.en : langFilter === 'zh' ? pool.zh : pool.both;
  const rng = mulberry32(hashStr(`flash:${tier}:${langFilter}:${salt}`));
  const preferred = source.filter((x) => Math.abs(x.tier - tier) <= 1);
  const candidates = shuffleWithRng(preferred.length >= pairCount * 3 ? preferred : source, rng);
  const chosen = [];
  const usedTerms = new Set();
  const usedMeanings = new Set();
  for (const item of candidates) {
    if (chosen.length >= pairCount) break;
    const meanKey = normCompareKey(item.meaning);
    if (usedTerms.has(item.term) || (meanKey && usedMeanings.has(meanKey))) continue;
    usedTerms.add(item.term);
    if (meanKey) usedMeanings.add(meanKey);
    chosen.push({
      uid: item.uid,
      lang: item.lang,
      term: item.term,
      phonetic: item.phonetic,
      meaning: item.meaning,
      emoji: item.emoji,
      icon3dUrl: item.icon3dUrl,
      colorHex: item.colorHex || ''
    });
  }
  return chosen;
}

/**
 * Counts how many of the 3,000 catalog items fall into each tier (1..10).
 */
export function getExerciseTierStats(langFilter = 'both') {
  const catalog = buildModeCatalog('mcq', langFilter);
  const counts = {};
  for (let t = 1; t <= TOTAL_TIERS; t += 1) counts[t] = 0;
  for (const slot of catalog) {
    const t = Math.max(1, Math.min(TOTAL_TIERS, Number(slot.item?.tier) || 1));
    counts[t] = (counts[t] || 0) + 1;
  }
  return counts;
}

export const PET_HABITATS = [
  {
    id: 'galaxy',
    name: 'Ngân Hà',
    emoji: '🌌',
    bgCls: 'from-[#1a1040] via-[#120d2e] to-[#081226]',
    ringCls: 'border-indigo-400/35',
    pedestalCls: 'bg-indigo-500/25 border-indigo-300/35'
  },
  {
    id: 'sakura',
    name: 'Anh Đào',
    emoji: '🌸',
    bgCls: 'from-[#3b1235] via-[#24102b] to-[#140d24]',
    ringCls: 'border-pink-400/40',
    pedestalCls: 'bg-pink-500/25 border-pink-300/40'
  },
  {
    id: 'rainbow_cloud',
    name: 'Mây Sao',
    emoji: '☁️',
    bgCls: 'from-[#15284c] via-[#1f1c47] to-[#2c153b]',
    ringCls: 'border-cyan-300/40',
    pedestalCls: 'bg-cyan-400/25 border-cyan-200/40'
  },
  {
    id: 'crystal_forest',
    name: 'Rừng Ngọc',
    emoji: '🌿',
    bgCls: 'from-[#0b2e2a] via-[#0d222e] to-[#0a1324]',
    ringCls: 'border-emerald-400/40',
    pedestalCls: 'bg-emerald-400/25 border-emerald-200/40'
  }
];

export const DAILY_ARENA_MISSIONS = [
  {
    id: 'solve_10',
    emoji: '⚡',
    title: 'Khởi động 10 câu',
    desc: 'Hoàn thành 10 câu bài tập hoặc game hôm nay',
    metric: 'solvedToday',
    target: 10,
    xp: 80,
    coins: 50,
    stars: 12
  },
  {
    id: 'streak_5',
    emoji: '🔥',
    title: 'Chuỗi đúng 5 liên tiếp',
    desc: 'Đạt chuỗi combo ≥ 5 trong một phiên hôm nay',
    metric: 'bestStreakToday',
    target: 5,
    xp: 100,
    coins: 65,
    stars: 15
  },
  {
    id: 'play_game_1',
    emoji: '🎮',
    title: 'Chinh phục 1 thử thách',
    desc: 'Hoàn thành 1 ải hoặc 1 ván Siêu Game hôm nay',
    metric: 'gamesCompletedToday',
    target: 1,
    xp: 90,
    coins: 60,
    stars: 15
  }
];

export const PET_MOOD_CHEERS = {
  thinking: [
    { en: 'You got this!', zh: '加油！', vi: 'Bình tĩnh suy luận nhé!' },
    { en: 'Read carefully!', zh: '仔细看哦！', vi: 'Đọc kỹ gợi ý nào!' },
    { en: 'Think like a genius!', zh: '动动脑筋！', vi: 'Siêu trí tuệ lên tiếng!' }
  ],
  correct: [
    { en: 'Awesome job!', zh: '太棒了！', vi: 'Chuẩn không cần chỉnh!' },
    { en: 'Spot on!', zh: '答对了！', vi: 'Chính xác tuyệt đối!' },
    { en: 'So smart!', zh: '你好聪明！', vi: 'Thông minh quá đi mất!' }
  ],
  combo: [
    { en: 'UNSTOPPABLE!', zh: '势不可挡！', vi: 'Chuỗi combo cháy rực!' },
    { en: 'FEVER MODE!', zh: '超神啦！', vi: 'Đang vào guồng siêu cấp!' },
    { en: 'Brilliant streak!', zh: '连胜高手！', vi: 'Chuỗi thắng cực đỉnh!' }
  ],
  oops: [
    { en: 'Nice try! Keep going!', zh: '没关系，再来！', vi: 'Không sao, đã lưu sổ ôn lại!' },
    { en: 'Learning is power!', zh: '越学越强！', vi: 'Sai một lần nhớ cả đời!' }
  ],
  victory: [
    { en: 'Champion!', zh: '你是冠军！', vi: 'Nhà vô địch song ngữ!' }
  ]
};

export function getComboMultiplierInfo(streak = 0) {
  const s = Math.max(0, Number(streak) || 0);
  if (s >= 8) {
    return { mult: 3, label: '×3 FEVER!', cls: 'bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-slate-950 border-white', isFever: true };
  }
  if (s >= 5) {
    return { mult: 2, label: '×2 SIÊU CHÁY', cls: 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border-amber-200', isFever: true };
  }
  if (s >= 3) {
    return { mult: 1.5, label: '×1.5 COMBO', cls: 'bg-amber-500/25 text-amber-200 border-amber-300/60', isFever: false };
  }
  return { mult: 1, label: '×1', cls: 'bg-white/10 text-slate-300 border-white/15', isFever: false };
}

export function computeIqTitle(avgPct = 0) {
  const p = Math.max(0, Math.min(100, Number(avgPct) || 0));
  if (p >= 92) return { title: 'Thiên Tài Vũ Trụ Song Ngữ', emoji: '👑', badgeCls: 'bg-amber-400/25 text-amber-200 border-amber-300' };
  if (p >= 82) return { title: 'Kỳ Tài Siêu Trí Tuệ', emoji: '🌟', badgeCls: 'bg-pink-500/25 text-pink-200 border-pink-300' };
  if (p >= 70) return { title: 'Học Giả Sáng Giá', emoji: '💎', badgeCls: 'bg-cyan-500/25 text-cyan-200 border-cyan-300' };
  if (p >= 55) return { title: 'Chiến Binh Kiên Trì', emoji: '🔥', badgeCls: 'bg-emerald-500/25 text-emerald-200 border-emerald-300' };
  return { title: 'Nhà Thám Hiểm Tri Thức', emoji: '🌱', badgeCls: 'bg-indigo-500/25 text-indigo-200 border-indigo-300' };
}

/**
 * Builds a targeted non-repeating practice batch directly from the user's saved wrongBook entries.
 */
export function buildWrongBookBatch(wrongBook = [], maxCount = 10, seedEntropy = Date.now()) {
  if (!Array.isArray(wrongBook) || wrongBook.length === 0) return [];
  const pool = getNormalizedBilingualPool();
  const byUid = new Map();
  for (const item of pool.both) {
    if (item?.uid) byUid.set(item.uid, item);
  }
  const byTerm = new Map();
  for (const item of pool.both) {
    const k = `${item.lang}:${String(item.term || '').toLowerCase()}`;
    if (!byTerm.has(k)) byTerm.set(k, item);
  }
  let universalByUid = null;
  const getUniversalMap = () => {
    if (!universalByUid) {
      universalByUid = new Map();
      for (const u of getUniversal2000Catalog()) {
        if (u?.uid) universalByUid.set(u.uid, u);
        if (u?.exerciseId) universalByUid.set(u.exerciseId, u);
      }
    }
    return universalByUid;
  };
  const validModes = new Set(EXERCISE_MODES.map((m) => m.id));
  const sorted = [...wrongBook].sort((a, b) => (Number(b.count) || 1) - (Number(a.count) || 1));
  const out = [];
  const used = new Set();
  for (let i = 0; i < sorted.length && out.length < maxCount; i += 1) {
    const entry = sorted[i];
    if (!entry) continue;
    const modeId = validModes.has(entry.mode) ? entry.mode : 'mcq';
    const dedupKey = `${modeId}:${entry.uid || entry.term}`;
    if (used.has(dedupKey)) continue;

    // Support Universal +2,000 exercises saved to Wrong Book (`u2000_raw:...` or `u2000:...`)
    if (typeof entry.uid === 'string' && entry.uid.startsWith('u2000')) {
      const uEntry = getUniversalMap().get(entry.uid);
      if (uEntry) {
        try {
          const ex = buildUniversalExercise(uEntry, modeId, seedEntropy + i * 37);
          if (ex && ex.prompt && ex.answerDisplay) {
            used.add(dedupKey);
            out.push({ ...ex, _wrongBookKey: `${entry.mode}:${entry.uid}` });
            continue;
          }
        } catch {}
      }
    }

    const item =
      byUid.get(entry.uid) ||
      byTerm.get(`${entry.lang || 'en'}:${String(entry.term || '').toLowerCase()}`);
    if (!item) continue;
    try {
      const slot = { bankIdx: i % BANK_TARGET_PER_MODE, variant: i % 2, item };
      const ex = buildExerciseFromSlot(slot, modeId, seedEntropy + i * 37);
      if (ex && ex.prompt && ex.answerDisplay) {
        used.add(dedupKey);
        out.push({ ...ex, _wrongBookKey: `${entry.mode}:${entry.uid}` });
      }
    } catch {}
  }
  return out;
}

// ============================================================================
// CỜ TỈ PHÚ VŨ TRỤ SONG NGỮ 3D — 28-TILE BOARD, OBSTACLES, CARDS & 3,000 BANK
// ============================================================================

export const MONOPOLY_DISTRICTS = {
  rose: { id: 'rose', name: 'Mây Hồng', bar: 'from-pink-400 to-rose-500', border: 'border-pink-400/55', text: 'text-pink-200', tiles: [1, 3] },
  cyan: { id: 'cyan', name: 'Ngọc Lam', bar: 'from-cyan-400 to-sky-500', border: 'border-cyan-400/55', text: 'text-cyan-200', tiles: [5, 6] },
  mint: { id: 'mint', name: 'Bạc Hà', bar: 'from-emerald-400 to-teal-500', border: 'border-emerald-400/55', text: 'text-emerald-200', tiles: [9, 10] },
  sun: { id: 'sun', name: 'Vàng Nắng', bar: 'from-amber-300 to-orange-500', border: 'border-amber-400/55', text: 'text-amber-200', tiles: [12, 13] },
  violet: { id: 'violet', name: 'Tím Mộng', bar: 'from-violet-400 to-purple-600', border: 'border-violet-400/55', text: 'text-violet-200', tiles: [16, 17] },
  coral: { id: 'coral', name: 'San Hô', bar: 'from-orange-400 to-red-500', border: 'border-orange-400/55', text: 'text-orange-200', tiles: [19, 20] },
  ocean: { id: 'ocean', name: 'Đại Dương', bar: 'from-blue-400 to-indigo-600', border: 'border-blue-400/55', text: 'text-blue-200', tiles: [23, 24] },
  gold: { id: 'gold', name: 'Hoàng Kim', bar: 'from-yellow-300 via-amber-400 to-pink-500', border: 'border-yellow-300/70', text: 'text-yellow-200', tiles: [26, 27] }
};

export const MONOPOLY_RIVALS = [
  { id: 'mochi', name: 'Mèo Mochi', emoji: '🐱', level: 'Dễ', targetWealth: 3000, maxTurns: 16, buyChance: 0.62, upgradeChance: 0.4, solveChance: 0.65, grad: 'from-pink-400 to-rose-500', desc: 'Dễ thương, hiền lành • Hợp khởi động & săn kỳ quan' },
  { id: 'fox', name: 'Cáo Bạch Kim', emoji: '🦊', level: 'Vừa', targetWealth: 4200, maxTurns: 20, buyChance: 0.8, upgradeChance: 0.62, solveChance: 0.78, grad: 'from-cyan-400 to-indigo-500', desc: 'Nhanh trí, biết gom quận độc quyền & nâng nhà' },
  { id: 'dragon', name: 'Rồng Tỉ Phú', emoji: '🐉', level: 'Khó', targetWealth: 5600, maxTurns: 24, buyChance: 0.92, upgradeChance: 0.8, solveChance: 0.88, grad: 'from-amber-400 to-rose-600', desc: 'Cao thủ chiến thuật • Thưởng XP & Xu cực lớn!' }
];

// Exact 28-tile clockwise perimeter around an 8×8 board (0..7)
export const MONOPOLY_BOARD_TILES = [
  { id: 0, r: 0, c: 0, type: 'go', emoji: '🏁', name: 'Xuất Phát', short: 'GO +$200', desc: 'Đi qua nhận +$200 • Dừng đúng ô nhận +$300 & +1 🛡️ Khiên!' },
  { id: 1, r: 0, c: 1, type: 'property', district: 'rose', emoji: '🎡', name: 'Phố Apple', short: 'Apple', city: 'London', price: 160, baseRent: 45, buildCost: 90, mode: 'mcq', langHint: 'en' },
  { id: 2, r: 0, c: 2, type: 'chance', emoji: '🃏', name: 'Thẻ Cơ Hội', short: 'Cơ Hội', desc: 'Rút 1 lá bài phép thuật Cơ Hội bất ngờ!' },
  { id: 3, r: 0, c: 3, type: 'property', district: 'rose', emoji: '🚌', name: 'Tháp Big Ben', short: 'Big Ben', city: 'London', price: 190, baseRent: 55, buildCost: 100, mode: 'mcq', langHint: 'en' },
  { id: 4, r: 0, c: 4, type: 'obstacle', emoji: '🌩️', name: 'Bão Sấm Từ Vựng', short: 'Bão Sấm', mode: 'mcq', penalty: 90, reward: 80, moveWin: 2, moveLose: -2, desc: 'Đúng: +$80 & tiến +2 ô • Sai: -$90 & lùi 2 ô!' },
  { id: 5, r: 0, c: 5, type: 'property', district: 'cyan', emoji: '🏮', name: 'Hồ Hậu Hải', short: 'Hậu Hải', city: 'Bắc Kinh', price: 220, baseRent: 65, buildCost: 110, mode: 'write_hanzi', langHint: 'zh' },
  { id: 6, r: 0, c: 6, type: 'property', district: 'cyan', emoji: '🏯', name: 'Tử Cấm Thành', short: 'Tử Cấm', city: 'Bắc Kinh', price: 250, baseRent: 75, buildCost: 120, mode: 'write_hanzi', langHint: 'zh' },
  { id: 7, r: 0, c: 7, type: 'island', emoji: '🌀', name: 'Đảo Đọc Sách', short: 'Đảo Đọc', desc: 'Đi qua: Tham quan miễn phí • Bị phạt: Giải 1 câu đúng, dùng 🎫 hoặc trả $100 để thoát!' },

  { id: 8, r: 1, c: 7, type: 'chest', emoji: '🎁', name: 'Rương Khí Vận', short: 'Khí Vận', desc: 'Mở rương báu vật nhận xu, khiên hoặc học bổng!' },
  { id: 9, r: 2, c: 7, type: 'property', district: 'mint', emoji: '🗽', name: 'Công Viên Xanh', short: 'NY Park', city: 'New York', price: 270, baseRent: 80, buildCost: 130, mode: 'scramble', langHint: 'en' },
  { id: 10, r: 3, c: 7, type: 'property', district: 'mint', emoji: '🌉', name: 'Cầu Brooklyn', short: 'Brooklyn', city: 'New York', price: 300, baseRent: 90, buildCost: 140, mode: 'scramble', langHint: 'en' },
  { id: 11, r: 4, c: 7, type: 'obstacle', emoji: '🕸️', name: 'Đầm Lầy Ngữ Pháp', short: 'Đầm Lầy', mode: 'scramble', penalty: 100, reward: 95, skipOnLose: true, desc: 'Đúng: +$95 thoát lầy • Sai: -$100 & kẹt 1 lượt (hoặc dùng 🛡️)!' },
  { id: 12, r: 5, c: 7, type: 'property', district: 'sun', emoji: '🐼', name: 'Thung Lũng Panda', short: 'Panda', city: 'Thành Đô', price: 330, baseRent: 100, buildCost: 150, mode: 'image_guess', langHint: 'zh' },
  { id: 13, r: 6, c: 7, type: 'property', district: 'sun', emoji: '🗼', name: 'Tháp Đông Phương', short: 'Thượng Hải', price: 360, baseRent: 110, buildCost: 160, mode: 'image_guess', langHint: 'zh' },
  { id: 14, r: 7, c: 7, type: 'park', emoji: '🎡', name: 'Công Viên Báu Vật', short: 'Jackpot', desc: 'Nhận toàn bộ Quỹ Thuế Kho Báu tích lũy từ đầu ván!' },

  { id: 15, r: 7, c: 6, type: 'chance', emoji: '🃏', name: 'Thẻ Cơ Hội', short: 'Cơ Hội', desc: 'Rút 1 lá bài phép thuật Cơ Hội bất ngờ!' },
  { id: 16, r: 7, c: 5, type: 'property', district: 'violet', emoji: '🐨', name: 'Vịnh Koala', short: 'Koala', city: 'Sydney', price: 390, baseRent: 120, buildCost: 170, mode: 'translate', langHint: 'en' },
  { id: 17, r: 7, c: 4, type: 'property', district: 'violet', emoji: '🎭', name: 'Nhà Hát Sò Biển', short: 'Sydney', city: 'Sydney', price: 420, baseRent: 130, buildCost: 180, mode: 'translate', langHint: 'en' },
  { id: 18, r: 7, c: 3, type: 'obstacle', emoji: '🐉', name: 'Rồng Gác Hán Tự', short: 'Rồng Gác', mode: 'write_hanzi', penalty: 130, reward: 120, freeUpgradeOnWin: true, desc: 'Đúng: Nâng cấp miễn phí +1 cấp nhà (hoặc +$120) • Sai: -$130!' },
  { id: 19, r: 7, c: 2, type: 'property', district: 'coral', emoji: '⛰️', name: 'Sông Ly Quế Lâm', short: 'Quế Lâm', city: 'Quế Lâm', price: 450, baseRent: 140, buildCost: 190, mode: 'vi_to_build', langHint: 'zh' },
  { id: 20, r: 7, c: 1, type: 'property', district: 'coral', emoji: '🧱', name: 'Trường Thành Cổ', short: 'Vạn Lý', city: 'Bắc Kinh', price: 480, baseRent: 155, buildCost: 200, mode: 'vi_to_build', langHint: 'zh' },
  { id: 21, r: 7, c: 0, type: 'portal', emoji: '🚀', name: 'Cổng Thiên Thạch', short: 'Dịch Chuyển', mode: 'vi_to_build', desc: 'Đúng: +$120 & dịch chuyển tới Công Viên Báu Vật (ô 14) • Sai: Về Đảo Đọc Sách (ô 7)!' },

  { id: 22, r: 6, c: 0, type: 'chest', emoji: '🎁', name: 'Rương Khí Vận', short: 'Khí Vận', desc: 'Mở rương báu vật nhận xu, khiên hoặc học bổng!' },
  { id: 23, r: 5, c: 0, type: 'property', district: 'ocean', emoji: '📚', name: 'Thư Viện Sao', short: 'Thư Viện', city: 'Cambridge', price: 520, baseRent: 170, buildCost: 220, mode: 'mcq', langHint: 'both' },
  { id: 24, r: 4, c: 0, type: 'property', district: 'ocean', emoji: '🔬', name: 'Viện Khoa Học', short: 'Khoa Học', city: 'Oxford', price: 560, baseRent: 185, buildCost: 230, mode: 'translate', langHint: 'both' },
  { id: 25, r: 3, c: 0, type: 'obstacle', emoji: '☄️', name: 'Mưa Thiên Thạch', short: 'Thiên Thạch', mode: 'translate', penalty: 160, reward: 160, shieldOnWin: true, desc: 'Đúng: +$160 & +1 🛡️ Khiên • Sai: -$160 vào Quỹ Kho Báu!' },
  { id: 26, r: 2, c: 0, type: 'property', district: 'gold', emoji: '🌙', name: 'Thành Phố Trăng', short: 'Mặt Trăng', city: 'Vũ Trụ', price: 620, baseRent: 215, buildCost: 260, mode: 'vi_to_build', langHint: 'both' },
  { id: 27, r: 1, c: 0, type: 'property', district: 'gold', emoji: '👑', name: 'Cung Điện Ngân Hà', short: 'Ngân Hà', city: 'Vũ Trụ', price: 700, baseRent: 250, buildCost: 300, mode: 'vi_to_build', langHint: 'both' }
];

export const MONOPOLY_CARDS = [
  // 6 Chance cards
  { id: 'c_rocket', deck: 'chance', emoji: '🚀', title: 'Đôi Cánh Tên Lửa', text: 'Nhận ngay +$150 & tặng thêm 1 🎲 Xúc Xắc Ma Thuật!', effect: 'cash_and_dice', cash: 150 },
  { id: 'c_rain', deck: 'chance', emoji: '🌠', title: 'Cơn Mưa Sao Băng', text: 'Nhặt được kho báu rơi từ vũ trụ: +$180!', effect: 'cash', cash: 180 },
  { id: 'c_tax', deck: 'chance', emoji: '💸', title: 'Thuế Thiên Hà', text: 'Đóng góp -$110 vào Quỹ Công Viên Báu Vật.', effect: 'tax', cash: -110 },
  { id: 'c_jump_go', deck: 'chance', emoji: '🏁', title: 'Tàu Tốc Hành Về GO', text: 'Bay thẳng tới ô Xuất Phát (GO) và nhận +$250!', effect: 'goto_go', cash: 250 },
  { id: 'c_shield', deck: 'chance', emoji: '🛡️', title: 'Áo Giáp Ánh Sáng', text: 'Nhận 1 🛡️ Khiên Miễn Thuê (chặn tiền thuê hoặc bẫy)!', effect: 'shield', cash: 40 },
  { id: 'c_push_rival', deck: 'chance', emoji: '🌪️', title: 'Cơn Lốc Gió Ngược', text: 'Thổi đối thủ lùi lại 3 ô & thưởng +$70!', effect: 'push_rival', cash: 70 },
  // 6 Chest cards
  { id: 'k_scholar', deck: 'chest', emoji: '🎓', title: 'Học Bổng Song Ngữ', text: 'Xuất sắc Anh–Trung! Học viện trao +$220!', effect: 'cash', cash: 220 },
  { id: 'k_duel_fee', deck: 'chest', emoji: '🤝', title: 'Phí Bản Quyền Từ Điển', text: 'Đối thủ trả bạn +$120 tiền bản quyền tri thức!', effect: 'steal', cash: 120 },
  { id: 'k_pass', deck: 'chest', emoji: '🎫', title: 'Thẻ VIP Miễn Phạt', text: 'Nhận 1 🎫 Thẻ Thoát Đảo & +$60!', effect: 'pass', cash: 60 },
  { id: 'k_festival', deck: 'chest', emoji: '🎉', title: 'Lễ Hội Du Lịch', text: 'Mỗi ô đất bạn đang sở hữu sinh lời +$55!', effect: 'per_property', cash: 55 },
  { id: 'k_upgrade', deck: 'chest', emoji: '🏗️', title: 'Quỹ Xây Dựng Kỳ Quan', text: 'Tự động nâng cấp miễn phí +1 cấp cho 1 ô đất (hoặc +$130)!', effect: 'free_upgrade', cash: 130 },
  { id: 'k_repair', deck: 'chest', emoji: '🔧', title: 'Bảo Trì Công Trình', text: 'Đóng -$30 cho mỗi cấp nhà đã xây vào Quỹ Kho Báu.', effect: 'repair', cash: -30 }
];

export function hasMonopolyDistrict(ownership, ownerId, districtId) {
  const dist = MONOPOLY_DISTRICTS[districtId];
  if (!dist || !ownership) return false;
  return dist.tiles.every((tId) => ownership[tId]?.owner === ownerId);
}

export function computeMonopolyRent(tile, level = 0, hasDistrict = false) {
  if (!tile || tile.type !== 'property') return 0;
  const mults = [1, 2, 3.8, 6.5];
  const lvMult = mults[Math.max(0, Math.min(3, Number(level) || 0))];
  const base = Math.round((tile.baseRent || 50) * lvMult);
  return hasDistrict ? base * 2 : base;
}

export function computeMonopolyNetWorth(cash = 0, ownership = {}, ownerId = 'player') {
  let assetVal = 0;
  for (const tile of MONOPOLY_BOARD_TILES) {
    if (tile.type !== 'property') continue;
    const own = ownership?.[tile.id];
    if (own?.owner === ownerId) {
      assetVal += (tile.price || 0) + (Number(own.level) || 0) * (tile.buildCost || 0);
    }
  }
  return Math.round((Number(cash) || 0) + assetVal);
}

const MONOPOLY_CATALOG_CACHE = new Map();

/**
 * Builds an exact 3,000-slot unique bilingual catalog dedicated to Cờ Tỉ Phú 3D
 * (500 unique slots from each of the 6 verified exercise modes).
 */
export function buildMonopolyCatalog(langFilter = 'both') {
  const safeLang = ['both', 'en', 'zh'].includes(langFilter) ? langFilter : 'both';
  if (MONOPOLY_CATALOG_CACHE.has(safeLang)) return MONOPOLY_CATALOG_CACHE.get(safeLang);
  const perMode = Math.floor(BANK_TARGET_PER_MODE / EXERCISE_MODES.length); // 500
  const entries = [];
  let seq = 0;
  for (const m of EXERCISE_MODES) {
    const cat = buildModeCatalog(m.id, safeLang);
    for (let i = 0; i < perMode && i < cat.length; i += 1) {
      const slot = cat[i];
      entries.push({
        monopolyIdx: seq,
        mode: m.id,
        key: `monopoly:${m.id}:${slot.item.lang}:${slot.bankIdx}:v${slot.variant}`,
        slot
      });
      seq += 1;
    }
  }
  MONOPOLY_CATALOG_CACHE.set(safeLang, entries);
  return entries;
}

/**
 * Draws one unseen exercise from the dedicated 3,000-slot Monopoly bank, preferring
 * the tile's thematic mode & matching player tier before smoothly expanding.
 */
export function getNextMonopolyExercise({
  preferredMode = 'mcq',
  langFilter = 'both',
  tier = 1,
  seenIds = [],
  sessionSalt = Date.now(),
  sourceBucket = 'game_monopoly'
} = {}) {
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const isValidMode = EXERCISE_MODES.some((m) => m.id === preferredMode);
  const effectiveMode = isValidMode ? preferredMode : 'mcq';

  // Alternate cleanly with the dedicated 100-exercise Universal Monopoly slice
  if (sourceBucket && hashStr(`mono_u:${sessionSalt}`) % 2 === 0) {
    const uEntries = getUniversal2000BucketEntries(sourceBucket).filter(
      (e) => (langFilter === 'both' || e.lang === langFilter) && !seenSet.has(e.exerciseId)
    );
    if (uEntries.length > 0) {
      const picked = getUniversal2000Batch({
        bucketId: sourceBucket,
        mode: effectiveMode,
        langFilter,
        tier,
        count: 1,
        seenIds: [...seenSet],
        sessionSalt: sessionSalt + 73
      })[0];
      if (picked) return picked;
    }
  }

  const catalog = buildMonopolyCatalog(langFilter);
  const rng = mulberry32(hashStr(`mono:${preferredMode}:${langFilter}:${tier}:${sessionSalt}`));

  const unseen = catalog.filter((e) => !seenSet.has(e.key));
  const pool = unseen.length > 0 ? unseen : catalog;
  const modeTier = isValidMode
    ? pool.filter((e) => e.mode === preferredMode && Math.abs((e.slot.item.tier || 1) - tier) <= 1)
    : [];
  const modeOnly = isValidMode ? pool.filter((e) => e.mode === preferredMode) : [];
  const tierOnly = pool.filter((e) => Math.abs((e.slot.item.tier || 1) - tier) <= 1);
  const chosenPool = modeTier.length > 0 ? modeTier : modeOnly.length > 0 ? modeOnly : tierOnly.length > 0 ? tierOnly : pool;
  const pick = chosenPool[Math.floor(rng() * chosenPool.length)] || catalog[0];
  const built = buildExerciseFromSlot(pick.slot, pick.mode, sessionSalt + pick.monopolyIdx * 17);
  return {
    ...built,
    exerciseId: pick.key,
    bankIdx: pick.monopolyIdx
  };
}

/**
 * Draws a non-repeating batch of bilingual exercises from the +2,000 Mẫu Giáo -> Tiến Sĩ catalog.
 */
export function getNextAcademic2000Batch({
  academicLevel = 1,
  langFilter = 'both',
  modeFilter = 'all',
  count = 10,
  seenIds = [],
  sessionSalt = Date.now()
} = {}) {
  const safeLevel = Math.max(1, Math.min(8, Number(academicLevel) || 1));
  const catalog = buildAcademic2000Catalog();
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const levelPool = catalog.filter((entry) => {
    if (entry.academicLevel !== safeLevel) return false;
    if (langFilter !== 'both' && entry.lang !== langFilter) return false;
    if (modeFilter !== 'all' && entry.mode !== modeFilter) return false;
    return true;
  });

  const basePool = levelPool.length > 0 ? levelPool : catalog.filter((e) => e.academicLevel === safeLevel);
  const unseen = basePool.filter((e) => !seenSet.has(e.exerciseId));
  const sourcePool = unseen.length >= count ? unseen : [...unseen, ...basePool.filter((e) => seenSet.has(e.exerciseId))];
  const rng = mulberry32(hashStr(`acad2000:${safeLevel}:${langFilter}:${modeFilter}:${sessionSalt}`));
  const shuffled = shuffleWithRng(sourcePool, rng).slice(0, count);

  return shuffled.map((entry, idx) => {
    const slot = { bankIdx: entry.globalIdx + 10000, variant: entry.variant, item: entry.item };
    const built = buildExerciseFromSlot(slot, entry.mode, sessionSalt + idx * 31 + entry.globalIdx);
    const levelLabel = `${entry.academicMeta?.emoji || '🎓'} ${entry.academicMeta?.name || `Cấp ${safeLevel}`}`;
    return {
      ...built,
      exerciseId: entry.exerciseId,
      bankDisplayIdx: entry.globalIdx + 1,
      bankTotal: ACADEMIC_2000_TOTAL,
      academicLevel: entry.academicLevel,
      academicMeta: entry.academicMeta,
      badge: `${levelLabel} • ${built.badge || 'Bài Tập'}`
    };
  });
}
