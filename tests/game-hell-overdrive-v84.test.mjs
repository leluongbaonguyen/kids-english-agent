import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  GAME_HELL_TIERS,
  GAME_CURSE_MODIFIERS,
  DINO_HELL_SUPER_OBSTACLES,
  GAME_SUPER_HAZARDS_MAP,
  getGameHellState,
  setGameHellTier,
  toggleGameCurseModifier,
  computeHellAdjustedTimer
} from '../client/src/services/gameHellModeEngine.js';
import {
  MAX_GAME_LEVEL,
  LEVEL_REALMS_100,
  GAME_LEVEL_ENGINES
} from '../client/src/services/gameLevelSystem.js';
import {
  DINO_EXTRA_OBSTACLE_COUNT,
  DINO_HELL_SUPER_OBSTACLE_COUNT,
  DINO_DIFFICULTY_PHASES,
  pickNextObstacleWave
} from '../client/src/services/dinoRunnerEngine.js';

function readText(rel) {
  return fs.readFileSync(path.resolve(rel), 'utf8');
}

function makeMemStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(String(k), String(v)),
    removeItem: (k) => m.delete(k)
  };
}

test('v84 Hell & Nightmare Overdrive Engine covers ALL 9 games, 6 tiers, 6 curses & 12 Dino super obstacles', () => {
  assert.equal(GAME_HELL_TIERS.length, 6);
  assert.equal(GAME_CURSE_MODIFIERS.length, 6);
  assert.equal(DINO_HELL_SUPER_OBSTACLES.length, 12);
  assert.equal(DINO_HELL_SUPER_OBSTACLE_COUNT, 12);

  // Legacy test contracts must stay 100% intact
  assert.equal(MAX_GAME_LEVEL, 100);
  assert.equal(LEVEL_REALMS_100.length, 10);
  assert.equal(DINO_EXTRA_OBSTACLE_COUNT, 30);
  assert.equal(DINO_DIFFICULTY_PHASES.length, 8);

  const gameIds = Object.keys(GAME_LEVEL_ENGINES);
  assert.equal(gameIds.length, 9);
  for (const gid of gameIds) {
    assert.ok(Array.isArray(GAME_SUPER_HAZARDS_MAP[gid]) && GAME_SUPER_HAZARDS_MAP[gid].length >= 2, `Missing super hazards for ${gid}`);
  }
});

test('v84 Hell tier + curse modifiers stack multipliers and spawn terrifying Dino Super Obstacles live', () => {
  globalThis.localStorage = makeMemStorage();
  try {
    const baseCfg = GAME_LEVEL_ENGINES.tower.getConfig(50);
    setGameHellTier('apocalypse', 'dino_runner');
    toggleGameCurseModifier('speed_surge', 'dino_runner');
    toggleGameCurseModifier('double_hazard', 'dino_runner');

    const hellSt = getGameHellState('dino_runner');
    assert.equal(hellSt.tierId, 'apocalypse');
    assert.equal(hellSt.isHellActive, true);
    assert.equal(hellSt.isExtremeScary, true);
    assert.equal(hellSt.hellObstaclesEnabled, true);
    assert.ok(hellSt.speedMult > 2.2);
    assert.ok(hellSt.timerMult < 0.35);
    assert.ok(hellSt.hazardMult > 3.0);
    assert.ok(hellSt.rewardMult >= 7.0);
    assert.ok(computeHellAdjustedTimer(20, 'dino_runner') <= 8);

    const towerHellCfg = GAME_LEVEL_ENGINES.tower.getConfig(50);
    assert.ok(towerHellCfg.difficultyMult > baseCfg.difficultyMult);
    assert.ok(towerHellCfg.timerSec < baseCfg.timerSec);

    // Deterministic spawn inside apocalypse mode yields a terrifying Hell Super Obstacle!
    const wave = pickNextObstacleWave(400, 420, 1, () => 0.72, 1);
    assert.ok(wave.obstacles.length >= 1);
    const hellIds = new Set(DINO_HELL_SUPER_OBSTACLES.map((o) => o.id));
    assert.ok(hellIds.has(wave.obstacles[0].type), `Expected a Dino Hell Super Obstacle, got ${wave.obstacles[0].type}`);
    assert.ok(wave.cooldownSec >= 0.58, 'Cooldown must remain human-reactable (>= 0.58s)');
  } finally {
    delete globalThis.localStorage;
  }
});

test('v84 Hell Mode renderer, UI integration & zero-lag CSS invariants hold across all devices', () => {
  const renderer = readText('client/src/components/games/dinoObstacleRenderer.js');
  for (const obs of DINO_HELL_SUPER_OBSTACLES) {
    assert.ok(renderer.includes(`case '${obs.id}':`), `dinoObstacleRenderer missing artwork for ${obs.id}`);
  }

  const barSrc = readText('client/src/components/games/GameLevel100Bar.jsx');
  assert.ok(barSrc.includes('data-hell-mode-trigger="true"'));
  assert.ok(barSrc.includes('data-hell-tab-btn="true"'));
  assert.ok(barSrc.includes('data-hell-overdrive-panel="true"'));

  const hudSrc = readText('client/src/components/games/GameStudioHud.jsx');
  assert.ok(hudSrc.includes('data-hell-tier={hellState.tierId}'));

  const dinoSrc = readText('client/src/components/games/DinoRunnerArenaGame.jsx');
  assert.ok(dinoSrc.includes('data-hell-tier={hellState.tierId}'));

  const hellCss = readText('client/src/styles/hellModeSystem.css');
  assert.ok(readText('client/src/index.css').includes('./styles/hellModeSystem.css'));
  assert.ok(!hellCss.includes('backdrop-filter') && !hellCss.includes('infinite'));
  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v105'"));

  // v87: Hell Mode MUST preserve ALL 50 unique dynamic scenes (non-destructive overlay AFTER landmarks/props!)
  const scenerySrc = readText('client/src/components/games/dinoSceneryRenderer.js');
  const drawBgStart = scenerySrc.indexOf('export function drawSceneryBackground');
  const drawBgBody = scenerySrc.slice(drawBgStart);
  assert.ok(drawBgBody.indexOf('drawRoadsideProps(') < drawBgBody.indexOf('if (hellState?.isHellActive)'), 'Hell Mode mood overlay must layer AFTER all 50 scene layers, never replacing them!');
  assert.ok(readText('client/src/components/games/DinoRunnerArenaGame.jsx').includes('data-dino-scene-pick'));
  assert.ok(readText('client/src/services/dinoRunnerEngine.js').includes('lastPickedObsId'));
});
