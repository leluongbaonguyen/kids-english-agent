import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers-hanzi' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers-hanzi') {
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'
      };
    }
    return nextLoad(url, context);
  }
});

const { SystemAdminDO } = await import('../worker/systemAdminDO.js');
const {
  SYSTEM_FOLD_STORAGE_KEY,
  getSectionFolded,
  setSectionFolded,
  toggleSectionFolded,
  getGlobalCompactFold,
  setGlobalCompactFold
} = await import('../client/src/services/systemFoldEngine.js');
const {
  buildLocalHanziProfileSnapshot,
  buildLocalHanziAiFallback
} = await import('../client/src/services/hanziCloudService.js');
const {
  collectSystemAnalyticsSnapshot,
  evaluateSmartReminders,
  formatAnalyticsGroundingBlock
} = await import('../client/src/services/aiCoachHub.js');

function createMockDO(mockWebSockets = []) {
  const db = new DatabaseSync(':memory:');
  const sqlAdapter = {
    exec(query, ...params) {
      const trimmed = query.trim();
      const stmt = db.prepare(trimmed);
      if (/^(SELECT|PRAGMA|WITH)/i.test(trimmed)) {
        const rows = stmt.all(...params);
        return { toArray: () => rows, one: () => rows[0] };
      }
      if (/CREATE\s+TABLE|CREATE\s+INDEX/i.test(trimmed) && params.length === 0) {
        db.exec(trimmed);
        return { toArray: () => [], one: () => undefined };
      }
      stmt.run(...params);
      return { toArray: () => [], one: () => undefined };
    }
  };
  let bootPromise = Promise.resolve();
  const ctx = {
    storage: {
      sql: sqlAdapter,
      getAlarm: async () => null,
      setAlarm: async () => {}
    },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve().then(fn);
      return bootPromise;
    },
    getWebSockets: () => mockWebSockets,
    setWebSocketAutoResponse: () => {}
  };
  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: 'HanziAdmin!2026#99' });
  return { doInstance, db, ready: () => bootPromise };
}

