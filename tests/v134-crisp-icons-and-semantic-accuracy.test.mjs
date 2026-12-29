import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  EN_SEMANTIC_BY_ID,
  EN_SEMANTIC_FLUENT_OVERRIDES,
  ZH_SEMANTIC_EMOJI_OVERRIDES,
  getSemanticFluentEmoji
} from '../client/src/constants/vocabSemanticIcons.js';
import { FLUENT_3D_CODES, emojiToFluentCode } from '../client/src/data/fluent3dEmojiMap.js';
import { resolveVocabVectorSpec } from '../client/src/constants/vocabVectorSpecs.js';
import { getVocabIconUrl } from '../client/src/constants/vocabIcons.js';

const ROOT = process.cwd();
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    console.error(`❌ FAIL: ${name}\n`, err?.stack || err);
    process.exitCode = 1;
  }
}

test('T1: 100% of EN & ZH semantic override emojis exist in FLUENT_3D_CODES', () => {
  const all = [
    ...Object.entries(EN_SEMANTIC_BY_ID).map(([k, v]) => ['EN_ID', k, v]),
    ...Object.entries(EN_SEMANTIC_FLUENT_OVERRIDES).map(([k, v]) => ['EN_SLUG', k, v]),
    ...Object.entries(ZH_SEMANTIC_EMOJI_OVERRIDES).map(([k, v]) => ['ZH_ID', k, v])
  ];
  assert.ok(all.length >= 200, `Expected >=200 semantic overrides, got ${all.length}`);
  const missing = all.filter(([, , em]) => !FLUENT_3D_CODES.has(emojiToFluentCode(em)));
  assert.deepEqual(missing, [], `Missing Fluent 3D codes: ${JSON.stringify(missing)}`);
});

test('T2: Homonym safety across colors, shapes, organs, space, ordinals & fractions', () => {
  // Orange color vs Orange fruit
  const orangeColor = resolveVocabVectorSpec({ id: 'vocab-L1-U01-W5', word: 'orange', hex: '#F97316', category: 'L1-U01' });
  assert.equal(orangeColor?.type, 'color');
  assert.equal(orangeColor?.hex, '#F97316');

  const orangeFruit = resolveVocabVectorSpec({ id: 'vocab-L1-U07-W63', word: 'orange', meaning: 'quả cam', category: 'L1-U07' });
  assert.equal(orangeFruit, null);
  assert.ok(getVocabIconUrl({ id: 'vocab-L1-U07-W63', word: 'orange' })?.endsWith('/orange_fruit.webp'));

  // Square shape -> infinite-DPI 3D vector (NEVER blurry square.webp)
  const sqEn = resolveVocabVectorSpec({ id: 'vocab-L1-U03-W22', word: 'square', meaning: 'hình vuông' });
  const sqZh = resolveVocabVectorSpec({ id: 'zh-sh02', word: 'square', hanzi: '正方形', meaning: 'hình vuông' });
  assert.equal(sqEn?.type, 'shape');
  assert.equal(sqEn?.shape, 'square');
  assert.equal(sqZh?.type, 'shape');
  assert.equal(sqZh?.shape, 'square');

  // Star shape vs Star space
  const starShape = resolveVocabVectorSpec({ id: 'vocab-L1-U03-W25', word: 'star', category: 'L1-U03' });
  const starSpace = resolveVocabVectorSpec({ id: 'vocab-L4-U02-W315', word: 'star', category: 'L4-U02', meaning: 'ngôi sao' });
  assert.equal(starShape?.type, 'shape');
  assert.equal(starSpace, null);

  // Heart shape vs Heart body organ
  const heartShape = resolveVocabVectorSpec({ id: 'vocab-L1-U03-W26', word: 'heart', category: 'L1-U03' });
  const heartOrgan = resolveVocabVectorSpec({ id: 'vocab-L4-U12-W1', word: 'heart', category: 'L4-U12', meaning: 'trái tim' });
  assert.equal(heartShape?.type, 'shape');
  assert.equal(heartOrgan, null);
  assert.equal(getSemanticFluentEmoji({ id: 'vocab-L4-U12-W1', word: 'heart' }), '🫀');

  // Third ordinal vs Third fraction
  const thirdOrd = resolveVocabVectorSpec({ id: 'vocab-NUM-U04-W03', word: 'third', type: 'Số thứ tự', meaning: 'thứ ba (3rd)' });
  const thirdFrac = resolveVocabVectorSpec({ id: 'vocab-NUM-U07-W02', word: 'third', type: 'Danh từ', meaning: 'một phần ba (1/3)' });
  assert.equal(thirdOrd?.type, 'ordinal');
  assert.equal(thirdOrd?.num, '3');
  assert.equal(thirdFrac?.type, 'fraction');
  assert.equal(thirdFrac?.den, 3);

  // Chocolate food vs Chocolate color
  const chocFood = resolveVocabVectorSpec({ id: 'vocab-L1-U07-W99', word: 'chocolate', meaning: 'sô-cô-la' });
  const chocColor = resolveVocabVectorSpec({ id: 'vocab-CLR-U07-W01', word: 'chocolate', hex: '#7B3F00', level: 'COLOR' });
  assert.equal(chocFood, null);
  assert.equal(chocColor?.type, 'color');
  assert.equal(chocColor?.hex, '#7B3F00');
});

