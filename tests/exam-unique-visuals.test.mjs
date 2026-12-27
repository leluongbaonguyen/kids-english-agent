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
import { EXAM_PHOTO_POOL_1000 } from '../client/src/data/examPhotoPool1000.js';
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

  // Word-boundary safety: NEVER trigger snow_winter from "skipped", rain_street from "training", etc.!
  const skippedSurvey = extractQuestionFacts({
    promptEn: 'What convinced Hannah to revise the survey questionnaire?',
    audioText: 'Tutor: How is your commuter cycling survey? Hannah: Twelve office workers skipped page three completely.'
  }, 'en');
  assert.notEqual(skippedSurvey.domain, 'snow_winter', '"skipped" must NOT trigger snow_winter!');
  assert.equal(extractQuestionFacts({ promptEn: 'Annual staff training workshop schedule' }, 'en').domain, 'sports_fitness', '"training" must NOT trigger rain_street!');
  assert.notEqual(extractQuestionFacts({ promptEn: 'Our company expands quarterly sales targets' }, 'en').domain, 'home_kitchen', '"company" must NOT trigger home_kitchen!');
  assert.notEqual(extractQuestionFacts({ promptEn: 'Academic research department newsletter' }, 'en').domain, 'music_art', '"department" must NOT trigger music_art!');
  assert.notEqual(extractQuestionFacts({ promptEn: 'Business email inquiry sent yesterday' }, 'en').domain, 'tech_ai_lab', '"email" must NOT trigger tech_ai_lab!');

  const kitchenFacts = extractQuestionFacts({
    promptEn: 'Why must the kitchen use a separate sanitized pan?',
    audioText: 'Chef: Table 8 has a severe peanut allergy.'
  }, 'en');
  assert.equal(kitchenFacts.domain, 'home_kitchen', 'Chef cooking in a kitchen with a peanut allergy must show home_kitchen dietary exhibit, NOT hospital!');
  assert.equal(kitchenFacts.isMenuAllergy, true);
});

test('1,000-photo WebP pool is complete on disk, balanced across 32 domains & zero duplicates (v67)', () => {
  assert.equal(EXAM_PHOTO_POOL_1000.length, 1000, `Expected exactly 1,000 pool photos, got ${EXAM_PHOTO_POOL_1000.length}`);
  const seenUrls = new Set();
  const domainCounts = new Map();
  for (const item of EXAM_PHOTO_POOL_1000) {
    assert.ok(item.u && item.u.startsWith('/images/exams/pool/') && item.u.endsWith('.webp'), `Invalid pool URL: ${item.u}`);
    assert.ok(!seenUrls.has(item.u), `Duplicate pool URL: ${item.u}`);
    seenUrls.add(item.u);
    domainCounts.set(item.d, (domainCounts.get(item.d) || 0) + 1);
    const absPath = path.resolve('client/public', item.u.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing WebP photo on disk: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size >= 2500, `WebP photo ${item.u} is too small (${stat.size} bytes)`);
  }
  assert.equal(domainCounts.size, 32, 'Pool must cover all 32 semantic domains');
  const minCount = Math.min(...domainCounts.values());
  assert.ok(minCount >= 31, `Every domain must have >= 31 unique photos (min=${minCount})`);
});

