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

test('HSK 1–9 deduplicated database has exact 10,896 unique words (0 duplicates), 200 lessons, 100% icons, VI meanings & phonetics', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'manifest.json'), 'utf8'));
  const chars = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'chars.json'), 'utf8'));
  const idx = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'search-index.json'), 'utf8'));
  const lessons200 = JSON.parse(fs.readFileSync(path.join(hskDataDir, 'lessons-200.json'), 'utf8'));
  const publicDir = path.join(rootDir, 'client/public');

  assert.equal(HSK30_TOTAL_WORDS, 10896);
  assert.equal(manifest.totalWords, HSK30_TOTAL_WORDS);
  assert.equal(manifest.duplicatesRemoved, 104);
  assert.equal(Object.keys(chars).length, 3088, 'Official CTI 2025 char list must have 3,088 chars');
  assert.equal(idx.length, HSK30_TOTAL_WORDS, 'Search index must match all 10,896 deduplicated words');
  assert.equal(lessons200.length, 200, 'Must include all 200 lessons with Luyện đọc from source docx');

  for (const les of lessons200) {
    assert.ok(les.lesson >= 1 && les.lesson <= 200 && les.zh && les.py && les.vp && les.vi, `Incomplete lesson ${les.lesson}`);
    assert.ok(Array.isArray(les.nos) && les.nos.length >= 1, `Lesson ${les.lesson} must map to deduplicated words`);
  }

  const expectedCounts = [300, 197, 491, 990, 1579, 1777, 5562];
  let total = 0;
  const allWords = [];
  const seenHanzi = new Set();
  const checkedIcons = new Set();

  for (let i = 0; i < HSK30_LEVEL_META.length; i++) {
    const meta = HSK30_LEVEL_META[i];
    const shard = JSON.parse(fs.readFileSync(path.join(hskDataDir, meta.file), 'utf8'));
    assert.equal(shard.length, expectedCounts[i], `${meta.file} count mismatch`);
    total += shard.length;
    for (const w of shard) {
      assert.ok(w.n >= 1 && w.n <= HSK30_TOTAL_WORDS && w.s && w.p, `Invalid entry #${w.n}`);
      assert.ok(!seenHanzi.has(w.s), `Duplicate Hanzi found in HSK 1-9 DB: "${w.s}" (#${w.n})`);
      seenHanzi.add(w.s);
      assert.ok(w.vi && w.vi.trim().length > 0, `Missing VI meaning on #${w.n} (${w.s})`);
      assert.ok(
        !/biến thể|\[|\]|CL:|xem\s+[\u4e00-\u9fff]/.test(w.vi),
        `Raw CC-CEDICT artifact leaked into vi on #${w.n} (${w.s}): "${w.vi}"`
      );
      assert.ok(w.hv && w.hv.trim().length > 0, `Missing Hán-Việt on #${w.n} (${w.s})`);
      assert.ok(w.vp && w.vp.trim().length > 0, `Missing Vietnamese phonetic vp on #${w.n} (${w.s})`);
      assert.ok(!/[āēīōūǖǎěǐǒǔǚ]/.test(w.vp), `Raw Pinyin diacritic leaked into vp on #${w.n} (${w.s}): "${w.vp}"`);
      assert.ok(w.ic && w.ic.startsWith('/images/'), `Missing icon on #${w.n} (${w.s})`);
      if (!checkedIcons.has(w.ic)) {
        const rel = w.ic.replace(/^\//, '').replace(/\//g, path.sep);
        assert.ok(fs.existsSync(path.join(publicDir, rel)), `Icon file missing on disk: ${w.ic} (${w.s})`);
        checkedIcons.add(w.ic);
      }
      assert.ok(w.st > 0, `Missing stroke count on #${w.n} (${w.s})`);
      allWords.push(w);
    }
  }
  assert.equal(total, HSK30_TOTAL_WORDS);
  assert.equal(seenHanzi.size, HSK30_TOTAL_WORDS);

  // Verify merged polyphones & homographs retain ALL senses without duplicate Hanzi
  const hao = allWords.find((w) => w.s === '好');
  assert.ok(hao?.hv.includes('HẢO') && hao?.hv.includes('HIẾU'), `好 must preserve both HẢO and HIẾU: ${hao?.hv}`);
  assert.equal(hao?.senses?.length, 2);

  const deWord = allWords.find((w) => w.s === '得');
  assert.equal(deWord?.senses?.length, 3, '得 must merge all 3 readings (de, dé, děi)');

  const hua = allWords.find((w) => w.s === '花');
  assert.equal(hua?.senses?.length, 2, '花 must merge both meanings (tiêu tiền + hoa)');

  const fensi = allWords.find((w) => w.s === '粉丝');
  assert.equal(fensi?.senses?.length, 2, '粉丝 must merge both meanings (miến + người hâm mộ)');

  const zhi = allWords.find((w) => w.s === '只');
  assert.ok(zhi?.vi.includes('con (lượng từ)') && zhi?.senses?.length === 2, `只 must have accurate meaning: ${zhi?.vi}`);

  // Verify erhua Vietnamese phonetic fix
  assert.equal(allWords.find((w) => w.s === '好玩儿')?.vp, 'hảo-oán(r)');
  assert.equal(allWords.find((w) => w.s === '一点儿')?.vp, 'ị-tiển(r)');
});

test('Compact Base64 bitset tracks all 10,896 mastered words inside <= 1.85 KB payload', () => {
  let bytes = decodeMasteredBitset('');
  assert.equal(countMasteredInRange(bytes, 1, HSK30_TOTAL_WORDS), 0);

  for (const no of [1, 71, 300, 501, 2000, 5401, 10895, HSK30_TOTAL_WORDS]) {
    bytes = setWordMasteredBit(bytes, no, true);
  }
  const encoded = encodeMasteredBitset(bytes);
  assert.ok(encoded.length <= 1850, `Expected compact base64 <= 1850 chars, got ${encoded.length}`);

  const decoded = decodeMasteredBitset(encoded);
  assert.equal(countMasteredInRange(decoded, 1, HSK30_TOTAL_WORDS), 8);
  assert.ok(isWordMasteredBit(decoded, 1) && isWordMasteredBit(decoded, HSK30_TOTAL_WORDS));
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

  // Verify Vietnamese TTS & 200-lesson Luyện đọc UI controls are wired across HSK 1-9 & Dictionary
  const bankSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/Hsk30VocabBankPanel.jsx'), 'utf8');
  assert.ok(bankSrc.includes('speakVietnamese') && bankSrc.includes('speakSpeakerSequence'), 'Hsk30VocabBankPanel must support Vietnamese TTS & super-detailed sequence reading');
  assert.ok(bankSrc.includes('loadHsk30Lessons200') && bankSrc.includes('Luyện Đọc'), 'Hsk30VocabBankPanel must load and display 200 lessons with Luyện đọc');
  const readCardSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/ChineseViReadingCard.jsx'), 'utf8');
  assert.ok(readCardSrc.includes('speakVietnamese'), 'ChineseViReadingCard must include Vietnamese TTS buttons');
});
