import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  analyzeExamAttempt,
  buildRetrySubsetExam,
  computeRankBadge
} from '../client/src/services/examResultAnalytics.js';
import { buildExamDocxBytes } from '../client/src/services/examWordExporter.js';
import { buildExamFocusSegments } from '../client/src/services/examAudioStudio.js';
import { evaluateEnglishQuestion, computeEnglishExamScore, ENGLISH_SKILL_META } from '../client/src/constants/englishExamsBlueprint.js';
import { evaluateCbtQuestion, SKILL_META } from '../client/src/constants/hskCbtBlueprints.js';

function readText(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8');
}

function makeSampleEnExam() {
  return {
    id: 'ielts_test_001',
    track: 'ielts',
    title: 'IELTS Academic Test #001 — Renewable Energy & Cities',
    subtitle: 'Full Mock Examination with Vietnamese Explanations',
    durationMinutes: 60,
    difficultyMeta: { nameVi: 'Nâng Cao' },
    questions: [
      {
        id: 'q1',
        skill: 'listening',
        section: 'Listening Part 1',
        type: 'mcq',
        promptEn: 'What time does the conference start?',
        audioText: 'Woman: The summit opens at 9:30 AM. Man: Great, I will arrive early.',
        transcript: 'Woman: The summit opens at 9:30 AM.\nMan: Great, I will arrive early.',
        transcriptVi: 'Hội nghị bắt đầu lúc 9:30 sáng.',
        options: [
          { id: 'A', text: '8:30 AM' },
          { id: 'B', text: '9:30 AM' },
          { id: 'C', text: '10:00 AM' },
          { id: 'D', text: '11:00 AM' }
        ],
        correctIndex: 1,
        explanation: 'Người phụ nữ nói rõ hội nghị mở lúc 9:30 AM.',
        examTipVi: 'Chú ý nghe giờ chính xác.'
      },
      {
        id: 'q2',
        skill: 'reading',
        section: 'Reading Passage 1 · Grammar',
        type: 'mcq',
        passageEn: 'Urban forests significantly reduce heat island effects in metropolitan zones.',
        promptEn: 'What is the primary benefit mentioned in the text?',
        options: [
          { id: 'A', text: 'Lower summer temperatures' },
          { id: 'B', text: 'Faster highway traffic' },
          { id: 'C', text: 'Higher electricity prices' },
          { id: 'D', text: 'Reduced park space' }
        ],
        correctIndex: 0,
        explanation: 'Reduce heat island effects = làm giảm nhiệt độ mùa hè trong đô thị.'
      },
      {
        id: 'q3',
        skill: 'reading',
        section: 'Reading · Vocabulary',
        type: 'mcq',
        promptEn: 'Choose the closest meaning of "mitigate".',
        options: [
          { id: 'A', text: 'Worsen' },
          { id: 'B', text: 'Alleviate' },
          { id: 'C', text: 'Ignore' },
          { id: 'D', text: 'Delay' }
        ],
        correctIndex: 1,
        explanation: 'Mitigate = alleviate = làm giảm nhẹ.'
      },
      {
        id: 'q4',
        skill: 'writing',
        section: 'Writing Task 1',
        type: 'writing',
        minWords: 50,
        promptEn: 'Summarize the key trend in solar adoption.',
        sampleAnswer: 'Solar adoption rose sharply between 2020 and 2026 across all major regions.'
      }
    ]
  };
}

