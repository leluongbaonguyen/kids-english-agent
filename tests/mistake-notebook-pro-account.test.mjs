import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordDetailedMistake,
  recordPronunciationMistake,
  diagnosePronunciationAttempt,
  getMistakeNotebook,
  computeNotebookAnalytics,
  computeAnswerWordDiff,
  buildPlayableExercisesFromMistakes,
  formatNotebookStudySheetText,
  formatPronunciationStudySheetText,
  formatUnifiedStudySheetText,
  beginMistakeBatch,
  endMistakeBatch,
  getMistakeNotebookActiveTotal
} from '../client/src/services/mistakeNotebookService.js';
import {
  resolveVerifiedProfile,
  computeComprehensiveAccountReport,
  computeAcademicLevelFromXP
} from '../client/src/services/accountProfileAnalytics.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readRel(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

function createMemoryStorage() {
  const store = new Map();
  return {
    get length() { return store.size; },
    key: (i) => Array.from(store.keys())[i] ?? null,
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: (k) => { store.delete(String(k)); },
    clear: () => { store.clear(); }
  };
}

test('MistakeNotebookPro: preserves COMPLETE original question, ALL A/B/C/D options, word diff, 6-layer diagnosis & replayable drill across modules', () => {
  const mem = createMemoryStorage();
  globalThis.localStorage = mem;
  try {
    const ex = {
      uid: 'en_quiz:tornado',
      mode: 'mcq',
      lang: 'en',
      level: 'L3',
      term: 'tornado',
      phonetic: '/tɔːrˈneɪ.doʊ/',
      pos: 'Danh từ',
      meaning: 'lốc xoáy',
      prompt: 'Choose the best English sentence describing a violent spinning windstorm:',
      subPrompt: 'Chú ý động từ mô tả chuyển động xoáy mạnh trên đồng bằng',
      sentence: 'A powerful tornado spins across the open plains.',
      sentenceVi: 'Một cơn lốc xoáy dữ dội xoay tròn quét qua đồng bằng.',
      answerDisplay: 'A powerful tornado spins across the open plains.',
      options: [
        { id: 'a', label: 'A calm breeze blows across the hill.', isCorrect: false },
        { id: 'b', label: 'A powerful tornado spins across the open plains.', isCorrect: true },
        { id: 'c', label: 'A light drizzle falls in the morning.', isCorrect: false },
        { id: 'd', label: 'A rainbow appears after the rain.', isCorrect: false }
      ]
    };

    recordDetailedMistake({
      exercise: ex,
      chosenAnswer: 'A calm breeze blows across the hill.',
      elapsedSec: 1.4,
      source: 'en_quiz',
      sourceLabel: '🎯 100 Trắc Nghiệm Anh (L3)'
    });

    const nb = getMistakeNotebook();
    assert.equal(nb.mistakes.length, 1);
    const entry = nb.mistakes[0];

    // 1. Full original question & all 4 options preserved with exact A..D letters & chosen/correct flags
    assert.equal(entry.questionSnapshot.prompt, ex.prompt);
    assert.equal(entry.questionSnapshot.subPrompt, ex.subPrompt);
    assert.equal(entry.questionSnapshot.options.length, 4);
    assert.equal(entry.questionSnapshot.options[0].letter, 'A');
    assert.equal(entry.questionSnapshot.options[0].isChosen, true);
    assert.equal(entry.questionSnapshot.options[0].isCorrect, false);
    assert.equal(entry.questionSnapshot.options[1].letter, 'B');
    assert.equal(entry.questionSnapshot.options[1].isCorrect, true);

    // 2. All 6 layers of AI analysis populated
    assert.ok(entry.diagnosis.whyWrong.includes('vội'));
    assert.ok(entry.diagnosis.optionBreakdown.includes('Phương án B') && entry.diagnosis.optionBreakdown.includes('Phương án A'));
    assert.ok(entry.diagnosis.grammarRule.includes('tornado'));
    assert.ok(entry.diagnosis.viTrapWarning.length > 15);
    assert.ok(entry.diagnosis.memoryTrick.length > 15);
    assert.ok(entry.diagnosis.speedNote.length > 10);

    // 3. Word-level diff identifies matches vs mismatches
    const diff = computeAnswerWordDiff('A tornado powerful spins', 'A powerful tornado spins', 'en');
    assert.equal(diff.kind, 'tokens');
    assert.equal(diff.items[0].status, 'match');
    assert.equal(diff.items[1].status, 'misplaced');

    // 4. Playable exercise reconstruction & Markdown study sheet export
    const playable = buildPlayableExercisesFromMistakes(nb.mistakes);
    assert.equal(playable.length, 1);
    assert.equal(playable[0].options.length, 4);
    assert.equal(playable[0].prompt, ex.prompt);

    const sheet = formatNotebookStudySheetText(nb.mistakes);
    assert.ok(sheet.includes(ex.prompt) && sheet.includes('A. A calm breeze') && sheet.includes('✅ (ĐÚNG)'));

    const stats = computeNotebookAnalytics(nb);
    assert.equal(stats.activeCount, 1);
    assert.equal(stats.sourceBreakdown[0].id, 'en_quiz');
  } finally {
    delete globalThis.localStorage;
  }
});

