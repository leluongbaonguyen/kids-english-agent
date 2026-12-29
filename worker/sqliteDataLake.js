/**
 * worker/sqliteDataLake.js — Unified Production SQLite Data Lake Engine (v131)
 *
 * Replaces static hardcoded client/server JS datasets with normalized, B-tree indexed
 * SQLite tables inside Cloudflare Durable Object SQLite (`SystemAdminDO`) and mirrors
 * identically in local Node 24 `node:sqlite` (`data/kids_academy_master.sqlite`).
 *
 * Key properties:
 *  - Zero hardcoded datasets inside Worker runtime code (keeps Worker startup <= 5ms!)
 *  - Idempotent chunked batch upsert inside SQLite transactions (zero duplicates, zero timeout)
 *  - Indexed server-side pagination, filtering & live Admin CRUD
 *  - Deterministic chunked retrieval for Cloudflare PoP Edge Cache + Browser IndexedDB
 *  - Built-in space reclamation (`PRAGMA optimize` + expired ephemeral row sweep)
 */

export const SQLITE_DATA_LAKE_VERSION = 'v131';

export const SQLITE_DATASET_REGISTRY = Object.freeze([
  { key: 'vocab_en', label: 'Từ Vựng Tiếng Anh 3D (1.500+ từ)', domain: 'english', defaultChunkSize: 250 },
  { key: 'chinese_dict', label: 'Từ Điển Tiếng Trung HSK 1–6 & 3.0 (2.300+ từ)', domain: 'chinese', defaultChunkSize: 250 },
  { key: 'video_lessons', label: 'Học Viện Video HD Anh–Trung (100 bài)', domain: 'video', defaultChunkSize: 100 },
  { key: 'hsk_exams', label: 'Kho Đề Thi HSK 1–9 Chính Thức', domain: 'exams', defaultChunkSize: 12 },
  { key: 'hsk30_lessons', label: 'Giáo Trình HSK 3.0 Chi Tiết', domain: 'chinese', defaultChunkSize: 25 },
  { key: 'universal_2000', label: 'Ngân Hàng 2.000 Bài Tập Giao Tiếp & Học Thuật', domain: 'arena', defaultChunkSize: 200 },
  { key: 'exam_photos_1000', label: 'Kho 1.000 Hình Ảnh Đề Thi Chuẩn Nghĩa', domain: 'exams', defaultChunkSize: 250 },
  { key: 'theory_en', label: 'Bách Khoa Lý Thuyết Tiếng Anh (A0–C2)', domain: 'english', defaultChunkSize: 30 },
  { key: 'theory_zh', label: 'Bách Khoa Lý Thuyết Tiếng Trung HSK', domain: 'chinese', defaultChunkSize: 30 },
  { key: 'promo_vouchers', label: '20 Mã Khuyến Mãi & Sự Kiện Thương Mại', domain: 'billing', defaultChunkSize: 50 }
]);

const VALID_KEY_RE = /^[a-z0-9_]{2,48}$/;

export function sanitizeDatasetKey(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!VALID_KEY_RE.test(clean)) return '';
  return clean;
}

export function sanitizeBlobKey(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_:-]/g, '');
  if (clean.length < 2 || clean.length > 64) return '';
  return clean;
}

