import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DINO_DIFFICULTY_PHASES,
  DINO_MASCOTS,
  DINO_ACCESSORIES,
  DINO_TRAILS,
  DINO_COLLECTIBLES,
  getDinoDifficultyPhase,
  getMascotUpgradeCost,
  getAccessoryUpgradeCost,
  getTrailUpgradeCost,
  getCollectibleUpgradeCost,
  formatCollectibleItemEffect,
  computeDinoTotalBonuses,
  computeInfiniteSpeed,
  getDefaultDinoSave
} from '../client/src/services/dinoRunnerEngine.js';
import {
  MISTAKE_NOTEBOOK_STORAGE_KEY,
  analyzeMistakeDeeply,
  recordDetailedMistake,
  recordMistakeReviewPass,
  updateMistakeNote,
  toggleMistakePin,
  recordDinoCrashLog,
  updateCrashNote,
  computeNotebookAnalytics,
  getMistakeNotebook
} from '../client/src/services/mistakeNotebookService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Dino Runner Pro: gradual 8-phase difficulty ramp & full upgrades for ALL characters, accessories, collectibles & trails', () => {
  assert.equal(DINO_DIFFICULTY_PHASES.length, 8);
  assert.equal(DINO_TRAILS.length, 6);

  // Lv1 starts at exact 310 px/s; Lv28 starts gently and smoothly climbs as distance increases
  assert.equal(computeInfiniteSpeed(0, { level100: 1 }), 310);
  const lv28Start = computeInfiniteSpeed(0, { level100: 28 });
  const lv28Mid = computeInfiniteSpeed(240, { level100: 28 });
  const lv28Late = computeInfiniteSpeed(1500, { level100: 28 });
  assert.ok(lv28Start < lv28Mid && lv28Mid < lv28Late, 'Higher-level speed must ramp up gradually over distance');
  assert.ok(lv28Start - 310 < 35, 'High level start speed must stay welcoming during 0m warm-up');

  const ph0 = getDinoDifficultyPhase(0, 28);
  const ph1200 = getDinoDifficultyPhase(1200, 28);
  const ph6000 = getDinoDifficultyPhase(6000, 28);
  assert.equal(ph0.phase, 1, 'Start of every run must begin in Phase 1 warm-up');
  assert.ok(ph1200.phase > ph0.phase && ph6000.phase === 8);

  // Monotonic costs & live bonuses across ALL upgrade categories
  for (const m of DINO_MASCOTS) {
    assert.ok(typeof m.formatPassive === 'function' && m.formatPassive(3).length > 4);
  }
  assert.ok(getMascotUpgradeCost(3) > getMascotUpgradeCost(1));
  for (const acc of DINO_ACCESSORIES) {
    assert.ok(typeof acc.formatEffect === 'function');
    assert.ok(getAccessoryUpgradeCost(acc, 4) > getAccessoryUpgradeCost(acc, 1));
  }
  for (const tr of DINO_TRAILS) {
    assert.ok(typeof tr.formatEffect === 'function');
    assert.ok(getTrailUpgradeCost(tr, 4) > getTrailUpgradeCost(tr, 1));
  }
  for (const item of DINO_COLLECTIBLES) {
    assert.ok(getCollectibleUpgradeCost(item.id, 4) > getCollectibleUpgradeCost(item.id, 1));
    assert.ok(formatCollectibleItemEffect(item.id, 3).length > 3);
  }

  const baseBonuses = computeDinoTotalBonuses(getDefaultDinoSave());
  const upgradedSave = {
    ...getDefaultDinoSave(),
    mascotId: 'dragon',
    mascotLevels: { ...getDefaultDinoSave().mascotLevels, dragon: 6 },
    accessoryId: 'crown',
    accessoryLevels: { ...getDefaultDinoSave().accessoryLevels, crown: 5 },
    trailId: 'dragon_fire',
    trailLevels: { ...getDefaultDinoSave().trailLevels, dragon_fire: 4 }
  };
  const upBonuses = computeDinoTotalBonuses(upgradedSave);
  assert.ok(upBonuses.scoreMult > baseBonuses.scoreMult);
  assert.ok(upBonuses.coinMult > baseBonuses.coinMult);
  assert.ok(upBonuses.extraBossDmg >= 3);
});

