import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function createMockLocalStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(String(k), String(v));
    },
    removeItem: (k) => {
      store.delete(String(k));
    },
    clear: () => store.clear(),
    key: (i) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    }
  };
}

// Provide minimal localStorage before importing service module
globalThis.localStorage = createMockLocalStorage();

const plannerService = await import('../client/src/services/dailyPlannerService.js');

test('computeDailySummaryMetrics calculates completion, calories, water, score & grade accurately', () => {
  const dateStr = '2026-12-16'; // Wednesday -> Wed
  const items = [
    {
      id: 't1',
      startTime: '07:00',
      category: 'health',
      title: 'Uống nước & giãn cơ',
      priority: 'high',
      days: ['daily'],
      calories: 0,
      waterMl: 300,
      enabled: false, // Bell disabled must still count in scheduled day & summary
      completedDates: [dateStr]
    },
    {
      id: 't2',
      startTime: '09:00',
      category: 'work',
      title: 'Deep Work',
      priority: 'high',
      days: ['Wed'],
      calories: 0,
      waterMl: 0,
      enabled: true,
      completedDates: [dateStr]
    },
    {
      id: 't3',
      startTime: '12:00',
      category: 'meal',
      title: 'Bữa trưa Eat Clean',
      priority: 'medium',
      days: ['daily'],
      calories: 550,
      waterMl: 200,
      enabled: true,
      completedDates: [dateStr]
    },
    {
      id: 't4',
      startTime: '20:00',
      category: 'study',
      title: 'Ôn HSK 3',
      priority: 'medium',
      days: ['daily'],
      calories: 0,
      waterMl: 0,
      enabled: true,
      completedDates: []
    },
    {
      id: 't5',
      startTime: '10:00',
      category: 'personal',
      title: 'Chỉ chạy Thứ 2',
      priority: 'low',
      days: ['Mon'],
      calories: 400,
      waterMl: 0,
      enabled: true,
      completedDates: []
    }
  ];

  const metrics = plannerService.computeDailySummaryMetrics(items, dateStr, 2000, {
    dailyWaterGoalMl: 2000,
    dailyCalorieGoal: 1800
  });

  assert.equal(metrics.dayCode, 'Wed');
  assert.equal(metrics.total, 4);
  assert.equal(metrics.done, 3);
  assert.equal(metrics.remaining, 1);
  assert.equal(metrics.pct, 75);
  assert.equal(metrics.highTotal, 2);
  assert.equal(metrics.highDone, 2);
  assert.equal(metrics.caloriesPlanned, 550);
  assert.equal(metrics.caloriesDone, 550);
  assert.equal(metrics.waterPct, 100);
  // 75%*70 (52.5) + 100%*15 (15) + 100%*15 (15) = 82.5 -> 83 -> Grade A
  assert.equal(metrics.disciplineScore, 83);
  assert.equal(metrics.grade, 'A');
  assert.equal(metrics.unfinishedItems.length, 1);
  assert.equal(metrics.unfinishedItems[0].id, 't4');
});

