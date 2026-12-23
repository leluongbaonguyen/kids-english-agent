import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DINO_UPGRADE_STORAGE_KEY,
  BIOME_SPAN_M,
  MAX_REVIVES_PER_RUN,
  DINO_SPECIES,
  DINO_BIOMES,
  DINO_OBSTACLES,
  DINO_COLLECTIBLES,
  DINO_UPGRADE_TRACKS,
  DINO_ACCESSORIES,
  DINO_MILESTONES,
  getObstacleMetaById,
  getEffectiveSpecies,
  getInfiniteBiomeAtDistance,
  getUpgradeCost,
  computeInfiniteSpeed,
  computeDashCooldownSec,
  computeFeverDurationSec,
  computeCoinMultiplier,
  computeMaxJumps,
  pickNextObstacleWave,
  buildBossMiniWave
} from '../client/src/services/dinoRunnerEngine.js';

test('Dino Runner Infinity: 8 EVEN species + infinite prestige Lv9+ scaling', () => {
  assert.equal(DINO_SPECIES.length, 8);
  assert.equal(DINO_SPECIES.length % 2, 0);

  const lv1 = getEffectiveSpecies(1);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.hasWings, false);

  const lv5 = getEffectiveSpecies(5);
  assert.equal(lv5.hasWings, true);
  assert.equal(lv5.hasOrbitStars, false);

  const lv8 = getEffectiveSpecies(8);
  assert.equal(lv8.mult, 4.0);
  assert.equal(lv8.hasPrismAura, true);

  const lv9 = getEffectiveSpecies(9);
  const lv15 = getEffectiveSpecies(15);
  assert.equal(lv9.prestigeRank, 1);
  assert.ok(lv9.mult > lv8.mult);
  assert.ok(lv15.mult > lv9.mult);
  assert.ok(lv15.name.includes('∞+7'));
});

test('Dino Runner Infinity: 8 EVEN infinite biomes loop cleanly from 0m to 100,000m+', () => {
  assert.equal(DINO_BIOMES.length, 8);
  assert.equal(new Set(DINO_BIOMES.map((b) => b.id)).size, 8);

  const start = getInfiniteBiomeAtDistance(0);
  assert.equal(start.biomeIdx, 0);
  assert.equal(start.loopCount, 1);
  assert.equal(start.blend, 0);

  const second = getInfiniteBiomeAtDistance(BIOME_SPAN_M);
  assert.equal(second.biomeIdx, 1);
  assert.equal(second.loopCount, 1);

  const blendEdge = getInfiniteBiomeAtDistance(BIOME_SPAN_M - 10);
  assert.ok(blendEdge.blend > 0 && blendEdge.blend < 1);

  const loop2 = getInfiniteBiomeAtDistance(BIOME_SPAN_M * 8);
  assert.equal(loop2.biomeIdx, 0);
  assert.equal(loop2.loopCount, 2);

  const deepInfinity = getInfiniteBiomeAtDistance(100000);
  assert.ok(deepInfinity.loopCount >= 36);
  assert.ok(deepInfinity.biome && deepInfinity.nextBiome);
  assert.ok(Number.isFinite(deepInfinity.blend));
});

test('Dino Runner Infinity: 12 obstacles, 6 collectibles, 8 infinite upgrades, 6 accessories, 4 milestones', () => {
  assert.equal(DINO_OBSTACLES.length, 12);
  assert.equal(new Set(DINO_OBSTACLES.map((o) => o.id)).size, 12);
  assert.ok(DINO_OBSTACLES.some((o) => o.id === 'mushroom_bounce' && o.isTrampoline));
  assert.ok(DINO_OBSTACLES.some((o) => o.id === 'laser_gate' && o.kind === 'duck_beam'));
  assert.ok(DINO_OBSTACLES.some((o) => o.id === 'ufo_saucer' && o.kind === 'air_sine'));
  assert.ok(DINO_OBSTACLES.some((o) => o.id === 'meteor_fall' && o.kind === 'meteor'));

  assert.equal(DINO_COLLECTIBLES.length, 6);
  assert.equal(DINO_UPGRADE_TRACKS.length, 8);
  assert.equal(DINO_ACCESSORIES.length, 6);
  assert.equal(DINO_MILESTONES.length, 4);

  for (const track of DINO_UPGRADE_TRACKS) {
    let prevCost = 0;
    for (let lv = 1; lv <= 15; lv += 1) {
      const cost = getUpgradeCost(track, lv);
      assert.ok(Number.isFinite(cost) && cost > prevCost, `${track.key} Lv${lv} cost must grow monotonically`);
      prevCost = cost;
    }
    assert.ok(track.formatEffect(1).length > 3);
    assert.ok(track.formatEffect(12).length > 3);
  }
});

