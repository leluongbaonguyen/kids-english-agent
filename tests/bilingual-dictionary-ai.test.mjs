import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LongmanEngine,
  LONGMAN_CORE_DICTIONARY,
  TRANSLATOR_LANGUAGES,
  ARMENIAN_VI_STARTER_DICT,
  buildGoogleTranslateUrl,
  preloadLocalBilingualDatabases,
  detectQueryLanguage
} from '../client/src/services/longmanDictionary.js';
import {
  ADMIN_ONLY_ACTION_TYPES,
  LEARNER_SAFE_ACTION_TYPES,
  parseAllSystemActions
} from '../client/src/services/aiCoachHub.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('LongmanEngine resolves "love" accurately with ZERO fake data or hardcoded Minh Anh', () => {
  const love = LongmanEngine.lookupSuperDetailed('love');
  assert.ok(love?.isFound, '"love" must be found in curated core dictionary');
  assert.equal(love.ipa, '/lʌv/');
  assert.ok(love.meaning && !/chuẩn CEFR/i.test(love.meaning));
  assert.ok(love.senses.length >= 2, 'Expected multi-POS senses for "love"');
  assert.equal(love.chineseEquivalent?.hanzi, '爱');
  assert.equal(love.chineseEquivalent?.pinyin, 'ài');
  assert.ok(love.synonyms.includes('affection') && love.antonyms.includes('hate'));
  assert.ok(!/Minh Anh/i.test(JSON.stringify(love)), 'Core entry must not hardcode Minh Anh');
  assert.ok(love.completenessScore >= 90);

  // Lemmatized lookup
  const loving = LongmanEngine.lookup('loves');
  assert.ok(loving?.isFound && loving.ipa === '/lʌv/');
});

test('LongmanEngine NEVER fabricates fake IPA/definitions for unknown words offline', () => {
  const fake = LongmanEngine.lookupSuperDetailed('xyznonexistentword999');
  assert.equal(fake.isFound, false);
  assert.equal(fake.isLongmanVerified, false);
  assert.equal(fake.ipa, '');
  assert.equal(fake.meaning, '');
  assert.equal(fake.longmanDefinition, '');
  assert.deepEqual(fake.synonyms, []);
  assert.equal(fake.completenessScore, 0);

  // Ensure enrichVocabItem does not overwrite missing item with fabricated data
  const untouched = LongmanEngine.enrichVocabItem({ word: 'xyznonexistentword999', ipa: '', meaning: '' });
  assert.equal(untouched.ipa, '');
  assert.equal(untouched.meaning, '');
  assert.equal(untouched.isLongmanVerified, undefined);
});

test('Bilingual preload searches 1,500 EN + 2,329 ZH + Pinyin + reverse Vietnamese & runs real quality audit', async () => {
  const { enDb, zhDb } = await preloadLocalBilingualDatabases();
  assert.ok(enDb.length >= 1500, `Expected >= 1500 EN words, got ${enDb.length}`);
  assert.ok(zhDb.length >= 2329, `Expected >= 2329 ZH words, got ${zhDb.length}`);

  assert.equal(detectQueryLanguage('爱'), 'zh');
  assert.equal(detectQueryLanguage('xuéxí'), 'pinyin');
  assert.equal(detectQueryLanguage('yêu thương'), 'vi');
  assert.equal(detectQueryLanguage('love'), 'en');

  const mulberry = LongmanEngine.lookup('mulberry');
  assert.ok(mulberry?.isFound && mulberry.lang === 'en' && mulberry.deepBundle?.academicProfile);

  const zhStudy = LongmanEngine.lookup('学习');
  assert.ok(zhStudy?.isFound && zhStudy.lang === 'zh' && zhStudy.pinyin.includes('xué'));
  assert.ok(zhStudy.deepBundle?.academicProfile);

  const pyLookup = LongmanEngine.lookup('xuéxí');
  assert.ok(pyLookup?.isFound && pyLookup.hanzi === '学习');

  const revVi = LongmanEngine.lookup('hạnh phúc');
  assert.ok(revVi?.isFound, 'Expected reverse Vietnamese lookup to succeed');

  const sugg = LongmanEngine.getSearchSuggestions('lov', 5);
  assert.ok(sugg.some((s) => s.word === 'love'));

  const audit = LongmanEngine.auditDictionaryQuality(enDb, zhDb);
  assert.equal(audit.enTotal, enDb.length);
  assert.equal(audit.zhTotal, zhDb.length);
  assert.ok(audit.coreCuratedTotal >= Object.keys(LONGMAN_CORE_DICTIONARY).length);
  assert.ok(audit.healthScore >= 0 && audit.healthScore <= 100);
});

