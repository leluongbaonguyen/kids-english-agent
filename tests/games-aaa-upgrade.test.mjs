import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TOWER_GUARDIANS,
  generatePlayableMaze,
  findShortestMazePath,
  generateTreasureIsland
} from '../client/src/services/superArenaEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('Engine AAA Upgrade: Tower guardians weakMode/intentCycle, Maze Quantum Warp Pads & Treasure extraTraps', () => {
  // 1. Tower Guardians tactical metadata
  assert.equal(TOWER_GUARDIANS.length, 10);
  const validIntents = new Set(['strike', 'heavy', 'guard', 'drain']);
  for (const g of TOWER_GUARDIANS) {
    assert.ok(g.weakMode && g.elementLabel, `Guardian floor ${g.floor} must define weakMode & elementLabel`);
    assert.ok(Array.isArray(g.intentCycle) && g.intentCycle.length >= 2, `Guardian floor ${g.floor} must have intentCycle`);
    g.intentCycle.forEach((intent) => assert.ok(validIntents.has(intent), `Invalid intent ${intent}`));
  }

  // 2. Maze BFS solvability preserved + Quantum Warp Pads on 7x7+ mazes
  const mSmall = generatePlayableMaze(1, 1, 2026);
  assert.ok(findShortestMazePath(mSmall.grid, mSmall.start, mSmall.end).length >= 5);

  const mLarge = generatePlayableMaze(6, 2, 2026);
  assert.ok(mLarge.size >= 7);
  assert.ok(findShortestMazePath(mLarge.grid, mLarge.start, mLarge.end).length >= 7);
  assert.equal(mLarge.warpPads.length, 2, '7x7+ maze must contain 1 pair (2 pads) of Quantum Warp Pads');
  for (const wp of mLarge.warpPads) {
    assert.equal(mLarge.grid[wp.r][wp.c], 'P');
  }

  // 3. Treasure Island default & Level-100 extraTraps scaling
  const defaultIsland = generateTreasureIsland(1, 9001);
  assert.equal(defaultIsland.cells.length, 30);
  assert.equal(defaultIsland.cells.filter((c) => c.kind === 'key').length, 3);
  assert.equal(defaultIsland.cells.filter((c) => c.kind === 'mythic').length, 1);
  assert.equal(defaultIsland.cells.filter((c) => c.kind === 'trap').length, 3);

  const hardIsland = generateTreasureIsland(8, 9002, 3);
  assert.equal(hardIsland.cells.length, 30);
  assert.equal(hardIsland.trapTotal, 6);
  assert.equal(hardIsland.cells.filter((c) => c.kind === 'trap').length, 6);
  assert.equal(hardIsland.cells.filter((c) => c.kind === 'key').length, 3);
});

test('AAA Graphics Kit & WebAudio Studio SFX exports cover all 6 Arena games cleanly', () => {
  const artSrc = read('client/src/components/games/GameArtworkKit.jsx');
  for (const fn of [
    'export function TowerGuardianArt',
    'export function MazeTileArt',
    'export function TreasureTileArt',
    'export function PetHabitatSceneSvg',
    'export function GardenWeatherSceneSvg',
    'export function GardenPlantArt',
    'export function BrainShowStageArt'
  ]) {
    assert.ok(artSrc.includes(fn), `GameArtworkKit.jsx must export ${fn}`);
  }
  assert.ok(!artSrc.includes('backdrop-blur'), 'GameArtworkKit.jsx must never use GPU-heavy backdrop-blur');

  const audioSrc = read('client/src/utils/gameAudio.js');
  for (const sfx of [
    'export function playCritHitSound',
    'export function playShieldBlockSound',
    'export function playWarpSound',
    'export function playSonarPingSound',
    'export function playHarvestChimeSound',
    'export function playUltimateFanfareSound'
  ]) {
    assert.ok(audioSrc.includes(sfx), `gameAudio.js must export ${sfx}`);
  }
});

