/**
 * universal2000ExerciseBank.js — Universal +2,000 Ultra-Detailed Bilingual Exercise Engine.
 *
 * Exact, verified, zero-duplicate distribution:
 *   • 2,000 hand-authored exercises total (1,000 EN + 1,000 ZH)
 *   • 1,000 Daily Communication (Giao tiếp đời sống hằng ngày) + 1,000 Academic Discourse (Học thuật chuẩn)
 *   • Evenly distributed across ALL 20 system buckets (exact 100 unique exercises per bucket = 2,000):
 *       - 6 Exercise Modes  (6 × 100 = 600): mcq, scramble, translate, write_hanzi, vi_to_build, image_guess
 *       - 8 Super 3D Games  (8 × 100 = 800): tower, maze, treasure, pet, garden, brain_sprint, monopoly, dino_runner
 *       - 6 Academic & Quiz Hubs (6 × 100 = 600): campaign_300, co_study_p2p, en_theory_lab, reflex_en_quiz, zh_theory_lab, hsk_review_academic
 *   • Every single bucket has exact 50 Daily Communication + 50 Academic Discourse!
 */

import { UNIVERSAL_EN_DAILY_PACKS } from './universal2000EnDaily.js';
import { UNIVERSAL_EN_ACADEMIC_PACKS } from './universal2000EnAcademic.js';
import { UNIVERSAL_ZH_DAILY_PACKS } from './universal2000ZhDaily.js';
import { UNIVERSAL_ZH_ACADEMIC_PACKS } from './universal2000ZhAcademic.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';

export const UNIVERSAL_2000_TOTAL = 2000;
export const UNIVERSAL_2000_PER_BUCKET = 100;

