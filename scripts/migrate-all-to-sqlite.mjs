#!/usr/bin/env node
/**
 * scripts/migrate-all-to-sqlite.mjs — Full Authoritative MySQLite Data Lake Migration CLI (v131)
 *
 * Extracts 100% of ALL catalog, dictionary, exam, curriculum, video, exercise & promo datasets
 * into:
 *   1) Local authoritative SQLite database `data/kids_academy_master.sqlite` (Node 24 `node:sqlite`)
 *      using the EXACT same schema as Cloudflare Durable Object SQLite (`worker/sqliteDataLake.js`).
 *   2) Optional live streaming push to Cloudflare Production SQLite (`--push-url=<url> --token=<adminJwt>`).
 *
 * Usage:
 *   npm run db:migrate-sqlite
 *   node scripts/migrate-all-to-sqlite.mjs --stats
 *   node scripts/migrate-all-to-sqlite.mjs --dry-run
 *   node scripts/migrate-all-to-sqlite.mjs --push-url=https://kids-english-agent.leluongbaonguyen.workers.dev --token=$ADMIN_TOKEN
 */

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  ensureSqliteDataLakeSchema,
  bulkUpsertSqliteDataset,
  setSqliteBlob,
  getSqliteDataLakeStats,
  runSqliteSpaceOptimization
} from '../worker/sqliteDataLake.js';

const ROOT = process.cwd();
const DEFAULT_DB_PATH = path.join(ROOT, 'data', 'kids_academy_master.sqlite');

function parseArgs(argv) {
  const flags = {};
  for (const arg of argv) {
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq > 2) flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      else flags[arg.slice(2)] = true;
    }
  }
  return flags;
}

/**
 * Wraps Node 24 `DatabaseSync` with the exact Cloudflare DO `.exec(query, ...params).toArray()` interface
 * so `worker/sqliteDataLake.js` executes identically on both Node 24 SQLite & Cloudflare DO SQLite!
 */
function createCloudflareSqlAdapter(db) {
  return {
    exec(query, ...params) {
      const trimmed = String(query || '').trim();
      const isSelect = /^(SELECT|PRAGMA)\b/i.test(trimmed);
      if (isSelect) {
        const stmt = db.prepare(trimmed);
        const rows = params.length > 0 ? stmt.all(...params) : stmt.all();
        return { toArray: () => rows };
      }
      if (params.length > 0) {
        db.prepare(trimmed).run(...params);
      } else {
        db.exec(trimmed);
      }
      return { toArray: () => [] };
    }
  };
}

