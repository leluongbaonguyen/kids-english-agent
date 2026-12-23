/**
 * hsk30VocabService.js — Zero-Boot-Footprint Lazy Loader & Compact Progress Engine
 * for the Complete Official HSK 3.0 (Levels 1–9) Vocabulary (11,000 entries, 3,088 chars)
 * based on the CTI/CLEC Nov 2025 Syllabus (effective July 2026).
 *
 * Performance & Sync Design:
 * - Zero static JSON imports: shards in `/data/hsk30/level-{1..6|7-9}.json` are fetched
 *   strictly on demand and released automatically on idle via `resourceLifecycleManager`.
 * - Mastered state across all 11,000 words is stored as a compact Base64 bitset (~1.8 KB max)
 *   under `kids_hsk30_vocab_mastered_v1`, keeping the cross-device cloud vault tiny.
 * - SRS schedule is stored compactly under `kids_hsk30_vocab_srs_v1` as `{ [no]: [stage, dueDay] }`.
 */

import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { safeLocalGet, safeLocalSet } from './userStateVault.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { awardLearningStars } from './learningProgressHub.js';

export const HSK30_TOTAL_WORDS = 10896;
export const HSK30_RAW_SOURCE_WORDS = 11000;
export const HSK30_DUPLICATES_REMOVED = 104;
export const HSK30_MASTERED_KEY = 'kids_hsk30_vocab_mastered_v1';
export const HSK30_SRS_KEY = 'kids_hsk30_vocab_srs_v1';
export const HSK30_PROGRESS_EVENT = 'kids-hsk30-vocab-progress-updated';

const BITSET_BYTES = Math.ceil((HSK30_TOTAL_WORDS + 1) / 8); // 1363 bytes
const SRS_INTERVAL_DAYS = [1, 3, 7, 14, 30];
const MAX_SRS_ENTRIES = 2500;

