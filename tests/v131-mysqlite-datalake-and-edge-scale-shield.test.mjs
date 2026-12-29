import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  ensureSqliteDataLakeSchema,
  bulkUpsertSqliteDataset,
  querySqliteDataset,
  getSqliteDatasetChunk,
  getSqliteRecord,
  upsertSqliteRecord,
  deleteSqliteRecord,
  getSqliteBlob,
  setSqliteBlob,
  getSqliteDataLakeStats,
  runSqliteSpaceOptimization
} from '../worker/sqliteDataLake.js';

import {
  ramCacheGet,
  ramCacheSet,
  invalidateEdgeScaleCache,
  coalesceInflight,
  withDoConcurrencyGuard,
  serveEdgeCachedJson,
  getEdgeScaleStats
} from '../worker/edgeScaleGuard.js';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createAdapter(db) {
  return {
    exec(query, ...params) {
      const trimmed = String(query || '').trim();
      if (/^(SELECT|PRAGMA)\b/i.test(trimmed)) {
        const stmt = db.prepare(trimmed);
        const rows = params.length > 0 ? stmt.all(...params) : stmt.all();
        return { toArray: () => rows };
      }
      if (params.length > 0) db.prepare(trimmed).run(...params);
      else db.exec(trimmed);
      return { toArray: () => [] };
    }
  };
}

test('v131-1: MySQLite Data Lake schema, chunked upsert, indexed pagination, single CRUD, blobs & space optimization work end-to-end on real SQLite', () => {
  const db = new DatabaseSync(':memory:');
  const sql = createAdapter(db);
  ensureSqliteDataLakeSchema(sql);

  // 1. Bulk upsert dataset cleanly
  const sampleRecords = Array.from({ length: 35 }, (_, i) => ({
    recordId: `en_${i + 1}`,
    seq: i + 1,
    lang: 'en',
    level: i < 20 ? 'L1' : 'L2',
    category: i % 2 === 0 ? 'animals' : 'fruits',
    title: i === 5 ? 'Butterfly' : `Word_${i + 1}`,
    payload: { id: `en_${i + 1}`, word: i === 5 ? 'Butterfly' : `Word_${i + 1}`, meaning: i === 5 ? 'Con bướm' : `Nghĩa ${i + 1}`, level: i < 20 ? 'L1' : 'L2' }
  }));

  const up = bulkUpsertSqliteDataset(sql, {
    datasetKey: 'vocab_en',
    label: 'Từ Vựng Anh',
    domain: 'english',
    chunkSize: 15,
    replaceAll: true,
    records: sampleRecords,
    metaBlob: { blobKey: 'course_levels', payload: [{ id: 'L1' }, { id: 'L2' }] },
    actor: 'TestAdmin'
  });

  assert.equal(up.ok, true);
  assert.equal(up.totalRows, 35);
  assert.equal(up.chunkCount, 3);
  assert.equal(up.revision, 1);

  // 2. Indexed search & filter pagination
  const searchRes = querySqliteDataset(sql, { datasetKey: 'vocab_en', q: 'butterfly', level: 'L1', page: 1, limit: 10 });
  assert.equal(searchRes.total, 1);
  assert.equal(searchRes.items[0].word, 'Butterfly');

  // 3. Deterministic chunk hydration
  const ch0 = getSqliteDatasetChunk(sql, { datasetKey: 'vocab_en', chunkIndex: 0, chunkSize: 15 });
  const ch2 = getSqliteDatasetChunk(sql, { datasetKey: 'vocab_en', chunkIndex: 2, chunkSize: 15 });
  assert.equal(ch0.items.length, 15);
  assert.equal(ch2.items.length, 5);

  // 4. Single record CRUD & revision bump
  upsertSqliteRecord(sql, {
    datasetKey: 'vocab_en',
    record: { recordId: 'en_custom', title: 'Dragonfly', level: 'L3', payload: { id: 'en_custom', word: 'Dragonfly' } },
    actor: 'TestAdmin'
  });
  const got = getSqliteRecord(sql, 'vocab_en', 'en_custom');
  assert.equal(got.payload.word, 'Dragonfly');

  deleteSqliteRecord(sql, 'vocab_en', 'en_custom', 'TestAdmin');
  assert.equal(getSqliteRecord(sql, 'vocab_en', 'en_custom'), null);

  // 5. Dynamic metadata blob
  setSqliteBlob(sql, { blobKey: 'promo_categories', datasetKey: 'promo_vouchers', payload: ['holiday', 'new_student'] });
  const blob = getSqliteBlob(sql, 'promo_categories');
  assert.deepEqual(blob.payload, ['holiday', 'new_student']);

  // 6. Stats & space optimization
  const stats = getSqliteDataLakeStats(sql);
  assert.equal(stats.seededDatasetCount, 1);
  assert.equal(stats.totalCatalogRows, 35);
  const opt = runSqliteSpaceOptimization(sql);
  assert.equal(opt.ok, true);
  db.close();
});

