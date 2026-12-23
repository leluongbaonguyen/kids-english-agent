import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers-perf' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers-perf') {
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
  STUDY_TIMER_STORAGE_KEY,
  STUDY_SUBJECTS,
  STUDY_MODES,
  STUDY_PRESETS,
  STUDY_CLOCK_SKINS,
  STUDY_ALARM_MELODIES,
  DEFAULT_ALARM_TITLE,
  createDefaultStudyTimerState,
  computeLiveElapsedMs,
  computeDisplayClock,
  formatClockParts,
  recordCompletedStudySession,
  computeTodayStudyStats,
  compute7DayStudySeries,
  computeSubjectBreakdown,
  computeStudyStreak,
  buildStudyClockAiCoachReport
} = await import('../client/src/services/studyTimerService.js');
const { parseAllSystemActions } = await import('../client/src/services/aiCoachHub.js');

function createMockDO(adminPassword = 'PerfAdmin!2026#99') {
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
  let autoResponsePair = null;
  const ctx = {
    storage: { sql: sqlAdapter },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve().then(fn);
      return bootPromise;
    },
    getWebSockets: () => [],
    setWebSocketAutoResponse: (pair) => { autoResponsePair = pair; }
  };
  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: adminPassword });
  return { doInstance, db, ready: () => bootPromise, getAutoResponse: () => autoResponsePair };
}

