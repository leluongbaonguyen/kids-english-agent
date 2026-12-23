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
  DINO_SCENERY_SCENES,
  DINO_OBSTACLES,
  DINO_CORE_OBSTACLE_COUNT,
  DINO_EXTRA_OBSTACLE_COUNT,
  DINO_COLLECTIBLES,
  DINO_UPGRADE_TRACKS,
  DINO_ACCESSORIES,
  DINO_MILESTONES,
  DINO_MASCOTS,
  getMascotById,
  getSceneryAtDistance,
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

test('Dino Runner: 8 EVEN species + infinite prestige Lv9+ scaling', () => {
  assert.equal(DINO_SPECIES.length, 8);
  assert.equal(DINO_SPECIES.length % 2, 0);
  assert.equal(getEffectiveSpecies(1).hasWings, false);
  assert.equal(getEffectiveSpecies(5).hasWings, true);
  assert.equal(getEffectiveSpecies(8).mult, 4.0);
  const lv15 = getEffectiveSpecies(15);
  assert.ok(lv15.mult > getEffectiveSpecies(8).mult);
  assert.ok(lv15.name.includes('∞+7'));
});

test('Dino Runner: 50 unique cute background scenes & 8 biome loops', () => {
  assert.equal(DINO_SCENERY_SCENES.length, 50, 'Must provide exactly 50 unique scenic backdrops');
  assert.equal(new Set(DINO_SCENERY_SCENES.map((s) => s.id)).size, 50);
  assert.equal(new Set(DINO_SCENERY_SCENES.map((s) => s.name)).size, 50);

  const s0 = getSceneryAtDistance(0);
  assert.equal(s0.sceneNumber, 1);
  assert.equal(s0.totalScenes, 50);

  const sLast = getSceneryAtDistance(49 * 160);
  assert.equal(sLast.sceneNumber, 50);

  const sLoop2 = getSceneryAtDistance(50 * 160);
  assert.equal(sLoop2.sceneNumber, 1);
  assert.equal(sLoop2.loopCount, 2);

  // Every scene must carry opaque hex solid track colors (no rgba / transparent!)
  for (const sc of DINO_SCENERY_SCENES) {
    for (const k of ['skyTop', 'skyMid', 'skyBottom', 'turfTop', 'turfShade', 'roadMain', 'roadDeep', 'curbA', 'curbB']) {
      assert.match(sc[k], /^#[0-9a-f]{6}$/i, `Scene ${sc.id} field ${k} must be solid opaque hex`);
    }
  }

  assert.equal(DINO_BIOMES.length, 8);
  assert.equal(getInfiniteBiomeAtDistance(BIOME_SPAN_M * 8).loopCount, 2);
});

test('Dino Runner: 42 obstacles (12 core + 30 extra), 6 collectibles, 8 infinite upgrades, 6 accessories, 4 milestones', () => {
  assert.equal(DINO_CORE_OBSTACLE_COUNT, 12);
  assert.equal(DINO_EXTRA_OBSTACLE_COUNT, 30);
  assert.equal(DINO_OBSTACLES.length, 42);
  assert.equal(new Set(DINO_OBSTACLES.map((o) => o.id)).size, 42);
  assert.equal(getObstacleMetaById('cactus_cute').name, 'Xương Rồng Nở Hoa');
  assert.equal(getObstacleMetaById('strawberry_cake').name, 'Bánh Kem Dâu Tầng');
  assert.equal(getObstacleMetaById('star_pinata').name, 'Sao Pinata Cầu Vồng');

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
  }
});

test('Dino Runner: asymptotic fair speed curve, triple jump, procedural & boss waves', () => {
  const s0 = computeInfiniteSpeed(0);
  const s1000 = computeInfiniteSpeed(1000);
  const s50000 = computeInfiniteSpeed(50000);
  assert.equal(s0, 310);
  assert.ok(s1000 > s0);
  assert.ok(s50000 >= s1000 && s50000 <= 580);
  assert.equal(computeMaxJumps(3), 2);
  assert.equal(computeMaxJumps(4), 3);
  assert.ok(computeDashCooldownSec(10) >= 1.8 && computeDashCooldownSec(10) < computeDashCooldownSec(1));
  assert.ok(computeFeverDurationSec(10) > computeFeverDurationSec(1));
  assert.equal(computeCoinMultiplier(5), 2.0);

  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (const dist of [0, 120, 300, 750, 3000, 25000]) {
    const wave = pickNextObstacleWave(dist, computeInfiniteSpeed(dist), 4, rng);
    assert.ok(wave.obstacles.length >= 1);
    assert.ok(wave.cooldownSec >= 0.75 && wave.cooldownSec <= 2.5);
  }
  assert.equal(buildBossMiniWave(1, rng).obstacles.length, 4);
  assert.equal(buildBossMiniWave(2, rng).obstacles.length, 4);
});

