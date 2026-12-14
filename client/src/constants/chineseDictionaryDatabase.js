// ULTRA-DETAILED CHINESE VOCABULARY DICTIONARY DATABASE (HSK 1 → HSK 6+)
// Covers 100% of all 532 unique custom 3D Pixar WebP icons + essential HSK 1-6 core, world vehicles & classic Chengyu 成语!

import { VOCABULARY_DATABASE } from './kidsVocabularyDatabase.js';
import { getVocabIconUrl, VOCAB_ICON_MAP } from './vocabIcons.js';
import {
  convertPinyinSentenceToVi,
  getCharacterReadingBreakdown,
  splitPinyinWordToSyllables,
  PINYIN_TO_VI_RULES_GUIDE
} from '../utils/pinyinToVi.js';
import { ZH_PART1_BASICS } from './chineseDict/zhPart1Basics.js';
import { ZH_PART2_COLORS } from './chineseDict/zhPart2Colors.js';
import { ZH_PART3_NUMBERS_BIO } from './chineseDict/zhPart3NumbersBio.js';
import { ZH_PART4_ENCYCLOPEDIA } from './chineseDict/zhPart4Encyclopedia.js';
import { ZH_PART5_ADVANCED } from './chineseDict/zhPart5AdvancedChengyu.js';
import { ZH_PART6_DAILY } from './chineseDict/zhPart6DailyLife.js';
import { ZH_PART7_SOCIETY } from './chineseDict/zhPart7SchoolSociety.js';
import { ZH_PART8_NATURE } from './chineseDict/zhPart8NatureWorld.js';
import { ZH_PART9_CORE_COMMON } from './chineseDict/zhPart9CoreCommon.js';
import { ZH_PART10_VERBS_ADJ } from './chineseDict/zhPart10DailyVerbsAdj.js';
import { ZH_PART11_EVERYDAY_WORLD } from './chineseDict/zhPart11EverydayWorld.js';
import { ZH_PART12_HSK_COMPLETE } from './chineseDict/zhPart12HskComplete.js';
import { ZH_PART13_HSK4_EVERYDAY } from './chineseDict/zhPart13Hsk4Everyday.js';
import { ZH_PART14_REMAINING_EVERYDAY } from './chineseDict/zhPart14RemainingEveryday.js';
import { ZH_PART15_STUDY_IN_CHINA_HSK30 } from './chineseDict/zhPart15StudyInChinaHsk30.js';

export const HSK_LEVELS = [
  {
    level: 1,
    badge: 'HSK 1 • Khởi Đầu',
    title: 'HSK 1: Cơ Bản Nhập Môn',
    subtitle: 'Đại từ, số đếm 1–10, màu gốc, gia đình, đồ ăn & giao tiếp cốt lõi',
    color: 'from-emerald-500 to-teal-500',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
    icon: '🌱'
  },
  {
    level: 2,
    badge: 'HSK 2 • Sơ Cấp',
    title: 'HSK 2: Đời Sống Quen Thuộc',
    subtitle: 'Động vật, cơ thể, thời tiết, phương tiện, hành động & phân số cơ bản',
    color: 'from-cyan-500 to-blue-500',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50',
    icon: '🐣'
  },
  {
    level: 3,
    badge: 'HSK 3 • Tiền Trung Cấp',
    title: 'HSK 3: Mở Rộng Sinh Hoạt',
    subtitle: 'Thiên nhiên, nhà cửa, trang phục, sức khỏe, trường học & trái cây',
    color: 'from-amber-500 to-orange-500',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
    icon: '🚀'
  },
  {
    level: 4,
    badge: 'HSK 4 • Trung Cấp',
    title: 'HSK 4: Khoa Học & Du Lịch',
    subtitle: 'Phương tiện thế giới, nhạc cụ, công nghệ, bội số, thời gian & kỳ quan',
    color: 'from-purple-500 to-pink-500',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/50',
    icon: '🔭'
  },
  {
    level: 5,
    badge: 'HSK 5 • Trung Cao Cấp',
    title: 'HSK 5: Bách Khoa Chuyên Sâu',
    subtitle: 'Vũ trụ, khủng long, sắc màu hội họa, đá quý, sinh vật quý hiếm & thuật ngữ',
    color: 'from-rose-500 to-red-500',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/50',
    icon: '🦖'
  },
  {
    level: 6,
    badge: 'HSK 6 • Tinh Hoa & 成语',
    title: 'HSK 6: Học Thuật, AI & Thành Ngữ',
    subtitle: 'Quang học, cơ khí chuyên biệt, triết học, AI & kho Thành ngữ 4 chữ kinh điển',
    color: 'from-yellow-400 via-amber-500 to-rose-500',
    badgeClass: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/60',
    icon: '👑'
  }
];

