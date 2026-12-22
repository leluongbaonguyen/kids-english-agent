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
import { getVocabIconUrl } from '../constants/vocabIcons.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { getSemanticFluentEmoji } from '../constants/vocabSemanticIcons.js';
import {
  CHINESE_DICTIONARY_DATABASE,
  segmentChineseSentence
} from '../constants/chineseDictionaryDatabase.js';
import {
  ACADEMIC_LEVEL_LADDER,
  ACADEMIC_2000_PER_TIER,
  ACADEMIC_2000_TOTAL,
  buildAcademic2000Catalog,
  getAcademic2000Summary,
  hasAuthenticVisual
} from '../constants/bilingual2000ArenaBank.js';

export {
  ACADEMIC_LEVEL_LADDER,
  ACADEMIC_2000_PER_TIER,
  ACADEMIC_2000_TOTAL,
  buildAcademic2000Catalog,
  getAcademic2000Summary,
  hasAuthenticVisual
};

export const BANK_TARGET_PER_MODE = 3000;
export const STAGES_PER_TIER = 5;
export const TOTAL_STAGES = 8 * STAGES_PER_TIER; // 40 locked stages
export const STAGE_PASS_PCT = 75;
export const BOSS_PASS_PCT = 80;

export const ARENA_TIERS = [
  {
    tier: 1,
    code: 'T1',
    name: 'Khởi Nguyên',
    rankTitle: 'Tân Binh Tri Thức',
    subtitle: 'Cơ bản • A0–A1 • HSK 1',
    emoji: '🌱',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    questionsPerStage: 6,
    xpPerCorrect: 15,
    stageBonusXp: 60,
    mazeSize: 5
  },
  {
    tier: 2,
    code: 'T2',
    name: 'Tập Sự',
    rankTitle: 'Học Giả Tập Sự',
    subtitle: 'Sơ cấp • A1–A2 • HSK 2',
    emoji: '⭐',
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/45',
    questionsPerStage: 7,
    xpPerCorrect: 20,
    stageBonusXp: 90,
    mazeSize: 5
  },
  {
    tier: 3,
    code: 'T3',
    name: 'Chiến Binh',
    rankTitle: 'Chiến Binh Song Ngữ',
    subtitle: 'Trung cấp 1 • A2–B1 • HSK 3',
    emoji: '🔥',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    questionsPerStage: 8,
    xpPerCorrect: 25,
    stageBonusXp: 130,
    mazeSize: 6
  },
  {
    tier: 4,
    code: 'T4',
    name: 'Học Giả',
    rankTitle: 'Học Giả Tinh Anh',
    subtitle: 'Trung cấp 2 • B1 • HSK 4',
    emoji: '💎',
    gradient: 'from-cyan-400 via-indigo-500 to-purple-600',
    badgeCls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/45',
    questionsPerStage: 8,
    xpPerCorrect: 32,
    stageBonusXp: 180,
    mazeSize: 6
  },
  {
    tier: 5,
    code: 'T5',
    name: 'Cao Thủ',
    rankTitle: 'Cao Thủ Ngôn Ngữ',
    subtitle: 'Nâng cao • B2 • HSK 5',
    emoji: '👑',
    gradient: 'from-fuchsia-500 via-purple-600 to-pink-500',
    badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    questionsPerStage: 9,
    xpPerCorrect: 40,
    stageBonusXp: 240,
    mazeSize: 7
  },
  {
    tier: 6,
    code: 'T6',
    name: 'Đại Sư',
    rankTitle: 'Đại Sư Trí Tuệ',
    subtitle: 'Chuyên sâu • C1 • HSK 6',
    emoji: '🚀',
    gradient: 'from-violet-500 via-fuchsia-600 to-rose-500',
    badgeCls: 'bg-violet-500/20 text-violet-200 border-violet-400/45',
    questionsPerStage: 10,
    xpPerCorrect: 50,
    stageBonusXp: 320,
    mazeSize: 7
  },
  {
    tier: 7,
    code: 'T7',
    name: 'Huyền Thoại',
    rankTitle: 'Huyền Thoại Song Ngữ',
    subtitle: 'Thần đồng • C1–C2 • HSK 7–8',
    emoji: '🌌',
    gradient: 'from-pink-500 via-rose-500 to-amber-400',
    badgeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    questionsPerStage: 10,
    xpPerCorrect: 65,
    stageBonusXp: 420,
    mazeSize: 8
  },
  {
    tier: 8,
    code: 'T8',
    name: 'Siêu Cấp Vũ Trụ',
    rankTitle: 'Bá Chủ Vũ Trụ Song Ngữ',
    subtitle: 'Cosmic Grandmaster • C2 • HSK 9',
    emoji: '👑✨',
    gradient: 'from-amber-300 via-pink-500 to-cyan-400',
    badgeCls: 'bg-amber-400/25 text-amber-100 border-amber-300/60',
    questionsPerStage: 12,
    xpPerCorrect: 85,
    stageBonusXp: 600,
    mazeSize: 9
  }
];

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
    name: 'Khủng Long Chạy Vũ Trụ',
    shortName: 'Khủng Long',
    emoji: '🦖',
    desc: 'Nhảy vượt xương rồng, cúi né chim bay & giải bài tập mỗi 200m để tiến hóa Khủng Long 4 cấp!',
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
  { id: 'tier_8', emoji: '🌌', title: 'Siêu Cấp Vũ Trụ', desc: 'Mở khóa Cấp 8 (Siêu Cấp Vũ Trụ)', check: (s) => s.highestTier >= 8 },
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
  const tierObj = ARENA_TIERS.find((t) => t.tier === Math.max(1, Math.min(8, Number(highestTier) || 1))) || ARENA_TIERS[0];
  if (xp >= 15000 && highestTier >= 8) return '👑✨ Bá Chủ Vũ Trụ Song Ngữ';
  return `${tierObj.emoji} ${tierObj.rankTitle}`;
}

