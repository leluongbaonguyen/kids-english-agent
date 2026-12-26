import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  UNIQUE_DOMAIN_PHOTO_MAP,
  extractQuestionFacts,
  compileUniqueVisualForQuestion,
  assignUniqueVisualsToExam
} from '../client/src/services/examUniqueVisualEngine.js';
import { expandHskExamTo100 } from '../client/src/services/hsk100QuestionComposer.js';
import { getEnglishExamCatalog } from '../client/src/constants/englishExamsBlueprint.js';
import { buildEnglishExamFromMeta } from '../client/src/services/englishExamContentBank.js';

function readText(rel) {
  return fs.readFileSync(path.resolve(rel), 'utf8');
}

test('Semantic entity extraction maps exact domains accurately (NO tea->coffee or snow->mountain mismatches!)', () => {
  const teaFacts = extractQuestionFacts({
    promptZh: '对话中，男的最后点了什么饮料？',
    audioText: '女：咖啡还是绿茶？ 男：给我来一杯热绿茶吧，不要加糖！'
  }, 'zh');
  assert.equal(teaFacts.domain, 'tea_house', 'Green tea question must map to tea_house, NOT coffee_shop');

  const snowFacts = extractQuestionFacts({
    promptZh: '今天天气怎么样？',
    audioText: '外面正在下大雪，非常冷。'
  }, 'zh');
  assert.equal(snowFacts.domain, 'snow_winter', 'Snow question must map to snow_winter, NOT mountain_trail');

  const trainFacts = extractQuestionFacts({
    promptZh: '去北京的高铁几点开车？',
    audioText: '男：几点开车？ 女：九点半开车，现在才八点四十五，在三号检票口候车。'
  }, 'zh');
  assert.equal(trainFacts.domain, 'train_station');
  assert.ok(trainFacts.times.includes('09:30') && trainFacts.times.includes('08:45'));
  assert.ok(trainFacts.codes.some((c) => c.includes('三号检票口') || c.includes('检票口')));

  const appleFacts = extractQuestionFacts({
    promptZh: '买水果对话，男的一共要付多少钱？',
    audioText: '十块钱一斤，买三斤算你二十五块！'
  }, 'zh');
  assert.equal(appleFacts.domain, 'fruit_market');
  assert.ok(appleFacts.prices.some((p) => p.includes('10') || p.includes('十')));

  const dentalFacts = extractQuestionFacts({
    promptEn: 'What time is the rescheduled dental appointment?',
    audioText: 'Westbrook Dental Clinic. Moved from 10:15 to 11:00 a.m.'
  }, 'en');
  assert.equal(dentalFacts.domain, 'dental_clinic');
  assert.ok(dentalFacts.times.includes('10:15') && dentalFacts.times.includes('11:00'));

  const kitchenFacts = extractQuestionFacts({
    promptEn: 'Why must the kitchen use a separate sanitized pan?',
    audioText: 'Chef: Table 8 has a severe peanut allergy.'
  }, 'en');
  assert.equal(kitchenFacts.domain, 'home_kitchen', 'Chef cooking in a kitchen with a peanut allergy must show home_kitchen dietary exhibit, NOT hospital!');
  assert.equal(kitchenFacts.isMenuAllergy, true);
});

