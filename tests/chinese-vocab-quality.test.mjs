import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CHINESE_DICTIONARY_DATABASE,
  CHINESE_TOPICS,
  ZH_DEPRECATED_ID_ALIASES
} from '../client/src/constants/chineseDictionaryDatabase.js';
import { getChineseVocabMasterDirectory } from '../client/src/utils/hsk30MasterTaxonomy.js';
import { getChineseDeepVocabBundle } from '../client/src/utils/chineseDeepVocabEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'client/public');

test('Chinese dictionary has >= 2,320 unique entries, zero duplicates, clean topics, and valid ID aliases', () => {
  assert.ok(
    CHINESE_DICTIONARY_DATABASE.length >= 2320,
    `Expected >= 2320 unique entries, got ${CHINESE_DICTIONARY_DATABASE.length}`
  );

  const ids = new Set();
  const hanzis = new Set();
  const examples = new Set();
  const dupIds = [];
  const dupHanzi = [];
  const dupExamples = [];

  for (const e of CHINESE_DICTIONARY_DATABASE) {
    if (ids.has(e.id)) dupIds.push(e.id);
    ids.add(e.id);
    if (hanzis.has(e.hanziClean)) dupHanzi.push(e.hanziClean);
    hanzis.add(e.hanziClean);
    if (e.exampleZh) {
      if (examples.has(e.exampleZh)) dupExamples.push(e.id);
      examples.add(e.exampleZh);
    }
    assert.notEqual(e.emoji, '🀄', `${e.id} (${e.hanziClean}) must not use generic mahjong fallback emoji`);
  }

  assert.deepEqual(dupIds, [], `Duplicate IDs found: ${dupIds.join(', ')}`);
  assert.deepEqual(dupHanzi, [], `Duplicate Hanzi found: ${dupHanzi.join(', ')}`);
  assert.deepEqual(dupExamples, [], `Duplicate exampleZh found: ${dupExamples.join(', ')}`);

  assert.ok(CHINESE_TOPICS.length <= 40, `Expected <= 40 canonical topics, got ${CHINESE_TOPICS.length}`);

  const dir = getChineseVocabMasterDirectory(CHINESE_DICTIONARY_DATABASE);
  const themes = [...dir.themesById.values()];
  assert.equal(themes.length, 18, 'Must keep all 18 HSK 3.0 master themes');
  const emptyThemes = themes.filter((t) => (t.entries?.length || t.count || 0) === 0).map((t) => t.id);
  assert.deepEqual(emptyThemes, [], `Empty HSK 3.0 themes after normalization: ${emptyThemes.join(', ')}`);

  for (const [oldId, newId] of Object.entries(ZH_DEPRECATED_ID_ALIASES)) {
    assert.ok(!ids.has(oldId), `Deprecated alias ${oldId} should no longer be in main DB`);
    assert.ok(ids.has(newId), `Deprecated alias ${oldId} must point to valid canonical ID ${newId}`);
  }
});