export const HSK30_LEVEL_META = [
  { level: 1, code: 'HSK 1', file: 'level-1.json', stage: 'Sơ Đẳng (初等)', cefr: 'A1', count: 300, cumulative: 300, startNo: 1, endNo: 300, lessonRange: [1, 15], emoji: '🌱', accent: 'from-emerald-500 to-teal-500', pill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45', cardBorder: 'border-emerald-400/30', scoreMax: 200, passScore: 120 },
  { level: 2, code: 'HSK 2', file: 'level-2.json', stage: 'Sơ Đẳng (初等)', cefr: 'A2', count: 197, cumulative: 497, startNo: 301, endNo: 497, lessonRange: [16, 25], emoji: '🐣', accent: 'from-teal-500 to-cyan-500', pill: 'bg-teal-500/20 text-teal-200 border-teal-400/45', cardBorder: 'border-teal-400/30', scoreMax: 200, passScore: 120 },
  { level: 3, code: 'HSK 3', file: 'level-3.json', stage: 'Sơ Đẳng (初等)', cefr: 'B1-', count: 491, cumulative: 988, startNo: 498, endNo: 988, lessonRange: [26, 50], emoji: '🚀', accent: 'from-cyan-500 to-sky-500', pill: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45', cardBorder: 'border-cyan-400/30', scoreMax: 300, passScore: 180 },
  { level: 4, code: 'HSK 4', file: 'level-4.json', stage: 'Trung Đẳng (中等)', cefr: 'B1+/B2-', count: 990, cumulative: 1978, startNo: 989, endNo: 1978, lessonRange: [51, 100], emoji: '🔥', accent: 'from-amber-500 to-orange-500', pill: 'bg-amber-500/20 text-amber-200 border-amber-400/45', cardBorder: 'border-amber-400/30', scoreMax: 300, passScore: 180 },
  { level: 5, code: 'HSK 5', file: 'level-5.json', stage: 'Trung Đẳng (中等)', cefr: 'B2', count: 1579, cumulative: 3557, startNo: 1979, endNo: 3557, lessonRange: [101, 145], emoji: '⚡', accent: 'from-orange-500 to-rose-500', pill: 'bg-orange-500/20 text-orange-200 border-orange-400/45', cardBorder: 'border-orange-400/30', scoreMax: 300, passScore: 180 },
  { level: 6, code: 'HSK 6', file: 'level-6.json', stage: 'Trung Đẳng (中等)', cefr: 'C1-', count: 1777, cumulative: 5334, startNo: 3558, endNo: 5334, lessonRange: [146, 175], emoji: '💎', accent: 'from-purple-500 to-fuchsia-500', pill: 'bg-purple-500/20 text-purple-200 border-purple-400/45', cardBorder: 'border-purple-400/30', scoreMax: 300, passScore: 180 },
  { level: 7, code: 'HSK 7–9', file: 'level-7-9.json', stage: 'Cao Đẳng (高等)', cefr: 'C1+→C2+', count: 5562, cumulative: 10896, startNo: 5335, endNo: 10896, lessonRange: [176, 200], emoji: '👑', accent: 'from-rose-500 via-pink-500 to-amber-500', pill: 'bg-rose-500/20 text-rose-200 border-rose-400/45', cardBorder: 'border-rose-400/30', scoreMax: 100, passScore: 55 }
];

export const HSK30_TOPIC_LABELS = {
  daily: { vi: 'Đời sống hằng ngày', emoji: '☀️' },
  society: { vi: 'Xã hội & Cộng đồng', emoji: '🌍' },
  work: { vi: 'Công việc & Sự nghiệp', emoji: '💼' },
  grammar: { vi: 'Ngữ pháp & Hư từ', emoji: '🧩' },
  emotion: { vi: 'Cảm xúc & Tính cách', emoji: '💖' },
  school: { vi: 'Học tập & Trường lớp', emoji: '📚' },
  nature: { vi: 'Thiên nhiên & Sinh vật', emoji: '🌿' },
  culture: { vi: 'Văn hóa & Nghệ thuật', emoji: '🏮' },
  business: { vi: 'Kinh tế & Thương mại', emoji: '📈' },
  family: { vi: 'Gia đình & Xưng hô', emoji: '🏡' },
  health: { vi: 'Sức khỏe & Y tế', emoji: '🏥' },
  place: { vi: 'Địa điểm & Không gian', emoji: '🗺️' },
  travel: { vi: 'Du lịch & Giao thông', emoji: '🚄' },
  food: { vi: 'Ẩm thực & Đồ uống', emoji: '🍜' },
  shopping: { vi: 'Mua sắm & Tài chính', emoji: '🛍️' },
  time: { vi: 'Thời gian & Lịch trình', emoji: '⏰' },
  sports: { vi: 'Thể thao & Vận động', emoji: '⚽' },
  media: { vi: 'Truyền thông & Báo chí', emoji: '📰' },
  science: { vi: 'Khoa học & Nghiên cứu', emoji: '🔬' },
  tech: { vi: 'Công nghệ & Số hóa', emoji: '🤖' },
  weather: { vi: 'Thời tiết & Khí hậu', emoji: '🌤️' },
  number: { vi: 'Số đếm & Lượng từ', emoji: '🔢' }
};

export const HSK30_POS_LABELS = {
  '名': 'Danh từ',
  '动': 'Động từ',
  '形': 'Tính từ',
  '副': 'Phó từ',
  '代': 'Đại từ',
  '数': 'Số từ',
  '量': 'Lượng từ',
  '介': 'Giới từ',
  '连': 'Liên từ',
  '助': 'Trợ từ',
  '叹': 'Thán từ',
  '拟声': 'Tượng thanh',
  '前缀': 'Tiền tố',
  '后缀': 'Hậu tố',
  '成语': 'Thành ngữ',
  '离合词': 'Động từ ly hợp'
};

export function formatPosVi(posRaw = '') {
  if (!posRaw) return '';
  return String(posRaw)
    .split(/[、/|,\s]+/)
    .filter(Boolean)
    .map((p) => (HSK30_POS_LABELS[p] ? `${HSK30_POS_LABELS[p]} (${p})` : p))
    .slice(0, 2)
    .join(' · ');
}

export function getTopicBadgeInfo(topics = []) {
  const key = Array.isArray(topics) && topics.length ? topics[0] : 'daily';
  const meta = HSK30_TOPIC_LABELS[key] || HSK30_TOPIC_LABELS.daily;
  return {
    key,
    vi: meta.vi,
    emoji: meta.emoji,
    icon3d: getFluent3DEmojiUrl(meta.emoji)
  };
}

export function normalizeHskSearch(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'U')
    .toLowerCase()
    .trim();
}

function getBaseDataUrl() {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) ? import.meta.env.BASE_URL : '/';
  return `${base.endsWith('/') ? base : `${base}/`}data/hsk30/`;
}

