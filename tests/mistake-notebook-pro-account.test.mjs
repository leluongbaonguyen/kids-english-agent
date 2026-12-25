import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordDetailedMistake,
  getMistakeNotebook,
  computeNotebookAnalytics,
  computeAnswerWordDiff,
  buildPlayableExercisesFromMistakes,
  formatNotebookStudySheetText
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
    assert.equal(resolved.canAccessSystemOps, true);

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
