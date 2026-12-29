/**
 * sqliteDataClient.js — SQLite-First Edge + IndexedDB + Memory-Hibernating Client Engine (v131)
 *
 * Replaces monolithic hardcoded client JS bundles with on-demand Cloudflare Edge-Cached MySQLite
 * streaming + IndexedDB revision-keyed local persistence:
 *  1. Layer 1: Bounded In-Memory Map (auto-evicted by resourceLifecycleManager when tab sleeps -> saves 20–40 MB RAM!)
 *  2. Layer 2: Browser IndexedDB (`kids_sqlite_edge_cache_v131`) keyed by `(datasetKey, revision)` -> <10ms offline/reload!
 *  3. Layer 3: Cloudflare Edge-Cached `/api/v1/sqlite/...` (PoP RAM HIT + ETag 304 + Single-Flight) -> zero DB stampede!
 *  4. Layer 4: Zero-downtime lazy dynamic import fallback ONLY if a dataset has not been pushed into SQLite yet.
 */

import { registerSubsystem } from './resourceLifecycleManager.js';
import { adminApi } from './adminApi.js';

const IDB_NAME = 'kids_sqlite_edge_cache_v131';
const IDB_VERSION = 1;
const IDB_STORE_DATASETS = 'datasets';
const IDB_STORE_BLOBS = 'blobs';

const memoryDatasets = new Map(); // datasetKey -> { revision, items, source, loadedAt }
const memoryBlobs = new Map(); // blobKey -> { revision, payload, source, loadedAt }
const inflightMap = new Map(); // key -> Promise
let statsSnapshotCache = { data: null, fetchedAt: 0 };
let idbPromise = null;

function hasWindow() {
  return typeof window !== 'undefined';
}

registerSubsystem({
  id: 'sqlite_client_cache',
  name: 'Bộ Đệm Dữ Liệu MySQLite & IndexedDB',
  category: 'data',
  estMemoryMB: 14,
  canHibernate: true,
  initialState: 'active',
  onSleep: () => {
    // Release heavy in-memory arrays when tab idles; reload in <10ms from IndexedDB when active again!
    memoryDatasets.clear();
  }
});