// ── Bounded in-memory caches (evicted automatically on idle/sleep) ──
let manifestCache = null;
let charsCache = null;
let lessons200Cache = null;
let searchIndexCache = null; // Array<{ n, lv, s, py, hv, vi, en, vp }>
const shardCache = new Map(); // level (1..7) -> Array<word>
const inflightMap = new Map();

export function clearHsk30VocabCaches() {
  const had = shardCache.size > 0 || Boolean(searchIndexCache) || Boolean(charsCache) || Boolean(lessons200Cache);
  shardCache.clear();
  searchIndexCache = null;
  charsCache = null;
  lessons200Cache = null;
  return had;
}

registerSubsystem({
  id: 'hsk30_11k_vocab_shards',
  name: 'Kho Từ Vựng Chuẩn HSK 1–9 (11,000 Từ Lazy Shards)',
  category: 'data',
  estMemoryMB: 4.5,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    clearHsk30VocabCaches();
  }
});

async function fetchJsonDedup(key, url) {
  if (inflightMap.has(key)) return inflightMap.get(key);
  const p = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      return res.json();
    })
    .finally(() => inflightMap.delete(key));
  inflightMap.set(key, p);
  return p;
}

export async function loadHsk30Manifest() {
  markSubsystemActive('hsk30_11k_vocab_shards');
  if (manifestCache) return manifestCache;
  manifestCache = await fetchJsonDedup('manifest', `${getBaseDataUrl()}manifest.json`);
  return manifestCache;
}

export async function loadHsk30Level(level) {
  const lv = Math.min(7, Math.max(1, Number(level) || 1));
  markSubsystemActive('hsk30_11k_vocab_shards');
  if (shardCache.has(lv)) {
    // Refresh LRU position
    const val = shardCache.get(lv);
    shardCache.delete(lv);
    shardCache.set(lv, val);
    return val;
  }
  const meta = HSK30_LEVEL_META[lv - 1];
  const data = await fetchJsonDedup(`lv-${lv}`, `${getBaseDataUrl()}${meta.file}`);
  const maxShards = typeof window !== 'undefined' && window.innerWidth < 768 ? 3 : 7;
  while (shardCache.size >= maxShards) {
    const oldestKey = shardCache.keys().next().value;
    shardCache.delete(oldestKey);
  }
  shardCache.set(lv, data);
  return data;
}

export async function loadHsk30CharsMap() {
  markSubsystemActive('hsk30_11k_vocab_shards');
  if (charsCache) return charsCache;
  charsCache = await fetchJsonDedup('chars', `${getBaseDataUrl()}chars.json`);
  return charsCache;
}

export async function loadHsk30Lessons200() {
  markSubsystemActive('hsk30_11k_vocab_shards');
  if (lessons200Cache) return lessons200Cache;
  lessons200Cache = await fetchJsonDedup('lessons-200', `${getBaseDataUrl()}lessons-200.json`);
  return lessons200Cache;
}

