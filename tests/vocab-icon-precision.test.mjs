import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VOCABULARY_DATABASE } from '../client/src/constants/kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE } from '../client/src/constants/chineseDictionaryDatabase.js';
import { getVocabIconUrl } from '../client/src/constants/vocabIcons.js';
import {
  EN_SEMANTIC_FLUENT_OVERRIDES,
  ZH_SEMANTIC_EMOJI_OVERRIDES,
  getSemanticFluentEmoji
} from '../client/src/constants/vocabSemanticIcons.js';
import { FLUENT_3D_CODES, emojiToFluentCode, getFluent3DEmojiUrl } from '../client/src/data/fluent3dEmojiMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'client/public');

test('All EN and ZH semantic icon overrides exist in local FLUENT_3D_CODES', () => {
  for (const [slug, emoji] of Object.entries(EN_SEMANTIC_FLUENT_OVERRIDES)) {
    const code = emojiToFluentCode(emoji);
    assert.ok(FLUENT_3D_CODES.has(code), `EN override "${slug}" -> "${emoji}" (${code}) missing from FLUENT_3D_CODES`);
  }
  for (const [id, emoji] of Object.entries(ZH_SEMANTIC_EMOJI_OVERRIDES)) {
    const code = emojiToFluentCode(emoji);
    assert.ok(FLUENT_3D_CODES.has(code), `ZH override "${id}" -> "${emoji}" (${code}) missing from FLUENT_3D_CODES`);
  }
});

test('English vocabulary achieves >= 99% local 3D WebP coverage with zero broken file refs', () => {
  let with3d = 0;
  let customCount = 0;
  let fluentCount = 0;

  for (const w of VOCABULARY_DATABASE) {
    const customUrl = getVocabIconUrl(w, w.word);
    const semEmoji = getSemanticFluentEmoji(w, w.word);
    const resolvedUrl =
      customUrl ||
      (semEmoji ? getFluent3DEmojiUrl(semEmoji) : null) ||
      (w.image ? getFluent3DEmojiUrl(w.image) : null);

    if (resolvedUrl) {
      with3d += 1;
      if (customUrl) customCount += 1;
      else fluentCount += 1;
      const rel = resolvedUrl.replace(/^\//, '').replace(/\//g, path.sep);
      assert.ok(fs.existsSync(path.join(publicDir, rel)), `Missing EN 3D icon on disk: ${resolvedUrl} (${w.word})`);
    }
  }

  const pct = (with3d / VOCABULARY_DATABASE.length) * 100;
  assert.ok(pct >= 99, `Expected >= 99% EN 3D WebP coverage, got ${pct.toFixed(2)}% (${with3d}/${VOCABULARY_DATABASE.length})`);
  assert.ok(customCount >= 540 && fluentCount >= 940, `Unexpected EN split: custom=${customCount}, fluent=${fluentCount}`);

  assert.equal(getSemanticFluentEmoji({ word: 'sell' }), '🏷️');
  assert.equal(getSemanticFluentEmoji({ word: 'library' }), '🏛️');
  assert.equal(getSemanticFluentEmoji({ word: 'article' }), '📰');
  assert.equal(getSemanticFluentEmoji({ word: 'answer' }), '✅');
  assert.equal(getSemanticFluentEmoji({ word: 'semi truck' }), '🚚');
  assert.equal(getSemanticFluentEmoji({ word: 'fingerprint' }), '🔍');
});

test('Chinese dictionary preserves 539 bespoke/Pixar 3D icons, >= 99.5% total 3D coverage & semantic upgrades', () => {
  const byId = (id) => CHINESE_DICTIONARY_DATABASE.find((e) => e.id === id);
  const customOrPixarCount = CHINESE_DICTIONARY_DATABASE.filter(
    (e) => e.icon3dSource === 'custom_3d' || e.icon3dSource === 'pixar_3d'
  ).length;
  const total3d = CHINESE_DICTIONARY_DATABASE.filter((e) => Boolean(e.icon3dUrl)).length;
  assert.ok(customOrPixarCount >= 539, `Expected >= 539 bespoke/Pixar 3D icons in ZH dict, got ${customOrPixarCount}`);
  assert.ok((total3d / CHINESE_DICTIONARY_DATABASE.length) * 100 >= 99.5, `Expected >= 99.5% ZH 3D WebP coverage, got ${total3d}/${CHINESE_DICTIONARY_DATABASE.length}`);

  assert.equal(byId('zh-cos-06')?.icon3dUrl?.split('/').pop(), 'uranus.webp');
  assert.equal(byId('zh-cl-54')?.icon3dUrl?.split('/').pop(), 'mulberry.webp');
  assert.equal(byId('zh-cl-54')?.hexColor, '#C54B8C');
  assert.equal(byId('zh-lm-01')?.icon3dUrl?.split('/').pop(), 'pyramid.webp');
  assert.equal(byId('zh-veh-03')?.icon3dUrl?.split('/').pop(), 'excavator.webp');
  assert.equal(byId('zh-part6-077')?.emoji, '🏷️');
  assert.equal(byId('zh-h1-23')?.emoji, '🏛️');
  assert.equal(byId('zh-part6-096')?.emoji, '📡');

  const smartIconSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/VocabSmartIcon.jsx'), 'utf8');
  assert.ok(smartIconSrc.includes('getFluent3DEmojiUrl') && smartIconSrc.includes('getSemanticFluentEmoji'));

  const arenaSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/superArenaEngine.js'), 'utf8');
  assert.ok(arenaSrc.includes('getSemanticFluentEmoji'));
});
