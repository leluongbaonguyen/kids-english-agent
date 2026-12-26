import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers-arena' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers-arena') {
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'
      };
    }
    return nextLoad(url, context);
  }
});

const {
  BANK_TARGET_PER_MODE,
  TOTAL_TIERS,
  STAGES_PER_TIER,
  TOTAL_STAGES,
  MAX_CAMPAIGN_STARS,
  ARENA_TIERS,
  CAMPAIGN_REALMS,
  EXERCISE_MODES,
  BRAIN_GAMES,
  PET_EVOLUTIONS,
  ARENA_ACHIEVEMENTS,
  TOWER_GUARDIANS,
  GARDEN_SPECIES,
  GARDEN_WEATHERS,
  PET_ACCESSORIES,
  PET_FOODS,
  PET_SPEECH_LINES,
  getPetEvolution,
  getNormalizedBilingualPool,
  buildModeCatalog,
  buildExerciseFromSlot,
  getNextUniqueExerciseBatch,
  getExerciseTierStats,
  getCampaignStageBlueprint,
  buildAll300StageBlueprints,
  getRealmMilestones,
  generatePlayableMaze,
  findShortestMazePath,
  generateTreasureIsland,
  buildFlashMemoryRound,
  makeStageKey,
  isStageUnlocked,
  getMergedArenaTiers,
  computeHighestUnlockedTier,
  computeUnlockedAchievements,
  PET_HABITATS,
  DAILY_ARENA_MISSIONS,
  PET_MOOD_CHEERS,
  getComboMultiplierInfo,
  computeIqTitle,
  buildWrongBookBatch,
  MONOPOLY_DISTRICTS,
  MONOPOLY_RIVALS,
  MONOPOLY_BOARD_TILES,
  MONOPOLY_CARDS,
  hasMonopolyDistrict,
  computeMonopolyRent,
  computeMonopolyNetWorth,
  buildMonopolyCatalog,
  getNextMonopolyExercise,
  buildAcademic2000Catalog,
  getNextAcademic2000Batch,
  hasAuthenticVisual
} = await import('../client/src/services/superArenaEngine.js');

const { VOCABULARY_DATABASE } = await import('../client/src/constants/kidsVocabularyDatabase.js');
const { CHINESE_DICTIONARY_DATABASE } = await import('../client/src/constants/chineseDictionaryDatabase.js');

const { SystemAdminDO } = await import('../worker/systemAdminDO.js');

function createMockDO(adminPassword = 'ArenaAdmin!2026#88') {
  const db = new DatabaseSync(':memory:');
  let bootPromise = Promise.resolve();
  const sql = {
    exec(query, ...params) {
      const trimmed = String(query || '').trim();
      const isSelect = /^(SELECT|PRAGMA)/i.test(trimmed);
      if (params.length === 0 && !isSelect && trimmed.includes(';')) {
        db.exec(trimmed);
        return { toArray: () => [], one: () => undefined };
      }
      const stmt = db.prepare(trimmed);
      if (isSelect) {
        const rows = stmt.all(...params);
        return { toArray: () => rows, one: () => rows[0] };
      }
      stmt.run(...params);
      return { toArray: () => [], one: () => undefined };
    }
  };
  const ctx = {
    storage: { sql, setAlarm: async () => { }, getAlarm: async () => null },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve(fn());
      return bootPromise;
    },
    getWebSockets: () => []
  };
  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: adminPassword });
  return { doInstance, ready: () => bootPromise };
}

test('SuperArenaEngine: bilingual pool and exact 3,000 unique exercises per mode (both/en/zh), zero nonsense', () => {
  const pool = getNormalizedBilingualPool();
  assert.ok(pool.en.length >= 1500, `Expected >= 1500 EN items, got ${pool.en.length}`);
  assert.ok(pool.zh.length >= 2300, `Expected >= 2300 ZH items, got ${pool.zh.length}`);
  assert.equal(BANK_TARGET_PER_MODE, 3000);
  assert.equal(TOTAL_TIERS, 10);
  assert.equal(STAGES_PER_TIER, 30);
  assert.equal(ARENA_TIERS.length, 10);
  assert.equal(CAMPAIGN_REALMS.length, 10);
  assert.equal(EXERCISE_MODES.length, 6);
  assert.equal(BRAIN_GAMES.length, 8);
  assert.equal(PET_EVOLUTIONS.length, 5);
  assert.equal(TOTAL_STAGES, 300);
  assert.equal(MAX_CAMPAIGN_STARS, 900);

  for (const langFilter of ['both', 'en', 'zh']) {
    for (const mode of EXERCISE_MODES) {
      const catalog = buildModeCatalog(mode.id, langFilter);
      assert.equal(
        catalog.length,
        3000,
        `Mode ${mode.id} (${langFilter}) must contain exact 3,000 slots, got ${catalog.length}`
      );

      const seenSlotIds = new Set();
      // Sample across the entire 3,000 range (first 15, middle 15, last 15) + verify all 3,000 IDs unique
      for (let i = 0; i < catalog.length; i += 1) {
        const s = catalog[i];
        const key = `${mode.id}:${s.item.lang}:${s.bankIdx}:v${s.variant}`;
        assert.ok(!seenSlotIds.has(key), `Duplicate exercise key ${key}`);
        seenSlotIds.add(key);

        if (i < 15 || (i >= 1495 && i < 1510) || i >= 2985) {
          const ex = buildExerciseFromSlot(s, mode.id, 42);
          assert.ok(ex.prompt && ex.prompt.trim().length > 0, `Empty prompt in ${key}`);
          assert.ok(ex.meaning && ex.meaning.trim().length > 0, `Empty meaning in ${key}`);
          assert.ok(ex.answerDisplay && ex.answerDisplay.trim().length > 0, `Empty answerDisplay in ${key}`);
          if (ex.interaction === 'choice' || ex.interaction === 'image_choice') {
            assert.equal(ex.options.length, 4, `Expected 4 options for ${key}`);
            assert.equal(
              ex.options.filter((o) => o.isCorrect).length,
              1,
              `Expected exactly 1 correct option for ${key}`
            );
          } else if (ex.interaction === 'tile_order') {
            assert.ok(ex.targetTokens.length >= 2, `Expected >=2 tokens in ${key}`);
            assert.ok(ex.shuffledTiles.length >= ex.targetTokens.length, `Missing tiles in ${key}`);
          } else if (ex.interaction === 'write_construct') {
            assert.ok(ex.expectedText && ex.expectedText.length >= 1, `Empty expectedText in ${key}`);
            assert.ok(ex.shuffledTiles.length >= ex.targetTokens.length, `Missing char tiles in ${key}`);
          }
        }
      }
      assert.equal(seenSlotIds.size, 3000);
    }
  }
});