export async function loadHsk30SearchIndex() {
  markSubsystemActive('hsk30_11k_vocab_shards');
  if (searchIndexCache) return searchIndexCache;
  const rawArr = await fetchJsonDedup('search-index', `${getBaseDataUrl()}search-index.json`);
  searchIndexCache = rawArr.map((line) => {
    const parts = line.split('|');
    return {
      n: Number(parts[0]),
      lv: Number(parts[1]),
      s: parts[2] || '',
      py: parts[3] || '',
      hv: parts[4] || '',
      vi: parts[5] || '',
      en: parts[6] || '',
      vp: parts[7] || ''
    };
  });
  return searchIndexCache;
}

export async function searchAllHsk30(query, limit = 150) {
  const qRaw = String(query || '').trim();
  if (!qRaw) return [];
  const qNorm = normalizeHskSearch(qRaw);
  const qNoSpace = qNorm.replace(/\s+/g, '');
  const idx = await loadHsk30SearchIndex();
  const scored = [];
  for (let i = 0; i < idx.length; i++) {
    const row = idx[i];
    const pyTokens = row.py ? row.py.split(' ') : [];
    let score = 0;
    if (row.s === qRaw) score = 100;
    else if (row.s.startsWith(qRaw)) score = 85;
    else if (row.s.includes(qRaw)) score = 68;
    else if (pyTokens.includes(qNoSpace)) score = 90;
    else if (pyTokens.some((tok) => tok.startsWith(qNoSpace))) score = 70;
    else if (row.hv === qNorm) score = 78;
    else if (row.hv.includes(qNorm)) score = 55;
    else if (row.vi.includes(qNorm)) score = 50;
    else if (row.vp && row.vp.includes(qNorm)) score = 46;
    else if (row.en.includes(qNorm)) score = 40;
    else if (row.py.includes(qNoSpace)) score = 30;
    if (score > 0) scored.push({ row, score });
  }
  scored.sort((a, b) => b.score - a.score || a.row.lv - b.row.lv || a.row.n - b.row.n);
  return scored.slice(0, limit).map((x) => x.row);
}

export async function hydrateHsk30ByRefs(refs = []) {
  const neededLevels = [...new Set(refs.map((r) => r.lv))];
  await Promise.all(neededLevels.map((lv) => loadHsk30Level(lv)));
  const out = [];
  for (const r of refs) {
    const shard = shardCache.get(r.lv);
    if (!shard) continue;
    const meta = HSK30_LEVEL_META[r.lv - 1];
    const direct = shard[r.n - meta.startNo];
    if (direct && direct.n === r.n) {
      out.push(direct);
    } else {
      const found = shard.find((x) => x.n === r.n);
      if (found) out.push(found);
    }
  }
  return out;
}

// ── Compact Base64 Bitset for 11,000 mastered words (~1.8 KB max in Cloud Vault) ──
export function decodeMasteredBitset(b64 = '') {
  const bytes = new Uint8Array(BITSET_BYTES);
  if (!b64 || typeof b64 !== 'string') return bytes;
  try {
    const bin = typeof atob === 'function'
      ? atob(b64)
      : Buffer.from(b64, 'base64').toString('binary');
    const len = Math.min(bin.length, BITSET_BYTES);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  } catch {}
  return bytes;
}

export function encodeMasteredBitset(bytes) {
  if (!(bytes instanceof Uint8Array)) return '';
  // Trim trailing zero bytes so new users store only a few characters
  let end = bytes.length;
  while (end > 0 && bytes[end - 1] === 0) end -= 1;
  if (end === 0) return '';
  if (typeof btoa === 'function') {
    let bin = '';
    for (let i = 0; i < end; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  return Buffer.from(bytes.subarray(0, end)).toString('base64');
}

export function isWordMasteredBit(bytes, no) {
  if (!bytes || no < 1 || no > HSK30_TOTAL_WORDS) return false;
  return (bytes[no >> 3] & (1 << (no & 7))) !== 0;
}

export function setWordMasteredBit(bytes, no, val) {
  const next = new Uint8Array(bytes);
  if (no < 1 || no > HSK30_TOTAL_WORDS) return next;
  if (val) next[no >> 3] |= (1 << (no & 7));
  else next[no >> 3] &= ~(1 << (no & 7));
  return next;
}

export function countMasteredInRange(bytes, startNo = 1, endNo = HSK30_TOTAL_WORDS) {
  let c = 0;
  for (let n = Math.max(1, startNo); n <= Math.min(HSK30_TOTAL_WORDS, endNo); n++) {
    if ((bytes[n >> 3] & (1 << (n & 7))) !== 0) c += 1;
  }
  return c;
}

export function loadHsk30MasteredBytes() {
  const raw = safeLocalGet(HSK30_MASTERED_KEY, '');
  return decodeMasteredBitset(typeof raw === 'string' ? raw : '');
}

function emitProgressChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HSK30_PROGRESS_EVENT));
  }
}

