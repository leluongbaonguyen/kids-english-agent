import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VOCABULARY_DATABASE } from '../client/src/constants/kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE } from '../client/src/constants/chineseDictionaryDatabase.js';
import { getEnglishDeepVocabBundle } from '../client/src/utils/englishDeepVocabEngine.js';
import { getChineseDeepVocabBundle } from '../client/src/utils/chineseDeepVocabEngine.js';
import {
  ENGLISH_THEORY_DOMAINS,
  ENGLISH_IRREGULAR_VERBS,
  ENGLISH_PHRASAL_VERBS,
  ENGLISH_THEORY_QUIZ_BANK,
  ENGLISH_THEORY_STATS
} from '../client/src/data/englishTheoryEncyclopedia.js';
import {
  CHINESE_THEORY_DOMAINS,
  CHINESE_MEASURE_WORDS,
  CHINESE_CORE_RADICALS,
  CHINESE_CHENGYU_LIST,
  CHINESE_THEORY_QUIZ_BANK,
  CHINESE_THEORY_STATS
} from '../client/src/data/chineseTheoryEncyclopedia.js';
import {
  ENGLISH_SUFFIX_RULES,
  ENGLISH_MINIMAL_PAIRS_LAB,
  CHINESE_SANDHI_RULES
} from '../client/src/data/phoneticChartsData.js';
import {
  cleanTheoryTextForVietnameseTts,
  buildSuperDetailedTheoryLecture,
  buildPhoneticRuleVietnameseScript
} from '../client/src/utils/theorySpeechBuilder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function assertValidAcademicProfile(profile, label) {
  assert.ok(profile && typeof profile === 'object', `Missing academicProfile for ${label}`);
  assert.ok(typeof profile.frameworkLabel === 'string' && profile.frameworkLabel.trim().length > 0, `Invalid frameworkLabel for ${label}`);
  assert.ok(typeof profile.tierDesc === 'string' && profile.tierDesc.trim().length > 0, `Invalid tierDesc for ${label}`);
  assert.ok(typeof profile.registerTag === 'string' && profile.registerTag.trim().length > 0, `Invalid registerTag for ${label}`);
  assert.ok(typeof profile.registerDesc === 'string' && profile.registerDesc.trim().length > 0, `Invalid registerDesc for ${label}`);
  assert.ok(profile.etymology && typeof profile.etymology.label === 'string' && profile.etymology.label.trim().length > 0, `Invalid etymology.label for ${label}`);
  assert.ok(typeof profile.etymology.meaning === 'string' && profile.etymology.meaning.trim().length > 0, `Invalid etymology.meaning for ${label}`);
  assert.ok(Array.isArray(profile.synonyms), `synonyms must be array for ${label}`);
  assert.ok(Array.isArray(profile.antonyms), `antonyms must be array for ${label}`);
  assert.ok(Array.isArray(profile.viTraps) && profile.viTraps.length >= 1, `viTraps must be non-empty array for ${label}`);
  assert.ok(typeof profile.selfCheckPrompt === 'string' && profile.selfCheckPrompt.trim().length > 0, `Invalid selfCheckPrompt for ${label}`);
}

