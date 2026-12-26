import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  convertPinyinSyllableToVi,
  convertPinyinSentenceToVi,
  convertNumberedPinyinToToneMarks,
  getCharacterReadingBreakdown,
  analyzeChineseToViReading,
  buildTokenAlignedViPhonetics,
  buildVietnamesePitfallRadar,
  splitChineseSentenceIntoClauses,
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

test('V3.0 fixes multi-tone glued syllables (shíèr -> sứ-ợ(r)), cross-token sandhi, half-third, clauses & pitfall radar', () => {
  // Multi-tone-mark syllable guard fixes shíèr / bāshíèr / dìèr
  assert.equal(convertPinyinSentenceToVi('shíèr', { hanziContext: '十二' }), 'sứ-ợ(r)');
  assert.equal(convertPinyinSentenceToVi('bāshíèr fēn', { hanziContext: '八十二分' }), 'pa-sứ-ợ(r) phân');
  assert.equal(convertPinyinSentenceToVi('dìèr', { hanziContext: '第二' }), 'tị-ợ(r)');

  // Cross-token Tone Sandhi across clickable dialogue ruby tokens (3+3+3 -> 2+2+3)
  const crossSandhi = buildTokenAlignedViPhonetics([
    { zh: '我', pinyin: 'wǒ' },
    { zh: '也', pinyin: 'yě' },
    { zh: '想', pinyin: 'xiǎng' },
    { zh: '骂', pinyin: 'mà' }
  ]);
  assert.equal(crossSandhi.tokenMap[0].spokenVi, 'uố');
  assert.equal(crossSandhi.tokenMap[0].hasSandhi, true);
  assert.equal(crossSandhi.tokenMap[1].spokenVi, 'yế');
  assert.equal(crossSandhi.tokenMap[1].hasSandhi, true);
  assert.equal(crossSandhi.tokenMap[2].spokenVi, 'xiảng');
  assert.equal(crossSandhi.tokenMap[2].isHalfThird, true);

  // Page 11 flagship scenario turn: full token alignment, 4 rhythm clauses, & Vietnamese pitfall radar
  const page11Tokens = [
    { zh: '小兄弟', pinyin: 'xiǎoxiōngdì' }, { zh: '，' }, { zh: '真的', pinyin: 'zhēnde' },
    { zh: '不好意思', pinyin: 'bùhǎoyìsi' }, { zh: '！' }, { zh: '刚才', pinyin: 'gāngcái' },
    { zh: '我', pinyin: 'wǒ' }, { zh: '太', pinyin: 'tài' }, { zh: '着急', pinyin: 'zháojí' },
    { zh: '了', pinyin: 'le' }, { zh: '，' }, { zh: '冲你', pinyin: 'chòng nǐ' },
    { zh: '发脾气', pinyin: 'fāpíqi' }, { zh: '真不应该。', pinyin: 'zhēn bù yīnggāi.' }
  ];
  const p11 = buildTokenAlignedViPhonetics(
    page11Tokens,
    '小兄弟，真的不好意思！刚才我太着急了，冲你发脾气真不应该。',
    'Xiǎoxiōngdì, zhēnde bùhǎoyìsi! Gāngcái wǒ tài zháojí le, chòng nǐ fāpíqi zhēn bù yīnggāi.'
  );
  assert.equal(p11.tokenMap[0].spokenVi, 'xiảo-xiung-tị');
  assert.equal(p11.tokenMap[3].spokenVi, 'pụ-hảo-ị-xư');
  assert.equal(p11.tokenMap[11].spokenVi, 'chụng nỉ');
  assert.equal(p11.tokenMap[12].spokenVi, 'pha-phí-chi');
  assert.equal(p11.sentenceAnalysis.clauses.length, 4);
  const radarIds = p11.sentenceAnalysis.pitfallRadar.map((g) => g.id);
  assert.ok(radarIds.includes('aspirated'), 'Must detect aspirated stops (c/t/ch/p/q)');
  assert.ok(radarIds.includes('retroflex'), 'Must detect retroflexes (zh/ch)');
  assert.ok(radarIds.includes('apical_i'), 'Must detect apical -i -> ư (si)');
  assert.ok(radarIds.includes('half_third'), 'Must detect Half-Third tone (21)');
  assert.ok(radarIds.includes('neutral'), 'Must detect neutral tones (de/si/le/qi)');

  // Standalone clause splitter & pitfall radar work on multi-clause reply with Tone Sandhi (理解 -> lí-chiể)
  const clauses = splitChineseSentenceIntoClauses(
    '没关系张先生，孩子生病当父母的都会急，互相理解就好！祝宝宝早日退烧！',
    'Méiguānxi Zhāng xiānsheng, háizi shēngbìng dāng fùmǔ de dōu huì jí, hùxiāng lǐjiě jiù hǎo! Zhù bǎobao zǎorì tuìshāo!'
  );
  assert.equal(clauses.length, 4);
  assert.ok(clauses[2].spokenVi.includes('lí-chiể'), `Expected 3+3 sandhi lí-chiể in clause 3, got: ${clauses[2].spokenVi}`);
  const radar = buildVietnamesePitfallRadar(
    analyzeChineseToViReading('没关系，互相理解！', 'Méiguānxi, hùxiāng lǐjiě!').items
  );
  assert.ok(radar.some((r) => r.id === 'sandhi'), 'Radar must highlight 3+3 sandhi in 理解');
});

