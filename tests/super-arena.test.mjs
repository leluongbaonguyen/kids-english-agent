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
  STAGES_PER_TIER,
  TOTAL_STAGES,
  ARENA_TIERS,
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
  generatePlayableMaze,
  findShortestMazePath,
  generateTreasureIsland,
  buildFlashMemoryRound,
  makeStageKey,
  isStageUnlocked,
  getMergedArenaTiers,
  computeHighestUnlockedTier,
  computeUnlockedAchievements
} = await import('../client/src/services/superArenaEngine.js');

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
    storage: { sql, setAlarm: async () => {}, getAlarm: async () => null },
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
  assert.equal(ARENA_TIERS.length, 8);
  assert.equal(EXERCISE_MODES.length, 6);
  assert.equal(BRAIN_GAMES.length, 6);
  assert.equal(PET_EVOLUTIONS.length, 5);
  assert.equal(TOTAL_STAGES, 40);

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

test('SuperArenaEngine: non-repeating sessions across consecutive rounds & strict 40-stage locks', () => {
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

  // Strict stage locking verification
  const emptyProgress = { clearedStages: {} };
  assert.equal(isStageUnlocked(emptyProgress, 1, 1), true);
  assert.equal(isStageUnlocked(emptyProgress, 1, 2), false);
  assert.equal(isStageUnlocked(emptyProgress, 2, 1), false);
  assert.equal(isStageUnlocked(emptyProgress, 8, 5), false);

  const afterS1 = { clearedStages: { [makeStageKey(1, 1)]: { passed: true, stars: 3 } } };
  assert.equal(isStageUnlocked(afterS1, 1, 2), true);
  assert.equal(isStageUnlocked(afterS1, 1, 3), false);
  assert.equal(computeHighestUnlockedTier(afterS1.clearedStages), 1);

  const afterT1Boss = {
    clearedStages: {
      [makeStageKey(1, 1)]: { passed: true },
      [makeStageKey(1, 2)]: { passed: true },
      [makeStageKey(1, 3)]: { passed: true },
      [makeStageKey(1, 4)]: { passed: true },
      [makeStageKey(1, STAGES_PER_TIER)]: { passed: true }
    }
  };
  assert.equal(isStageUnlocked(afterT1Boss, 2, 1), true);
  assert.equal(isStageUnlocked(afterT1Boss, 2, 2), false);
  assert.equal(computeHighestUnlockedTier(afterT1Boss.clearedStages), 2);
});

test('SuperArenaEngine: playable 2D maze generator, pet evolution & 16 achievements', () => {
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
    'client/src/components/HanziScratchPad.jsx',
    'client/src/components/SuperExerciseRunner.jsx',
    'client/src/components/SuperBrainGames.jsx',
    'client/src/components/SuperArenaLeaderboard.jsx',
    'client/src/components/SuperArenaPage.jsx',
    'client/src/components/games/GameStudioHud.jsx',
    'client/src/components/games/TowerArenaGame.jsx',
    'client/src/components/games/MazeArenaGame.jsx',
    'client/src/components/games/TreasureArenaGame.jsx',
    'client/src/components/games/PetSanctuaryGame.jsx',
    'client/src/components/games/KnowledgeGardenGame.jsx',
    'client/src/components/games/SuperBrainShowGame.jsx'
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

test('SuperArena V3 Studio HUD invariants: all 6 games expose GameTopBar + rules, CSS has zero heavy blur or infinite loops', () => {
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
    'client/src/components/games/SuperBrainShowGame.jsx'
  ];
  for (const rel of gameFiles) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(src.includes('<GameTopBar'), `${rel} must render unified GameTopBar`);
    assert.ok(src.includes('rules='), `${rel} must expose transparent rules & math logic`);
    assert.ok(!src.includes('backdrop-blur'), `${rel} must avoid backdrop-blur on game surfaces`);
  }
});

test('Admin Arena Control: global unlock-all, per-user vault push, stage override matrix, privacy & leaderboard sync', async () => {
  // 1. Policy-aware isStageUnlocked & lockedStages precedence
  const empty = { clearedStages: {} };
  assert.equal(isStageUnlocked(empty, 8, 5, null), false);
  assert.equal(isStageUnlocked(empty, 8, 5, { unlockAllArenaStages: true }), true);
  assert.equal(isStageUnlocked(empty, 8, 5, { unlockAllArenaStages: true, lockedStages: ['T8_S5'] }), false);
  assert.equal(isStageUnlocked(empty, 3, 2, { unlockedMaxTier: 3 }), true);
  assert.equal(isStageUnlocked(empty, 4, 1, { unlockedMaxTier: 3 }), false);
  assert.equal(isStageUnlocked(empty, 5, 3, { unlockedStages: ['T5_S3'] }), true);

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

  // Verify user_vault_state received both 40-stage arena state and 10-stage memory campaign unlock
  const vault1 = await doInstance.getUserVault(s1.user.id, 0);
  const arenaEntry = vault1.entries.find((e) => e.key === 'kids_super_arena_state_v1');
  const memEntry = vault1.entries.find((e) => e.key === 'kids_memory_campaign_v1');
  assert.ok(arenaEntry && JSON.parse(arenaEntry.value).highestTier === 8);
  assert.equal(Object.keys(JSON.parse(arenaEntry.value).clearedStages).length, 40);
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