export function ensureSqliteDataLakeSchema(sql) {
  sql.exec(`
    CREATE TABLE IF NOT EXISTS kb_datasets_meta (
      dataset_key TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      domain TEXT NOT NULL DEFAULT 'general',
      total_rows INTEGER NOT NULL DEFAULT 0,
      chunk_size INTEGER NOT NULL DEFAULT 200,
      chunk_count INTEGER NOT NULL DEFAULT 0,
      revision INTEGER NOT NULL DEFAULT 1,
      byte_size INTEGER NOT NULL DEFAULT 0,
      source_hash TEXT DEFAULT '',
      seeded_at TEXT,
      updated_at TEXT NOT NULL,
      updated_by TEXT DEFAULT 'system'
    )
  `);

  sql.exec(`
    CREATE TABLE IF NOT EXISTS kb_catalog_records (
      dataset_key TEXT NOT NULL,
      record_id TEXT NOT NULL,
      seq INTEGER NOT NULL DEFAULT 0,
      lang TEXT DEFAULT '',
      level TEXT DEFAULT '',
      category TEXT DEFAULT '',
      title TEXT DEFAULT '',
      search_text TEXT DEFAULT '',
      payload_json TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (dataset_key, record_id)
    )
  `);

  sql.exec(`
    CREATE INDEX IF NOT EXISTS idx_kb_cat_ds_seq
    ON kb_catalog_records(dataset_key, active, seq)
  `);
  sql.exec(`
    CREATE INDEX IF NOT EXISTS idx_kb_cat_ds_lvl
    ON kb_catalog_records(dataset_key, active, level, category, seq)
  `);
  sql.exec(`
    CREATE INDEX IF NOT EXISTS idx_kb_cat_ds_lang
    ON kb_catalog_records(dataset_key, active, lang, level, seq)
  `);

  sql.exec(`
    CREATE TABLE IF NOT EXISTS kb_kv_blobs (
      blob_key TEXT PRIMARY KEY,
      dataset_key TEXT NOT NULL DEFAULT 'meta',
      revision INTEGER NOT NULL DEFAULT 1,
      payload_json TEXT NOT NULL,
      byte_size INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT DEFAULT 'system'
    )
  `);
  sql.exec(`
    CREATE INDEX IF NOT EXISTS idx_kb_blobs_ds
    ON kb_kv_blobs(dataset_key)
  `);
}

function normalizeRecordForSqlite(raw, fallbackIdx = 0) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const payloadObj = obj.payload && typeof obj.payload === 'object' ? obj.payload : obj;
  const recordId = String(
    obj.recordId ||
    obj.record_id ||
    payloadObj.id ||
    payloadObj.code ||
    payloadObj.uid ||
    payloadObj.word ||
    payloadObj.hanzi ||
    `rec_${fallbackIdx + 1}`
  ).trim().slice(0, 120);

  const seq = Number.isFinite(Number(obj.seq)) ? Math.floor(Number(obj.seq)) : fallbackIdx + 1;
  const lang = String(obj.lang ?? payloadObj.lang ?? '').trim().toLowerCase().slice(0, 16);
  const level = String(
    obj.level ?? payloadObj.level ?? payloadObj.hskLevel ?? payloadObj.hsk_level ?? ''
  ).trim().slice(0, 48);
  const category = String(
    obj.category ?? payloadObj.category ?? payloadObj.theme ?? payloadObj.topic ?? ''
  ).trim().slice(0, 80);
  const title = String(
    obj.title ??
    payloadObj.title ??
    payloadObj.word ??
    payloadObj.hanzi ??
    payloadObj.name ??
    payloadObj.prompt ??
    recordId
  ).trim().slice(0, 180);

  const searchBits = [
    recordId,
    title,
    level,
    category,
    payloadObj.meaning,
    payloadObj.meaningVi,
    payloadObj.pinyin,
    payloadObj.phonetic,
    payloadObj.summary,
    payloadObj.channel
  ].filter(Boolean);
  const searchText = String(obj.searchText || searchBits.join(' '))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 400);

  const payloadJson = typeof obj.payloadJson === 'string' ? obj.payloadJson : JSON.stringify(payloadObj);

  return {
    recordId,
    seq,
    lang,
    level,
    category,
    title,
    searchText,
    payloadJson,
    active: obj.active === false || obj.active === 0 ? 0 : 1
  };
}

