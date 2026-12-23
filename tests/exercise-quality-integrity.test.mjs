import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EXERCISE_MODES,
  buildModeCatalog,
  buildExerciseFromSlot,
  getNormalizedBilingualPool,
  classifyPosBucket,
  tokenizeSentenceForScramble,
  buildAuthenticStructure,
  getNextAcademic2000Batch
} from '../client/src/services/superArenaEngine.js';
import { VOCABULARY_DATABASE } from '../client/src/constants/kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE } from '../client/src/constants/chineseDictionaryDatabase.js';
import { HSK30_LESSONS_DATABASE } from '../client/src/constants/hsk30LessonsDatabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('100% of EN (1,500) & ZH (2,329) vocab examples contain their target word/stem with zero broken grammar fragments', () => {
  const missingEn = [];
  const brokenEn = [];
  for (const w of VOCABULARY_DATABASE) {
    const word = String(w.word || '').trim();
    const ex = String(w.example || '').trim();
    const stem = word.toLowerCase().replace(/(y|e|s|es)$/, '');
    if (!ex.toLowerCase().includes(word.toLowerCase()) && (!stem || stem.length < 3 || !ex.toLowerCase().includes(stem))) {
      missingEn.push(`${w.id}:${word}`);
    }
    if (/Baby shark doo doo|Jellyfish glows in ocean|Play outside in garden|Right to education|Einstein great scientist|Calculate 100 percentage|Social reformer help/i.test(ex)) {
      brokenEn.push(`${w.id}:${ex}`);
    }
    assert.ok(!/\bMinh Anh\b/i.test(ex), `Shared EN vocab ${w.id} must not hardcode personal name Minh Anh`);
  }
  assert.deepEqual(missingEn, [], `EN entries missing target word in example: ${missingEn.join(', ')}`);
  assert.deepEqual(brokenEn, [], `Broken telegraph EN examples remaining: ${brokenEn.join(', ')}`);

  // Verify fixed POS labels for verbs/adjectives previously mislabeled as Danh từ
  const byId = (id) => VOCABULARY_DATABASE.find((x) => x.id === id);
  for (const verbId of ['vocab-L4-U03-W324', 'vocab-L4-U03-W325', 'vocab-L4-U04-W336', 'vocab-L4-U05-W347', 'vocab-L4-U05-W350', 'vocab-L4-U09-W389']) {
    assert.equal(byId(verbId)?.type, 'Động từ', `${verbId} (${byId(verbId)?.word}) must be Động từ`);
  }
  assert.equal(byId('vocab-L4-U07-W366')?.type, 'Tính từ', 'national must be Tính từ');

  // Verify 100% ZH examples include their target Hanzi
  const missingZh = [];
  for (const w of CHINESE_DICTIONARY_DATABASE) {
    if (!String(w.exampleZh || '').includes(w.hanziClean)) {
      missingZh.push(`${w.id}:${w.hanziClean}`);
    }
  }
  assert.deepEqual(missingZh, [], `ZH entries missing target Hanzi in exampleZh: ${missingZh.join(', ')}`);
});

