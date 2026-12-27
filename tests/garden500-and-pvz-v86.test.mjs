import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  GARDEN_500_PLANTS,
  GARDEN_ZONES_10,
  GARDEN_ZONES_12,
  GARDEN_EXTRA_100_PLANTS,
  GARDEN_600_PLANTS,
  GARDEN_500_STORAGE_KEY,
  getGarden500State,
  getGardenDailyAlertSnapshot,
  plant500SpeciesOnPlot,
  water500Plot,
  waterAll500Plots,
  fertilize500Plot,
  weed500Plot,
  weedAll500Plots,
  harvest500Plot,
  unlockExtraGardenPlot
} from '../client/src/services/garden500Catalog.js';
import {
  PVZ_ROWS,
  PVZ_COLS,
  PVZ_PLANT_ROLES,
  PVZ_PLANTS,
  PVZ_ZOMBIES,
  createInitialPvzState,
  placePlantOnGrid,
  stepPlantZombieSimulation
} from '../client/src/services/plantZombieEngine.js';
import { BRAIN_GAMES } from '../client/src/services/superArenaEngine.js';
import { GAME_LEVEL_ENGINES } from '../client/src/services/gameLevelSystem.js';
import { GAME_SUPER_HAZARDS_MAP } from '../client/src/services/gameHellModeEngine.js';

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

test('v86 Garden 500 Catalog has exactly 500 unique plants across 10 zones × 50 species', () => {
  assert.equal(GARDEN_ZONES_10.length, 10);
  assert.equal(GARDEN_500_PLANTS.length, 500);
  const idSet = new Set(GARDEN_500_PLANTS.map((p) => p.id));
  assert.equal(idSet.size, 500);
  for (const z of GARDEN_ZONES_10) {
    assert.equal(GARDEN_500_PLANTS.filter((p) => p.zoneId === z.id).length, 50);
  }
  // v91: +100 exotic species across Zones 11 & 12 => 600 unique total plants!
  assert.equal(GARDEN_ZONES_12.length, 12);
  assert.equal(GARDEN_EXTRA_100_PLANTS.length, 100);
  assert.equal(GARDEN_600_PLANTS.length, 600);
  assert.equal(new Set(GARDEN_600_PLANTS.map((p) => p.id)).size, 600);
});

test('v86 Garden 500 daily watering alert, decay, weeding, fertilizing, harvest ×2 & plot unlock work accurately', () => {
  globalThis.localStorage = makeMemStorage();
  try {
    const initial = getGarden500State();
    assert.equal(initial.plots.length, 12);
    const alert0 = getGardenDailyAlertSnapshot(initial);
    assert.equal(alert0.isMandatoryAlert, true);
    assert.ok(alert0.needsWaterCount >= 1);
    assert.ok(alert0.weedCount >= 1);

    // Plant rare species on plot 2 (index 1)
    plant500SpeciesOnPlot(1, 'g500_499');
    let st = getGarden500State();
    assert.equal(st.plots[1].speciesId, 'g500_499');
    assert.equal(st.plots[1].growth, 1);

    // Fertilize twice + water to grow to ripe stage 4
    fertilize500Plot(1);
    water500Plot(1);
    fertilize500Plot(1);
    st = getGarden500State();
    assert.equal(st.plots[1].growth, 4);
    assert.equal(st.plots[1].fertilized, true);

    const harv = harvest500Plot(1);
    assert.equal(harv.ok, true);
    assert.equal(harv.species.id, 'g500_499');
    assert.equal(harv.xpEarned, harv.species.xpReward * 2);
    assert.equal(harv.state.dexCounts.g500_499, 1);

    // Weed all & Water all clear mandatory alert
    const wRes = weedAll500Plots();
    assert.ok(wRes.removed >= 1);
    assert.ok(wRes.bonusCoins >= 15);
    waterAll500Plots();
    const afterAll = getGardenDailyAlertSnapshot(getGarden500State());
    assert.equal(afterAll.weedCount, 0);
    assert.equal(afterAll.wiltingCount, 0);

    // Simulate next calendar day moisture decay & weed sprout
    const cur = JSON.parse(globalThis.localStorage.getItem(GARDEN_500_STORAGE_KEY));
    cur.lastDecayDayKey = '2020-01-01';
    globalThis.localStorage.setItem(GARDEN_500_STORAGE_KEY, JSON.stringify(cur));
    const decayed = getGarden500State();
    assert.ok(decayed.plots.some((p) => p.growth > 0 && p.moisture < 100));
    assert.ok(decayed.plots.some((p) => p.hasWeed));

    // Unlock extra plot up to 24
    const up = unlockExtraGardenPlot(24);
    assert.equal(up.ok, true);
    assert.equal(up.state.plots.length, 13);
    weed500Plot(0);
  } finally {
    delete globalThis.localStorage;
  }
});

