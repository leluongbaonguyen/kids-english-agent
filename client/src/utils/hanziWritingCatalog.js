/**
 * hanziWritingCatalog.js — Universal All-Hanzi Vocabulary Index & Cross-App Writing Bridge (V21.0)
 *
 * Extracts 100% of every unique Chinese character (both Simplified & Traditional) from:
 * - The full 2,310+ word CHINESE_DICTIONARY_DATABASE (HSK 1-6 & HSK 3.0 Bands 1-9)
 * - Official HSK 3.0 Handwriting Core Tiers (认写分离 手写汉字表)
 * - All 214 Kangxi Radicals (康熙部首)
 *
 * Enriches every character with Vietnamese phonetic reading, Hán-Việt, radical decomposition,
 * contextual compound words, and character-by-character word breakdown for ultra-detailed study.
 */

import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { HSK30_HANDWRITING_CORE_TIERS } from '../constants/hsk30OfficialMasterData.js';
import { ALL_214_KANGXI_RADICALS } from '../data/kangxi214Radicals.js';
import {
  splitPinyinWordToSyllables,
  convertPinyinSentenceToVi,
  getCharacterReadingBreakdown
} from './pinyinToVi.js';

import { OPEN_HANZI_WRITING_EVENT, PENDING_HANZI_WRITE_KEY } from './hanziEvents.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
export { OPEN_HANZI_WRITING_EVENT, PENDING_HANZI_WRITE_KEY };

const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf\u2f00-\u2fdf]/;

export function extractAllCjkChars(str) {
  if (!str) return [];
  return Array.from(String(str)).filter((ch) => CJK_CHAR_RE.test(ch));
}

function normalizeSearchStr(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

let inMemoryPendingWrite = null;

/**
 * Jump directly from ANY page (Dictionary, HSK 3.0 Curriculum, Flip Card Game, AI Copilot)
 * into ChineseWritingStudio pre-loaded with the requested word/phrase & character!
 */
export function openInChineseWritingStudio(text = '', preferredChar = null) {
  const cleanText = String(text || '').trim();
  const chars = extractAllCjkChars(cleanText);
  const hasExplicitTarget = Boolean(
    chars.length > 0 || (preferredChar && CJK_CHAR_RE.test(preferredChar))
  );
  const targetChar =
    preferredChar && CJK_CHAR_RE.test(preferredChar) ? preferredChar : (chars[0] || '');
  const payload = hasExplicitTarget
    ? {
      text: cleanText || targetChar,
      char: targetChar,
      openOnly: false,
      ts: Date.now()
    }
    : {
      text: '',
      char: '',
      openOnly: true,
      ts: Date.now()
    };

  if (hasExplicitTarget) {
    inMemoryPendingWrite = payload;
  }

  if (typeof window !== 'undefined') {
    if (hasExplicitTarget) {
      try {
        window.sessionStorage.setItem(PENDING_HANZI_WRITE_KEY, JSON.stringify(payload));
      } catch { }
    }
    try {
      window.dispatchEvent(new CustomEvent(OPEN_HANZI_WRITING_EVENT, { detail: payload }));
    } catch { }
  }
  return payload;
}

export function peekPendingHanziWrite() {
  const MAX_AGE_MS = 10 * 60 * 1000;
  if (inMemoryPendingWrite && Date.now() - (inMemoryPendingWrite.ts || 0) <= MAX_AGE_MS) {
    return inMemoryPendingWrite;
  }
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_HANZI_WRITE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.char || Date.now() - (parsed.ts || 0) > MAX_AGE_MS) return null;
    inMemoryPendingWrite = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingHanziWrite() {
  inMemoryPendingWrite = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_HANZI_WRITE_KEY);
  } catch { }
}

let cachedCatalog = null;
let cachedCharMap = null;
let cachedWordLookupMap = null;
let catalogLifecycleRegistered = false;

function ensureCatalogLifecycle() {
  if (catalogLifecycleRegistered) return;
  catalogLifecycleRegistered = true;
  registerSubsystem({
    id: 'hanzi_writing_catalog',
    name: 'Chỉ Mục 2,343 Chữ Hán & 214 Bộ Thủ',
    category: 'data',
    routeScope: ['chinese_writing', 'chinese_dict', 'zh_flip_game'],
    estMemoryMB: 6.5,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      cachedCatalog = null;
      cachedCharMap = null;
      cachedWordLookupMap = null;
    }
  });
}