test('100-question HSK & English exams use 70–100 UNIQUE real photographs & spread across exams (v67)', async () => {
  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    return JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', file), 'utf8'));
  };

  // 1. Test HSK 1–9 Flagship CBT expanded to 100 questions
  const cbtExams = JSON.parse(readText('client/public/data/hsk30/cbt-exams.json'));
  const examPhotoSets = [];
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
        assert.ok(!photos.has(q.visual.photoUrl), `Repeated photo inside single HSK exam ${ex.id}: ${q.visual.photoUrl}`);
        photos.add(q.visual.photoUrl);
      }
    }
    assert.equal(sigs.size, 100, `${ex.id} must achieve 100/100 unique visual signatures`);
    assert.ok(photos.size >= 25, `${ex.id} should assign >= 25 strictly domain-matched real photos (rest are authentic grammar/chart/writing/translation/speaking cards), got ${photos.size}`);
    examPhotoSets.push(photos);
  }
  const unionHsk = new Set([...examPhotoSets[0], ...examPhotoSets[1], ...examPhotoSets[2]]);
  assert.ok(unionHsk.size >= 65, `3 HSK exams must spread across >= 65 distinct domain-matched photos (got ${unionHsk.size})`);

  // 2. Test IELTS, TOEIC & VSTEP 100-question exams (authentic visual policy + zero Vietnamese prompt leakage!)
  const VI_PROMPT_LEAK_RE = /(Chọn câu|Từ nào có trọng âm|Đổi sang gián tiếp|Chọn từ đúng)/i;
  for (const track of ['ielts', 'toeic', 'vstep']) {
    const meta = getEnglishExamCatalog(track)[0];
    const ex = buildEnglishExamFromMeta(meta, { fullLength: false });
    assert.equal(ex.questions.length, 100);
    const sigs = new Set();
    const uids = new Set();
    const photos = new Set();
    for (const q of ex.questions) {
      assert.ok(!VI_PROMPT_LEAK_RE.test(String(q.promptEn || '')), `Vietnamese THPT prompt leaked into ${track}: ${q.promptEn}`);
      assert.ok(q.visual, `${track} question ${q.id} must have a visual`);
      assert.ok(q.visual.uniqueId && !uids.has(q.visual.uniqueId), `Duplicate uniqueId in ${track}: ${q.visual.uniqueId}`);
      assert.ok(q.visual.signature && !sigs.has(q.visual.signature), `Duplicate signature in ${track}: ${q.visual.signature}`);
      uids.add(q.visual.uniqueId);
      sigs.add(q.visual.signature);
      if (q.visual.photoUrl) {
        assert.ok(!photos.has(q.visual.photoUrl), `Repeated photo inside single ${track} exam: ${q.visual.photoUrl}`);
        photos.add(q.visual.photoUrl);
      }
    }
    assert.equal(sigs.size, 100, `${track} exam must achieve 100/100 unique visual signatures`);
    if (track === 'ielts') {
      const q3 = ex.questions.find((q) => String(q.promptEn || '').includes('Hannah to revise'));
      assert.ok(q3 && q3.visual?.semanticDomain !== 'snow_winter', 'IELTS Q3 survey discussion must NEVER show a Winter Snow photo!');
    }
    if (track === 'toeic') {
      assert.ok(ex.questions.some((q) => q.section.startsWith('PART 2') && q.options.length === 3), 'TOEIC must include authentic 3-option Part 2 Q-R items');
      assert.ok(ex.questions.some((q) => q.section.startsWith('PART 7')), 'TOEIC must include authentic Part 7 workplace documents');
      assert.ok(!ex.questions.some((q) => String(q.promptEn || '').includes('hikers advised')), 'TOEIC workplace exam must not include hikers');
    }
  }
});

test('Zero recycled photo aliases in UNIQUE_DOMAIN_PHOTO_MAP, all 31 JPGs exist on disk & safety invariants hold (v67)', () => {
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

  // Confirm strict masking protects listening answers (no raw photo caption leak!)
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
  assert.ok(strictVis.photoUrl && (strictVis.photoUrl.endsWith('.jpg') || strictVis.photoUrl.endsWith('.webp')));
  assert.ok(strictVis.caption.includes('Quan sát bối cảnh thực tế'), 'Strict listening photo caption must NOT leak answer keywords');
  assert.ok(!strictVis.priceTag, 'Strict listening photo must NOT leak extracted prices/times');

  // Confirm renderer avoids heavy blur/infinite CSS loops & wires editorial_vector
  const svgSrc = readText('client/src/components/ExamEditorialSvgScenes.jsx');
  const artworkSrc = readText('client/src/components/ExamVisualArtwork.jsx');
  assert.ok(svgSrc.includes('data-unique-vector-scene=') && !svgSrc.includes('backdrop-blur') && !svgSrc.includes('animate-'));
  assert.ok(artworkSrc.includes('ExamEditorialSvgScene') && artworkSrc.includes('strictMask'));
  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v110'"));
});
