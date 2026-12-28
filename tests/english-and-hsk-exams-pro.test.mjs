import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  extractAudioSourceText,
  sanitizeChineseExamText,
  parseChineseExamAudioTurns,
  parseEnglishExamAudioTurns
} from '../client/src/services/examAudioStudio.js';
import {
  EXAMS_PER_TRACK,
  ENGLISH_TOPICS_25,
  getEnglishExamCatalog,
  getEnglishSectionSuperCatalog,
  getAllEnglishExamsSummary,
  buildOfficialEnglishSectionTimers,
  ratioToIeltsBand,
  ratioToToeicSectionScore,
  classifyVstepScore,
  evaluateEnglishQuestion,
  computeEnglishExamScore
} from '../client/src/constants/englishExamsBlueprint.js';
import { buildEnglishExamFromMeta } from '../client/src/services/englishExamContentBank.js';
import { expandHskExamTo100, HSK_TARGET_QUESTIONS } from '../client/src/services/hsk100QuestionComposer.js';
import {
  HSK_SUPER_SECTIONS,
  getHskLevelSuperCatalog,
  getHskSectionSuperCatalog,
  getHskSuperCatalogTotals,
  buildHskSuperExam
} from '../client/src/services/hskSuperExamsCatalog.js';
import {
  EXAM_DIFFICULTY_TIERS,
  applyDifficultyToExam
} from '../client/src/services/examDifficultyLadder.js';
import { buildOfficialHskSectionTimers, getTierBlueprint } from '../client/src/constants/hskCbtBlueprints.js';
import { HSK_EXAMS_DATABASE } from '../client/src/constants/hskExamsDatabase.js';

function readText(rel) {
  return fs.readFileSync(path.resolve(rel), 'utf8');
}

test('HSK audio bug root causes are permanently fixed (no [object Object], multi-speaker parsing, gesture unlock & Universal Mic)', () => {
  // 1. Object extraction never yields "[object Object]"
  const sampleQ = {
    id: 'h1-e1-q07',
    audioText: '男：请问，现在几点了？ 女：十点一刻。我们快点走吧。 问：现在几点？',
    promptZh: 'Câu hỏi: 现在几点？'
  };
  const extracted = extractAudioSourceText(sampleQ, 'zh');
  assert.ok(!extracted.includes('[object Object]'));
  assert.ok(extracted.includes('十点一刻'));

  // 2. Inline multi-speaker dialogue splits cleanly into 3 alternating turns without speaking speaker labels
  const turns = parseChineseExamAudioTurns(sampleQ);
  assert.equal(turns.length, 3, `Expected 3 inline turns, got ${turns.length}`);
  assert.equal(turns[0].gender, 'male');
  assert.equal(turns[1].gender, 'female');
  assert.ok(turns[2].zh.startsWith('请问，'));
  assert.ok(!turns[0].zh.includes('男：') && !turns[1].zh.includes('女：'));

  // 3. Blanks, Pinyin placeholders & True/False stars sanitize cleanly
  const sanitized = sanitizeChineseExamText('这是我最喜欢的（ xuéxiào ）图书馆，非常安静。');
  assert.ok(!sanitized.includes('xuéxiào') && sanitized.includes('图书馆'));
  const tfTurns = parseChineseExamAudioTurns('今天是星期六，学校不上课。\n★ 小红今天去学校上课了。');
  assert.equal(tfTurns.length, 2);

  // 4. English multi-speaker dialogue parser assigns distinct accents & genders
  const enTurns = parseEnglishExamAudioTurns('Woman: Welcome to the library.\nMan: Thank you, I need a pass.');
  assert.equal(enTurns.length, 2);
  assert.equal(enTurns[0].gender, 'female');
  assert.equal(enTurns[1].gender, 'male');

  // 5. Source invariants: HskExamSuite no longer calls bare playQuestionAudio(q); nativeSpeechEngine unlocks audio in dialogues; HskCbtQuestionBody uses Universal Speech Capture
  const suiteSrc = readText('client/src/components/HskExamSuite.jsx');
  assert.ok(!suiteSrc.includes('playQuestionAudio(q);'), 'HskExamSuite must never pass raw object q to playQuestionAudio(q)');
  assert.ok(suiteSrc.includes('LEGACY_EXAMS_PER_PAGE = 16'), 'HskExamSuite legacy pagination must be even (16/page)');

  const speechSrc = readText('client/src/services/nativeSpeechEngine.js');
  const zhDlgIdx = speechSrc.indexOf('export async function speakChineseDialogue');
  const zhDlgSlice = speechSrc.slice(zhDlgIdx, zhDlgIdx + 320);
  assert.ok(zhDlgSlice.includes('unlockAudioOutputForGesture()'), 'speakChineseDialogue must call unlockAudioOutputForGesture()');
  assert.ok(speechSrc.includes('export async function speakEnglishDialogue('), 'nativeSpeechEngine must export speakEnglishDialogue');

  const bodySrc = readText('client/src/components/HskCbtQuestionBody.jsx');
  assert.ok(bodySrc.includes('ExamAudioPlayerBar'), 'HskCbtQuestionBody must render ExamAudioPlayerBar');
  assert.ok(bodySrc.includes('ExamVisualArtwork'), 'HskCbtQuestionBody must render ExamVisualArtwork');
  assert.ok(bodySrc.includes('startUniversalSpeechCapture'), 'HskCbtQuestionBody Speaking must use startUniversalSpeechCapture');
  assert.ok(!bodySrc.includes('getUserMedia({ audio: true })'), 'HskCbtQuestionBody must not fall back to raw default getUserMedia');
});