test('English vocabulary (100%) has valid academicProfile, roots, synonyms/antonyms, and learner traps', () => {
  assert.ok(VOCABULARY_DATABASE.length >= 1500, `Expected >= 1500 EN words, got ${VOCABULARY_DATABASE.length}`);

  let rootMatches = 0;
  let relMatches = 0;
  for (const item of VOCABULARY_DATABASE) {
    const bundle = getEnglishDeepVocabBundle(item);
    assertValidAcademicProfile(bundle?.academicProfile, `EN:${item.word}`);
    if (bundle.academicProfile.etymology.siblings.length > 0) rootMatches += 1;
    if (bundle.academicProfile.synonyms.length > 0 || bundle.academicProfile.antonyms.length > 0) relMatches += 1;
  }

  assert.ok(rootMatches >= 120, `Expected >= 120 EN root/affix matches, got ${rootMatches}`);
  assert.ok(relMatches >= 60, `Expected >= 60 EN synonym/antonym curated entries, got ${relMatches}`);

  const international = getEnglishDeepVocabBundle({ word: 'international', level: 'L4', meaning: 'quốc tế' }).academicProfile;
  assert.match(international.etymology.label, /inter-/i);

  const microscope = getEnglishDeepVocabBundle({ word: 'microscope', level: 'ENC', meaning: 'kính hiển vi' }).academicProfile;
  assert.match(microscope.etymology.label, /micro-/i);

  const fairness = getEnglishDeepVocabBundle({ word: 'fairness', level: 'L5', meaning: 'sự công bằng' }).academicProfile;
  assert.match(fairness.etymology.label, /-ness/i);
  assert.ok(fairness.synonyms.includes('justice') && fairness.antonyms.includes('bias'));

  const equilibrium = getEnglishDeepVocabBundle({ word: 'equilibrium', level: 'L6', meaning: 'trạng thái cân bằng' }).academicProfile;
  assert.match(equilibrium.etymology.label, /aequus/i);

  const transparent = getEnglishDeepVocabBundle({ word: 'transparent', level: 'L5', meaning: 'trong suốt' }).academicProfile;
  assert.ok(transparent.synonyms.includes('clear') && transparent.antonyms.includes('opaque'));

  const happy = getEnglishDeepVocabBundle({ word: 'happy', level: 'L1', meaning: 'hạnh phúc' }).academicProfile;
  assert.ok(happy.synonyms.includes('joyful') && happy.antonyms.includes('sad'));

  const water = getEnglishDeepVocabBundle({ word: 'water', level: 'L1', meaning: 'nước' }).academicProfile;
  assert.ok(water.viTraps.some((t) => /a\/an|"-s"/i.test(t)), `Expected uncountable trap for "water", got ${JSON.stringify(water.viTraps)}`);
});

test('Chinese dictionary (100%) has valid academicProfile, HSK 3.0/CEFR mapping, registers, and learner traps', () => {
  assert.ok(CHINESE_DICTIONARY_DATABASE.length >= 2310, `Expected >= 2310 ZH words, got ${CHINESE_DICTIONARY_DATABASE.length}`);

  let relMatches = 0;
  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    const bundle = getChineseDeepVocabBundle(entry);
    assertValidAcademicProfile(bundle?.academicProfile, `ZH:${entry.hanzi || entry.id}`);
    assert.match(bundle.academicProfile.frameworkLabel, /HSK.*CEFR/i);
    if (bundle.academicProfile.synonyms.length > 0 || bundle.academicProfile.antonyms.length > 0) relMatches += 1;
  }

  assert.ok(relMatches >= 50, `Expected >= 50 ZH synonym/antonym curated entries, got ${relMatches}`);

  const buy = getChineseDeepVocabBundle({ hanzi: '买', pinyin: 'mǎi', hsk: 1, meaning: 'mua' }).academicProfile;
  assert.ok(buy.synonyms.includes('购买') && buy.antonyms.includes('卖'));
  assert.match(buy.registerTag, /口语/);

  const study = getChineseDeepVocabBundle({ hanzi: '学习', pinyin: 'xuéxí', hsk: 1, meaning: 'học tập' }).academicProfile;
  assert.ok(study.synonyms.includes('读书'));
  assert.ok(study.viTraps.some((t) => /ü/i.test(t)), `Expected j/q/x + u->ü trap for 学习, got ${JSON.stringify(study.viTraps)}`);

  const important = getChineseDeepVocabBundle({ hanzi: '重要', pinyin: 'zhòngyào', hsk: 3, meaning: 'quan trọng' }).academicProfile;
  assert.ok(important.synonyms.includes('关键') && important.antonyms.includes('次要'));

  const idiom = getChineseDeepVocabBundle({ hanzi: '一举两得', pinyin: 'yì jǔ liǎng dé', hsk: 6, category: 'idiom', meaning: 'một công đôi việc' }).academicProfile;
  assert.match(idiom.frameworkLabel, /CEFR C1–C2/);
  assert.match(idiom.registerTag, /书面语/);

  const sandhi = getChineseDeepVocabBundle({ hanzi: '你好', pinyin: 'nǐ hǎo', hsk: 1, hasToneSandhi: true, meaning: 'xin chào' }).academicProfile;
  assert.ok(sandhi.viTraps.some((t) => /biến điệu/i.test(t)));

  const sepVerb = getChineseDeepVocabBundle({ hanzi: '见面', pinyin: 'jiànmiàn', hsk: 3, pos: '离合词', meaning: 'gặp mặt' }).academicProfile;
  assert.ok(sepVerb.viTraps.some((t) => /ly hợp|tân ngữ/i.test(t)), `Expected separable-verb trap for 见面, got ${JSON.stringify(sepVerb.viTraps)}`);

  const doctorTrap = getChineseDeepVocabBundle({ hanzi: '博士', pinyin: 'bóshì', hsk: 5, meaning: 'tiến sĩ' }).academicProfile;
  assert.ok(doctorTrap.viTraps.some((t) => /giả bạn|tiến sĩ/i.test(t)), `Expected false-friend trap for 博士, got ${JSON.stringify(doctorTrap.viTraps)}`);
});