function recomputeDatasetMeta(sql, datasetKey, { label, domain, chunkSize, sourceHash, actor, nowIso }) {
  const reg = SQLITE_DATASET_REGISTRY.find((r) => r.key === datasetKey);
  const prev = sql
    .exec('SELECT * FROM kb_datasets_meta WHERE dataset_key = ? LIMIT 1', datasetKey)
    .toArray()[0];

  const agg = sql
    .exec(
      `SELECT COUNT(*) AS cnt, COALESCE(SUM(LENGTH(payload_json)), 0) AS bytes
       FROM kb_catalog_records
       WHERE dataset_key = ? AND active = 1`,
      datasetKey
    )
    .toArray()[0] || { cnt: 0, bytes: 0 };

  const totalRows = Number(agg.cnt || 0);
  const byteSize = Number(agg.bytes || 0);
  const effChunkSize = Math.max(10, Math.min(400, Number(chunkSize || prev?.chunk_size || reg?.defaultChunkSize || 200)));
  const chunkCount = totalRows > 0 ? Math.ceil(totalRows / effChunkSize) : 0;
  const nextRev = (Number(prev?.revision) || 0) + 1;

  sql.exec(
    `INSERT OR REPLACE INTO kb_datasets_meta
     (dataset_key, label, domain, total_rows, chunk_size, chunk_count, revision, byte_size, source_hash, seeded_at, updated_at, updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    datasetKey,
    String(label || prev?.label || reg?.label || datasetKey).slice(0, 120),
    String(domain || prev?.domain || reg?.domain || 'general').slice(0, 40),
    totalRows,
    effChunkSize,
    chunkCount,
    nextRev,
    byteSize,
    String(sourceHash || prev?.source_hash || '').slice(0, 64),
    prev?.seeded_at || nowIso,
    nowIso,
    String(actor || 'Admin').slice(0, 64)
  );

  return {
    datasetKey,
    totalRows,
    chunkSize: effChunkSize,
    chunkCount,
    revision: nextRev,
    byteSize
  };
}

export function bulkUpsertSqliteDataset(sql, options = {}) {
  const datasetKey = sanitizeDatasetKey(options.datasetKey);
  if (!datasetKey) throw new Error('Invalid datasetKey');

  const records = Array.isArray(options.records) ? options.records : [];
  if (records.length > 500) {
    throw new Error('Batch size exceeds 500 records per request; stream in chunks of 100-250.');
  }

  const nowIso = new Date().toISOString();
  const actor = String(options.actor || 'Admin').slice(0, 64);

  if (options.replaceAll && options.isFirstBatch !== false) {
    sql.exec('DELETE FROM kb_catalog_records WHERE dataset_key = ?', datasetKey);
  }

  const seqOffset = Math.max(0, Number(options.seqOffset) || 0);
  let upserted = 0;

  for (let i = 0; i < records.length; i += 1) {
    const rec = normalizeRecordForSqlite(records[i], seqOffset + i);
    if (!rec.recordId) continue;
    sql.exec(
      `INSERT OR REPLACE INTO kb_catalog_records
       (dataset_key, record_id, seq, lang, level, category, title, search_text, payload_json, active, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      datasetKey,
      rec.recordId,
      rec.seq,
      rec.lang,
      rec.level,
      rec.category,
      rec.title,
      rec.searchText,
      rec.payloadJson,
      rec.active,
      nowIso
    );
    upserted += 1;
  }

  if (options.metaBlob && typeof options.metaBlob === 'object' && options.metaBlob.blobKey) {
    setSqliteBlob(sql, {
      blobKey: options.metaBlob.blobKey,
      datasetKey,
      payload: options.metaBlob.payload,
      actor
    });
  }

  const meta = recomputeDatasetMeta(sql, datasetKey, {
    label: options.label,
    domain: options.domain,
    chunkSize: options.chunkSize,
    sourceHash: options.sourceHash,
    actor,
    nowIso
  });

  return {
    ok: true,
    upserted,
    ...meta
  };
}

export function querySqliteDataset(sql, options = {}) {
  const datasetKey = sanitizeDatasetKey(options.datasetKey);
  if (!datasetKey) throw new Error('Invalid datasetKey');

  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.max(1, Math.min(200, Math.floor(Number(options.limit) || 40)));
  const offset = (page - 1) * limit;
  const lang = String(options.lang || '').trim().toLowerCase();
  const level = String(options.level || '').trim();
  const category = String(options.category || '').trim();
  const q = String(options.q || '').trim().toLowerCase();
  const includePayload = options.includePayload !== false;

  const where = ['dataset_key = ?', 'active = 1'];
  const params = [datasetKey];

  if (lang && lang !== 'all') {
    where.push('lang = ?');
    params.push(lang);
  }
  if (level && level !== 'all') {
    where.push('level = ?');
    params.push(level);
  }
  if (category && category !== 'all') {
    where.push('category = ?');
    params.push(category);
  }
  if (q) {
    where.push('search_text LIKE ?');
    params.push(`%${q}%`);
  }

  const whereSql = where.join(' AND ');
  const metaRow = sql
    .exec('SELECT * FROM kb_datasets_meta WHERE dataset_key = ? LIMIT 1', datasetKey)
    .toArray()[0];

  const total = Number(
    sql.exec(`SELECT COUNT(*) AS c FROM kb_catalog_records WHERE ${whereSql}`, ...params).toArray()[0]?.c || 0
  );

  const cols = includePayload
    ? 'record_id, seq, lang, level, category, title, payload_json, updated_at'
    : 'record_id, seq, lang, level, category, title, updated_at';

  const rows = sql
    .exec(
      `SELECT ${cols} FROM kb_catalog_records
       WHERE ${whereSql}
       ORDER BY seq ASC, record_id ASC
       LIMIT ? OFFSET ?`,
      ...params,
      limit,
      offset
    )
    .toArray();

  const items = rows.map((r) => {
    if (!includePayload) {
      return {
        recordId: r.record_id,
        seq: r.seq,
        lang: r.lang,
        level: r.level,
        category: r.category,
        title: r.title,
        updatedAt: r.updated_at
      };
    }
    let payload = null;
    try {
      payload = JSON.parse(r.payload_json);
    } catch {
      payload = { id: r.record_id, title: r.title };
    }
    return payload;
  });

  return {
    ok: true,
    datasetKey,
    revision: Number(metaRow?.revision || 0),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    seeded: Number(metaRow?.total_rows || 0) > 0,
    items
  };
}