test('14 flagship HSK 1–9 CBT exams are enriched with visual artworks, HSK 7–9 statistical charts, CTI audio intros & tips', () => {
  const exams = JSON.parse(readText('client/public/data/hsk30/cbt-exams.json'));
  assert.equal(exams.length, 14);
  let visualCount = 0;
  let tipCount = 0;
  let introCount = 0;
  for (const ex of exams) {
    for (const q of ex.questions) {
      if (q.visual) visualCount += 1;
      if (q.examTipVi) tipCount += 1;
      if (q.audioIntroZh) introCount += 1;
    }
  }
  assert.ok(visualCount >= 24, `Expected >= 24 bespoke HSK visual artworks/charts, found ${visualCount}`);
  assert.ok(tipCount >= 250, `Expected tips across all HSK questions, found ${tipCount}`);
  assert.ok(introCount >= 20, `Expected CTI audio intros across listening sections, found ${introCount}`);

  // Verify HSK 7–9 q13 statistical charts exist with exact data
  const h7e1q13 = exams.find((e) => e.id === 'cbt-hsk79-01').questions.find((q) => q.id === 'h7-e1-q13');
  assert.equal(h7e1q13.visual?.type, 'line_chart');
  assert.deepEqual(h7e1q13.visual.series[0].values, [58, 49, 41]);
  const h7e2q13 = exams.find((e) => e.id === 'cbt-hsk79-02').questions.find((q) => q.id === 'h7-e2-q13');
  assert.equal(h7e2q13.visual?.type, 'bar_chart');
  assert.equal(h7e2q13.visual.data[1].value2, 57);
});

test('2,000 English Exams Catalog: exact 500 IELTS + 500 TOEIC/Topic + 500 VSTEP + 500 Cambridge/HSG with 0 duplicate IDs or titles', () => {
  const summary = getAllEnglishExamsSummary();
  assert.equal(EXAMS_PER_TRACK, 500);
  assert.equal(summary.ielts, 500);
  assert.equal(summary.toeic, 500);
  assert.equal(summary.vstep, 500);
  assert.equal(summary.cambridge, 500);
  assert.equal(summary.total, 2000);
  assert.equal(ENGLISH_TOPICS_25.length, 25);

  const allIds = new Set();
  const allTitles = new Set();

  for (const track of ['ielts', 'toeic', 'vstep', 'cambridge']) {
    const catalog = getEnglishExamCatalog(track);
    assert.equal(catalog.length, 500, `${track} must contain exact 500 exams`);
    for (const ex of catalog) {
      assert.ok(!allIds.has(ex.id), `Duplicate exam ID: ${ex.id}`);
      assert.ok(!allTitles.has(ex.title), `Duplicate exam title: ${ex.title}`);
      allIds.add(ex.id);
      allTitles.add(ex.title);
    }

    // Verify deterministic 100-unique-question exam synthesis across boundary & mid-catalog samples
    for (const sampleIdx of [0, 49, 124, 249, 374, 499]) {
      const built1 = buildEnglishExamFromMeta(catalog[sampleIdx], { fullLength: false });
      const built2 = buildEnglishExamFromMeta(catalog[sampleIdx], { fullLength: false });
      assert.equal(built1.questions.length, 100, `${track} #${sampleIdx + 1} must have EXACT 100 questions, got ${built1.questions.length}`);
      const uniquePrompts = new Set(built1.questions.map((q) => String(q.promptEn || '').trim()));
      assert.equal(uniquePrompts.size, 100, `${track} #${sampleIdx + 1} must have 100 UNIQUE non-duplicate prompts, got ${uniquePrompts.size}`);
      assert.equal(built1.questions[0].promptEn, built2.questions[0].promptEn, 'Exam synthesis must be 100% deterministic');
      assert.ok(built1.questions.some((q) => q.visual), `${track} #${sampleIdx + 1} must include visual artwork/chart/doc/mind-map`);
      assert.ok(built1.questions.some((q) => q.audioTurns?.length || q.audioText), `${track} #${sampleIdx + 1} must include audio`);
    }
  }
  assert.equal(allIds.size, 2000);
  assert.equal(allTitles.size, 2000);
});