function assertUnique(arr, keyFn, label) {
  const seen = new Set();
  for (const item of arr) {
    const key = keyFn(item);
    assert.ok(!seen.has(key), `Duplicate key "${key}" in ${label}`);
    seen.add(key);
  }
}

function assertSuperDetailedTopic(topic, label, lang) {
  assert.ok(topic.id && topic.title && topic.level, `Missing metadata on ${label}`);
  assert.ok(typeof topic.bilingualSummary === 'string' && topic.bilingualSummary.length > 20, `Missing bilingualSummary on ${label}`);
  assert.ok(Array.isArray(topic.signalWords) && topic.signalWords.length >= 2, `Missing signalWords on ${label}`);
  assert.ok(Array.isArray(topic.formulas) && topic.formulas.length >= 2, `Missing formulas on ${label}`);
  assert.ok(Array.isArray(topic.details) && topic.details.length >= 2, `Missing details on ${label}`);
  assert.ok(topic.comparisonTable && Array.isArray(topic.comparisonTable.headers) && topic.comparisonTable.rows.length >= 2, `Missing comparisonTable on ${label}`);
  assert.ok(Array.isArray(topic.examples) && topic.examples.length >= 1, `Missing examples on ${label}`);
  for (const ex of topic.examples) {
    assert.ok(lang === 'zh' ? (ex.zh && ex.pinyin && ex.vi) : (ex.en && ex.vi), `Incomplete example on ${label}`);
  }
  assert.ok(typeof topic.memoryTip === 'string' && topic.memoryTip.length > 10, `Missing memoryTip on ${label}`);
  assert.ok(typeof topic.trap === 'string' && topic.trap.length > 10, `Missing trap on ${label}`);
  assert.ok(topic.quickCheck && topic.quickCheck.q && topic.quickCheck.a && topic.quickCheck.explain, `Missing quickCheck on ${label}`);
}