async function loadAllSourceDatasets() {
  // Lightweight browser shims for modules referencing localStorage during Node extraction
  if (typeof globalThis.localStorage === 'undefined') {
    const m = new Map();
    globalThis.localStorage = {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, String(v)),
      removeItem: (k) => m.delete(k)
    };
  }

  const datasets = [];

  // 1. English 3D Vocabulary + Levels + Categories + Posters
  const vocabMod = await import('../client/src/constants/kidsVocabularyDatabase.js');
  datasets.push({
    datasetKey: 'vocab_en',
    label: 'Từ Vựng Tiếng Anh 3D (1.500+ từ)',
    domain: 'english',
    chunkSize: 250,
    batchSize: 200,
    records: (vocabMod.VOCABULARY_DATABASE || []).map((item, idx) => ({
      recordId: String(item.id || `en_${idx + 1}`),
      seq: idx + 1,
      lang: 'en',
      level: String(item.level || 'L1'),
      category: String(item.category || ''),
      title: String(item.word || item.id || ''),
      payload: item
    })),
    blobs: [
      { blobKey: 'course_levels', payload: vocabMod.COURSE_LEVELS || [] },
      { blobKey: 'vocab_categories', payload: vocabMod.VOCAB_CATEGORIES || [] },
      { blobKey: 'illustrated_posters', payload: vocabMod.ILLUSTRATED_POSTER_PAGES || [] }
    ]
  });

  // 2. Chinese Dictionary HSK 1-6 & 3.0
  const zhMod = await import('../client/src/constants/chineseDictionaryDatabase.js');
  datasets.push({
    datasetKey: 'chinese_dict',
    label: 'Từ Điển Tiếng Trung HSK 1–6 & 3.0 (2.300+ từ)',
    domain: 'chinese',
    chunkSize: 120,
    batchSize: 60,
    records: (zhMod.CHINESE_DICTIONARY_DATABASE || []).map((item, idx) => ({
      recordId: String(item.id || `zh_${idx + 1}`),
      seq: idx + 1,
      lang: 'zh',
      level: `HSK ${item.hskLevel || item.level || 1}`,
      category: String(item.category || ''),
      title: String(item.hanzi || item.word || ''),
      payload: item
    })),
    blobs: [{ blobKey: 'hsk_levels', payload: zhMod.HSK_LEVELS || [] }]
  });

  // 3. Video Lessons HD (100 videos)
  const vidMod = await import('../client/src/data/videoLessonsDatabase.js');
  datasets.push({
    datasetKey: 'video_lessons',
    label: 'Học Viện Video HD Anh–Trung (100 bài)',
    domain: 'video',
    chunkSize: 100,
    batchSize: 50,
    records: (vidMod.VIDEO_LESSONS_DATABASE || []).map((item, idx) => ({
      recordId: String(item.id || `vid_${idx + 1}`),
      seq: idx + 1,
      lang: String(item.lang || 'en'),
      level: String(item.level || ''),
      category: String(item.category || ''),
      title: String(item.title || ''),
      payload: item
    })),
    blobs: []
  });

  // 4. HSK 1-9 Exams
  const hskExamMod = await import('../client/src/constants/hskExamsDatabase.js');
  datasets.push({
    datasetKey: 'hsk_exams',
    label: 'Kho Đề Thi HSK 1–9 Chính Thức',
    domain: 'exams',
    chunkSize: 12,
    batchSize: 10,
    records: (hskExamMod.HSK_EXAMS_DATABASE || []).map((item, idx) => ({
      recordId: String(item.id || `hsk_exam_${idx + 1}`),
      seq: idx + 1,
      lang: 'zh',
      level: `HSK ${item.level || 1}`,
      category: String(item.category || 'hsk'),
      title: String(item.title || item.id || ''),
      payload: item
    })),
    blobs: [{ blobKey: 'hsk_exams_stats', payload: hskExamMod.HSK_EXAMS_STATS || {} }]
  });

  // 5. HSK 3.0 Lessons
  const hsk30Mod = await import('../client/src/constants/hsk30LessonsDatabase.js');
  datasets.push({
    datasetKey: 'hsk30_lessons',
    label: 'Giáo Trình HSK 3.0 Chi Tiết',
    domain: 'chinese',
    chunkSize: 25,
    batchSize: 20,
    records: (hsk30Mod.HSK30_LESSONS_DATABASE || []).map((item, idx) => ({
      recordId: String(item.id || `hsk30_${idx + 1}`),
      seq: idx + 1,
      lang: 'zh',
      level: `HSK ${item.level || item.hskLevel || 1}`,
      category: String(item.stage || item.theme || ''),
      title: String(item.title || item.titleVi || ''),
      payload: item
    })),
    blobs: [
      { blobKey: 'hsk30_stages', payload: hsk30Mod.HSK30_STAGES || [] },
      { blobKey: 'hsk30_stats', payload: hsk30Mod.HSK30_STATS || {} }
    ]
  });

  // 6. Universal 2,000 Bilingual Exercises
  const u2kMod = await import('../client/src/constants/universal2000ExerciseBank.js');
  const u2kCatalog = typeof u2kMod.getUniversal2000Catalog === 'function' ? u2kMod.getUniversal2000Catalog() : [];
  datasets.push({
    datasetKey: 'universal_2000',
    label: 'Ngân Hàng 2.000 Bài Tập Giao Tiếp & Học Thuật',
    domain: 'arena',
    chunkSize: 150,
    batchSize: 100,
    records: u2kCatalog.map((item, idx) => ({
      recordId: String(item.uid || item.id || `u2k_${idx + 1}`),
      seq: idx + 1,
      lang: String(item.lang || 'en'),
      level: String(item.register || item.level || 'daily_comm'),
      category: String(item.bucketId || item.topic || ''),
      title: String(item.term || item.prompt || `u2k_${idx + 1}`),
      payload: item
    })),
    blobs: [{ blobKey: 'universal_2000_buckets', payload: u2kMod.UNIVERSAL_2000_BUCKETS || [] }]
  });

  // 7. 1,000 Exam Photo Pool
  const photoMod = await import('../client/src/data/examPhotoPool1000.js');
  datasets.push({
    datasetKey: 'exam_photos_1000',
    label: 'Kho 1.000 Hình Ảnh Đề Thi Chuẩn Nghĩa',
    domain: 'exams',
    chunkSize: 250,
    batchSize: 250,
    records: (photoMod.EXAM_PHOTO_POOL_1000 || []).map((item, idx) => ({
      recordId: String(item.id || `photo_${idx + 1}`),
      seq: idx + 1,
      lang: 'both',
      level: String(item.level || 'all'),
      category: String(item.topic || item.category || ''),
      title: String(item.captionVi || item.alt || item.id || ''),
      payload: item
    })),
    blobs: []
  });

  // 8. English Theory Encyclopedia
  const thEnMod = await import('../client/src/data/englishTheoryEncyclopedia.js');
  datasets.push({
    datasetKey: 'theory_en',
    label: 'Bách Khoa Lý Thuyết Tiếng Anh (A0–C2)',
    domain: 'english',
    chunkSize: 30,
    batchSize: 15,
    records: (thEnMod.ENGLISH_THEORY_DOMAINS || []).map((item, idx) => ({
      recordId: String(item.id || `en_th_${idx + 1}`),
      seq: idx + 1,
      lang: 'en',
      level: String(item.cefr || item.level || 'A1-C2'),
      category: String(item.category || 'theory'),
      title: String(item.title || item.name || ''),
      payload: item
    })),
    blobs: [{ blobKey: 'theory_en_stats', payload: thEnMod.ENGLISH_THEORY_STATS || {} }]
  });

  // 9. Chinese Theory Encyclopedia
  const thZhMod = await import('../client/src/data/chineseTheoryEncyclopedia.js');
  datasets.push({
    datasetKey: 'theory_zh',
    label: 'Bách Khoa Lý Thuyết Tiếng Trung HSK',
    domain: 'chinese',
    chunkSize: 30,
    batchSize: 15,
    records: (thZhMod.CHINESE_THEORY_DOMAINS || []).map((item, idx) => ({
      recordId: String(item.id || `zh_th_${idx + 1}`),
      seq: idx + 1,
      lang: 'zh',
      level: String(item.hsk || item.level || 'HSK 1-9'),
      category: String(item.category || 'theory'),
      title: String(item.title || item.name || ''),
      payload: item
    })),
    blobs: [{ blobKey: 'theory_zh_stats', payload: thZhMod.CHINESE_THEORY_STATS || {} }]
  });

  // 10. 20 Commercial Promo Vouchers
  const promoMod = await import('../client/src/constants/promoVouchers20.js');
  datasets.push({
    datasetKey: 'promo_vouchers',
    label: '20 Mã Khuyến Mãi & Sự Kiện Thương Mại',
    domain: 'billing',
    chunkSize: 50,
    batchSize: 50,
    records: (promoMod.DEFAULT_20_PROMO_VOUCHERS || []).map((item, idx) => ({
      recordId: String(item.code || `promo_${idx + 1}`),
      seq: idx + 1,
      lang: 'vi',
      level: String(item.applicableTiers || 'all'),
      category: String(item.category || 'holiday'),
      title: String(item.title || item.code || ''),
      payload: item
    })),
    blobs: [{ blobKey: 'promo_categories', payload: promoMod.PROMO_CATEGORIES || [] }]
  });

  return datasets;
}