test('Official IELTS (0–9), TOEIC (10–990) & VSTEP (0–10 B1/B2/C1) scoring formulas work accurately', () => {
  assert.equal(ratioToIeltsBand(0.97), 9.0);
  assert.equal(ratioToIeltsBand(0.72), 7.0);
  assert.equal(ratioToToeicSectionScore(1.0), 495);
  assert.equal(ratioToToeicSectionScore(0.0), 5);
  assert.equal(classifyVstepScore(3.5).passed, false);
  assert.equal(classifyVstepScore(4.5).level, 'B1');
  assert.equal(classifyVstepScore(7.0).level, 'B2');
  assert.equal(classifyVstepScore(8.75).level, 'C1');

  // Test IELTS full-skill exam grading
  const ieltsExam = buildEnglishExamFromMeta(getEnglishExamCatalog('ielts')[0]);
  const perfectAns = {};
  ieltsExam.questions.forEach((q, idx) => {
    if (q.options) perfectAns[idx] = q.correctIndex;
    else if (q.type === 'gap_fill') perfectAns[idx] = q.correctAnswer;
    else if (q.type === 'writing') perfectAns[idx] = { text: q.sampleAnswer };
    else if (q.type === 'speaking') perfectAns[idx] = { recorded: true, fluency: 5, lexical: 5, grammar: 5, pronunciation: 5 };
  });
  const ieltsRes = computeEnglishExamScore(ieltsExam, perfectAns);
  assert.ok(ieltsRes.numericScore >= 8.0 && ieltsRes.passed, `Expected high IELTS band, got ${ieltsRes.headlineScore}`);

  // Test TOEIC scoring
  const toeicExam = buildEnglishExamFromMeta(getEnglishExamCatalog('toeic')[12]);
  const toeicAns = {};
  toeicExam.questions.forEach((q, idx) => { toeicAns[idx] = q.correctIndex; });
  const toeicRes = computeEnglishExamScore(toeicExam, toeicAns);
  assert.equal(toeicRes.numericScore, 990);
  assert.equal(toeicRes.cefr, 'C1');

  // Test VSTEP scoring & Mind-Map presence
  const vstepExam = buildEnglishExamFromMeta(getEnglishExamCatalog('vstep')[499]);
  assert.ok(vstepExam.questions.some((q) => q.visual?.type === 'mind_map'), 'VSTEP must include Speaking Part 3 Mind-Map');
  const vstepAns = {};
  vstepExam.questions.forEach((q, idx) => {
    if (q.options) vstepAns[idx] = q.correctIndex;
    else if (q.type === 'writing') vstepAns[idx] = { text: q.sampleAnswer };
    else if (q.type === 'speaking') vstepAns[idx] = { recorded: true, fluency: 4.5, lexical: 4.5, grammar: 4.5, pronunciation: 4.5 };
  });
  const vstepRes = computeEnglishExamScore(vstepExam, vstepAns);
  assert.ok(vstepRes.numericScore >= 8.5 && vstepRes.cefr === 'C1', `Expected VSTEP C1, got ${vstepRes.headlineScore}`);

  // Gap-fill evaluator tolerance
  assert.equal(evaluateEnglishQuestion({ type: 'gap_fill', correctAnswer: 'training' }, ' Training. ').correct, true);
});

