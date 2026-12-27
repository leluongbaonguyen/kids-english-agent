import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENGLISH_CONNECTED_SPEECH_CATEGORIES,
  CHINESE_CONNECTED_SPEECH_CATEGORIES,
  CONNECTED_SPEECH_DIALOGUES,
  CONNECTED_SPEECH_QUIZ_BANK,
  CONNECTED_SPEECH_STATS
} from '../client/src/data/connectedSpeechDatabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v104 Connected Speech Database covers full bilingual Linking, Elision, Assimilation, Reduction & Ellipsis rules with zero duplicates', () => {
  assert.equal(ENGLISH_CONNECTED_SPEECH_CATEGORIES.length, 8);
  assert.equal(CHINESE_CONNECTED_SPEECH_CATEGORIES.length, 5);
  assert.equal(CONNECTED_SPEECH_STATS.enItems, 60);
  assert.equal(CONNECTED_SPEECH_STATS.zhItems, 37);
  assert.equal(CONNECTED_SPEECH_DIALOGUES.length, 8);
  assert.equal(CONNECTED_SPEECH_QUIZ_BANK.length, 20);

  const allItems = [
    ...ENGLISH_CONNECTED_SPEECH_CATEGORIES.flatMap((c) => c.items),
    ...CHINESE_CONNECTED_SPEECH_CATEGORIES.flatMap((c) => c.items)
  ];
  const ids = new Set(allItems.map((i) => i.id));
  assert.equal(ids.size, allItems.length, 'Every connected-speech example must have a unique ID');

  for (const item of allItems) {
    assert.ok(item.written && item.spoken && item.ipa && item.viRead && item.meaning && item.audioText);
    assert.ok(Array.isArray(item.markedParts) && item.markedParts.length >= 2, `Item ${item.id} needs visual breakdown parts`);
    assert.ok(item.explain && item.trap);
  }

  // Must explicitly include Conversational Ellipsis ("Bỏ từ") in BOTH English and Chinese
  assert.ok(ENGLISH_CONNECTED_SPEECH_CATEGORIES.some((c) => c.kind === 'ellipsis' && c.items.length >= 8));
  assert.ok(CHINESE_CONNECTED_SPEECH_CATEGORIES.some((c) => c.kind === 'ellipsis' && c.items.length >= 8));

  const quizIds = new Set(CONNECTED_SPEECH_QUIZ_BANK.map((q) => q.id));
  assert.equal(quizIds.size, CONNECTED_SPEECH_QUIZ_BANK.length);
  for (const q of CONNECTED_SPEECH_QUIZ_BANK) {
    assert.ok(q.options.includes(q.answer), `Quiz ${q.id} answer must be in options`);
    assert.ok(q.audioText && q.explain);
  }
});

test('v104 ConnectedSpeechMasterStudio wires cleanly into Phonetics, English Theory, Chinese Theory, Daily Scenarios, HomeHub & SW v104', () => {
  const studioSrc = readText('client/src/components/ConnectedSpeechMasterStudio.jsx');
  const phoneticsSrc = readText('client/src/components/PhoneticMasterChartsPage.jsx');
  const enTheorySrc = readText('client/src/components/EnglishTheoryMasterPage.jsx');
  const zhTheorySrc = readText('client/src/components/ChineseTheoryMasterPage.jsx');
  const scenariosSrc = readText('client/src/components/DailyScenariosStudioPage.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const swSrc = readText('client/public/sw.js');

  assert.ok(studioSrc.includes('data-connected-speech-studio="true"'));
  assert.ok(!studioSrc.includes('backdrop-blur'), 'Zero backdrop-blur in ConnectedSpeechMasterStudio');
  assert.ok(phoneticsSrc.includes('ConnectedSpeechMasterStudio') && phoneticsSrc.includes('data-open-connected-speech-tab="true"'));
  assert.ok(phoneticsSrc.includes('grid-cols-2 lg:grid-cols-4'), 'Preserves mobile-app-pro 2x2/4x1 mode switcher contract');
  assert.ok(enTheorySrc.includes('data-en-theory-connected-link="true"'));
  assert.ok(zhTheorySrc.includes('data-zh-theory-connected-link="true"'));
  assert.ok(scenariosSrc.includes('data-scenarios-connected-link="true"'));
  assert.ok(homeSrc.includes('Nối–Bỏ Từ Giao Tiếp'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v116'"));
});
