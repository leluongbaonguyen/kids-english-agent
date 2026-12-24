#!/usr/bin/env node
/**
 * scripts/scenarios-db.mjs
 * Command-Line SQLite Database Tool for the 1,000 Daily-Life Scenarios Database (`data/daily_scenarios.sqlite`).
 *
 * Usage:
 *   npm run db:scenarios -- seed [--reset]
 *   npm run db:scenarios -- stats
 *   npm run db:scenarios -- list [--theme=delivery_rider] [--hsk=4] [--page=1] [--limit=10]
 *   npm run db:scenarios -- get scn_0001
 *   npm run db:scenarios -- search "tài xế"
 *   npm run db:scenarios -- sql "SELECT theme_id, COUNT(*) AS cnt FROM daily_scenarios GROUP BY theme_id"
 *   npm run db:scenarios -- export [--out=data/daily_scenarios_export.json]
 */

import fs from 'fs';
import path from 'path';
import {
  DEFAULT_SCENARIOS_DB_PATH,
  openScenariosDb,
  seedLocalScenariosDb,
  listLocalScenarioThemes,
  queryLocalScenarios,
  getLocalScenarioById
} from '../worker/scenarioDbLocal.js';

function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (const arg of argv) {
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq > 2) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        flags[arg.slice(2)] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function printHelp() {
  console.log(`
📚 1,000 Daily-Life Scenarios SQLite CLI Tool
Database path: ${DEFAULT_SCENARIOS_DB_PATH}

Commands:
  seed [--reset]                          Khởi tạo / nạp đủ 1,000 bài tình huống vào SQLite DB
  stats                                   Thống kê số lượng theo 20 chủ đề & cấp HSK 1–6
  list [--theme=ID] [--hsk=N] [--limit=N] Truy vấn danh sách bài tình huống theo bộ lọc
  get <id|code>                           Truy xuất chi tiết 1 bài tình huống (VD: scn_0001 hoặc T01-01)
  search "<keyword>"                      Tìm kiếm toàn văn theo tiếng Trung / Việt / Anh / từ vựng
  sql "<SELECT ...>"                      Chạy lệnh SQL SELECT trực tiếp trên bảng daily_scenarios
  export [--out=path.json]                Xuất toàn bộ CSDL ra file JSON sao lưu
`);
}

const { flags, positional } = parseFlags(process.argv.slice(2));
const cmd = (positional[0] || 'help').toLowerCase();
const dbPath = flags.db ? path.resolve(String(flags.db)) : DEFAULT_SCENARIOS_DB_PATH;

if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
  printHelp();
  process.exit(0);
}

const db = openScenariosDb(dbPath, { autoSeed: cmd !== 'seed' });

if (cmd === 'seed') {
  const t0 = Date.now();
  const res = seedLocalScenariosDb(db, { forceReset: Boolean(flags.reset) });
  console.log(
    JSON.stringify(
      {
        ok: true,
        dbPath,
        seeded: res.seeded,
        totalScenarios: res.total,
        durationMs: Date.now() - t0
      },
      null,
      2
    )
  );
  process.exit(0);
}

if (cmd === 'stats') {
  const summary = listLocalScenarioThemes(db);
  const byHsk = db
    .prepare('SELECT hsk_level, COUNT(*) AS count FROM daily_scenarios GROUP BY hsk_level ORDER BY hsk_level ASC')
    .all();
  console.log(
    JSON.stringify(
      {
        ok: true,
        dbPath,
        totalScenarios: summary.totalScenarios,
        themeCount: summary.themeCount,
        byHsk,
        themes: summary.themes.map((t) => ({
          id: t.id,
          nameVi: t.nameVi,
          nameZh: t.nameZh,
          count: t.count
        }))
      },
      null,
      2
    )
  );
  process.exit(0);
}

if (cmd === 'list') {
  const res = queryLocalScenarios(db, {
    theme: flags.theme || '',
    hsk: Number(flags.hsk) || 0,
    q: flags.q || '',
    page: Number(flags.page) || 1,
    limit: Number(flags.limit) || 15
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}

if (cmd === 'get') {
  const target = positional[1] || flags.id || '';
  if (!target) {
    console.error('Thiếu mã tình huống. Ví dụ: npm run db:scenarios -- get scn_0001');
    process.exit(1);
  }
  const res = getLocalScenarioById(db, target);
  if (!res.ok) {
    console.error(res.error);
    process.exit(1);
  }
  console.log(JSON.stringify(res.scenario, null, 2));
  process.exit(0);
}

if (cmd === 'search') {
  const keyword = positional.slice(1).join(' ').trim();
  if (!keyword) {
    console.error('Thiếu từ khóa tìm kiếm. Ví dụ: npm run db:scenarios -- search "tài xế"');
    process.exit(1);
  }
  const res = queryLocalScenarios(db, {
    q: keyword,
    page: Number(flags.page) || 1,
    limit: Number(flags.limit) || 20
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}

if (cmd === 'sql') {
  const query = positional.slice(1).join(' ').trim();
  if (!query || !/^\s*(SELECT|WITH|PRAGMA\s+table_info)\b/i.test(query)) {
    console.error('Chỉ hỗ trợ lệnh truy xuất đọc an toàn (SELECT / WITH / PRAGMA table_info).');
    process.exit(1);
  }
  const rows = db.prepare(query).all();
  console.log(JSON.stringify({ ok: true, rowCount: rows.length, rows }, null, 2));
  process.exit(0);
}

if (cmd === 'export') {
  const outPath = path.resolve(String(flags.out || 'data/daily_scenarios_export.json'));
  const rows = db
    .prepare(
      `SELECT s.*, p.pages_json, p.page_count
       FROM daily_scenarios s
       LEFT JOIN daily_scenario_pages p ON p.scenario_id = s.id
       ORDER BY s.seq ASC`
    )
    .all();
  const payload = rows.map((r) => ({
    ...r,
    pageCount: Number(r.page_count) || 20,
    turns: JSON.parse(r.pages_json || r.turns_json || '[]'),
    vocab: JSON.parse(r.vocab_json || '[]')
  }));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: true, exported: payload.length, outPath }, null, 2));
  process.exit(0);
}

console.error(`Lệnh không hợp lệ: "${cmd}". Chạy "npm run db:scenarios -- help" để xem hướng dẫn.`);
process.exit(1);