export const UNIVERSAL_2000_BUCKETS = [
  // Group 1: 6 Exercise Modes (6 × 100 = 600 — each 50 EN + 50 ZH, 50 Daily + 50 Academic)
  { id: 'mode_mcq', group: 'mode', targetId: 'mcq', defaultMode: 'mcq', langScope: 'both', emoji: '🎯', name: 'Trắc Nghiệm Ngữ Cảnh', shortName: 'Trắc Nghiệm', targetCount: 100, gradient: 'from-cyan-500 to-blue-600' },
  { id: 'mode_scramble', group: 'mode', targetId: 'scramble', defaultMode: 'scramble', langScope: 'both', emoji: '🧩', name: 'Ghép Câu Chuẩn Cú Pháp', shortName: 'Ghép Câu', targetCount: 100, gradient: 'from-fuchsia-500 to-purple-600' },
  { id: 'mode_translate', group: 'mode', targetId: 'translate', defaultMode: 'translate', langScope: 'both', emoji: '🌐', name: 'Phiên Dịch Song Ngữ', shortName: 'Phiên Dịch', targetCount: 100, gradient: 'from-emerald-500 to-teal-600' },
  { id: 'mode_write_hanzi', group: 'mode', targetId: 'write_hanzi', defaultMode: 'write_hanzi', langScope: 'both', emoji: '✍️', name: 'Viết Hán Tự & Đánh Vần', shortName: 'Viết & Đánh Vần', targetCount: 100, gradient: 'from-amber-500 to-rose-500' },
  { id: 'mode_vi_to_build', group: 'mode', targetId: 'vi_to_build', defaultMode: 'vi_to_build', langScope: 'both', emoji: '⚡', name: 'Việt → Anh / Trung', shortName: 'Việt → Anh/Trung', targetCount: 100, gradient: 'from-indigo-500 to-cyan-500' },
  { id: 'mode_image_guess', group: 'mode', targetId: 'image_guess', defaultMode: 'image_guess', langScope: 'both', emoji: '🖼️', name: 'Nhìn Biểu Tượng Đoán Nghĩa', shortName: 'Đoán Hình 3D', targetCount: 100, gradient: 'from-pink-500 to-amber-500' },

  // Group 2: 8 Super 3D Arena Games (8 × 100 = 800 — each 50 EN + 50 ZH, 50 Daily + 50 Academic)
  { id: 'game_tower', group: 'game', targetId: 'tower', defaultMode: 'mcq', langScope: 'both', emoji: '🗼', name: 'Leo Tháp Trí Tuệ 3D', shortName: 'Leo Tháp', targetCount: 100, gradient: 'from-amber-500 to-orange-600' },
  { id: 'game_maze', group: 'game', targetId: 'maze', defaultMode: 'scramble', langScope: 'both', emoji: '🌀', name: 'Mê Cung Tri Thức 3D', shortName: 'Mê Cung', targetCount: 100, gradient: 'from-cyan-500 to-indigo-600' },
  { id: 'game_treasure', group: 'game', targetId: 'treasure', defaultMode: 'translate', langScope: 'both', emoji: '🏴‍☠️', name: 'Săn Kho Báu Đảo Hoang', shortName: 'Săn Kho Báu', targetCount: 100, gradient: 'from-yellow-500 to-amber-600' },
  { id: 'game_pet', group: 'game', targetId: 'pet', defaultMode: 'mcq', langScope: 'both', emoji: '🐾', name: 'Thánh Địa Thú Cưng IQ', shortName: 'Thú Cưng IQ', targetCount: 100, gradient: 'from-pink-500 to-rose-500' },
  { id: 'game_garden', group: 'game', targetId: 'garden', defaultMode: 'image_guess', langScope: 'both', emoji: '🌻', name: 'Khu Vườn Tri Thức', shortName: 'Khu Vườn', targetCount: 100, gradient: 'from-emerald-500 to-green-600' },
  { id: 'game_brain_sprint', group: 'game', targetId: 'brain_sprint', defaultMode: 'vi_to_build', langScope: 'both', emoji: '📺', name: 'Gameshow Siêu Trí Tuệ', shortName: 'Siêu Trí Tuệ', targetCount: 100, gradient: 'from-purple-500 to-fuchsia-600' },
  { id: 'game_monopoly', group: 'game', targetId: 'monopoly', defaultMode: 'mcq', langScope: 'both', emoji: '🎲', name: 'Cờ Tỉ Phú Song Ngữ 3D', shortName: 'Cờ Tỉ Phú', targetCount: 100, gradient: 'from-sky-500 to-blue-600' },
  { id: 'game_dino_runner', group: 'game', targetId: 'dino_runner', defaultMode: 'mcq', langScope: 'both', emoji: '🦖', name: 'Khủng Long Vượt Chướng Ngại', shortName: 'Khủng Long', targetCount: 100, gradient: 'from-lime-500 to-emerald-600' },

  // Group 3: 6 Academic, Campaign, P2P, Reflex & Theory Hubs (6 × 100 = 600)
  { id: 'campaign_300', group: 'hub', targetId: 'campaign_300', defaultMode: 'mcq', langScope: 'both', emoji: '🗺️', name: 'Chiến Dịch 300 Ải & Boss', shortName: '300 Ải Chiến Dịch', targetCount: 100, gradient: 'from-violet-500 to-indigo-600' },
  { id: 'co_study_p2p', group: 'hub', targetId: 'co_study_p2p', defaultMode: 'mcq', langScope: 'both', emoji: '👥', name: 'Học Chung 2–6 Máy (P2P)', shortName: 'Học Chung P2P', targetCount: 100, gradient: 'from-teal-500 to-cyan-600' },
  { id: 'en_theory_lab', group: 'hub', targetId: 'en_theory_lab', defaultMode: 'mcq', langScope: 'en', emoji: '🇬🇧', name: 'Lý Thuyết Tiếng Anh A0→C2', shortName: 'Lý Thuyết Anh', targetCount: 100, gradient: 'from-blue-500 to-indigo-600' },
  { id: 'reflex_en_quiz', group: 'hub', targetId: 'reflex_en_quiz', defaultMode: 'mcq', langScope: 'en', emoji: '⚡', name: 'Đấu Trường Phản Xạ 15 Giây', shortName: 'Phản Xạ 15s', targetCount: 100, gradient: 'from-pink-500 to-purple-600' },
  { id: 'zh_theory_lab', group: 'hub', targetId: 'zh_theory_lab', defaultMode: 'mcq', langScope: 'zh', emoji: '🇨🇳', name: 'Lý Thuyết Tiếng Trung HSK 1→9', shortName: 'Lý Thuyết Trung', targetCount: 100, gradient: 'from-rose-500 to-red-600' },
  { id: 'hsk_review_academic', group: 'hub', targetId: 'hsk_review_academic', defaultMode: 'mcq', langScope: 'zh', emoji: '🏮', name: 'Ôn Tập HSK 3.0 & Học Thuật ZH', shortName: 'HSK 3.0 & Học Thuật', targetCount: 100, gradient: 'from-amber-500 to-red-600' }
];

export const BUCKET_BY_ID = Object.fromEntries(UNIVERSAL_2000_BUCKETS.map((b) => [b.id, b]));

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

function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildLetterHint(term, lang) {
  const clean = String(term || '').trim();
  const chars = Array.from(clean);
  if (chars.length <= 1) return clean;
  if (lang === 'zh') {
    return `${chars[0]}${' _'.repeat(Math.max(1, chars.length - 1))}`;
  }
  if (chars.length <= 3) return `${chars[0]}${'_'.repeat(chars.length - 1)}`;
  return `${chars[0]}${'_'.repeat(Math.max(1, chars.length - 2))}${chars[chars.length - 1]}`;
}