test('SuperArenaEngine: non-repeating sessions across consecutive rounds & strict 300-stage locks + blueprints', () => {
  const round1 = getNextUniqueExerciseBatch({
    mode: 'mcq',
    langFilter: 'both',
    tier: 1,
    count: 10,
    seenIds: [],
    sessionSalt: 1001
  });
  assert.equal(round1.length, 10);
  const ids1 = round1.map((e) => e.exerciseId);
  assert.equal(new Set(ids1).size, 10);

  const round2 = getNextUniqueExerciseBatch({
    mode: 'mcq',
    langFilter: 'both',
    tier: 1,
    count: 10,
    seenIds: ids1,
    sessionSalt: 2002
  });
  assert.equal(round2.length, 10);
  const overlap = round2.filter((e) => ids1.includes(e.exerciseId));
  assert.equal(overlap.length, 0, 'Consecutive session must not repeat previously seen exercises!');

  // Verify ALL 300 curated stage blueprints (10 Realms × 3 Chapters × 10 Stages)
  const all300 = buildAll300StageBlueprints();
  assert.equal(all300.length, 300);
  const keySet = new Set();
  const globalSet = new Set();
  let grandBossCount = 0;
  let chapterBossCount = 0;
  let miniBossCount = 0;
  for (const bp of all300) {
    assert.ok(!keySet.has(bp.key), `Duplicate stage key ${bp.key}`);
    assert.ok(!globalSet.has(bp.globalNumber), `Duplicate global number ${bp.globalNumber}`);
    keySet.add(bp.key);
    globalSet.add(bp.globalNumber);
    assert.ok(bp.title && bp.title.trim().length > 0, `Empty title at ${bp.key}`);
    assert.ok(bp.subtitle && bp.subtitle.trim().length > 0, `Empty subtitle at ${bp.key}`);
    assert.ok(bp.questionCount >= 6 && bp.questionCount <= 15);
    if (bp.isRealmBoss) grandBossCount += 1;
    else if (bp.isChapterBoss) chapterBossCount += 1;
    else if (bp.isMiniBoss) miniBossCount += 1;
  }
  assert.equal(grandBossCount, 10);
  assert.equal(chapterBossCount, 20);
  assert.equal(miniBossCount, 30);
  assert.equal(getCampaignStageBlueprint(10, 30).globalNumber, 300);
  assert.equal(getCampaignStageBlueprint(10, 30).isRealmBoss, true);

  // Verify every single tier 1..10 produces full batches & non-zero telemetry
  const tStats = getExerciseTierStats('both');
  for (let t = 1; t <= 10; t += 1) {
    assert.ok((tStats[t] || 0) > 0, `Tier ${t} must have >0 vocabulary items`);
    const sample = getNextUniqueExerciseBatch({ mode: 'mcq', langFilter: 'both', tier: t, count: 6, sessionSalt: 500 + t });
    assert.equal(sample.length, 6, `Tier ${t} must return 6 exercises`);
  }

  // Strict stage locking verification across 300 stages
  const emptyProgress = { clearedStages: {} };
  assert.equal(isStageUnlocked(emptyProgress, 1, 1), true);
  assert.equal(isStageUnlocked(emptyProgress, 1, 2), false);
  assert.equal(isStageUnlocked(emptyProgress, 2, 1), false);
  assert.equal(isStageUnlocked(emptyProgress, 10, 30), false);

  const afterS1 = { clearedStages: { [makeStageKey(1, 1)]: { passed: true, stars: 3 } } };
  assert.equal(isStageUnlocked(afterS1, 1, 2), true);
  assert.equal(isStageUnlocked(afterS1, 1, 3), false);
  assert.equal(computeHighestUnlockedTier(afterS1.clearedStages), 1);

  const afterT1Boss = {
    clearedStages: {
      [makeStageKey(1, STAGES_PER_TIER)]: { passed: true, stars: 3 }
    }
  };
  assert.equal(isStageUnlocked(afterT1Boss, 2, 1), true);
  assert.equal(isStageUnlocked(afterT1Boss, 2, 2), false);
  assert.equal(computeHighestUnlockedTier(afterT1Boss.clearedStages), 2);

  // Backward compatibility: legacy users who already reached highestTier 3 keep T3_S1 unlocked
  const legacyUser = { highestTier: 3, clearedStages: { T1_S5: { passed: true } } };
  assert.equal(isStageUnlocked(legacyUser, 3, 1), true);
  assert.equal(isStageUnlocked(legacyUser, 3, 2), false);

  // Realm milestone chest telemetry
  const ms = getRealmMilestones(1, { T1_S1: { passed: true, stars: 3 }, T1_S30: { passed: true, stars: 2 } });
  assert.equal(ms.clearedCount, 2);
  assert.equal(ms.starsCount, 5);
  assert.equal(ms.bossDefeated, true);
});

test('SuperArenaEngine: playable 2D maze generator, pet evolution & 18 achievements', () => {
  for (const tier of [1, 4, 8]) {
    const maze = generatePlayableMaze(tier, 1, 777 + tier);
    assert.ok(maze.size >= 5 && maze.size % 2 === 1);
    assert.equal(maze.grid[maze.start.r][maze.start.c], 'S');
    assert.equal(maze.grid[maze.end.r][maze.end.c], 'E');
    assert.ok(maze.pathLength >= 5, `Maze must have a valid BFS path, got ${maze.pathLength}`);
    assert.ok(maze.gateCount >= 2, `Maze must contain >=2 locked puzzle gates, got ${maze.gateCount}`);
  }

  assert.equal(getPetEvolution(0).stage, 1);
  assert.equal(getPetEvolution(150).stage, 2);
  assert.equal(getPetEvolution(500).stage, 3);
  assert.equal(getPetEvolution(1200).stage, 4);
  assert.equal(getPetEvolution(2500).stage, 5);

  const achs = computeUnlockedAchievements({
    totalSolved: 60,
    totalCorrect: 55,
    bestStreak: 12,
    highestTier: 3,
    clearedStages: { T1_S1: { passed: true } },
    pet: { xp: 600 },
    garden: { harvestedTrees: 3 },
    games: { towerBestFloor: 10, mazesEscaped: 3, treasuresFound: 3 }
  });
  assert.equal(achs.length, ARENA_ACHIEVEMENTS.length);
  assert.ok(achs.filter((a) => a.unlocked).length >= 8);
});

test('SuperArena sync key, zero Vietnamese TTS, and SystemAdminDO multi-account leaderboard ranking', async () => {
  // 1. Verify ACCOUNT_SCOPED_KEYS includes kids_super_arena_state_v1
  const acctEngineSrc = fs.readFileSync(
    path.resolve('client/src/services/accountSessionEngine.js'),
    'utf8'
  );
  assert.ok(acctEngineSrc.includes("'kids_super_arena_state_v1'"));

  // 2. Verify ZERO Vietnamese TTS references in all Super Arena files
  const arenaFiles = [
    'client/src/services/superArenaEngine.js',
    'client/src/services/superArenaStorage.js',
    'client/src/constants/campaign300Blueprints.js',
    'client/src/components/Campaign300MapPanel.jsx',
    'client/src/components/HanziScratchPad.jsx',
    'client/src/components/SuperExerciseRunner.jsx',
    'client/src/services/gameLevelSystem.js',
    'client/src/services/dinoBossEngine.js',
    'client/src/components/SuperArenaLeaderboard.jsx',
    'client/src/components/SuperArenaPage.jsx',
    'client/src/components/games/GameStudioHud.jsx',
    'client/src/components/games/TowerArenaGame.jsx',
    'client/src/components/games/MazeArenaGame.jsx',
    'client/src/components/games/TreasureArenaGame.jsx',
    'client/src/components/games/PetSanctuaryGame.jsx',
    'client/src/components/games/KnowledgeGardenGame.jsx',
    'client/src/components/games/SuperBrainShowGame.jsx',
    'client/src/components/games/MonopolyArenaGame.jsx'
  ];
  for (const rel of arenaFiles) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(!src.includes('speakVietnamese'), `${rel} must not use speakVietnamese`);
    assert.ok(!src.includes("'vi-VN'"), `${rel} must not use vi-VN TTS`);
  }

  // 3. Verify SystemAdminDO multi-account arena leaderboard & sorting
  const { doInstance, ready } = createMockDO('ArenaAdmin!2026#88');
  await ready();

  const adminUser = doInstance.getAdminFullSnapshot().users[0];
  const s1 = await doInstance.saveUser({
    username: 'hocvien_alpha',
    displayName: 'Học Viên Alpha',
    role: 'student'
  }, 'Super Admin');
  assert.equal(s1.ok, true);

  const s2 = await doInstance.saveUser({
    username: 'hocvien_beta',
    displayName: 'Học Viên Beta',
    role: 'student'
  }, 'Super Admin');
  assert.equal(s2.ok, true);

  await doInstance.reportArenaStats(adminUser.id, {
    arenaXp: 1200,
    highestTier: 2,
    stagesCleared: 6,
    totalSolved: 50,
    totalCorrect: 45,
    bestStreak: 12,
    petName: 'Rồng Nhỏ',
    petStage: 3,
    petEmoji: '🦊',
    badgesCount: 5,
    rankTitle: 'Học Giả Song Ngữ'
  });
  await doInstance.reportArenaStats(s1.user.id, {
    arenaXp: 4500,
    highestTier: 5,
    stagesCleared: 22,
    totalSolved: 120,
    totalCorrect: 114,
    bestStreak: 25,
    petName: 'Kỳ Lân Sao',
    petStage: 4,
    petEmoji: '🦄',
    gardenTrees: 4,
    towerBestFloor: 10,
    mazesEscaped: 3,
    treasuresFound: 2,
    badgesCount: 11,
    rankTitle: 'Đại Cao Thủ Trí Tuệ'
  });
  await doInstance.reportArenaStats(s2.user.id, {
    arenaXp: 800,
    highestTier: 1,
    stagesCleared: 3,
    totalSolved: 20,
    totalCorrect: 20,
    bestStreak: 20,
    petName: 'Gà Bông',
    petStage: 2,
    petEmoji: '🐣',
    badgesCount: 3,
    rankTitle: 'Khởi Nguyên Tinh Tú'
  });

  const byXp = await doInstance.getArenaLeaderboard(s1.user.id, 'xp');
  assert.equal(byXp.ok, true);
  assert.equal(byXp.totalAccounts, 3);
  assert.equal(byXp.myRank, 1);
  assert.equal(byXp.entries[0].username, 'hocvien_alpha');
  assert.equal(byXp.entries[1].username, 'bao_nguyen');
  assert.equal(byXp.entries[2].username, 'hocvien_beta');
  assert.equal(byXp.entries[0].accuracyPct, 95);
  assert.equal(byXp.entries[0].towerBestFloor, 10);

  const byAcc = await doInstance.getArenaLeaderboard(s2.user.id, 'accuracy');
  assert.equal(byAcc.entries[0].username, 'hocvien_beta');
  assert.equal(byAcc.entries[0].accuracyPct, 100);
  assert.equal(byAcc.myRank, 1);
});

