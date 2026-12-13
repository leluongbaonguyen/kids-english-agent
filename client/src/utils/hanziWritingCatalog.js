/**
 * hanziWritingCatalog.js — Universal All-Hanzi Vocabulary Index & Cross-App Writing Bridge (V16.0)
 *
 * Extracts 100% of every unique Chinese character from:
 * - The full 2,310+ word CHINESE_DICTIONARY_DATABASE (HSK 1-6 & HSK 3.0 Bands 1-9)
 * - Official HSK 3.0 Handwriting Core Tiers (认写分离 手写汉字表)
 * - All 214 Kangxi Radicals (康熙部首)
 *
 * Enables instant stroke-order practice of ANY character in the vocabulary or pasted text!
 */

import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { HSK30_HANDWRITING_CORE_TIERS } from '../constants/hsk30OfficialMasterData.js';
import { ALL_214_KANGXI_RADICALS } from '../data/kangxi214Radicals.js';
import { splitPinyinWordToSyllables } from './pinyinToVi.js';

export const OPEN_HANZI_WRITING_EVENT = 'kids-open-hanzi-writing';
export const PENDING_HANZI_WRITE_KEY = 'kids_pending_hanzi_write_v16';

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

// In-memory mirror guarantees zero loss even during React Suspense / StrictMode double mounts!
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
      } catch {}
    }
    try {
      window.dispatchEvent(new CustomEvent(OPEN_HANZI_WRITING_EVENT, { detail: payload }));
    } catch {}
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
  } catch {}
}

export function consumePendingHanziWrite() {
  const found = peekPendingHanziWrite();
  clearPendingHanziWrite();
  return found;
}

let cachedCatalog = null;
let cachedCharMap = null;

function buildCatalogOnce() {
  if (cachedCatalog && cachedCharMap) {
    return { list: cachedCatalog, map: cachedCharMap };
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

  const ensureEntry = (ch) => {
    let rec = map.get(ch);
    if (!rec) {
      const hwTier = officialHandwriteTierMap.get(ch);
      rec = {
        char: ch,
        pinyin: '',
        hanViet: '',
        meaning: '',
        enWord: '',
        hsk: 6,
        hsk30Band: hwTier ? hwTier.band : 6,
        isExactSingleEntry: false,
        isHandwriteRequired: Boolean(hwTier),
        handwriteStage: hwTier?.stage || '',
        topics: new Set(),
        words: [],
        radical: radicalExactMap.get(ch) || radicalExampleMap.get(ch) || null
      };
      map.set(ch, rec);
    }
    return rec;
  };

  // 3. Extract EVERY unique Hanzi across all 2,310+ Dictionary entries
  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    const cleanHanzi = String(entry.hanziClean || entry.hanzi || '').replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
    const chars = Array.from(cleanHanzi);
    if (chars.length === 0) continue;

    const syllables = splitPinyinWordToSyllables(entry.pinyin || '');
    const hvTokens = String(entry.hanViet || '')
      .split(/[\s,;/•-]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const entryHsk = Number(entry.hsk) || 1;
    const entryBand = Number(entry.hsk30Band) || entryHsk;

    chars.forEach((ch, idx) => {
      const rec = ensureEntry(ch);
      if (entryHsk < rec.hsk) rec.hsk = entryHsk;
      if (entryBand < rec.hsk30Band) rec.hsk30Band = entryBand;
      if (entry.hsk30Write) rec.isHandwriteRequired = true;
      if (entry.topic) rec.topics.add(entry.topic);

      const isSingle = chars.length === 1;
      if (isSingle && !rec.isExactSingleEntry) {
        rec.isExactSingleEntry = true;
        rec.pinyin = entry.pinyin || rec.pinyin;
        rec.hanViet = entry.hanViet || rec.hanViet;
        rec.meaning = entry.meaning || rec.meaning;
        rec.enWord = entry.enWord || rec.enWord;
      } else {
        if (!rec.pinyin && syllables[idx]) rec.pinyin = syllables[idx];
        if (!rec.hanViet && hvTokens[idx]) rec.hanViet = hvTokens[idx];
        if (!rec.meaning) rec.meaning = entry.meaning || '';
        if (!rec.enWord && entry.enWord) rec.enWord = entry.enWord;
      }

      if (rec.words.length < 8 && !rec.words.some((w) => w.id === entry.id)) {
        rec.words.push({
          id: entry.id,
          hanzi: entry.hanzi,
          pinyin: entry.pinyin,
          hanViet: entry.hanViet,
          meaning: entry.meaning,
          hsk: entryHsk,
          hsk30Band: entryBand,
          topic: entry.topic
        });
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
      const wordsText = rec.words.map((w) => `${w.hanzi} ${w.pinyin} ${w.meaning}`).join(' ');
      const radText = rec.radical ? `${rec.radical.hv} ${rec.radical.meaning}` : '';
      return {
        ...rec,
        topics: topicsArr,
        searchHaystack: normalizeSearchStr(
          `${rec.char} ${rec.pinyin} ${rec.hanViet} ${rec.meaning} ${rec.enWord} ${topicsArr.join(' ')} ${radText} ${wordsText}`
        )
      };
    })
    .sort((a, b) => {
      if (a.hsk30Band !== b.hsk30Band) return a.hsk30Band - b.hsk30Band;
      if (a.isHandwriteRequired !== b.isHandwriteRequired) return a.isHandwriteRequired ? -1 : 1;
      return b.words.length - a.words.length;
    });

  cachedCatalog = list;
  cachedCharMap = new Map(list.map((r) => [r.char, r]));
  return { list: cachedCatalog, map: cachedCharMap };
}

export function getAllVocabHanziCatalog() {
  return buildCatalogOnce().list;
}

export function getHanziCharDetail(ch) {
  if (!ch) return null;
  const { map } = buildCatalogOnce();
  return map.get(ch) || null;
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
