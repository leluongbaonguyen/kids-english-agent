import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  HSK30_TOTAL_WORDS,
  HSK30_LEVEL_META,
  decodeMasteredBitset,
  encodeMasteredBitset,
  isWordMasteredBit,
  setWordMasteredBit,
  countMasteredInRange
} from '../client/src/services/hsk30VocabService.js';
import {
  HSK_CBT_TIER_BLUEPRINTS,
  classifyHsk79Band,
  evaluateCbtQuestion,
  computeCbtExamScore
} from '../client/src/constants/hskCbtBlueprints.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const hskDataDir = path.join(rootDir, 'client/public/data/hsk30');

test('HSK 1–9 official 2025–2026 shards contain exact 11,000 words, 3,088 chars, 100% VI + Hán–Việt', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'manifest.json'), 'utf8'));
  const chars = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'chars.json'), 'utf8'));
  const idx = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'search-index.json'), 'utf8'));

  assert.equal(manifest.totalWords, HSK30_TOTAL_WORDS);
  assert.equal(Object.keys(chars).length, 3088, 'Official CTI 2025 char list must have 3,088 chars');
  assert.equal(idx.length, 11000, 'Search index must match all 11,000 words');

  const expectedCounts = [300, 200, 500, 1000, 1600, 1800, 5600];
  let total = 0;
  const allWords = [];

  for (let i = 0; i < HSK30_LEVEL_META.length; i++) {
    const meta = HSK30_LEVEL_META[i];
    const shard = JSON.parse(fs.readFileSync(path.join(hskDataDir, meta.file), 'utf8'));
    assert.equal(shard.length, expectedCounts[i], `${meta.file} count mismatch`);
    total += shard.length;
    for (const w of shard) {
      assert.ok(w.n >= 1 && w.n <= 11000 && w.s && w.p, `Invalid entry #${w.n}`);
      assert.ok(w.vi && w.vi.trim().length > 0, `Missing VI meaning on #${w.n} (${w.s})`);
      assert.ok(w.hv && w.hv.trim().length > 0, `Missing Hán-Việt on #${w.n} (${w.s})`);
      assert.ok(w.st > 0, `Missing stroke count on #${w.n} (${w.s})`);
      allWords.push(w);
    }
  }
  assert.equal(total, 11000);

  // Verify homograph tone disambiguation (好 hǎo HẢO vs 好 hào HIẾU)
  const hao3 = allWords.find((w) => w.s === '好' && w.p === 'hǎo');
  const hao4 = allWords.find((w) => w.s === '好' && w.p === 'hào');
  assert.equal(hao3?.hv, 'HẢO');
  assert.equal(hao4?.hv, 'HIẾU');
});

test('Compact Base64 bitset tracks all 11,000 mastered words inside <= 1.85 KB payload', () => {
  let bytes = decodeMasteredBitset('');
  assert.equal(countMasteredInRange(bytes, 1, 11000), 0);

  for (const no of [1, 71, 300, 501, 2000, 5401, 10999, 11000]) {
    bytes = setWordMasteredBit(bytes, no, true);
  }
  const encoded = encodeMasteredBitset(bytes);
  assert.ok(encoded.length <= 1850, `Expected compact base64 <= 1850 chars, got ${encoded.length}`);

  const decoded = decodeMasteredBitset(encoded);
  assert.equal(countMasteredInRange(decoded, 1, 11000), 8);
  assert.ok(isWordMasteredBit(decoded, 1) && isWordMasteredBit(decoded, 11000));
  assert.ok(!isWordMasteredBit(decoded, 2) && !isWordMasteredBit(decoded, 500));
});

test('14 curated CBT mock exams span all 7 tiers (HSK 1–9) cleanly with valid answer keys', () => {
  const exams = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'cbt-exams.json'), 'utf8'));
  assert.equal(exams.length, 14);
  assert.equal(HSK_CBT_TIER_BLUEPRINTS.length, 7);

  const byLv = new Map();
  const qIds = new Set();
  const sortChars = (str) => Array.from(String(str).replace(/\s+/g, '')).sort().join('');

  for (const ex of exams) {
    byLv.set(ex.level, (byLv.get(ex.level) || 0) + 1);
    const skills = new Set();
    for (const q of ex.questions) {
      assert.ok(!qIds.has(q.id), `Duplicate qid ${q.id}`);
      qIds.add(q.id);
      skills.add(q.skill);
      if (q.type === 'word_order') {
        assert.equal(sortChars(q.correctAnswer), sortChars(q.tokens.join('')), `Bad tokens in ${q.id}`);
      }
      if (q.type === 'sentence_order') {
        assert.equal(q.correctOrder.split('').sort().join(''), 'ABC', `Bad order in ${q.id}`);
      }
    }
    if (ex.level === 7) {
      for (const sk of ['listening', 'reading', 'writing', 'translation', 'speaking']) {
        assert.ok(skills.has(sk), `${ex.id} missing skill ${sk}`);
      }
    }
  }

  for (let lv = 1; lv <= 7; lv++) {
    assert.equal(byLv.get(lv), 2, `Tier ${lv} must have 2 curated CBT flagship exams`);
  }
});