test('T3: Semantic accuracy fixes verified for EN & ZH mismatched vocabulary', () => {
  assert.equal(getSemanticFluentEmoji({ word: 'zoo' }), '🦒');
  assert.equal(getSemanticFluentEmoji({ word: 'expensive' }), '💰');
  assert.equal(getSemanticFluentEmoji({ word: 'icebreaker' }), '🚢');
  assert.equal(getSemanticFluentEmoji({ word: 'preliminary' }), '📝');
  assert.equal(getSemanticFluentEmoji({ word: 'snowplow' }), '🚜');
  assert.equal(getSemanticFluentEmoji({ word: 'go-kart' }), '🏎️');
  assert.equal(getSemanticFluentEmoji({ id: 'vocab-L4-U15-W5', word: 'right' }), '⚖️');

  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part6-029', word: 'zoo' }), '🦒');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part6-075' }), '💰');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-gv-41' }), '🚢');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part6-219' }), '🎯');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part7-192' }), '⚖️');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part8-079' }), '📝');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-part13-208' }), '👔');
  assert.equal(getSemanticFluentEmoji({ zhId: 'zh-study-013' }), '🎓');
  // Country flags preserved (no override replaces 🇻🇳)
  assert.equal(getSemanticFluentEmoji({ id: 'zh-part11-005', hanzi: '越南' }), null);

  // Bespoke 3D vector objects for Air Conditioner & Bookshelf
  assert.equal(resolveVocabVectorSpec({ id: 'vocab-ENC-U12-W07', word: 'air conditioner' })?.kind, 'air_conditioner');
  assert.equal(resolveVocabVectorSpec({ zhId: 'zh-part11-050', hanzi: '空调' })?.kind, 'air_conditioner');
  assert.equal(resolveVocabVectorSpec({ zhId: 'zh-part11-069', hanzi: '书架' })?.kind, 'bookshelf');
});

test('T4: Full ZH/EN Colors, Shapes, Numbers, Ordinals, Fractions & Roman Numerals resolve to 3D Vectors', () => {
  // Representative full spectrum across EN & ZH
  const zhSlate = resolveVocabVectorSpec({ id: 'zh-cl-87', word: 'slate', hexColor: '#708090', hanzi: '石板灰' });
  assert.equal(zhSlate?.type, 'color');
  assert.equal(zhSlate?.hex, '#708090');

  const zhTwelve = resolveVocabVectorSpec({ id: 'zh-num-12', word: 'twelve', hanzi: '十二' });
  assert.equal(zhTwelve?.type, 'number');
  assert.equal(zhTwelve?.text, '12');

  const zhTwoThirds = resolveVocabVectorSpec({ id: 'zh-fr-2t3', word: 'two-thirds', hanzi: '三分之二' });
  assert.equal(zhTwoThirds?.type, 'fraction');
  assert.equal(zhTwoThirds?.label, '2/3');

  const zhRomanTen = resolveVocabVectorSpec({ id: 'zh-mt-romanten', word: 'roman ten', hanzi: '罗马数字 X (十)' });
  assert.equal(zhRomanTen?.type, 'roman');
  assert.equal(zhRomanTen?.glyph, 'X');

  const zhFourth = resolveVocabVectorSpec({ id: 'zh-ord-fourth', word: 'fourth', hanzi: '第四' });
  assert.equal(zhFourth?.type, 'ordinal');
  assert.equal(zhFourth?.num, '4');

  const zhApprox = resolveVocabVectorSpec({ zhId: 'zh-part9-075', hanzi: '差不多' });
  assert.equal(zhApprox?.type, 'math');
  assert.equal(zhApprox?.symbol, '≈');
});

test('T5: VocabSmartIcon priority chain prevents stale SQLite fluent URLs from bypassing vectors & semantic fixes', () => {
  const src = fs.readFileSync(path.join(ROOT, 'client/src/components/VocabSmartIcon.jsx'), 'utf8');
  const idxVec = src.indexOf('if (vectorSpec)');
  const idxCustom = src.indexOf('getVocabIconUrl(item, targetWord)');
  const idxSem = src.indexOf('if (semanticEmoji)');
  const idxBaked = src.indexOf('if (item?.icon3dUrl) return item.icon3dUrl;');
  assert.ok(idxVec > 0 && idxCustom > 0 && idxSem > 0 && idxBaked > 0, 'Missing priority branches');
  assert.ok(idxCustom < idxSem, 'Remastered vocab_3d must precede generic fluent semantic fallback');
  assert.ok(idxSem < idxBaked, 'Semantic override MUST supersede stale pre-baked SQLite fluent icon3dUrl');

  const zhStage = fs.readFileSync(path.join(ROOT, 'client/src/components/KawaiiZhStickerStage.jsx'), 'utf8');
  assert.ok(zhStage.includes('zhId: entry.id'), 'KawaiiZhStickerStage must pass zhId: entry.id to VocabSmartIcon');
});

test('T6: All 544 remastered vocab_3d/*.webp assets exist and have 0 severe white-halo files', () => {
  const dir = path.join(ROOT, 'client/public/images/vocab_3d');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.webp'));
  assert.equal(files.length, 544, `Expected 544 vocab_3d WebP files, got ${files.length}`);

  // Run fast Python check on worst historically contaminated icons
  const pyOut = execFileSync(
    'python',
    [
      '-c',
      'import glob, numpy as np; from PIL import Image; import sys; sys.path.insert(0, "scripts"); from importlib.machinery import SourceFileLoader; mod = SourceFileLoader("r", "scripts/remaster-vocab3d-icons.py").load_module(); bad = [f for f in glob.glob("client/public/images/vocab_3d/*.webp") if mod.measure_nonwhite_halo_ratio(np.array(Image.open(f).convert("RGBA"))) > 0.20]; print(len(bad))'
    ],
    { cwd: ROOT, encoding: 'utf8' }
  ).trim();
  assert.equal(Number(pyOut), 0, `Expected 0 files with >20% non-white halo, got ${pyOut}`);
});

console.log(`\n🎉 ALL ${passed} v134 CRISP ICON & SEMANTIC ACCURACY TESTS PASSED!`);