export const TONE_MARKS_GUIDE = [
  {
    tone: 1,
    mark: 'ā  ō  ē  ī  ū  ǖ',
    pitch: '55 (Cao & Ngang đều)',
    name: 'Thanh 1 (Âm Bình)',
    example: '妈 mā (mẹ) • 猫 māo (mèo)',
    desc: 'Giữ âm cao, bằng phẳng không lên xuống — tưởng tượng hát một nốt cao giữ nguyên hơi.'
  },
  {
    tone: 2,
    mark: 'á  ó  é  í  ú  ǘ',
    pitch: '35 (Đi lên dứt khoát)',
    name: 'Thanh 2 (Dương Bình)',
    example: '麻 má (gai) • 鱼 yú (cá)',
    desc: 'Lên giọng từ trung bình lên cao như khi hỏi "Hả?" (nhưng gọn và cao hơn dấu sắc Việt nhẹ).'
  },
  {
    tone: 3,
    mark: 'ǎ  ǒ  ě  ǐ  ǔ  ǚ',
    pitch: '214 (Xuống thấp rồi vút lên)',
    name: 'Thanh 3 (Thượng Thanh)',
    example: '马 mǎ (ngựa) • 好 hǎo (tốt)',
    desc: 'Hạ giọng trầm xuống cổ họng rồi nhích nhẹ lên — giống dấu hỏi pha nặng. Hai thanh 3 liền nhau thì chữ đầu biến thành Thanh 2 (nǐ hǎo → ní hǎo)!'
  },
  {
    tone: 4,
    mark: 'à  ò  è  ì  ù  ǜ',
    pitch: '51 (Rơi dứt khoát từ cao xuống)',
    name: 'Thanh 4 (Khứ Thanh)',
    example: '骂 mà (mắng) • 大 dà (to lớn)',
    desc: 'Nhấn mạnh từ đỉnh cao rồi rơi nhanh xuống dứt khoát như khi ra lệnh "Không!" hoặc đọc to rõ.'
  },
  {
    tone: 0,
    mark: 'a  o  e  i  u  ü',
    pitch: 'Thanh nhẹ (Khinh thanh)',
    name: 'Thanh Nhẹ (轻声)',
    example: '妈妈 māma • 桌子 zhuōzi',
    desc: 'Không đánh dấu thanh điệu, đọc thật ngắn và lướt nhẹ sau âm tiết chính (hay gặp ở chữ 子, 们, 的, từ thân tộc lặp lại).'
  }
];

// Build fast lookup tables to link every dictionary item seamlessly with English VOCABULARY_DATABASE & 3D WebP icons
const VOCAB_BY_ID = new Map();
const VOCAB_BY_WORD_LOWER = new Map();
for (const item of VOCABULARY_DATABASE) {
  VOCAB_BY_ID.set(item.id, item);
  const key = (item.word || '').trim().toLowerCase();
  if (!VOCAB_BY_WORD_LOWER.has(key)) {
    VOCAB_BY_WORD_LOWER.set(key, item);
  }
}

