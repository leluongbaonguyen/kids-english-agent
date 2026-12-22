import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers-roadmap' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers-roadmap') {
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'
      };
    }
    return nextLoad(url, context);
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const { SystemAdminDO } = await import('../worker/systemAdminDO.js');
const {
  HSK_ROADMAP_TRACKS,
  computeRoadmapForecast,
  buildSmartNextSteps,
  ROADMAP_STORAGE_KEY
} = await import('../client/src/services/roadmapService.js');

function createMockDO() {
  const db = new DatabaseSync(':memory:');
  let bootPromise = Promise.resolve();
  const sql = {
    exec(query, ...params) {
      const trimmed = String(query || '').trim();
      const isSelect = /^(SELECT|PRAGMA)/i.test(trimmed);
      if (params.length === 0 && !isSelect && trimmed.includes(';')) {
        db.exec(trimmed);
        return { toArray: () => [], one: () => undefined };
      }
      const stmt = db.prepare(trimmed);
      if (isSelect) {
        const rows = stmt.all(...params);
        return { toArray: () => rows, one: () => rows[0] };
      }
      stmt.run(...params);
      return { toArray: () => [], one: () => undefined };
    }
  };
  const ctx = {
    storage: { sql, setAlarm: async () => {}, getAlarm: async () => null },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve(fn());
      return bootPromise;
    },
    getWebSockets: () => []
  };
  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: 'RoadmapAdmin!2026#9' });
  return { doInstance, ready: () => bootPromise };
}

test('SystemAdminDO roadmap SQLite enforces per-account isolation, clamping, checkpoints & live lessons', async () => {
  const { doInstance, ready } = createMockDO();
  await ready();

  // Save goals for user A with out-of-range values to confirm server clamping
  const saveA = doInstance.saveUserRoadmapGoals('user_a', {
    focusLang: 'zh',
    dailyWordGoal: 999,
    weeklyDaysGoal: 0,
    targetCefr: 'C1',
    targetHsk: 15,
    targetExamDate: '2027-06-15'
  });
  assert.equal(saveA.ok, true);
  assert.equal(saveA.roadmap.focusLang, 'zh');
  assert.equal(saveA.roadmap.dailyWordGoal, 100);
  assert.equal(saveA.roadmap.weeklyDaysGoal, 1);
  assert.equal(saveA.roadmap.targetCefr, 'C1');
  assert.equal(saveA.roadmap.targetHsk, 9);
  assert.equal(saveA.roadmap.targetExamDate, '2027-06-15');

  // Toggle unit checkpoints for user A
  doInstance.toggleUserRoadmapUnit('user_a', 'en:L1-U01', true);
  doInstance.toggleUserRoadmapUnit('user_a', 'zh:HSK1', true);
  const toggleOff = doInstance.toggleUserRoadmapUnit('user_a', 'en:L1-U01', false);
  assert.deepEqual(toggleOff.roadmap.completedUnits, ['zh:HSK1']);

  // Verify user B is completely isolated from user A
  const getA = doInstance.getUserRoadmap('user_a');
  const getB = doInstance.getUserRoadmap('user_b');
  assert.equal(getA.ok, true);
  assert.equal(getA.roadmap.focusLang, 'zh');
  assert.deepEqual(getA.roadmap.completedUnits, ['zh:HSK1']);
  assert.ok(getA.liveLessons.length >= 1, 'Expected live published lessons from SQLite');
  assert.ok(getA.ageGroups.length >= 1, 'Expected ageGroups from SQLite');

  assert.equal(getB.roadmap.focusLang, 'both');
  assert.deepEqual(getB.roadmap.completedUnits, []);
  assert.equal(getB.roadmap.dailyWordGoal, 15);
});

test('roadmapService computes exact forecasts, 7 HSK tracks & focus-aware next steps', () => {
  assert.equal(HSK_ROADMAP_TRACKS.length, 7);
  assert.equal(HSK_ROADMAP_TRACKS[6].targetWords, 11000);

  const fcBoth = computeRoadmapForecast({
    enRemaining: 100,
    zhRemaining: 50,
    roadmap: { focusLang: 'both', dailyWordGoal: 10, weeklyDaysGoal: 5 }
  });
  assert.equal(fcBoth.targetRemaining, 150);
  assert.equal(fcBoth.effectivePerWeek, 50);
  assert.equal(fcBoth.weeksNeeded, 3);
  assert.equal(fcBoth.studyDaysNeeded, 15);

  const fcZh = computeRoadmapForecast({
    enRemaining: 100,
    zhRemaining: 50,
    roadmap: { focusLang: 'zh', dailyWordGoal: 25, weeklyDaysGoal: 2 }
  });
  assert.equal(fcZh.targetRemaining, 50);
  assert.equal(fcZh.weeksNeeded, 1);

  const stepsZhOnly = buildSmartNextSteps({
    enTracks: [{ id: 'L1', title: 'L1', cefr: 'A1', icon: '🌱' }],
    trackMetrics: { L1: { masteredCount: 0, totalWords: 10, percent: 0 } },
    zhMasteredCount: 10,
    liveLessons: [{ id: 'les_01', level: 'L1', title: 'Live Unit', wordCount: 10, passingScore: 80, version: 'v1.0' }],
    completedSet: new Set(),
    focusLang: 'zh'
  });
  assert.ok(!stepsZhOnly.some((s) => s.badge === 'TIẾNG ANH'), 'zh-only focus must not suggest EN step');
  assert.ok(stepsZhOnly.some((s) => s.badge === 'HSK1'));
});

test('Worker routes, ACCOUNT_SCOPED_KEYS & Detailed6LevelPathPage contract hold', () => {
  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/roadmap/state'"));
  assert.ok(workerSrc.includes("'/api/v1/roadmap/goals'"));
  assert.ok(workerSrc.includes("'/api/v1/roadmap/units/toggle'"));

  const acctSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes(ROADMAP_STORAGE_KEY), 'kids_roadmap_state_v1 must be inside ACCOUNT_SCOPED_KEYS');

  const pageSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/Detailed6LevelPathPage.jsx'), 'utf8');
  assert.ok(pageSrc.includes('HSK_ROADMAP_TRACKS'));
  assert.ok(pageSrc.includes('saveRoadmapGoalsToBackend'));
  assert.ok(pageSrc.includes('toggleRoadmapUnitToBackend'));
  assert.ok(pageSrc.includes('kids-open-bilingual-dict'));
  assert.ok(pageSrc.includes('live_cms') && pageSrc.includes('goals') && pageSrc.includes('chinese'));
});