function buildCatalogOnce() {
  ensureCatalogLifecycle();
  markSubsystemActive('hanzi_writing_catalog');
  if (cachedCatalog && cachedCharMap) {
    return { list: cachedCatalog, map: cachedCharMap, wordMap: cachedWordLookupMap };
  }

  // 1. Index official HSK 3.0 Handwriting Core Tiers
  const officialHandwriteTierMap = new Map();
  const tierBandMap = { hw_s1: 1, hw_s2: 4, hw_s3: 7 };
  for (const tier of HSK30_HANDWRITING_CORE_TIERS) {
    const tierBand = tierBandMap[tier.id] || 4;
    for (const ch of extractAllCjkChars(tier.chars)) {
      if (!officialHandwriteTierMap.has(ch)) {
        officialHandwriteTierMap.set(ch, { band: tierBand, stage: tier.stage });
      }
    }
  }

  // 2. Index 214 Kangxi Radicals for quick lookup
  const radicalExactMap = new Map();
  const radicalExampleMap = new Map();
  for (const r of ALL_214_KANGXI_RADICALS) {
    radicalExactMap.set(r.rad, r);
    if (r.variants) {
      for (const v of extractAllCjkChars(r.variants)) {
        if (!radicalExactMap.has(v)) radicalExactMap.set(v, r);
      }
    }
    if (r.ex) {
      for (const exCh of extractAllCjkChars(r.ex)) {
        if (!radicalExampleMap.has(exCh)) radicalExampleMap.set(exCh, r);
      }
    }
  }

  const map = new Map();
  const wordMap = new Map();

  const ensureEntry = (ch) => {
    let rec = map.get(ch);
    if (!rec) {
      const hwTier = officialHandwriteTierMap.get(ch);
      rec = {
        char: ch,
        traditional: '',
        simplified: '',
        pinyin: '',
        viPhonetic: '',
        hanViet: '',
        meaning: '',
        enWord: '',
        radicalDesc: '',
        hsk: 6,
        hsk30Band: hwTier ? hwTier.band : 6,
        isExactSingleEntry: false,
        isHandwriteRequired: Boolean(hwTier),
        handwriteStage: hwTier?.stage || '',
        wordFreq: 0,
        topics: new Set(),
        words: [],
        radical: radicalExactMap.get(ch) || radicalExampleMap.get(ch) || null
      };
      map.set(ch, rec);
    }
    return rec;
  };

  // 3. Extract EVERY unique Hanzi (Simplified & Traditional) across all 2,310+ Dictionary entries
  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    const primaryRaw = String(entry.hanzi || '').split('/')[0].trim();
    const cleanHanzi = String(entry.hanziClean || primaryRaw).replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
    const chars = Array.from(cleanHanzi);
    if (chars.length === 0) continue;

    if (!wordMap.has(cleanHanzi)) {
      wordMap.set(cleanHanzi, entry);
    }
    if (entry.traditional) {
      const cleanTrad = String(entry.traditional).replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
      if (cleanTrad && !wordMap.has(cleanTrad)) {
        wordMap.set(cleanTrad, entry);
      }
    }

    const syllables = splitPinyinWordToSyllables(String(entry.pinyin || '').split('/')[0].trim());
    const hvTokens = String(entry.hanViet || '')
      .split(/[\s,;/•-]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const tradChars = Array.from(String(entry.traditional || '').replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, ''));

    const entryHsk = Number(entry.hsk) || 1;
    const entryBand = Number(entry.hsk30Band) || entryHsk;

    const richWord = {
      id: entry.id,
      hanzi: primaryRaw || cleanHanzi,
      traditional: entry.traditional || '',
      pinyin: entry.pinyin,
      viPhonetic: entry.viPhonetic || convertPinyinSentenceToVi(entry.pinyin || '', { hanziContext: cleanHanzi }),
      hanViet: entry.hanViet,
      meaning: entry.meaning,
      enWord: entry.enWord || '',
      radical: entry.radical || '',
      strokes: entry.strokes || 0,
      measureWord: entry.measureWord || '',
      exampleZh: entry.exampleZh || '',
      examplePinyin: entry.examplePinyin || '',
      exampleVi: entry.exampleVi || '',
      hsk: entryHsk,
      hsk30Band: entryBand,
      topic: entry.topic
    };

    chars.forEach((ch, idx) => {
      const rec = ensureEntry(ch);
      rec.wordFreq += 1;
      if (entryHsk < rec.hsk) rec.hsk = entryHsk;
      if (entryBand < rec.hsk30Band) rec.hsk30Band = entryBand;
      if (entry.hsk30Write) rec.isHandwriteRequired = true;
      if (entry.topic) rec.topics.add(entry.topic);

      if (tradChars[idx] && tradChars[idx] !== ch) {
        if (!rec.traditional) rec.traditional = tradChars[idx];
        const tradRec = ensureEntry(tradChars[idx]);
        if (!tradRec.simplified) tradRec.simplified = ch;
        if (!tradRec.pinyin && (syllables[idx] || entry.pinyin)) {
          tradRec.pinyin = chars.length === 1 ? entry.pinyin : syllables[idx];
        }
        if (!tradRec.hanViet && hvTokens[idx]) tradRec.hanViet = hvTokens[idx];
        if (!tradRec.meaning) tradRec.meaning = entry.meaning || '';
        if (tradRec.words.length < 8 && !tradRec.words.some((w) => w.id === entry.id)) {
          tradRec.words.push(richWord);
        }
      }

      const isSingle = chars.length === 1;
      if (isSingle && !rec.isExactSingleEntry) {
        rec.isExactSingleEntry = true;
        rec.pinyin = entry.pinyin || rec.pinyin;
        rec.hanViet = entry.hanViet || rec.hanViet;
        rec.meaning = entry.meaning || rec.meaning;
        rec.enWord = entry.enWord || rec.enWord;
        rec.radicalDesc = entry.radical || rec.radicalDesc;
      } else {
        if (!rec.pinyin && syllables[idx]) rec.pinyin = syllables[idx];
        if (!rec.hanViet && hvTokens[idx]) rec.hanViet = hvTokens[idx];
        if (!rec.meaning) rec.meaning = entry.meaning || '';
        if (!rec.enWord && entry.enWord) rec.enWord = entry.enWord;
        if (!rec.radicalDesc && isSingle && entry.radical) rec.radicalDesc = entry.radical;
      }

      if (rec.words.length < 16 && !rec.words.some((w) => w.id === entry.id)) {
        rec.words.push(richWord);
      }
    });
  }

  // 4. Ensure all Official HSK 3.0 Handwriting Core characters exist in catalog
  for (const [ch, tier] of officialHandwriteTierMap.entries()) {
    const rec = ensureEntry(ch);
    rec.isHandwriteRequired = true;
    rec.handwriteStage = tier.stage;
    if (tier.band < rec.hsk30Band) rec.hsk30Band = tier.band;
  }

  // 5. Ensure all 214 Kangxi Radicals exist in catalog
  for (const r of ALL_214_KANGXI_RADICALS) {
    const rec = ensureEntry(r.rad);
    if (!rec.pinyin) rec.pinyin = r.pinyin;
    if (!rec.hanViet) rec.hanViet = r.hv;
    if (!rec.meaning) rec.meaning = `Bộ ${r.id}: ${r.meaning}`;
    if (!rec.radical) rec.radical = r;
  }

  const list = Array.from(map.values())
    .map((rec) => {
      const topicsArr = Array.from(rec.topics);
      const viPhonetic = rec.pinyin ? convertPinyinSentenceToVi(String(rec.pinyin).split('/')[0].trim()) : '';
      const wordsText = rec.words.map((w) => `${w.hanzi} ${w.pinyin} ${w.meaning}`).join(' ');
      const radText = rec.radical ? `${rec.radical.hv} ${rec.radical.meaning}` : '';
      return {
        ...rec,
        viPhonetic,
        topics: topicsArr,
        searchHaystack: normalizeSearchStr(
          `${rec.char} ${rec.traditional} ${rec.simplified} ${rec.pinyin} ${viPhonetic} ${rec.hanViet} ${rec.meaning} ${rec.enWord} ${topicsArr.join(' ')} ${radText} ${rec.radicalDesc} ${wordsText}`
        )
      };
    })
    .sort((a, b) => {
      if (a.hsk30Band !== b.hsk30Band) return a.hsk30Band - b.hsk30Band;
      if (a.isHandwriteRequired !== b.isHandwriteRequired) return a.isHandwriteRequired ? -1 : 1;
      return b.wordFreq - a.wordFreq;
    });

  cachedCatalog = list;
  cachedCharMap = new Map(list.map((r) => [r.char, r]));
  cachedWordLookupMap = wordMap;
  return { list: cachedCatalog, map: cachedCharMap, wordMap: cachedWordLookupMap };
}