function flattenInterleavedPacks(packs, lang) {
  // Interleave across all 20 packs (round-robin by itemIdx 0..24) so every bucket
  // receives balanced coverage of ALL 20 communication / academic patterns!
  const out = [];
  const maxItems = Math.max(...packs.map((p) => p.items.length));
  for (let itemIdx = 0; itemIdx < maxItems; itemIdx += 1) {
    for (let packIdx = 0; packIdx < packs.length; packIdx += 1) {
      const pack = packs[packIdx];
      const raw = pack.items[itemIdx];
      if (!raw) continue;
      if (lang === 'en') {
        const [chunked, target, distractors, sentenceVi, targetMeaning, ipa, writeWord, microNote] = raw;
        const chunks = chunked.split('|').map((s) => s.trim()).filter(Boolean);
        const sentence = chunks.join(' ').replace(/\s+/g, ' ').trim();
        out.push({
          uid: `u2000_raw:${pack.patternId}:${itemIdx}`,
          lang: 'en',
          register: pack.register,
          registerLabel: pack.register === 'academic' ? '🎓 Học thuật chuẩn' : '💬 Giao tiếp hằng ngày',
          patternId: pack.patternId,
          grammarPatternName: pack.name,
          grammarFormula: pack.formula,
          structureTip: pack.structureTip,
          semanticNuance: pack.semanticNuance,
          communicativeContext: pack.communicativeContext,
          domainId: pack.domainId,
          cefr: pack.cefr,
          hsk: 0,
          academicLevel: pack.academicLevel,
          tier: pack.tier,
          emoji: pack.emoji,
          icon3dUrl: getFluent3DEmojiUrl(pack.emoji) || null,
          topic: pack.topic,
          pos: pack.pos,
          chunks,
          sentence,
          sentencePhonetic: '',
          sentenceViPhonetic: '',
          sentenceVi,
          term: target,
          phonetic: ipa,
          viPhonetic: '',
          hanViet: '',
          meaning: targetMeaning,
          distractors,
          writeTerm: writeWord,
          microNote
        });
      } else {
        const [chunked, sentencePinyin, target, targetPinyin, distractors, sentenceVi, targetMeaning, hanViet, writeHanzi, microNote] = raw;
        const chunks = chunked.split('|').map((s) => s.trim()).filter(Boolean);
        const sentence = chunks.join('');
        const viPhonetic = convertPinyinSentenceToVi(targetPinyin, { hanziContext: target });
        const sentenceViPhonetic = convertPinyinSentenceToVi(sentencePinyin, { hanziContext: sentence });
        out.push({
          uid: `u2000_raw:${pack.patternId}:${itemIdx}`,
          lang: 'zh',
          register: pack.register,
          registerLabel: pack.register === 'academic' ? '🎓 Học thuật chuẩn' : '💬 Giao tiếp hằng ngày',
          patternId: pack.patternId,
          grammarPatternName: pack.name,
          grammarFormula: pack.formula,
          structureTip: pack.structureTip,
          semanticNuance: pack.semanticNuance,
          communicativeContext: pack.communicativeContext,
          domainId: pack.domainId,
          cefr: pack.cefr,
          hsk: pack.hsk || 3,
          academicLevel: pack.academicLevel,
          tier: pack.tier,
          emoji: pack.emoji,
          icon3dUrl: getFluent3DEmojiUrl(pack.emoji) || null,
          topic: pack.topic,
          pos: pack.pos,
          chunks,
          sentence,
          sentencePhonetic: sentencePinyin,
          sentenceViPhonetic,
          sentenceVi,
          term: target,
          phonetic: targetPinyin,
          viPhonetic,
          hanViet,
          meaning: targetMeaning,
          distractors,
          writeTerm: writeHanzi,
          microNote
        });
      }
    }
  }
  return out;
}

let cachedCatalog = null;
let cachedByBucket = null;

registerSubsystem({
  id: 'universal_2000_exercise_bank',
  name: 'Kho +2,000 Bài Tập Giao Tiếp & Học Thuật',
  category: 'data',
  routeScope: ['super_arena', 'games', 'quiz', 'co_study', 'english_theory', 'chinese_theory', 'chinese_dict'],
  estMemoryMB: 6.8,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    cachedCatalog = null;
    cachedByBucket = null;
  }
});

/**
 * Builds and caches the exact 2,000-entry Universal Bilingual Exercise Catalog
 * distributed evenly across all 20 buckets (exact 100 unique exercises per bucket).
 */