test('SuperArena V2 AAA mechanics: 10 guardians, 6 species, 6x5 island, BFS compass, flash memory & rich metadata', () => {
  assert.equal(TOWER_GUARDIANS.length, 10);
  assert.equal(TOWER_GUARDIANS[9].isBoss, true);
  assert.equal(TOWER_GUARDIANS[9].hp, 3);

  assert.equal(Object.keys(GARDEN_SPECIES).length, 6);
  for (const sp of Object.values(GARDEN_SPECIES)) {
    assert.equal(sp.stages.length, 4);
    assert.ok(sp.xpReward >= 100 && sp.coinReward >= 40);
  }
  assert.equal(GARDEN_WEATHERS.length, 3);
  assert.equal(PET_ACCESSORIES.length, 6);
  assert.equal(PET_FOODS.length, 6);
  assert.ok(PET_SPEECH_LINES.length >= 5);

  const maze = generatePlayableMaze(4, 1, 2026);
  const bfsPath = findShortestMazePath(maze.grid, maze.start, maze.end);
  assert.equal(bfsPath.length, maze.pathLength);

  const island = generateTreasureIsland(3, 999);
  assert.equal(island.cells.length, 30);
  assert.equal(island.cells.filter((c) => c.kind === 'key').length, 3);
  assert.equal(island.cells.filter((c) => c.kind === 'mythic').length, 1);
  assert.equal(island.cells.filter((c) => c.kind === 'trap').length, 3);
  assert.equal(island.cells.filter((c) => c.kind === 'shovel').length, 1);

  const flash = buildFlashMemoryRound(2, 'both', 4, 555);
  assert.equal(flash.length, 4);
  assert.equal(new Set(flash.map((f) => f.term)).size, 4);

  const tierStats = getExerciseTierStats('both');
  const sum = Object.values(tierStats).reduce((a, b) => a + b, 0);
  assert.equal(sum, 3000);

  const catBoth = buildModeCatalog('mcq', 'both');
  const variants = new Set(catBoth.slice(0, 20).map((s) => s.variant));
  assert.ok(variants.has(0) && variants.has(1), 'Bilingual catalog must alternate variants 0 & 1');
  const sample = buildExerciseFromSlot(catBoth[1], 'write_hanzi', 123);
  assert.ok(sample.letterHint && sample.structureTip && Array.isArray(sample.keywordChips));
});

test('SuperArena regression: ZERO [object Object], blank tiles, undefined, or dropped Hanzi across ALL 18,000+ slots (both/en/zh)', () => {
  for (const langFilter of ['both', 'en', 'zh']) {
    for (const modeId of ['mcq', 'scramble', 'translate', 'write_hanzi', 'vi_to_build', 'image_guess']) {
      const cat = buildModeCatalog(modeId, langFilter);
      for (let i = 0; i < cat.length; i += 1) {
        const ex = buildExerciseFromSlot(cat[i], modeId, 7);
        assert.ok(!String(ex.prompt).includes('[object Object]'), `Bad prompt at ${ex.exerciseId}`);
        assert.ok(!String(ex.answerDisplay).includes('[object Object]'), `Bad answerDisplay at ${ex.exerciseId}`);
        if (Array.isArray(ex.shuffledTiles)) {
          for (const t of ex.shuffledTiles) {
            assert.equal(typeof t.text, 'string', `Tile text must be string at ${ex.exerciseId}`);
            assert.ok(t.text.trim().length > 0, `Empty tile at ${ex.exerciseId}`);
            assert.ok(!t.text.includes('[object Object]'), `Found [object Object] tile at ${ex.exerciseId}`);
            assert.ok(!t.text.includes('undefined'), `Found undefined tile at ${ex.exerciseId}`);
          }
        }
        if (modeId === 'scramble' && ex.lang === 'zh') {
          const cleanExpected = String(ex.sentence || '').replace(/[，。！？、；：""''（）《》,.!?;:()…—\-\s]/g, '').trim();
          if (Array.from(cleanExpected).length >= 2) {
            assert.equal(
              ex.targetTokens.join(''),
              cleanExpected,
              `Dropped Hanzi in scramble at ${ex.exerciseId}: got "${ex.targetTokens.join('')}" vs "${cleanExpected}"`
            );
            assert.ok(ex.targetTokens.length <= 7, `Too many tiles (${ex.targetTokens.length}) at ${ex.exerciseId}`);
          }
        }
      }
    }
  }
});