const RAW_ENTRIES = [
  ...ZH_PART1_BASICS,
  ...ZH_PART2_COLORS,
  ...ZH_PART3_NUMBERS_BIO,
  ...ZH_PART4_ENCYCLOPEDIA,
  ...ZH_PART5_ADVANCED,
  ...ZH_PART6_DAILY,
  ...ZH_PART7_SOCIETY,
  ...ZH_PART8_NATURE,
  ...ZH_PART9_CORE_COMMON,
  ...ZH_PART10_VERBS_ADJ,
  ...ZH_PART11_EVERYDAY_WORLD,
  ...ZH_PART12_HSK_COMPLETE,
  ...ZH_PART13_HSK4_EVERYDAY,
  ...ZH_PART14_REMAINING_EVERYDAY,
  ...ZH_PART15_STUDY_IN_CHINA_HSK30
];

// Strip Pinyin tone marks & Vietnamese accents for effortless fuzzy search
export function normalizeForSearch(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/ü/g, 'v')
    .trim();
}

const PINYIN_TONE_NUM_CHAR = {
  'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4],
  'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4],
  'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
  'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4],
  'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4],
  'ǖ': ['v', 1], 'ǘ': ['v', 2], 'ǚ': ['v', 3], 'ǜ': ['v', 4],
  'ü': ['v', 0]
};

function extractPinyinSyllables(pinyin = '') {
  const clean = String(pinyin || '').toLowerCase().split('/')[0].trim();
  if (!clean) return [];
  const rawTokens = clean.split(/[\s,;!?·-]+/).filter(Boolean);
  const syllables = [];
  for (const tok of rawTokens) {
    const cleanTok = tok.replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü']/g, '');
    if (!cleanTok) continue;
    const parts = splitPinyinWordToSyllables(cleanTok);
    if (parts && parts.length > 0) syllables.push(...parts);
    else syllables.push(cleanTok);
  }
  return syllables;
}

/**
 * Convert Pinyin with diacritics ("nǐ hǎo", "Zhīfùbǎo") into numbered tone format ("ni3 hao3", "zhi1 fu4 bao3").
 */
export function pinyinToToneNumbers(pinyin = '') {
  return extractPinyinSyllables(pinyin)
    .map((tok) => {
      let tone = 0;
      let base = '';
      for (const ch of tok) {
        const mapped = PINYIN_TONE_NUM_CHAR[ch];
        if (mapped) {
          base += mapped[0];
          if (mapped[1] > 0) tone = mapped[1];
        } else {
          base += ch;
        }
      }
      const alphaOnly = base.replace(/[^a-z0-9]/g, '');
      return alphaOnly ? `${alphaOnly}${tone > 0 ? tone : 5}` : '';
    })
    .filter(Boolean)
    .join(' ');
}

/**
 * Extract syllable initials (e.g. "túshūguǎn" -> "tsg", "Zhīfùbǎo" -> "zfb").
 */
function pinyinToInitials(pinyin = '') {
  return extractPinyinSyllables(pinyin)
    .map((syll) => normalizeForSearch(syll).replace(/[^a-z]/g, '')[0] || '')
    .join('');
}

function computeHsk30Band(entry) {
  if (entry.hsk30Band) return entry.hsk30Band;
  const h = Number(entry.hsk) || 1;
  if (h <= 5) return h;
  const charLen = Array.from(String(entry.hanzi || '').split('/')[0].trim()).length;
  if (charLen >= 4 || /Thành ngữ/i.test(String(entry.pos || ''))) return 7;
  return 6;
}