export function getUniversal2000Catalog() {
  if (cachedCatalog) return cachedCatalog;

  const enDaily = flattenInterleavedPacks(UNIVERSAL_EN_DAILY_PACKS, 'en');       // 500
  const enAcademic = flattenInterleavedPacks(UNIVERSAL_EN_ACADEMIC_PACKS, 'en'); // 500
  const zhDaily = flattenInterleavedPacks(UNIVERSAL_ZH_DAILY_PACKS, 'zh');       // 500
  const zhAcademic = flattenInterleavedPacks(UNIVERSAL_ZH_ACADEMIC_PACKS, 'zh'); // 500

  let enDIdx = 0;
  let enAIdx = 0;
  let zhDIdx = 0;
  let zhAIdx = 0;

  const catalog = [];
  const byBucket = new Map();
  let globalIdx = 0;

  for (const bucket of UNIVERSAL_2000_BUCKETS) {
    const items = [];
    if (bucket.langScope === 'both') {
      // Exact 25 EN-Daily + 25 EN-Academic + 25 ZH-Daily + 25 ZH-Academic = 100
      for (let i = 0; i < 25; i += 1) {
        items.push(enDaily[enDIdx++]);
        items.push(zhDaily[zhDIdx++]);
        items.push(enAcademic[enAIdx++]);
        items.push(zhAcademic[zhAIdx++]);
      }
    } else if (bucket.langScope === 'en') {
      // Exact 50 EN-Daily + 50 EN-Academic = 100
      for (let i = 0; i < 50; i += 1) {
        items.push(enDaily[enDIdx++]);
        items.push(enAcademic[enAIdx++]);
      }
    } else {
      // Exact 50 ZH-Daily + 50 ZH-Academic = 100
      for (let i = 0; i < 50; i += 1) {
        items.push(zhDaily[zhDIdx++]);
        items.push(zhAcademic[zhAIdx++]);
      }
    }

    const bucketAssigned = [];
    for (let slotIdx = 0; slotIdx < items.length; slotIdx += 1) {
      const base = items[slotIdx];
      const entry = {
        ...base,
        globalIdx,
        slotIdx,
        bucketId: bucket.id,
        bucketGroup: bucket.group,
        bucketName: bucket.name,
        bucketEmoji: bucket.emoji,
        defaultMode: bucket.defaultMode,
        exerciseId: `u2000:${bucket.id}:${slotIdx}`
      };
      catalog.push(entry);
      bucketAssigned.push(entry);
      globalIdx += 1;
    }
    byBucket.set(bucket.id, bucketAssigned);
  }

  cachedCatalog = catalog;
  cachedByBucket = byBucket;
  markSubsystemActive('universal_2000_exercise_bank', 6.8);
  return cachedCatalog;
}

export function getUniversal2000BucketEntries(bucketId) {
  getUniversal2000Catalog();
  return cachedByBucket.get(bucketId) || [];
}

/**
 * Returns live summary metrics for all 2,000 exercises across all 20 buckets.
 */
export function getUniversal2000Summary(seenIds = []) {
  const catalog = getUniversal2000Catalog();
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);

  let doneTotal = 0;
  let enCount = 0;
  let zhCount = 0;
  let dailyCount = 0;
  let academicCount = 0;

  const byBucket = UNIVERSAL_2000_BUCKETS.map((b) => {
    const entries = getUniversal2000BucketEntries(b.id);
    let doneCount = 0;
    let bEn = 0;
    let bZh = 0;
    let bDaily = 0;
    let bAcademic = 0;
    for (const e of entries) {
      if (seenSet.has(e.exerciseId)) doneCount += 1;
      if (e.lang === 'en') bEn += 1;
      else bZh += 1;
      if (e.register === 'daily_comm') bDaily += 1;
      else bAcademic += 1;
    }
    doneTotal += doneCount;
    enCount += bEn;
    zhCount += bZh;
    dailyCount += bDaily;
    academicCount += bAcademic;
    return {
      ...b,
      total: entries.length,
      doneCount,
      enCount: bEn,
      zhCount: bZh,
      dailyCount: bDaily,
      academicCount: bAcademic,
      pct: entries.length ? Math.round((doneCount / entries.length) * 100) : 0
    };
  });

  return {
    total: catalog.length,
    doneTotal,
    pctTotal: catalog.length ? Math.round((doneTotal / catalog.length) * 100) : 0,
    enCount,
    zhCount,
    dailyCount,
    academicCount,
    bucketCount: UNIVERSAL_2000_BUCKETS.length,
    perBucket: UNIVERSAL_2000_PER_BUCKET,
    byBucket,
    byGroup: {
      mode: byBucket.filter((b) => b.group === 'mode'),
      game: byBucket.filter((b) => b.group === 'game'),
      hub: byBucket.filter((b) => b.group === 'hub')
    }
  };
}

function maskTargetInSentence(sentence, target) {
  const s = String(sentence || '');
  const t = String(target || '');
  if (!t) return s;
  const rx = new RegExp(escapeRegExp(t), 'i');
  if (rx.test(s)) return s.replace(rx, '_____');
  return s;
}

function pickSiblingEntries(entry, catalog, count, rng, keyFn) {
  const sameLangReg = catalog.filter(
    (x) => x.exerciseId !== entry.exerciseId && x.lang === entry.lang && x.register === entry.register
  );
  const pool = sameLangReg.length >= count * 2
    ? sameLangReg
    : catalog.filter((x) => x.exerciseId !== entry.exerciseId && x.lang === entry.lang);
  const usedKeys = new Set([String(keyFn(entry) || '').trim().toLowerCase()]);
  const picked = [];
  const shuffled = shuffleWithRng(pool, rng);
  for (const cand of shuffled) {
    const k = String(keyFn(cand) || '').trim().toLowerCase();
    if (!k || usedKeys.has(k)) continue;
    usedKeys.add(k);
    picked.push(cand);
    if (picked.length >= count) break;
  }
  return picked;
}