test('Dino Runner Infinity: asymptotic fair speed curve, triple jump, procedural & boss waves', () => {
  const s0 = computeInfiniteSpeed(0);
  const s1000 = computeInfiniteSpeed(1000);
  const s50000 = computeInfiniteSpeed(50000);
  assert.equal(s0, 310);
  assert.ok(s1000 > s0);
  assert.ok(s50000 >= s1000 && s50000 <= 580, `Asymptotic base speed must stay fair & readable (got ${s50000})`);

  const feverSpd = computeInfiniteSpeed(2000, { fever: true, dash: true });
  assert.ok(feverSpd > computeInfiniteSpeed(2000));

  assert.equal(computeMaxJumps(1), 2);
  assert.equal(computeMaxJumps(3), 2);
  assert.equal(computeMaxJumps(4), 3);
  assert.ok(computeDashCooldownSec(10) >= 1.8 && computeDashCooldownSec(10) < computeDashCooldownSec(1));
  assert.ok(computeFeverDurationSec(10) > computeFeverDurationSec(1));
  assert.ok(computeCoinMultiplier(5) === 2.0);

  // Deterministic RNG sweep across distances from 0m to 25,000m
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (const dist of [0, 120, 300, 750, 3000, 25000]) {
    const wave = pickNextObstacleWave(dist, computeInfiniteSpeed(dist), 4, rng);
    assert.ok(wave.obstacles.length >= 1, `Must spawn >=1 obstacle at ${dist}m`);
    assert.ok(wave.cooldownSec >= 0.75 && wave.cooldownSec <= 2.5, `Fair cooldown at ${dist}m`);
  }

  const ufoBoss = buildBossMiniWave(1, rng);
  assert.equal(ufoBoss.obstacles.length, 4);
  assert.equal(ufoBoss.obstacles[0].type, 'ufo_saucer');

  const meteorBoss = buildBossMiniWave(2, rng);
  assert.equal(meteorBoss.obstacles.length, 4);
  assert.equal(meteorBoss.obstacles[0].type, 'meteor_fall');
});

test('Dino Runner Infinity: component invariants (zero backdrop-blur, zero vi-VN, FoldableSection, storage key)', () => {
  assert.equal(DINO_UPGRADE_STORAGE_KEY, 'kids_dino_runner_upgrades_v1');
  const gameSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const rendererSrc = fs.readFileSync(path.resolve('client/src/components/games/dinoCanvasRenderer.js'), 'utf8');

  assert.ok(gameSrc.includes('DINO_UPGRADE_STORAGE_KEY'));
  assert.ok(gameSrc.includes('SuperExerciseRunner'));
  assert.ok(gameSrc.includes('FoldableSection'));
  assert.ok(gameSrc.includes('solved: 1'));
  assert.ok(gameSrc.includes('singleQuestionMode'));
  assert.ok(gameSrc.includes('onStateUpdated?.(res)'));
  assert.ok(!gameSrc.includes('backdrop-blur'), 'DinoRunnerArenaGame must not contain backdrop-blur');
  assert.ok(!gameSrc.includes('speakVietnamese') && !gameSrc.includes("'vi-VN'"), 'DinoRunnerArenaGame must not contain Vietnamese TTS');

  // Performance & Anti-Lag Invariants: offscreen sky cache, GPU isolation, pendingCoins deferred flush, calmMode
  assert.ok(gameSrc.includes('data-dino-stage="true"') && gameSrc.includes('data-dino-canvas-box="true"'));
  assert.ok(gameSrc.includes('pendingCoins') && gameSrc.includes('syncLiveHudDom'));
  assert.ok(gameSrc.includes('calmMode') && gameSrc.includes('focusStage'));
  assert.ok(rendererSrc.includes('skyCacheCanvas') && rendererSrc.includes('getOrBuildSkyCache'));
  assert.ok(rendererSrc.includes('drawBox3D') && rendererSrc.includes('drawBoxyDino') && rendererSrc.includes('isDead'));
  assert.equal(MAX_REVIVES_PER_RUN, 1, 'Revive must be limited to 1 per run so Dino can truly die and restart');
  assert.equal(getObstacleMetaById('cactus_cute').name, 'Xương Rồng Nở Hoa');
  assert.ok(gameSrc.includes('data-dino-gameover="true"') && gameSrc.includes('data-dino-restart-btn="true"') && gameSrc.includes('MAX_REVIVES_PER_RUN'));
  const frostCss = fs.readFileSync(path.resolve('client/src/styles/cloudFrostTheme.css'), 'utf8');
  assert.ok(frostCss.includes('[data-dino-canvas-box="true"]') && frostCss.includes('backdrop-filter: none !important'));

  // Verify HiDPI DPR renderer handles all 12 obstacles and 6 accessories
  for (const obs of DINO_OBSTACLES) {
    assert.ok(rendererSrc.includes(`'${obs.id}'`), `Renderer must draw obstacle ${obs.id}`);
  }
  for (const acc of DINO_ACCESSORIES.filter((a) => a.id !== 'none')) {
    assert.ok(rendererSrc.includes(`'${acc.id}'`), `Renderer must draw accessory ${acc.id}`);
  }
});
