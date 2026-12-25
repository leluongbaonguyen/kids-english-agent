import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  computeCognitiveSkillProfile,
  computeStageReadiness,
  computeArenaMasterPlan,
  buildAdaptiveSmartBatch,
  analyzeSessionCognitiveReport
} from '../client/src/services/arenaAdaptiveDirector.js';
import {
  createDefaultArenaState,
  recordArenaSessionResult,
  getSuperArenaState
} from '../client/src/services/superArenaStorage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('arenaAdaptiveDirector: Bayesian 6-skill mastery, Ebbinghaus decay, Elo division & 8-game skill match', () => {
  const now = Date.now();
  const sixDaysAgo = now - 6 * 24 * 60 * 60 * 1000;
  const mockState = {
    ...createDefaultArenaState(),
    xp: 2400,
    totalSolved: 60,
    totalCorrect: 52,
    bestStreak: 14,
    highestTier: 4,
    modeSolved: {
      mcq: 25,
      scramble: 12,
      translate: 10,
      write_hanzi: 2,
      vi_to_build: 8,
      image_guess: 15
    },
    skillMetrics: {
      mcq: { attempts: 26, correct: 25, totalSec: 110, timedCount: 26, recent: [1, 1, 1, 1, 1, 1], bestStreak: 10, lastAt: now - 1000 },
      scramble: { attempts: 14, correct: 12, totalSec: 112, timedCount: 14, recent: [1, 1, 1, 0, 1, 1], bestStreak: 6, lastAt: sixDaysAgo },
      translate: { attempts: 12, correct: 10, totalSec: 96, timedCount: 12, recent: [1, 1, 1, 1, 0], bestStreak: 5, lastAt: now - 5000 },
      write_hanzi: { attempts: 10, correct: 3, totalSec: 170, timedCount: 10, recent: [0, 0, 1, 0, 0, 0], bestStreak: 1, lastAt: now - 2000 },
      vi_to_build: { attempts: 10, correct: 8, totalSec: 85, timedCount: 10, recent: [1, 1, 0, 1, 1], bestStreak: 4, lastAt: now - 4000 },
      image_guess: { attempts: 16, correct: 15, totalSec: 72, timedCount: 16, recent: [1, 1, 1, 1, 1], bestStreak: 8, lastAt: now - 3000 }
    },
    langMetrics: {
      en: { attempts: 42, correct: 39 },
      zh: { attempts: 12, correct: 7 }
    },
    wrongBook: [
      { uid: 'w1', mode: 'write_hanzi', lang: 'zh', term: '学习', meaning: 'học tập', count: 3, lastAt: new Date(now).toISOString() },
      { uid: 'w2', mode: 'write_hanzi', lang: 'zh', term: '朋友', meaning: 'bạn bè', count: 2, lastAt: new Date(now).toISOString() },
      { uid: 'w3', mode: 'write_hanzi', lang: 'en', term: 'water', meaning: 'nước', count: 2, lastAt: new Date(now).toISOString() },
      { uid: 'w4', mode: 'scramble', lang: 'en', term: 'apple', meaning: 'quả táo', count: 1, lastAt: new Date(now).toISOString() }
    ]
  };

  const profile = computeCognitiveSkillProfile(mockState, null, now);
  assert.equal(profile.skills.length, 6, 'Must compute mastery for all 6 skills');
  assert.equal(profile.weakestSkill.id, 'write_hanzi', 'Weakest skill must detect low accuracy + heavy wrongBook drag');
  assert.ok(profile.skillsById.mcq.mastery > profile.skillsById.write_hanzi.mastery + 30, 'Strong skill mastery must clearly exceed weak skill');
  assert.equal(profile.skillsById.scramble.needsRefresh, true, 'Skill idle for 6 days must trigger Ebbinghaus refresh flag');
  assert.ok(profile.elo >= 1200 && profile.elo <= 3000, 'Elo rating must be within valid 1200..3000 range');
  assert.equal(profile.langBalance.recommendedLangFilter, 'zh', 'Must detect EN dominance and recommend balancing ZH');
  assert.equal(profile.gameRecommendations.length, 8, 'Must rank all 8 Super 3D Games');
  assert.ok(profile.topGame.hitsPrimary, 'Top recommended 3D Game must train the learner weakest skill');

  // Master Plan & Boss Readiness
  const plan = computeArenaMasterPlan(mockState, null, { tierMeta: { tier: 2 }, stage: 30 }, now);
  assert.equal(plan.primaryMission.actionType, 'wrong_book', 'Severe wrong-book load must trigger top SRS priority mission');
  assert.equal(plan.secondaryMissions.length, 2, 'Must always provide 2 complementary secondary missions');
  assert.ok(plan.stageReadiness.score >= 18 && plan.stageReadiness.score <= 99, 'Boss readiness must be clamped 18..99');
  const bossReadiness = computeStageReadiness(profile, 4, 30);
  const normalReadiness = computeStageReadiness(profile, 1, 1);
  assert.ok(normalReadiness.score >= bossReadiness.score, 'Tier 1 Stage 1 readiness should be >= Tier 4 Grand Boss');
});