test('Daily Scenarios Studio, Phonetic Coach Panel, Speech Dock & Live AI Chat wire Vietnamese phonetics cleanly', () => {
  const studioSrc = fs.readFileSync(path.resolve('client/src/components/DailyScenariosStudioPage.jsx'), 'utf8');
  const coachSrc = fs.readFileSync(path.resolve('client/src/components/ScenarioViPhoneticCoachPanel.jsx'), 'utf8');
  const speechSrc = fs.readFileSync(path.resolve('client/src/components/SpeechAssessmentStudio.jsx'), 'utf8');
  const liveSrc = fs.readFileSync(path.resolve('client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');

  assert.ok(
    studioSrc.includes('data-scenario-vi-phonetic-toggle="true"') &&
      studioSrc.includes('data-scenario-phonetic-coach-btn="true"') &&
      studioSrc.includes('data-token-vi-phonetic="true"') &&
      studioSrc.includes('data-scenario-vi-phonetic-strip="true"') &&
      studioSrc.includes('data-choice-vi-phonetic=') &&
      studioSrc.includes('ScenarioViPhoneticCoachPanel') &&
      studioSrc.includes('ChineseViReadingCard'),
    'DailyScenariosStudioPage must wire toggle, ruby tokens, choices, coach panel & dictionary phonetic card'
  );
  assert.ok(
    coachSrc.includes('data-scenario-phonetic-coach="true"') &&
      coachSrc.includes('TonePitchCurveSvg') &&
      coachSrc.includes('data-phonetic-clause-card="true"') &&
      coachSrc.includes('data-phonetic-mouth-coach="true"') &&
      coachSrc.includes('data-phonetic-pitfall-radar="true"'),
    'ScenarioViPhoneticCoachPanel must include SVG pitch curves, rhythm clauses, mouth coach & pitfall radar'
  );
  assert.ok(!coachSrc.includes('backdrop-blur') && !coachSrc.includes('animate-bounce'), 'Coach panel must stay zero-lag');
  assert.ok(
    speechSrc.includes('targetViPhonetic') && speechSrc.includes('data-speech-target-vi-phonetic="true"'),
    'SpeechAssessmentDock must render targetViPhonetic cue above the mic button'
  );
  assert.ok(
    liveSrc.includes('data-live-vi-phonetic-toggle="true"') &&
      liveSrc.includes('data-live-msg-vi-phonetic="true"') &&
      liveSrc.includes('ChineseViReadingCard'),
    'LiveTopicDialoguePanel must render Vietnamese phonetics and expandable mouth-shape coach'
  );

  // Regression guard: narrow sidebars (compact ChineseViReadingCard & ScenarioViPhoneticCoachPanel) must never crush headlines vertically
  const readingCardSrc = fs.readFileSync(path.resolve('client/src/components/ChineseViReadingCard.jsx'), 'utf8');
  assert.ok(
    readingCardSrc.includes("compact ? 'flex flex-col gap-2'") &&
      readingCardSrc.includes('min-w-[220px] flex-1') &&
      readingCardSrc.includes("compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'"),
    'ChineseViReadingCard must stack cleanly in compact narrow drawers without crushing headline text vertically'
  );
  assert.ok(
    coachSrc.includes('min-w-[220px] flex-1'),
    'ScenarioViPhoneticCoachPanel must preserve minimum width on headline block so action buttons wrap cleanly'
  );
});
