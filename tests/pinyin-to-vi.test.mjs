import test from 'node:test';
import assert from 'node:assert/strict';

import {
  convertPinyinSyllableToVi,
  convertPinyinSentenceToVi,
  convertNumberedPinyinToToneMarks,
  getCharacterReadingBreakdown,
  analyzeChineseToViReading,
  transcribeAnyChineseInput,
  PINYIN_TO_VI_RULES_GUIDE,
  MANDARIN_TONE_GUIDE,
  SANDHI_RULES_GUIDE
} from '../client/src/utils/pinyinToVi.js';
import { CHINESE_DICTIONARY_DATABASE } from '../client/src/constants/chineseDictionaryDatabase.js';

test('V2.0 Mandarin syllable -> Vietnamese conversion fixes iao, uo, b/p/m/f+o, iong, ue, ia, apical -i & rounded ü', () => {
  // iao -> iao (not eo)
  assert.equal(convertPinyinSyllableToVi('xiǎo').text, 'xiảo');
  assert.equal(convertPinyinSyllableToVi('jiào').text, 'chiạo');
  assert.equal(convertPinyinSyllableToVi('tiào').text, 'thiạo');

  // uo -> uô & b/p/m/f + o -> uô (not ua)
  assert.equal(convertPinyinSyllableToVi('guó').text, 'cuố');
  assert.equal(convertPinyinSyllableToVi('duō').text, 'tuô');
  assert.equal(convertPinyinSyllableToVi('guǒ').text, 'cuổ');
  assert.equal(convertPinyinSyllableToVi('huǒ').text, 'huổ');
  assert.equal(convertPinyinSyllableToVi('shuō').text, 'suô');
  assert.equal(convertPinyinSyllableToVi('zuò').text, 'chuộ');
  assert.equal(convertPinyinSyllableToVi('bō').text, 'puô');
  assert.equal(convertPinyinSyllableToVi('wǒ').text, 'uổ');

  // iong -> iung (mark on u)
  assert.equal(convertPinyinSyllableToVi('xióng').text, 'xiúng');
  assert.equal(convertPinyinSyllableToVi('qióng').text, 'chiúng');

  // Rounded ü-series & ue/ve -> uyê
  assert.equal(convertPinyinSyllableToVi('xué').text, 'xuyế');
  assert.equal(convertPinyinSyllableToVi('yuè').text, 'uyệ');
  assert.equal(convertPinyinSyllableToVi('qù').text, 'chuỵ');
  assert.equal(convertPinyinSyllableToVi('lǜ').text, 'luỵ');
  assert.equal(convertPinyinSyllableToVi('yú').text, 'uý');

  // ia marks main vowel a
  assert.equal(convertPinyinSyllableToVi('xià').text, 'xiạ');
  assert.equal(convertPinyinSyllableToVi('jiǎ').text, 'chiả');

  // Apical -i after zh/ch/sh/r/z/c/s -> ư
  assert.equal(convertPinyinSyllableToVi('shí').text, 'sứ');
  assert.equal(convertPinyinSyllableToVi('sì').text, 'xự');
  assert.equal(convertPinyinSyllableToVi('chī').text, 'chư');
  assert.equal(convertPinyinSyllableToVi('rì').text, 'rự');

  // Mouth-shape coaching metadata
  const qSyll = convertPinyinSyllableToVi('qù');
  assert.ok(qSyll.tags.includes('💨 Bật hơi'), 'q must be tagged aspirated');
  assert.ok(qSyll.tags.includes('👄 Tròn môi ü'), 'qu must be tagged rounded ü');
  assert.ok(qSyll.easyFormula.includes('chuỵ'), 'easyFormula must include final Vietnamese reading');
});

test('Automatic Mandarin Tone Sandhi (3+3, 不 bù, 一 yī) works with accurate Hanzi & ordinal guards', () => {
  // 3 + 3 -> 2 + 3
  assert.equal(convertPinyinSentenceToVi('nǐ hǎo', { hanziContext: '你好' }), 'ní hảo');
  assert.equal(convertPinyinSentenceToVi('hěn hǎo', { hanziContext: '很好' }), 'hấn hảo');
  assert.equal(convertPinyinSentenceToVi('shuǐguǒ', { hanziContext: '水果' }), 'suấy-cuổ');

  // 不 (bù) + T4 -> bú (pú)
  assert.equal(convertPinyinSentenceToVi('bù shì', { hanziContext: '不是' }), 'pú sự');
  assert.equal(convertPinyinSentenceToVi('bù yào', { hanziContext: '不要' }), 'pú yạo');
  // Non-不 word "步骤 bùzhòu" must NOT undergo 不 sandhi when Hanzi context is given
  assert.equal(convertPinyinSentenceToVi('bùzhòu', { hanziContext: '步骤' }), 'pụ-trậu');
  // 不 before T1/2/3 stays pụ
  assert.equal(convertPinyinSentenceToVi('bù hǎo', { hanziContext: '不好' }), 'pụ hảo');

  // 一 (yī) + T4 / neutral 个 -> yí (í), + T1/2/3 -> yì (ị)
  assert.equal(convertPinyinSentenceToVi('yī gè', { hanziContext: '一个' }), 'í cợ');
  assert.equal(convertPinyinSentenceToVi('yī ge', { hanziContext: '一个' }), 'í cơ');
  assert.equal(convertPinyinSentenceToVi('yī tiān', { hanziContext: '一天' }), 'ị thiên');
  assert.equal(convertPinyinSentenceToVi('yī qǐ', { hanziContext: '一起' }), 'ị chỉ');
  // Ordinal guard: 第一 stays flat "i"
  assert.equal(convertPinyinSentenceToVi('dì yī', { hanziContext: '第一' }), 'tị i');

  // Whole word compound checks
  assert.equal(convertPinyinSentenceToVi('Zhōngguó', { hanziContext: '中国' }), 'Trung-cuố');
  assert.equal(convertPinyinSentenceToVi('xióngmāo', { hanziContext: '熊猫' }), 'xiúng-mao');
});