// ============================================================================
// UNIFIED BILINGUAL CORPUS INDEX (1,500 EN + 2,330 ZH = 3,830 VERIFIED ITEMS)
// ============================================================================

let cachedPool = null;

function mapEnglishLevelToTier(item, idx) {
  const lv = String(item.level || 'L1').toUpperCase();
  const wordLen = String(item.word || '').trim().length;
  const sentLen = String(item.example || '').split(/\s+/).length;
  if (lv === 'L1' || lv === 'COLOR' || lv === 'NUM') return wordLen >= 7 ? 2 : 1;
  if (lv === 'L2' || lv === 'BIO') return wordLen >= 8 ? 3 : 2;
  if (lv === 'L3') return sentLen >= 9 ? 4 : 3;
  if (lv === 'L4') return sentLen >= 10 ? 5 : 4;
  if (lv === 'L5') return sentLen >= 11 ? 6 : 5;
  if (lv === 'L6') return sentLen >= 11 || wordLen >= 10 ? 7 : 6;
  // ENC (World Encyclopedia): spread across Tiers 6, 7, 8 by complexity
  if (lv === 'ENC') {
    if (wordLen >= 11 || sentLen >= 12 || idx % 3 === 0) return 8;
    if (wordLen >= 8 || idx % 2 === 0) return 7;
    return 6;
  }
  return Math.max(1, Math.min(8, (idx % 8) + 1));
}

function mapChineseHskToTier(item) {
  const hsk = Number(item.hsk) || 1;
  const strokes = Number(item.strokes) || 8;
  const chars = Number(item.charCount) || String(item.hanziClean || item.hanzi || '').length || 1;
  if (hsk <= 1) return 1;
  if (hsk === 2) return 2;
  if (hsk === 3) return chars >= 3 ? 4 : 3;
  if (hsk === 4) return strokes >= 26 ? 5 : 4;
  if (hsk === 5) return strokes >= 28 || chars >= 4 ? 6 : 5;
  // HSK 6: spread into Tiers 6, 7, 8 by character count & stroke complexity
  if (chars >= 4 || strokes >= 34) return 8;
  if (strokes >= 24 || chars >= 3) return 7;
  return 6;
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
      subPhonetic: String(it.hanViet || '').trim(),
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

  // Interleave EN and ZH cleanly for balanced bilingual progression
  const bothItems = [];
  const maxLen = Math.max(enItems.length, zhItems.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < enItems.length) bothItems.push(enItems[i]);
    if (i < zhItems.length) bothItems.push(zhItems[i]);
  }

  cachedPool = { en: enItems, zh: zhItems, both: bothItems };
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

function pickDistinctDistractors(target, sameLangPool, count, rng, keyFn) {
  const targetKey = String(keyFn(target) || '').toLowerCase().trim();
  const targetTermKey = normCompareKey(target.term);
  const targetMeanKey = normCompareKey(target.meaning);
  const seenKeys = new Set([targetKey]);
  const seenTerms = new Set([targetTermKey]);
  const seenMeans = new Set([targetMeanKey]);
  const picked = [];

  const acceptCandidate = (cand) => {
    if (!cand || cand.uid === target.uid) return false;
    const k = String(keyFn(cand) || '').toLowerCase().trim();
    const tK = normCompareKey(cand.term);
    const mK = normCompareKey(cand.meaning);
    if (!k || seenKeys.has(k) || seenTerms.has(tK) || seenMeans.has(mK)) return false;
    seenKeys.add(k);
    if (tK) seenTerms.add(tK);
    if (mK) seenMeans.add(mK);
    picked.push(cand);
    return true;
  };

  // Prefer same topic or adjacent tier first so distractors feel realistic & age-appropriate
  const sameTierPreferred = sameLangPool.filter(
    (x) => x.uid !== target.uid && Math.abs(x.tier - target.tier) <= 1
  );
  const candidates = sameTierPreferred.length >= count * 5 ? sameTierPreferred : sameLangPool;

  let attempts = 0;
  while (picked.length < count && attempts < 180) {
    attempts += 1;
    const cand = candidates[Math.floor(rng() * candidates.length)];
    acceptCandidate(cand);
  }

  // Fallback linear scan if random probing didn't fill all slots
  if (picked.length < count) {
    for (const cand of sameLangPool) {
      if (picked.length >= count) break;
      acceptCandidate(cand);
    }
  }
  return picked;
}

const zhWordSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity: 'word' })
    : null;

function balanceMergeTokens(tokens, maxTiles = 7, joiner = '') {
  const segs = tokens.map((s) => String(s || '').trim()).filter(Boolean);
  // Repeatedly merge the shortest adjacent pair so every tile stays evenly balanced (never 1 giant tail tile!)
  while (segs.length > maxTiles) {
    let bestIdx = 0;
    let bestLen = Infinity;
    for (let i = 0; i < segs.length - 1; i += 1) {
      const len = Array.from(segs[i]).length + Array.from(segs[i + 1]).length;
      if (len < bestLen) {
        bestLen = len;
        bestIdx = i;
      }
    }
    segs[bestIdx] = `${segs[bestIdx]}${joiner}${segs[bestIdx + 1]}`;
    segs.splice(bestIdx + 1, 1);
  }
  return segs;
}

function tokenizeSentenceForScramble(item) {
  if (item.lang === 'zh') {
    const clean = String(item.sentence || '')
      .replace(/[，。！？、；：""''（）《》,.!?;:()…—\-\s]/g, '')
      .trim();
    const expectedChars = Array.from(clean);
    let segs = [];

    // 1. Prefer built-in Intl.Segmenter('zh') for natural word boundaries without dropping ANY character
    if (zhWordSegmenter && expectedChars.length >= 2) {
      try {
        const parts = Array.from(zhWordSegmenter.segment(clean))
          .map((s) => String(s?.segment || '').trim())
          .filter(Boolean);
        if (parts.length >= 2 && parts.join('') === clean) {
          segs = parts;
        }
      } catch {}
    }

    // 2. Fallback to dictionary segmenter using `.surface` ONLY when zero characters are dropped
    if (segs.length < 2) {
      try {
        const tokens = segmentChineseSentence(clean);
        if (Array.isArray(tokens) && tokens.length >= 2) {
          const surfaces = tokens
            .map((t) => (typeof t === 'string' ? t : t?.surface || t?.hanzi || t?.text || ''))
            .map((s) => String(s).trim())
            .filter(Boolean);
          if (surfaces.length >= 2 && surfaces.join('') === clean) {
            segs = surfaces;
          }
        }
      } catch {}
    }

    // 3. Guaranteed lossless character-group fallback
    if (segs.length < 2) {
      if (expectedChars.length <= 6) {
        segs = expectedChars;
      } else {
        for (let i = 0; i < expectedChars.length; i += 2) {
          segs.push(expectedChars.slice(i, i + 2).join(''));
        }
      }
    }

    const balanced = balanceMergeTokens(segs, 7, '');
    return balanced.length >= 2 ? balanced : Array.from(String(item.term || ''));
  }

  // English sentence tokenization (balanced merge for long sentences)
  const cleanEn = String(item.sentence || '')
    .replace(/[.!?;:,"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleanEn.split(' ').filter(Boolean);
  const balancedEn = balanceMergeTokens(words, 8, ' ');
  return balancedEn.length >= 2 ? balancedEn : [String(item.term || ''), 'is', 'here'].filter(Boolean);
}

function buildClozeSentence(item) {
  const sent = String(item.sentence || '');
  const escaped = item.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = item.lang === 'zh' ? new RegExp(escaped) : new RegExp(`\\b${escaped}\\b`, 'i');
  if (re.test(sent)) {
    return sent.replace(re, '______');
  }
  return null;
}

/**
 * Generates one rich, verified interactive exercise object from a catalog slot.
 */
function buildAuthenticStructure(item, tokens) {
  if (item.lang === 'zh') {
    const sent = String(item.sentence || '');
    let pattern = 'Chủ ngữ + Trạng ngữ + Động từ + Tân ngữ';
    if (/被/.test(sent)) pattern = 'Câu bị động chữ 被 (Chủ thể + 被 + Tác nhân + Động từ)';
    else if (/把/.test(sent)) pattern = 'Câu chữ 把 (Chủ ngữ + 把 + Tân ngữ + Động từ + Kết quả)';
    else if (/虽然.*但是|虽然.*却/.test(sent)) pattern = 'Câu phức nhượng bộ (虽然…但是/却… — Tuy… nhưng…)';
    else if (/因为.*所以/.test(sent)) pattern = 'Câu phức nhân quả (因为…所以… — Vì… nên…)';
    else if (/如果.*就/.test(sent)) pattern = 'Câu điều kiện (如果…就… — Nếu… thì…)';
    else if (/是/.test(sent) && !/是不是/.test(sent)) pattern = 'Câu phán đoán chữ 是 (A + 是 + B)';
    else if (/在.*里|在.*上|在.*下|正在/.test(sent)) pattern = 'Cụm vị trí / Tiếp diễn với 在 (Chủ ngữ + 在 + …)';
    else if (/很|非常|太.*了/.test(sent)) pattern = 'Câu vị ngữ tính từ (Chủ ngữ + 很/非常 + Tính từ)';
    else if (/Thành ngữ|Tục ngữ/.test(item.pos)) pattern = 'Thành ngữ / Ngữ cố định cô đọng (4 chữ / Quán dụng ngữ)';

    const extraUsage = item.raw?.usageNote
      ? ` • ${String(item.raw.usageNote).replace(/^💡\s*/, '').slice(0, 120)}`
      : '';
    const structureTip = `${pattern} • Từ khóa "${item.term}" (${item.pos}${item.hanViet ? `, Hán–Việt: ${item.hanViet}` : ''}${item.radical ? `, Bộ: ${item.radical.split('(')[0].trim()}` : ''})${extraUsage}`;

    const breakdown = Array.isArray(item.wordBreakdown) && item.wordBreakdown.length
      ? item.wordBreakdown
      : Array.isArray(item.raw?.wordBreakdown) && item.raw.wordBreakdown.length
        ? item.raw.wordBreakdown
        : null;

    const keywordChips = breakdown
      ? breakdown.slice(0, 6).map((b) => ({
          label: b.char || b.hanzi || b,
          note: [b.pinyin, b.hanViet ? `HV:${b.hanViet}` : '', b.meaning || ''].filter(Boolean).join(' • ') || 'Ký tự Hán'
        }))
      : Array.from(item.term).map((ch, i) => ({
          label: ch,
          note: `Tự tố #${i + 1}${item.hanViet ? ` (${item.hanViet.split(/\s+/)[i] || ''})` : ''}`
        }));

    return { structureTip, keywordChips };
  }

  // English grammatical pattern analysis
  const sent = String(item.sentence || '').trim();
  const termLow = String(item.term || '').toLowerCase();
  const posLow = String(item.pos || '').toLowerCase();
  let pattern = 'Subject + Verb + Object / Complement';
  if (/Cụm từ|Idiom/i.test(item.pos)) {
    pattern = `Thành ngữ / Cụm cố định ("${item.term}" dùng nguyên cụm)`;
  } else if (/^(Look|Tell|Use|Finish|Think|Keep|Remember|Practice|Compare|Describe|Explain|Observe|Predict|Create)\b/i.test(sent)) {
    pattern = 'Câu mệnh lệnh / Khuyên bảo (Imperative: V(nguyên thể) + Object)';
  } else if (/\b(can|could|will|would|should|must|may|might)\b/i.test(sent)) {
    pattern = 'Động từ khuyết thiếu (Subject + Modal + V-inf)';
  } else if (/\b(am|is|are|was|were)\b/i.test(sent)) {
    pattern = posLow.includes('tính từ')
      ? 'Mô tả tính chất với "to be" (Subject + be + Adjective)'
      : 'Câu định danh / trạng thái (Subject + be + Complement)';
  } else if (/^Tính từ/i.test(item.pos)) {
    pattern = 'Tính từ bổ nghĩa đứng trước Danh từ hoặc sau "to be" (Adj + Noun / be + Adj)';
  } else if (/^Động từ/i.test(item.pos)) {
    pattern = 'Câu hành động (Subject + Action Verb + Object/Adverbial)';
  } else if (/^Số/i.test(item.pos)) {
    pattern = 'Số từ / Số thứ tự đứng trước Danh từ đếm được (Number + Noun)';
  }

  const structureTip = `${pattern} • Từ khóa "${item.term}" (${item.pos}${item.phonetic ? `, ${item.phonetic}` : ''}${item.subPhonetic ? ` • Đọc: ${item.subPhonetic}` : ''}).`;

  const ARTICLES = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'your', 'our', 'their', 'his', 'her']);
  const PREPS = new Set(['in', 'on', 'at', 'to', 'for', 'of', 'with', 'from', 'by', 'near', 'under', 'after', 'before', 'into', 'over', 'through']);
  const LINKERS = new Set(['and', 'or', 'but', 'because', 'if', 'when', 'while', 'than']);
  const MODALS_BE = new Set(['is', 'are', 'am', 'was', 'were', 'can', 'will', 'must', 'should', 'have', 'has', 'do', 'does']);

  const keywordChips = tokens.slice(0, 6).map((w, i) => {
    const cleanW = String(w).replace(/[^A-Za-z0-9'-]/g, '').toLowerCase();
    let note = i === 0 ? 'Mở câu / Chủ ngữ' : `Thành phần #${i + 1}`;
    if (cleanW && termLow.split(/\s+/).includes(cleanW)) {
      note = `🎯 Từ khóa (${item.pos})`;
    } else if (ARTICLES.has(cleanW)) {
      note = 'Mạo từ / Từ hạn định';
    } else if (PREPS.has(cleanW)) {
      note = 'Giới từ nối';
    } else if (LINKERS.has(cleanW)) {
      note = 'Liên từ nối mệnh đề';
    } else if (MODALS_BE.has(cleanW)) {
      note = 'Trợ ĐT / Động từ to be';
    }
    return { label: w, note };
  });

  return { structureTip, keywordChips };
}

/**
 * Transforms any Arena catalog slot into a runnable interactive question object
 * supporting all 6 exercise modes + rich bilingual metadata.
 */
export function buildExerciseFromSlot(slot, mode = 'mcq', seedEntropy = 0) {
  const { bankIdx, variant, item } = slot;
  const pool = getNormalizedBilingualPool();
  const sameLangPool = item.lang === 'zh' ? pool.zh : pool.en;
  const exerciseId = `${mode}:${item.lang}:${bankIdx}:v${variant}`;
  const rng = mulberry32(hashStr(`${exerciseId}:${seedEntropy}`));

  const termChars = Array.from(item.term || '');
  const letterHint =
    termChars.length <= 2
      ? `${termChars[0] || ''}${' _'.repeat(Math.max(0, termChars.length - 1))}`
      : `${termChars[0]}${' _'.repeat(Math.min(6, termChars.length - 2))} ${termChars[termChars.length - 1]} (${termChars.length} ký tự)`;

  const baseTokens = tokenizeSentenceForScramble(item);
  const { structureTip, keywordChips } = buildAuthenticStructure(item, baseTokens);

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
    meaning: item.meaning,
    pos: item.pos,
    topic: item.topic,
    sentence: item.sentence,
    sentencePhonetic: item.sentencePhonetic,
    sentenceVi: item.sentenceVi,
    emoji: item.emoji,
    icon3dUrl: item.icon3dUrl,
    colorHex: item.colorHex || '',
    strokes: item.strokes,
    radical: item.radical,
    hanViet: item.hanViet,
    charCount: termChars.length,
    letterHint,
    structureTip,
    keywordChips
  };

  // 1. MCQ (variant 0: Term -> Meaning; variant 1: Cloze Sentence or Meaning -> Term)
  if (mode === 'mcq') {
    const cloze = variant === 1 ? buildClozeSentence(item) : null;
    if (cloze) {
      const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term);
      const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
        id: o.uid,
        label: o.term,
        sub: o.phonetic,
        isCorrect: o.uid === item.uid
      }));
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: '🎯 Điền từ đúng vào câu',
        prompt: cloze,
        promptSub: `Nghĩa câu: "${item.sentenceVi}"`,
        audioText: item.sentence,
        options,
        answerDisplay: `${item.term} (${item.phonetic}) — ${item.meaning}`
      };
    }

    if (variant === 1) {
      const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term);
      const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
        id: o.uid,
        label: o.term,
        sub: o.phonetic,
        isCorrect: o.uid === item.uid
      }));
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: item.lang === 'zh' ? '🎯 Chọn đúng Chữ Hán' : '🎯 Chọn đúng từ Tiếng Anh',
        prompt: item.meaning,
        promptSub: item.hanViet ? `Hán–Việt: ${item.hanViet} • ${item.pos}` : item.pos,
        audioText: item.term,
        options,
        answerDisplay: `${item.term} (${item.phonetic})`
      };
    }

    const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.meaning);
    const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
      id: o.uid,
      label: o.meaning,
      sub: o.pos,
      isCorrect: o.uid === item.uid
    }));
    return {
      ...baseMeta,
      interaction: 'choice',
      badge: '🎯 Chọn đáp án đúng',
      prompt: item.term,
      promptSub: item.phonetic + (item.hanViet ? ` • Hán–Việt: ${item.hanViet}` : ''),
      audioText: item.term,
      options,
      answerDisplay: item.meaning
    };
  }

  // 2. TRANSLATE (Pick the most accurate Vietnamese translation of a real sentence)
  if (mode === 'translate') {
    const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.sentenceVi);
    if (variant === 1) {
      // Reverse: Vietnamese sentence -> pick exact EN/ZH sentence
      const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
        id: o.uid,
        label: o.sentence,
        sub: o.sentencePhonetic || o.term,
        isCorrect: o.uid === item.uid
      }));
      return {
        ...baseMeta,
        interaction: 'choice',
        badge: item.lang === 'zh' ? '🌐 Chọn câu Tiếng Trung dịch đúng nhất' : '🌐 Chọn câu Tiếng Anh dịch đúng nhất',
        prompt: item.sentenceVi,
        promptSub: `Từ khóa trọng tâm: ${item.meaning}`,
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
      badge: '🌐 Dịch nghĩa đúng nhất của câu',
      prompt: item.sentence,
      promptSub: item.sentencePhonetic || `${item.term} (${item.phonetic})`,
      audioText: item.sentence,
      options,
      answerDisplay: item.sentenceVi
    };
  }

  // 3. SCRAMBLE (Order shuffled words / Chinese chunks into a complete sentence)
  if (mode === 'scramble') {
    const tokens = tokenizeSentenceForScramble(item);
    let shuffled = shuffleWithRng(
      tokens.map((t, i) => ({ id: `t_${i}`, text: t })),
      rng
    );
    // Guarantee shuffled order isn't already identical to answer when >= 2 distinct tokens
    if (shuffled.length >= 2 && shuffled.every((x, idx) => x.text === tokens[idx])) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: item.lang === 'zh' ? '🧩 Sắp xếp cụm Hán tự thành câu chuẩn' : '🧩 Sắp xếp từ thành câu Tiếng Anh chuẩn',
      prompt: `Sắp xếp thành câu có nghĩa: "${item.sentenceVi}"`,
      promptSub: item.sentencePhonetic ? `Gợi ý Pinyin: ${item.sentencePhonetic}` : `Từ trọng tâm: ${item.term} (${item.phonetic})`,
      audioText: item.sentence,
      targetTokens: tokens,
      shuffledTiles: shuffled,
      joiner: item.lang === 'zh' ? '' : ' ',
      answerDisplay: tokens.join(item.lang === 'zh' ? '' : ' ')
    };
  }

  // 4. VI_TO_BUILD (Read Vietnamese prompt -> build complete EN or ZH sentence + 2 distractor tiles for higher tiers!)
  if (mode === 'vi_to_build') {
    const tokens = tokenizeSentenceForScramble(item);
    const extraCount = item.tier >= 4 ? 2 : item.tier >= 2 ? 1 : 0;
    const distractorItems = extraCount > 0 ? pickDistinctDistractors(item, sameLangPool, extraCount, rng, (x) => x.term) : [];
    const extraTiles = distractorItems
      .map((d, idx) => ({ id: `x_${idx}`, text: d.term, isDecoy: true }))
      .filter((x) => !tokens.includes(x.text));

    const allTiles = shuffleWithRng(
      [...tokens.map((t, i) => ({ id: `t_${i}`, text: t, isDecoy: false })), ...extraTiles],
      rng
    );
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: item.lang === 'zh' ? '⚡ Đề Tiếng Việt → Ghép Câu Tiếng Trung' : '⚡ Đề Tiếng Việt → Ghép Câu Tiếng Anh',
      prompt: item.sentenceVi,
      promptSub:
        extraTiles.length > 0
          ? `Ghép câu hoàn chỉnh (cẩn thận có ${extraTiles.length} từ gây nhiễu!)`
          : 'Chọn lần lượt từng mảnh để ghép câu hoàn chỉnh',
      audioText: item.sentence,
      targetTokens: tokens,
      shuffledTiles: allTiles,
      joiner: item.lang === 'zh' ? '' : ' ',
      answerDisplay: tokens.join(item.lang === 'zh' ? '' : ' ')
    };
  }

  // 5. WRITE_HANZI (ZH: write/compose exact Hanzi characters + stroke/radical cue; EN: spell word cleanly)
  if (mode === 'write_hanzi') {
    if (item.lang === 'zh') {
      const targetChars = Array.from(item.term).filter((c) => c.trim().length > 0);
      const dists = pickDistinctDistractors(item, sameLangPool, 4, rng, (x) => x.term);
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
        promptSub: `Pinyin: ${item.phonetic}${item.hanViet ? ` • Hán–Việt: ${item.hanViet}` : ''}${item.strokes ? ` • ${item.strokes} nét` : ''}`,
        hintExtra: item.radical ? `Bộ thủ: ${item.radical}` : '',
        audioText: item.term,
        expectedText: item.term,
        targetTokens: targetChars,
        shuffledTiles: charTiles,
        joiner: '',
        answerDisplay: `${item.term} (${item.phonetic})`
      };
    }

    // English spelling construction (strip spaces so multi-word phrases never emit blank tiles!)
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
    return {
      ...baseMeta,
      interaction: 'write_construct',
      badge: '✍️ Đánh vần đúng từ Tiếng Anh',
      prompt: item.meaning,
      promptSub: `IPA: ${item.phonetic || '—'} • ${item.pos}`,
      hintExtra: `Câu ví dụ: ${buildClozeSentence(item) || item.sentenceVi}`,
      audioText: item.term,
      expectedText: item.term,
      targetTokens: letters,
      shuffledTiles: letterTiles,
      joiner: '',
      answerDisplay: `${item.term} (${item.phonetic})`
    };
  }

  // 6. IMAGE_GUESS (Look at 3D illustration / crystal color orb / emoji -> identify exact word & meaning)
  const dists = pickDistinctDistractors(item, sameLangPool, 3, rng, (x) => x.term);
  const options = shuffleWithRng([item, ...dists], rng).map((o) => ({
    id: o.uid,
    label: variant === 1 ? o.meaning : `${o.term}`,
    sub: variant === 1 ? `${o.term}${o.phonetic ? ` (${o.phonetic})` : ''}` : `${o.phonetic ? `${o.phonetic} • ` : ''}${o.meaning}`,
    isCorrect: o.uid === item.uid
  }));
  const isColorVisual = Boolean(item.colorHex);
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
    promptSub: item.lang === 'zh' ? `${item.pos} • ${item.topic}` : `${item.pos} • ${item.topic}`,
    audioText: item.term,
    options,
    answerDisplay: `${item.term} (${item.phonetic}) — ${item.meaning}`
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
  sessionSalt = Date.now()
} = {}) {
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const rng = mulberry32(hashStr(`${mode}:${langFilter}:${tier}:${sessionSalt}`));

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
        sessionSalt: sessionSalt + i * 997
      });
      if (one[0] && !usedTerms.has(one[0].term)) {
        usedTerms.add(one[0].term);
        seenSet.add(one[0].exerciseId);
        out.push(one[0]);
      } else if (one[0]) {
        out.push(one[0]);
      }
    }
    return out;
  }

  const catalog = buildModeCatalog(mode, langFilter);
  const exactTier = catalog.filter((s) => s.item.tier === tier);
  const nearTier = catalog.filter((s) => Math.abs(s.item.tier - tier) <= 1);
  const targetPool = exactTier.length >= count * 2 ? exactTier : nearTier.length >= count ? nearTier : catalog;

  const isSlotSeen = (s) => seenSet.has(`${mode}:${s.item.lang}:${s.bankIdx}:v${s.variant}`);
  const unseen = shuffleWithRng(targetPool.filter((s) => !isSlotSeen(s)), rng);
  const fallback = shuffleWithRng(targetPool.filter((s) => isSlotSeen(s)), rng);

  // If tier unseen pool is exhausted, also pull unseen items from full 3,000 catalog before recycling
  let chosen = unseen.slice(0, count);
  if (chosen.length < count) {
    const moreUnseen = shuffleWithRng(
      catalog.filter((s) => !isSlotSeen(s) && !chosen.includes(s)),
      rng
    );
    chosen = [...chosen, ...moreUnseen.slice(0, count - chosen.length)];
  }
  if (chosen.length < count) {
    chosen = [...chosen, ...fallback.slice(0, count - chosen.length)];
  }

  return chosen.slice(0, count).map((slot, idx) =>
    buildExerciseFromSlot(slot, mode, sessionSalt + idx * 131)
  );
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

  // Sprinkle 2 bonus gems on other open cells
  const openCells = [];
  for (let r = 1; r < size - 1; r += 1) {
    for (let c = 1; c < size - 1; c += 1) {
      if (grid[r][c] === '.' && !(r === 1 && c === 1) && !(r === end[0] && c === end[1])) {
        openCells.push([r, c]);
      }
    }
  }
  shuffleWithRng(openCells, rng)
    .slice(0, 2)
    .forEach(([br, bc]) => {
      grid[br][bc] = 'B';
    });

  grid[start[0]][start[1]] = 'S';
  grid[end[0]][end[1]] = 'E';

  return {
    size,
    grid,
    start: { r: start[0], c: start[1] },
    end: { r: end[0], c: end[1] },
    gateCount: gateCoords.length,
    pathLength: shortestPath.length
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
  // Stage 1 of Tier N requires passing Boss Stage 5 of Tier N - 1!
  return Boolean(cleared[makeStageKey(tier - 1, STAGES_PER_TIER)]?.passed);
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
  { floor: 1, name: 'Gà Mây Tập Sự', emoji: '🐣', hp: 1, rewardCoins: 20, quote: 'Chíp chíp! Giải đúng câu đầu để qua cổng tháp nhé!', color: 'from-emerald-500 to-teal-500' },
  { floor: 2, name: 'Ếch Sao Lấp Lánh', emoji: '🐸', hp: 1, rewardCoins: 25, quote: 'Ộp ộp! Cẩn thận trật nhịp ghép câu đấy!', color: 'from-cyan-500 to-sky-500' },
  { floor: 3, name: 'Cáo Sách Tinh Anh', emoji: '🦊', hp: 1, rewardCoins: 40, chest: '🧪 +1 Bình Máu', quote: 'Vượt qua ta ngươi sẽ nhận rương tiếp sức Tầng 3!', color: 'from-amber-500 to-orange-500' },
  { floor: 4, name: 'Cú Học Giả Đêm', emoji: '🦉', hp: 1, rewardCoins: 35, quote: 'Mắt ta tinh lắm, chọn nghĩa thật chuẩn nhé!', color: 'from-indigo-500 to-blue-600' },
  { floor: 5, name: 'Sói Sấm Sét', emoji: '🐺', hp: 2, rewardCoins: 55, quote: 'Ta có 2 máu! Hãy dùng Combo chí mạng để hạ gục ta!', color: 'from-purple-500 to-indigo-600' },
  { floor: 6, name: 'Sư Tử Hoàng Kim', emoji: '🦁', hp: 2, rewardCoins: 70, chest: '🛡️ +1 Khiên & ⚡ Sét', quote: 'Nửa chặng đường rồi! Giành lấy Rương Hoàng Kim Tầng 6!', color: 'from-yellow-500 to-amber-600' },
  { floor: 7, name: 'Bạch Tuộc Vũ Trụ', emoji: '🐙', hp: 2, rewardCoins: 65, quote: '8 xúc tu trí tuệ đang chờ thử thách Hán tự của ngươi!', color: 'from-fuchsia-500 to-purple-600' },
  { floor: 8, name: 'Kỳ Lân Ánh Sáng', emoji: '🦄', hp: 2, rewardCoins: 80, quote: 'Rất ấn tượng! Chỉ bậc cao thủ mới bước tới tầng này!', color: 'from-pink-500 to-rose-500' },
  { floor: 9, name: 'Phượng Hoàng Lửa', emoji: '🦅', hp: 2, rewardCoins: 95, quote: 'Cửa ải áp chót! Giữ vững trái tim trước khi gặp Rồng Thần!', color: 'from-rose-500 to-red-600' },
  { floor: 10, name: 'Rồng Thần Hán–Anh BOSS', emoji: '🐉', hp: 3, isBoss: true, rewardCoins: 200, chest: '👑 Vương Miện Đỉnh Tháp', quote: 'Gầm vang vũ trụ! Hạ 3 HP của ta để khắc tên lên đỉnh tháp!', color: 'from-amber-400 via-pink-500 to-cyan-400' }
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
export function generateTreasureIsland(tier = 1, salt = Date.now()) {
  const rows = 5;
  const cols = 6;
  const total = rows * cols;
  const rng = mulberry32(hashStr(`island:${tier}:${salt}`));
  const terrains = [
    { id: 'sand', emoji: '🏝️', label: 'Cát vàng' },
    { id: 'palm', emoji: '🌴', label: 'Rừng dừa' },
    { id: 'rock', emoji: '⛰️', label: 'Hang đá' },
    { id: 'coral', emoji: '🐚', label: 'Bãi san hô' },
    { id: 'temple', emoji: '🏛️', label: 'Đền cổ' }
  ];

  const contents = [
    'key', 'key', 'key',
    'mythic',
    'coin', 'coin', 'coin', 'coin', 'coin',
    'pearl', 'pearl',
    'trap', 'trap', 'trap',
    'shovel',
    ...Array.from({ length: total - 15 }, () => 'empty')
  ];
  const shuffled = shuffleWithRng(contents, rng);

  const cells = shuffled.map((kind, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const terrain = terrains[Math.floor(rng() * terrains.length)];
    return { index: idx, r, c, kind, terrain };
  });

  return { rows, cols, cells };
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
 * Counts how many of the 3,000 catalog items fall into each tier (1..8).
 */
export function getExerciseTierStats(langFilter = 'both') {
  const catalog = buildModeCatalog('mcq', langFilter);
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
  for (const slot of catalog) {
    const t = Math.max(1, Math.min(8, Number(slot.item?.tier) || 1));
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
  sessionSalt = Date.now()
} = {}) {
  const catalog = buildMonopolyCatalog(langFilter);
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const rng = mulberry32(hashStr(`mono:${preferredMode}:${langFilter}:${tier}:${sessionSalt}`));
  const isValidMode = EXERCISE_MODES.some((m) => m.id === preferredMode);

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
      academicLevel: entry.academicLevel,
      academicMeta: entry.academicMeta,
      badge: `${levelLabel} • ${built.badge || 'Bài Tập'}`
    };
  });
}