test('evaluateCbtQuestion, computeCbtExamScore & classifyHsk79Band grade all 8 question types accurately', () => {
  assert.equal(classifyHsk79Band(40).passed, false);
  assert.equal(classifyHsk79Band(55).band, 7);
  assert.equal(classifyHsk79Band(72).band, 8);
  assert.equal(classifyHsk79Band(88).band, 9);

  assert.equal(evaluateCbtQuestion({ type: 'error_spot', correctIndex: 2 }, 2).correct, true);
  assert.equal(evaluateCbtQuestion({ type: 'word_order', correctAnswer: '我们去北京' }, ['我们', '去北京']).correct, true);
  assert.equal(evaluateCbtQuestion({ type: 'sentence_order', correctOrder: 'BCA' }, ['B', 'C', 'A']).correct, true);
  assert.equal(evaluateCbtQuestion({ type: 'fill_input', correctAnswer: '学校', acceptedAnswers: ['学校', '學校'] }, ' 學校 ').correct, true);

  const wrEv = evaluateCbtQuestion({ type: 'writing', minChars: 8, requiredWords: ['坚持', '梦想'], targetLang: 'zh' }, '我要坚持自己的梦想，每天努力进步！');
  assert.ok(wrEv.ratio >= 0.8 && wrEv.correct);

  const mockExam = {
    level: 7,
    maxScore: 100,
    passScore: 55,
    questions: [
      { id: '1', skill: 'listening', type: 'mcq', correctIndex: 0 },
      { id: '2', skill: 'reading', type: 'sentence_order', correctOrder: 'BCA' },
      { id: '3', skill: 'writing', type: 'writing', minChars: 10, requiredWords: ['努力'], targetLang: 'zh' },
      { id: '4', skill: 'translation', type: 'translation', minChars: 6, requiredWords: ['hợp tác'], targetLang: 'vi' },
      { id: '5', skill: 'speaking', type: 'speaking' }
    ]
  };
  const summary = computeCbtExamScore(mockExam, {
    0: 0,
    1: ['B', 'C', 'A'],
    2: '只要每天努力学习并认真反思总结，成绩就一定会提高。',
    3: 'Hai bên thúc đẩy hợp tác toàn diện và bền vững lâu dài.',
    4: { recorded: true, pronunciation: 5, fluency: 5, content: 5 }
  });
  assert.ok(summary.totalScore >= 85 && summary.bandInfo?.band === 9 && summary.passed);
});

test('Lazy architecture, Vault sync keys, and UTF-8 integrity for HSK 1–9 CBT modules', () => {
  const acctSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  for (const k of ['kids_hsk30_vocab_mastered_v1', 'kids_hsk30_vocab_srs_v1', 'kids_hsk_cbt_history_v1', 'kids_hsk_wrong_book_v1']) {
    assert.ok(acctSrc.includes(k), `accountSessionEngine must isolate ${k}`);
  }

  for (const rel of [
    'client/src/services/hsk30VocabService.js',
    'client/src/services/hskCbtStorageService.js'
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('registerSubsystem(') && src.includes('onSleep:'), `${rel} must register lifecycle cache eviction`);
  }

  const mojiPattern = /\u00C3[\u0080-\u00BF]|\u00C4[\u0080-\u00BF]|\u00E1\u00BB[\u0080-\u00BF]|\u00F0\u0178|\uFFFD/;
  for (const rel of [
    'client/src/components/Hsk30VocabBankPanel.jsx',
    'client/src/components/HskExamSuite.jsx',
    'client/src/components/HskCbtQuestionBody.jsx',
    'client/src/components/ChineseDictionaryPage.jsx'
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(!mojiPattern.test(src), `${rel} contains mojibake`);
  }
});