test('100-question HSK & English exams have 100/100 UNIQUE visual signatures and ZERO repeated DSLR photo files', async () => {
  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    return JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', file), 'utf8'));
  };

  // 1. Test HSK 1–9 Flagship CBT expanded to 100 questions
  const cbtExams = JSON.parse(readText('client/public/data/hsk30/cbt-exams.json'));
  for (const rawEx of [cbtExams[0], cbtExams[3], cbtExams[cbtExams.length - 1]]) {
    const ex = await expandHskExamTo100(rawEx, { shardLoader: localShardLoader });
    assert.equal(ex.questions.length, 100);
    const sigs = new Set();
    const uids = new Set();
    const photos = new Set();
    for (const q of ex.questions) {
      assert.ok(q.visual, `${ex.id} question ${q.id} must have a visual`);
      assert.ok(q.visual.uniqueId && !uids.has(q.visual.uniqueId), `Duplicate uniqueId in ${ex.id}: ${q.visual.uniqueId}`);
      assert.ok(q.visual.signature && !sigs.has(q.visual.signature), `Duplicate signature in ${ex.id}: ${q.visual.signature}`);
      uids.add(q.visual.uniqueId);
      sigs.add(q.visual.signature);
      if (q.visual.photoUrl) {
        assert.ok(!photos.has(q.visual.photoUrl), `Repeated DSLR photo inside single HSK exam ${ex.id}: ${q.visual.photoUrl}`);
        photos.add(q.visual.photoUrl);
      }
    }
    assert.equal(sigs.size, 100, `${ex.id} must achieve 100/100 unique visual signatures`);
  }

  // 2. Test IELTS, TOEIC & VSTEP 100-question exams
  for (const track of ['ielts', 'toeic', 'vstep']) {
    const meta = getEnglishExamCatalog(track)[0];
    const ex = buildEnglishExamFromMeta(meta, { fullLength: false });
    assert.equal(ex.questions.length, 100);
    const sigs = new Set();
    const uids = new Set();
    const photos = new Set();
    for (const q of ex.questions) {
      assert.ok(q.visual, `${track} question ${q.id} must have a visual`);
      assert.ok(q.visual.uniqueId && !uids.has(q.visual.uniqueId), `Duplicate uniqueId in ${track}: ${q.visual.uniqueId}`);
      assert.ok(q.visual.signature && !sigs.has(q.visual.signature), `Duplicate signature in ${track}: ${q.visual.signature}`);
      uids.add(q.visual.uniqueId);
      sigs.add(q.visual.signature);
      if (q.visual.photoUrl) {
        assert.ok(!photos.has(q.visual.photoUrl), `Repeated DSLR photo inside single ${track} exam: ${q.visual.photoUrl}`);
        photos.add(q.visual.photoUrl);
      }
    }
    assert.equal(sigs.size, 100, `${track} exam must achieve 100/100 unique visual signatures`);
  }
});

test('Zero recycled photo aliases in UNIQUE_DOMAIN_PHOTO_MAP, all 31 JPGs exist on disk & safety invariants hold (v66)', () => {
  const seenUrls = new Map();
  const entries = Object.entries(UNIQUE_DOMAIN_PHOTO_MAP);
  assert.ok(entries.length >= 31, `Expected >= 31 unique domain photos, got ${entries.length}`);
  for (const [domain, url] of entries) {
    assert.ok(!seenUrls.has(url), `Photo URL ${url} must NOT be recycled across domains (${seenUrls.get(url)} vs ${domain})`);
    seenUrls.set(url, domain);
    const absPath = path.resolve('client/public', url.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing exam photo file on disk for ${domain}: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size >= 20 * 1024, `Exam photo ${url} is suspiciously small (${stat.size} bytes)`);
  }

  // Confirm strict masking protects listening answers
  const strictVis = compileUniqueVisualForQuestion({
    question: {
      id: 'strict_q1',
      skill: 'listening',
      type: 'mcq',
      promptZh: '去北京的高铁几点开车？',
      audioText: '男：几点开车？ 女：九点半开车，改到了18号登机口。'
    },
    qIdx: 0,
    examId: 'strict_test',
    lang: 'zh',
    isStrictExam: true
  });
  assert.equal(strictVis.isStrictHidden, true);
  assert.equal(strictVis.codes.length, 0);

  // Confirm renderer avoids heavy blur/infinite CSS loops & wires editorial_vector
  const svgSrc = readText('client/src/components/ExamEditorialSvgScenes.jsx');
  const artworkSrc = readText('client/src/components/ExamVisualArtwork.jsx');
  assert.ok(svgSrc.includes('data-unique-vector-scene=') && !svgSrc.includes('backdrop-blur') && !svgSrc.includes('animate-'));
  assert.ok(artworkSrc.includes('ExamEditorialSvgScene') && artworkSrc.includes('strictMask'));
  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v66'"));
});