export function getSqliteDatasetChunk(sql, options = {}) {
  const datasetKey = sanitizeDatasetKey(options.datasetKey);
  if (!datasetKey) throw new Error('Invalid datasetKey');

  const metaRow = sql
    .exec('SELECT * FROM kb_datasets_meta WHERE dataset_key = ? LIMIT 1', datasetKey)
    .toArray()[0];

  if (!metaRow || Number(metaRow.total_rows || 0) <= 0) {
    return {
      ok: true,
      datasetKey,
      seeded: false,
      revision: 0,
      chunkIndex: 0,
      chunkSize: 200,
      chunkCount: 0,
      totalRows: 0,
      items: []
    };
  }

  const chunkSize = Math.max(10, Math.min(400, Number(options.chunkSize || metaRow.chunk_size || 200)));
  const totalRows = Number(metaRow.total_rows || 0);
  const chunkCount = Math.ceil(totalRows / chunkSize);
  const chunkIndex = Math.max(0, Math.min(Math.max(0, chunkCount - 1), Math.floor(Number(options.chunkIndex) || 0)));
  const offset = chunkIndex * chunkSize;

  const rows = sql
    .exec(
      `SELECT payload_json FROM kb_catalog_records
       WHERE dataset_key = ? AND active = 1
       ORDER BY seq ASC, record_id ASC
       LIMIT ? OFFSET ?`,
      datasetKey,
      chunkSize,
      offset
    )
    .toArray();

  const items = [];
  for (const r of rows) {
    try {
      items.push(JSON.parse(r.payload_json));
    } catch {}
  }

  return {
    ok: true,
    datasetKey,
    seeded: true,
    revision: Number(metaRow.revision || 1),
    chunkIndex,
    chunkSize,
    chunkCount,
    totalRows,
    items
  };
}

export function getSqliteRecord(sql, rawDatasetKey, rawRecordId) {
  const datasetKey = sanitizeDatasetKey(rawDatasetKey);
  const recordId = String(rawRecordId || '').trim().slice(0, 120);
  if (!datasetKey || !recordId) return null;
  const row = sql
    .exec(
      `SELECT record_id, seq, lang, level, category, title, payload_json, active, updated_at
       FROM kb_catalog_records
       WHERE dataset_key = ? AND record_id = ? LIMIT 1`,
      datasetKey,
      recordId
    )
    .toArray()[0];
  if (!row) return null;
  let payload = null;
  try { payload = JSON.parse(row.payload_json); } catch {}
  return {
    datasetKey,
    recordId: row.record_id,
    seq: row.seq,
    lang: row.lang,
    level: row.level,
    category: row.category,
    title: row.title,
    active: row.active === 1,
    updatedAt: row.updated_at,
    payload
  };
}

