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
  ENGLISH_THEORY_QUIZ_BANK,
  ENGLISH_THEORY_STATS
} from '../client/src/data/englishTheoryEncyclopedia.js';
import {
  CHINESE_THEORY_DOMAINS,
  CHINESE_THEORY_QUIZ_BANK,
  CHINESE_THEORY_STATS
} from '../client/src/data/chineseTheoryEncyclopedia.js';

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

  assert.ok(rootMatches >= 50, `Expected >= 50 EN root/affix matches, got ${rootMatches}`);
  assert.ok(relMatches >= 25, `Expected >= 25 EN synonym/antonym curated entries, got ${relMatches}`);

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

  assert.ok(relMatches >= 20, `Expected >= 20 ZH synonym/antonym curated entries, got ${relMatches}`);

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
});

test('EN & ZH theory encyclopedias have exact upgraded totals and valid quiz banks', () => {
  assert.equal(ENGLISH_THEORY_STATS.totalDomains, 12);
  assert.equal(ENGLISH_THEORY_STATS.totalTopics, 31);
  assert.equal(ENGLISH_THEORY_STATS.totalQuizzes, 16);
  assert.equal(ENGLISH_THEORY_DOMAINS.length, 12);
  assert.equal(ENGLISH_THEORY_QUIZ_BANK.length, 16);

  const enDomainIds = new Set(ENGLISH_THEORY_DOMAINS.map((d) => d.id));
  for (const q of ENGLISH_THEORY_QUIZ_BANK) {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `EN quiz ${q.id} must have 4 options`);
    assert.ok(q.options.includes(q.answer), `EN quiz ${q.id} answer missing from options`);
    if (q.domainId) assert.ok(enDomainIds.has(q.domainId), `EN quiz ${q.id} unknown domainId ${q.domainId}`);
    assert.ok(typeof q.explain === 'string' && q.explain.length > 10, `EN quiz ${q.id} missing explain`);
  }

  assert.equal(CHINESE_THEORY_STATS.totalDomains, 12);
  assert.equal(CHINESE_THEORY_STATS.totalTopics, 24);
  assert.equal(CHINESE_THEORY_STATS.totalQuizzes, 14);
  assert.equal(CHINESE_THEORY_DOMAINS.length, 12);
  assert.equal(CHINESE_THEORY_QUIZ_BANK.length, 14);

  for (const q of CHINESE_THEORY_QUIZ_BANK) {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `ZH quiz ${q.id} must have 4 options`);
    assert.ok(q.options.includes(q.answer), `ZH quiz ${q.id} answer missing from options`);
    assert.ok(typeof q.explain === 'string' && q.explain.length > 10, `ZH quiz ${q.id} missing explain`);
  }
});

test('VocabDeepExamplesPanel exposes the Học Thuật tab wired to bundle.academicProfile', () => {
  const src = fs.readFileSync(path.join(rootDir, 'client/src/components/VocabDeepExamplesPanel.jsx'), 'utf8');
  assert.ok(src.includes("setActiveTab('academic')"), 'Missing academic tab switch');
  assert.ok(src.includes("activeTab === 'academic' && bundle.academicProfile"), 'Missing academic tab render guard');
  assert.ok(src.includes('GraduationCap'), 'Missing GraduationCap icon import/usage');
  assert.ok(src.includes('Học Thuật'), 'Missing Học Thuật tab label');
});