async function pushDatasetsToRemote(datasets, pushUrl, token) {
  const base = String(pushUrl).replace(/\/+$/, '');
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
  for (const ds of datasets) {
    const batchSize = ds.batchSize || 150;
    for (let i = 0; i < ds.records.length; i += batchSize) {
      const slice = ds.records.slice(i, i + batchSize);
      const res = await fetch(`${base}/api/v1/admin/sqlite/import`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          datasetKey: ds.datasetKey,
          label: ds.label,
          domain: ds.domain,
          chunkSize: ds.chunkSize,
          replaceAll: i === 0,
          isFirstBatch: i === 0,
          isFinalBatch: i + batchSize >= ds.records.length,
          seqOffset: i,
          records: slice
        })
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(`Push failed for ${ds.datasetKey} batch ${i}: HTTP ${res.status} ${txt.slice(0, 200)}`);
      }
    }
    for (const b of ds.blobs || []) {
      const res = await fetch(`${base}/api/v1/admin/sqlite/blob/${encodeURIComponent(b.blobKey)}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ datasetKey: ds.datasetKey, payload: b.payload })
      });
      if (!res.ok) {
        throw new Error(`Blob push failed for ${b.blobKey}: HTTP ${res.status}`);
      }
    }
    console.log(`  ☁️ Pushed ${ds.datasetKey}: ${ds.records.length} rows + ${(ds.blobs || []).length} blobs`);
  }
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  const dbPath = flags.db ? path.resolve(String(flags.db)) : DEFAULT_DB_PATH;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  if (flags.stats) {
    if (!fs.existsSync(dbPath)) {
      console.error(`SQLite DB not found at ${dbPath}. Run without --stats first.`);
      process.exit(1);
    }
    const db = new DatabaseSync(dbPath);
    const sql = createCloudflareSqlAdapter(db);
    ensureSqliteDataLakeSchema(sql);
    console.log(JSON.stringify(getSqliteDataLakeStats(sql), null, 2));
    db.close();
    return;
  }

  const t0 = Date.now();
  const datasets = await loadAllSourceDatasets();
  const totalExtracted = datasets.reduce((s, d) => s + d.records.length, 0);
  const totalBlobs = datasets.reduce((s, d) => s + (d.blobs?.length || 0), 0);

  if (flags['dry-run']) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          datasetCount: datasets.length,
          totalRecords: totalExtracted,
          totalBlobs,
          datasets: datasets.map((d) => ({ key: d.datasetKey, rows: d.records.length, blobs: d.blobs.length }))
        },
        null,
        2
      )
    );
    return;
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
  const sql = createCloudflareSqlAdapter(db);
  ensureSqliteDataLakeSchema(sql);

  for (const ds of datasets) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const batchSize = ds.batchSize || 200;
      for (let i = 0; i < ds.records.length; i += batchSize) {
        bulkUpsertSqliteDataset(sql, {
          datasetKey: ds.datasetKey,
          label: ds.label,
          domain: ds.domain,
          chunkSize: ds.chunkSize,
          replaceAll: i === 0,
          isFirstBatch: i === 0,
          isFinalBatch: i + batchSize >= ds.records.length,
          seqOffset: i,
          records: ds.records.slice(i, i + batchSize),
          actor: 'MigrationCLI'
        });
      }
      for (const b of ds.blobs || []) {
        setSqliteBlob(sql, {
          blobKey: b.blobKey,
          datasetKey: ds.datasetKey,
          payload: b.payload,
          actor: 'MigrationCLI'
        });
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  runSqliteSpaceOptimization(sql);
  const integrity = db.prepare('PRAGMA integrity_check').all();
  const stats = getSqliteDataLakeStats(sql);
  db.close();

  if (flags['push-url'] && flags.token) {
    await pushDatasetsToRemote(datasets, flags['push-url'], flags.token);
  }

  const fileBytes = fs.statSync(dbPath).size;
  console.log(
    JSON.stringify(
      {
        ok: true,
        dbPath,
        fileSizeMB: Number((fileBytes / (1024 * 1024)).toFixed(2)),
        integrity: integrity[0]?.integrity_check || 'ok',
        seededDatasets: stats.seededDatasetCount,
        totalCatalogRows: stats.totalCatalogRows,
        totalBlobs: stats.blobs.length,
        durationMs: Date.now() - t0,
        datasets: stats.datasets.map((d) => ({
          key: d.key,
          rows: d.totalRows,
          chunks: d.chunkCount,
          kb: Math.round(d.byteSize / 1024)
        }))
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('Migration error:', err);
  process.exit(1);
});