test('examResultAnalytics accurately classifies errors, ranks skills, builds study plan & smart retry subsets', () => {
  const exam = makeSampleEnExam();
  // q1 correct (1), q2 wrong (2), q3 unanswered, q4 unanswered
  const answers = { 0: 1, 1: 2 };
  const flaggedMap = { 1: true };
  const questionTimeMap = { 0: 20, 1: 95, 2: 5, 3: 0 };
  const summary = computeEnglishExamScore(exam, answers);

  const diag = analyzeExamAttempt({
    exam,
    answers,
    flaggedMap,
    questionTimeMap,
    sectionBudgetSec: { listening: 600, reading: 900, writing: 1200 },
    sectionElapsedSec: { listening: 20, reading: 100, writing: 0 },
    summary,
    evaluateFn: evaluateEnglishQuestion,
    skillMetaMap: ENGLISH_SKILL_META,
    lang: 'en',
    totalElapsedSec: 120,
    targetSecPerQuestion: 45
  });

  assert.equal(diag.totalQuestions, 4);
  assert.equal(diag.correctCount, 1);
  assert.equal(diag.wrongCount, 1);
  assert.equal(diag.unansweredCount, 2);
  assert.equal(diag.attemptedCount, 2);
  assert.equal(diag.accuracyOnAttempted, 50);
  assert.equal(diag.flaggedCount, 1);
  assert.equal(diag.flaggedWrongCount, 1);
  assert.equal(diag.overtimeCount, 1);
  assert.equal(diag.strongestSkill?.skill, 'listening');
  assert.ok(diag.errorBreakdown.length >= 2);
  assert.ok(diag.recommendations.length >= 2);
  assert.equal(computeRankBadge(95, true).grade, 'S+');
  assert.equal(computeRankBadge(40, false).grade, 'D');

  // Smart retry subsets
  const wrongOnly = buildRetrySubsetExam({ sourceExam: exam, diagnostics: diag, mode: 'wrong' });
  assert.equal(wrongOnly.questions.length, 1);
  assert.equal(wrongOnly.isRetryDrill, true);
  assert.equal(wrongOnly.questions[0].retryOriginalNumber, 2);

  const wrongAndEmpty = buildRetrySubsetExam({ sourceExam: exam, diagnostics: diag, mode: 'wrong_and_empty' });
  assert.equal(wrongAndEmpty.questions.length, 3);

  const flaggedOnly = buildRetrySubsetExam({ sourceExam: exam, diagnostics: diag, mode: 'flagged' });
  assert.equal(flaggedOnly.questions.length, 1);
  assert.equal(flaggedOnly.questions[0].retryOriginalNumber, 2);

  const skillDrill = buildRetrySubsetExam({ sourceExam: exam, diagnostics: diag, mode: 'skill', skill: 'reading' });
  assert.equal(skillDrill.questions.length, 2);
});