export function getAllVocabHanziCatalog() {
  return buildCatalogOnce().list;
}

export function getHanziCharDetail(ch) {
  if (!ch) return null;
  const { map } = buildCatalogOnce();
  return map.get(ch) || null;
}

/**
 * Finds the matching dictionary vocabulary object for ANY phrase/word being written.
 */
export function findVocabularyEntryByHanzi(phrase = '') {
  const clean = extractAllCjkChars(String(phrase || '').split('/')[0].trim()).join('');
  if (!clean) return null;
  const { wordMap } = buildCatalogOnce();
  if (wordMap.has(clean)) return wordMap.get(clean);
  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    const entryClean = extractAllCjkChars(String(entry.hanzi || '')).join('');
    if (entryClean && (clean.includes(entryClean) || entryClean.includes(clean))) {
      return entry;
    }
  }
  return null;
}

/**
 * Character-by-character linguistic breakdown for ANY Hanzi phrase (even multi-character words or custom phrases).
 */
export function analyzeHanziPhraseBreakdown(phrase = '', contextEntry = null) {
  const cleanChars = extractAllCjkChars(String(phrase || '').split('/')[0].trim());
  if (cleanChars.length === 0) return [];
  const { map } = buildCatalogOnce();

  const contextClean = contextEntry
    ? extractAllCjkChars(String(contextEntry.hanzi || '').split('/')[0].trim()).join('')
    : '';
  const readingBreakdown =
    contextEntry && contextClean === cleanChars.join('')
      ? getCharacterReadingBreakdown(cleanChars.join(''), contextEntry.pinyin || '')
      : [];
  const hvTokens =
    contextEntry && contextClean === cleanChars.join('')
      ? String(contextEntry.hanViet || '')
          .split(/[\s,;/•-]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  return cleanChars.map((ch, idx) => {
    const rec = map.get(ch);
    const rb = readingBreakdown[idx];
    const pinyin = rb?.pinyin || rec?.pinyin || '';
    const vi = rb?.vi || rec?.viPhonetic || (pinyin ? convertPinyinSentenceToVi(pinyin) : '');
    const hanViet = hvTokens[idx] || rec?.hanViet || '';
    return {
      char: ch,
      index: idx,
      pinyin,
      vi,
      toneLabel: rb?.toneLabel || '',
      hanViet,
      meaning: rec?.meaning || '',
      traditional: rec?.traditional || '',
      hsk30Band: rec?.hsk30Band || 1,
      isHandwriteRequired: Boolean(rec?.isHandwriteRequired),
      radical: rec?.radical || null,
      radicalDesc: rec?.radicalDesc || ''
    };
  });
}

export function getVocabHanziStats() {
  const list = getAllVocabHanziCatalog();
  const byBand = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  let handwriteCount = 0;
  for (const item of list) {
    const b = item.hsk30Band >= 7 ? 7 : Math.max(1, Math.min(6, item.hsk30Band || 1));
    byBand[b] += 1;
    if (item.isHandwriteRequired) handwriteCount += 1;
  }
  return {
    totalUniqueChars: list.length,
    totalVocabWords: CHINESE_DICTIONARY_DATABASE.length,
    handwriteCount,
    byBand
  };
}

export const SENTENCE_WRITING_PRESETS = [
  {
    id: 'greet',
    tag: '👋 Giao Tiếp',
    zh: '你好，很高兴认识你！',
    viHint: 'Xin chào, rất vui được làm quen với bạn!'
  },
  {
    id: 'study_daily',
    tag: '📚 Học Tập',
    zh: '我每天早上学习汉字。',
    viHint: 'Mỗi sáng tôi đều học viết chữ Hán.'
  },
  {
    id: 'family',
    tag: '🏠 Gia Đình',
    zh: '我爱我的爸爸和妈妈。',
    viHint: 'Con yêu bố và mẹ của con.'
  },
  {
    id: 'proverb_study',
    tag: '🌟 Châm Ngôn',
    zh: '好好学习，天天向上。',
    viHint: 'Học tập thật tốt, mỗi ngày một tiến bộ.'
  },
  {
    id: 'read_travel',
    tag: '🌏 Thành Ngữ',
    zh: '读万卷书，行千里路。',
    viHint: 'Đọc vạn quyển sách, đi nghìn dặm đường.'
  },
  {
    id: 'poem_spring',
    tag: '🌸 Cổ Thi',
    zh: '春眠不觉晓，处处闻啼鸟。',
    viHint: 'Xuân miên bất giác hiểu (Ngủ xuân chẳng biết trời sáng, khắp nơi nghe tiếng chim hót).'
  },
  {
    id: 'dream_future',
    tag: '🚀 Truyền Cảm Hứng',
    zh: '只要努力，梦想就会实现！',
    viHint: 'Chỉ cần nỗ lực, ước mơ nhất định sẽ thành hiện thực!'
  },
  {
    id: 'home_harmony',
    tag: '🏮 Thư Pháp',
    zh: '家和万事兴。',
    viHint: 'Gia hòa vạn sự hưng (Gia đình hòa thuận mọi việc hanh thông).'
  }
];

const PRONOUN_SET = new Set(['我', '你', '您', '他', '她', '它', '我们', '你们', '他们', '她们', '大家', '自己', '谁', '什么', '哪', '哪儿', '哪里', '这', '那']);
const TIME_SET = new Set(['今天', '明天', '昨天', '现在', '每天', '天天', '早上', '上午', '中午', '下午', '晚上', '刚才', '以前', '以后', '春天', '夏天', '秋天', '冬天', '每年', '一年']);
const PARTICLE_SET = new Set(['的', '了', '吗', '呢', '吧', '啊', '呀', '得', '地', '着', '过', '把', '被', '和', '与', '在', '从', '向', '到', '给', '对', '都', '也', '很', '太', '真', '更', '最', '不', '没', '没有']);

function classifySegmentGrammarRole(surface, entry) {
  if (PRONOUN_SET.has(surface)) {
    return { label: 'Đại từ / Chủ ngữ', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40' };
  }
  if (TIME_SET.has(surface)) {
    return { label: 'Thời gian', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/40' };
  }
  if (PARTICLE_SET.has(surface)) {
    return { label: 'Hư từ / Kết nối', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/40' };
  }
  const pos = String(entry?.pos || '');
  if (/成语|熟语|thành ngữ/i.test(pos)) return { label: 'Thành ngữ / Ngữ cố định', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/40' };
  if (/动|động từ/i.test(pos)) return { label: 'Động từ', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' };
  if (/形|tính từ/i.test(pos)) return { label: 'Tính từ', cls: 'bg-pink-500/20 text-pink-200 border-pink-400/40' };
  if (/量|lượng từ/i.test(pos)) return { label: 'Lượng từ', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40' };
  if (/副|phó từ/i.test(pos)) return { label: 'Phó từ', cls: 'bg-violet-500/20 text-violet-200 border-violet-400/40' };
  if (/名|danh từ/i.test(pos)) return { label: 'Danh từ', cls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40' };
  return { label: pos ? pos.split('(')[0].trim() : 'Từ tố Hán tự', cls: 'bg-slate-800 text-slate-200 border-white/15' };
}

function detectChineseGrammarPattern(cleanSentence, segments) {
  const words = segments.filter((s) => !s.isPunct);
  if (words.length <= 1 && cleanSentence.length <= 1) {
    return {
      title: 'Hán Tự Đơn Lập (独体字 / 合体字)',
      formula: 'Viết 1 chữ cân tâm trong Ô Mễ (米字格)',
      explanation: 'Giữ trọng tâm chữ nằm chính giữa đường chữ thập; các nét biên cách khung 10–15% để chữ thoáng và vững.'
    };
  }
  if (/的/.test(cleanSentence) && /[一-龥]+的[一-龥]+/.test(cleanSentence)) {
    return {
      title: 'Cụm Định Ngữ với Trợ Từ "的"',
      formula: '[Định ngữ / Sở hữu] + 的 + [Danh từ trung tâm]',
      explanation: 'Trong tiếng Trung, thành phần miêu tả/sở hữu LUÔN đứng trước 的, danh từ chính đứng sau 的 (ngược với tiếng Việt!).'
    };
  }
  if (/把/.test(cleanSentence)) {
    return {
      title: 'Câu Chữ 把 (Câu Xử Trí)',
      formula: 'Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác',
      explanation: 'Đưa đối tượng chịu tác động lên trước động từ qua từ 把 để nhấn mạnh kết quả hoặc sự thay đổi vị trí.'
    };
  }
  if (/被/.test(cleanSentence)) {
    return {
      title: 'Câu Bị Động Chữ 被',
      formula: 'Chủ thể chịu tác động + 被 + (Tác nhân) + Động từ + Bổ ngữ',
      explanation: 'Diễn đạt hành động bị động; khi viết câu giữ chữ 被 cân đối trái–phải (衤 + 皮).'
    };
  }
  if (/只要.*就/.test(cleanSentence)) {
    return {
      title: 'Câu Điều Kiện "Chỉ cần… thì…"',
      formula: '只要 + [Điều kiện], + [Chủ ngữ] + 就 + [Kết quả]',
      explanation: 'Cặp liên từ 只要…就… nối hai mệnh đề điều kiện đủ và kết quả tất yếu.'
    };
  }
  if (/虽然.*但是|虽然.*却/.test(cleanSentence)) {
    return {
      title: 'Câu Phức Nhượng Bộ "Tuy… nhưng…"',
      formula: '虽然 + [Sự thật 1], 但是 / 却 + [Mệnh đề tương phản]',
      explanation: 'Chú ý tiếng Trung thường dùng trọn cặp 虽然…但是…, không bỏ sót vế đối lập.'
    };
  }
  if (/在/.test(cleanSentence)) {
    return {
      title: 'Cấu Trúc Vị Trí / Tiếp Diễn Với "在"',
      formula: 'Chủ ngữ + 在 + [Địa điểm] + Động từ + Tân ngữ',
      explanation: 'Trạng ngữ chỉ địa điểm ("ở đâu") đứng TRƯỚC động từ hành động — khác trật tự tiếng Việt!'
    };
  }
  if (/是/.test(cleanSentence)) {
    return {
      title: 'Câu Phán Đoán Chữ 是 (A là B)',
      formula: 'Chủ ngữ + 是 + Danh từ / Cụm định nghĩa',
      explanation: 'Chữ 是 nối hai danh từ hoặc giải thích thuộc tính; KHÔNG dùng 是 nối trực tiếp trước tính từ đơn thuần.'
    };
  }
  if (/[吗嘛呢？?]/.test(cleanSentence)) {
    return {
      title: 'Câu Nghi Vấn / Hỏi Đáp',
      formula: 'Câu trần thuật + 吗 / 呢？ hoặc Dùng đại từ nghi vấn (什么 / 谁 / 几)',
      explanation: 'Trật tự từ trong câu hỏi tiếng Trung giữ nguyên như câu kể, chỉ đặt từ để hỏi đúng vị trí cần hỏi.'
    };
  }
  if (cleanSentence.length === 4 && words.length <= 2) {
    return {
      title: 'Thành Ngữ / Cụm Đối Xứng 4 Chữ (四字格)',
      formula: '[2 Chữ Đầu] + [2 Chữ Sau] (Cấu trúc 2–2 nhịp nhàng)',
      explanation: 'Khi viết cụm 4 chữ trên giấy Ô Mễ, giữ kích thước 4 ô vuông bằng nhau và ngắt nhịp rõ giữa chữ #2 và chữ #3.'
    };
  }
  if (/[，,]/.test(cleanSentence) && words.length >= 4) {
    return {
      title: 'Câu Ghép Song Song / Câu Thơ Nhiều Vế',
      formula: '[Vế 1 (Ngữ cảnh / Điều kiện)] ， [Vế 2 (Hành động / Kết quả)] 。',
      explanation: 'Viết dấu phẩy (，) và dấu chấm (。) chiếm 1 ô vuông riêng ở góc dưới-trái, giữ trục ngang của toàn dòng thẳng hàng.'
    };
  }
  return {
    title: 'Trật Tự Câu Chuẩn Hán Ngữ (SVO + Trạng Ngữ)',
    formula: 'Chủ ngữ + (Thời gian / Địa điểm) + Động từ + (Lượng từ) + Tân ngữ',
    explanation: 'Trong câu tiếng Trung, Thời gian và Địa điểm luôn đặt TRƯỚC Động từ chính; lượng từ luôn kẹp giữa số từ và danh từ.'
  };
}

/**
 * Segments and linguistically analyzes ANY arbitrary Chinese phrase or full sentence:
 * - Greedy 4->1 longest match against the full 2,330+ entry dictionary + per-character fallback
 * - Preserves punctuation for sentence rhythm & punctuation box rules
 * - Produces word-by-word Pinyin, Hán–Việt, grammar roles, and sentence calligraphy coaching
 */
export function analyzeArbitraryChineseSentence(text = '') {
  const raw = String(text || '').trim();
  const { map: charMap, wordMap } = buildCatalogOnce();
  const exactDictMatch = CHINESE_DICTIONARY_DATABASE.find(
    (e) => e.exampleZh && e.exampleZh.trim() === raw
  ) || null;

  const glyphs = Array.from(raw);
  const PUNCT_MAP = {
    '，': { p: ',', meaning: 'Ngắt vế (phẩy)' },
    ',': { p: ',', meaning: 'Ngắt vế (phẩy)' },
    '。': { p: '.', meaning: 'Kết thúc câu (chấm)' },
    '.': { p: '.', meaning: 'Kết thúc câu (chấm)' },
    '！': { p: '!', meaning: 'Cảm thán (!)' },
    '!': { p: '!', meaning: 'Cảm thán (!)' },
    '？': { p: '?', meaning: 'Câu hỏi (?)' },
    '?': { p: '?', meaning: 'Câu hỏi (?)' },
    '、': { p: '、', meaning: 'Liệt kê' },
    '；': { p: ';', meaning: 'Ngăn vế câu (;)' },
    '：': { p: ':', meaning: 'Giải thích (:)' }
  };

  const segments = [];
  let charCursor = 0;
  let i = 0;
  const MAX_LEN = 5;

  while (i < glyphs.length) {
    const ch = glyphs[i];
    if (PUNCT_MAP[ch]) {
      segments.push({
        id: `seg_p_${i}`,
        surface: ch,
        chars: [],
        isPunct: true,
        isWord: false,
        pinyin: PUNCT_MAP[ch].p,
        viPhonetic: '',
        hanViet: '',
        meaning: PUNCT_MAP[ch].meaning,
        grammarRole: { label: 'Dấu câu', cls: 'bg-slate-800/80 text-slate-400 border-white/10' },
        startCharIndex: -1
      });
      i += 1;
      continue;
    }

    if (!CJK_CHAR_RE.test(ch)) {
      i += 1;
      continue;
    }

    let matchedEntry = null;
    let matchedLen = 1;
    for (let len = Math.min(MAX_LEN, glyphs.length - i); len >= 2; len -= 1) {
      const subSlice = glyphs.slice(i, i + len);
      if (subSlice.some((c) => !CJK_CHAR_RE.test(c))) continue;
      const sub = subSlice.join('');
      const found = wordMap.get(sub);
      if (found) {
        matchedEntry = found;
        matchedLen = len;
        break;
      }
    }

    if (!matchedEntry) {
      matchedEntry = wordMap.get(ch) || null;
      matchedLen = 1;
    }

    const surface = glyphs.slice(i, i + matchedLen).join('');
    const segChars = Array.from(surface);
    const charRec = segChars.length === 1 ? charMap.get(surface) : null;
    const rawPy = matchedEntry
      ? String(matchedEntry.pinyin || '').split('/')[0].trim()
      : charRec?.pinyin
        ? String(charRec.pinyin).split('/')[0].trim()
        : '';
    const viPh = matchedEntry?.viPhonetic || (rawPy ? convertPinyinSentenceToVi(rawPy) : '');
    const hv =
      matchedEntry?.hanViet ||
      segChars.map((c) => charMap.get(c)?.hanViet || '').filter(Boolean).join(' ');
    const meaningRaw = matchedEntry?.meaning || charRec?.meaning || '';
    const meaningShort = String(meaningRaw).split(/[;,/]/)[0].trim();

    segments.push({
      id: `seg_${i}_${surface}`,
      surface,
      chars: segChars,
      isPunct: false,
      isWord: Boolean(matchedEntry),
      hsk: matchedEntry?.hsk || charRec?.hsk || null,
      pinyin: rawPy,
      viPhonetic: viPh,
      hanViet: hv,
      meaning: meaningShort || 'Ký tự Hán tự',
      fullMeaning: meaningRaw,
      grammarRole: classifySegmentGrammarRole(surface, matchedEntry || charRec),
      entry: matchedEntry,
      startCharIndex: charCursor
    });

    charCursor += segChars.length;
    i += matchedLen;
  }

  const cjkCharsOnly = extractAllCjkChars(raw);
  const cleanSentence = segments.map((s) => s.surface).join('');
  const wordSegs = segments.filter((s) => !s.isPunct);

  const sentencePinyin = segments
    .map((s) => (s.isPunct ? s.pinyin : s.pinyin || s.surface))
    .join(' ')
    .replace(/\s+([,.!?;:、])/g, '$1')
    .trim();

  const sentenceViPhonetic =
    convertPinyinSentenceToVi(sentencePinyin, { hanziContext: cleanSentence }) ||
    segments
      .map((s) => (s.isPunct ? s.pinyin : s.viPhonetic || s.surface))
      .join(' ')
      .replace(/\s+([,.!?;:、])/g, '$1')
      .trim();

  const sentenceGloss = wordSegs
    .map((s) => s.meaning)
    .filter(Boolean)
    .join(' · ');

  const grammarPattern = detectChineseGrammarPattern(cleanSentence, segments);

  const sentenceCalligraphyTips = [
    cjkCharsOnly.length > 1
      ? `Giữ chiều cao & độ rộng đồng đều cho cả ${cjkCharsOnly.length} chữ (chiếm ~72–78% bên trong mỗi ô Mễ).`
      : 'Đặt nét chủ đạo (ngang chính / sổ trụ) cắt đúng giao điểm tâm Ô Mễ.',
    wordSegs.length >= 2
      ? 'Các chữ thuộc cùng 1 từ ghép (như Học–Tập, Trung–Quốc) nên viết sát nhịp hơn khoảng nghỉ giữa các cụm ngữ pháp.'
      : 'Phân bố đều khoảng trắng hai bên trái–phải để chữ đứng vững.',
    segments.some((s) => s.isPunct)
      ? 'Dấu câu tiếng Trung (，。！？) viết đặt vào 1 ô vuông riêng ở góc dưới bên trái (không viết dính lên chữ cuối).'
      : 'Viết nối tiếp từng chữ theo đúng thứ tự nét từ Chữ #1 đến hết câu để hình thành trí nhớ cơ bắp.'
  ];

  const exactPresetMatch = SENTENCE_WRITING_PRESETS.find(
    (p) => p.zh === raw || p.zh === cleanSentence
  ) || null;
  const wholeWordMatch =
    !exactPresetMatch && !exactDictMatch && cjkCharsOnly.length >= 1
      ? wordMap.get(cjkCharsOnly.join('')) || null
      : null;

  return {
    raw,
    cleanSentence,
    totalChars: cjkCharsOnly.length,
    isSentence: cjkCharsOnly.length >= 2,
    segments,
    wordCount: wordSegs.length,
    sentencePinyin,
    sentenceViPhonetic,
    sentenceGloss,
    exactTranslationVi:
      exactPresetMatch?.viHint ||
      exactDictMatch?.exampleVi ||
      wholeWordMatch?.meaning ||
      '',
    grammarPattern,
    sentenceCalligraphyTips
  };
}