test('Account isolation, cross-system links, zero-lag CSS & SW v56 invariants hold cleanly', () => {
  const acctSrc = readText('client/src/services/accountSessionEngine.js');
  assert.ok(acctSrc.includes("'kids_english_cbt_history_v1'"));
  assert.ok(acctSrc.includes("'kids_english_wrong_book_v1'"));

  const bankSrc = readText('client/src/services/englishExamContentBank.js');
  assert.ok(bankSrc.includes('registerSubsystem(') && bankSrc.includes('onSleep:'));

  for (const rel of [
    'client/src/components/EnglishProExamSuite.jsx',
    'client/src/components/ExamAudioPlayerBar.jsx',
    'client/src/components/ExamVisualArtwork.jsx',
    'client/src/components/CoVietExamDecor.jsx'
  ]) {
    const srcNoComments = readText(rel).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!srcNoComments.includes('backdrop-filter'), `${rel} must not use backdrop-filter`);
    assert.ok(!srcNoComments.includes('backdrop-blur'), `${rel} must not use heavy backdrop-blur`);
  }

  // Verify Cổ Việt heritage exam components & real-time section timers
  const coVietSrc = readText('client/src/components/CoVietExamDecor.jsx');
  assert.ok(coVietSrc.includes('CoVietMeanderStrip') && coVietSrc.includes('CoVietRedSeal') && coVietSrc.includes('CoVietLiveTimerStrip') && coVietSrc.includes('CoVietDialogueCard'));
  assert.ok(readText('client/src/components/HskExamSuite.jsx').includes('CoVietLiveTimerStrip'));
  assert.ok(readText('client/src/components/HskExamSuite.jsx').includes('CoVietCornerFrame'));
  assert.ok(readText('client/src/components/HskCbtQuestionBody.jsx').includes('CoVietDialogueCard'));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('CoVietLiveTimerStrip'));

  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('data-even-grid="true"'));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('IELTS · COMPUTER-DELIVERED TEST'));
  assert.ok(readText('client/src/components/HskExamSuite.jsx').includes('汉语水平考试 ·'));
  const visualSrc = readText('client/src/components/ExamVisualArtwork.jsx');
  assert.ok(visualSrc.includes('DrawnClockFace'));
  assert.ok(visualSrc.includes('/images/exams/office.jpg'));
  assert.ok(!visualSrc.includes('汉语 · HSK / ACADEMIC'), 'ExamVisualArtwork must NOT render crude green chalkboard SVG');
  assert.ok(!readText('client/src/components/HskCbtQuestionBody.jsx').includes("let sceneKey = 'school'"), 'HskCbtQuestionBody must NOT fall back to unrelated classroom artwork');

  // Verify all 11 real DSLR exam photographs exist in client/public/images/exams/
  for (const photo of [
    'airport.jpg', 'cafe.jpg', 'hospital.jpg', 'library.jpg', 'market.jpg',
    'mountain.jpg', 'office.jpg', 'rain.jpg', 'shop.jpg', 'train.jpg', 'warehouse.jpg'
  ]) {
    const p = path.resolve('client/public/images/exams', photo);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 20000, `Missing or corrupt DSLR exam photo: ${photo}`);
  }

  assert.ok(readText('client/src/components/PageLocationBar.jsx').includes("'english_exams':"));
  assert.ok(readText('client/src/components/KidsEnglishDashboard.jsx').includes("activeTab === 'english_exams'"));
  assert.ok(readText('client/src/components/HomeHubPage.jsx').includes("data-exam-center-spotlight=\"true\""));
  assert.ok(readText('client/src/components/SystemVerticalSidebar.jsx').includes("id: 'english_exams'"));
  assert.ok(readText('client/src/components/AppLauncherDrawer.jsx').includes("id: 'english_exams'"));
  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v117'"));

  // Verify v63 zero-clip answer panes (options A/B/C/D NEVER sliced off by inner max-h scroll trap) & high-contrast audio deck
  const hskBodySrcV63 = readText('client/src/components/HskCbtQuestionBody.jsx');
  const enSuiteSrcV63 = readText('client/src/components/EnglishProExamSuite.jsx');
  const audioBarSrcV63 = readText('client/src/components/ExamAudioPlayerBar.jsx');
  assert.ok(hskBodySrcV63.includes('data-no-clip-answers="true"') && !hskBodySrcV63.includes('max-h-[calc(100vh-268px)]'), 'HskCbtQuestionBody must never clip answer options A-D inside a short max-h container');
  assert.ok(enSuiteSrcV63.includes('data-no-clip-answers="true"') && !enSuiteSrcV63.includes('max-h-[calc(100vh-268px)]'), 'EnglishProExamSuite must never clip answer options A-D inside a short max-h container');
  assert.ok(audioBarSrcV63.includes('bg-[#8B1E24]') && audioBarSrcV63.includes('bg-amber-400'), 'ExamAudioPlayerBar must have high-contrast Play button & progress bar in dark mode');

  // Verify v61 zero-crop full-frame visuals, Cosmic Dark system default & 8-tier difficulty ladder
  assert.ok(visualSrc.includes('data-zero-crop-photo="true"') && visualSrc.includes('aspect-video') && visualSrc.includes('object-contain'));
  assert.ok(!visualSrc.includes('h-[176px]'), 'ExamVisualArtwork must NEVER chop photos with fixed short height object-cover');
  assert.ok(readText('client/src/services/themeEngine.js').includes("DEFAULT_UI_THEME = 'cosmic'"));
  assert.ok(readText('client/index.html').includes('data-theme="cosmic"'));
  assert.ok(readText('worker/systemAdminDO.js').includes("uiThemeMode: 'cosmic'"));
  assert.ok(readText('client/src/components/HskExamSuite.jsx').includes('useState(false); // Cosmic Dark'));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('useState(false); // Cosmic Dark'));
  assert.ok(readText('client/src/components/CoVietExamDecor.jsx').includes('CoVietDifficultyLadderBar'));

  // Verify v60 viewport-fit cockpit, prominent fonts, draft recovery & zero odd grids
  assert.ok(readText('client/index.html').includes('Be+Vietnam+Pro') && readText('client/index.html').includes('Noto+Serif'));
  assert.ok(readText('client/src/components/HskCbtQuestionBody.jsx').includes('data-viewport-exam-body="true"'));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('data-viewport-exam-body="true"'));
  assert.ok(!readText('client/src/components/HskExamSuite.jsx').includes('lg:grid-cols-5'), 'HskExamSuite must have ZERO odd lg:grid-cols-5 grids');
  assert.ok(acctSrc.includes("'kids_hsk_exam_draft_v1'") && acctSrc.includes("'kids_english_exam_draft_v1'"));
});