test('SuperArena V3 Studio HUD invariants: all 7 games expose GameTopBar + rules, CSS has zero heavy blur or infinite loops', () => {
  const hudCss = fs
    .readFileSync(path.resolve('client/src/styles/superArenaHud.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!hudCss.includes('backdrop-filter'), 'superArenaHud.css must stay GPU-light without backdrop-filter');
  assert.ok(!hudCss.includes('infinite'), 'superArenaHud.css must not use infinite CSS animations');

  const gameFiles = [
    'client/src/components/games/TowerArenaGame.jsx',
    'client/src/components/games/MazeArenaGame.jsx',
    'client/src/components/games/TreasureArenaGame.jsx',
    'client/src/components/games/PetSanctuaryGame.jsx',
    'client/src/components/games/KnowledgeGardenGame.jsx',
    'client/src/components/games/SuperBrainShowGame.jsx',
    'client/src/components/games/MonopolyArenaGame.jsx'
  ];
  for (const rel of gameFiles) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(src.includes('<GameTopBar'), `${rel} must render unified GameTopBar`);
    assert.ok(src.includes('rules='), `${rel} must expose transparent rules & math logic`);
    assert.ok(!src.includes('backdrop-blur'), `${rel} must avoid backdrop-blur on game surfaces`);
  }
  const campSrc = fs.readFileSync(path.resolve('client/src/components/Campaign300MapPanel.jsx'), 'utf8');
  assert.ok(!campSrc.includes('backdrop-blur'), 'Campaign300MapPanel.jsx must stay 60 FPS without backdrop-blur');
});

test('Admin Arena Control: global unlock-all, per-user vault push, stage override matrix, privacy & leaderboard sync', async () => {
  // 1. Policy-aware isStageUnlocked & lockedStages precedence (10 Realms × 30 Stages)
  const empty = { clearedStages: {} };
  assert.equal(isStageUnlocked(empty, 10, 30, null), false);
  assert.equal(isStageUnlocked(empty, 10, 30, { unlockAllArenaStages: true }), true);
  assert.equal(isStageUnlocked(empty, 10, 30, { unlockAllArenaStages: true, lockedStages: ['T10_S30'] }), false);
  assert.equal(isStageUnlocked(empty, 3, 18, { unlockedMaxTier: 3 }), true);
  assert.equal(isStageUnlocked(empty, 4, 1, { unlockedMaxTier: 3 }), false);
  assert.equal(isStageUnlocked(empty, 9, 25, { unlockedStages: ['T9_S25'] }), true);

  const merged = getMergedArenaTiers({ tierOverrides: { '1': { name: 'Tùy Chỉnh T1', questionsPerStage: 9 } } });
  assert.equal(merged[0].name, 'Tùy Chỉnh T1');
  assert.equal(merged[0].questionsPerStage, 9);

  // 2. SystemAdminDO real SQLite execution
  const { doInstance, ready } = createMockDO('ArenaAdmin!2026#88');
  await ready();
  const s1 = await doInstance.saveUser({ username: 'vip_student', displayName: 'Học Viên VIP', role: 'student' }, 'Super Admin');
  const s2 = await doInstance.saveUser({ username: 'normal_student', displayName: 'Học Viên Thường', role: 'student' }, 'Super Admin');
  assert.equal(s1.ok, true);
  assert.equal(s2.ok, true);

  // Per-user unlock all (must NOT leak to public bootstrap or s2!)
  const uRes = await doInstance.adminUnlockAllContent({ targetId: s1.user.id, unlock: true }, 'Super Admin');
  assert.equal(uRes.ok, true);
  const pubBoot = doInstance.getPublicBootstrap();
  assert.equal(pubBoot.arenaConfig.unlockAllArenaStages, false);
  assert.equal(pubBoot.arenaConfig.userOverrides, undefined, 'userOverrides must never leak in public bootstrap');

  const pol1 = doInstance.getEffectiveArenaPolicyForUser(s1.user.id);
  const pol2 = doInstance.getEffectiveArenaPolicyForUser(s2.user.id);
  assert.equal(pol1.policy.unlockAllArenaStages, true);
  assert.equal(pol2.policy.unlockAllArenaStages, false);

  // Verify user_vault_state received both 300-stage arena state and 10-stage memory campaign unlock
  const vault1 = await doInstance.getUserVault(s1.user.id, 0);
  const arenaEntry = vault1.entries.find((e) => e.key === 'kids_super_arena_state_v1');
  const memEntry = vault1.entries.find((e) => e.key === 'kids_memory_campaign_v1');
  assert.ok(arenaEntry && JSON.parse(arenaEntry.value).highestTier === 10);
  assert.equal(Object.keys(JSON.parse(arenaEntry.value).clearedStages).length, 300);
  assert.ok(memEntry && JSON.parse(memEntry.value).unlockAll === true && JSON.parse(memEntry.value).unlockedStage === 10);

  // Admin direct edit of student XP/coins/pet/tier & leaderboard sync
  const editRes = await doInstance.adminEditUserArenaState(s1.user.id, {
    addXp: 750,
    addCoins: 400,
    unlockUpToTier: 6,
    petName: 'Rồng Admin',
    petXp: 2500
  }, 'Super Admin');
  assert.equal(editRes.ok, true);
  assert.equal(editRes.state.xp, 750);
  assert.equal(editRes.state.coins, 520);
  assert.equal(editRes.state.pet.name, 'Rồng Admin');
  const lb = await doInstance.getArenaLeaderboard(s1.user.id, 'xp');
  assert.equal(lb.entries[0].username, 'vip_student');
  assert.equal(lb.entries[0].arenaXp, 750);

  // Verify 300-stage stage key validation & high-stage leaderboard reporting (up to 300 / Tier 10)
  const cfgSave = doInstance.updateArenaAdminConfig({
    unlockedStages: ['T10_S30', 'T1_S15', 'T11_S1', 'T1_S31'],
    unlockedMaxTier: 10
  }, 'Super Admin');
  assert.deepEqual(cfgSave.arenaConfig.unlockedStages, ['T10_S30', 'T1_S15']);
  assert.equal(cfgSave.arenaConfig.unlockedMaxTier, 10);

  await doInstance.reportArenaStats(s2.user.id, {
    arenaXp: 9900,
    highestTier: 10,
    stagesCleared: 285,
    totalSolved: 500,
    totalCorrect: 480
  });
  const lbCheck = await doInstance.getArenaLeaderboard(s2.user.id, 'stages');
  const s2Entry = lbCheck.entries.find((e) => e.username === 'normal_student');
  assert.equal(s2Entry.highestTier, 10);
  assert.equal(s2Entry.stagesCleared, 285);

  // Global unlock-all & lock-back
  const gUnlock = await doInstance.adminUnlockAllContent({ targetId: 'global', unlock: true }, 'Super Admin');
  assert.equal(gUnlock.ok, true);
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.unlockAllArenaStages, true);
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.unlockAllMemoryStages, true);
  assert.equal(doInstance.getPublicBootstrap().levelOverrides.L6, true);

  const gLock = await doInstance.adminUnlockAllContent({ targetId: 'global', unlock: false }, 'Super Admin');
  assert.equal(gLock.ok, true);
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.unlockAllArenaStages, false);
  assert.equal(doInstance.getPublicBootstrap().levelOverrides.L6, false);
});