/**
 * Transforms any Universal +2,000 entry into a full SuperExerciseRunner exercise object
 * supporting ALL 6 interactive modes ('mcq', 'translate', 'scramble', 'vi_to_build', 'write_hanzi', 'image_guess').
 */
export function buildUniversalExercise(entry, modeOverride = null, seed = 1) {
  const catalog = getUniversal2000Catalog();
  const mode = modeOverride || entry.defaultMode || 'mcq';
  const rng = mulberry32(hashStr(`${entry.exerciseId}:${mode}:${seed}`));

  const keywordChips = [
    { label: entry.term, note: `Từ khóa trọng tâm (${entry.meaning})` },
    { label: entry.cefr + (entry.hsk ? ` • HSK ${entry.hsk}` : ''), note: entry.registerLabel },
    { label: entry.pos, note: entry.topic }
  ];

  const baseMeta = {
    exerciseId: entry.exerciseId,
    uid: entry.uid,
    isUniversal2000: true,
    bucketId: entry.bucketId,
    bucketGroup: entry.bucketGroup,
    bucketName: entry.bucketName,
    bankIdx: entry.globalIdx,
    bankDisplayIdx: entry.globalIdx + 1,
    bankTotal: UNIVERSAL_2000_TOTAL,
    mode,
    lang: entry.lang,
    tier: entry.tier,
    academicLevel: entry.academicLevel,
    register: entry.register,
    registerLabel: entry.registerLabel,
    cefr: entry.cefr,
    hsk: entry.hsk,
    domainId: entry.domainId,
    term: entry.term,
    phonetic: entry.phonetic,
    subPhonetic: entry.lang === 'zh' ? entry.viPhonetic : '',
    viPhonetic: entry.viPhonetic,
    sentenceViPhonetic: entry.sentenceViPhonetic,
    meaning: entry.meaning,
    pos: entry.pos,
    topic: entry.topic,
    sentence: entry.sentence,
    sentencePhonetic: entry.sentencePhonetic,
    sentenceVi: entry.sentenceVi,
    emoji: entry.emoji,
    icon3dUrl: entry.icon3dUrl,
    colorHex: '',
    strokes: 0,
    radical: '',
    hanViet: entry.hanViet,
    letterHint: buildLetterHint(mode === 'write_hanzi' ? entry.writeTerm : entry.term, entry.lang),
    grammarPatternName: entry.grammarPatternName,
    grammarFormula: entry.grammarFormula,
    structureTip: entry.structureTip,
    semanticNuance: entry.semanticNuance,
    communicativeContext: entry.communicativeContext,
    microNote: entry.microNote,
    explanationWhy: `${entry.microNote} • ${entry.structureTip}`,
    keywordChips
  };

  // 1. MCQ: Authentic Context Cloze with curated POS-matched distractors (ZERO leak!)
  if (mode === 'mcq') {
    const cloze = maskTargetInSentence(entry.sentence, entry.term);
    const rawOpts = [
      { id: `${entry.exerciseId}:ok`, label: entry.term, sub: '', isCorrect: true },
      ...entry.distractors.slice(0, 3).map((d, i) => ({
        id: `${entry.exerciseId}:d${i}`,
        label: d,
        sub: '',
        isCorrect: false
      }))
    ];
    return {
      ...baseMeta,
      interaction: 'choice',
      badge: `${entry.registerLabel} • 🎯 Điền cấu trúc & ngữ nghĩa chuẩn`,
      prompt: cloze,
      promptSub: `Nghĩa câu: “${entry.sentenceVi}” • ${entry.cefr}${entry.hsk ? ` • HSK ${entry.hsk}` : ''}`,
      audioText: entry.sentence,
      options: shuffleWithRng(rawOpts, rng),
      answerDisplay: `${entry.term}${entry.phonetic ? ` (${entry.phonetic}${entry.viPhonetic ? ` • 🗣️ ${entry.viPhonetic}` : ''})` : ''} — ${entry.meaning}`
    };
  }

  // 2. TRANSLATE: Full sentence EN/ZH -> exact Vietnamese translation (register-matched distractors)
  if (mode === 'translate') {
    const siblings = pickSiblingEntries(entry, catalog, 3, rng, (x) => x.sentenceVi);
    const options = shuffleWithRng(
      [
        { id: `${entry.exerciseId}:ok`, label: entry.sentenceVi, sub: '', isCorrect: true },
        ...siblings.map((s, i) => ({
          id: `${entry.exerciseId}:t${i}`,
          label: s.sentenceVi,
          sub: '',
          isCorrect: false
        }))
      ],
      rng
    );
    return {
      ...baseMeta,
      interaction: 'choice',
      badge: `${entry.registerLabel} • 🌐 Dịch sát cấu trúc & sắc thái ngữ nghĩa`,
      prompt: entry.sentence,
      promptSub:
        entry.lang === 'zh'
          ? `${entry.sentencePhonetic}${entry.sentenceViPhonetic ? ` • 🗣️ ${entry.sentenceViPhonetic}` : ''}`
          : `Cấu trúc: ${entry.grammarPatternName} (${entry.cefr})`,
      audioText: entry.sentence,
      options,
      answerDisplay: entry.sentenceVi
    };
  }

  // 3. SCRAMBLE: Syntactically intact phrase chunks -> complete sentence
  if (mode === 'scramble') {
    const tokens = entry.chunks.length >= 2 ? entry.chunks : [entry.sentence];
    let shuffled = shuffleWithRng(
      tokens.map((t, i) => ({ id: `u_t_${i}`, text: t })),
      rng
    );
    if (shuffled.length >= 2 && shuffled.every((x, idx) => x.text === tokens[idx])) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: `${entry.registerLabel} • 🧩 Ghép cụm từ đúng trật tự cú pháp`,
      prompt: `Sắp xếp thành câu chuẩn nghĩa: “${entry.sentenceVi}”`,
      promptSub:
        entry.lang === 'zh'
          ? `Pinyin: ${entry.sentencePhonetic}${entry.sentenceViPhonetic ? ` • 🗣️ ${entry.sentenceViPhonetic}` : ''}`
          : `Cấu trúc: ${entry.grammarPatternName} • ${entry.cefr}`,
      audioText: entry.sentence,
      targetTokens: tokens,
      shuffledTiles: shuffled,
      joiner: entry.lang === 'zh' ? '' : ' ',
      answerDisplay: entry.sentence
    };
  }

  // 4. VI_TO_BUILD: Vietnamese sentence -> build EN/ZH sentence with 1 smart decoy tile
  if (mode === 'vi_to_build') {
    const tokens = entry.chunks.length >= 2 ? entry.chunks : [entry.sentence];
    const decoyText = entry.distractors[0] || '';
    const decoyTiles =
      decoyText && !tokens.some((tok) => tok.toLowerCase() === decoyText.toLowerCase())
        ? [{ id: 'u_decoy_0', text: decoyText, isDecoy: true }]
        : [];
    let allTiles = shuffleWithRng(
      [...tokens.map((t, i) => ({ id: `u_t_${i}`, text: t, isDecoy: false })), ...decoyTiles],
      rng
    );
    if (allTiles.length >= 2 && allTiles.slice(0, tokens.length).every((x, idx) => x.text === tokens[idx])) {
      [allTiles[0], allTiles[1]] = [allTiles[1], allTiles[0]];
    }
    return {
      ...baseMeta,
      interaction: 'tile_order',
      badge: `${entry.registerLabel} • ⚡ Chuyển ngữ Việt → ${entry.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh'}`,
      prompt: entry.sentenceVi,
      promptSub: `Cấu trúc gợi ý: ${entry.grammarFormula} (⚠️ Tránh chọn nhầm mảnh nhiễu!)`,
      audioText: entry.sentence,
      targetTokens: tokens,
      shuffledTiles: allTiles,
      joiner: entry.lang === 'zh' ? '' : ' ',
      answerDisplay: entry.sentence
    };
  }

  // 5. WRITE_HANZI: Pure-CJK Hanzi writing (ZH) / Academic-Daily English spelling (EN)
  if (mode === 'write_hanzi') {
    const targetWrite = entry.writeTerm || entry.term;
    const rawChars = Array.from(targetWrite);
    const siblings = pickSiblingEntries(entry, catalog, 2, rng, (x) => x.writeTerm);
    const extraPool = [];
    for (const s of siblings) {
      for (const ch of Array.from(s.writeTerm || '')) {
        if (!rawChars.includes(ch) && !extraPool.includes(ch)) {
          extraPool.push(ch);
          if (extraPool.length >= 3) break;
        }
      }
      if (extraPool.length >= 3) break;
    }
    const tiles = shuffleWithRng(
      [
        ...rawChars.map((c, i) => ({ id: `w_${i}`, text: c, isDecoy: false })),
        ...extraPool.map((c, i) => ({ id: `wx_${i}`, text: c, isDecoy: true }))
      ],
      rng
    );
    const writeViPhonetic =
      entry.lang === 'zh'
        ? (targetWrite === entry.term ? entry.viPhonetic : convertPinyinSentenceToVi(entry.phonetic, { hanziContext: targetWrite }))
        : '';
    return {
      ...baseMeta,
      term: targetWrite,
      interaction: 'write_construct',
      badge:
        entry.lang === 'zh'
          ? `${entry.registerLabel} • ✍️ Viết Hán tự chuẩn nét`
          : `${entry.registerLabel} • 🔤 ĐÁNH VẦN & CHÍNH TẢ TIẾNG ANH`,
      prompt:
        entry.lang === 'zh'
          ? `Viết Hán tự trọng tâm trong câu: “${entry.sentenceVi}”`
          : `Đánh vần từ khóa trọng tâm trong câu: “${entry.sentenceVi}”`,
      promptSub:
        entry.lang === 'zh'
          ? `Ngữ cảnh: ${maskTargetInSentence(entry.sentence, targetWrite)} • Hán–Việt: ${entry.hanViet}${writeViPhonetic ? ` • 🗣️ ${writeViPhonetic}` : ''}`
          : `Ngữ cảnh: ${maskTargetInSentence(entry.sentence, targetWrite)} • IPA: ${entry.phonetic}`,
      audioText: targetWrite,
      expectedText: targetWrite,
      charCount: rawChars.length,
      shuffledTiles: tiles,
      answerDisplay:
        entry.lang === 'zh'
          ? `${targetWrite} (${entry.phonetic}${writeViPhonetic ? ` • 🗣️ ${writeViPhonetic}` : ''}) — ${entry.meaning}`
          : `${targetWrite} (${entry.phonetic}) — ${entry.meaning}`
    };
  }

  // 6. IMAGE_GUESS: Visual 3D topic icon + contextual meaning choice
  const siblings = pickSiblingEntries(entry, catalog, 3, rng, (x) => x.meaning);
  const options = shuffleWithRng(
    [
      { id: `${entry.exerciseId}:ok`, label: entry.meaning, sub: `${entry.term}${entry.phonetic ? ` (${entry.phonetic})` : ''}`, isCorrect: true },
      ...siblings.map((s, i) => ({
        id: `${entry.exerciseId}:img${i}`,
        label: s.meaning,
        sub: `${s.term}${s.phonetic ? ` (${s.phonetic})` : ''}`,
        isCorrect: false
      }))
    ],
    rng
  );
  return {
    ...baseMeta,
    interaction: 'image_choice',
    badge: `${entry.registerLabel} • 🖼️ Biểu tượng 3D & Ngữ nghĩa thực tế`,
    prompt: `Trong ngữ cảnh “${entry.sentence}”, cụm "${entry.term}" mang nghĩa nào?`,
    promptSub: `${entry.topic} • ${entry.pos} • ${entry.cefr}${entry.hsk ? ` • HSK ${entry.hsk}` : ''}`,
    audioText: entry.sentence,
    options,
    answerDisplay: `${entry.term} (${entry.phonetic}${entry.viPhonetic ? ` • 🗣️ ${entry.viPhonetic}` : ''}) — ${entry.meaning}`
  };
}