function openCacheDb() {
  if (!hasWindow() || typeof window.indexedDB === 'undefined') return Promise.resolve(null);
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE_DATASETS)) {
          db.createObjectStore(IDB_STORE_DATASETS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(IDB_STORE_BLOBS)) {
          db.createObjectStore(IDB_STORE_BLOBS, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

async function idbGet(storeName, key) {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut(storeName, record) {
  const db = await openCacheDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function fetchJsonSafe(url, timeoutMs = 8000) {
  if (typeof fetch !== 'function') return null;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: ctrl?.signal
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchSqliteStats({ force = false } = {}) {
  const now = Date.now();
  if (!force && statsSnapshotCache.data && now - statsSnapshotCache.fetchedAt < 30000) {
    return statsSnapshotCache.data;
  }
  const key = 'sqlite_stats_fetch';
  if (!force && inflightMap.has(key)) return inflightMap.get(key);

  const job = fetchJsonSafe(`/api/v1/sqlite/stats${force ? '?fresh=1' : ''}`, 6500)
    .then((data) => {
      if (data?.ok) {
        statsSnapshotCache = { data, fetchedAt: Date.now() };
      }
      return data || statsSnapshotCache.data;
    })
    .finally(() => inflightMap.delete(key));

  inflightMap.set(key, job);
  return job;
}

export async function querySqliteDataset(datasetKey, params = {}) {
  const sp = new URLSearchParams();
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.lang && params.lang !== 'all') sp.set('lang', String(params.lang));
  if (params.level && params.level !== 'all') sp.set('level', String(params.level));
  if (params.category && params.category !== 'all') sp.set('category', String(params.category));
  if (params.q) sp.set('q', String(params.q));
  if (params.compact) sp.set('compact', '1');
  if (params.rev) sp.set('rev', String(params.rev));
  return fetchJsonSafe(`/api/v1/sqlite/dataset/${encodeURIComponent(datasetKey)}?${sp.toString()}`, 8000);
}

export async function loadSqliteBlob(blobKey, { fallbackLoader = null } = {}) {
  const mem = memoryBlobs.get(blobKey);
  if (mem) return { ...mem };

  const inflightKey = `blob:${blobKey}`;
  if (inflightMap.has(inflightKey)) return inflightMap.get(inflightKey);

  const job = (async () => {
    const stats = await fetchSqliteStats();
    const remoteBlobMeta = stats?.blobs?.find((b) => b.blobKey === blobKey);
    const targetRev = Number(remoteBlobMeta?.revision || 0);

    if (targetRev > 0) {
      const cached = await idbGet(IDB_STORE_BLOBS, blobKey);
      if (cached && Number(cached.revision) === targetRev && cached.payload != null) {
        const entry = { revision: targetRev, payload: cached.payload, source: 'sqlite_idb', loadedAt: Date.now() };
        memoryBlobs.set(blobKey, entry);
        return entry;
      }
      const remote = await fetchJsonSafe(`/api/v1/sqlite/blob/${encodeURIComponent(blobKey)}?rev=${targetRev}`, 7000);
      if (remote?.ok && remote.payload != null) {
        const entry = { revision: Number(remote.revision || targetRev), payload: remote.payload, source: 'sqlite_edge', loadedAt: Date.now() };
        memoryBlobs.set(blobKey, entry);
        idbPut(IDB_STORE_BLOBS, { key: blobKey, ...entry }).catch(() => {});
        return entry;
      }
    }

    // Fallback: stale IndexedDB cache if offline
    const staleIdb = await idbGet(IDB_STORE_BLOBS, blobKey);
    if (staleIdb?.payload != null) {
      const entry = { revision: Number(staleIdb.revision || 0), payload: staleIdb.payload, source: 'sqlite_idb_offline', loadedAt: Date.now() };
      memoryBlobs.set(blobKey, entry);
      return entry;
    }

    if (typeof fallbackLoader === 'function') {
      const payload = await fallbackLoader();
      const entry = { revision: 0, payload, source: 'lazy_fallback', loadedAt: Date.now() };
      memoryBlobs.set(blobKey, entry);
      return entry;
    }
    return { revision: 0, payload: null, source: 'empty', loadedAt: Date.now() };
  })().finally(() => inflightMap.delete(inflightKey));

  inflightMap.set(inflightKey, job);
  return job;
}

export async function loadFullSqliteDataset(datasetKey, { fallbackLoader = null, forceRefresh = false } = {}) {
  if (!forceRefresh) {
    const mem = memoryDatasets.get(datasetKey);
    if (mem && Array.isArray(mem.items) && mem.items.length > 0) {
      return { ...mem };
    }
  }

  const inflightKey = `ds:${datasetKey}`;
  if (!forceRefresh && inflightMap.has(inflightKey)) return inflightMap.get(inflightKey);

  const job = (async () => {
    const stats = await fetchSqliteStats({ force: forceRefresh });
    const meta = stats?.datasets?.find((d) => d.key === datasetKey);

    if (meta?.seeded && meta.totalRows > 0) {
      const targetRev = Number(meta.revision || 1);
      if (!forceRefresh) {
        const cached = await idbGet(IDB_STORE_DATASETS, datasetKey);
        if (cached && Number(cached.revision) === targetRev && Array.isArray(cached.items) && cached.items.length > 0) {
          const entry = { revision: targetRev, items: cached.items, source: 'sqlite_idb', loadedAt: Date.now() };
          memoryDatasets.set(datasetKey, entry);
          return entry;
        }
      }

      // Fetch deterministic chunks in controlled batches of 4 concurrent Edge-cached requests
      const chunkCount = Math.max(1, Number(meta.chunkCount || 1));
      const chunkSize = Math.max(10, Number(meta.chunkSize || 200));
      const allItems = [];
      let allOk = true;

      for (let start = 0; start < chunkCount; start += 4) {
        const slice = [];
        for (let idx = start; idx < Math.min(chunkCount, start + 4); idx += 1) {
          slice.push(
            fetchJsonSafe(
              `/api/v1/sqlite/dataset/${encodeURIComponent(datasetKey)}/chunk/${idx}?size=${chunkSize}&rev=${targetRev}`,
              10000
            )
          );
        }
        const results = await Promise.all(slice);
        for (const r of results) {
          if (!r?.ok || !Array.isArray(r.items)) {
            allOk = false;
            break;
          }
          allItems.push(...r.items);
        }
        if (!allOk) break;
      }

      if (allOk && allItems.length > 0) {
        const entry = { revision: targetRev, items: allItems, source: 'sqlite_edge', loadedAt: Date.now() };
        memoryDatasets.set(datasetKey, entry);
        idbPut(IDB_STORE_DATASETS, { key: datasetKey, ...entry }).catch(() => {});
        return entry;
      }
    }

    // Offline fallback: return previously cached IndexedDB copy before touching legacy chunks
    const stale = await idbGet(IDB_STORE_DATASETS, datasetKey);
    if (Array.isArray(stale?.items) && stale.items.length > 0) {
      const entry = { revision: Number(stale.revision || 0), items: stale.items, source: 'sqlite_idb_offline', loadedAt: Date.now() };
      memoryDatasets.set(datasetKey, entry);
      return entry;
    }

    // Last resort ONLY if server SQLite hasn't been migrated yet (zero downtime!)
    if (typeof fallbackLoader === 'function') {
      const items = await fallbackLoader();
      const safeItems = Array.isArray(items) ? items : [];
      const entry = { revision: 0, items: safeItems, source: 'lazy_fallback', loadedAt: Date.now() };
      memoryDatasets.set(datasetKey, entry);
      return entry;
    }

    return { revision: 0, items: [], source: 'empty', loadedAt: Date.now() };
  })().finally(() => inflightMap.delete(inflightKey));

  inflightMap.set(inflightKey, job);
  return job;
}

export async function clearSqliteClientCache() {
  memoryDatasets.clear();
  memoryBlobs.clear();
  statsSnapshotCache = { data: null, fetchedAt: 0 };
  const db = await openCacheDb();
  if (!db) return;
  try {
    const tx = db.transaction([IDB_STORE_DATASETS, IDB_STORE_BLOBS], 'readwrite');
    tx.objectStore(IDB_STORE_DATASETS).clear();
    tx.objectStore(IDB_STORE_BLOBS).clear();
  } catch {}
}

// ==================== HIGH-LEVEL DOMAIN SQLITE LOADERS ====================

export async function loadSqliteVocabBundle() {
  const [vocabRes, catsRes, levelsRes, postersRes] = await Promise.all([
    loadFullSqliteDataset('vocab_en', {
      fallbackLoader: async () => (await import('../constants/kidsVocabularyDatabase.js')).VOCABULARY_DATABASE
    }),
    loadSqliteBlob('vocab_categories', {
      fallbackLoader: async () => (await import('../constants/kidsVocabularyDatabase.js')).VOCAB_CATEGORIES
    }),
    loadSqliteBlob('course_levels', {
      fallbackLoader: async () => (await import('../constants/courseMetadataLight.js')).COURSE_LEVELS_LIGHT
    }),
    loadSqliteBlob('illustrated_posters', {
      fallbackLoader: async () => (await import('../constants/kidsVocabularyDatabase.js')).ILLUSTRATED_POSTER_PAGES
    })
  ]);

  return {
    vocabDatabase: vocabRes.items || [],
    vocabCategories: Array.isArray(catsRes.payload) ? catsRes.payload : [],
    courseLevels: Array.isArray(levelsRes.payload) ? levelsRes.payload : [],
    posterPages: Array.isArray(postersRes.payload) ? postersRes.payload : [],
    source: vocabRes.source,
    revision: vocabRes.revision
  };
}

export async function loadSqliteVideoLessons() {
  return loadFullSqliteDataset('video_lessons', {
    fallbackLoader: async () => (await import('../data/videoLessonsDatabase.js')).VIDEO_LESSONS_DATABASE
  });
}

export async function loadSqliteChineseDictionary() {
  return loadFullSqliteDataset('chinese_dict', {
    fallbackLoader: async () => (await import('../constants/chineseDictionaryDatabase.js')).CHINESE_DICTIONARY_DATABASE
  });
}

export async function loadSqliteHskExams() {
  return loadFullSqliteDataset('hsk_exams', {
    fallbackLoader: async () => (await import('../constants/hskExamsDatabase.js')).HSK_EXAMS_DATABASE
  });
}

export async function loadSqliteHsk30Lessons() {
  return loadFullSqliteDataset('hsk30_lessons', {
    fallbackLoader: async () => (await import('../constants/hsk30LessonsDatabase.js')).HSK30_LESSONS_DATABASE
  });
}

export async function loadSqliteUniversal2000() {
  return loadFullSqliteDataset('universal_2000', {
    fallbackLoader: async () => (await import('../constants/universal2000ExerciseBank.js')).getUniversal2000Catalog()
  });
}

// ==================== ADMIN 1-CLICK STREAMING MIGRATION TO CLOUDFLARE MYSQLITE ====================

async function extractDatasetForMigration(datasetKey) {
  switch (datasetKey) {
    case 'vocab_en': {
      const mod = await import('../constants/kidsVocabularyDatabase.js');
      return {
        label: 'Từ Vựng Tiếng Anh 3D (1.500+ từ)',
        domain: 'english',
        chunkSize: 250,
        batchSize: 150,
        records: (mod.VOCABULARY_DATABASE || []).map((item, idx) => ({
          recordId: String(item.id || `en_${idx + 1}`),
          seq: idx + 1,
          lang: 'en',
          level: String(item.level || 'L1'),
          category: String(item.category || ''),
          title: String(item.word || item.id || ''),
          payload: item
        })),
        blobs: [
          { blobKey: 'course_levels', payload: mod.COURSE_LEVELS || [] },
          { blobKey: 'vocab_categories', payload: mod.VOCAB_CATEGORIES || [] },
          { blobKey: 'illustrated_posters', payload: mod.ILLUSTRATED_POSTER_PAGES || [] }
        ]
      };
    }
    case 'chinese_dict': {
      const mod = await import('../constants/chineseDictionaryDatabase.js');
      return {
        label: 'Từ Điển Tiếng Trung HSK 1–6 & 3.0 (2.300+ từ)',
        domain: 'chinese',
        chunkSize: 120,
        batchSize: 60,
        records: (mod.CHINESE_DICTIONARY_DATABASE || []).map((item, idx) => ({
          recordId: String(item.id || `zh_${idx + 1}`),
          seq: idx + 1,
          lang: 'zh',
          level: `HSK ${item.hskLevel || item.level || 1}`,
          category: String(item.category || ''),
          title: String(item.hanzi || item.word || ''),
          payload: item
        })),
        blobs: [{ blobKey: 'hsk_levels', payload: mod.HSK_LEVELS || [] }]
      };
    }
    case 'video_lessons': {
      const mod = await import('../data/videoLessonsDatabase.js');
      return {
        label: 'Học Viện Video HD Anh–Trung (100 bài)',
        domain: 'video',
        chunkSize: 100,
        batchSize: 50,
        records: (mod.VIDEO_LESSONS_DATABASE || []).map((item, idx) => ({
          recordId: String(item.id || `vid_${idx + 1}`),
          seq: idx + 1,
          lang: String(item.lang || 'en'),
          level: String(item.level || ''),
          category: String(item.category || ''),
          title: String(item.title || ''),
          payload: item
        })),
        blobs: []
      };
    }
    case 'hsk_exams': {
      const mod = await import('../constants/hskExamsDatabase.js');
      return {
        label: 'Kho Đề Thi HSK 1–9 Chính Thức',
        domain: 'exams',
        chunkSize: 12,
        batchSize: 8,
        records: (mod.HSK_EXAMS_DATABASE || []).map((item, idx) => ({
          recordId: String(item.id || `hsk_exam_${idx + 1}`),
          seq: idx + 1,
          lang: 'zh',
          level: `HSK ${item.level || 1}`,
          category: String(item.category || item.part || 'hsk'),
          title: String(item.title || item.id || ''),
          payload: item
        })),
        blobs: [{ blobKey: 'hsk_exams_stats', payload: mod.HSK_EXAMS_STATS || {} }]
      };
    }
    case 'hsk30_lessons': {
      const mod = await import('../constants/hsk30LessonsDatabase.js');
      return {
        label: 'Giáo Trình HSK 3.0 Chi Tiết',
        domain: 'chinese',
        chunkSize: 25,
        batchSize: 15,
        records: (mod.HSK30_LESSONS_DATABASE || []).map((item, idx) => ({
          recordId: String(item.id || `hsk30_${idx + 1}`),
          seq: idx + 1,
          lang: 'zh',
          level: `HSK ${item.level || item.hskLevel || 1}`,
          category: String(item.stage || item.theme || ''),
          title: String(item.title || item.titleVi || ''),
          payload: item
        })),
        blobs: [
          { blobKey: 'hsk30_stages', payload: mod.HSK30_STAGES || [] },
          { blobKey: 'hsk30_stats', payload: mod.HSK30_STATS || {} }
        ]
      };
    }
    case 'universal_2000': {
      const mod = await import('../constants/universal2000ExerciseBank.js');
      const catalog = typeof mod.getUniversal2000Catalog === 'function' ? mod.getUniversal2000Catalog() : [];
      return {
        label: 'Ngân Hàng 2.000 Bài Tập Giao Tiếp & Học Thuật',
        domain: 'arena',
        chunkSize: 150,
        batchSize: 100,
        records: catalog.map((item, idx) => ({
          recordId: String(item.uid || item.id || `u2k_${idx + 1}`),
          seq: idx + 1,
          lang: String(item.lang || 'en'),
          level: String(item.register || item.level || 'daily_comm'),
          category: String(item.bucketId || item.topic || ''),
          title: String(item.term || item.prompt || `u2k_${idx + 1}`),
          payload: item
        })),
        blobs: [{ blobKey: 'universal_2000_buckets', payload: mod.UNIVERSAL_2000_BUCKETS || [] }]
      };
    }
    case 'exam_photos_1000': {
      const mod = await import('../data/examPhotoPool1000.js');
      return {
        label: 'Kho 1.000 Hình Ảnh Đề Thi Chuẩn Nghĩa',
        domain: 'exams',
        chunkSize: 250,
        batchSize: 200,
        records: (mod.EXAM_PHOTO_POOL_1000 || []).map((item, idx) => ({
          recordId: String(item.id || `photo_${idx + 1}`),
          seq: idx + 1,
          lang: 'both',
          level: String(item.level || 'all'),
          category: String(item.topic || item.category || ''),
          title: String(item.captionVi || item.alt || item.id || ''),
          payload: item
        })),
        blobs: []
      };
    }
    case 'theory_en': {
      const mod = await import('../data/englishTheoryEncyclopedia.js');
      return {
        label: 'Bách Khoa Lý Thuyết Tiếng Anh (A0–C2)',
        domain: 'english',
        chunkSize: 30,
        batchSize: 15,
        records: (mod.ENGLISH_THEORY_DOMAINS || []).map((item, idx) => ({
          recordId: String(item.id || `en_th_${idx + 1}`),
          seq: idx + 1,
          lang: 'en',
          level: String(item.cefr || item.level || 'A1-C2'),
          category: String(item.category || 'theory'),
          title: String(item.title || item.name || ''),
          payload: item
        })),
        blobs: [{ blobKey: 'theory_en_stats', payload: mod.ENGLISH_THEORY_STATS || {} }]
      };
    }
    case 'theory_zh': {
      const mod = await import('../data/chineseTheoryEncyclopedia.js');
      return {
        label: 'Bách Khoa Lý Thuyết Tiếng Trung HSK',
        domain: 'chinese',
        chunkSize: 30,
        batchSize: 15,
        records: (mod.CHINESE_THEORY_DOMAINS || []).map((item, idx) => ({
          recordId: String(item.id || `zh_th_${idx + 1}`),
          seq: idx + 1,
          lang: 'zh',
          level: String(item.hsk || item.level || 'HSK 1-9'),
          category: String(item.category || 'theory'),
          title: String(item.title || item.name || ''),
          payload: item
        })),
        blobs: [{ blobKey: 'theory_zh_stats', payload: mod.CHINESE_THEORY_STATS || {} }]
      };
    }
    case 'promo_vouchers': {
      const mod = await import('../constants/promoVouchers20.js');
      return {
        label: '20 Mã Khuyến Mãi & Sự Kiện Thương Mại',
        domain: 'billing',
        chunkSize: 50,
        batchSize: 50,
        records: (mod.DEFAULT_20_PROMO_VOUCHERS || []).map((item, idx) => ({
          recordId: String(item.code || `promo_${idx + 1}`),
          seq: idx + 1,
          lang: 'vi',
          level: String(item.applicableTiers || 'all'),
          category: String(item.category || 'holiday'),
          title: String(item.title || item.code || ''),
          payload: item
        })),
        blobs: [{ blobKey: 'promo_categories', payload: mod.PROMO_CATEGORIES || [] }]
      };
    }
    default:
      throw new Error(`Dataset không hỗ trợ: ${datasetKey}`);
  }
}

export async function pushDatasetToServerSqlite(datasetKey, { onProgress } = {}) {
  const extracted = await extractDatasetForMigration(datasetKey);
  const total = extracted.records.length;
  const batchSize = Math.max(5, extracted.batchSize || 120);
  let sent = 0;

  for (let i = 0; i < total; i += batchSize) {
    const slice = extracted.records.slice(i, i + batchSize);
    await adminApi.importSqliteDatasetBatch({
      datasetKey,
      label: extracted.label,
      domain: extracted.domain,
      chunkSize: extracted.chunkSize,
      replaceAll: i === 0,
      isFirstBatch: i === 0,
      isFinalBatch: i + batchSize >= total,
      seqOffset: i,
      records: slice
    });
    sent += slice.length;
    onProgress?.({
      datasetKey,
      label: extracted.label,
      sent,
      total,
      pct: total > 0 ? Math.round((sent / total) * 100) : 100
    });
  }

  for (const blob of extracted.blobs || []) {
    await adminApi.setSqliteBlob(blob.blobKey, {
      datasetKey,
      payload: blob.payload
    });
  }

  memoryDatasets.delete(datasetKey);
  statsSnapshotCache.fetchedAt = 0;
  return { ok: true, datasetKey, totalRows: sent, blobCount: (extracted.blobs || []).length };
}

export const ALL_MIGRATABLE_DATASET_KEYS = Object.freeze([
  'vocab_en',
  'chinese_dict',
  'video_lessons',
  'hsk_exams',
  'hsk30_lessons',
  'universal_2000',
  'exam_photos_1000',
  'theory_en',
  'theory_zh',
  'promo_vouchers'
]);

export async function pushAllDatasetsToServerSqlite({ onProgress } = {}) {
  const results = [];
  for (let idx = 0; idx < ALL_MIGRATABLE_DATASET_KEYS.length; idx += 1) {
    const key = ALL_MIGRATABLE_DATASET_KEYS[idx];
    const res = await pushDatasetToServerSqlite(key, {
      onProgress: (p) =>
        onProgress?.({
          ...p,
          datasetIndex: idx + 1,
          datasetTotal: ALL_MIGRATABLE_DATASET_KEYS.length
        })
    });
    results.push(res);
  }
  await clearSqliteClientCache();
  return results;
}