test('Multi-user scalability: Worker edge cache coalescing, static asset caching & client anti-storm tuning', () => {
  const workerSrc = fs.readFileSync(path.resolve('worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes('getCoalescedPublicBootstrap'), 'Worker must coalesce concurrent public bootstrap calls');
  assert.ok(workerSrc.includes('getCoalescedGlobalSettings'), 'Worker must cache global settings at isolate edge');
  assert.ok(workerSrc.includes('getCoalescedArenaLeaderboard'), 'Worker must coalesce leaderboard reads per sortBy');
  assert.ok(workerSrc.includes('invalidateWorkerEdgeCaches'), 'Admin mutations & arena reports must invalidate Worker edge caches');
  assert.ok(workerSrc.includes("url.pathname === '/build-meta.json'"), 'Worker must edge-cache build-meta.json');
  assert.ok(workerSrc.includes("url.pathname.startsWith('/icons/')"), 'Worker must long-cache icons/images/audio');

  const vaultSrc = fs.readFileSync(path.resolve('client/src/services/userStateVault.js'), 'utf8');
  assert.ok(vaultSrc.includes('const SYNC_INTERVAL_MS = 2500'), 'Vault heartbeat must run at >=2500ms');
  assert.ok(vaultSrc.includes("ws.send('__PING__')"), 'Vault WS must send raw __PING__ for zero-wakeup DO hibernation');
  assert.ok(vaultSrc.includes('Math.random()'), 'WS reconnect must include jitter to avoid reconnect storms');

  const liveCfgSrc = fs.readFileSync(path.resolve('client/src/services/liveSystemConfig.js'), 'utf8');
  assert.ok(liveCfgSrc.includes('180000'), 'Bootstrap fallback poll should be 180s (3 min) since WS pushes live updates');
  assert.ok(liveCfgSrc.includes('?rev='), 'WS config update must pass ?rev= to bypass edge cache cleanly');

  const updSrc = fs.readFileSync(path.resolve('client/src/services/appUpdateService.js'), 'utf8');
  assert.ok(updSrc.includes('300000'), 'Update check interval must be 300s (5 min)');

  const arenaPageSrc = fs.readFileSync(path.resolve('client/src/components/SuperArenaPage.jsx'), 'utf8');
  assert.ok(!arenaPageSrc.includes('setInterval(() => {\n      const next = getCloudSyncStatus'), 'SuperArenaPage must use event listener instead of 3s sync polling');

  const swSrc = fs.readFileSync(path.resolve('client/public/sw.js'), 'utf8');
  assert.ok(swSrc.includes("url.pathname.startsWith('/audio/')"), 'Service Worker must cache audio assets');

  const headersSrc = fs.readFileSync(path.resolve('client/public/_headers'), 'utf8');
  assert.ok(headersSrc.includes('/icons/*') && headersSrc.includes('max-age=604800'), 'Workers Assets _headers must long-cache /icons/*');
  assert.ok(headersSrc.includes('/images/*') && headersSrc.includes('/body3d/*') && headersSrc.includes('/data/*'), 'Workers Assets _headers must cache static media & data folders');
});

test('SystemAdminDO: SQLite hot-path indexes, HMAC key cache, bootstrap cache invalidation & __PING__ hibernation', async () => {
  const { doInstance, db, ready } = createMockDO('PerfAdmin!2026#99');
  await ready();

  // Verify critical SQLite indexes exist
  const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type = 'index'").all().map((r) => r.name);
  assert.ok(indexes.includes('idx_user_vault_owner_updated'), 'Missing covering index on user_vault_state(owner_id, updated_at)');
  assert.ok(indexes.includes('idx_users_email_lower'), 'Missing index on users(LOWER(email))');
  assert.ok(indexes.includes('idx_users_username_lower'), 'Missing index on users(LOWER(username))');
  assert.ok(indexes.includes('idx_arena_leaderboard_stages'), 'Missing index on arena_leaderboard stages');

  // Verify bootstrap cache warm & instant invalidation on revision bump
  const b1 = doInstance.getPublicBootstrap();
  assert.ok(doInstance._cachedPublicBootstrap, 'getPublicBootstrap must populate DO memory cache');
  const b2 = doInstance.getPublicBootstrap();
  assert.equal(b2.revision, b1.revision);

  doInstance.updateGlobalConfig({ appName: 'KIDS PRO FAST' }, 'Admin');
  const b3 = doInstance.getPublicBootstrap();
  assert.equal(b3.systemConfig.appName, 'KIDS PRO FAST');
  assert.ok(b3.revision > b1.revision);

  // Verify cached HMAC CryptoKey works across sign & verify
  const token = await doInstance._signToken({ sub: 'usr_03', exp: Math.floor(Date.now() / 1000) + 3600 });
  assert.ok(token.split('.').length === 3);
  assert.ok(doInstance._cachedHmacKey, 'HMAC CryptoKey must be cached in DO memory');

  // Verify raw __PING__ replies __PONG__
  let sent = null;
  await doInstance.webSocketMessage({ send: (m) => { sent = m; }, deserializeAttachment: () => ({}) }, '__PING__');
  assert.equal(sent, '__PONG__');
});

test('StudyClock3D: EVEN grids, super-loud alarm config, AI Coach 4 plans, wall-clock math, analytics & zero-blur CSS', () => {
  // All Study Clock collections must be strictly EVEN for zero-orphan symmetric grids
  assert.equal(STUDY_SUBJECTS.length, 8);
  assert.equal(STUDY_MODES.length, 4);
  assert.equal(STUDY_PRESETS.length, 6);
  assert.equal(STUDY_CLOCK_SKINS.length, 4);
  assert.equal(STUDY_ALARM_MELODIES.length, 4);
  assert.equal(DEFAULT_ALARM_TITLE, 'Hết giờ rồi!');

  const timerSrc = fs.readFileSync(path.resolve('client/src/services/studyTimerService.js'), 'utf8');
  assert.ok(!timerSrc.includes('speakVietnamese'), 'Study Clock alarm must use pure WebAudio bell without spoken voice');
  assert.ok(!timerSrc.includes('aaaaaa'), 'Removed "hết giờ rồi aaaaaa" alarm voice phrase');

  // Account isolation check
  const acctSrc = fs.readFileSync(path.resolve('client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes(`'${STUDY_TIMER_STORAGE_KEY}'`), 'kids_study_timer_v1 must be in ACCOUNT_SCOPED_KEYS');

  // CSS safety check: zero backdrop-filter, respects prefers-reduced-motion & lite tier
  const cssSrc = fs.readFileSync(path.resolve('client/src/styles/studyClock3d.css'), 'utf8');
  assert.ok(!cssSrc.includes('backdrop-filter'), 'studyClock3d.css must avoid expensive backdrop-filter');
  assert.ok(cssSrc.includes('prefers-reduced-motion'), 'studyClock3d.css must respect prefers-reduced-motion');
  assert.ok(cssSrc.includes('[data-perf-tier="lite"]'), 'studyClock3d.css must disable orbital spin on lite tier');

  // AI action protocol supports OPEN_STUDY_CLOCK and aliases safely
  const parsedActions = parseAllSystemActions(
    ':::system_action\n{"type":"START_POMODORO","label":"Học 25p","payload":{"minutes":25,"subjectId":"chinese","autoStart":true}}\n:::'
  );
  assert.equal(parsedActions.actions.length, 1);
  assert.equal(parsedActions.actions[0].type, 'OPEN_STUDY_CLOCK');
  assert.equal(parsedActions.actions[0].isSupported, true);
  assert.equal(parsedActions.actions[0].isAdminAction, false);

  // Pure wall-clock math
  const def = createDefaultStudyTimerState();
  assert.equal(def.settings.alarmVolume, 1.0);
  assert.equal(def.settings.alarmMelody, 'mega_bell');
  const t0 = new Date(2026, 11, 23, 10, 0, 0).getTime();
  const runningActive = {
    ...def.active,
    mode: 'pomodoro',
    phase: 'focus',
    status: 'running',
    targetDurationSec: 25 * 60,
    startedAt: t0,
    accumulatedMs: 5 * 60 * 1000
  };
  assert.equal(computeLiveElapsedMs(runningActive, t0 + 10 * 60 * 1000), 15 * 60 * 1000);
  const disp = computeDisplayClock(runningActive, t0 + 10 * 60 * 1000);
  assert.equal(disp.parts.mm, '10');
  assert.equal(disp.parts.ss, '00');
  assert.equal(Math.round(disp.progressPct), 60);
  assert.equal(disp.isFinished, false);
  assert.equal(formatClockParts(3661500).compact, '01:01:01');

  // Record 25-min completed session -> transitions to short_break, awards stats & updates 7-day analytics
  const store = new Map();
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); }
  };
  try {
    const done1 = recordCompletedStudySession(
      { ...def, active: { ...runningActive, subjectId: 'arena300', sessionLabel: 'Chinh phục Ải 1–10' } },
      { nowMs: t0 + 20 * 60 * 1000, elapsedOverrideMs: 25 * 60 * 1000 }
    );
    assert.ok(done1.session, 'Completed 25m focus session must be recorded');
    assert.equal(done1.session.durationSec, 1500);
    assert.equal(done1.session.focusScore, 100);
    assert.equal(done1.state.active.phase, 'short_break');
    assert.equal(done1.state.active.completedCycles, 1);

    // Cycle 4 completion must advance to long_break
    const cycle4 = recordCompletedStudySession(
      { ...done1.state, active: { ...done1.state.active, phase: 'focus', pomodoroCycle: 4 } },
      { nowMs: t0 + 90 * 60 * 1000, elapsedOverrideMs: 25 * 60 * 1000 }
    );
    assert.equal(cycle4.state.active.phase, 'long_break');

    const today = computeTodayStudyStats(cycle4.state, new Date(t0));
    assert.equal(today.totalMin, 50);
    assert.equal(today.sessionsCount, 2);
    assert.equal(today.goalPct, 83);

    const series = compute7DayStudySeries(cycle4.state, new Date(t0));
    assert.equal(series.length, 7);
    assert.equal(series[6].minutes, 50);

    const breakdown = computeSubjectBreakdown(cycle4.state);
    assert.equal(breakdown[0].id, 'arena300');
    assert.equal(breakdown[0].pct, 100);
    assert.equal(computeStudyStreak(cycle4.state, new Date(t0)), 1);

    // AI Coach report must produce valid score, headline & 4 EVEN 1-tap plans
    const aiRep = buildStudyClockAiCoachReport(cycle4.state, new Date(t0));
    assert.ok(aiRep.aiScore >= 15 && aiRep.aiScore <= 100);
    assert.equal(aiRep.recommendedPlans.length, 4);
    assert.ok(aiRep.headline.includes('50/60'));
    assert.ok(aiRep.weakestSubject.id !== 'arena300');
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }
});

test('Anti-crash, free-floating drag & EVEN UI layout guards across core components', async () => {
  const errSrc = fs.readFileSync(path.resolve('client/src/components/SectionErrorBoundary.jsx'), 'utf8');
  assert.ok(errSrc.includes('export function sanitizeCorruptedLocalState'), 'SectionErrorBoundary must export self-healing sanitizer');

  const appSrc = fs.readFileSync(path.resolve('client/src/App.jsx'), 'utf8');
  assert.ok(appSrc.includes('sectionName="Header"'), 'Header must be isolated by SectionErrorBoundary');
  assert.ok(appSrc.includes('sectionName="UtilityModals"'), 'Utility modals must be isolated by SectionErrorBoundary');
  assert.ok(appSrc.includes('sanitizeCorruptedLocalState'), 'GlobalRenderBoundary must run self-healing sanitizer');

  const clockSrc = fs.readFileSync(path.resolve('client/src/components/StudyClock3DStudio.jsx'), 'utf8');
  assert.ok(clockSrc.includes("id: 'ai_coach'"), 'StudyClock3DStudio must include 4th EVEN AI Coach tab');
  assert.ok(clockSrc.includes('startSuperLoudStudyAlarm'), 'StudyClock3DStudio must wire super-loud WebAudio + voice alarm');

  const cssIdx = fs.readFileSync(path.resolve('client/src/index.css'), 'utf8');
  assert.ok(cssIdx.includes('ANTI-LAYOUT-BREAK & CENTERED SYMMETRY SHIELD'), 'index.css must include anti-layout-break guards');
  assert.ok(cssIdx.includes(':not([data-free-pos="true"])'), 'Sidebar music offset must yield when user drags Music Player freely');

  // Verify ALL 3 floating widgets support free-floating dragging (zero overlap!)
  const { clampFloatingCoords } = await import('../client/src/hooks/useFreeFloatingPosition.js');
  assert.deepEqual(clampFloatingCoords(-50, 9999, 120, 44, 1440, 900, { left: 8, right: 8, top: 8, bottom: 8 }), { x: 8, y: 848 });
  assert.deepEqual(clampFloatingCoords(500, 300, 120, 44, 1440, 900, { left: 8, right: 8, top: 8, bottom: 8 }), { x: 500, y: 300 });
  assert.ok(clockSrc.includes('useFreeFloatingPosition'), 'StudyClock3DStudio mini-pill must support free-floating drag');
  const bgmSrc = fs.readFileSync(path.resolve('client/src/components/BackgroundMusicPlayer.jsx'), 'utf8');
  assert.ok(bgmSrc.includes('useFreeFloatingPosition'), 'BackgroundMusicPlayer must support free-floating drag');
  const aiWidgetSrc = fs.readFileSync(path.resolve('client/src/components/GlobalAiCopilotWidget.jsx'), 'utf8');
  assert.ok(aiWidgetSrc.includes('useFreeFloatingPosition'), 'GlobalAiCopilotWidget must support free-floating persistent drag');
});