test('Every HSK Flagship CBT (1–9) & Legacy HSK (2–3) exam expands cleanly to EXACT 100 UNIQUE dialogue-driven questions & official CTI 3.0 real-time section budgets', async () => {
  const cbtExams = JSON.parse(readText('client/public/data/hsk30/cbt-exams.json'));
  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    const p = path.resolve('client/public/data/hsk30', file);
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  };

  const samples = [
    cbtExams.find((e) => e.id === 'cbt-hsk1-01'),
    cbtExams.find((e) => e.id === 'cbt-hsk2-01'),
    cbtExams.find((e) => e.id === 'cbt-hsk4-01'),
    cbtExams.find((e) => e.id === 'cbt-hsk79-01'),
    HSK_EXAMS_DATABASE[0],
    HSK_EXAMS_DATABASE[50]
  ];

  for (const base of samples) {
    const expanded = await expandHskExamTo100(base, { shardLoader: localShardLoader });
    assert.equal(expanded.questions.length, HSK_TARGET_QUESTIONS, `${base.id} must expand to 100 questions, got ${expanded.questions.length}`);
    const uniquePrompts = new Set(expanded.questions.map((q) => String(q.promptZh || '').trim()));
    assert.equal(uniquePrompts.size, 100, `${base.id} must have 100 UNIQUE prompts, got ${uniquePrompts.size}`);
    // Authentic multi-turn Chinese dialogues woven across Listening & Reading
    const dialogueCount = expanded.questions.filter((q) => Array.isArray(q.dialogueTurns) && q.dialogueTurns.length >= 2).length;
    assert.ok(dialogueCount >= 40, `${base.id} must feature >= 40 structured multi-turn dialogues, got ${dialogueCount}`);
    // Official latest CTI 3.0 structure invariants
    if (base.level === 1) {
      assert.equal(expanded.questions.filter((q) => q.skill === 'writing').length, 0, 'HSK 1 CTI 3.0 must not include handwriting');
      assert.equal(expanded.sectionTimers.totalSec, 40 * 60, 'HSK 1 official duration must be 40 min');
    }
    if (base.level === 7) {
      assert.equal(expanded.sectionTimers.totalSec, 200 * 60, 'HSK 7-9 official duration must be 200 min');
    }
  }

  assert.equal(getTierBlueprint(2).officialDurationMin, 60);
  assert.equal(buildOfficialHskSectionTimers(7, [{ skill: 'listening' }, { skill: 'reading' }, { skill: 'writing' }, { skill: 'translation' }, { skill: 'speaking' }]).totalSec, 200 * 60);
  assert.equal(buildOfficialEnglishSectionTimers('ielts', [{ skill: 'listening' }, { skill: 'reading' }, { skill: 'writing' }, { skill: 'speaking' }]).totalSec, 165 * 60);
  assert.equal(buildOfficialEnglishSectionTimers('toeic', [{ skill: 'listening' }, { skill: 'reading' }]).totalSec, 120 * 60);
  assert.equal(buildOfficialEnglishSectionTimers('vstep', [{ skill: 'listening' }, { skill: 'reading' }, { skill: 'writing' }, { skill: 'speaking' }]).totalSec, 172 * 60);
});