test('SuperArena V4.0 Kawaii Studio & Mobile Pro: wrong-book builder, daily missions/chest, water drops, CSS braces & Header dedup', async () => {
  // 1. Engine helpers
  assert.equal(PET_HABITATS.length, 4);
  assert.equal(DAILY_ARENA_MISSIONS.length, 3);
  assert.ok(PET_MOOD_CHEERS.correct.length >= 2 && PET_MOOD_CHEERS.combo.length >= 2);
  assert.equal(getComboMultiplierInfo(0).mult, 1);
  assert.equal(getComboMultiplierInfo(3).mult, 1.5);
  assert.equal(getComboMultiplierInfo(5).mult, 2);
  assert.equal(getComboMultiplierInfo(8).mult, 3);
  assert.equal(getComboMultiplierInfo(8).isFever, true);
  assert.ok(computeIqTitle(95).title.includes('Thiên Tài'));
  assert.ok(computeIqTitle(50).title.length > 0);

  // 2. Wrong-book batch builder
  assert.deepEqual(buildWrongBookBatch([], 5), []);
  const sampleBatch = getNextUniqueExerciseBatch({ mode: 'mcq', langFilter: 'both', tier: 1, count: 4, sessionSalt: 12 });
  const wbEntries = sampleBatch.map((ex, i) => ({
    uid: ex.uid, mode: ex.mode, lang: ex.lang, term: ex.term, meaning: ex.meaning, count: i + 1
  }));
  const wbBatch = buildWrongBookBatch(wbEntries, 4, 99);
  assert.equal(wbBatch.length, 4);
  assert.ok(wbBatch.every((e) => e.prompt && e.answerDisplay && e._wrongBookKey && !String(e.prompt).includes('[object Object]')));

  // 3. Storage V4.0 mechanics with isolated in-memory localStorage
  const store = new Map();
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); }
  };
  try {
    const storage = await import('../client/src/services/superArenaStorage.js');
    const initial = storage.getSuperArenaState();
    assert.equal(initial.garden.waterDrops, 3);
    assert.equal(initial.garden.plots[0].growth, 1);

    // Water drop grows plot 0 from 1 -> 2 and decrements waterDrops
    const wRes = storage.useGardenWaterDrop(0);
    assert.equal(wRes.ok, true);
    assert.equal(wRes.state.garden.plots[0].growth, 2);
    assert.equal(wRes.state.garden.waterDrops, 2);

    // Plant all empty fills remaining 11 plots
    const pRes = storage.plantAllEmptyGardenPlots('translate', 'Cây Dịch');
    assert.equal(pRes.planted, 11);
    assert.ok(pRes.state.garden.plots.every((p) => p.growth >= 1));

    // Grow plot 0 to ready and harvestAllReady
    storage.useGardenWaterDrop(0);
    storage.useGardenWaterDrop(0);
    const hRes = storage.harvestAllReadyGardenPlots({ xpMult: 1, starMult: 1 });
    assert.equal(hRes.count, 1);
    assert.ok(hRes.bonusXp > 0 && hRes.bonusCoins > 0);

    // Pet habitat switcher
    const habState = storage.setPetHabitat('sakura');
    assert.equal(habState.pet.habitat, 'sakura');

    // bonusCoins + dailyArena mission & chest progression
    const beforeCoins = storage.getSuperArenaState().coins;
    const ses = storage.recordArenaSessionResult({
      mode: 'mcq', gameId: 'tower', tier: 1, solved: 10, correct: 10, sessionBestStreak: 6, bonusCoins: 77
    });
    assert.ok(ses.coinsGain >= 77);
    assert.equal(ses.state.coins, beforeCoins + ses.coinsGain);
    assert.equal(ses.state.dailyArena.solvedToday, 10);
    assert.equal(ses.state.dailyArena.bestStreakToday, 6);
    assert.equal(ses.state.dailyArena.gamesCompletedToday, 1);

    // Chest locked until all 3 missions claimed
    assert.equal(storage.claimDailyArenaChest().ok, false);
    for (const m of DAILY_ARENA_MISSIONS) {
      assert.equal(storage.claimDailyArenaMission(m.id).ok, true);
    }
    const chestRes = storage.claimDailyArenaChest();
    assert.equal(chestRes.ok, true);
    assert.equal(chestRes.state.dailyArena.chestClaimed, true);
    assert.equal(storage.claimDailyArenaChest().ok, false);
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }

  // 4. CSS brace balance for index.css & softDaylightLayout.css (Soft Daylight Pearl invariant)
  for (const cssRel of ['client/src/index.css', 'client/src/styles/softDaylightLayout.css']) {
    const cssText = fs.readFileSync(path.resolve(cssRel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    let depth = 0;
    let minDepth = 0;
    for (const ch of cssText) {
      if (ch === '{') depth += 1;
      else if (ch === '}') { depth -= 1; if (depth < minDepth) minDepth = depth; }
    }
    assert.equal(minDepth, 0, `${cssRel} must not have unmatched closing brace`);
    assert.equal(depth, 0, `${cssRel} must have balanced braces (net depth=${depth})`);
  }
  const indexCssRaw = fs.readFileSync(path.resolve('client/src/index.css'), 'utf8');
  assert.ok(indexCssRaw.includes('softDaylightLayout.css') && indexCssRaw.includes('data-theme="daylight"'), 'Soft Daylight Pearl layout stylesheet must be wired in index.css');

  // 5. Header AppUpdateModal mounted only once (no duplicate inside audio popover)
  const headerSrc = fs.readFileSync(path.resolve('client/src/components/Header.jsx'), 'utf8');
  assert.equal((headerSrc.match(/<AppUpdateModal\b/g) || []).length, 1, 'Header.jsx must render AppUpdateModal exactly once');

  // 6. SuperArenaPage safeGameTier declared before launchMissedSubset dependency array (TDZ guard)
  const arenaPageSrc = fs.readFileSync(path.resolve('client/src/components/SuperArenaPage.jsx'), 'utf8');
  assert.ok(
    arenaPageSrc.indexOf('const safeGameTier =') < arenaPageSrc.indexOf('const launchMissedSubset ='),
    'safeGameTier must be declared before launchMissedSubset useCallback'
  );
});