test('System-wide Mistake Notebook wiring covers App, Sidebar, SuperExerciseRunner, Dashboard Quiz, HSK Exam & EN/ZH Theory Pages', () => {
  const modalSrc = readRel('client/src/components/MistakeNotebookProModal.jsx');
  assert.match(modalSrc, /data-full-question-box="true"/);
  assert.match(modalSrc, /data-deep-analysis-box="true"/);
  assert.match(modalSrc, /formatNotebookStudySheetText/);
  assert.doesNotMatch(modalSrc, /backdrop-blur/);

  assert.match(readRel('client/src/App.jsx'), /OPEN_MISTAKE_NOTEBOOK_EVENT/);
  assert.match(readRel('client/src/components/SystemVerticalSidebar.jsx'), /openGlobalMistakeNotebook/);
  assert.match(readRel('client/src/components/KidsEnglishDashboard.jsx'), /source: 'en_quiz'/);
  assert.match(readRel('client/src/components/HskExamSuite.jsx'), /source: 'hsk_exam'/);
  assert.match(readRel('client/src/components/EnglishTheoryMasterPage.jsx'), /source: 'en_theory'/);
  assert.match(readRel('client/src/components/ChineseTheoryMasterPage.jsx'), /source: 'zh_theory'/);
});

test('AccountProfileAnalytics heals stale placeholder profile data & computes true multi-module mastery, level, attendance & achievements', () => {
  const mem = createMemoryStorage();
  globalThis.localStorage = mem;
  try {
    // Simulate corrupted stale placeholder profile from Screenshot 2 while logged in as real Nguyễn Ngọc Minh Anh
    const realUser = {
      id: 'minh_anh',
      username: 'minh_anh',
      email: 'minhanh@kidsenglish.edu.vn',
      displayName: 'Nguyễn Ngọc Minh Anh',
      role: 'student'
    };
    mem.setItem('kids_authenticated', 'true');
    mem.setItem('v5_user_info', JSON.stringify(realUser));
    mem.setItem(
      'kids_user_profile_data',
      JSON.stringify({
        fullName: 'Học Viên Nhí Mới',
        nickname: 'Bé Mới Học',
        email: 'hocvien_moi@kidsenglish.edu.vn',
        phone: '0900 000 000',
        birthday: '2026-11-28',
        avatarIcon: '🐣'
      })
    );
    mem.setItem('kids_en_theory_mastered_v1', JSON.stringify(['t1', 't2', 't3']));
    mem.setItem('kids_hsk30_vocab_mastered_v1', JSON.stringify(['w1', 'w2', 'w3', 'w4']));
    mem.setItem('kids_dino_runner_upgrades_v1', JSON.stringify({ bestDist: 1450, bestScore: 88000, evoLv: 12 }));

    const resolved = resolveVerifiedProfile('minh_anh', realUser);
    assert.equal(resolved.profile.fullName, 'Nguyễn Ngọc Minh Anh', 'Must heal stale Học Viên Nhí Mới placeholder');
    assert.equal(resolved.profile.email, 'minhanh@kidsenglish.edu.vn', 'Must heal stale hocvien_moi email');
    assert.equal(resolved.profile.phone, '', 'Must strip fake 0900 000 000 phone');
    assert.equal(resolved.profile.birthday, '', 'Must strip invalid future birthday');
    assert.equal(resolved.canAccessSystemOps, false, 'Student accounts must not expose system-ops controls (Admin only)');

    const report = computeComprehensiveAccountReport({
      currentActor: 'minh_anh',
      currentUser: realUser,
      propStars: 2228,
      propMasteredCount: 0,
      propTotalXP: 22400
    });
    assert.ok(report.mastery.totalMasteredKnowledge >= 7, 'Must aggregate real HSK/Theory/Arena mastery instead of showing 0');
    assert.ok(report.levelInfo.level >= 10);
    assert.equal(report.achievements.length, 12);
    assert.equal(report.achievements.find((a) => a.id === 'ach_stars2000')?.unlocked, true);
    assert.equal(report.achievements.find((a) => a.id === 'ach_dino1000')?.unlocked, true);

    // Verify a regular student does NOT get Minh Anh badge or system-ops privileges
    const otherStudent = { id: 'stu_99', username: 'gia_bao', email: 'giabao@kids.vn', displayName: 'Gia Bảo', role: 'student' };
    const otherRes = resolveVerifiedProfile('gia_bao', otherStudent);
    assert.equal(otherRes.canAccessSystemOps, false);
    assert.doesNotMatch(otherRes.roleMeta.badge, /Minh Anh/);

    // Verify progressive level curve
    assert.equal(computeAcademicLevelFromXP(0).level, 1);
    assert.ok(computeAcademicLevelFromXP(25000).level > computeAcademicLevelFromXP(1000).level);

    // Verify upgraded UserProfileAuthModal exposes all 6 tabs and zero fake placeholder defaults
    const profileSrc = readRel('client/src/components/UserProfileAuthModal.jsx');
    assert.match(profileSrc, /data-profile-verified-name="true"/);
    assert.match(profileSrc, /data-profile-analytics-tab="true"/);
    assert.match(profileSrc, /data-profile-attendance-tab="true"/);
    assert.doesNotMatch(profileSrc, /hocvien_moi@kidsenglish\.edu\.vn/);
    assert.doesNotMatch(profileSrc, /0900 000 000/);
  } finally {
    delete globalThis.localStorage;
  }
});