export const RADICAL_FILTER_GROUPS = [
  { id: 'all', label: '✍️ Tất Cả Bộ Thủ', keys: [] },
  { id: 'ren', label: '亻 Nhân (Người)', keys: ['亻', '人', 'nhân'] },
  { id: 'kou', label: '口 Khẩu (Miệng)', keys: ['口', 'khẩu'] },
  { id: 'shui', label: '氵 Thủy (Nước)', keys: ['氵', '水', 'thủy'] },
  { id: 'yan', label: '讠 Ngôn (Lời nói)', keys: ['讠', '言', 'ngôn'] },
  { id: 'shou', label: '扌 Thủ (Tay/Hành động)', keys: ['扌', '手', 'thủ'] },
  { id: 'nv', label: '女 Nữ (Phụ nữ)', keys: ['女', 'nữ'] },
  { id: 'xin', label: '忄/心 Tâm (Cảm xúc)', keys: ['心', '忄', 'tâm'] },
  { id: 'mu', label: '木 Mộc (Cây cối)', keys: ['木', 'mộc'] },
  { id: 'ri_yue', label: '日/月 Nhật Nguyệt', keys: ['日', '月', 'nhật', 'nguyệt'] },
  { id: 'cao', label: '艹 Thảo (Thực vật)', keys: ['艹', 'thảo'] },
  { id: 'huo', label: '火/灬 Hỏa (Lửa)', keys: ['火', '灬', 'hỏa'] },
  { id: 'zou', label: '辶 Quai Xước (Di chuyển)', keys: ['辶', 'quai xước', 'sước'] },
  { id: 'jin', label: '钅 Kim (Kim loại)', keys: ['钅', '金', 'kim'] },
  { id: 'bei', label: '贝 Bối (Tiền tài)', keys: ['贝', 'bối'] },
  { id: 'che', label: '车 Xa (Xe cộ)', keys: ['车', '車', 'xa'] },
  { id: 'shi', label: '饣/食 Thực (Đồ ăn)', keys: ['饣', '食', 'thực'] },
  { id: 'mian', label: '宀 Miên (Mái nhà)', keys: ['宀', 'miên'] },
  { id: 'zhu', label: '竹 Trúc (Sách/Tre)', keys: ['竹', 'trúc'] }
];

export const RADICAL_FILTER_MAP = Object.fromEntries(RADICAL_FILTER_GROUPS.map((g) => [g.id, g]));

export { PINYIN_TO_VI_RULES_GUIDE, getCharacterReadingBreakdown };