test('v86 Plant vs Zombie engine has 36 unique plants, 12 zombies, quiz boost discount, instants, mine & win/loss ticks', () => {
  assert.equal(PVZ_ROWS, 5);
  assert.equal(PVZ_COLS, 12);
  assert.equal(PVZ_PLANT_ROLES.length, 9);
  assert.equal(PVZ_PLANTS.length, 36);
  assert.equal(PVZ_ZOMBIES.length, 12);
  assert.equal(new Set(PVZ_PLANTS.map((p) => p.id)).size, 36);
  assert.equal(new Set(PVZ_ZOMBIES.map((z) => z.id)).size, 12);

  // Quiz boost grants -25 Sun discount + 1.35x HP
  const st = createInitialPvzState({ level: 1 });
  const startSun = st.sun;
  const r1 = placePlantOnGrid(st, 'pea_scout', 2, 1, { freeDiscount: 25, boosted: true });
  assert.equal(r1.ok, true);
  assert.equal(st.sun, startSun - 75);
  assert.equal(st.plants[0].boosted, true);
  assert.equal(st.plants[0].hp, 135);

  // Freeze shooter slows zombie & pea hits zombie
  st.zombies.push({ uid: 'z_t1', zId: 'z_basic', row: 2, x: 4.5, hp: 50, maxHp: 50, speed: 0.2, dmg: 18, slowSec: 0, eatCd: 0 });
  for (let i = 0; i < 60; i += 1) {
    stepPlantZombieSimulation(st, 0.05, () => 0.1);
  }
  assert.ok(st.killed >= 1, 'Pea scout must fire and defeat test zombie in row 2');

  // Instant cherry bomb clears 3×3 cluster & potato mine triggers on walk
  st.sun = 1000;
  st.zombies = [{ uid: 'z_bomb', zId: 'z_basic', row: 1, x: 3.2, hp: 200, maxHp: 200, speed: 0.1, dmg: 10, slowSec: 0, eatCd: 0 }];
  const bRes = placePlantOnGrid(st, 'cherry_bomb', 1, 3, { freeDiscount: 0, boosted: false });
  assert.equal(bRes.ok, true);
  assert.equal(bRes.instant, true);
  assert.ok(st.zombies[0].hp <= 0);

  st.zombies = [{ uid: 'z_mine', zId: 'z_basic', row: 0, x: 2.5, hp: 150, maxHp: 150, speed: 0.1, dmg: 10, slowSec: 0, eatCd: 0 }];
  placePlantOnGrid(st, 'potato_mine', 0, 2, { freeDiscount: 0, boosted: false });
  stepPlantZombieSimulation(st, 0.05, () => 0.5);
  assert.ok(!st.plants.some((p) => p.plantId === 'potato_mine'), 'Potato mine must detonate when zombie steps on it');

  // Lawnmower saves lane once & win condition fires when waves finish and board clears
  st.wave = st.totalWaves + 1;
  st.zombies = [{ uid: 'z_end', zId: 'z_basic', row: 4, x: 0.02, hp: 100, maxHp: 100, speed: 0.5, dmg: 10, slowSec: 0, eatCd: 0 }];
  for (let i = 0; i < 40; i += 1) stepPlantZombieSimulation(st, 0.05, () => 0.5);
  assert.equal(st.status, 'won');
});