export function upsertSqliteRecord(sql, { datasetKey: rawKey, record, actor = 'Admin' } = {}) {
  const datasetKey = sanitizeDatasetKey(rawKey);
  if (!datasetKey) throw new Error('Invalid datasetKey');
  const nowIso = new Date().toISOString();
  const maxSeq = Number(
    sql.exec('SELECT COALESCE(MAX(seq), 0) AS m FROM kb_catalog_records WHERE dataset_key = ?', datasetKey).toArray()[0]?.m || 0
  );
  const rec = normalizeRecordForSqlite(record, maxSeq);
  sql.exec(
    `INSERT OR REPLACE INTO kb_catalog_records
     (dataset_key, record_id, seq, lang, level, category, title, search_text, payload_json, active, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    datasetKey,
    rec.recordId,
    rec.seq,
    rec.lang,
    rec.level,
    rec.category,
    rec.title,
    rec.searchText,
    rec.payloadJson,
    rec.active,
    nowIso
  );
  const meta = recomputeDatasetMeta(sql, datasetKey, { actor, nowIso });
  return { ok: true, recordId: rec.recordId, ...meta };
}

export function deleteSqliteRecord(sql, rawDatasetKey, rawRecordId, actor = 'Admin') {
  const datasetKey = sanitizeDatasetKey(rawDatasetKey);
  const recordId = String(rawRecordId || '').trim().slice(0, 120);
  if (!datasetKey || !recordId) throw new Error('Invalid datasetKey or recordId');
  sql.exec('DELETE FROM kb_catalog_records WHERE dataset_key = ? AND record_id = ?', datasetKey, recordId);
  const meta = recomputeDatasetMeta(sql, datasetKey, { actor, nowIso: new Date().toISOString() });
  return { ok: true, deleted: recordId, ...meta };
}

export function getSqliteBlob(sql, rawBlobKey) {
  const blobKey = sanitizeBlobKey(rawBlobKey);
  if (!blobKey) return null;
  const row = sql
    .exec('SELECT blob_key, dataset_key, revision, payload_json, byte_size, updated_at FROM kb_kv_blobs WHERE blob_key = ? LIMIT 1', blobKey)
    .toArray()[0];
  if (!row) return null;
  let payload = null;
  try { payload = JSON.parse(row.payload_json); } catch {}
  return {
    ok: true,
    blobKey: row.blob_key,
    datasetKey: row.dataset_key,
    revision: Number(row.revision || 1),
    byteSize: Number(row.byte_size || 0),
    updatedAt: row.updated_at,
    payload
  };
}

export function setSqliteBlob(sql, { blobKey: rawKey, datasetKey = 'meta', payload, actor = 'Admin' } = {}) {
  const blobKey = sanitizeBlobKey(rawKey);
  if (!blobKey) throw new Error('Invalid blobKey');
  const prev = sql.exec('SELECT revision FROM kb_kv_blobs WHERE blob_key = ? LIMIT 1', blobKey).toArray()[0];
  const nextRev = (Number(prev?.revision) || 0) + 1;
  const payloadJson = typeof payload === 'string' ? payload : JSON.stringify(payload ?? null);
  const byteSize = payloadJson.length;
  const nowIso = new Date().toISOString();
  sql.exec(
    `INSERT OR REPLACE INTO kb_kv_blobs
     (blob_key, dataset_key, revision, payload_json, byte_size, updated_at, updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    blobKey,
    sanitizeDatasetKey(datasetKey) || 'meta',
    nextRev,
    payloadJson,
    byteSize,
    nowIso,
    String(actor || 'Admin').slice(0, 64)
  );
  return { ok: true, blobKey, revision: nextRev, byteSize, updatedAt: nowIso };
}

function safeTableCount(sql, tableName) {
  try {
    return Number(sql.exec(`SELECT COUNT(*) AS c FROM ${tableName}`).toArray()[0]?.c || 0);
  } catch {
    return 0;
  }
}

export function getSqliteDataLakeStats(sql) {
  const metaRows = sql
    .exec('SELECT * FROM kb_datasets_meta ORDER BY dataset_key ASC')
    .toArray();
  const metaMap = new Map(metaRows.map((r) => [r.dataset_key, r]));

  const datasets = SQLITE_DATASET_REGISTRY.map((reg) => {
    const m = metaMap.get(reg.key);
    return {
      key: reg.key,
      label: m?.label || reg.label,
      domain: m?.domain || reg.domain,
      seeded: Number(m?.total_rows || 0) > 0,
      totalRows: Number(m?.total_rows || 0),
      chunkSize: Number(m?.chunk_size || reg.defaultChunkSize),
      chunkCount: Number(m?.chunk_count || 0),
      revision: Number(m?.revision || 0),
      byteSize: Number(m?.byte_size || 0),
      updatedAt: m?.updated_at || null,
      updatedBy: m?.updated_by || null
    };
  });

  // Include any custom Admin-created datasets outside default registry
  for (const m of metaRows) {
    if (!SQLITE_DATASET_REGISTRY.some((r) => r.key === m.dataset_key)) {
      datasets.push({
        key: m.dataset_key,
        label: m.label,
        domain: m.domain,
        seeded: Number(m.total_rows || 0) > 0,
        totalRows: Number(m.total_rows || 0),
        chunkSize: Number(m.chunk_size || 200),
        chunkCount: Number(m.chunk_count || 0),
        revision: Number(m.revision || 0),
        byteSize: Number(m.byte_size || 0),
        updatedAt: m.updated_at || null,
        updatedBy: m.updated_by || null
      });
    }
  }

  const blobRows = sql
    .exec('SELECT blob_key, dataset_key, revision, byte_size, updated_at FROM kb_kv_blobs ORDER BY blob_key ASC')
    .toArray();

  const coreTables = {
    users: safeTableCount(sql, 'users'),
    daily_scenarios: safeTableCount(sql, 'daily_scenarios'),
    exercise_templates_2000: safeTableCount(sql, 'exercise_templates_2000'),
    promo_vouchers: safeTableCount(sql, 'promo_vouchers'),
    lessons: safeTableCount(sql, 'lessons'),
    homework: safeTableCount(sql, 'homework'),
    teacher_assignments: safeTableCount(sql, 'teacher_assignments'),
    user_vault_state: safeTableCount(sql, 'user_vault_state'),
    kb_catalog_records: safeTableCount(sql, 'kb_catalog_records'),
    kb_kv_blobs: blobRows.length
  };

  let dbSizeBytes = 0;
  try {
    const pc = Number(sql.exec('PRAGMA page_count').toArray()[0]?.page_count || 0);
    const ps = Number(sql.exec('PRAGMA page_size').toArray()[0]?.page_size || 4096);
    dbSizeBytes = pc * ps;
  } catch {}

  const totalCatalogRows = datasets.reduce((s, d) => s + d.totalRows, 0);
  const totalCatalogBytes = datasets.reduce((s, d) => s + d.byteSize, 0);
  const seededDatasetCount = datasets.filter((d) => d.seeded).length;
  const globalRevision = datasets.reduce((s, d) => s + d.revision, 0) + blobRows.reduce((s, b) => s + Number(b.revision || 0), 0);

  return {
    ok: true,
    engine: 'Cloudflare Durable Object SQLite (MySQLite v131)',
    version: SQLITE_DATA_LAKE_VERSION,
    globalRevision,
    seededDatasetCount,
    totalDatasets: datasets.length,
    totalCatalogRows,
    totalCatalogBytes,
    dbSizeBytes,
    dbQuotaBytes: 10 * 1024 * 1024 * 1024, // 10 GB Cloudflare DO SQLite storage budget
    datasets,
    blobs: blobRows.map((b) => ({
      blobKey: b.blob_key,
      datasetKey: b.dataset_key,
      revision: Number(b.revision || 1),
      byteSize: Number(b.byte_size || 0),
      updatedAt: b.updated_at
    })),
    coreTables
  };
}

export function runSqliteSpaceOptimization(sql) {
  const cutoff24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const nowSec = Math.floor(Date.now() / 1000);
  const cleaned = {};

  const safeDelete = (label, query, ...args) => {
    try {
      const before = Number(sql.exec('SELECT changes() AS c').toArray()[0]?.c || 0);
      sql.exec(query, ...args);
      const after = Number(sql.exec('SELECT changes() AS c').toArray()[0]?.c || 0);
      cleaned[label] = Math.max(0, after || before);
    } catch {
      cleaned[label] = 0;
    }
  };

  safeDelete('expired_captcha_nonces', 'DELETE FROM consumed_captcha_nonces WHERE expires_at < ?', nowSec);
  safeDelete('stale_sync_idempotency', 'DELETE FROM sync_idempotency WHERE created_at < ?', cutoff24h);
  safeDelete('old_telemetry_errors', 'DELETE FROM telemetry_errors WHERE created_at < ?', cutoff24h);
  safeDelete('old_push_sent_log', 'DELETE FROM push_sent_log WHERE sent_at < ?', cutoff24h);
  safeDelete('inactive_catalog_rows', 'DELETE FROM kb_catalog_records WHERE active = 0 AND updated_at < ?', cutoff24h);

  try {
    sql.exec('PRAGMA optimize');
  } catch {}

  const stats = getSqliteDataLakeStats(sql);
  return {
    ok: true,
    optimizedAt: new Date().toISOString(),
    cleaned,
    dbSizeBytes: stats.dbSizeBytes,
    totalCatalogRows: stats.totalCatalogRows
  };
}