test('+100 Super Exams Per Every Section & Tier: 1,200 HSK Super Exams + 1,000 English Section Super Exams (0 duplicate IDs/titles, exact 100 unique Qs each)', async () => {
  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    return JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', file), 'utf8'));
  };

  // 1. Verify 1,200 HSK Super Exams (7×100 Level + 5×100 Section)
  const hskTotals = getHskSuperCatalogTotals();
  assert.equal(hskTotals.levelSuperTotal, 700);
  assert.equal(hskTotals.sectionSuperTotal, 500);
  assert.equal(hskTotals.grandTotalSuper, 1200);

  const seenHskIds = new Set();
  for (let lv = 1; lv <= 7; lv += 1) {
    const cat = getHskLevelSuperCatalog(lv);
    assert.equal(cat.length, 100, `HSK level ${lv} super catalog must have 100 exams`);
    for (const ex of cat) {
      assert.ok(!seenHskIds.has(ex.id), `Duplicate HSK super ID: ${ex.id}`);
      seenHskIds.add(ex.id);
    }
  }
  for (const sec of HSK_SUPER_SECTIONS) {
    const cat = getHskSectionSuperCatalog(sec.id);
    assert.equal(cat.length, 100, `HSK section ${sec.id} super catalog must have 100 exams`);
    for (const ex of cat) {
      assert.ok(!seenHskIds.has(ex.id), `Duplicate HSK section super ID: ${ex.id}`);
      seenHskIds.add(ex.id);
    }
    // Verify sample build produces EXACT 100 UNIQUE questions 100% focused on that section!
    const built = await buildHskSuperExam(cat[0], { shardLoader: localShardLoader });
    assert.equal(built.questions.length, 100, `HSK ${sec.id} super exam must have 100 questions`);
    const uPrompts = new Set(built.questions.map((q) => String(q.promptZh || '').trim()));
    assert.equal(uPrompts.size, 100, `HSK ${sec.id} super exam must have 100 unique prompts, got ${uPrompts.size}`);
    assert.ok(built.questions.every((q) => q.skill === sec.id), `HSK ${sec.id} super exam must be 100% ${sec.id} questions`);
  }
  assert.equal(seenHskIds.size, 1200);

  // 2. Verify +1,000 English Section Super Exams (400 IELTS + 200 TOEIC + 400 VSTEP)
  const seenEnIds = new Set();
  const trackSections = [
    ['ielts', ['listening', 'reading', 'writing', 'speaking']],
    ['toeic', ['listening', 'reading']],
    ['vstep', ['listening', 'reading', 'writing', 'speaking']]
  ];
  for (const [track, skills] of trackSections) {
    for (const sk of skills) {
      const cat = getEnglishSectionSuperCatalog(track, sk);
      assert.equal(cat.length, 100, `${track}/${sk} must have exact 100 super exams`);
      for (const ex of cat) {
        assert.ok(!seenEnIds.has(ex.id), `Duplicate English section super ID: ${ex.id}`);
        seenEnIds.add(ex.id);
      }
      const built = buildEnglishExamFromMeta(cat[0]);
      assert.equal(built.questions.length, 100, `${track}/${sk} #1 must have 100 questions`);
      const uPrompts = new Set(built.questions.map((q) => String(q.promptEn || '').trim()));
      assert.equal(uPrompts.size, 100, `${track}/${sk} #1 must have 100 unique prompts, got ${uPrompts.size}`);
      assert.ok(built.questions.every((q) => q.skill === sk), `${track}/${sk} super exam must be 100% ${sk} questions`);
    }
  }
  assert.equal(seenEnIds.size, 1000);
});