/**
 * Draws an unseen, non-repeating batch of ultra-detailed exercises from the Universal +2,000 Bank
 * filtered by bucketId, language, register ('all' | 'daily_comm' | 'academic'), and mode.
 */
export function getUniversal2000Batch({
  bucketId = 'all',
  mode = null,
  langFilter = 'both',
  registerFilter = 'all',
  tier = null,
  count = 10,
  seenIds = [],
  sessionSalt = Date.now()
} = {}) {
  const all = bucketId && bucketId !== 'all'
    ? getUniversal2000BucketEntries(bucketId)
    : getUniversal2000Catalog();

  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const rng = mulberry32(hashStr(`u2000batch:${bucketId}:${mode}:${langFilter}:${registerFilter}:${tier}:${sessionSalt}`));

  let filtered = all.filter((e) => {
    if (langFilter && langFilter !== 'both' && e.lang !== langFilter) return false;
    if (registerFilter && registerFilter !== 'all' && e.register !== registerFilter) return false;
    return true;
  });

  if (filtered.length === 0) filtered = all;

  // Soft tier prioritization when requested, while keeping access to the full bucket
  let prioritized = filtered;
  if (Number.isFinite(Number(tier)) && Number(tier) > 0) {
    const t = Number(tier);
    const near = filtered.filter((e) => Math.abs(e.tier - t) <= 3);
    if (near.length >= count) prioritized = near;
  }

  const unseen = shuffleWithRng(prioritized.filter((e) => !seenSet.has(e.exerciseId)), rng);
  const unseenRest = shuffleWithRng(
    filtered.filter((e) => !seenSet.has(e.exerciseId) && !unseen.includes(e)),
    rng
  );
  const seenFallback = shuffleWithRng(filtered.filter((e) => seenSet.has(e.exerciseId)), rng);

  const chosen = [...unseen, ...unseenRest, ...seenFallback].slice(0, count);
  const modeCycle = ['mcq', 'translate', 'scramble', 'vi_to_build', 'write_hanzi', 'image_guess'];

  return chosen.map((entry, idx) => {
    const targetMode =
      mode === 'mixed' || mode === 'brain_sprint'
        ? modeCycle[(idx + entry.slotIdx) % modeCycle.length]
        : mode || entry.defaultMode || 'mcq';
    return buildUniversalExercise(entry, targetMode, sessionSalt + idx * 97 + entry.globalIdx);
  });
}

