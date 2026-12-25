import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_SLEEP_POLICY,
  SLEEP_LAYER_GROUPS,
  sanitizeSleepPolicy,
  getSleepPolicy,
  updateSleepPolicy,
  resetSleepPolicy,
  registerSubsystem,
  sleepLayerNow,
  wakeLayerNow,
  reclaimInactiveRouteCachesNow,
  executeCleanShutdown,
  getLifecycleSnapshot
} from '../client/src/services/resourceLifecycleManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('4-Layer Auto-Sleep Policy Sanitization, Per-Layer Hibernation & Clean Shutdown', () => {
  // 1. Policy clamping & safety guarantees
  const clean = sanitizeSleepPolicy({
    idlePauseSec: 2,      // clamped up to 8
    deepSleepSec: 10,     // forced >= idlePauseSec + 5 -> 15
    routeEvictSec: 999,   // clamped down to 60
    blurSleepSec: 1,      // clamped up to 3
    sleepLayout: false
  });
  assert.equal(clean.idlePauseSec, 8);
  assert.ok(clean.deepSleepSec >= 15);
  assert.equal(clean.routeEvictSec, 60);
  assert.equal(clean.blurSleepSec, 3);
  assert.equal(clean.sleepLayout, false);
  assert.equal(clean.cleanOnPageClose, true);

  assert.deepEqual(Object.keys(SLEEP_LAYER_GROUPS), ['functions', 'layout', 'data']);

  // 2. Register 3 mock subsystems (function, layout, data) & test targeted layer sleep/wake + route eviction + clean shutdown
  let dataSlept = 0;
  let layoutSlept = 0;
  let funcShutdown = 0;
  let layoutWoke = 0;

  const u1 = registerSubsystem({
    id: 'test_sleep_data',
    name: 'Test Data Bank',
    category: 'data',
    routeScope: ['games'],
    estMemoryMB: 12.5,
    onSleep: () => { dataSlept += 1; }
  });
  const u2 = registerSubsystem({
    id: 'test_sleep_layout',
    name: 'Test Layout FX',
    category: 'layout',
    estMemoryMB: 3.0,
    onSleep: () => { layoutSlept += 1; },
    onWake: () => { layoutWoke += 1; }
  });
  const u3 = registerSubsystem({
    id: 'test_sleep_func',
    name: 'Test Audio Function',
    category: 'audio',
    estMemoryMB: 5.0,
    onShutdown: () => { funcShutdown += 1; }
  });

  try {
    resetSleepPolicy();
    // Evict inactive route cache ('home' != 'games')
    const evicted = reclaimInactiveRouteCachesNow('home');
    assert.ok(evicted >= 1 && dataSlept === 1, 'Data subsystem scoped to games must evict when on home');

    // Sleep layout layer cleanly & wake it back up
    const layRes = sleepLayerNow('layout', 'Test layout sleep');
    assert.ok(layRes.count >= 1 && layoutSlept === 1);
    const woke = wakeLayerNow('layout');
    assert.ok(woke >= 1 && layoutWoke === 1);

    // Disable sleepLayout in policy -> standard non-forced sleep respects user policy
    updateSleepPolicy({ sleepLayout: false });
    assert.equal(getSleepPolicy().sleepLayout, false);

    // Execute full Clean Shutdown (pagehide/freeze/close) -> MUST invoke onShutdown cleanly!
    const shutdownRes = executeCleanShutdown('Test pagehide close');
    assert.ok(shutdownRes.count >= 1 && funcShutdown === 1, 'Clean shutdown must invoke onShutdown on active audio/function subsystems');

    const snap = getLifecycleSnapshot();
    assert.equal(snap.globalActivityState, 'sleeping');
    assert.ok(snap.totalCleanShutdowns >= 1);
    assert.ok(Array.isArray(snap.sleepEventsLog) && snap.sleepEventsLog.length > 0);
    assert.ok(snap.byLayer.data && snap.byLayer.layout && snap.byLayer.functions);
  } finally {
    u1();
    u2();
    u3();
    resetSleepPolicy();
  }
});

test('Full-system 4-Layer Auto-Sleep wiring across Data Caches, Audio, Layout Engines, CSS & Studio UI', async () => {
  const [
    lifeSrc,
    speechSrc,
    arenaSrc,
    u2000Src,
    motionSrc,
    cursorLayerSrc,
    cssSrc,
    ecoModalSrc,
    pillSrc,
    appSrc,
    headerSrc,
    adminOptSrc
  ] = await Promise.all([
    readFile(path.join(rootDir, 'client/src/services/resourceLifecycleManager.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/services/nativeSpeechEngine.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/services/superArenaEngine.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/constants/universal2000ExerciseBank.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Global3DMotionEngine.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/CuteCursorLayer.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/index.css'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/EcoSleepControlModal.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AutoSleepStatusPill.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminSystemOptimizerPanel.jsx'), 'utf8')
  ]);

  // Lifecycle hooks handle visibilitychange, window blur/focus, pagehide, beforeunload & freeze
  assert.ok(lifeSrc.includes("'pagehide'") && lifeSrc.includes("'freeze'") && lifeSrc.includes("'blur'") && lifeSrc.includes('data-sleep-state'));

  // Heavy RAM caches & interactive engines all registered for real Auto-Sleep reclamation
  assert.ok(speechSrc.includes("id: 'tts_cloud_audio_cache'") && speechSrc.includes('URL.revokeObjectURL'));
  assert.ok(arenaSrc.includes("id: 'super_arena_3830_pool'") && arenaSrc.includes('cachedPool = null'));
  assert.ok(u2000Src.includes("id: 'universal_2000_exercise_bank'") && u2000Src.includes('cachedCatalog = null'));
  assert.ok(motionSrc.includes("id: 'global_3d_motion_engine'"));
  assert.ok(cursorLayerSrc.includes("id: 'cute_cursor_fx_engine'"));

  // CSS GPU/Layout freeze rules when sleeping or off-screen
  assert.ok(cssSrc.includes('data-sleep-state="sleeping"') && cssSrc.includes('content-visibility: auto'));

  // UI controls wired cleanly in EcoSleepControlModal, AutoSleepStatusPill, App, Header & Admin Optimizer
  assert.ok(ecoModalSrc.includes('data-eco-sleep-modal="true"') && ecoModalSrc.includes('executeCleanShutdown') && ecoModalSrc.includes('sleepLayerNow'));
  assert.ok(pillSrc.includes('data-auto-sleep-pill="true"'));
  assert.ok(appSrc.includes('<AutoSleepStatusPill'));
  assert.ok(headerSrc.includes('data-header-autosleep-btn="true"'));
  assert.ok(adminOptSrc.includes('data-admin-autosleep-strip="true"'));
});