test('convertNumberedPinyinToToneMarks handles spaced & glued numbered Pinyin while protecting codes', () => {
  assert.equal(convertNumberedPinyinToToneMarks('ni3 hao3 wo3 bu4 qu4 lv4'), 'nǐ hǎo wǒ bù qù lǜ');
  assert.equal(convertNumberedPinyinToToneMarks('zhong1guo2'), 'zhōngguó');
  assert.equal(convertNumberedPinyinToToneMarks('HSK1 A1 B2 F1 L1'), 'HSK1 A1 B2 F1 L1');
  assert.equal(convertPinyinSentenceToVi('ni3 hao3'), 'ní hảo');
});

test('analyzeChineseToViReading & transcribeAnyChineseInput produce complete learner breakdown', () => {
  const analysis = analyzeChineseToViReading('你好', 'nǐ hǎo');
  assert.equal(analysis.baseVi, 'nỉ hảo');
  assert.equal(analysis.spokenVi, 'ní hảo');
  assert.equal(analysis.hasSandhi, true);
  assert.equal(analysis.items.length, 2);
  assert.equal(analysis.items[0].spokenTone, 2);
  assert.equal(analysis.items[0].spokenContour, '↗');
  assert.equal(analysis.items[0].spokenVi, 'ní');
  assert.ok(analysis.sandhiNotes.length >= 1);

  const freeSentence = transcribeAnyChineseInput('你好！我不去买水果。', CHINESE_DICTIONARY_DATABASE);
  assert.equal(freeSentence.inputType, 'hanzi');
  assert.ok(freeSentence.pinyin.includes('nǐ'), `Expected nǐ in pinyin, got: ${freeSentence.pinyin}`);
  assert.ok(freeSentence.spokenVi.includes('ní'), `Expected ní sandhi in spokenVi, got: ${freeSentence.spokenVi}`);
  assert.ok(freeSentence.spokenVi.includes('pú'), `Expected pú sandhi (不去) in spokenVi, got: ${freeSentence.spokenVi}`);
  assert.ok(freeSentence.items.length >= 7);
  assert.ok(freeSentence.summaryTips.length >= 1);

  const numbered = transcribeAnyChineseInput('ni3 hao3, zhong1 guo2!', CHINESE_DICTIONARY_DATABASE);
  assert.equal(numbered.inputType, 'numbered_pinyin');
  assert.equal(numbered.spokenVi, 'ní hảo, trung cuố!');

  assert.equal(PINYIN_TO_VI_RULES_GUIDE.length, 8);
  assert.equal(MANDARIN_TONE_GUIDE.length, 5);
  assert.equal(SANDHI_RULES_GUIDE.length, 3);
});

test('Zero raw Pinyin diacritics leak into viPhonetic or exampleViPhonetic across all 2,329 dictionary entries', () => {
  const rawPinyinDiacriticRe = /[āēīōūǖǎěǐǒǔǚ]/;
  const badEntries = [];
  for (const e of CHINESE_DICTIONARY_DATABASE) {
    if (!e.viPhonetic || rawPinyinDiacriticRe.test(e.viPhonetic)) {
      badEntries.push(`${e.id}:viPhonetic=${e.viPhonetic}`);
    }
    if (e.examplePinyin && (!e.exampleViPhonetic || rawPinyinDiacriticRe.test(e.exampleViPhonetic))) {
      badEntries.push(`${e.id}:exampleViPhonetic=${e.exampleViPhonetic}`);
    }
  }
  assert.deepEqual(badEntries.slice(0, 10), [], `Found invalid Vietnamese phonetic outputs: ${badEntries.length}`);

  // Verify specific high-frequency dictionary entries reflect V2.0 upgrades (overriding legacy hardcoded typos)
  const byHz = (hz) => CHINESE_DICTIONARY_DATABASE.find((e) => e.hanziClean === hz);
  assert.equal(byHz('你好')?.viPhonetic, 'ní hảo');
  assert.equal(byHz('中国')?.viPhonetic, 'Trung-cuố');
  assert.equal(byHz('小')?.viPhonetic, 'xiảo');
  assert.equal(byHz('学习')?.viPhonetic, 'xuyế-xí');
  assert.equal(byHz('留学生')?.viPhonetic, 'liếu-xuyế-sâng');
  assert.equal(byHz('教授')?.viPhonetic, 'chiạo-sậu');
});