test('v131-2: Multi-Layer Edge Scale Guard coalesces 50 concurrent stampede reads into 1 origin fetch, serves RAM/304 & enforces concurrency budget', async () => {
  invalidateEdgeScaleCache('');

  // 1. Single-flight coalescing test: 50 simultaneous identical cold requests -> ONLY 1 origin fetch!
  let originCalls = 0;
  const reqs = Array.from({ length: 50 }, () =>
    coalesceInflight('stampede_test_key', async () => {
      originCalls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return { jsonText: '{"ok":true}', etag: '"sql-r1-11"' };
    })
  );
  const results = await Promise.all(reqs);
  assert.equal(originCalls, 1, '50 simultaneous identical cold reads must coalesce into exactly 1 origin call');
  assert.equal(results.length, 50);

  // 2. RAM LRU HIT & ETag 304 Not Modified
  ramCacheSet('edge_test_k', { jsonText: '{"ok":true,"revision":7}', etag: '"sql-7-23"', ttlMs: 30000 });
  assert.ok(ramCacheGet('edge_test_k'));
  const res304 = await serveEdgeCachedJson(
    { headers: new Headers({ 'If-None-Match': '"sql-7-23"' }), url: 'https://test.local/api/v1/sqlite/stats' },
    null,
    { cacheKey: 'edge_test_k', fetcher: async () => ({ ok: true }) }
  );
  assert.equal(res304.status, 304);
  assert.equal(res304.headers.get('X-Edge-Cache'), 'RAM-304');

  // 3. Concurrency guard executes safely & reports live metrics
  const val = await withDoConcurrencyGuard('read', async () => 'guarded_ok');
  assert.equal(val, 'guarded_ok');
  const scaleStats = getEdgeScaleStats();
  assert.ok(scaleStats.coalescedHits >= 49);
  assert.ok(scaleStats.notModified304 >= 1);
  assert.equal(scaleStats.maxRamBytes, 10 * 1024 * 1024);
});

test('v131-3: Local master MySQLite database built cleanly and static heavy data imports detached from MobileHome, VideoAcademy, VideoComposer & Admin', () => {
  const masterDbPath = path.join(ROOT, 'data', 'kids_academy_master.sqlite');
  assert.ok(fs.existsSync(masterDbPath), 'data/kids_academy_master.sqlite must exist after migration');
  const db = new DatabaseSync(masterDbPath);
  const sql = createAdapter(db);
  const stats = getSqliteDataLakeStats(sql);
  db.close();

  assert.equal(stats.seededDatasetCount, 10, 'All 10 master datasets must be migrated into SQLite');
  assert.ok(stats.totalCatalogRows >= 7000, `Expected >=7,000 SQLite catalog rows, got ${stats.totalCatalogRows}`);
  assert.ok(stats.blobs.length >= 10, 'Metadata blobs must be stored in SQLite');

  // Verify heavy static imports detached from key client entry surfaces
  const mobileHome = read('client/src/components/MobileNativeHomeApp.jsx');
  const adminModals = read('client/src/components/AdminEntityModals.jsx');
  const cmsModal = read('client/src/components/CMSContentAuthoringModal.jsx');
  const videoPage = read('client/src/components/BilingualVideoAcademyPage.jsx');
  const composerPage = read('client/src/components/VideoTranscriptStudioPage.jsx');
  const adminDash = read('client/src/components/AdminDashboardView.jsx');
  const mainDash = read('client/src/components/KidsEnglishDashboard.jsx');
  const workerIdx = read('worker/index.js');

  assert.ok(!mainDash.includes("from '../constants/kidsVocabularyDatabase"), 'KidsEnglishDashboard must hydrate vocab via MySQLite instead of 1.19MB static import');
  assert.ok(!mobileHome.includes("from '../constants/kidsVocabularyDatabase"), 'MobileNativeHomeApp must not statically import 1.19MB vocab DB');
  assert.ok(!adminModals.includes("from '../constants/kidsVocabularyDatabase"), 'AdminEntityModals must use lightweight metadata');
  assert.ok(!cmsModal.includes("from '../constants/kidsVocabularyDatabase"), 'CMSContentAuthoringModal must use lightweight metadata');
  assert.ok(!videoPage.includes("from '../data/videoLessonsDatabase"), 'BilingualVideoAcademyPage must load videos from MySQLite');
  assert.ok(!composerPage.includes("from '../data/videoLessonsDatabase"), 'VideoTranscriptStudioPage must load videos from MySQLite');
  assert.ok(!adminDash.includes("from '../constants/kidsVocabularyDatabase"), 'AdminDashboardView must not statically bundle 1.19MB vocab DB');
  assert.ok(!adminDash.includes("from '../data/videoLessonsDatabase"), 'AdminDashboardView must not statically bundle 222KB video DB');
  assert.ok(adminDash.includes('AdminSqliteDataLakePanel'), 'AdminDashboardView must mount MySQLite Data Lake management tab');
  assert.ok(workerIdx.includes("url.pathname.startsWith('/api/v1/sqlite/')"), 'Worker exposes Edge-cached /api/v1/sqlite/* routes');
  assert.ok(workerIdx.includes("subPath === 'sqlite/import'"), 'Worker exposes Admin streaming SQLite import API');
});
