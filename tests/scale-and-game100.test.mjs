import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BaseGameLevelEngine,
  GAME_LEVEL_ENGINES,
  LEVEL_REALMS_100,
  MAX_GAME_LEVEL,
  getGameLevelEngine,
  getAllGames100Summary
} from '../client/src/services/gameLevelSystem.js';
import {
  DINO_BOSS_CATALOG,
  DinoBossController,
  getBossMetaForStage
} from '../client/src/services/dinoBossEngine.js';
import {
  DINO_CHARACTER_UPGRADES,
  computeInfiniteSpeed
} from '../client/src/services/dinoRunnerEngine.js';
import { lerpHex, smoothstep } from '../client/src/utils/canvasPrimitives.js';

test('OOP 100-Level Engine: all 9 games extend BaseGameLevelEngine from Cơ Bản (1) to Địa Ngục (100)', () => {
  assert.equal(MAX_GAME_LEVEL, 100);
  assert.equal(LEVEL_REALMS_100.length, 10);
  assert.equal(LEVEL_REALMS_100[0].name, 'Cơ Bản');
  assert.equal(LEVEL_REALMS_100[9].name, 'ĐỊA NGỤC');
  assert.equal(LEVEL_REALMS_100[9].isHell, true);

  const expectedIds = [
    'dino_runner', 'tower', 'maze', 'treasure',
    'pet', 'garden', 'brain_sprint', 'monopoly', 'memory_match'
  ];
  assert.equal(Object.keys(GAME_LEVEL_ENGINES).length, expectedIds.length);

  for (const id of expectedIds) {
    const eng = getGameLevelEngine(id);
    assert.ok(eng instanceof BaseGameLevelEngine, `${id} engine must inherit BaseGameLevelEngine`);
    const c1 = eng.getConfig(1);
    const c50 = eng.getConfig(50);
    const c100 = eng.getConfig(100);

    assert.equal(c1.level, 1);
    assert.equal(c1.isHell, false);
    assert.equal(c50.isBoss, true);
    assert.equal(c100.level, 100);
    assert.equal(c100.isHell, true);
    assert.equal(c100.isBoss, true);
    assert.ok(c100.difficultyMult > c50.difficultyMult && c50.difficultyMult > c1.difficultyMult, `${id} difficulty must scale monotonically`);
    assert.ok(c100.rewardMult > c1.rewardMult, `${id} reward must scale with level`);
    assert.ok(c100.timerSec <= c1.timerSec, `${id} timer must tighten at Hell level`);
    assert.equal(eng.clampLevel(-5), 1);
    assert.equal(eng.clampLevel(999), 100);
  }

  assert.equal(getAllGames100Summary().length, 9);
});

test('Dino Stage Boss System: 10 unique cute bosses, projectiles, strike orbs & knowledge strikes', () => {
  assert.equal(DINO_BOSS_CATALOG.length, 10);
  assert.equal(new Set(DINO_BOSS_CATALOG.map((b) => b.id)).size, 10);
  assert.equal(getBossMetaForStage(1, 95).id, 'inferno_mecharex', 'Hell levels must summon Inferno Mecha-Rex boss');

  const lvCfg = getGameLevelEngine('dino_runner').getConfig(50);
  const boss = DinoBossController.createEncounter(1, lvCfg);
  assert.equal(boss.active, true);
  assert.equal(boss.state, 'entering');

  // Advance boss into fighting state and verify Knowledge Strike defeats it cleanly
  for (let i = 0; i < 60; i += 1) {
    DinoBossController.update(boss, 0.05, { dinoY: 296, dinoDucking: false, invincible: false, shields: 1, powerLv: 2 });
  }
  assert.equal(boss.state, 'fighting');

  let defeated = false;
  let totalCoins = 0;
  for (let s = 0; s < 15 && boss.active; s += 1) {
    const res = DinoBossController.applyKnowledgeStrike(boss, 3);
    if (res.defeated) {
      defeated = true;
      totalCoins = res.rewardCoins;
    }
  }
  assert.equal(defeated, true, 'Boss must be defeatable via Knowledge Strikes');
  assert.ok(totalCoins > 0, 'Defeating Boss must yield positive coin loot');

  // Deep character upgrades & level-scaled speed
  assert.equal(DINO_CHARACTER_UPGRADES.length, 2);
  assert.ok(computeInfiniteSpeed(0, { level100: 100 }) > computeInfiniteSpeed(0, { level100: 1 }));
  assert.ok(lerpHex('#000000', '#ffffff', 0.5).startsWith('rgb('));
  assert.equal(smoothstep(0), 0);
  assert.equal(smoothstep(1), 1);
});