test('8-Tier Difficulty Ladder (Basic -> Hell -> Milky Way Galaxy -> Cosmic Universe) scales timers & injects ultra-hard questions while preserving 100 unique Qs', async () => {
  assert.equal(EXAM_DIFFICULTY_TIERS.length, 8, 'Difficulty ladder must be strictly EVEN (8 tiers)');
  assert.equal(EXAM_DIFFICULTY_TIERS[0].id, 'basic');
  assert.equal(EXAM_DIFFICULTY_TIERS[5].id, 'hell');
  assert.equal(EXAM_DIFFICULTY_TIERS[6].id, 'galaxy');
  assert.equal(EXAM_DIFFICULTY_TIERS[7].id, 'cosmic_universe');

  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    return JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', file), 'utf8'));
  };

  // Test HSK Basic vs Cosmic Universe
  const baseHsk = await buildHskSuperExam(getHskLevelSuperCatalog(4)[0], { shardLoader: localShardLoader });
  const basicHsk = applyDifficultyToExam(baseHsk, 'basic', 'zh');
  const cosmicHsk = applyDifficultyToExam(baseHsk, 'cosmic_universe', 'zh');

  assert.equal(cosmicHsk.questions.length, 100);
  assert.equal(new Set(cosmicHsk.questions.map((q) => String(q.promptZh || '').trim())).size, 100);
  assert.ok(cosmicHsk.sectionTimers.totalSec < basicHsk.sectionTimers.totalSec, 'Cosmic Universe timer must be much tighter than Basic');
  assert.equal(cosmicHsk.audioRate, 1.3);
  assert.equal(cosmicHsk.strictAudioPlays, 1);
  assert.ok(cosmicHsk.questions.some((q) => String(q.id).includes('cosmic-hsk-')), 'Cosmic Universe must inject curated ultra-hard HSK questions');

  // Test English Basic vs Cosmic Universe
  const baseEn = buildEnglishExamFromMeta(getEnglishExamCatalog('ielts')[0]);
  const basicEn = applyDifficultyToExam(baseEn, 'basic', 'en');
  const cosmicEn = applyDifficultyToExam(baseEn, 'cosmic_universe', 'en');

  assert.equal(cosmicEn.questions.length, 100);
  assert.equal(new Set(cosmicEn.questions.map((q) => String(q.promptEn || '').trim())).size, 100);
  assert.ok(cosmicEn.sectionTimers.totalSec < basicEn.sectionTimers.totalSec);
  assert.ok(cosmicEn.questions.some((q) => String(q.id).includes('cosmic-en-')), 'Cosmic Universe must inject curated ultra-hard English questions');
});