test('All 9 Upgraded Games wire AAA artwork, deep tactical mechanics & Level-100 curves without bloat', () => {
  const tower = read('client/src/components/games/TowerArenaGame.jsx');
  assert.ok(tower.includes('TowerGuardianArt') && tower.includes('data-tower-ultimate-btn="true"'));
  assert.ok(tower.includes('data-tower-intent="true"') && tower.includes('data-tower-weakpoint="true"'));
  assert.ok(tower.includes('nextG.hp + (levelCfg.hpBonus || 0)'), 'Tower floors 2-10 must apply Level-100 hpBonus');

  const maze = read('client/src/components/games/MazeArenaGame.jsx');
  assert.ok(maze.includes('MazeTileArt') && maze.includes('levelCfg.fogRadius'));
  assert.ok(maze.includes("cell === 'P'") && maze.includes('data-maze-sonar-btn="true"'));

  const treasure = read('client/src/components/games/TreasureArenaGame.jsx');
  assert.ok(treasure.includes('TreasureTileArt') && treasure.includes('data-treasure-linescan-btn="true"'));
  assert.ok(treasure.includes('digStreak') && treasure.includes('effTreasureTier'));

  const pet = read('client/src/components/games/PetSanctuaryGame.jsx');
  assert.ok(pet.includes('PetHabitatSceneSvg') && pet.includes('data-pet-bond-badge="true"'));
  assert.ok(pet.includes('data-pet-quick-btn="true"') && pet.includes('PET_PASSIVE_TRAITS'));

  const garden = read('client/src/components/games/KnowledgeGardenGame.jsx');
  assert.ok(garden.includes('GardenPlantArt') && garden.includes('GardenWeatherSceneSvg'));
  assert.ok(garden.includes('computePlotBiodiversityBonus') && garden.includes('data-garden-synergy="true"'));
  assert.ok(garden.includes("kind === 'butterfly'") && garden.includes('harvestChain'));

  const brain = read('client/src/components/games/SuperBrainShowGame.jsx');
  assert.ok(brain.includes('BrainShowStageArt') && brain.includes('data-brainshow-lifelines="true"'));
  assert.ok(brain.includes('data-brainshow-freeze-btn="true"') && brain.includes('data-brainshow-shield-btn="true"'));
  assert.ok(brain.includes('nextHype >= 75 ? 1.25 : 1.0'));

  const dinoRender = read('client/src/components/games/dinoCanvasRenderer.js');
  assert.ok(dinoRender.includes('shadowScale') && dinoRender.includes('e.feverSec > 0 || e.dashSec > 0'));
  assert.ok(!dinoRender.includes('ctx.shadowBlur'), 'Dino renderer must never use expensive canvas ctx.shadowBlur');

  const monopoly = read('client/src/components/games/MonopolyArenaGame.jsx');
  assert.ok(monopoly.includes('scholarStreak') && monopoly.includes('rentMult: levelCfg.rentMult || 1'));

  const memory = read('client/src/components/MemoryMatchGame.jsx');
  assert.ok(memory.includes('const feverMult = newStreak >= 3 ? 2 : 1;') && memory.includes('FEVER ×2'));
});

test('Hanzi Writing Studio Fix: Eco/Anti-Lag NEVER blanks board, classifyStrokeType fixes 好 strokes 1 & 4, and even grids eliminate ragged rows', async () => {
  const { classifyStrokeType } = await import('../client/src/utils/hanziStrokeLoader.js');

  // Real hanzi-writer-data medians for 好 stroke 1 (𠃋 Phẩy Điểm) and stroke 4 (㇇ Ngang Phẩy)
  const haoStroke1 = [[282, 788], [307, 769], [327, 733], [264, 465], [216, 321], [235, 298], [386, 194], [411, 166], [424, 133]];
  const haoStroke4 = [[493, 656], [517, 646], [550, 644], [680, 692], [706, 699], [743, 696], [771, 669], [765, 657], [677, 546], [674, 535], [663, 536]];

  const res1 = classifyStrokeType(haoStroke1);
  const res4 = classifyStrokeType(haoStroke4);
  assert.equal(res1.nameVi, 'Phẩy Điểm', `Expected stroke 1 of 好 to be Phẩy Điểm, got ${res1.nameVi}`);
  assert.equal(res4.nameVi, 'Ngang Phẩy', `Expected stroke 4 of 好 to be Ngang Phẩy (NOT Mác!), got ${res4.nameVi}`);

  // Lifecycle manager must protect active-route interactive render canvases in eco mode
  const lifeSrc = read('client/src/services/resourceLifecycleManager.js');
  assert.ok(lifeSrc.includes('entry.routeScope.includes(currentActiveRoute)'), 'Active-route subsystems must stay awake in eco/anti-lag mode');

  // ChineseWritingStudio alignment & writing reliability guards
  const studioSrc = read('client/src/components/ChineseWritingStudio.jsx');
  assert.ok(studioSrc.includes('canHibernate: false'), 'Active HanziWritingStudio must never blank its SVG canvas via hibernation');
  assert.ok(studioSrc.includes('leniency: 1.38'), 'HanziWriter must use forgiving 1.38 handwriting leniency');
  assert.ok(studioSrc.includes('data-hanzi-compound-grid="even"'), 'HSK compound words must use uniform even CSS grid');
  assert.ok(studioSrc.includes('data-hanzi-mode-grid="6"') && !studioSrc.includes('lg:grid-cols-6 gap-1.5 w-full'), '6 mode buttons must use 2x3/3x2 grid with zero truncation');

  // Floating widgets auto-clamp via ResizeObserver so Study Clock never clips off right edge
  const floatSrc = read('client/src/hooks/useFreeFloatingPosition.js');
  assert.ok(floatSrc.includes('ResizeObserver'), 'useFreeFloatingPosition must re-clamp on element resize');
});