test('v86 UI wiring preserves existing contracts (BRAIN_GAMES=8, GAME_LEVEL_ENGINES=9, zero backdrop-blur) & bumps SW to v86', () => {
  assert.equal(BRAIN_GAMES.length, 8);
  assert.equal(Object.keys(GAME_LEVEL_ENGINES).length, 9);
  assert.ok(Array.isArray(GAME_SUPER_HAZARDS_MAP.pvz_defense) && GAME_SUPER_HAZARDS_MAP.pvz_defense.length >= 2);

  const garden = readText('client/src/components/games/KnowledgeGardenGame.jsx');
  assert.ok(garden.includes('GardenPlot3DSvg'));
  assert.ok(garden.includes('data-garden-daily-alert="true"'));
  assert.ok(garden.includes('data-garden-500-catalog="true"'));
  assert.ok(garden.includes('data-launch-pvz-btn="true"'));
  assert.ok(garden.includes('data-garden-fence="true"'));
  assert.ok(garden.includes('data-garden-action-fx="true"'));
  assert.ok(garden.includes('data-garden-study-gate="true"'));
  assert.ok(garden.includes('data-garden-reward-modal="true"'));
  assert.ok(garden.includes('data-garden-quiz-sources="true"'));
  assert.ok(garden.includes('GARDEN_600_PLANTS'));
  assert.ok(!garden.includes('backdrop-blur'));

  const plotSvg = readText('client/src/components/games/GardenPlot3DSvg.jsx');
  assert.ok(plotSvg.includes('viewBox="0 -24 120 138"'), 'GardenPlot3DSvg must reserve 24px top headroom so stage-4 blooms never clip!');
  assert.ok(plotSvg.includes("shape === 'rose'") && plotSvg.includes("shape === 'tulip'") && plotSvg.includes("shape === 'cloud_tree'") && plotSvg.includes("shape === 'star_flower'"));

  const gCss = readText('client/src/styles/gardenEstatePro.css');
  assert.ok(!gCss.includes('backdrop-filter') && !gCss.includes('infinite'));
  assert.ok(gCss.includes('garden-picket-rail-top') && gCss.includes('gfxWaterPour'));

  const pvz = readText('client/src/components/games/PlantZombieDefenseGame.jsx');
  assert.ok(pvz.includes('data-pvz-game="true"'));
  assert.ok(pvz.includes('data-pvz-quiz-modal="true"'));
  assert.ok(pvz.includes('opt.isCorrect'), 'PvZ quiz must check canonical option.isCorrect field from superArenaEngine');
  assert.ok(pvz.includes('PvzPlantCardThumb'));
  assert.ok(pvz.includes('drawPvzLawnAndEnvironment'));
  assert.ok(pvz.includes("data-pvz-quiz-sources=\"true\""));
  assert.ok(pvz.includes("data-pvz-autoread-btn=\"true\""));
  assert.ok(pvz.includes('drawPvzRichQuestion'));
  assert.ok(fs.existsSync(path.resolve('client/public/games/pvz/lawn-night.jpg')), 'Hand-painted PvZ board must exist on disk');
  assert.ok(!pvz.includes('backdrop-blur'));
  assert.ok(!pvz.includes('speakVietnamese'));
  assert.ok(!pvz.includes("'vi-VN'"));

  const art = readText('client/src/components/games/pvzArtworkRenderer.js');
  assert.ok(!art.includes('shadowBlur'), 'pvzArtworkRenderer must never use slow ctx.shadowBlur');
  assert.ok(art.includes('drawPvzLawnmower') && art.includes('drawPvzSunOrb') && art.includes('drawPvzVfxList'));

  // Verify pure engine emits combat fxEvents
  const fxSt = createInitialPvzState({ level: 1 });
  fxSt.sun = 500;
  placePlantOnGrid(fxSt, 'cherry_bomb', 2, 3, { freeDiscount: 0, boosted: true });
  assert.ok(fxSt.fxEvents.some((e) => e.type === 'boom'), 'Cherry bomb must emit boom VFX event');

  const arena = readText('client/src/components/SuperArenaPage.jsx');
  assert.ok(arena.includes('PlantZombieDefenseGame'));
  assert.ok(arena.includes('data-pvz-flagship-card="true"'));
  assert.ok(arena.includes('kids-launch-arena-game'));
  assert.ok(arena.includes('kids_arena_auto_game'));

  const hub = readText('client/src/components/HomeHubPage.jsx');
  assert.ok(hub.includes('data-daily-garden-alert="true"'));

  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v116'"));
});