test('All local 3D icons exist on disk, coverage >= 99%, and core meanings/icons are strictly accurate', () => {
  let with3d = 0;
  for (const e of CHINESE_DICTIONARY_DATABASE) {
    if (e.icon3dUrl) {
      with3d += 1;
      const rel = e.icon3dUrl.replace(/^\//, '').replace(/\//g, path.sep);
      assert.ok(fs.existsSync(path.join(publicDir, rel)), `Missing 3D icon file: ${e.icon3dUrl} (${e.id})`);
    }
  }
  const pct = (with3d / CHINESE_DICTIONARY_DATABASE.length) * 100;
  assert.ok(pct >= 99, `Expected >= 99% 3D icon coverage, got ${pct.toFixed(1)}% (${with3d}/${CHINESE_DICTIONARY_DATABASE.length})`);

  const byId = (id) => CHINESE_DICTIONARY_DATABASE.find((e) => e.id === id);
  assert.equal(byId('zh-core-01')?.enWord, 'hello');
  assert.ok(byId('zh-core-01')?.exampleZh.includes('你好'));
  assert.notEqual(byId('zh-core-01')?.icon3dUrl?.split('/').pop(), 'clap.webp');
  assert.equal(byId('zh-core-04')?.enWord, 'goodbye');
  assert.equal(byId('zh-core-07')?.enWord, 'friend');
  assert.ok(byId('zh-core-07')?.has3DIcon, '朋友 must have a 3D icon');
  assert.equal(byId('zh-f03')?.hanzi, '姐姐');
  assert.equal(byId('zh-f04')?.hanzi, '哥哥');
  assert.equal(byId('zh-f04')?.meaning, 'anh trai');
  assert.equal(byId('zh-h1-01')?.icon3dUrl?.split('/').pop(), 'zh_today.webp');
  assert.equal(byId('zh-h1-02')?.icon3dUrl?.split('/').pop(), 'zh_tomorrow.webp');
  assert.equal(byId('zh-h1-03')?.icon3dUrl?.split('/').pop(), 'zh_yesterday.webp');
  assert.equal(byId('zh-h1-04')?.icon3dUrl?.split('/').pop(), 'zh_time.webp');
  assert.equal(byId('zh-h1-19')?.enWord, 'giant panda');
  assert.equal(byId('zh-h1-19')?.icon3dUrl?.split('/').pop(), '1f43c.webp');
  assert.equal(byId('zh-h1-20')?.enWord, 'piano');
  assert.ok(byId('zh-h1-20')?.exampleZh.includes('钢琴'));
  assert.notEqual(byId('zh-cy-07')?.enWord, 'pinwheel');
  assert.notEqual(byId('zh-cy-09')?.enWord, 'bulldozer');
  assert.equal(byId('zh-cute-01')?.hanzi, '饭馆');

  // All 72 new cute entries must include their exact target word in exampleZh
  for (const e of CHINESE_DICTIONARY_DATABASE.filter((x) => x.id.startsWith('zh-cute-'))) {
    assert.ok(e.exampleZh.includes(e.hanziClean), `${e.id} (${e.hanziClean}) example must contain target word`);
    assert.ok(e.has3DIcon, `${e.id} (${e.hanziClean}) must have a 3D icon`);
  }
});

test('Exact stroke counts, complete tone labels, and enriched usageNotes across 100% of entries', () => {
  const byId = (id) => CHINESE_DICTIONARY_DATABASE.find((e) => e.id === id);
  assert.equal(byId('zh-h1-01')?.strokes, 8, '今天 is 8 strokes');
  assert.equal(byId('zh-h1-02')?.strokes, 12, '明天 is 12 strokes');
  assert.equal(byId('zh-cl-01')?.strokes, 23, '绯红色 is 23 strokes (not fake 81)');
  assert.equal(byId('zh-h1-08')?.strokes, 4, '风 is 4 strokes (not fake 56)');

  for (const e of CHINESE_DICTIONARY_DATABASE) {
    const cjk = (e.hanziClean.match(/[\u4e00-\u9fff]/g) || []).length;
    assert.ok(e.strokes >= cjk && e.strokes <= cjk * 30, `Bad stroke count for ${e.id} (${e.hanziClean}): ${e.strokes}`);
    const toneCount = (String(e.tone || '').match(/Thanh\s*[1-4]|nhẹ|khinh/gi) || []).length;
    assert.ok(
      toneCount >= cjk || String(e.tone || '').includes('→'),
      `Incomplete tone label for ${e.id} (${e.hanziClean}): "${e.tone}"`
    );
    assert.ok((e.usageNote || '').length >= 25, `Short usageNote for ${e.id} (${e.hanziClean}): "${e.usageNote}"`);
    assert.ok(!/[āēīōūǖǎěǐǒǔǚ]/.test(e.viPhonetic || ''), `Raw Pinyin diacritic leaked into viPhonetic for ${e.id}: "${e.viPhonetic}"`);
  }
});

test('chineseDeepVocabEngine generates semantically accurate structures and examples', () => {
  const byHz = (hz) => CHINESE_DICTIONARY_DATABASE.find((e) => e.hanziClean === hz);

  const baba = getChineseDeepVocabBundle(byHz('爸爸'));
  assert.ok(!baba.structures.some((s) => s.sampleZh.includes('桌子')), '爸爸 must not be placed on a table');
  assert.ok(!baba.examples20.some((x) => x.zh.includes('桌子')), '爸爸 examples must not place dad on a table');
  assert.ok(baba.morphology[3].value.includes('yí wèi bàba'), '一位爸爸 must apply 一 tone sandhi (yí)');

  const panda = getChineseDeepVocabBundle(byHz('大熊猫'));
  assert.ok(panda.morphology[3].value.includes('yì zhī dà xióngmāo'), '一只大熊猫 must apply 一 tone sandhi (yì)');

  for (const posIdiom of ['马到成功', '一路顺风', '心想事成', '一石二鸟']) {
    const b = getChineseDeepVocabBundle(byHz(posIdiom));
    assert.ok(!b.structures[0].sampleZh.includes('千万别'), `Positive idiom ${posIdiom} must not be negated with 千万别`);
  }

  const sleep = getChineseDeepVocabBundle(byHz('睡觉'));
  assert.ok(sleep.structures[0].samplePy.includes('shuì le yí cì jiào'), `睡觉 must split Pinyin: ${sleep.structures[0].samplePy}`);

  const hospital = getChineseDeepVocabBundle(byHz('医院'));
  assert.ok(!hospital.examples20.some((x) => x.zh.includes('逛一逛')), '医院 must not invite strolling for fun');

  const hungry = getChineseDeepVocabBundle(byHz('饿'));
  assert.ok(!hungry.structures.some((s) => s.sampleZh.includes('作品') || s.sampleZh.includes('表扬')), '饿 must not describe an artwork or praised answer');
});

test('KawaiiZhStickerStage remains strictly static and GPU-lightweight', () => {
  const src = fs.readFileSync(path.join(rootDir, 'client/src/components/KawaiiZhStickerStage.jsx'), 'utf8');
  const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  assert.ok(!/animate-(bounce|spin|pulse|ping)/.test(codeOnly), 'KawaiiZhStickerStage must not use infinite Tailwind animations');
  assert.ok(!codeOnly.includes('backdrop-blur'), 'KawaiiZhStickerStage must not add backdrop-blur per card');
});