test('No hardcoded Minh Anh remains in dictionary service or modal component', () => {
  const dictSvc = fs.readFileSync(path.join(rootDir, 'client/src/services/longmanDictionary.js'), 'utf8');
  const modalSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/BilingualDictionaryModal.jsx'), 'utf8');
  assert.ok(!/Minh Anh/i.test(dictSvc), 'longmanDictionary.js must not hardcode Minh Anh');
  assert.ok(!/Minh Anh/i.test(modalSrc), 'BilingualDictionaryModal.jsx must not hardcode Minh Anh');
  assert.ok(modalSrc.includes('VocabDeepExamplesPanel'), 'Modal must embed VocabDeepExamplesPanel');
  assert.ok(modalSrc.includes('adminApi.saveVocab') && modalSrc.includes('adminApi.saveChinese'), 'Admin editor must wire live SQLite CRUD');
});

test('AI Copilot canonical actions and Worker dictionary endpoints are wired securely', () => {
  assert.ok(LEARNER_SAFE_ACTION_TYPES.has('DICT_LOOKUP'));
  assert.ok(ADMIN_ONLY_ACTION_TYPES.has('DICT_AUDIT'));

  const parsed = parseAllSystemActions(
    'Ok!\n:::system_action\n{"type":"DICT_LOOKUP","label":"Tra love","payload":{"term":"love"}}\n:::\n:::system_action\n{"type":"DICT_AUDIT","label":"Audit","payload":{}}\n:::'
  );
  assert.equal(parsed.actions.length, 2);
  assert.equal(parsed.actions[0].isAdminAction, false);
  assert.equal(parsed.actions[1].isAdminAction, true);

  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/dictionary/lookup'"));
  assert.ok(workerSrc.includes("'/api/v1/dictionary/ai-analyze'"));
  assert.ok(workerSrc.includes('api.dictionaryapi.dev'));
  assert.ok(workerSrc.includes('passwordChangeBlockedResponse(actor)'));

  const drawerSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/GlobalAiCopilotDrawer.jsx'), 'utf8');
  assert.ok(drawerSrc.includes("case 'DICT_LOOKUP':") && drawerSrc.includes("case 'DICT_AUDIT':"));
  assert.ok(drawerSrc.includes('refreshLiveSystemSnapshot(true)'));

  const dashSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/KidsEnglishDashboard.jsx'), 'utf8');
  assert.ok(dashSrc.includes('BilingualDictionaryModal') && dashSrc.includes('kids-open-bilingual-dict'));
  assert.ok(!/MẸO GHI NHỚ LONGMAN CHO MINH ANH/i.test(dashSrc));
});

test('Multi-language Google Translate Hub & Armenian (hy <-> vi) dictionary pack work end-to-end', async () => {
  assert.ok(TRANSLATOR_LANGUAGES.length >= 15);
  assert.ok(TRANSLATOR_LANGUAGES.some((l) => l.code === 'hy'));
  assert.ok(ARMENIAN_VI_STARTER_DICT.length >= 16);

  assert.equal(
    buildGoogleTranslateUrl('', 'hy', 'vi'),
    'https://translate.google.com/?hl=vi&sl=hy&tl=vi&op=translate'
  );
  assert.equal(
    buildGoogleTranslateUrl('Բարև', 'hy', 'vi'),
    `https://translate.google.com/?hl=vi&sl=hy&tl=vi&text=${encodeURIComponent('Բարև')}&op=translate`
  );
  // Invalid lang codes safely default to hy -> vi
  assert.equal(
    buildGoogleTranslateUrl('', 'javascript:alert(1)', 'auto'),
    'https://translate.google.com/?hl=vi&sl=hy&tl=vi&op=translate'
  );

  assert.equal(detectQueryLanguage('Բարև'), 'hy');
  const hyHello = LongmanEngine.lookup('Բարև');
  assert.ok(hyHello?.isFound && hyHello.lang === 'hy' && hyHello.meaning === 'Xin chào');

  const trHyToVi = await LongmanEngine.translateText('Բարև', { sl: 'hy', tl: 'vi' });
  assert.equal(trHyToVi.translatedText, 'Xin chào');
  assert.equal(trHyToVi.provider, 'offline-hy-vi-starter');

  const trViToHy = await LongmanEngine.translateText('Cảm ơn', { sl: 'vi', tl: 'hy' });
  assert.equal(trViToHy.translatedText, 'Շնորհակալություն');

  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/dictionary/translate'"));
  assert.ok(workerSrc.includes("hy: 'Armenian"));

  const modalSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/BilingualDictionaryModal.jsx'), 'utf8');
  assert.ok(modalSrc.includes("activeTab === 'translate'") && modalSrc.includes('ARMENIAN_VI_STARTER_DICT'));
  assert.ok(modalSrc.includes('https://translate.google.com/?hl=vi&sl=hy&tl=vi&op=translate'));

  const palSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/GlobalCommandPalette.jsx'), 'utf8');
  assert.ok(palSrc.includes('act_google_translate'));

  const launcherSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/AppLauncherDrawer.jsx'), 'utf8');
  assert.ok(launcherSrc.includes('Dịch hy↔vi'));
});