test('Dino Runner: cute renderer, 42 obstacle painters, 50 scenery painters, mortal rules & anti-lag invariants', () => {
  assert.equal(DINO_UPGRADE_STORAGE_KEY, 'kids_dino_runner_upgrades_v1');
  assert.equal(MAX_REVIVES_PER_RUN, 1);

  const gameSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const rendererSrc = fs.readFileSync(path.resolve('client/src/components/games/dinoCanvasRenderer.js'), 'utf8');
  const obsRendererSrc = fs.readFileSync(path.resolve('client/src/components/games/dinoObstacleRenderer.js'), 'utf8');
  const scenerySrc = fs.readFileSync(path.resolve('client/src/components/games/dinoSceneryRenderer.js'), 'utf8');
  const frostCss = fs.readFileSync(path.resolve('client/src/styles/cloudFrostTheme.css'), 'utf8');

  assert.ok(gameSrc.includes('DINO_UPGRADE_STORAGE_KEY'));
  assert.ok(gameSrc.includes('SuperExerciseRunner'));
  assert.ok(gameSrc.includes('FoldableSection'));
  assert.ok(gameSrc.includes('solved: 1'));
  assert.ok(gameSrc.includes('singleQuestionMode'));
  assert.ok(gameSrc.includes('onStateUpdated?.(res)'));
  assert.ok(!gameSrc.includes('backdrop-blur'), 'DinoRunnerArenaGame must not contain backdrop-blur');
  assert.ok(!gameSrc.includes('speakVietnamese') && !gameSrc.includes("'vi-VN'"), 'DinoRunnerArenaGame must not contain Vietnamese TTS');

  // Solid stage, anti-lag refs, mortal death & instant restart
  assert.ok(gameSrc.includes('data-dino-stage="true"') && gameSrc.includes('data-dino-canvas-box="true"'));
  assert.ok(gameSrc.includes('data-dino-gameover="true"') && gameSrc.includes('data-dino-restart-btn="true"'));
  assert.ok(gameSrc.includes('pendingCoins') && gameSrc.includes('syncLiveHudDom'));
  assert.ok(frostCss.includes('[data-dino-stage="true"]') && frostCss.includes('background-color: #161a36 !important'));
  assert.ok(frostCss.includes('backdrop-filter: none !important'));

  // Renderer checks: restored classic V1 T-Rex + 5 ultra-cute companion beasts, solid opaque track, cached scenery
  assert.ok(rendererSrc.includes('drawClassicMascot') && rendererSrc.includes('drawCuteObstacle') && rendererSrc.includes('drawSolidCuteTrack'));
  assert.ok(scenerySrc.includes('skyCacheMap') && scenerySrc.includes('drawSolidCuteTrack') && scenerySrc.includes('drawSkyBackdropCached'));

  const mascotRendererSrc = fs.readFileSync(path.resolve('client/src/components/games/dinoMascotRenderer.js'), 'utf8');
  assert.equal(DINO_MASCOTS.length, 6, 'Must include 1 original V1 T-Rex + 5 ultra-cute companion beasts (6 total)');
  assert.equal(getMascotById('fox').id, 'fox');
  for (const m of DINO_MASCOTS) {
    assert.ok(mascotRendererSrc.includes(`case '${m.id}':`), `Mascot renderer missing case for ${m.id}`);
  }

  // Every single one of the 42 obstacles has its own dedicated case painter!
  for (const obs of DINO_OBSTACLES) {
    assert.ok(obsRendererSrc.includes(`case '${obs.id}':`), `Obstacle renderer missing case for ${obs.id}`);
  }
  for (const acc of DINO_ACCESSORIES.filter((a) => a.id !== 'none')) {
    assert.ok(mascotRendererSrc.includes(`'${acc.id}'`), `Mascot renderer missing accessory ${acc.id}`);
  }
});