test('v80 Unified Error & Pronunciation Clinic: EN/ZH phonetic diagnosis, auto-cure >=85, dailyCurePlan & full-system wiring', () => {
  const mem = createMemoryStorage();
  globalThis.localStorage = mem;
  try {
    // 1. English ending-sound & /th/ diagnosis
    const enDiag = diagnosePronunciationAttempt({
      expectedText: 'She thinks it works well',
      transcript: 'see sink it work well',
      lang: 'en',
      score: 54,
      rubric: { accuracy: 52, completeness: 78, fluency: 68, clarity: 60, prosody: 72 },
      charBreakdown: [
        { char: 'She', status: 'close', reason: '' },
        { char: 'thinks', status: 'miss', reason: 'missing_ending' },
        { char: 'works', status: 'miss', reason: 'missing_ending' }
      ]
    });
    assert.equal(enDiag.primaryErrorId, 'missing_ending');
    assert.ok(enDiag.errorCodes.includes('th_sound'));
    assert.ok(enDiag.mouthGuideVi.length > 25);
    assert.ok(enDiag.drillPairs.length >= 2);
    assert.equal(enDiag.severity, 'critical');

    // 2. Chinese retroflex + nasal final diagnosis
    const zhDiag = diagnosePronunciationAttempt({
      expectedText: '请问今天早上',
      transcript: 'cin wen jin tian zao san',
      lang: 'zh',
      score: 61,
      charBreakdown: [
        { char: '请', pinyin: 'qing', status: 'miss', reason: 'nasal_final' },
        { char: '早', pinyin: 'zao', status: 'match', reason: '' },
        { char: '上', pinyin: 'shang', status: 'miss', reason: 'retroflex' }
      ]
    });
    assert.ok(zhDiag.errorCodes.includes('nasal_final'));
    assert.ok(zhDiag.errorCodes.includes('retroflex'));

    // 3. Record pronunciation mistake twice -> trend tracked -> score >=90 auto-cures to mastered!
    recordPronunciationMistake({
      expectedText: 'She thinks it works well',
      transcript: 'see sink it work well',
      lang: 'en',
      score: 54,
      grade: 'C',
      rubric: { accuracy: 52, completeness: 78, fluency: 68, clarity: 60, prosody: 72 },
      charBreakdown: [{ char: 'works', status: 'miss', reason: 'missing_ending' }],
      moduleId: 'daily_scenario'
    });
    recordPronunciationMistake({
      expectedText: 'She thinks it works well',
      transcript: 'she think it works well',
      lang: 'en',
      score: 76,
      grade: 'B',
      rubric: { accuracy: 74, completeness: 90, fluency: 78, clarity: 72, prosody: 76 },
      moduleId: 'pronunciation_clinic'
    });
    let nb = getMistakeNotebook();
    assert.equal(nb.pronunciationMistakes.length, 1);
    assert.equal(nb.pronunciationMistakes[0].attemptsCount, 2);
    assert.equal(nb.pronunciationMistakes[0].bestScore, 76);
    assert.equal(nb.pronunciationMistakes[0].status, 'needs_drill');

    // Also add 1 wrong answer so unified analytics combine answers + pronunciation
    recordDetailedMistake({
      exercise: { uid: 'en_q1', mode: 'mcq', lang: 'en', term: 'works', meaning: 'hoạt động', prompt: 'He ___ every day.' },
      chosenAnswer: 'work',
      elapsedSec: 2,
      source: 'en_quiz'
    });
    const statsBefore = computeNotebookAnalytics(getMistakeNotebook());
    assert.equal(statsBefore.pronunciationTotal, 1);
    assert.equal(statsBefore.pronunciationActive, 1);
    assert.equal(statsBefore.totalAllActiveIssues, 2);
    assert.ok(statsBefore.pronunciationWeakAxis?.key);
    assert.ok(statsBefore.dailyCurePlan.length >= 1);

    // Export Markdown sheets
    const pronMd = formatPronunciationStudySheetText(nb.pronunciationMistakes);
    assert.ok(pronMd.includes('She thinks it works well') && pronMd.includes('Hướng dẫn khẩu hình'));
    const unifiedMd = formatUnifiedStudySheetText(getMistakeNotebook());
    assert.ok(unifiedMd.includes('PHIẾU ÔN TẬP LỖI SAI') && unifiedMd.includes('PHIẾU CHỮA LỖI PHÁT ÂM'));

    // Auto-cure when reaching 92/100
    recordPronunciationMistake({
      expectedText: 'She thinks it works well',
      transcript: 'she thinks it works well',
      lang: 'en',
      score: 92,
      moduleId: 'pronunciation_clinic'
    });
    nb = getMistakeNotebook();
    assert.equal(nb.pronunciationMistakes[0].status, 'mastered');
    assert.equal(nb.pronunciationMistakes[0].bestScore, 92);
    assert.equal(computeNotebookAnalytics(nb).pronunciationActive, 0);

    // Wiring & UI invariants
    const speechSrc = readRel('client/src/services/speechCaptureEngine.js');
    assert.match(speechSrc, /syncSpeechResultToMistakeNotebook/);
    assert.match(readRel('client/src/components/KidsEnglishDashboard.jsx'), /recordPronunciationMistake/);

    const modalSrc = readRel('client/src/components/MistakeNotebookProModal.jsx');
    assert.match(modalSrc, /data-notebook-overview-tab="true"/);
    assert.match(modalSrc, /data-pronunciation-clinic-tab="true"/);
    assert.match(modalSrc, /data-mouth-clinic-box="true"/);
    assert.match(modalSrc, /data-retry-pronunciation-btn="true"/);
    assert.match(modalSrc, /startUniversalSpeechCapture/);
    assert.doesNotMatch(modalSrc, /backdrop-blur/);
    assert.match(modalSrc, /useDeferredValue/);
    assert.match(modalSrc, /contentVisibility:\s*'auto'/);
    assert.match(modalSrc, /data-notebook-pagination="questions"/);
    assert.match(modalSrc, /data-notebook-pagination="pronunciation"/);

    // Verify batching collapses 50 mistake inserts into EXACTLY 1 localStorage.setItem write!
    let writes = 0;
    const origSet = mem.setItem.bind(mem);
    mem.setItem = (k, v) => { writes += 1; return origSet(k, v); };
    beginMistakeBatch();
    for (let i = 0; i < 50; i += 1) {
      recordDetailedMistake({
        exercise: { uid: `batch_${i}`, mode: 'mcq', lang: 'en', term: `word_${i}`, meaning: `nghĩa_${i}`, prompt: `Prompt ${i}` },
        chosenAnswer: 'wrong',
        elapsedSec: 5,
        source: 'en_quiz'
      });
    }
    endMistakeBatch();
    assert.equal(writes, 1, `Expected 1 batched write for 50 mistakes, got ${writes}`);
    assert.ok(getMistakeNotebookActiveTotal() >= 50);
  } finally {
    delete globalThis.localStorage;
  }
});