test('SystemAdminDO Hanzi SQLite Mastery: SM-2 scheduling, stroke mistake heatmap, WS isolation & 0-token Super AI', async () => {
  const wsDevA = [];
  const wsDevB = [];
  const wsOtherUser = [];
  const sockets = [
    { deserializeAttachment: () => ({ userId: 'usr_hanzi_1', clientId: 'dev_A' }), send: (m) => wsDevA.push(JSON.parse(m)) },
    { deserializeAttachment: () => ({ userId: 'usr_hanzi_1', clientId: 'dev_B' }), send: (m) => wsDevB.push(JSON.parse(m)) },
    { deserializeAttachment: () => ({ userId: 'usr_hanzi_2', clientId: 'dev_C' }), send: (m) => wsOtherUser.push(JSON.parse(m)) }
  ];
  const { doInstance, db, ready } = createMockDO(sockets);
  await ready();

  // Verify SQLite indexes exist
  const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type = 'index'").all().map((r) => r.name);
  assert.ok(indexes.includes('idx_hanzi_mastery_review'), 'Missing idx_hanzi_mastery_review index');
  assert.ok(indexes.includes('idx_hanzi_sessions_owner_time'), 'Missing idx_hanzi_sessions_owner_time index');

  // 1. Record a session with 2 mistakes on stroke index #2 (3rd stroke)
  const rec1 = doInstance.recordHanziPracticeSession(
    'usr_hanzi_1',
    {
      char: '好',
      targetText: '你好中国',
      mode: 'quiz',
      strokes: 6,
      mistakes: 2,
      durationMs: 7400,
      mistakeIndices: [2, 2]
    },
    'dev_A'
  );
  assert.equal(rec1.ok, true);
  assert.ok(rec1.score >= 20 && rec1.score <= 100);
  assert.equal(rec1.charEntry.mistakeStrokes['2'], 2);
  assert.equal(rec1.recommendedDrills.length, 4, 'Must always return exact 4 EVEN AI drills');
  assert.equal(wsDevA.length, 0, 'Origin device must not receive echo broadcast');
  assert.equal(wsDevB.length, 1, 'Sibling device must receive live hanzi_mastery_sync');
  assert.equal(wsDevB[0].type, 'hanzi_mastery_sync');
  assert.equal(wsOtherUser.length, 0, 'Other user accounts must NEVER receive cross-user Hanzi sync');

  // 2. Record a perfect blind session -> higher score & longer SM-2 interval
  const rec2 = doInstance.recordHanziPracticeSession(
    'usr_hanzi_1',
    {
      char: '爱',
      targetText: '我爱汉字',
      mode: 'blind',
      strokes: 10,
      mistakes: 0,
      durationMs: 11200,
      mistakeIndices: []
    },
    'dev_A'
  );
  assert.equal(rec2.ok, true);
  assert.equal(rec2.score, 100);
  assert.equal(rec2.starsEarned, 5);

  // Force '好' due for SM-2 review now
  db.prepare("UPDATE hanzi_writing_mastery SET next_review_at = ? WHERE owner_id = 'usr_hanzi_1' AND char = '好'").run(Date.now() - 10000);

  const prof1 = doInstance.getHanziWritingProfile('usr_hanzi_1');
  assert.equal(prof1.ok, true);
  assert.equal(prof1.summary.totalChars, 2);
  assert.equal(prof1.summary.dueReviewCount, 1);
  assert.equal(prof1.dueQueue[0].char, '好');
  assert.equal(prof1.recentSessions.length, 2);

  // Strict per-user isolation: usr_hanzi_2 sees 0 records
  const prof2 = doInstance.getHanziWritingProfile('usr_hanzi_2');
  assert.equal(prof2.ok, true);
  assert.equal(prof2.summary.totalChars, 0);
  assert.equal(prof2.recentSessions.length, 0);

  // 3. Super-Intelligence 0-Token Calligraphy Analysis must diagnose exact stroke #3 mistake!
  const aiRes = doInstance.buildHanziSuperAiAnalysis('usr_hanzi_1', {
    char: '好',
    sentence: '你好中国',
    strokes: 6,
    layoutVi: 'Kết cấu Trái – Phải',
    layoutZh: '左右结构',
    proportionDesc: 'Trái 42% • Phải 58%',
    radicalLabel: '女 (Nữ)',
    pinyin: 'hǎo',
    hanViet: 'HẢO',
    meaning: 'tốt, đẹp',
    strokeNames: ['Phẩy Chấm', 'Phẩy', 'Ngang', 'Ngang Gấp', 'Sổ Móc', 'Ngang']
  });
  assert.equal(aiRes.ok, true);
  assert.equal(aiRes.tokenCost, 0);
  assert.equal(aiRes.fourStepPlan.length, 4);
  assert.equal(aiRes.topMistakeStrokes[0].strokeNum, 3);
  assert.ok(aiRes.personalDiagnosis.includes('Nét #3'), 'AI diagnosis must identify exact missed stroke #3');
});