test('Universal Cross-Device Fullscreen: all 8 Arena games, Dino Runner & Memory Match support Desktop + iPhone/Android fullscreen', () => {
  const fsUtilSrc = fs.readFileSync(path.resolve('client/src/utils/gameFullscreen.js'), 'utf8');
  const hudSrc = fs.readFileSync(path.resolve('client/src/components/games/GameStudioHud.jsx'), 'utf8');
  const arenaSrc = fs.readFileSync(path.resolve('client/src/components/SuperArenaPage.jsx'), 'utf8');
  const dinoSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const memSrc = fs.readFileSync(path.resolve('client/src/components/MemoryMatchGame.jsx'), 'utf8');
  const indexCssSrc = fs.readFileSync(path.resolve('client/src/index.css'), 'utf8');
  const cssSrc = fs.readFileSync(path.resolve('client/src/styles/gameFullscreen.css'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve('client/src/App.jsx'), 'utf8');

  assert.ok(fsUtilSrc.includes('requestFullscreen') && fsUtilSrc.includes('webkitRequestFullscreen') && fsUtilSrc.includes('data-game-fullscreen') === false);
  assert.ok(fsUtilSrc.includes('document.documentElement') && fsUtilSrc.includes('portalTarget'), 'Native fullscreen must mount on documentElement so quiz portals stay inside Top Layer');
  assert.ok(fsUtilSrc.includes('dataset.gameFullscreen') && fsUtilSrc.includes("e.key === 'Escape'"));
  assert.ok(hudSrc.includes('useActiveGameFullscreen') && hudSrc.includes('data-game-fullscreen-btn="true"'));
  assert.ok(arenaSrc.includes('GameFullscreenContext.Provider') && arenaSrc.includes('game-fullscreen-host'));
  assert.ok(dinoSrc.includes('useActiveGameFullscreen') && dinoSrc.includes('dino-stage-fullscreen') && dinoSrc.includes('portalTarget || document.body'));
  const monoSrc = fs.readFileSync(path.resolve('client/src/components/games/MonopolyArenaGame.jsx'), 'utf8');
  assert.ok(monoSrc.includes('portalTarget || document.body'), 'Monopoly eventPortal must mount inside fullscreen Top Layer');
  assert.ok(memSrc.includes('useGameFullscreen') && memSrc.includes('data-memory-game-host="true"'));
  assert.ok(indexCssSrc.includes('./styles/gameFullscreen.css'), 'gameFullscreen.css must be loaded globally via index.css');
  assert.ok(appSrc.includes('app-workspace-layer'), 'App.jsx workspace wrapper must support fullscreen z-index lift');
  assert.ok(cssSrc.includes('100dvh') && cssSrc.includes('safe-area-inset-top') && cssSrc.includes('.dino-stage-fullscreen'));
  assert.ok(cssSrc.includes('display: none !important') && cssSrc.includes('.app-workspace-layer'));
});

test('Dino Runner Answer FX: blinking cloud-vein border on correct & alarm shake + siren on wrong (zero blur)', () => {
  const fxCss = fs.readFileSync(path.resolve('client/src/styles/dinoFeedbackFx.css'), 'utf8');
  const fxCmp = fs.readFileSync(path.resolve('client/src/components/games/DinoAnswerFeedbackOverlay.jsx'), 'utf8');
  const dinoSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const runnerSrc = fs.readFileSync(path.resolve('client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  const rendererSrc = fs.readFileSync(path.resolve('client/src/components/games/dinoCanvasRenderer.js'), 'utf8');
  const audioSrc = fs.readFileSync(path.resolve('client/src/utils/gameAudio.js'), 'utf8');

  // Zero backdrop-blur & zero Vietnamese TTS constraints preserved
  assert.ok(!fxCss.includes('backdrop-filter') && !fxCmp.includes('backdrop-blur'));
  assert.ok(!dinoSrc.includes('backdrop-blur') && !dinoSrc.includes('speakVietnamese'));

  // Correct blinking border & ornate auspicious cloud veins
  assert.ok(fxCss.includes('dinoCorrectBorderBlink') && fxCss.includes('dinoCloudCornerBloom'));
  assert.ok(fxCmp.includes('AuspiciousCloudCorner') && fxCmp.includes('CloudVeinRibbon'));
  assert.ok(fxCmp.includes('data-dino-answer-fx="correct"'));

  // Wrong seismic alarm shake, hazard rails, siren beacons & WebAudio alarm siren
  assert.ok(fxCss.includes('dinoAlarmShake') && fxCss.includes('dinoAlarmBorderStrobe') && fxCss.includes('dino-hazard-rail'));
  assert.ok(fxCmp.includes('AlarmBeaconIcon') && fxCmp.includes('data-dino-answer-fx="wrong"'));
  assert.ok(audioSrc.includes('export function playAlarmWrongSound'));
  assert.ok(dinoSrc.includes('playAlarmWrongSound') && dinoSrc.includes('onAnswerResult={handleExerciseAnswerResult}'));
  assert.ok(dinoSrc.includes('DinoAnswerFeedbackOverlay') && dinoSrc.includes('data-dino-fx-state={answerFx?.kind || \'none\'}'));
  assert.ok(runnerSrc.includes('onAnswerResult'));
  assert.ok(rendererSrc.includes('e.fxSec > 0 && e.fxKind'));
});