test('MistakeNotebookService: deep AI mistake diagnosis, personal notes, auto-mastery & Dino crash analytics', () => {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  };
  try {
    const diagTimeout = analyzeMistakeDeeply({ mode: 'mcq', lang: 'en', term: 'water', meaning: 'nước' }, '⏰ Hết giờ', 25);
    assert.equal(diagTimeout.categoryId, 'rushed_timeout');
    const diagHanzi = analyzeMistakeDeeply({ mode: 'write_hanzi', lang: 'zh', term: '学习', phonetic: 'xuéxí', hanViet: 'HỌC TẬP', meaning: 'học tập' }, '学', 8);
    assert.equal(diagHanzi.categoryId, 'spelling_hanzi');
    assert.ok(diagHanzi.memoryTrick.includes('HỌC TẬP'));

    // Record same mistake twice -> mistakeCount increments
    const ex = { uid: 'en_water', mode: 'mcq', lang: 'en', term: 'water', phonetic: '/ˈwɔːtər/', meaning: 'nước', answerDisplay: 'nước', sentence: 'Drink water.', sentenceVi: 'Hãy uống nước.' };
    recordDetailedMistake({ exercise: ex, chosenAnswer: 'quả cam', elapsedSec: 3.2, source: 'dino_runner' });
    recordDetailedMistake({ exercise: ex, chosenAnswer: 'quả táo', elapsedSec: 2.1, source: 'super_arena' });

    let nb = getMistakeNotebook();
    assert.equal(nb.mistakes.length, 1);
    assert.equal(nb.mistakes[0].mistakeCount, 2);
    assert.equal(nb.mistakes[0].status, 'needs_review');

    // Save personal study note & pin
    const id = nb.mistakes[0].id;
    updateMistakeNote(id, 'Chú ý không nhầm với orange/apple!', ['#HayQuên', '#NhầmNghĩa']);
    toggleMistakePin(id);

    // Passing review twice automatically masters the mistake
    recordMistakeReviewPass(id);
    assert.equal(getMistakeNotebook().mistakes[0].status, 'learning');
    recordMistakeReviewPass(id);
    nb = getMistakeNotebook();
    assert.equal(nb.mistakes[0].status, 'mastered');
    assert.equal(nb.mistakes[0].pinned, true);
    assert.equal(nb.mistakes[0].userNote, 'Chú ý không nhầm với orange/apple!');

    // Record Dino obstacle crashes & custom dodge note
    recordDinoCrashLog({ distM: 767, score: 106587, level100: 28, speed: 410, obstacle: { id: 'meteor_fall', name: 'Sao Băng Rơi Chéo', icon: '☄️', kind: 'meteor', hint: 'Nhìn tia ngắm đỏ' } });
    const crashId = getMistakeNotebook().crashLogs[0].id;
    updateCrashNote(crashId, 'Bấm Lướt ⚡ ngay khi thấy vòng tròn đỏ!');
    const analytics = computeNotebookAnalytics(getMistakeNotebook());
    assert.equal(analytics.masteredCount, 1);
    assert.equal(analytics.notedCount, 1);
    assert.equal(analytics.crashCount, 1);
    assert.equal(analytics.topFatalObstacles[0].obstacleId, 'meteor_fall');
    assert.ok(mem.has(MISTAKE_NOTEBOOK_STORAGE_KEY));
  } finally {
    delete globalThis.localStorage;
  }
});

test('Zero-Lag 60FPS Architecture & Whole-Web Anti-Lag Invariants across Dino, Arena & CSS', () => {
  const dinoSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const canvasSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/games/dinoCanvasRenderer.js'), 'utf8');
  const scenerySrc = fs.readFileSync(path.join(rootDir, 'client/src/components/games/dinoSceneryRenderer.js'), 'utf8');
  const indexCss = fs.readFileSync(path.join(rootDir, 'client/src/index.css'), 'utf8');
  const acctSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  const arenaSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperArenaPage.jsx'), 'utf8');
  const nbModalSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/MistakeNotebookProModal.jsx'), 'utf8');

  // Zero-GC in-place compaction + ResizeObserver + adaptive DPR + tab-hidden RAF pause
  assert.ok(dinoSrc.includes('function compactInPlace('), 'Dino game loop must use zero-GC in-place array compaction');
  assert.ok(dinoSrc.includes('new ResizeObserver('), 'Dino must cache canvas dimensions with ResizeObserver');
  assert.ok(dinoSrc.includes('adaptiveDprRef'), 'Dino must adapt DPR automatically to keep locked 60FPS');
  assert.ok(dinoSrc.includes('document.hidden'), 'Dino RAF loop must idle cleanly when tab is hidden');
  assert.ok(dinoSrc.includes('data-dino-notebook-btn="true"') && dinoSrc.includes('MistakeNotebookProModal'));
  assert.ok(!dinoSrc.includes('backdrop-blur') && !nbModalSrc.includes('backdrop-blur'), 'Zero costly backdrop-blur on Dino & Mistake Notebook');

  // Canvas telegraph + trail + auto-sleep sky cache
  assert.ok(canvasSrc.includes('drawObstacleTelegraph') && canvasSrc.includes('drawEquipTrail'));
  assert.ok(scenerySrc.includes("id: 'dino_scenery_sky_cache'"));

  // Whole-web zero-lag CSS lock & per-account notebook vault isolation
  assert.ok(indexCss.includes('html[data-game-active="true"]') && indexCss.includes('contain: layout style;'));
  assert.ok(arenaSrc.includes("document.documentElement.dataset.gameActive = 'true'"));
  assert.ok(acctSrc.includes("'kids_mistake_notebook_pro_v1'"), 'Mistake Notebook must be account-isolated & cloud-synced');
});