test('System-wide Foldable Engine, EVEN Hanzi Studio & Global AI SM-2 linkage invariants', () => {
  // 1. Test systemFoldEngine persistence with mocked window/localStorage
  const store = new Map();
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    },
    dispatchEvent: () => {}
  };
  globalThis.document = { documentElement: { dataset: {} } };
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = globalThis.window.localStorage;

  try {
    assert.equal(getSectionFolded('hanzi_stage', false), false);
    setSectionFolded('hanzi_stage', true);
    assert.equal(getSectionFolded('hanzi_stage', false), true);
    toggleSectionFolded('hanzi_stage', false);
    assert.equal(getSectionFolded('hanzi_stage', false), false);

    assert.equal(getGlobalCompactFold(), false);
    setGlobalCompactFold(true);
    assert.equal(getGlobalCompactFold(), true);
    assert.equal(globalThis.document.documentElement.dataset.systemFold, 'compact');

    // 2. Test local Hanzi snapshot & AI fallback parity
    const fakeMap = {
      好: { char: '好', attempts: 3, perfectCount: 1, totalMistakes: 2, lastScore: 76, bestScore: 88, nextReviewAt: Date.now() - 5000, mistakeStrokes: { '2': 2 } },
      学: { char: '学', attempts: 2, perfectCount: 2, totalMistakes: 0, lastScore: 98, bestScore: 98, nextReviewAt: Date.now() + 86400000, mistakeStrokes: {} }
    };
    const localProf = buildLocalHanziProfileSnapshot(fakeMap);
    assert.equal(localProf.summary.totalChars, 2);
    assert.equal(localProf.summary.dueReviewCount, 1);
    assert.equal(localProf.recommendedDrills.length, 4);

    const localAi = buildLocalHanziAiFallback({ char: '好', strokes: 6, strokeNames: ['A', 'B', 'Ngang'] }, fakeMap);
    assert.equal(localAi.tokenCost, 0);
    assert.equal(localAi.fourStepPlan.length, 4);

    // 3. Test aiCoachHub linkage: hanziWriting telemetry, hanzi_sm2_due reminder & grounding block
    store.set('kids_zh_writing_mastery_v1', JSON.stringify(fakeMap));
    const snap = collectSystemAnalyticsSnapshot(new Date(), { includePlanner: false });
    assert.equal(snap.hanziWriting.totalChars, 2);
    assert.equal(snap.hanziWriting.dueReviewCount, 1);
    assert.equal(snap.hanziWriting.dueCharsStr, '好');

    const rems = evaluateSmartReminders(snap, { enabled: true, quietEnabled: false, mutedIds: [], snoozedUntil: {} });
    const hanziRem = rems.items.find((r) => r.id === 'hanzi_sm2_due');
    assert.ok(hanziRem, 'Smart reminder engine must emit hanzi_sm2_due when Hanzi chars are due for SM-2 review');
    assert.equal(hanziRem.action.type, 'OPEN_HANZI_STUDIO');

    const grounding = formatAnalyticsGroundingBlock(snap, { kind: 'hanzi_writing', char: '好', strokes: 6, structure: 'Trái – Phải', sentence: '你好中国' }, rems);
    assert.ok(grounding.includes('STUDIO TẬP VIẾT HÁN TỰ ĐANG MỞ'));
    assert.ok(grounding.includes('1 cần ôn SM-2'));
  } finally {
    if (prevWin === undefined) delete globalThis.window; else globalThis.window = prevWin;
    if (prevDoc === undefined) delete globalThis.document; else globalThis.document = prevDoc;
    if (prevLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = prevLS;
  }

  // 4. Static structural invariants across Worker + Client System-Wide Foldable UI
  const workerSrc = fs.readFileSync(path.resolve('worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/hanzi/profile'"));
  assert.ok(workerSrc.includes("'/api/v1/hanzi/session'"));
  assert.ok(workerSrc.includes("'/api/v1/hanzi/ai-analyze'"));

  const acctSrc = fs.readFileSync(path.resolve('client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes(`'${SYSTEM_FOLD_STORAGE_KEY}'`), 'Fold state must be isolated per account');

  const studioSrc = fs.readFileSync(path.resolve('client/src/components/ChineseWritingStudio.jsx'), 'utf8');
  assert.ok(!/backdrop-blur/.test(studioSrc), 'ChineseWritingStudio must never use backdrop-blur');
  assert.ok(studioSrc.includes('8 Quy Tắc Vàng Bút Thuận'), 'Must upgrade to 8 EVEN golden rules');
  assert.ok(studioSrc.includes("id: 'ai_sm2'"), 'Must expose 4th EVEN SM-2 & Cloud tab');
  assert.ok(studioSrc.includes('FoldableSection'), 'ChineseWritingStudio must use FoldableSection');
  assert.ok(!studioSrc.includes('md:grid-cols-7'), 'Must not use odd 7-column stroke grid');
  assert.ok(!studioSrc.includes('lg:grid-cols-9'), 'Must not use odd 9-column radical stroke filter grid');
  assert.ok(!studioSrc.includes('sm:grid-cols-3 gap-2'), 'Library tabs must use 4 EVEN columns, not odd 3');

  // Verify system-wide foldable coverage across core views
  for (const rel of [
    'client/src/components/Header.jsx',
    'client/src/components/PageLocationBar.jsx',
    'client/src/components/HomeHubPage.jsx',
    'client/src/components/AdminDashboardView.jsx',
    'client/src/components/PhoneticMasterChartsPage.jsx',
    'client/src/components/ChineseTheoryMasterPage.jsx',
    'client/src/components/EnglishTheoryMasterPage.jsx',
    'client/src/components/SuperArenaPage.jsx'
  ]) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(
      src.includes('FoldableSection') || src.includes('systemFoldEngine'),
      `${rel} must be wired into the System-Wide Foldable Architecture`
    );
  }
});
