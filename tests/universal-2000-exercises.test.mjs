import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  UNIVERSAL_2000_TOTAL,
  UNIVERSAL_2000_PER_BUCKET,
  UNIVERSAL_2000_BUCKETS,
  getUniversal2000Catalog,
  getUniversal2000BucketEntries,
  getUniversal2000Summary,
  buildUniversalExercise,
  getUniversal2000Batch,
  getUniversalTheoryQuizItems,
  getUniversalCoStudyQuizPool,
  getUniversalReflexQuizCards,
  getUniversalHskAcademicExercises
} from '../client/src/constants/universal2000ExerciseBank.js';

import {
  getNextUniqueExerciseBatch,
  getNextMonopolyExercise
} from '../client/src/services/superArenaEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('Universal +2,000 Exercise Bank: exact 2,000 unique exercises evenly split 20 buckets x 100 (1,000 EN + 1,000 ZH; 1,000 Daily + 1,000 Academic)', () => {
  assert.equal(UNIVERSAL_2000_TOTAL, 2000);
  assert.equal(UNIVERSAL_2000_PER_BUCKET, 100);
  assert.equal(UNIVERSAL_2000_BUCKETS.length, 20);

  const catalog = getUniversal2000Catalog();
  assert.equal(catalog.length, 2000, `Expected exact 2,000 exercises, got ${catalog.length}`);

  const idSet = new Set();
  const sentenceSet = new Set();
  for (const e of catalog) {
    assert.ok(!idSet.has(e.exerciseId), `Duplicate exerciseId: ${e.exerciseId}`);
    idSet.add(e.exerciseId);
    const normSent = e.lang === 'en' ? e.sentence.toLowerCase() : e.sentence;
    assert.ok(!sentenceSet.has(normSent), `Duplicate sentence: ${e.sentence}`);
    sentenceSet.add(normSent);
  }
  assert.equal(idSet.size, 2000);
  assert.equal(sentenceSet.size, 2000);

  const summary = getUniversal2000Summary([]);
  assert.equal(summary.total, 2000);
  assert.equal(summary.enCount, 1000, 'Must have exact 1,000 EN exercises');
  assert.equal(summary.zhCount, 1000, 'Must have exact 1,000 ZH exercises');
  assert.equal(summary.dailyCount, 1000, 'Must have exact 1,000 Daily Communication exercises');
  assert.equal(summary.academicCount, 1000, 'Must have exact 1,000 Academic Discourse exercises');

  assert.equal(summary.byGroup.mode.length, 6, '6 Exercise Mode buckets');
  assert.equal(summary.byGroup.game.length, 8, '8 Super 3D Game buckets');
  assert.equal(summary.byGroup.hub.length, 6, '6 Academic/Campaign/P2P/Reflex/HSK Hub buckets');

  for (const b of summary.byBucket) {
    assert.equal(b.total, 100, `Bucket ${b.id} must have exact 100 exercises`);
    assert.equal(b.dailyCount, 50, `Bucket ${b.id} must have exact 50 daily communication exercises`);
    assert.equal(b.academicCount, 50, `Bucket ${b.id} must have exact 50 academic exercises`);
    if (b.langScope === 'both') {
      assert.equal(b.enCount, 50, `Bilingual bucket ${b.id} must have exact 50 EN`);
      assert.equal(b.zhCount, 50, `Bilingual bucket ${b.id} must have exact 50 ZH`);
    } else if (b.langScope === 'en') {
      assert.equal(b.enCount, 100, `EN bucket ${b.id} must have exact 100 EN`);
      assert.equal(b.zhCount, 0);
    } else {
      assert.equal(b.zhCount, 100, `ZH bucket ${b.id} must have exact 100 ZH`);
      assert.equal(b.enCount, 0);
    }
    assert.equal(getUniversal2000BucketEntries(b.id).length, 100);
  }
});