test('examWordExporter produces genuine valid OOXML .docx ZIP archives for all 3 modes (VI + ZH Unicode)', () => {
  const exam = makeSampleEnExam();
  const answers = { 0: 1, 1: 0 };
  const summary = computeEnglishExamScore(exam, answers);
  const diag = analyzeExamAttempt({
    exam,
    answers,
    flaggedMap: { 1: true },
    questionTimeMap: { 0: 18, 1: 30 },
    summary,
    evaluateFn: evaluateEnglishQuestion,
    skillMetaMap: ENGLISH_SKILL_META,
    lang: 'en',
    totalElapsedSec: 48,
    targetSecPerQuestion: 45
  });

  for (const mode of ['report', 'exam_paper', 'answer_key']) {
    const bytes = buildExamDocxBytes({
      exam,
      mode,
      lang: 'en',
      studentName: 'Nguyễn Ngọc Minh Anh',
      className: 'IELTS Pro 2026',
      summary,
      diagnostics: diag,
      sectionBudgetSec: { listening: 600, reading: 900, writing: 1200 },
      sectionElapsedSec: { listening: 18, reading: 30, writing: 0 },
      skillMetaMap: ENGLISH_SKILL_META
    });

    assert.ok(bytes instanceof Uint8Array && bytes.length > 2500, `${mode} .docx must be non-empty binary`);
    // Authentic ZIP Local File Header magic bytes PK\x03\x04
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
    assert.equal(bytes[2], 0x03);
    assert.equal(bytes[3], 0x04);

    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    for (const part of [
      '[Content_Types].xml',
      '_rels/.rels',
      'word/document.xml',
      'word/_rels/document.xml.rels',
      'word/styles.xml',
      'word/header1.xml',
      'word/footer1.xml'
    ]) {
      assert.ok(decoded.includes(part), `${mode} .docx missing required OOXML part: ${part}`);
    }
    assert.ok(decoded.includes('Nguyễn Ngọc Minh Anh'), `${mode} .docx must preserve Vietnamese student name`);
    if (mode === 'exam_paper') {
      assert.ok(decoded.includes('PHIẾU TRẢ LỜI TRẮC NGHIỆM'), 'exam_paper .docx must include printable Answer Sheet');
    } else if (mode === 'report') {
      assert.ok(decoded.includes('PHÂN TÍCH NGUYÊN NHÂN LỖI SAI'), 'report .docx must include error root-cause analysis');
    } else {
      assert.ok(decoded.includes('MA TRẬN ĐÁP ÁN TỔNG HỢP'), 'answer_key .docx must include master answer key matrix');
    }
  }

  // Verify Chinese HSK Unicode preservation in .docx
  const zhExam = {
    id: 'hsk3_doc_test',
    level: 3,
    title: 'HSK 3 · Hội Thoại Thực Tế',
    subtitle: 'Kiểm tra chữ Hán & Pinyin',
    durationMinutes: 90,
    questions: [
      {
        id: 'zh_q1',
        skill: 'listening',
        section: '听力第一部分',
        type: 'mcq',
        promptZh: '请问明天几点开会？',
        promptPinyin: 'Qǐngwèn míngtiān jǐ diǎn kāihuì?',
        dialogueTurns: [
          { speaker: '男', roleVi: 'Đồng nghiệp nam', zh: '明天上午九点半开会。', py: 'Míngtiān shàngwǔ jiǔ diǎn bàn kāihuì.', vi: 'Sáng mai 9 giờ rưỡi họp.' }
        ],
        options: [
          { id: 'A', text: '九点半', pinyin: 'jiǔ diǎn bàn', vi: '9 giờ rưỡi' },
          { id: 'B', text: '十点', pinyin: 'shí diǎn', vi: '10 giờ' }
        ],
        correctIndex: 0,
        explanation: 'Trong hội thoại nam nói rõ 九点半 (9 giờ rưỡi).'
      }
    ]
  };
  const zhBytes = buildExamDocxBytes({
    exam: zhExam,
    mode: 'answer_key',
    lang: 'zh',
    skillMetaMap: SKILL_META
  });
  const zhDecoded = new TextDecoder('utf-8', { fatal: false }).decode(zhBytes);
  assert.ok(zhDecoded.includes('请问明天几点开会') && zhDecoded.includes('九点半'), 'Chinese Hanzi & Pinyin must be preserved losslessly in .docx');
});