test('EN & ZH theory encyclopedias have exact super-detailed totals, zero duplicates, full domain quiz coverage, and phonetic upgrades', () => {
  assert.equal(ENGLISH_THEORY_STATS.totalDomains, 14);
  assert.equal(ENGLISH_THEORY_STATS.totalTopics, 43);
  assert.equal(ENGLISH_THEORY_STATS.totalIrregularVerbs, 166);
  assert.equal(ENGLISH_THEORY_STATS.totalPhrasalVerbs, 82);
  assert.equal(ENGLISH_THEORY_STATS.totalQuizzes, 36);
  assert.equal(ENGLISH_THEORY_STATS.totalTables, 43);
  assert.equal(ENGLISH_THEORY_STATS.totalQuickChecks, 43);
  assert.equal(ENGLISH_THEORY_DOMAINS.length, 14);
  assert.equal(ENGLISH_THEORY_QUIZ_BANK.length, 36);

  const enTopics = ENGLISH_THEORY_DOMAINS.flatMap((d) => d.topics);
  assertUnique(ENGLISH_THEORY_DOMAINS, (d) => d.id, 'EN domains');
  assertUnique(enTopics, (t) => t.id, 'EN topics');
  assertUnique(ENGLISH_IRREGULAR_VERBS, (v) => v.v1.toLowerCase(), 'EN irregular verbs');
  assertUnique(ENGLISH_PHRASAL_VERBS, (p) => p.pv.toLowerCase(), 'EN phrasal verbs');
  assertUnique(ENGLISH_THEORY_QUIZ_BANK, (q) => q.id, 'EN quizzes');

  for (const t of enTopics) assertSuperDetailedTopic(t, `EN:${t.id}`, 'en');

  const enDomainIds = new Set(ENGLISH_THEORY_DOMAINS.map((d) => d.id));
  for (const q of ENGLISH_THEORY_QUIZ_BANK) {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `EN quiz ${q.id} must have 4 options`);
    assert.ok(q.options.includes(q.answer), `EN quiz ${q.id} answer missing from options`);
    assert.ok(enDomainIds.has(q.domainId), `EN quiz ${q.id} unknown domainId ${q.domainId}`);
    assert.ok(typeof q.explain === 'string' && q.explain.length > 10, `EN quiz ${q.id} missing explain`);
  }
  for (const id of enDomainIds) {
    assert.ok(ENGLISH_THEORY_QUIZ_BANK.some((q) => q.domainId === id), `EN domain ${id} missing quiz coverage`);
  }

  assert.equal(CHINESE_THEORY_STATS.totalDomains, 14);
  assert.equal(CHINESE_THEORY_STATS.totalTopics, 37);
  assert.equal(CHINESE_THEORY_STATS.totalMeasureWords, 62);
  assert.equal(CHINESE_THEORY_STATS.totalRadicals, 50);
  assert.equal(CHINESE_THEORY_STATS.totalChengyu, 60);
  assert.equal(CHINESE_THEORY_STATS.totalQuizzes, 34);
  assert.equal(CHINESE_THEORY_STATS.totalTables, 37);
  assert.equal(CHINESE_THEORY_STATS.totalQuickChecks, 37);
  assert.equal(CHINESE_THEORY_DOMAINS.length, 14);
  assert.equal(CHINESE_THEORY_QUIZ_BANK.length, 34);

  const zhTopics = CHINESE_THEORY_DOMAINS.flatMap((d) => d.topics);
  assertUnique(CHINESE_THEORY_DOMAINS, (d) => d.id, 'ZH domains');
  assertUnique(zhTopics, (t) => t.id, 'ZH topics');
  assertUnique(CHINESE_MEASURE_WORDS, (m) => m.mw, 'ZH measure words');
  assertUnique(CHINESE_CORE_RADICALS, (r) => r.rad, 'ZH core radicals');
  assertUnique(CHINESE_CHENGYU_LIST, (c) => c.zh, 'ZH chengyu');
  assertUnique(CHINESE_THEORY_QUIZ_BANK, (q) => q.id, 'ZH quizzes');

  for (const t of zhTopics) assertSuperDetailedTopic(t, `ZH:${t.id}`, 'zh');

  const zhDomainIds = new Set(CHINESE_THEORY_DOMAINS.map((d) => d.id));
  for (const q of CHINESE_THEORY_QUIZ_BANK) {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `ZH quiz ${q.id} must have 4 options`);
    assert.ok(q.options.includes(q.answer), `ZH quiz ${q.id} answer missing from options`);
    assert.ok(zhDomainIds.has(q.domainId), `ZH quiz ${q.id} unknown domainId ${q.domainId}`);
    assert.ok(typeof q.explain === 'string' && q.explain.length > 10, `ZH quiz ${q.id} missing explain`);
  }
  for (const id of zhDomainIds) {
    assert.ok(CHINESE_THEORY_QUIZ_BANK.some((q) => q.domainId === id), `ZH domain ${id} missing quiz coverage`);
  }

  // Phonetic theory upgrades
  assert.ok(ENGLISH_SUFFIX_RULES.length >= 3, `Expected >= 3 EN suffix rule blocks, got ${ENGLISH_SUFFIX_RULES.length}`);
  assert.ok(ENGLISH_MINIMAL_PAIRS_LAB.length >= 18, `Expected >= 18 EN minimal pairs, got ${ENGLISH_MINIMAL_PAIRS_LAB.length}`);
  assert.ok(CHINESE_SANDHI_RULES.length >= 7, `Expected >= 7 ZH sandhi/tone rules, got ${CHINESE_SANDHI_RULES.length}`);
});