test('Universal +2,000 Exercise Bank: 100% structural, semantic, phonetic, and zero-leak quality across all 2,000 items in all 6 modes', () => {
  const catalog = getUniversal2000Catalog();
  const modes = ['mcq', 'translate', 'scramble', 'vi_to_build', 'write_hanzi', 'image_guess'];
  const badPattern = /\uFFFD|\bundefined\b|\bNaN\b|\[object Object\]/;

  for (let i = 0; i < catalog.length; i += 1) {
    const entry = catalog[i];
    // Core linguistic integrity on every single one of 2,000 entries
    assert.ok(entry.sentence.includes(entry.term), `${entry.exerciseId}: term "${entry.term}" missing in "${entry.sentence}"`);
    assert.ok(entry.chunks.length >= 2, `${entry.exerciseId}: must have >= 2 syntactic chunks`);
    assert.ok(entry.grammarPatternName && entry.grammarFormula && entry.structureTip, `${entry.exerciseId}: missing grammar metadata`);
    assert.ok(entry.semanticNuance && entry.communicativeContext && entry.microNote, `${entry.exerciseId}: missing semantic/pragmatic metadata`);
    assert.ok(entry.meaning && entry.sentenceVi && entry.cefr, `${entry.exerciseId}: missing meaning/translation/CEFR`);
    assert.ok(!badPattern.test(entry.sentence) && !badPattern.test(entry.sentenceVi), `${entry.exerciseId}: corrupted text`);

    if (entry.lang === 'zh') {
      assert.ok(entry.phonetic && entry.sentencePhonetic, `${entry.exerciseId}: missing ZH Pinyin`);
      assert.ok(entry.viPhonetic && entry.sentenceViPhonetic, `${entry.exerciseId}: missing ZH V2.0 Vietnamese reading`);
      assert.ok(entry.hanViet, `${entry.exerciseId}: missing Han-Viet`);
      assert.match(entry.writeTerm, /^[\u4e00-\u9fff]{1,6}$/, `${entry.exerciseId}: writeTerm must be pure CJK`);
    } else {
      assert.ok(entry.phonetic, `${entry.exerciseId}: missing EN IPA`);
      assert.match(entry.writeTerm, /^[A-Za-z-]+$/, `${entry.exerciseId}: EN writeTerm must be clean spelling`);
    }

    // Build and verify interactive runner payload
    const m = modes[i % modes.length];
    const built = buildUniversalExercise(entry, m, 2026 + i);
    assert.equal(built.exerciseId, entry.exerciseId);
    assert.ok(built.explanationWhy && built.explanationWhy.length > 20);

    if (built.interaction === 'choice' || built.interaction === 'image_choice') {
      assert.equal(built.options.length, 4, `${entry.exerciseId} (${m}) must have 4 options`);
      assert.equal(built.options.filter((o) => o.isCorrect).length, 1, `${entry.exerciseId} (${m}) must have exact 1 correct option`);
      const labels = new Set(built.options.map((o) => o.label.trim().toLowerCase()));
      assert.equal(labels.size, 4, `${entry.exerciseId} (${m}) has duplicate option labels`);
      if (m === 'mcq') {
        assert.ok(built.prompt.includes('_____'), `${entry.exerciseId}: MCQ prompt must mask answer with _____`);
      }
    } else if (built.interaction === 'tile_order') {
      assert.ok(built.targetTokens.length >= 2, `${entry.exerciseId} (${m}) must have >= 2 target tokens`);
      assert.ok(built.shuffledTiles.length >= built.targetTokens.length);
    } else if (built.interaction === 'write_construct') {
      assert.ok(built.expectedText && built.expectedText.length >= 1);
      assert.ok(built.shuffledTiles.length >= Array.from(built.expectedText).length);
    }
  }
});

test('Universal +2,000 Consumer Adapters & Engine Blending: zero overlap across sessions and valid payloads', () => {
  // 1. Theory Quiz Adapters (100 EN + 100 ZH)
  const enTheory = getUniversalTheoryQuizItems('en');
  const zhTheory = getUniversalTheoryQuizItems('zh');
  assert.equal(enTheory.length, 100);
  assert.equal(zhTheory.length, 100);
  for (const q of [...enTheory, ...zhTheory]) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.answer), `Theory quiz ${q.id} answer missing from options`);
    assert.ok(q.explain.length > 30);
  }

  // 2. Co-Study P2P Adapter
  const p2p = getUniversalCoStudyQuizPool('both', 20, 777);
  assert.equal(p2p.length, 20);
  assert.ok(p2p.some((q) => q.lang === 'en') && p2p.some((q) => q.lang === 'zh'));
  for (const q of p2p) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }

  // 3. Reflex Quiz Adapter (100 EN)
  const reflex = getUniversalReflexQuizCards();
  assert.equal(reflex.length, 100);
  for (const c of reflex) {
    assert.ok(c.word && c.meaning && c.sentence && c.sentenceVi && c.customDistractors.length === 3);
  }

  // 4. HSK Academic Adapter (100 ZH)
  const hsk = getUniversalHskAcademicExercises('all', 100, 999);
  assert.equal(hsk.length, 100);
  assert.equal(hsk.filter((x) => x.register === 'daily_comm').length, 50);
  assert.equal(hsk.filter((x) => x.register === 'academic').length, 50);

  // 5. Engine blending in getNextUniqueExerciseBatch & getNextMonopolyExercise
  const batch1 = getNextUniqueExerciseBatch({
    mode: 'mcq',
    langFilter: 'both',
    tier: 3,
    count: 10,
    seenIds: [],
    sessionSalt: 5001,
    sourceBucket: 'mode_mcq'
  });
  assert.equal(batch1.length, 10);
  assert.ok(batch1.some((e) => e.isUniversal2000), 'mode_mcq batch must include Universal +2,000 exercises');

  const ids1 = batch1.map((e) => e.exerciseId);
  const batch2 = getNextUniqueExerciseBatch({
    mode: 'mcq',
    langFilter: 'both',
    tier: 3,
    count: 10,
    seenIds: ids1,
    sessionSalt: 5002,
    sourceBucket: 'mode_mcq'
  });
  assert.equal(batch2.filter((e) => ids1.includes(e.exerciseId)).length, 0, 'Consecutive batches must have zero overlap');

  let sawUniversalMonopoly = false;
  for (let s = 1; s <= 12; s += 1) {
    const ex = getNextMonopolyExercise({ preferredMode: 'mcq', langFilter: 'both', tier: 4, seenIds: [], sessionSalt: s * 17 });
    if (ex?.isUniversal2000 && ex.bucketId === 'game_monopoly') sawUniversalMonopoly = true;
  }
  assert.ok(sawUniversalMonopoly, 'Monopoly engine must draw from dedicated game_monopoly slice');

  // 6. Direct Universal batch register filter
  const acadOnly = getUniversal2000Batch({ bucketId: 'all', registerFilter: 'academic', count: 20, sessionSalt: 1234 });
  assert.equal(acadOnly.length, 20);
  assert.ok(acadOnly.every((e) => e.register === 'academic'));
});