test('Both HSK & English Exam Suites wire Mobile Bottom-Sheet Palette, Auto-Flow, Detailed Result Studio, Word Export & HSK mistake bug fix', () => {
  const hskSrc = readText('client/src/components/HskExamSuite.jsx');
  const enSrc = readText('client/src/components/EnglishProExamSuite.jsx');
  const mobCss = readText('client/src/styles/mobileAppPro.css');
  const swSrc = readText('client/public/sw.js');
  const resultSrc = readText('client/src/components/ExamDetailedResultStudio.jsx');
  const autoFlowSrc = readText('client/src/components/ExamAutoFlowBar.jsx');
  const audioBarSrc = readText('client/src/components/ExamAudioPlayerBar.jsx');

  // Verify HSK Mistake Notebook bug fix (uses index-keyed `answers[qi]` and `evalRes?.correct`, never `!evalRes?.isCorrect`)
  assert.ok(hskSrc.includes('const chosenVal = answers[qi];') && hskSrc.includes('if (!evalRes?.correct)'), 'HSK handleSubmitExam must fix answers[qi] & evalRes.correct mistake sync bug');
  assert.ok(!hskSrc.includes('if (!evalRes?.isCorrect)'), 'Legacy broken !evalRes?.isCorrect check must be completely removed');

  // Verify shared modules wired into BOTH suites
  for (const [name, src] of [['HskExamSuite', hskSrc], ['EnglishProExamSuite', enSrc]]) {
    assert.ok(src.includes('ExamAutoFlowBar') && src.includes('ExamAutoAdvanceBanner'), `${name} must render auto-flow bar & live countdown banner`);
    assert.ok(src.includes('ExamDetailedResultStudio'), `${name} must render ExamDetailedResultStudio`);
    assert.ok(src.includes('buildRetrySubsetExam'), `${name} must support multi-mode smart retry subsets`);
    assert.ok(src.includes('data-mobile-exam-palette="true"'), `${name} must provide mobile bottom-sheet Question Palette`);
    assert.ok(src.includes('top-[var(--mob-exam-sticky-top)]'), `${name} sticky header must clear fixed mobile top header`);
    assert.ok(src.includes('handleLobbyExportDocx'), `${name} lobby must offer Word .docx export`);
    assert.ok(src.includes('mobile-chip-rail'), `${name} section tabs must use smooth touch-momentum rail`);
    assert.ok(src.includes('w-full lg:w-auto lg:min-w-[240px]'), `${name} hero KPI grid must fit narrow 320px phones cleanly`);
  }

  // Verify 3-mode export buttons exist in ExamDetailedResultStudio
  assert.ok(resultSrc.includes('data-export-docx="report"') && resultSrc.includes('data-export-docx="exam_paper"') && resultSrc.includes('data-export-docx="answer_key"'));
  assert.ok(autoFlowSrc.includes('data-auto-advance-banner="true"') && autoFlowSrc.includes('Chuyển ngay'));
  assert.ok(audioBarSrc.includes('autoPlayEnabled') && audioBarSrc.includes('autoPlayKey'));

  // Verify mobile CSS safety & SW v64
  assert.ok(mobCss.includes('overflow-x: clip;') && mobCss.includes('--mob-exam-sticky-top') && mobCss.includes('[data-exam-touch-btn="true"]'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v74'"));

  // Ensure evaluateCbtQuestion matches our assumption
  assert.equal(evaluateCbtQuestion({ type: 'mcq', correctIndex: 1 }, 1).correct, true);
  assert.equal(evaluateCbtQuestion({ type: 'mcq', correctIndex: 1 }, 0).correct, false);
});

test('Focused Segment-by-Segment Audio Playback & Standalone ExamRulesGuidePage invariants (v65)', () => {
  // 1. Chinese dialogue splits cleanly into intro -> turns -> question focus segments
  const zhSegs = buildExamFocusSegments({
    lang: 'zh',
    introAnnouncement: '第一部分，听对话回答问题。',
    input: '男：明天几点开会？\n女：上午九点半。\n问：会议几点开始？'
  });
  assert.equal(zhSegs.length, 4, `Expected 4 focused ZH segments (intro + 2 turns + question), got ${zhSegs.length}`);
  assert.equal(zhSegs[0].kind, 'intro');
  assert.equal(zhSegs[0].shortLabel, 'Mở đầu');
  assert.equal(zhSegs[1].kind, 'dialogue');
  assert.equal(zhSegs[3].kind, 'question');
  assert.equal(zhSegs[3].shortLabel, 'Hỏi');

  // 2. Long English monologue splits into logical sentence-level chunks instead of a wall of audio
  const enMonoSegs = buildExamFocusSegments({
    lang: 'en',
    accent: 'UK',
    input: 'Good morning everyone and welcome to the municipal renewable energy symposium held at the central auditorium. Our first panel covers offshore wind economics across northern Europe and southeast Asia over the coming decade. Please submit your written questions using the digital portal before the coffee break begins at ten thirty.'
  });
  assert.ok(enMonoSegs.length >= 2, `Long English monologue must split into >= 2 focused segments, got ${enMonoSegs.length}`);

  // 3. ExamAudioPlayerBar exposes Segment (Stop) vs Full mode, equal-width grid & hides contextual clutter (v73)
  const audioBarSrc = readText('client/src/components/ExamAudioPlayerBar.jsx');
  assert.ok(audioBarSrc.includes('data-audio-focus-stepper="true"'));
  assert.ok(audioBarSrc.includes('data-audio-equal-segments="true"'));
  assert.ok(audioBarSrc.includes("const showRepairBtn = status === 'error' || healing;"));
  assert.ok(!audioBarSrc.includes('Đã nghe: {doneSegSet.size}'));
  assert.ok(!audioBarSrc.includes('↻ Nghe lại '));
  assert.ok(audioBarSrc.includes('Theo Phần (Dừng)'));
  assert.ok(audioBarSrc.includes('playExamAudioSegment'));

  // 4. Standalone ExamRulesGuidePage v71 encyclopedic upgrade, zero-lag, even-grid & bidirectional deep links
  const guideSrc = readText('client/src/components/ExamRulesGuidePage.jsx');
  const guideDataSrc = readText('client/src/constants/examRulesGuideData.js');
  assert.ok(guideSrc.includes('data-exam-rules-guide-page="true"'));
  assert.ok(guideSrc.includes('data-guide-score-converter="true"'));
  assert.ok(guideSrc.includes('data-guide-timer-simulator="true"'));
  assert.ok(guideSrc.includes('data-guide-self-quiz="true"'));
  assert.ok(guideSrc.includes('data-guide-deep-link='));
  assert.ok(!guideSrc.includes('backdrop-blur') && !guideSrc.includes('animate-'), 'ExamRulesGuidePage must avoid heavy backdrop-blur and infinite animations');
  assert.ok(
    guideDataSrc.includes('HSK 7–9') &&
    guideDataSrc.includes('TFNG vs YNNG') &&
    guideDataSrc.includes('Part 7') &&
    guideDataSrc.includes('VSTEP') &&
    guideDataSrc.includes('QUESTION_TYPES_ENCYCLOPEDIA') &&
    guideDataSrc.includes('TRAPS_AND_SOLUTIONS_MATRIX') &&
    guideDataSrc.includes('ALL_SYSTEM_ECOSYSTEM_LINKS') &&
    guideDataSrc.includes('RULE_SELF_CHECK_QUIZ') &&
    guideDataSrc.includes('125%') &&
    guideDataSrc.includes('55%')
  );

  // Confirm bidirectional deep links honor exact target track/hub/photoMode
  const enSuiteSrcV71 = readText('client/src/components/EnglishProExamSuite.jsx');
  const hskSuiteSrcV71 = readText('client/src/components/HskExamSuite.jsx');
  assert.ok(enSuiteSrcV71.includes('kids_en_target_track') && enSuiteSrcV71.includes('kids_en_open_photo_mode'));
  assert.ok(hskSuiteSrcV71.includes('kids_hsk_target_hub') && hskSuiteSrcV71.includes('kids_hsk_open_photo_mode'));
  assert.ok(readText('client/src/components/EnglishTheoryMasterPage.jsx').includes("'exam_guide'"));
  assert.ok(readText('client/src/components/ChineseTheoryMasterPage.jsx').includes("'exam_guide'"));

  assert.ok(readText('client/src/components/KidsEnglishDashboard.jsx').includes("activeTab === 'exam_guide'"));
  assert.ok(readText('client/src/components/PageLocationBar.jsx').includes("'exam_guide':"));
  assert.ok(readText('client/src/components/SystemVerticalSidebar.jsx').includes("id: 'exam_guide'"));
  assert.ok(readText('client/src/components/GlobalCommandPalette.jsx').includes("id: 'exam_guide'"));
  assert.ok(readText('client/src/components/AppLauncherDrawer.jsx').includes("'__guide_overview__'"));
  assert.ok(readText('client/src/components/HomeHubPage.jsx').includes('data-exam-guide-banner="true"'));
  assert.ok(readText('client/src/components/HskExamSuite.jsx').includes("'exam_guide'"));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes("'exam_guide'"));
});