export function toggleHsk30Mastered(no, wordLabel = '') {
  const bytes = loadHsk30MasteredBytes();
  const prev = isWordMasteredBit(bytes, no);
  const next = setWordMasteredBit(bytes, no, !prev);
  safeLocalSet(HSK30_MASTERED_KEY, encodeMasteredBitset(next));
  if (!prev) {
    try { awardLearningStars(1, 'hsk30_vocab_master', wordLabel || `#${no}`); } catch {}
  }
  emitProgressChange();
  return { bytes: next, mastered: !prev };
}

// ── Compact SRS Map: { [no]: [stage, dueEpochDay] } ──
export function getTodayEpochDay() {
  return Math.floor(Date.now() / 86400000);
}

export function loadHsk30SrsMap() {
  const raw = safeLocalGet(HSK30_SRS_KEY, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function saveHsk30SrsMap(map) {
  const keys = Object.keys(map);
  if (keys.length > MAX_SRS_ENTRIES) {
    // Prune furthest-due items first
    keys.sort((a, b) => (map[a]?.[1] || 0) - (map[b]?.[1] || 0));
    const trimmed = {};
    for (const k of keys.slice(0, MAX_SRS_ENTRIES)) trimmed[k] = map[k];
    safeLocalSet(HSK30_SRS_KEY, trimmed);
    emitProgressChange();
    return trimmed;
  }
  safeLocalSet(HSK30_SRS_KEY, map);
  emitProgressChange();
  return map;
}

export function toggleHsk30SrsQueue(no) {
  const map = { ...loadHsk30SrsMap() };
  const key = String(no);
  const existed = Boolean(map[key]);
  if (existed) delete map[key];
  else map[key] = [0, getTodayEpochDay()];
  return { map: saveHsk30SrsMap(map), inQueue: !existed };
}

export function gradeHsk30SrsWord(no, quality = 'good') {
  // quality: 'again' | 'hard' | 'good' | 'easy'
  const map = { ...loadHsk30SrsMap() };
  const key = String(no);
  const curStage = Array.isArray(map[key]) ? Number(map[key][0]) || 0 : 0;
  let nextStage = curStage;
  if (quality === 'again') nextStage = 0;
  else if (quality === 'hard') nextStage = Math.max(0, curStage);
  else if (quality === 'good') nextStage = Math.min(SRS_INTERVAL_DAYS.length - 1, curStage + 1);
  else if (quality === 'easy') nextStage = Math.min(SRS_INTERVAL_DAYS.length - 1, curStage + 2);
  const days = quality === 'again' ? 0 : SRS_INTERVAL_DAYS[nextStage];
  map[key] = [nextStage, getTodayEpochDay() + days];
  const saved = saveHsk30SrsMap(map);
  if (quality === 'good' || quality === 'easy') {
    const bytes = loadHsk30MasteredBytes();
    if (!isWordMasteredBit(bytes, no) && nextStage >= 2) {
      safeLocalSet(HSK30_MASTERED_KEY, encodeMasteredBitset(setWordMasteredBit(bytes, no, true)));
    }
  }
  return saved;
}

export function getDueHsk30Count(srsMap = null) {
  const map = srsMap || loadHsk30SrsMap();
  const today = getTodayEpochDay();
  let count = 0;
  for (const val of Object.values(map)) {
    if (Array.isArray(val) && Number(val[1]) <= today) count += 1;
  }
  return count;
}