test('Theory UI components render super-detailed sections and dynamic stats', () => {
  const enPage = fs.readFileSync(path.join(rootDir, 'client/src/components/EnglishTheoryMasterPage.jsx'), 'utf8');
  assert.ok(!enPage.includes('10 Chuyên Đề'), 'EnglishTheoryMasterPage must not hardcode 10 Chuyên Đề');
  assert.ok(enPage.includes('comparisonTable') && enPage.includes('quickCheck') && enPage.includes('bilingualSummary'));

  const zhPage = fs.readFileSync(path.join(rootDir, 'client/src/components/ChineseTheoryMasterPage.jsx'), 'utf8');
  assert.ok(!zhPage.includes('10 Chuyên Đề') && !zhPage.includes('Bảng 28 Lượng Từ') && !zhPage.includes('Kho 24 Thành Ngữ'));
  assert.ok(zhPage.includes('comparisonTable') && zhPage.includes('quickCheck') && zhPage.includes('bilingualSummary'));

  const reader = fs.readFileSync(path.join(rootDir, 'client/src/components/TheoryFlipBookReader.jsx'), 'utf8');
  assert.ok(reader.includes('comparisonTable') && reader.includes('quickCheck') && reader.includes('memoryTip'));
  assert.ok(reader.includes('grid-cols-4 sm:grid-cols-7'), 'TheoryFlipBookReader must use symmetric 7-col grid for 14 chapters');
  assert.ok(reader.includes('buildSuperDetailedTheoryLecture') && reader.includes('speakSpeakerSequence') && reader.includes('speakVietnameseDetailed'));
  assert.ok(enPage.includes('buildSuperDetailedTheoryLecture') && enPage.includes('speakVietnameseDetailed'));
  assert.ok(zhPage.includes('buildSuperDetailedTheoryLecture') && zhPage.includes('speakVietnameseDetailed'));

  const phonetics = fs.readFileSync(path.join(rootDir, 'client/src/components/PhoneticMasterChartsPage.jsx'), 'utf8');
  assert.ok(phonetics.includes('speakVietnameseDetailed') && phonetics.includes('buildPhoneticRuleVietnameseScript'));
});

test('theorySpeechBuilder builds clean super-detailed Vietnamese & bilingual lecture sequences', () => {
  const cleaned = cleanTheoryTextForVietnameseTts('⚠️ **A → B ≠ C** | /ɪd/ 💡');
  assert.ok(!cleaned.includes('**') && !cleaned.includes('⚠️') && !cleaned.includes('/ɪd/'));
  assert.ok(cleaned.includes('chuyển thành') && cleaned.includes('khác với'));

  const enDomain = ENGLISH_THEORY_DOMAINS[0];
  const enLecture = buildSuperDetailedTheoryLecture(enDomain.topics[0], enDomain, 'en', { includeQuickAnswer: true });
  assert.ok(enLecture.length >= 6, `Expected >= 6 lecture turns for EN topic, got ${enLecture.length}`);
  assert.ok(enLecture.some((t) => t.options?.lang === 'vi'), 'EN lecture must include Vietnamese turns');
  assert.ok(enLecture.some((t) => t.options?.lang === 'en'), 'EN lecture must include English example turns');

  const zhDomain = CHINESE_THEORY_DOMAINS[0];
  const zhLecture = buildSuperDetailedTheoryLecture(zhDomain.topics[0], zhDomain, 'zh', { includeQuickAnswer: true });
  assert.ok(zhLecture.length >= 6, `Expected >= 6 lecture turns for ZH topic, got ${zhLecture.length}`);
  assert.ok(zhLecture.some((t) => t.options?.lang === 'vi'), 'ZH lecture must include Vietnamese turns');
  assert.ok(zhLecture.some((t) => t.options?.lang === 'zh'), 'ZH lecture must include Chinese example turns');

  const phoneticScript = buildPhoneticRuleVietnameseScript(CHINESE_SANDHI_RULES[0]);
  assert.ok(phoneticScript.length > 30 && !phoneticScript.includes('→'));
});

test('VocabDeepExamplesPanel exposes the Học Thuật tab wired to bundle.academicProfile', () => {
  const src = fs.readFileSync(path.join(rootDir, 'client/src/components/VocabDeepExamplesPanel.jsx'), 'utf8');
  assert.ok(src.includes("setActiveTab('academic')"), 'Missing academic tab switch');
  assert.ok(src.includes("activeTab === 'academic' && bundle.academicProfile"), 'Missing academic tab render guard');
  assert.ok(src.includes('GraduationCap'), 'Missing GraduationCap icon import/usage');
  assert.ok(src.includes('Học Thuật'), 'Missing Học Thuật tab label');
});