test('Full System Wiring: all 8 games, 6 modes, Campaign 300, Theory Labs, P2P, Reflex Quiz, HSK Review & Runner display universal2000', () => {
  const gameChecks = [
    ['client/src/components/games/TowerArenaGame.jsx', "sourceBucket: 'game_tower'"],
    ['client/src/components/games/MazeArenaGame.jsx', "sourceBucket: 'game_maze'"],
    ['client/src/components/games/TreasureArenaGame.jsx', "sourceBucket: 'game_treasure'"],
    ['client/src/components/games/PetSanctuaryGame.jsx', "sourceBucket: 'game_pet'"],
    ['client/src/components/games/KnowledgeGardenGame.jsx', "sourceBucket: 'game_garden'"],
    ['client/src/components/games/SuperBrainShowGame.jsx', "sourceBucket: 'game_brain_sprint'"],
    ['client/src/components/games/MonopolyArenaGame.jsx', "sourceBucket: 'game_monopoly'"],
    ['client/src/components/games/DinoRunnerArenaGame.jsx', "sourceBucket: 'game_dino_runner'"]
  ];
  for (const [rel, needle] of gameChecks) {
    const src = read(rel);
    assert.ok(src.includes(needle), `${rel} must wire ${needle}`);
  }

  const arenaSrc = read('client/src/components/SuperArenaPage.jsx');
  assert.ok(arenaSrc.includes("sourceBucket: 'campaign_300'"), 'SuperArenaPage must wire campaign_300');
  assert.ok(arenaSrc.includes('sourceBucket: `mode_${modeObj.id}`'), 'SuperArenaPage must wire all 6 exercise mode buckets');
  assert.ok(arenaSrc.includes('data-universal-2000-panel="true"'), 'SuperArenaPage must render Universal +2,000 launcher panel');

  const runnerSrc = read('client/src/components/SuperExerciseRunner.jsx');
  assert.ok(runnerSrc.includes('current.semanticNuance') && runnerSrc.includes('current.communicativeContext') && runnerSrc.includes('current.registerLabel'));

  const enTheorySrc = read('client/src/components/EnglishTheoryMasterPage.jsx');
  assert.ok(enTheorySrc.includes("getUniversalTheoryQuizItems('en')"));

  const zhTheorySrc = read('client/src/components/ChineseTheoryMasterPage.jsx');
  assert.ok(zhTheorySrc.includes("getUniversalTheoryQuizItems('zh')"));

  const coStudySrc = read('client/src/components/CoStudyMultiplayerHub.jsx');
  assert.ok(coStudySrc.includes('getUniversalCoStudyQuizPool'));

  const dashSrc = read('client/src/components/KidsEnglishDashboard.jsx');
  assert.ok(dashSrc.includes("import('../constants/universal2000ExerciseBank.js')") && dashSrc.includes('getUniversalReflexQuizCards'));

  const hskSrc = read('client/src/components/Hsk30DailyReviewPanel.jsx');
  assert.ok(hskSrc.includes('getUniversalHskAcademicExercises'));

  const viteSrc = read('client/vite.config.js');
  assert.ok(viteSrc.includes("return 'universal-2000-bank'"), 'vite.config.js must split universal2000 into its own dedicated chunk');
});