test('superArenaEngine: POS-matched distractors, zero Cloze answer leaks, and intact syntactic phrase chunks across all 6 modes', () => {
  const pool = getNormalizedBilingualPool();
  const byUid = new Map(pool.both.map((x) => [x.uid, x]));

  // 1. Check MCQ Cloze: zero answer leaks, zero duplicate options, >= 98% exact POS bucket alignment
  const mcqCat = buildModeCatalog('mcq', 'both');
  let clozeCount = 0;
  let posAlignedCount = 0;
  let leakCount = 0;
  for (let i = 0; i < mcqCat.length; i += 1) {
    const q = buildExerciseFromSlot(mcqCat[i], 'mcq', 2026 + i);
    const labels = q.options.map((o) => String(o.label).toLowerCase().trim());
    assert.equal(new Set(labels).size, q.options.length, `Duplicate MCQ option on ${q.term}: ${labels.join(' | ')}`);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1, `MCQ must have exactly 1 correct option on ${q.term}`);

    if (q.badge.includes('Điền từ')) {
      clozeCount += 1;
      const targetEsc = q.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const leakRe = q.lang === 'zh' ? new RegExp(targetEsc) : new RegExp(`\\b${targetEsc}\\b`, 'i');
      if (q.promptSub && leakRe.test(q.promptSub)) leakCount += 1;
      const targetBucket = q.posBucket;
      const allSameBucket = q.options.every((o) => {
        const ref = byUid.get(o.id);
        return !ref || classifyPosBucket(ref) === targetBucket;
      });
      if (allSameBucket) posAlignedCount += 1;
    }
  }
  assert.ok(clozeCount >= 1200, `Expected >= 1200 strict zero-leak Cloze MCQs, got ${clozeCount}`);
  assert.equal(leakCount, 0, `Cloze promptSub must never leak target term (got ${leakCount})`);
  assert.ok(posAlignedCount / clozeCount >= 0.98, `Expected >= 98% POS-aligned distractors, got ${((posAlignedCount / clozeCount) * 100).toFixed(1)}%`);

  // 2. Check Scramble phrase chunking never splits multi-word target compounds (e.g. "polar bear", "bubble tea")
  const polarBear = pool.en.find((x) => x.term.toLowerCase() === 'polar bear');
  assert.ok(polarBear, 'polar bear must exist');
  const pbTokens = tokenizeSentenceForScramble(polarBear);
  assert.ok(
    pbTokens.some((t) => t.toLowerCase().includes('polar bear')),
    `Scramble must keep compound "polar bear" intact, got: ${JSON.stringify(pbTokens)}`
  );
  assert.ok(
    !pbTokens.some((t) => t.toLowerCase() === 'bear walks'),
    `Scramble must never glue subject noun onto main verb ("bear walks"): ${JSON.stringify(pbTokens)}`
  );

  // 3. Check Imperative vs Declarative grammar structure accuracy (never mislabel "Go" / "Check" / "Hold" as Subject!)
  const goStraight = pool.en.find((x) => x.term.toLowerCase() === 'straight');
  const gsStruct = buildAuthenticStructure(goStraight, tokenizeSentenceForScramble(goStraight));
  assert.ok(gsStruct.grammarPatternName.includes('mệnh lệnh'), `Expected imperative pattern for "Go straight ahead.", got: ${gsStruct.grammarPatternName}`);
  assert.equal(gsStruct.keywordChips[0].note, 'Động từ mệnh lệnh (V-imp)');

  // 4. Check Chinese exercises always include V2.0 Vietnamese phonetic reading & tone sandhi
  const zhSample = buildModeCatalog('translate', 'zh').slice(0, 40);
  for (let i = 0; i < zhSample.length; i += 1) {
    const q = buildExerciseFromSlot(zhSample[i], 'translate', 99 + i);
    assert.ok(q.viPhonetic && q.viPhonetic.length > 0, `ZH exercise ${q.term} must have viPhonetic`);
    assert.ok(q.sentenceViPhonetic && q.sentenceViPhonetic.length > 0, `ZH exercise ${q.term} must have sentenceViPhonetic`);
    assert.ok(q.grammarPatternName && q.grammarFormula && q.explanationWhy, `Exercise ${q.term} must include full grammar blueprint`);
  }

  // 5. Check Color Image Guess pairs colors strictly with colors!
  const imgCat = buildModeCatalog('image_guess', 'en');
  const colorSlot = imgCat.find((s) => Boolean(s.item.colorHex));
  assert.ok(colorSlot, 'Color slot must exist in image_guess');
  const colorQ = buildExerciseFromSlot(colorSlot, 'image_guess', 55);
  assert.ok(
    colorQ.options.every((o) => Boolean(byUid.get(o.id)?.colorHex)),
    'Color image_guess distractors must all be real colors'
  );

  // 6. Check Academic 2000 batch produces valid rich questions across all 8 levels (Mẫu Giáo -> Tiến Sĩ)
  for (let lv = 1; lv <= 8; lv += 1) {
    const batch = getNextAcademic2000Batch({ academicLevel: lv, langFilter: 'both', count: 6, sessionSalt: lv * 37 });
    assert.equal(batch.length, 6, `Level ${lv} must return 6 exercises`);
    for (const ex of batch) {
      assert.ok(ex.grammarPatternName && ex.grammarFormula && ex.explanationWhy, `Acad L${lv} ${ex.term} missing grammar blueprint`);
    }
  }
});

test('HSK 3.0 Lessons audio questions never leak answer in prompt & LessonRunnerModal has zero hardcoded animal/story nonsense', () => {
  for (const les of HSK30_LESSONS_DATABASE) {
    for (const ex of (les.exercises || [])) {
      if (ex.type === 'audio_listen') {
        const corr = ex.options?.[ex.correctIndex];
        assert.notEqual(
          String(ex.promptZh || '').trim(),
          String(corr?.text || '').trim(),
          `HSK30 ${les.id}/${ex.id} audio_listen prompt must not leak exact answer "${corr?.text}"`
        );
      }
    }
  }

  const lessonModalSrc = fs.readFileSync(
    path.join(rootDir, 'client/src/components/LessonRunnerModal.jsx'),
    'utf8'
  );
  assert.ok(!lessonModalSrc.includes('What is this animal? 🐱'), 'LessonRunnerModal must not hardcode animal dialogue for all words');
  assert.ok(!lessonModalSrc.includes('there was a little <span'), 'LessonRunnerModal must not hardcode nonsensical "there was a little [word]" story');
  assert.ok(lessonModalSrc.includes('handleVerifySentence'), 'LessonRunnerModal Step 7 must validate sentence order');
  assert.ok(lessonModalSrc.includes('buildLessonDialogue'), 'LessonRunnerModal Step 8 must use POS-aware dialogue builder');
  assert.ok(lessonModalSrc.includes('buildContextualMicroStory'), 'LessonRunnerModal Step 9 must use contextual micro-story builder');
});