/**
 * Adapter 1: Theory Quiz Lab (EnglishTheoryMasterPage & ChineseTheoryMasterPage)
 * Returns the dedicated 100 ultra-detailed EN or ZH theory questions (50 Daily + 50 Academic).
 */
export function getUniversalTheoryQuizItems(lang = 'en') {
  const bucketId = lang === 'zh' ? 'zh_theory_lab' : 'en_theory_lab';
  const entries = getUniversal2000BucketEntries(bucketId);
  return entries.map((e, idx) => {
    const rng = mulberry32(hashStr(`theory_q:${e.exerciseId}:${idx}`));
    const options = shuffleWithRng([e.term, ...e.distractors.slice(0, 3)], rng);
    const cloze = maskTargetInSentence(e.sentence, e.term);
    return {
      id: e.exerciseId,
      isUniversal2000: true,
      bucketId: e.bucketId,
      domainId: e.domainId,
      level: `${e.cefr}${e.hsk ? ` • HSK ${e.hsk}` : ''}`,
      register: e.register,
      registerLabel: e.registerLabel,
      patternName: e.grammarPatternName,
      formula: e.grammarFormula,
      question: `[${e.register === 'academic' ? 'Học thuật' : 'Giao tiếp'}] Điền cấu trúc chuẩn: "${cloze}" — (${e.sentenceVi})`,
      options,
      answer: e.term,
      explain: `${e.microNote} | Công thức: ${e.grammarFormula} | Sắc thái: ${e.semanticNuance} | Ứng dụng: ${e.communicativeContext}`,
      sentence: e.sentence,
      sentencePinyin: e.sentencePhonetic,
      sentenceViPhonetic: e.sentenceViPhonetic,
      sentenceVi: e.sentenceVi,
      term: e.term,
      phonetic: e.phonetic,
      viPhonetic: e.viPhonetic,
      hanViet: e.hanViet
    };
  });
}