test('Cross-exam uniqueness guard: consecutive English & HSK exams have low overlap (<15%), Cosmic rotates hard sets, and legacy HSK DB is 100/100 unique', async () => {
  const localShardLoader = async (lv) => {
    const file = lv === 7 ? 'level-7-9.json' : `level-${lv}.json`;
    return JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', file), 'utf8'));
  };
  const overlapPct = (qsA, qsB, field) => {
    const norm = (s) => String(s || '').replace(/(?:Audio Item|听力对话|阅读对话|阅读理解|阅读语法|书写|口语|翻译)\s*#\d+/g, '#N').trim();
    const sA = new Set(qsA.map((q) => norm(q[field])));
    const sB = new Set(qsB.map((q) => norm(q[field])));
    let shared = 0;
    for (const x of sA) if (sB.has(x)) shared += 1;
    return Math.round((shared / Math.max(1, sA.size)) * 100);
  };

  // 1. English Full Exams (IELTS, TOEIC, VSTEP)
  for (const track of ['ielts', 'toeic', 'vstep']) {
    const cat = getEnglishExamCatalog(track);
    const e1 = buildEnglishExamFromMeta(cat[0]);
    const e2 = buildEnglishExamFromMeta(cat[1]);
    const e3 = buildEnglishExamFromMeta(cat[2]);
    const p12 = overlapPct(e1.questions, e2.questions, 'promptEn');
    const p13 = overlapPct(e1.questions, e3.questions, 'promptEn');
    assert.ok(p12 <= 15, `${track} #1 vs #2 overlap too high: ${p12}%`);
    assert.ok(p13 <= 15, `${track} #1 vs #3 overlap too high: ${p13}%`);
  }

  // 2. English Section Super Exams
  for (const sk of ['listening', 'reading', 'writing', 'speaking']) {
    const cat = getEnglishSectionSuperCatalog('ielts', sk);
    const e1 = buildEnglishExamFromMeta(cat[0]);
    const e2 = buildEnglishExamFromMeta(cat[1]);
    const pct = overlapPct(e1.questions, e2.questions, 'promptEn');
    assert.ok(pct <= 15, `IELTS Super ${sk} #1 vs #2 overlap too high: ${pct}%`);
  }

  // 3. HSK Level Super Exams (1, 2, 3, 4, 6, 7)
  for (const lv of [1, 2, 3, 4, 6, 7]) {
    const cat = getHskLevelSuperCatalog(lv);
    const e1 = await buildHskSuperExam(cat[0], { shardLoader: localShardLoader });
    const e2 = await buildHskSuperExam(cat[1], { shardLoader: localShardLoader });
    const pct = overlapPct(e1.questions, e2.questions, 'promptZh');
    assert.ok(pct <= 15, `HSK Super LV${lv} #1 vs #2 overlap too high: ${pct}%`);
  }

  // 4. HSK Section Super Exams (all 5 sections including Speaking HSKK & Translation)
  for (const sec of ['listening', 'reading', 'writing', 'translation', 'speaking']) {
    const cat = getHskSectionSuperCatalog(sec);
    const e1 = await buildHskSuperExam(cat[0], { shardLoader: localShardLoader });
    const e2 = await buildHskSuperExam(cat[1], { shardLoader: localShardLoader });
    const pct = overlapPct(e1.questions, e2.questions, 'promptZh');
    assert.ok(pct <= 15, `HSK Super Section ${sec} #1 vs #2 overlap too high: ${pct}%`);
  }

  // 5. Cosmic Universe injects >= 10 distinct hard questions & Master/Advanced tiers rotate per exam.id
  const lv3Cat = getHskLevelSuperCatalog(3);
  const b1 = await buildHskSuperExam(lv3Cat[0], { shardLoader: localShardLoader });
  const b2 = await buildHskSuperExam(lv3Cat[1], { shardLoader: localShardLoader });
  const c1 = applyDifficultyToExam(b1, 'cosmic_universe', 'zh');
  const hardCosmic = c1.questions.filter((q) => String(q.id).includes('cosmic-hsk-'));
  assert.ok(hardCosmic.length >= 10, `Expected >= 10 injected Cosmic HSK questions, got ${hardCosmic.length}`);
  const m1 = applyDifficultyToExam(b1, 'master', 'zh');
  const m2 = applyDifficultyToExam(b2, 'master', 'zh');
  const hard1 = m1.questions.filter((q) => String(q.id).includes('cosmic-hsk-')).map((q) => q.promptZh);
  const hard2 = m2.questions.filter((q) => String(q.id).includes('cosmic-hsk-')).map((q) => q.promptZh);
  assert.ok(hard1.length >= 4 && hard2.length >= 4);
  assert.ok(hard1.some((p) => !hard2.includes(p)), 'Difficulty ladder hard questions must rotate per exam.id');

  // 6. Legacy 100 HSK 2–3 DB must have 100/100 unique exam sets (zero cloned exams)
  assert.equal(HSK_EXAMS_DATABASE.length, 100);
  const legacySigs = new Set(HSK_EXAMS_DATABASE.map((ex) => (ex.questions || []).map((q) => q.promptZh || q.prompt).join('||')));
  assert.equal(legacySigs.size, 100, `Legacy HSK DB must have 100 unique exam sets, got ${legacySigs.size}`);
});