export const CHINESE_DICTIONARY_DATABASE = RAW_ENTRIES.map((entry) => {
  const matchedVocab =
    (entry.vocabId && VOCAB_BY_ID.get(entry.vocabId)) ||
    (entry.enWord && VOCAB_BY_WORD_LOWER.get(entry.enWord.trim().toLowerCase())) ||
    null;

  const resolvedVocabId = matchedVocab?.id || entry.vocabId || null;
  const resolvedEnWord = matchedVocab?.word || entry.enWord || '';
  const resolvedEmoji = entry.emoji || matchedVocab?.image || '🀄';
  const icon3dUrl = getVocabIconUrl(matchedVocab || { id: resolvedVocabId, word: resolvedEnWord }, resolvedEnWord);
  const exampleViPhonetic = convertPinyinSentenceToVi(entry.examplePinyin);
  const wordBreakdown = getCharacterReadingBreakdown(entry.hanzi, entry.pinyin);
  const fullWordViPhonetic =
    entry.viPhonetic ||
    convertPinyinSentenceToVi(entry.pinyin);

  const hanziClean = String(entry.hanzi || '').split('/')[0].trim();
  const tradClean = String(entry.traditional || entry.hanzi || '').split('/')[0].trim();
  const pinyinNorm = normalizeForSearch(entry.pinyin);
  const pinyinNoSpace = pinyinNorm.replace(/[\s,;!?·-]+/g, '');
  const pinyinTones = pinyinToToneNumbers(entry.pinyin);
  const pinyinTonesNoSpace = pinyinTones.replace(/\s+/g, '');
  const pinyinInitials = pinyinToInitials(entry.pinyin);
  const hsk30Band = computeHsk30Band(entry);
  const charCount = Array.from(hanziClean).length;
  const meaningNorm = normalizeForSearch(entry.meaning);
  const hanVietNorm = normalizeForSearch(entry.hanViet);
  const radicalNorm = normalizeForSearch(entry.radical);
  const exampleNorm = normalizeForSearch(`${entry.exampleZh} ${entry.examplePinyin} ${entry.exampleVi}`);

  const searchIndex = [
    entry.hanzi,
    entry.traditional,
    entry.pinyin,
    pinyinNorm,
    pinyinNoSpace,
    pinyinTones,
    pinyinTonesNoSpace,
    pinyinInitials,
    fullWordViPhonetic,
    normalizeForSearch(fullWordViPhonetic),
    entry.hanViet,
    hanVietNorm,
    entry.meaning,
    meaningNorm,
    resolvedEnWord,
    resolvedVocabId,
    entry.radical,
    radicalNorm,
    entry.topic,
    entry.studyAbroadTag
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return {
    ...entry,
    hanziClean,
    tradClean,
    hsk30Band,
    charCount,
    pinyinNorm,
    pinyinNoSpace,
    pinyinTones,
    pinyinTonesNoSpace,
    pinyinInitials,
    meaningNorm,
    hanVietNorm,
    radicalNorm,
    exampleNorm,
    viPhonetic: fullWordViPhonetic,
    exampleViPhonetic,
    wordBreakdown,
    vocabId: resolvedVocabId,
    enWord: resolvedEnWord,
    emoji: resolvedEmoji,
    enMeaning: matchedVocab?.meaning || '',
    icon3dUrl,
    has3DIcon: Boolean(icon3dUrl),
    vocabItem: matchedVocab || { id: resolvedVocabId, word: resolvedEnWord, image: resolvedEmoji },
    searchIndex
  };
});

// Fast Hanzi lookups for O(1) Sentence Segmentation & Character Word Family extraction
const HANZI_EXACT_MAP = new Map();
const SINGLE_CHAR_FAMILY_MAP = new Map();
const MAX_WORD_CHAR_LEN = 7;

for (const entry of CHINESE_DICTIONARY_DATABASE) {
  const variants = String(entry.hanzi || '').split('/').map((s) => s.trim()).filter(Boolean);
  for (const v of variants) {
    if (!HANZI_EXACT_MAP.has(v)) HANZI_EXACT_MAP.set(v, entry);
  }
  if (entry.tradClean && !HANZI_EXACT_MAP.has(entry.tradClean)) {
    HANZI_EXACT_MAP.set(entry.tradClean, entry);
  }
  const seenChars = new Set();
  for (const ch of Array.from(entry.hanziClean)) {
    if (!/[\u4e00-\u9fff]/.test(ch) || seenChars.has(ch)) continue;
    seenChars.add(ch);
    if (!SINGLE_CHAR_FAMILY_MAP.has(ch)) SINGLE_CHAR_FAMILY_MAP.set(ch, []);
    SINGLE_CHAR_FAMILY_MAP.get(ch).push(entry);
  }
}

/**
 * Segment any pasted Chinese sentence into known dictionary words via greedy longest-match.
 */
export function segmentChineseSentence(text = '') {
  const chars = Array.from(String(text || '').trim());
  const cjkChars = chars.filter((c) => /[\u4e00-\u9fff]/.test(c));
  if (cjkChars.length < 2) return [];

  const tokens = [];
  let i = 0;
  while (i < chars.length) {
    if (!/[\u4e00-\u9fff]/.test(chars[i])) {
      i++;
      continue;
    }
    let matched = null;
    let matchedLen = 1;
    const maxLen = Math.min(MAX_WORD_CHAR_LEN, chars.length - i);
    for (let len = maxLen; len >= 1; len--) {
      const sub = chars.slice(i, i + len).join('');
      const found = HANZI_EXACT_MAP.get(sub);
      if (found) {
        matched = found;
        matchedLen = len;
        break;
      }
    }
    if (matched) {
      tokens.push({ surface: chars.slice(i, i + matchedLen).join(''), entry: matched });
      i += matchedLen;
    } else {
      i++;
    }
  }
  return tokens;
}

/**
 * Find related compound words sharing Hanzi characters with the given dictionary entry.
 */
export function getWordFamilyForEntry(entry, limit = 12) {
  if (!entry) return [];
  const results = [];
  const seenIds = new Set([entry.id]);
  for (const ch of Array.from(entry.hanziClean || entry.hanzi || '')) {
    const bucket = SINGLE_CHAR_FAMILY_MAP.get(ch);
    if (!bucket) continue;
    for (const candidate of bucket) {
      if (seenIds.has(candidate.id)) continue;
      seenIds.add(candidate.id);
      results.push({ sharedChar: ch, entry: candidate });
      if (results.length >= limit) return results;
    }
  }
  return results;
}

/**
 * Super-detailed multi-scope, syntax-aware Chinese vocabulary search & relevance ranker.
 */
export function searchChineseEntries(entries, query = '', scope = 'all') {
  const raw = String(query || '').trim();
  if (!raw) {
    return entries.map((entry) => ({ entry, score: 0, matchReasons: [] }));
  }

  // Extract inline smart syntax filters such as "#hsk4", "8n" (exact strokes), "<=6n"
  let working = raw;
  let inlineHsk = null;
  let inlineStrokeMin = null;
  let inlineStrokeMax = null;

  working = working.replace(/#hsk([1-6])/gi, (_, lvl) => {
    inlineHsk = Number(lvl);
    return '';
  });
  working = working.replace(/<=(\d{1,2})\s*(?:nét|net|n)\b/gi, (_, maxS) => {
    inlineStrokeMax = Number(maxS);
    return '';
  });
  working = working.replace(/\b(\d{1,2})\s*(?:nét|net|n)\b/gi, (_, exactS) => {
    inlineStrokeMin = Number(exactS);
    inlineStrokeMax = Number(exactS);
    return '';
  });

  const cleanRaw = working.trim().toLowerCase();
  const normQ = normalizeForSearch(cleanRaw);
  const compactQ = normQ.replace(/\s+/g, '');
  const hasToneDigit = /[1-5]/.test(compactQ);
  const isLatinAlpha = /^[a-z0-9\s-]+$/i.test(normQ);

  const scored = [];
  for (const entry of entries) {
    if (inlineHsk && entry.hsk !== inlineHsk) continue;
    if (inlineStrokeMin !== null && entry.strokes < inlineStrokeMin) continue;
    if (inlineStrokeMax !== null && entry.strokes > inlineStrokeMax) continue;

    if (!cleanRaw) {
      scored.push({ entry, score: 100, matchReasons: ['Bộ Lọc Nhanh'] });
      continue;
    }

    let score = 0;
    const reasons = [];

    const checkHanzi = scope === 'all' || scope === 'hanzi_radical';
    const checkPinyin = scope === 'all' || scope === 'pinyin';
    const checkMeaning = scope === 'all' || scope === 'meaning_hanviet';
    const checkExample = scope === 'all' || scope === 'example';

    const entryHanzi = String(entry.hanzi || '');
    const entryRadicalNorm = String(entry.radicalNorm || '');
    const entryPinyinTonesNoSpace = String(entry.pinyinTonesNoSpace || '');
    const entryPinyinNoSpace = String(entry.pinyinNoSpace || '');
    const entryHanVietNorm = String(entry.hanVietNorm || '');
    const entryMeaningNorm = String(entry.meaningNorm || '');
    const entryExampleNorm = String(entry.exampleNorm || '');

    if (checkHanzi) {
      if (entryHanzi === working.trim() || entry.hanziClean === working.trim()) {
        score += 1000;
        reasons.push('🎯 Khớp Giản Thể');
      } else if (entryHanzi.includes(working.trim())) {
        score += entryHanzi.startsWith(working.trim()) ? 540 : 380;
        reasons.push('🀄 Chứa Giản Thể');
      }
      if (entry.traditional && entry.traditional !== entryHanzi && entry.traditional.includes(working.trim())) {
        score += entry.tradClean === working.trim() ? 980 : 420;
        reasons.push('繁 Khớp Phồn Thể');
      }
      if (
        (entry.radical && entry.radical.toLowerCase().includes(cleanRaw)) ||
        (normQ && entryRadicalNorm.includes(normQ))
      ) {
        score += 260;
        reasons.push('✍️ Khớp Bộ Thủ');
      }
    }

    if (checkPinyin && compactQ) {
      if (hasToneDigit) {
        if (entry.pinyinTones === normQ || entryPinyinTonesNoSpace === compactQ) {
          score += 940;
          reasons.push('🔢 Khớp Pinyin Thanh Số');
        } else if (entryPinyinTonesNoSpace.includes(compactQ)) {
          score += 500;
          reasons.push('🔢 Chứa Pinyin Thanh Số');
        }
      } else {
        if (entryPinyinNoSpace === compactQ || entry.pinyinNorm === normQ) {
          score += 920;
          reasons.push('🔤 Khớp Pinyin');
        } else if (entryPinyinNoSpace.startsWith(compactQ)) {
          score += 580;
          reasons.push('🔤 Pinyin Bắt Đầu');
        } else if (entryPinyinNoSpace.includes(compactQ)) {
          score += 360;
          reasons.push('🔤 Chứa Pinyin');
        }
        if (isLatinAlpha && compactQ.length >= 2 && compactQ.length <= 6 && entry.pinyinInitials === compactQ) {
          score += 820;
          reasons.push('⚡ Viết Tắt Đầu Âm');
        }
      }
    }

    if (checkMeaning && normQ) {
      if (entryHanVietNorm === normQ) {
        score += 800;
        reasons.push('🇻🇳 Khớp Hán–Việt');
      } else if (entryHanVietNorm.includes(normQ)) {
        score += 420;
        reasons.push('🇻🇳 Hán–Việt');
      }
      if (entryMeaningNorm === normQ) {
        score += 780;
        reasons.push('💡 Khớp Nghĩa');
      } else if (entryMeaningNorm.includes(normQ)) {
        score += entryMeaningNorm.startsWith(normQ) ? 500 : 340;
        reasons.push('💡 Nghĩa Việt');
      }
      if (entry.enWord && entry.enWord.toLowerCase().includes(cleanRaw)) {
        score += entry.enWord.toLowerCase() === cleanRaw ? 680 : 320;
        reasons.push('🇺🇸 Tiếng Anh');
      }
      if (
        normalizeForSearch(entry.viPhonetic).includes(normQ) ||
        normalizeForSearch(entry.topic).includes(normQ)
      ) {
        score += 220;
        reasons.push('🗣️ Phiên Âm / Chủ Đề');
      }
    }

    if (checkExample && normQ) {
      if (
        (entry.exampleZh && entry.exampleZh.includes(working.trim())) ||
        entryExampleNorm.includes(normQ)
      ) {
        score += 150;
        reasons.push('💬 Trong Ví Dụ');
      }
    }

    if (score > 0) {
      scored.push({
        entry,
        score: score - entry.hsk * 2,
        matchReasons: reasons.slice(0, 3)
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score);
}

export const CHINESE_TOPICS = (() => {
  const counts = new Map();
  for (const item of CHINESE_DICTIONARY_DATABASE) {
    counts.set(item.topic, (counts.get(item.topic) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);
})();

export const CHINESE_DICT_STATS = (() => {
  const unique3dCovered = new Set(
    CHINESE_DICTIONARY_DATABASE.map((x) => x.icon3dUrl).filter(Boolean)
  );
  const byHsk = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const item of CHINESE_DICTIONARY_DATABASE) {
    byHsk[item.hsk] = (byHsk[item.hsk] || 0) + 1;
  }
  const totalUnique3dInApp = new Set(Object.values(VOCAB_ICON_MAP)).size;
  return {
    totalEntries: CHINESE_DICTIONARY_DATABASE.length,
    with3DIconEntries: CHINESE_DICTIONARY_DATABASE.filter((x) => x.has3DIcon).length,
    unique3dCovered: unique3dCovered.size,
    totalUnique3dInApp,
    byHsk
  };
})();

