import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isMinhAnhPlannerAccount as workerCheck } from '../worker/securityHelpers.js';
import { isMinhAnhPlannerAccount as clientCheck } from '../client/src/services/accountSessionEngine.js';
import { collectSystemAnalyticsSnapshot, evaluateSmartReminders } from '../client/src/services/aiCoachHub.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Planner account gate allows ONLY Nguyễn Ngọc Minh Anh student account across client and worker', () => {
  const allowedCases = [
    { id: 'minh_anh', username: 'minh_anh', displayName: 'Bé Nguyễn Ngọc Minh Anh', email: 'minhanh@kidsenglish.edu.vn', role: 'student' },
    { id: 'usr_99', username: 'ngocma', displayName: 'Nguyễn Ngọc Minh Anh', email: 'custom@example.com', role: 'student' },
    { id: 'usr_100', username: 'ma2026', display_name: 'nguyen ngoc minh anh', email: 'ma@example.com', role: 'student' },
    { id: 'usr_101', username: 'other', displayName: 'Be Nguyen  Ngoc  Minh Anh', email: 'a@b.c', role: 'student' },
    { id: 'usr_102', username: 'someone', displayName: 'Custom', email: 'minhanh@kidsenglish.edu.vn', role: 'student' }
  ];

  const blockedCases = [
    null,
    undefined,
    {},
    { id: 'usr_03', username: 'bao_nguyen', displayName: 'Ba Bảo Nguyên (Admin)', email: 'baonguyen@kidsenglish.edu.vn', role: 'admin' },
    { id: 'minh_anh', username: 'minh_anh', displayName: 'Nguyễn Ngọc Minh Anh', email: 'minhanh@kidsenglish.edu.vn', role: 'admin' },
    { id: 'parent_user', username: 'parent_user', displayName: 'Phụ Huynh Bé Minh Anh', email: 'parent@kidsenglish.edu.vn', role: 'parent' },
    { id: 'usr_04', username: 'gia_bao', displayName: 'Bé Gia Bảo', email: 'giabao@test.local', role: 'student' },
    { id: 'usr_05', username: 'minh_thu', displayName: 'Nguyễn Ngọc Minh Thư', email: 'minhthu@test.local', role: 'student' },
    { id: 'usr_06', username: 'minh_anh_2', displayName: 'Nguyễn Minh Anh', email: 'm2@test.local', role: 'student' }
  ];

  for (const u of allowedCases) {
    assert.equal(workerCheck(u), true, `workerCheck should ALLOW ${JSON.stringify(u)}`);
    assert.equal(clientCheck(u), true, `clientCheck should ALLOW ${JSON.stringify(u)}`);
  }
  for (const u of blockedCases) {
    assert.equal(workerCheck(u), false, `workerCheck should BLOCK ${JSON.stringify(u)}`);
    assert.equal(clientCheck(u), false, `clientCheck should BLOCK ${JSON.stringify(u)}`);
  }
});

test('AI Coach analytics and reminders completely hide Daily Planner for non-Minh-Anh accounts', () => {
  const prevLS = globalThis.localStorage;
  const prevWin = globalThis.window;
  const store = new Map([
    ['kids_authenticated', 'true'],
    ['v5_user_info', JSON.stringify({ id: 'usr_04', username: 'gia_bao', displayName: 'Bé Gia Bảo', email: 'giabao@test.local', role: 'student' })],
    ['kids_daily_planner_items_v12', JSON.stringify([{ id: 'p1', startTime: '08:00', title: 'Secret Plan', enabled: true, days: ['daily'], completedDates: [] }])],
    ['kids_daily_planner_water_v12', JSON.stringify({ date: '2026-12-22', ml: 500 })]
  ]);
  const mockLS = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
  globalThis.localStorage = mockLS;
  if (!prevWin) globalThis.window = { localStorage: mockLS, dispatchEvent: () => {}, addEventListener: () => {}, removeEventListener: () => {} };

  try {
    const snap = collectSystemAnalyticsSnapshot(new Date('2026-12-22T21:00:00+07:00'));
    assert.equal(snap.planner.enabled, false);
    assert.equal(snap.planner.totalToday, 0);
    assert.equal(snap.planner.waterMl, 0);
    assert.equal(snap.planner.overdueItems.length, 0);
    assert.ok(!snap.activities.some((a) => a.id === 'daily_planner'), 'Non-Minh-Anh activity grid must not contain daily_planner');

    const rem = evaluateSmartReminders(snap, undefined, new Date('2026-12-22T21:00:00+07:00'));
    assert.ok(
      !rem.items.some((r) => r.id.startsWith('planner_') || r.id === 'water_hydration' || r.id === 'daily_summary'),
      'Non-Minh-Anh reminders must omit all planner/water/summary reminders'
    );
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

test('Client, Worker, Express and Push alarm enforce Minh Anh planner isolation', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  assert.ok(appSrc.includes('canUseDailyPlanner') && appSrc.includes("effectiveActiveTab === 'daily_planner' && canUseDailyPlanner"));
  assert.ok(appSrc.includes('{canUseDailyPlanner && (\r\n            <SectionErrorBoundary sectionName="DailyAlarm"') || appSrc.includes('{canUseDailyPlanner && (\n            <SectionErrorBoundary sectionName="DailyAlarm"'));

  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes('isMinhAnhPlannerAccount(user)'), 'worker/index.js must return 403 for non-Minh-Anh planner/push requests');
  assert.ok(workerSrc.includes('const allowPlanner = isMinhAnhPlannerAccount(actorUser);'), 'worker/index.js AI chat must gate planner context/actions to Minh Anh only');

  const doSrc = fs.readFileSync(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes('canOwnerReceivePlannerPush'), 'systemAdminDO alarm() must filter push/planner alarms to Minh Anh only');
  assert.ok(doSrc.includes('isMinhAnhPlannerAccount(row) ? this.getDailyPlan(userId)'), 'systemAdminDO adminGetUserDetail must gate planner items to Minh Anh only');

  const expressSrc = fs.readFileSync(path.join(rootDir, 'server/src/index.js'), 'utf8');
  assert.ok(expressSrc.includes('isMinhAnhPlannerAccount(req.user)'), 'server/src/index.js must block non-Minh-Anh push subscriptions');
});