test('arenaAdaptiveDirector: buildAdaptiveSmartBatch produces zero-duplicate, confidence-ramped bilingual batch', () => {
  const mockState = {
    ...createDefaultArenaState(),
    highestTier: 3,
    wrongBook: [
      { uid: 'en_water', mode: 'mcq', lang: 'en', term: 'water', meaning: 'nước', count: 3 },
      { uid: 'en_apple', mode: 'translate', lang: 'en', term: 'apple', meaning: 'quả táo', count: 2 }
    ]
  };

  for (const langFilter of ['both', 'en', 'zh']) {
    const { exercises, planSummary } = buildAdaptiveSmartBatch({
      arenaState: mockState,
      langFilter,
      count: 10,
      sessionSalt: 202607
    });

    assert.equal(exercises.length, 10, `Batch for ${langFilter} must return exact requested count`);
    const uniqueTerms = new Set(exercises.map((e) => `${e.lang}:${String(e.term || '').toLowerCase()}`));
    const uniqueIds = new Set(exercises.map((e) => e.exerciseId));
    assert.equal(uniqueTerms.size, 10, `Batch for ${langFilter} must have zero duplicate terms`);
    assert.equal(uniqueIds.size, 10, `Batch for ${langFilter} must have zero duplicate exerciseIds`);
    for (const ex of exercises) {
      assert.ok(ex.prompt && ex.answerDisplay, 'Every adaptive exercise must have prompt and answerDisplay');
      assert.ok(ex._adaptiveTag, 'Every adaptive exercise must include _adaptiveTag badge');
    }
    assert.ok(planSummary.optimalTier >= 1 && planSummary.optimalTier <= 3);
  }
});

test('arenaAdaptiveDirector: analyzeSessionCognitiveReport computes fluency, Elo delta & detected focus pattern', () => {
  const history = [
    { exercise: { lang: 'en', mode: 'mcq', pos: 'Danh từ' }, isCorrect: true, elapsedSec: 3.4 },
    { exercise: { lang: 'en', mode: 'scramble', pos: 'Động từ' }, isCorrect: false, elapsedSec: 12.2 },
    { exercise: { lang: 'zh', mode: 'write_hanzi', pos: 'Động từ' }, isCorrect: false, elapsedSec: 14.0 },
    { exercise: { lang: 'zh', mode: 'mcq', pos: 'Tính từ' }, isCorrect: true, elapsedSec: 4.1 },
    { exercise: { lang: 'en', mode: 'translate', pos: 'Danh từ' }, isCorrect: true, elapsedSec: 5.5 }
  ];
  const report = analyzeSessionCognitiveReport({
    history,
    correctCount: 3,
    solvedCount: 5,
    bestStreak: 2,
    avgElapsedSec: 7.8,
    tier: 2,
    stagePassed: false
  });
  assert.equal(report.pct, 60);
  assert.equal(report.enStats.solved, 3);
  assert.equal(report.zhStats.solved, 2);
  assert.equal(report.weakestPattern, 'Động từ', 'Must identify most frequently missed POS pattern');
  assert.ok(report.fluencyScore >= 10 && report.fluencyScore <= 100);
  assert.ok(report.nextAdvice.includes('Động từ'), 'Advice must cite detected focus pattern');
});