/**
 * Adapter 2: Co-Study 2–6 Máy P2P Speed Quiz (CoStudyMultiplayerHub.jsx)
 * Draws from the dedicated 100 bilingual exercises in 'co_study_p2p'.
 */
export function getUniversalCoStudyQuizPool(langMode = 'both', count = 10, salt = Date.now()) {
  const entries = getUniversal2000BucketEntries('co_study_p2p');
  const rng = mulberry32(hashStr(`costudy:${langMode}:${count}:${salt}`));
  const filtered = entries.filter((e) => langMode === 'both' || e.lang === langMode);
  const picked = shuffleWithRng(filtered, rng).slice(0, count);
  return picked.map((e) => {
    const cloze = maskTargetInSentence(e.sentence, e.term);
    const opts = shuffleWithRng([e.term, ...e.distractors.slice(0, 3)], rng);
    return {
      id: e.exerciseId,
      isUniversal2000: true,
      lang: e.lang,
      registerLabel: e.registerLabel,
      prompt: cloze,
      subPrompt: `${e.sentenceVi} • ${e.grammarPatternName}`,
      emoji: e.emoji,
      correctAnswer: e.term,
      options: opts,
      explain: `${e.microNote} (${e.grammarFormula})`,
      audioText: e.sentence
    };
  });
}

/**
 * Adapter 3: Đấu Trường Phản Xạ 15 Giây (KidsEnglishDashboard.jsx)
 * Returns the dedicated 100 English communication & academic cards from 'reflex_en_quiz'.
 */
export function getUniversalReflexQuizCards() {
  const entries = getUniversal2000BucketEntries('reflex_en_quiz');
  return entries.map((e) => ({
    id: e.exerciseId,
    isUniversal2000: true,
    word: e.term,
    ipa: e.phonetic,
    meaning: e.meaning,
    example: e.sentence,
    exampleVi: e.sentenceVi,
    sentence: e.sentence,
    sentenceVi: e.sentenceVi,
    level: e.cefr,
    category: e.register === 'academic' ? 'ACADEMIC' : 'DAILY_COMM',
    hint: `${e.registerLabel} • ${e.topic}`,
    emoji: e.emoji,
    image: e.emoji,
    icon3dUrl: e.icon3dUrl,
    grammarPatternName: e.grammarPatternName,
    grammarFormula: e.grammarFormula,
    semanticNuance: e.semanticNuance,
    microNote: e.microNote,
    customDistractors: e.distractors
  }));
}

/**
 * Adapter 4: HSK 3.0 Daily Review & Academic Chinese Booster (Hsk30DailyReviewPanel.jsx)
 * Returns ultra-detailed Chinese daily + academic exercises from 'hsk_review_academic' (100 ZH items).
 */
export function getUniversalHskAcademicExercises(registerFilter = 'all', count = 10, salt = Date.now()) {
  return getUniversal2000Batch({
    bucketId: 'hsk_review_academic',
    mode: 'mcq',
    langFilter: 'zh',
    registerFilter,
    count,
    sessionSalt: salt
  });
}
