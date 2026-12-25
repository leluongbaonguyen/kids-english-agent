/**
 * scenarioDbLocal.js
 * Standalone SQLite Database Access Layer (`data/daily_scenarios.sqlite`) using Node's native `node:sqlite`.
 * Powers BOTH the CLI database tool (`scripts/scenarios-db.mjs`) AND the local Express server (`server/src/index.js`).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';
import {
  DAILY_SCENARIO_THEMES,
  SCENARIO_PAGES_PER_STORY,
  SCENARIO_CONTENT_VERSION,
  generateAll1000ScenarioHeaders,
  generateCompact20PagesBySeq,
  hydrateCompactPages
} from './scenarioSeedEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_SCENARIOS_DB_PATH = path.resolve(__dirname, '../data/daily_scenarios.sqlite');

let cachedDb = null;
let cachedPath = '';

export function initScenariosSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_scenarios (
      id TEXT PRIMARY KEY,
      seq INTEGER UNIQUE NOT NULL,
      code TEXT NOT NULL,
      theme_id TEXT NOT NULL,
      theme_label TEXT NOT NULL,
      hsk_level INTEGER NOT NULL DEFAULT 3,
      cefr_level TEXT NOT NULL DEFAULT 'B1',
      title_zh TEXT NOT NULL,
      title_vi TEXT NOT NULL,
      title_en TEXT NOT NULL,
      setting_vi TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      character_tag_zh TEXT NOT NULL DEFAULT '',
      character_tag_pinyin TEXT NOT NULL DEFAULT '',
      character_tag_vi TEXT NOT NULL DEFAULT '',
      grammar_note TEXT NOT NULL DEFAULT '',
      turns_json TEXT NOT NULL,
      vocab_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_daily_scenarios_theme ON daily_scenarios (theme_id, seq);
    CREATE INDEX IF NOT EXISTS idx_daily_scenarios_hsk ON daily_scenarios (hsk_level, seq);

    CREATE TABLE IF NOT EXISTS daily_scenario_pages (
      scenario_id TEXT PRIMARY KEY,
      page_count INTEGER NOT NULL DEFAULT 20,
      pages_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_scenario_progress (
      user_id TEXT NOT NULL,
      scenario_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      best_score INTEGER NOT NULL DEFAULT 0,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_step INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, scenario_id)
    );
    CREATE INDEX IF NOT EXISTS idx_user_scenario_progress_user ON user_scenario_progress (user_id, completed, is_favorite);

    CREATE TABLE IF NOT EXISTS user_scenario_saved_words (
      user_id TEXT NOT NULL,
      word_zh TEXT NOT NULL,
      pinyin TEXT NOT NULL DEFAULT '',
      meaning_vi TEXT NOT NULL DEFAULT '',
      hsk_level INTEGER NOT NULL DEFAULT 3,
      scenario_id TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, word_zh)
    );
  `);
}

export function seedLocalScenariosDb(db, { forceReset = false } = {}) {
  initScenariosSchema(db);
  if (forceReset) {
    db.exec('DELETE FROM daily_scenario_pages; DELETE FROM daily_scenarios');
  }
  const existing = Number(db.prepare('SELECT COUNT(*) AS c FROM daily_scenarios').get()?.c || 0);
  const existingPages = Number(db.prepare('SELECT COUNT(*) AS c FROM daily_scenario_pages WHERE page_count >= 20').get()?.c || 0);
  let versionCurrent = false;
  if (existing >= 1000 && existingPages >= 1000 && !forceReset) {
    try {
      const sample1 = db.prepare('SELECT pages_json FROM daily_scenario_pages WHERE scenario_id = ? LIMIT 1').get('scn_0001');
      const sample2 = db.prepare('SELECT pages_json FROM daily_scenario_pages WHERE scenario_id = ? LIMIT 1').get('scn_0051');
      const p1 = sample1?.pages_json ? JSON.parse(sample1.pages_json) : null;
      const p2 = sample2?.pages_json ? JSON.parse(sample2.pages_json) : null;
      versionCurrent = Boolean(
        p1?.[0]?.v === SCENARIO_CONTENT_VERSION &&
        p1?.[0]?.visualExample?.imageUrl &&
        p2?.[0]?.v === SCENARIO_CONTENT_VERSION &&
        p2?.[0]?.visualExample?.imageUrl
      );
    } catch {
      versionCurrent = false;
    }
  }
  if (existing >= 1000 && existingPages >= 1000 && versionCurrent && !forceReset) {
    return { seeded: false, total: existing, totalPages: existingPages * SCENARIO_PAGES_PER_STORY };
  }

  const headers = generateAll1000ScenarioHeaders();
  const now = new Date().toISOString();
  const stmtHdr = db.prepare(`
    INSERT OR REPLACE INTO daily_scenarios (
      id, seq, code, theme_id, theme_label, hsk_level, cefr_level,
      title_zh, title_vi, title_en, setting_vi, image_url,
      character_tag_zh, character_tag_pinyin, character_tag_vi,
      grammar_note, turns_json, vocab_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const stmtPages = db.prepare(`
    INSERT OR REPLACE INTO daily_scenario_pages (scenario_id, page_count, pages_json, updated_at)
    VALUES (?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const s of headers) {
      const compact20 = generateCompact20PagesBySeq(s.seq);
      stmtHdr.run(
        s.id,
        s.seq,
        s.code,
        s.theme_id,
        s.theme_label,
        s.hsk_level,
        s.cefr_level,
        s.title_zh,
        s.title_vi,
        s.title_en,
        s.setting_vi,
        s.image_url,
        s.character_tag_zh,
        s.character_tag_pinyin,
        s.character_tag_vi,
        s.grammar_note,
        '[]',
        JSON.stringify(s.vocab),
        now
      );
      stmtPages.run(s.id, compact20.length, JSON.stringify(compact20), now);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const total = Number(db.prepare('SELECT COUNT(*) AS c FROM daily_scenarios').get()?.c || 0);
  const totalStoryPages = Number(db.prepare('SELECT COALESCE(SUM(page_count), 0) AS c FROM daily_scenario_pages').get()?.c || 0);
  return { seeded: true, total, totalPages: totalStoryPages };
}

export function openScenariosDb(dbPath = DEFAULT_SCENARIOS_DB_PATH, { autoSeed = true } = {}) {
  if (cachedDb && cachedPath === dbPath) {
    return cachedDb;
  }
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  initScenariosSchema(db);
  if (autoSeed) {
    seedLocalScenariosDb(db);
  }
  cachedDb = db;
  cachedPath = dbPath;
  return db;
}

export function listLocalScenarioThemes(db, userId = '') {
  const counts = db.prepare('SELECT theme_id, COUNT(*) AS total FROM daily_scenarios GROUP BY theme_id').all();
  const countMap = new Map(counts.map((r) => [r.theme_id, Number(r.total) || 0]));

  const completedMap = new Map();
  let totalCompleted = 0;
  let totalFavorites = 0;
  let savedWordsCount = 0;

  if (userId) {
    const progRows = db
      .prepare(
        `SELECT s.theme_id, SUM(CASE WHEN p.completed = 1 THEN 1 ELSE 0 END) AS done_cnt,
                SUM(CASE WHEN p.is_favorite = 1 THEN 1 ELSE 0 END) AS fav_cnt
         FROM user_scenario_progress p
         JOIN daily_scenarios s ON s.id = p.scenario_id
         WHERE p.user_id = ?
         GROUP BY s.theme_id`
      )
      .all(userId);
    for (const r of progRows) {
      const done = Number(r.done_cnt) || 0;
      const fav = Number(r.fav_cnt) || 0;
      completedMap.set(r.theme_id, done);
      totalCompleted += done;
      totalFavorites += fav;
    }
    savedWordsCount = Number(
      db.prepare('SELECT COUNT(*) AS c FROM user_scenario_saved_words WHERE user_id = ?').get(userId)?.c || 0
    );
  }

  const totalScenarios = Number(db.prepare('SELECT COUNT(*) AS c FROM daily_scenarios').get()?.c || 0);
  const themes = DAILY_SCENARIO_THEMES.map((t) => ({
    id: t.id,
    seq: t.seq,
    icon: t.icon,
    nameZh: t.nameZh,
    nameVi: t.nameVi,
    nameEn: t.nameEn,
    accent: t.accent,
    coverImage: t.images[0],
    characterTagZh: t.characterTagZh,
    characterTagPinyin: t.characterTagPinyin,
    characterTagVi: t.characterTagVi,
    count: countMap.get(t.id) || 0,
    completedCount: completedMap.get(t.id) || 0
  }));

  return {
    ok: true,
    totalScenarios,
    themeCount: themes.length,
    totalCompleted,
    totalFavorites,
    savedWordsCount,
    themes
  };
}

export function queryLocalScenarios(
  db,
  { userId = '', theme = '', hsk = 0, q = '', favoriteOnly = false, page = 1, limit = 20 } = {}
) {
  const safeLimit = Math.max(1, Math.min(60, Number(limit) || 20));
  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * safeLimit;

  const where = [];
  const params = [];

  if (theme && theme !== 'all') {
    where.push('s.theme_id = ?');
    params.push(String(theme));
  }
  if (Number(hsk) >= 1 && Number(hsk) <= 6) {
    where.push('s.hsk_level = ?');
    params.push(Number(hsk));
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim()}%`;
    where.push('(s.title_zh LIKE ? OR s.title_vi LIKE ? OR s.title_en LIKE ? OR s.setting_vi LIKE ? OR s.vocab_json LIKE ? OR s.code LIKE ?)');
    params.push(like, like, like, like, like, like);
  }
  if (favoriteOnly && userId) {
    where.push('EXISTS (SELECT 1 FROM user_scenario_progress pf WHERE pf.user_id = ? AND pf.scenario_id = s.id AND pf.is_favorite = 1)');
    params.push(userId);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const total = Number(db.prepare(`SELECT COUNT(*) AS c FROM daily_scenarios s ${whereSql}`).get(...params)?.c || 0);

  const rows = db
    .prepare(
      `SELECT s.id, s.seq, s.code, s.theme_id, s.theme_label, s.hsk_level, s.cefr_level,
              s.title_zh, s.title_vi, s.title_en, s.setting_vi, s.image_url,
              s.character_tag_zh, s.character_tag_pinyin, s.character_tag_vi, s.vocab_json,
              COALESCE(p.completed, 0) AS completed,
              COALESCE(p.best_score, 0) AS best_score,
              COALESCE(p.is_favorite, 0) AS is_favorite
       FROM daily_scenarios s
       LEFT JOIN user_scenario_progress p ON p.scenario_id = s.id AND p.user_id = ?
       ${whereSql}
       ORDER BY s.seq ASC
       LIMIT ? OFFSET ?`
    )
    .all(userId || '', ...params, safeLimit, offset);

  return {
    ok: true,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    items: rows.map((r) => ({
      id: r.id,
      seq: r.seq,
      code: r.code,
      themeId: r.theme_id,
      themeLabel: r.theme_label,
      hskLevel: r.hsk_level,
      cefrLevel: r.cefr_level,
      titleZh: r.title_zh,
      titleVi: r.title_vi,
      titleEn: r.title_en,
      settingVi: r.setting_vi,
      imageUrl: r.image_url,
      characterTagZh: r.character_tag_zh,
      characterTagPinyin: r.character_tag_pinyin,
      characterTagVi: r.character_tag_vi,
      pageCount: SCENARIO_PAGES_PER_STORY,
      vocab: JSON.parse(r.vocab_json || '[]'),
      completed: Boolean(r.completed),
      bestScore: Number(r.best_score) || 0,
      isFavorite: Boolean(r.is_favorite)
    }))
  };
}

export function getLocalScenarioById(db, id, userId = '') {
  const cleanId = String(id || '').trim();
  const row = db
    .prepare(
      `SELECT s.*, COALESCE(p.completed, 0) AS completed, COALESCE(p.best_score, 0) AS best_score,
              COALESCE(p.is_favorite, 0) AS is_favorite, COALESCE(p.last_step, 0) AS last_step
       FROM daily_scenarios s
       LEFT JOIN user_scenario_progress p ON p.scenario_id = s.id AND p.user_id = ?
       WHERE s.id = ? OR s.code = ? LIMIT 1`
    )
    .get(userId || '', cleanId, cleanId);

  if (!row) return { ok: false, status: 404, error: 'Không tìm thấy bài tình huống này trong CSDL.' };

  const prevRow = db.prepare('SELECT id FROM daily_scenarios WHERE seq < ? ORDER BY seq DESC LIMIT 1').get(row.seq);
  const nextRow = db.prepare('SELECT id FROM daily_scenarios WHERE seq > ? ORDER BY seq ASC LIMIT 1').get(row.seq);
  const savedWords = userId
    ? db.prepare('SELECT word_zh, pinyin, meaning_vi, hsk_level, scenario_id FROM user_scenario_saved_words WHERE user_id = ? ORDER BY created_at DESC LIMIT 200').all(userId)
    : [];

  let compactPages = null;
  const pageRow = db.prepare('SELECT pages_json, page_count FROM daily_scenario_pages WHERE scenario_id = ? LIMIT 1').get(row.id);
  if (pageRow?.pages_json) {
    try { compactPages = JSON.parse(pageRow.pages_json); } catch {}
  }
  const needsUpgrade =
    !Array.isArray(compactPages) ||
    compactPages.length < 20 ||
    compactPages[0]?.v !== SCENARIO_CONTENT_VERSION ||
    !compactPages[0]?.visualExample?.imageUrl;
  if (needsUpgrade) {
    if (row.seq >= 1 && row.seq <= 1000) {
      compactPages = generateCompact20PagesBySeq(row.seq);
      db.prepare('INSERT OR REPLACE INTO daily_scenario_pages (scenario_id, page_count, pages_json, updated_at) VALUES (?, ?, ?, ?)')
        .run(row.id, compactPages.length, JSON.stringify(compactPages), new Date().toISOString());
    } else if (!Array.isArray(compactPages) || compactPages.length === 0) {
      compactPages = JSON.parse(row.turns_json || '[]');
    }
  }
  const hydratedTurns = hydrateCompactPages(compactPages);

  return {
    ok: true,
    scenario: {
      id: row.id,
      seq: row.seq,
      code: row.code,
      themeId: row.theme_id,
      themeLabel: row.theme_label,
      hskLevel: row.hsk_level,
      cefrLevel: row.cefr_level,
      titleZh: row.title_zh,
      titleVi: row.title_vi,
      titleEn: row.title_en,
      settingVi: row.setting_vi,
      imageUrl: row.image_url,
      characterTagZh: row.character_tag_zh,
      characterTagPinyin: row.character_tag_pinyin,
      characterTagVi: row.character_tag_vi,
      grammarNote: row.grammar_note,
      pageCount: hydratedTurns.length,
      turns: hydratedTurns,
      vocab: JSON.parse(row.vocab_json || '[]'),
      completed: Boolean(row.completed),
      bestScore: Number(row.best_score) || 0,
      isFavorite: Boolean(row.is_favorite),
      lastStep: Number(row.last_step) || 0,
      prevId: prevRow?.id || null,
      nextId: nextRow?.id || null
    },
    savedWords: savedWords.map((w) => ({
      zh: w.word_zh,
      pinyin: w.pinyin,
      vi: w.meaning_vi,
      hsk: w.hsk_level,
      scenarioId: w.scenario_id
    }))
  };
}

export function recordLocalScenarioProgress(db, userId, scenarioId, { score = null, completed = null, step = null, isFavorite = null } = {}) {
  const uid = String(userId || '').trim();
  const sid = String(scenarioId || '').trim();
  if (!uid || !sid) return { ok: false, status: 400, error: 'Thiếu userId hoặc scenarioId' };

  const exists = db.prepare('SELECT id FROM daily_scenarios WHERE id = ? LIMIT 1').get(sid);
  if (!exists) return { ok: false, status: 404, error: 'Bài tình huống không tồn tại' };

  const cur = db
    .prepare('SELECT * FROM user_scenario_progress WHERE user_id = ? AND scenario_id = ? LIMIT 1')
    .get(uid, sid);

  const nextCompleted = completed != null ? (completed ? 1 : 0) : Number(cur?.completed || 0);
  const nextScore = score != null ? Math.max(Number(cur?.best_score || 0), Math.min(100, Math.max(0, Number(score) || 0))) : Number(cur?.best_score || 0);
  const nextFav = isFavorite != null ? (isFavorite ? 1 : 0) : Number(cur?.is_favorite || 0);
  const nextAttempts = Number(cur?.attempts || 0) + (completed ? 1 : 0);
  const nextStep = step != null ? Math.max(0, Number(step) || 0) : Number(cur?.last_step || 0);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT OR REPLACE INTO user_scenario_progress (user_id, scenario_id, completed, best_score, is_favorite, attempts, last_step, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(uid, sid, nextCompleted, nextScore, nextFav, nextAttempts, nextStep, now);

  return {
    ok: true,
    progress: {
      scenarioId: sid,
      completed: Boolean(nextCompleted),
      bestScore: nextScore,
      isFavorite: Boolean(nextFav),
      attempts: nextAttempts,
      lastStep: nextStep
    }
  };
}

export function toggleLocalScenarioSavedWord(db, userId, { zh, pinyin = '', vi = '', hsk = 3, scenarioId = '' } = {}) {
  const uid = String(userId || '').trim();
  const word = String(zh || '').trim().slice(0, 40);
  if (!uid || !word) return { ok: false, status: 400, error: 'Thiếu từ cần lưu' };

  const cur = db
    .prepare('SELECT word_zh FROM user_scenario_saved_words WHERE user_id = ? AND word_zh = ? LIMIT 1')
    .get(uid, word);
  if (cur) {
    db.prepare('DELETE FROM user_scenario_saved_words WHERE user_id = ? AND word_zh = ?').run(uid, word);
    return { ok: true, saved: false, zh: word };
  }
  db.prepare(
    `INSERT INTO user_scenario_saved_words (user_id, word_zh, pinyin, meaning_vi, hsk_level, scenario_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(uid, word, String(pinyin || '').slice(0, 120), String(vi || '').slice(0, 240), Number(hsk) || 3, String(scenarioId || '').slice(0, 40), new Date().toISOString());
  return { ok: true, saved: true, zh: word };
}