test('SuperArena V5.0 Cờ Tỉ Phú 3D & 3D FX Engine: 28-tile board, 3,000 bank, rent/net-worth, storage, admin & CSS', async () => {
  // 1. 28-tile 8x8 perimeter board geometry & exact composition
  assert.equal(MONOPOLY_BOARD_TILES.length, 28);
  assert.equal(Object.keys(MONOPOLY_DISTRICTS).length, 8);
  assert.equal(MONOPOLY_RIVALS.length, 3);
  assert.equal(MONOPOLY_CARDS.length, 12);
  assert.equal(MONOPOLY_CARDS.filter((c) => c.deck === 'chance').length, 6);
  assert.equal(MONOPOLY_CARDS.filter((c) => c.deck === 'chest').length, 6);
  assert.equal(ARENA_ACHIEVEMENTS.length, 22);

  const coords = new Set();
  for (const t of MONOPOLY_BOARD_TILES) {
    assert.ok(t.r >= 0 && t.r <= 7 && t.c >= 0 && t.c <= 7, `Tile ${t.id} out of 8x8 bounds`);
    assert.ok(t.r === 0 || t.r === 7 || t.c === 0 || t.c === 7, `Tile ${t.id} must lie on 8x8 perimeter`);
    const ck = `${t.r},${t.c}`;
    assert.ok(!coords.has(ck), `Duplicate tile coordinate ${ck}`);
    coords.add(ck);
  }
  assert.equal(coords.size, 28);
  assert.equal(MONOPOLY_BOARD_TILES.filter((t) => ['go', 'island', 'park', 'portal'].includes(t.type)).length, 4);
  assert.equal(MONOPOLY_BOARD_TILES.filter((t) => t.type === 'property').length, 16);
  assert.equal(MONOPOLY_BOARD_TILES.filter((t) => t.type === 'obstacle').length, 4);
  assert.equal(MONOPOLY_BOARD_TILES.filter((t) => t.type === 'chance').length, 2);
  assert.equal(MONOPOLY_BOARD_TILES.filter((t) => t.type === 'chest').length, 2);

  // 2. Rent, district monopoly x2 & net worth math
  const tile1 = MONOPOLY_BOARD_TILES[1]; // rose, price 160, baseRent 45, buildCost 90
  const tile3 = MONOPOLY_BOARD_TILES[3]; // rose, price 190, baseRent 55, buildCost 100
  const partialOwn = { 1: { owner: 'player', level: 1 } };
  const fullOwn = { 1: { owner: 'player', level: 2 }, 3: { owner: 'player', level: 0 } };
  assert.equal(hasMonopolyDistrict(partialOwn, 'player', 'rose'), false);
  assert.equal(hasMonopolyDistrict(fullOwn, 'player', 'rose'), true);
  assert.equal(computeMonopolyRent(tile1, 0, false), tile1.baseRent);
  assert.equal(computeMonopolyRent(tile1, 2, false), Math.round(tile1.baseRent * 3.8));
  assert.equal(computeMonopolyRent(tile1, 2, true), Math.round(tile1.baseRent * 3.8) * 2);
  assert.equal(computeMonopolyRent(MONOPOLY_BOARD_TILES[0], 0, false), 0);
  assert.equal(
    computeMonopolyNetWorth(500, fullOwn, 'player'),
    500 + tile1.price + 2 * tile1.buildCost + tile3.price
  );

  // 3. Dedicated 3,000-slot unique bilingual Monopoly catalog (500 x 6 modes) across both/en/zh
  for (const langFilter of ['both', 'en', 'zh']) {
    const cat = buildMonopolyCatalog(langFilter);
    assert.equal(cat.length, 3000, `Monopoly catalog (${langFilter}) must be exact 3,000`);
    const keys = new Set();
    const byMode = {};
    for (const entry of cat) {
      assert.ok(!keys.has(entry.key), `Duplicate Monopoly key ${entry.key}`);
      keys.add(entry.key);
      byMode[entry.mode] = (byMode[entry.mode] || 0) + 1;
    }
    assert.equal(keys.size, 3000);
    for (const m of EXERCISE_MODES) {
      assert.equal(byMode[m.id], 500, `Expected 500 ${m.id} slots in Monopoly (${langFilter}), got ${byMode[m.id]}`);
    }
  }

  // 4. getNextMonopolyExercise avoids seenIds & never emits [object Object]
  const seen = [];
  for (let i = 0; i < 12; i += 1) {
    const mode = EXERCISE_MODES[i % EXERCISE_MODES.length].id;
    const ex = getNextMonopolyExercise({ preferredMode: mode, langFilter: 'both', tier: (i % 4) + 1, seenIds: seen, sessionSalt: 5000 + i });
    assert.ok(ex && ex.exerciseId && !seen.includes(ex.exerciseId), `Repeated Monopoly exercise ${ex?.exerciseId}`);
    assert.ok(ex.prompt && !String(ex.prompt).includes('[object Object]'));
    assert.ok(ex.answerDisplay && !String(ex.answerDisplay).includes('[object Object]'));
    seen.push(ex.exerciseId);
  }

  // 5. Monopoly achievements unlock (win >= 1, landmarks >= 3 boundary)
  const belowLmIds = new Set(
    computeUnlockedAchievements({ games: { monopolyWins: 1, monopolyLandmarks: 2 } })
      .filter((a) => a.unlocked)
      .map((a) => a.id)
  );
  assert.ok(belowLmIds.has('monopoly_win'), 'monopoly_win achievement must unlock at 1 win');
  assert.ok(!belowLmIds.has('monopoly_landmark'), 'monopoly_landmark must stay locked below 3 landmarks');
  const unlockedIds = new Set(
    computeUnlockedAchievements({ games: { monopolyWins: 1, monopolyLandmarks: 3 } })
      .filter((a) => a.unlocked)
      .map((a) => a.id)
  );
  assert.ok(unlockedIds.has('monopoly_landmark'), 'monopoly_landmark achievement must unlock at 3 landmarks');

  // 6. Storage persistence & 3,000-slot cap for seenByMode.monopoly
  const store = new Map();
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); }
  };
  try {
    const storage = await import('../client/src/services/superArenaStorage.js');
    const manyIds = Array.from({ length: 3050 }, (_, i) => `monopoly:mcq:en:${i}:v0`);
    const saved = storage.recordArenaSessionResult({
      mode: 'monopoly',
      gameId: 'monopoly',
      tier: 2,
      solved: 8,
      correct: 7,
      sessionBestStreak: 5,
      exerciseIds: manyIds,
      monopolyWon: true,
      monopolyWealth: 4320,
      monopolyLaps: 3,
      monopolyLandmarks: 2
    });
    assert.equal(saved.state.games.monopolyWins, 1);
    assert.equal(saved.state.games.monopolyBestWealth, 4320);
    assert.equal(saved.state.games.monopolyLaps, 3);
    assert.equal(saved.state.games.monopolyLandmarks, 2);
    assert.equal(saved.state.games.monopolySolved, 8);
    assert.equal(saved.state.seenByMode.monopoly.length, 3000);
    assert.equal(saved.state.seenByMode.monopoly[0], 'monopoly:mcq:en:50:v0');
    assert.equal(saved.state.seenByMode.monopoly[2999], 'monopoly:mcq:en:3049:v0');
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }

  // 7. Backend & store defaults include enabledGames.monopoly === true (and admin toggle persists)
  const { doInstance, ready } = createMockDO('ArenaAdmin!2026#88');
  await ready();
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.enabledGames.monopoly, true);
  doInstance.updateArenaAdminConfig({ enabledGames: { ...doInstance.getPublicBootstrap().arenaConfig.enabledGames, monopoly: false } }, 'Super Admin');
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.enabledGames.monopoly, false);
  await doInstance.adminUnlockAllContent({ targetId: 'global', unlock: true }, 'Super Admin');
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.enabledGames.monopoly, true);

  const storeSrc = fs.readFileSync(path.resolve('server/src/store.js'), 'utf8');
  assert.match(storeSrc, /enabledGames:\s*\{[^}]*monopoly:\s*true/);

  // 8. superArenaHud.css V5.0 3D classes, flat board hit-test safety, reduced-motion guard & balanced braces
  const hudRaw = fs.readFileSync(path.resolve('client/src/styles/superArenaHud.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(hudRaw.includes('.arena-dice-cube'));
  assert.ok(hudRaw.includes('.arena-board-3d-tilted'));
  assert.ok(hudRaw.includes('.arena-card-3d'));
  assert.ok(hudRaw.includes('.arena-pedestal-3d'));
  assert.ok(hudRaw.includes('.monopoly-board-frame'));
  assert.ok(hudRaw.includes('.monopoly-board-tilted'));
  assert.ok(hudRaw.includes('.monopoly-dice-tray'));
  assert.ok(hudRaw.includes('prefers-reduced-motion'));
  const boardPlaneBlock = hudRaw.match(/\.arena-board-3d-plane\s*\{[^}]*\}/)?.[0] || '';
  assert.ok(!boardPlaneBlock.includes('preserve-3d'), '.arena-board-3d-plane must use flat transform-style to avoid Chromium hit-test drops');
  let depth = 0;
  let minDepth = 0;
  for (const ch of hudRaw) {
    if (ch === '{') depth += 1;
    else if (ch === '}') { depth -= 1; if (depth < minDepth) minDepth = depth; }
  }
  assert.equal(minDepth, 0, 'superArenaHud.css must not have unmatched closing brace');
  assert.equal(depth, 0, `superArenaHud.css must have balanced braces (net depth=${depth})`);

  // 9. MonopolyArenaGame playability & modal-portal regression guards
  const monoSrc = fs.readFileSync(path.resolve('client/src/components/games/MonopolyArenaGame.jsx'), 'utf8');
  assert.ok(monoSrc.includes('createPortal'), 'MonopolyArenaGame must portal event modals to document.body');
  assert.ok(monoSrc.includes('turnPhaseRef'), 'MonopolyArenaGame must hold a synchronous turn/roll lock ref');
  assert.ok(monoSrc.includes('setIsRolling(true)'), 'MonopolyArenaGame must lock rolling state immediately before dice tumble');
  assert.ok(monoSrc.includes('activeExercises'), 'MonopolyArenaGame must memoize single-exercise array so parent re-renders never reset SuperExerciseRunner');
  assert.ok(!monoSrc.includes('exercises={['), 'MonopolyArenaGame must not pass a fresh inline exercises array literal');
  assert.ok(monoSrc.includes('z-[99980]'), 'MonopolyArenaGame modal must sit above Header and below GlobalAiCopilotDrawer (z-[99995])');
  assert.ok(!monoSrc.includes('backdrop-blur'), 'MonopolyArenaGame must stay free of backdrop-blur');
  assert.ok(!monoSrc.includes('speakVietnamese') && !monoSrc.includes("'vi-VN'"), 'MonopolyArenaGame must contain zero Vietnamese TTS');
  const setupIdx = monoSrc.indexOf("if (phase === 'setup')");
  assert.ok(setupIdx > 0, 'MonopolyArenaGame setup branch missing');
  const afterSetup = monoSrc.slice(setupIdx);
  assert.ok(
    !/\buse(State|Memo|Callback|Effect|Ref)\s*\(/.test(afterSetup),
    'MonopolyArenaGame must keep all React hooks strictly before any conditional return (prevent React #310)'
  );

  // 10. Grand 300-Tile World Board (10 Realms × 30 Tiles = 300 unique tiles) & Atlas View
  const grandMod = await import('../client/src/constants/monopolyGrand300Board.js');
  assert.equal(grandMod.MONOPOLY_GRAND_300_TILES.length, 300);
  assert.equal(grandMod.MONOPOLY_GRAND_REALMS.length, 10);
  assert.equal(Object.keys(grandMod.MONOPOLY_GRAND_DISTRICTS).length, 80);
  assert.equal(grandMod.MONOPOLY_GRAND_CARDS.length, 24);
  assert.equal(grandMod.MONOPOLY_GRAND_CARDS.filter((c) => c.deck === 'chance').length, 12);
  assert.equal(grandMod.MONOPOLY_GRAND_CARDS.filter((c) => c.deck === 'chest').length, 12);

  const gNames = new Set(grandMod.MONOPOLY_GRAND_300_TILES.map((t) => t.name));
  assert.equal(gNames.size, 300, 'All 300 Monopoly Grand tiles must have distinct names');

  const gCounts = {};
  for (const t of grandMod.MONOPOLY_GRAND_300_TILES) {
    gCounts[t.type] = (gCounts[t.type] || 0) + 1;
    assert.ok(t.r >= 0 && t.r <= 7 && t.c >= 0 && t.c <= 8, `Grand tile ${t.id} out of 9x8 bounds`);
    assert.ok(t.r === 0 || t.r === 7 || t.c === 0 || t.c === 8, `Grand tile ${t.id} must lie on 9x8 perimeter`);
    if (t.type === 'property') {
      assert.ok(Boolean(t.en && t.zh && t.pinyin && t.fact), `Property tile #${t.id} must have en, zh, pinyin, fact`);
    }
  }
  assert.deepEqual(gCounts, {
    go: 1,
    gate: 9,
    island: 10,
    park: 10,
    portal: 10,
    shrine: 10,
    station: 10,
    chance: 20,
    chest: 20,
    obstacle: 40,
    property: 160
  });

  // Every realm's 30 tiles must map cleanly to 30 distinct 9x8 perimeter cells
  for (const rm of grandMod.MONOPOLY_GRAND_REALMS) {
    const realmCoords = new Set(
      grandMod.MONOPOLY_GRAND_300_TILES.slice(rm.startId, rm.endId + 1).map((t) => `${t.r},${t.c}`)
    );
    assert.equal(realmCoords.size, 30, `Realm ${rm.id} must cover all 30 unique 9x8 perimeter cells`);
  }

  const atlasSrc = fs.readFileSync(path.resolve('client/src/components/games/MonopolyGrandAtlasView.jsx'), 'utf8');
  assert.ok(!atlasSrc.includes('backdrop-blur'), 'MonopolyGrandAtlasView must stay free of backdrop-blur');
  assert.ok(!atlasSrc.includes('speakVietnamese') && !atlasSrc.includes("'vi-VN'"), 'MonopolyGrandAtlasView must contain zero Vietnamese TTS');
  assert.ok(hudRaw.includes('.monopoly-grid-9x8') && hudRaw.includes('.monopoly-atlas-grid'));

  // 11. World 4×30 Nations Board (4 Rows × 30 Tiles = 120 Unique Country Tiles)
  const world120Mod = await import('../client/src/constants/monopolyWorld120Board.js');
  assert.equal(world120Mod.WORLD_120_ROWS_COUNT, 4);
  assert.equal(world120Mod.WORLD_120_PER_ROW, 30);
  assert.equal(world120Mod.MONOPOLY_WORLD_ROWS.length, 4);
  assert.equal(world120Mod.MONOPOLY_WORLD_120_TILES.length, 120);
  assert.equal(Object.keys(world120Mod.MONOPOLY_WORLD_120_DISTRICTS).length, 32);

  const countryNames = new Set(world120Mod.MONOPOLY_WORLD_120_TILES.map((t) => t.country));
  assert.equal(countryNames.size, 120, 'All 120 World 4×30 tiles must represent 120 distinct countries');
  const sqCoords = new Set();
  for (let row = 0; row < 4; row += 1) {
    const slice = world120Mod.MONOPOLY_WORLD_120_TILES.slice(row * 30, row * 30 + 30);
    assert.equal(slice.length, 30);
    const coords = new Set(slice.map((t) => `${t.r},${t.c}`));
    assert.equal(coords.size, 30, `World Row ${row + 1} must map cleanly to 30 unique 9×8 perimeter cells`);
    for (const t of slice) {
      assert.ok(
        t.sqR >= 0 && t.sqR <= 30 && t.sqC >= 0 && t.sqC <= 30 &&
          (t.sqR === 0 || t.sqR === 30 || t.sqC === 0 || t.sqC === 30),
        `World tile #${t.id} (${t.sqR},${t.sqC}) must lie on closed 31×31 square perimeter`
      );
      sqCoords.add(`${t.sqR},${t.sqC}`);
      assert.ok(
        t.flagEmoji && t.country && t.capital && t.continent && t.language && t.specialty && t.en && t.zh && t.pinyin,
        `World nation tile #${t.id} (${t.country}) missing country dossier fields`
      );
    }
  }
  assert.equal(sqCoords.size, 120, 'All 120 tiles must occupy 120 unique cells forming a closed 31×31 square loop');
  assert.ok(monoSrc.includes('world4x30') && monoSrc.includes('monopoly-grid-31x31') && monoSrc.includes('CountryMiniFlag'));
  assert.ok(hudRaw.includes('.monopoly-grid-31x31'));
  const flagSrc = fs.readFileSync(path.resolve('client/src/components/games/CountryMiniFlag.jsx'), 'utf8');
  assert.ok(!flagSrc.includes('backdrop-blur') && !flagSrc.includes('speakVietnamese'));

  // 12. +2,000 Curated Bilingual Academic Bank (Mẫu Giáo -> Tiến Sĩ • 250 × 8 Tiers)
  const acadMod = await import('../client/src/constants/bilingual2000ArenaBank.js');
  const engineMod = await import('../client/src/services/superArenaEngine.js');
  assert.equal(acadMod.ACADEMIC_LEVEL_LADDER.length, 8);
  assert.equal(acadMod.ACADEMIC_2000_PER_TIER, 250);
  assert.equal(acadMod.ACADEMIC_2000_TOTAL, 2000);
  const acadCat = acadMod.buildAcademic2000Catalog();
  assert.equal(acadCat.length, 2000);
  assert.equal(new Set(acadCat.map((e) => e.exerciseId)).size, 2000, 'All 2,000 academic exerciseIds must be unique');
  for (let lvl = 1; lvl <= 8; lvl += 1) {
    const tierSlice = acadCat.filter((e) => e.academicLevel === lvl);
    assert.equal(tierSlice.length, 250, `Academic tier ${lvl} must have exactly 250 exercises`);
    assert.equal(tierSlice.filter((e) => e.lang === 'en').length, 125);
    assert.equal(tierSlice.filter((e) => e.lang === 'zh').length, 125);
    const batch = engineMod.getNextAcademic2000Batch({ academicLevel: lvl, count: 6, sessionSalt: 500 + lvl });
    assert.equal(batch.length, 6);
    for (const ex of batch) {
      assert.ok(ex.exerciseId && ex.prompt && ex.badge, `Academic batch item in tier ${lvl} incomplete`);
    }
  }

  // 13. SuperArenaPage + Admin defaults parity for Academic 2000 & World 4×30
  const arenaPageSrc = fs.readFileSync(path.resolve('client/src/components/SuperArenaPage.jsx'), 'utf8');
  assert.ok(arenaPageSrc.includes('getNextAcademic2000Batch') && arenaPageSrc.includes('academicSummary'));
  const returnIdx = arenaPageSrc.indexOf('if (activeRunner)');
  if (returnIdx > 0) {
    assert.ok(!/\buse(State|Memo|Callback|Effect|Ref)\s*\(/.test(arenaPageSrc.slice(returnIdx)), 'SuperArenaPage hooks must precede returns');
  }
  const doSrc = fs.readFileSync(path.resolve('worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes("monopolyDefaultEdition: 'world4x30'") && doSrc.includes('enableAcademic2000: true'));

  // 14. Focus Board Mode, Zoom Controls, Dino Runner & Null-Safety Regression Invariants
  assert.ok(monoSrc.includes('focusBoardMode') && monoSrc.includes('boardZoomPct'));
  assert.ok(!monoSrc.includes('MONOPOLY_BOARD_TILES[targetId]') && !monoSrc.includes('MONOPOLY_BOARD_TILES[dest]'), 'Monopoly must resolve dynamic boardTiles instead of static 28-tile array');
  assert.ok(monoSrc.includes('drawnCard?.card') && monoSrc.includes('if (!dTile) return null;'), 'Monopoly modals must guard undefined card/tile cleanly');
  const dinoSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  assert.ok(dinoSrc.includes('DINO_UPGRADE_STORAGE_KEY') && dinoSrc.includes('SuperExerciseRunner'));
  assert.ok(dinoSrc.includes('solved: 1') && dinoSrc.includes('singleQuestionMode') && dinoSrc.includes('onStateUpdated?.(res)'), 'DinoRunner must pass solved: 1, singleQuestionMode, and full payload to onStateUpdated');
  assert.ok(!dinoSrc.includes('backdrop-blur'), 'DinoRunnerArenaGame must stay free of backdrop-blur');
  assert.ok(!dinoSrc.includes('speakVietnamese') && !dinoSrc.includes("'vi-VN'"), 'DinoRunnerArenaGame must contain zero Vietnamese TTS');
  assert.ok(arenaPageSrc.includes('DinoRunnerArenaGame') && arenaPageSrc.includes("activeGame === 'dino_runner'"));
  assert.ok(arenaPageSrc.includes('activeGameMeta?.name') && !arenaPageSrc.includes('activeGameMeta?.title'), 'SuperArenaPage active bar must read activeGameMeta?.name');
  assert.equal((arenaPageSrc.match(/ACADEMIC_2000_TOTAL\.toLocaleString\(\)/g) || []).length, 1, 'Academic 2000 bank should render once in Exercises tab');

  // 15. Semantic Accuracy, 3D Visuals, Color Orbs, Sentence Structure & Lang-Aware Game Labels
  const rubyEntry = VOCABULARY_DATABASE.find((w) => w.id === 'vocab-CLR-U01-W03');
  assert.equal(rubyEntry?.meaning, 'đỏ hồng ngọc');
  assert.ok(!/ngọc bích/i.test(rubyEntry?.meaning || ''), 'ruby must not say ngọc bích');
  assert.equal(VOCABULARY_DATABASE.find((w) => w.id === 'vocab-L1-U10-W99')?.type, 'Tính từ');
  assert.equal(VOCABULARY_DATABASE.find((w) => w.id === 'vocab-L1-U02-W11')?.type, 'Số từ');
  assert.equal(VOCABULARY_DATABASE.find((w) => w.id === 'vocab-L1-U09-W81')?.type, 'Động từ');

  for (const zhItem of CHINESE_DICTIONARY_DATABASE) {
    assert.ok(!/[()]/.test(zhItem.hanziClean || ''), `${zhItem.id} hanziClean must not keep parentheses`);
    assert.ok(zhItem.exampleZh && zhItem.exampleZh.includes(zhItem.hanziClean), `${zhItem.id} exampleZh must include ${zhItem.hanziClean}`);
  }

  const bank2000 = buildAcademic2000Catalog();
  assert.equal(bank2000.length, 2000);
  assert.equal(bank2000.filter((x) => x.lang === 'en' && x.item?.emoji === '📘').length, 0, 'No generic EN book fallback in 2000 bank');
  assert.equal(bank2000.filter((x) => x.lang === 'zh' && x.item?.sentence?.includes('我们在课堂上学习')).length, 0, 'No synthetic ZH fallback sentence');
  assert.equal(bank2000.filter((x) => x.lang === 'en' && x.item?.pos === 'word').length, 0, 'No generic word POS in 2000 bank');
  assert.equal(bank2000.filter((x) => x.lang === 'en' && /名词|动词|形容词/.test(x.item?.pos || '')).length, 0, 'No Chinese POS tag on English words');
  assert.equal(bank2000.filter((x) => x.mode === 'image_guess' && !hasAuthenticVisual(x.item)).length, 0, 'All image_guess slots must have authentic visuals');
  assert.equal(bank2000.filter((x) => x.mode === 'write_hanzi' && x.lang === 'zh' && /[A-Za-z0-9()\s\-/]/.test(x.item?.term || '')).length, 0, 'All ZH write_hanzi slots must be pure CJK');

  for (const lang of ['en', 'zh']) {
    for (const m of ['mcq', 'scramble', 'translate', 'vi_to_build', 'write_hanzi', 'image_guess']) {
      const qs = getNextUniqueExerciseBatch({ mode: m, langFilter: lang, tier: 1, count: 6, seenIds: [], sessionSalt: 404 });
      for (const q of qs) {
        if (q.interaction === 'image_choice') {
          assert.ok(hasAuthenticVisual(q), `image_choice ${lang}/${q.term} must have authentic visual or colorHex`);
        }
        if (q.options) {
          assert.equal(new Set(q.options.map((o) => o.label?.toLowerCase().trim())).size, q.options.length, `Distinct options required for ${q.term}`);
        }
      }
    }
    const acadSample = getNextAcademic2000Batch({ academicLevel: 1, langFilter: lang, count: 6 });
    for (const q of acadSample) {
      if (q.interaction === 'image_choice') assert.ok(hasAuthenticVisual(q));
      if (q.lang === 'en') assert.ok(!/名词|动词|形容词/.test(q.pos || ''));
    }
  }

  const runnerSrc = fs.readFileSync(path.resolve('client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  assert.ok(runnerSrc.includes('current.colorHex') && runnerSrc.includes('COLOR 3D'), 'SuperExerciseRunner must render glossy Color Orbs');
  assert.ok(runnerSrc.includes('current.lang === \'zh\' && current.strokes > 0'), 'Strokes badge must only show for Chinese');

  const towerSrc = fs.readFileSync(path.resolve('client/src/components/games/TowerArenaGame.jsx'), 'utf8');
  const petSrc = fs.readFileSync(path.resolve('client/src/components/games/PetSanctuaryGame.jsx'), 'utf8');
  const showSrc = fs.readFileSync(path.resolve('client/src/components/games/SuperBrainShowGame.jsx'), 'utf8');
  assert.ok(monoSrc.includes('getMonopolyModeLabels(langFilter)') && towerSrc.includes("langFilter === 'en' ? '✍️ Đánh Vần EN'"));
  assert.ok(petSrc.includes("langFilter === 'en' ? 'Lớp Đánh Vần Từ EN'") && showSrc.includes('getShowRounds(langFilter)'));
});
