import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  UPDATE_WAIT_PRESETS,
  DEFAULT_UPDATE_WAIT_CONFIG,
  sanitizeUpdateWaitConfig,
  formatWaitCountdown,
  formatWaitHumanLabel
} from '../client/src/constants/updateWaitCatalog.js';
import {
  DEFAULT_SLEEP_POLICY,
  registerSubsystem,
  notifyActiveRouteChange,
  resetSleepPolicy,
  getLifecycleSnapshot
} from '../client/src/services/resourceLifecycleManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v95 Garden & PvZ question/reward modals portal directly to document.body (zero scroll trap)', () => {
  const gardenSrc = readText('client/src/components/games/KnowledgeGardenGame.jsx');
  const pvzSrc = readText('client/src/components/games/PlantZombieDefenseGame.jsx');
  const cssSrc = readText('client/src/styles/universalBorderSystem.css');

  assert.ok(gardenSrc.includes("import { createPortal } from 'react-dom';"));
  assert.ok(gardenSrc.includes('createPortal(') && gardenSrc.includes('document.body'));
  assert.ok(gardenSrc.includes('data-garden-study-gate="true"'));
  assert.ok(gardenSrc.includes('data-garden-reward-modal="true"'));
  assert.ok(gardenSrc.includes('stopSpeaking()'));

  assert.ok(pvzSrc.includes("import { createPortal } from 'react-dom';"));
  assert.ok(pvzSrc.includes('createPortal(') && pvzSrc.includes('document.body'));
  assert.ok(pvzSrc.includes('data-pvz-quiz-modal="true"'));
  assert.ok(pvzSrc.includes('stopSpeaking()'));

  assert.ok(cssSrc.includes('z-index: 999930;'));
});

test('v95 Admin-managed Update Wait presets (10s, 1m, 2m, 10m, 1h, 2h) sanitize & format accurately', () => {
  assert.deepEqual(
    UPDATE_WAIT_PRESETS.map((p) => p.ms),
    [10000, 60000, 120000, 600000, 3600000, 7200000]
  );

  assert.equal(sanitizeUpdateWaitConfig({ presetId: '1m' }).durationMs, 60000);
  assert.equal(sanitizeUpdateWaitConfig({ presetId: '2m' }).durationMs, 120000);
  assert.equal(sanitizeUpdateWaitConfig({ presetId: '10m' }).durationMs, 600000);
  assert.equal(sanitizeUpdateWaitConfig({ presetId: '1h' }).durationMs, 3600000);
  assert.equal(sanitizeUpdateWaitConfig({ presetId: '2h' }).durationMs, 7200000);
  assert.equal(sanitizeUpdateWaitConfig({ durationMs: 5 }).durationMs, 10000);
  assert.equal(sanitizeUpdateWaitConfig({ durationMs: 99999999 }).durationMs, 7200000);
  assert.equal(sanitizeUpdateWaitConfig({ waitMode: 'silent_banner' }).waitMode, 'silent_banner');
  assert.equal(sanitizeUpdateWaitConfig({ waitMode: 'bad' }).waitMode, DEFAULT_UPDATE_WAIT_CONFIG.waitMode);

  assert.equal(formatWaitCountdown(10000), '10s');
  assert.equal(formatWaitCountdown(125000), '02:05');
  assert.equal(formatWaitCountdown(7200000), '02:00:00');
  assert.equal(formatWaitHumanLabel(600000), '10 phút');
  assert.equal(formatWaitHumanLabel(3600000), '1 giờ');

  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const panelSrc = readText('client/src/components/AdminUpdateWaitPanel.jsx');
  const workerSrc = readText('worker/systemAdminDO.js');
  const liveCfgSrc = readText('client/src/services/liveSystemConfig.js');
  const pillSrc = readText('client/src/components/UpdateCountdownPill.jsx');
  const swSrc = readText('client/public/sw.js');

  assert.ok(adminSrc.includes('AdminUpdateWaitPanel'));
  assert.ok(panelSrc.includes('data-admin-update-wait-panel="true"'));
  assert.ok(workerSrc.includes('updateWaitConfig'));
  assert.ok(liveCfgSrc.includes('sanitizeUpdateWaitConfig'));
  assert.ok(pillSrc.includes('data-update-countdown-pill="true"'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v103'"));
});

test('v95 Instant 0ms Sleep puts inactive routes & data to sleep immediately on navigation', () => {
  assert.equal(DEFAULT_SLEEP_POLICY.routeEvictSec, 0);

  let arenaSlept = 0;
  let dictSlept = 0;
  let arenaWoke = 0;

  const uArena = registerSubsystem({
    id: 'test_instant_arena',
    name: 'Test Arena',
    category: 'data',
    routeScope: ['super_arena'],
    estMemoryMB: 18,
    onSleep: () => { arenaSlept += 1; },
    onWake: () => { arenaWoke += 1; }
  });
  const uDict = registerSubsystem({
    id: 'test_instant_dict',
    name: 'Test Dict',
    category: 'data',
    routeScope: ['chinese_dict'],
    estMemoryMB: 22,
    onSleep: () => { dictSlept += 1; }
  });

  try {
    resetSleepPolicy();
    notifyActiveRouteChange('super_arena');
    assert.equal(dictSlept, 1, 'Dict subsystem must sleep IMMEDIATELY (0ms) when navigating to super_arena');

    notifyActiveRouteChange('home');
    assert.equal(arenaSlept, 1, 'Arena subsystem must sleep IMMEDIATELY (0ms) when leaving super_arena');

    notifyActiveRouteChange('super_arena');
    assert.equal(arenaWoke, 1, 'Arena subsystem must wake immediately when navigated back to');

    const snap = getLifecycleSnapshot();
    assert.ok(snap.lastRouteTransition?.evictDelayMs === 0);
  } finally {
    uArena();
    uDict();
    resetSleepPolicy();
  }
});