test('saveDailySummary persists, sorts newest first, deletes cleanly, and prunes to 90 days', () => {
  globalThis.localStorage.clear();

  for (let i = 1; i <= 95; i += 1) {
    const dt = new Date(2026, 0, i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const dateKey = `${y}-${m}-${d}`;
    plannerService.saveDailySummary(dateKey, {
      mood: 'great',
      highlight: `Win ${i}`,
      tomorrowFocus: `Focus ${i}`,
      pct: 90,
      disciplineScore: 92,
      grade: 'S'
    });
  }

  const list = plannerService.getPlannerSummaryList();
  assert.equal(list.length, 90, 'Summaries should be pruned to latest 90 days');
  assert.ok(list[0].date > list[list.length - 1].date, 'History list must be sorted newest first');

  const latestDate = list[0].date;
  const rec = plannerService.getDailySummary(latestDate);
  assert.equal(rec.mood, 'great');
  assert.equal(rec.highlight, 'Win 95');

  plannerService.deleteDailySummary(latestDate);
  assert.equal(plannerService.getDailySummary(latestDate), null);
  assert.equal(plannerService.getPlannerSummaryList().length, 89);
});

test('cross-device sync wiring covers planner summary key and compact table UI invariants', () => {
  const accountEngineSrc = fs.readFileSync(
    path.join(rootDir, 'client/src/services/accountSessionEngine.js'),
    'utf8'
  );
  assert.ok(
    accountEngineSrc.includes("'kids_daily_planner_summaries_v1'"),
    'ACCOUNT_SCOPED_KEYS must include kids_daily_planner_summaries_v1 for per-account isolation'
  );

  const vaultSrc = fs.readFileSync(
    path.join(rootDir, 'client/src/services/userStateVault.js'),
    'utf8'
  );
  assert.ok(
    vaultSrc.includes("key.startsWith('kids_daily_planner_')"),
    'userStateVault must dispatch planner refresh events for all kids_daily_planner_* keys'
  );

  const pageSrc = fs.readFileSync(
    path.join(rootDir, 'client/src/components/DailyPlannerPage.jsx'),
    'utf8'
  );
  const summarySrc = fs.readFileSync(
    path.join(rootDir, 'client/src/components/DailyPlannerSummaryPanel.jsx'),
    'utf8'
  );

  assert.ok(pageSrc.includes('<table'), 'DailyPlannerPage must render a compact schedule table');
  assert.ok(pageSrc.includes('<tfoot>'), 'DailyPlannerPage table must include a summary footer row');
  assert.ok(pageSrc.includes('subscribeDailyPlannerUpdates'), 'DailyPlannerPage must subscribe to real-time cross-device updates');
  assert.ok(pageSrc.includes('syncCloudVaultNow'), 'DailyPlannerPage must support immediate cloud vault sync');
  assert.ok(summarySrc.includes('saveDailySummary') && summarySrc.includes('syncCloudVaultNow'), 'Summary panel must save and sync immediately');
  assert.ok(!pageSrc.includes('kids-vault-synced'), 'Must not listen to dead kids-vault-synced event');
  assert.ok(!summarySrc.includes('kids-vault-synced'), 'Must not listen to dead kids-vault-synced event');

  const verticalSrc = fs.readFileSync(
    path.join(rootDir, 'client/src/components/DailyPlannerVerticalBoard.jsx'),
    'utf8'
  );
  assert.ok(pageSrc.includes('DailyPlannerVerticalBoard'), 'DailyPlannerPage must render DailyPlannerVerticalBoard');
  assert.ok(verticalSrc.includes('computeVerticalColumnGroups'), 'Vertical board must use computeVerticalColumnGroups');
  assert.ok(verticalSrc.includes('Bảng Đối Chiếu Chỉ Số Theo Từng Cột Dọc'), 'Vertical board must include cross-column comparison matrix');
});

test('computeVerticalColumnGroups produces accurate 3-session, 5-category, and 7-day vertical columns', () => {
  const dateStr = '2026-12-16'; // Wed
  const sample = [
    { id: 'v1', startTime: '06:30', category: 'health', title: 'Sáng sớm', priority: 'high', days: ['daily'], calories: 0, waterMl: 300, enabled: true, completedDates: [dateStr] },
    { id: 'v2', startTime: '12:30', category: 'meal', title: 'Ăn trưa', priority: 'medium', days: ['daily'], calories: 520, waterMl: 200, enabled: true, completedDates: [dateStr] },
    { id: 'v3', startTime: '15:00', category: 'work', title: 'Họp chiều', priority: 'high', days: ['Wed'], calories: 0, waterMl: 0, enabled: true, completedDates: [] },
    { id: 'v4', startTime: '20:30', category: 'study', title: 'Học HSK', priority: 'high', days: ['daily'], calories: 0, waterMl: 0, enabled: false, completedDates: [] },
    { id: 'v5', startTime: '09:00', category: 'personal', title: 'Thứ 2 riêng', priority: 'low', days: ['Mon'], calories: 0, waterMl: 0, enabled: true, completedDates: [] }
  ];

  // 3 vertical session columns
  const sessionCols = plannerService.computeVerticalColumnGroups(sample, { mode: 'session', selectedDay: 'Wed', dateStr });
  assert.equal(sessionCols.length, 3);
  assert.deepEqual(sessionCols.map((c) => c.total), [1, 2, 1]);
  assert.deepEqual(sessionCols.map((c) => c.done), [1, 1, 0]);
  assert.equal(sessionCols[1].caloriesDone, 520);
  assert.equal(sessionCols[2].bellEnabledCount, 0);

  // 5 vertical category columns
  const catCols = plannerService.computeVerticalColumnGroups(sample, { mode: 'category', selectedDay: 'Wed', dateStr });
  assert.equal(catCols.length, 5);
  const mealCol = catCols.find((c) => c.id === 'meal');
  assert.equal(mealCol.total, 1);
  assert.equal(mealCol.done, 1);
  assert.equal(mealCol.pct, 100);

  // 7 vertical weekday columns
  const weekCols = plannerService.computeVerticalColumnGroups(sample, { mode: 'week', selectedDay: 'Wed', dateStr });
  assert.equal(weekCols.length, 7);
  const monCol = weekCols.find((c) => c.id === 'Mon');
  const wedCol = weekCols.find((c) => c.id === 'Wed');
  assert.equal(monCol.total, 4); // v1, v2, v4, v5
  assert.equal(wedCol.total, 4); // v1, v2, v3, v4
});

test('PWA auto-update button, build comparison engine, and zombie-WS recovery invariants hold', async () => {
  const swSrc = fs.readFileSync(path.join(rootDir, 'client/public/sw.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(rootDir, 'client/src/main.jsx'), 'utf8');
  const updateSvcSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/appUpdateService.js'), 'utf8');
  const updateModalSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/AppUpdateModal.jsx'), 'utf8');
  const headerSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8');
  const drawerSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/AppLauncherDrawer.jsx'), 'utf8');
  const headersSrc = fs.readFileSync(path.join(rootDir, 'client/public/_headers'), 'utf8');
  const vaultSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/userStateVault.js'), 'utf8');

  assert.ok(!swSrc.includes("CACHE_VERSION = 'v20'"), 'sw.js cache version must be bumped past stale v20');
  assert.ok(swSrc.includes("cache: 'no-store'"), 'sw.js navigation fetch must bypass browser HTTP cache');
  assert.ok(swSrc.includes("url.pathname === '/build-meta.json'"), 'sw.js must never cache /build-meta.json');
  assert.ok(mainSrc.includes('initAppUpdateMonitor()'), 'main.jsx must initialize centralized app update monitor');
  assert.ok(updateSvcSrc.includes("updateViaCache: 'none'"), 'appUpdateService must register sw.js with updateViaCache: none');
  assert.ok(updateSvcSrc.includes('controllerchange'), 'appUpdateService must auto-reload on SW controllerchange');
  assert.ok(updateSvcSrc.includes('/build-meta.json'), 'appUpdateService must poll /build-meta.json for new builds');
  assert.ok(updateSvcSrc.includes('syncCloudVaultNow'), 'applyLatestAppUpdate must sync Cloud Vault before reloading');
  assert.ok(updateModalSrc.includes('applyLatestAppUpdate') && updateModalSrc.includes('checkForAppUpdate'), 'AppUpdateModal must expose manual check & 5-step safe update');
  assert.ok(headerSrc.includes('AppUpdateModal') && headerSrc.includes('Cập nhật phiên bản mới nhất'), 'Header must expose 1-tap update button & modal');
  assert.ok(drawerSrc.includes('onOpenAppUpdate'), 'AppLauncherDrawer must expose app update entry');
  assert.ok(
    headersSrc.includes('/sw.js') && headersSrc.includes('/build-meta.json') && headersSrc.includes('no-store, no-cache, must-revalidate'),
    'client/public/_headers must send no-store headers for /sw.js and /build-meta.json on Workers Assets'
  );
  assert.ok(vaultSrc.includes('lastWsMessageAt'), 'userStateVault must detect and recover zombie WebSockets');
  assert.ok(vaultSrc.includes("cache: 'no-store'"), 'pullCloudVault must bypass HTTP cache');
  assert.ok(vaultSrc.includes('forceAuthoritative'), 'forceFull vault pull must override stale local clock skew');

  const updateSvc = await import('../client/src/services/appUpdateService.js');
  const same = updateSvc.evaluateBuildComparison('b_abc123', { buildId: 'b_abc123', builtAt: 1000, releaseNotes: ['A'] }, false);
  assert.equal(same.hasUpdate, false);
  const newer = updateSvc.evaluateBuildComparison('b_abc123', { buildId: 'b_xyz999', builtAt: 2000, releaseNotes: ['New!'] }, false);
  assert.equal(newer.hasUpdate, true);
  assert.equal(newer.latestBuildId, 'b_xyz999');
  const waitingSw = updateSvc.evaluateBuildComparison('b_abc123', { buildId: 'b_abc123', builtAt: 1000 }, true);
  assert.equal(waitingSw.hasUpdate, true);
});

test('iPhone Smart Notes Board CRUD, .ics calendar export, Notification Mark-Done actions & receipts work cleanly', async () => {
  const notesSvc = await import('../client/src/services/notesService.js');

  // 1. Seed & upsert note with checklist
  const initial = notesSvc.getLocalNotes();
  assert.ok(initial.length >= 3, 'Should seed realistic iPhone Smart Notes by default');

  const addedList = notesSvc.upsertNote({
    id: 'test_note_iphone_1',
    title: 'Kiểm tra Note iPhone & Push Action',
    folder: 'study',
    priority: 'high',
    reminderTime: '20:30',
    bilingualTag: 'Persistence 毅力 yìlì',
    checklist: [
      { id: 'c1', text: 'Bước 1', done: false },
      { id: 'c2', text: 'Bước 2', done: false }
    ]
  });
  const created = addedList.find((n) => n.id === 'test_note_iphone_1');
  assert.ok(created && created.reminderTime === '20:30');

  // 2. Completing all checklist items auto-completes note; untoggling reopens
  notesSvc.toggleNoteChecklistItem('test_note_iphone_1', 'c1');
  let cur = notesSvc.getLocalNotes().find((n) => n.id === 'test_note_iphone_1');
  assert.equal(cur.completed, false);
  notesSvc.toggleNoteChecklistItem('test_note_iphone_1', 'c2');
  cur = notesSvc.getLocalNotes().find((n) => n.id === 'test_note_iphone_1');
  assert.equal(cur.completed, true);

  // Reopen so due-time & .ics check finds it active
  notesSvc.toggleNoteCompleted('test_note_iphone_1', false);
  const due = notesSvc.getDueNotesAtTime('20:30');
  assert.ok(due.some((n) => n.id === 'test_note_iphone_1'));
  const ics = notesSvc.buildNotesIcsContent(notesSvc.getLocalNotes());
  assert.ok(ics.includes('BEGIN:VCALENDAR') && ics.includes('mark_note=test_note_iphone_1'));

  // 3. Notification completion receipt & undo
  const rc = notesSvc.recordNotifCompletionReceipt({
    itemId: 'test_note_iphone_1',
    kind: 'note',
    title: created.title,
    source: 'push_action',
    starsAwarded: 10
  });
  assert.ok(rc.receiptId && !rc.undone);
  const afterUndo = notesSvc.markReceiptUndone(rc.receiptId);
  assert.equal(afterUndo.find((r) => r.receiptId === rc.receiptId)?.undone, true);

  // Clean up test note
  notesSvc.deleteNote('test_note_iphone_1');

  // 4. Verify SW mark_done action, AlarmOverlay deep-link & accountSessionEngine sync keys
  const swSrc = fs.readFileSync(path.join(rootDir, 'client/public/sw.js'), 'utf8');
  const overlaySrc = fs.readFileSync(path.join(rootDir, 'client/src/components/DailyAlarmOverlay.jsx'), 'utf8');
  const acctSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  const doSrc = fs.readFileSync(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');

  assert.ok(swSrc.includes("action: 'mark_done'") && swSrc.includes('PLANNER_MARK_DONE_FROM_NOTIF') && swSrc.includes('mark_note='));
  assert.ok(overlaySrc.includes('PLANNER_MARK_DONE_FROM_NOTIF') && overlaySrc.includes('mark_done') && overlaySrc.includes('mark_note'));
  assert.ok(acctSrc.includes("'kids_iphone_notes_v1'") && acctSrc.includes("'kids_notif_completion_log_v1'"));
  assert.ok(doSrc.includes('markDoneUrl') && doSrc.includes("source = 'manual'"));
});