test('superArenaStorage: recordArenaSessionResult persists multi-skill, language & recentSessions telemetry', () => {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  };
  try {
    const res = recordArenaSessionResult({
      mode: 'mixed',
      tier: 2,
      solved: 5,
      correct: 4,
      sessionBestStreak: 3,
      avgElapsedSec: 5.4,
      langBreakdown: { enSolved: 3, enCorrect: 3, zhSolved: 2, zhCorrect: 1 },
      modeBreakdown: {
        mcq: { attempts: 3, correct: 3, totalSec: 12, timedCount: 3, results: [true, true, true] },
        scramble: { attempts: 2, correct: 1, totalSec: 15, timedCount: 2, results: [true, false] }
      }
    });
    const stored = getSuperArenaState();
    assert.equal(res.state.skillMetrics.mcq.attempts, 3);
    assert.equal(stored.skillMetrics.scramble.correct, 1);
    assert.deepEqual(stored.skillMetrics.scramble.recent, [1, 0]);
    assert.equal(stored.langMetrics.en.correct, 3);
    assert.equal(stored.langMetrics.zh.attempts, 2);
    assert.equal(stored.recentSessions.length, 1);
    assert.equal(stored.recentSessions[0].avgSec, 5.4);
  } finally {
    delete globalThis.localStorage;
  }
});

test('Pro All-Device Responsive CSS & Arena UI wiring invariants (zero backdrop-filter, full device coverage)', () => {
  const hudCss = fs.readFileSync(path.join(rootDir, 'client/src/styles/superArenaHud.css'), 'utf8');
  const pageSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperArenaPage.jsx'), 'utf8');
  const mapSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/Campaign300MapPanel.jsx'), 'utf8');
  const runnerSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  const lbSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperArenaLeaderboard.jsx'), 'utf8');

  assert.ok(!hudCss.includes('backdrop-filter'), 'superArenaHud.css must stay strictly zero backdrop-filter');
  assert.ok(hudCss.includes('.arena-director-card') && hudCss.includes('.arena-elo-shield'), 'Missing AI Director HUD styles');
  assert.ok(hudCss.includes('@media (max-width: 479px)'), 'Missing compact mobile 320-479px breakpoint');
  assert.ok(hudCss.includes('orientation: landscape'), 'Missing mobile landscape ergonomics rule');
  assert.ok(hudCss.includes('@media (min-width: 1536px)'), 'Missing ultrawide 2XL breakpoint');

  assert.ok(pageSrc.includes('data-arena-ai-director="true"'), 'SuperArenaPage must render AI Adaptive Director strip');
  assert.ok(pageSrc.includes('launchAdaptiveSmartSession'), 'SuperArenaPage must wire 1-click Adaptive Smart Session');
  assert.ok(pageSrc.includes('getAllGames100Summary'), 'SuperArenaPage must surface live 100-level game progression');
  assert.ok(mapSrc.includes('computeStageReadiness'), 'Campaign300MapPanel must display live AI Stage Readiness');
  assert.ok(runnerSrc.includes('data-session-cognitive-report="true"'), 'SuperExerciseRunner must render AI Cognitive Report');
  assert.ok(runnerSrc.includes('modeBreakdown') && runnerSrc.includes('langBreakdown'), 'Runner must report granular telemetry');
  assert.ok(lbSrc.includes('computeCognitiveSkillProfile'), 'Leaderboard must surface Arena Elo & 6-Skill Cognitive Matrix');
});