test('Code Deduplication, Dead Code Removal & 1000-2000 Concurrent User Hardening Invariants', () => {
  // 1. Dead barrel removed & shared utilities active
  assert.equal(fs.existsSync(path.resolve('client/src/components/SuperBrainGames.jsx')), false, 'Obsolete SuperBrainGames.jsx must stay deleted');
  for (const rel of [
    'client/src/components/games/dinoCanvasRenderer.js',
    'client/src/components/games/dinoSceneryRenderer.js',
    'client/src/components/games/dinoObstacleRenderer.js',
    'client/src/components/games/dinoMascotRenderer.js'
  ]) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(src.includes('canvasPrimitives.js'), `${rel} must import shared canvasPrimitives.js`);
    assert.ok(!/^function rRect\(/m.test(src), `${rel} must not duplicate rRect`);
    assert.ok(!/^function drawStar\(/m.test(src), `${rel} must not duplicate drawStar`);
  }

  for (const rel of [
    'client/src/components/AdminLoginPage.jsx',
    'client/src/components/AdminSecurityAndVaultPanels.jsx',
    'client/src/components/AuthGateScreen.jsx'
  ]) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(src.includes("from './DeviceIcon.jsx'"), `${rel} must reuse shared DeviceIcon`);
    assert.ok(!/^function DeviceIcon\(/m.test(src), `${rel} must not duplicate DeviceIcon`);
  }

  // 2. Worker & DO high-concurrency invariants (1,000-2,000 concurrent users)
  const workerSrc = fs.readFileSync(path.resolve('worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes('verifyTokenCached') && workerSrc.includes('hashBearerTokenForCache'), 'Worker must hash-cache & coalesce hot token verifications');
  assert.ok(workerSrc.includes('invalidateWorkerAuthCache'), 'Worker must invalidate auth cache on logout/password/revoke/admin mutations');
  assert.ok(workerSrc.includes('getCoalescedVapidPublicKey') && workerSrc.includes('getCoalescedArenaPolicy'), 'Worker must coalesce VAPID & Arena Policy calls');

  const doSrc = fs.readFileSync(path.resolve('worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes('_getTaggedWebSockets') && doSrc.includes('`u:${uid}`') && doSrc.includes('`s:${sid}`'), 'SystemAdminDO must use O(1) WebSocket Hibernation Tags');
  assert.ok(doSrc.includes('existingPeers.length >= 8'), 'SystemAdminDO must cap per-account WebSocket connections');

  // 3. Account-scoped 100-level sync & GameLevel100Bar mounted across all 9 games
  const acctSrc = fs.readFileSync(path.resolve('client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes("'kids_game_levels_100_v1'"), '100-level progression must be account-isolated and vault-synced');
  const fsCss = fs.readFileSync(path.resolve('client/src/styles/gameFullscreen.css'), 'utf8');
  assert.ok(fsCss.includes('[data-sidebar-edge-trigger="true"]'), 'Fullscreen CSS must hide floating sidebar reopen tab');

  // 4. HanziScratchPad (Bảng Viết Tay 米字格) must ONLY render for Chinese (lang === 'zh'), never English
  const runnerSrc = fs.readFileSync(path.resolve('client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  assert.ok(
    /\{current\.lang === 'zh' && \(\s*<div[^>]*>\s*<HanziScratchPad/s.test(runnerSrc),
    'HanziScratchPad must only mount when current.lang === zh'
  );
  assert.ok(
    runnerSrc.includes('ĐÁNH VẦN & CHÍNH TẢ TIẾNG ANH'),
    'English spelling questions must use English badge instead of THƯ PHÁP 米字格'
  );
});
