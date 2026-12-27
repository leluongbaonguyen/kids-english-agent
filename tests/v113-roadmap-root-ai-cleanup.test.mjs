import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  RESTRUCTURED_COURSE_TRACKS,
  LOGICAL_VOCAB_TOPICS,
  getLogicalTopicForItem
} from '../client/src/constants/courseCurriculum.js';
import {
  buildIndexedVocabMetrics,
  buildHskMultiMetricRoadmap,
  computeLearnerDiagnosticPlacement,
  buildTodayGuidedStudyLoop
} from '../client/src/services/roadmapService.js';
import {
  runClientRootDiagnostic,
  runClientRootSelfHeal,
  formatRootDiagnosticForAi
} from '../client/src/services/rootSystemGovernance.js';
import {
  parseAllSystemActions,
  ADMIN_ONLY_ACTION_TYPES,
  LEARNER_SAFE_ACTION_TYPES
} from '../client/src/services/aiCoachHub.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v113 Pro Pedagogical Roadmap Engine computes O(N) auto-mastery, prerequisites, placement & 4-step daily loop', () => {
  // Verify prerequisite & companion skill metadata across all 10 tracks
  assert.equal(RESTRUCTURED_COURSE_TRACKS.length, 10);
  for (const t of RESTRUCTURED_COURSE_TRACKS) {
    assert.ok(t.trackType === 'core' || t.trackType === 'enrichment', `Missing trackType on ${t.id}`);
    assert.ok(Array.isArray(t.prerequisites), `Missing prerequisites on ${t.id}`);
    assert.ok(t.companionLinks?.phonetics && t.companionLinks?.theory && t.companionLinks?.practice, `Missing companionLinks on ${t.id}`);
  }

  // Simulate learner mastering 9/10 words in L1-U01 (>=80% auto-complete!) and 1/5 in L1-U02
  const sampleVocab = [
    ...Array.from({ length: 10 }, (_, i) => ({ id: `w1_${i}`, word: `cat${i}`, level: 'L1', category: 'L1-U01' })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: `w2_${i}`, word: `dog${i}`, level: 'L1', category: 'L1-U02' })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: `w3_${i}`, word: `sky${i}`, level: 'L2', category: 'L2-U01' }))
  ];
  const sampleCats = [
    { id: 'L1-U01', name: 'Unit 1', level: 'L1', icon: '🐱' },
    { id: 'L1-U02', name: 'Unit 2', level: 'L1', icon: '🐶' },
    { id: 'L2-U01', name: 'Unit L2-1', level: 'L2', icon: '☁️' }
  ];
  const mastered = new Set(['w1_0', 'w1_1', 'w1_2', 'w1_3', 'w1_4', 'w1_5', 'w1_6', 'w1_7', 'w1_8', 'w2_0']);

  const enEval = buildIndexedVocabMetrics({
    vocabDb: sampleVocab,
    categories: sampleCats,
    tracks: RESTRUCTURED_COURSE_TRACKS,
    topics: LOGICAL_VOCAB_TOPICS,
    getLogicalTopicForItem,
    masteredEnSet: mastered,
    completedSet: new Set()
  });

  const u1 = enEval.trackMetrics.L1.units.find((u) => u.id === 'L1-U01');
  const u2 = enEval.trackMetrics.L1.units.find((u) => u.id === 'L1-U02');
  assert.equal(u1.autoCompleted, true, 'Unit with 90% mastered words must auto-complete');
  assert.equal(u1.isCompleted, true);
  assert.equal(u2.autoCompleted, false);
  assert.equal(enEval.activeCoreTrackId, 'L1');
  assert.equal(enEval.nextRecommendedUnit.unit.id, 'L1-U02', 'Next recommended unit must point cleanly to first incomplete unit');

  // L1 has 67% mastery (>=60% prereq) so L2 prereqMet is true, while L3 prereq (L2 at 0%) is advisory
  assert.equal(enEval.trackMetrics.L2.prereqMet, true);
  assert.equal(enEval.trackMetrics.L3.prereqMet, false);
  assert.equal(enEval.trackMetrics.L3.status, 'prereq_advisory');

  // Multi-metric Chinese HSK 1-9 evaluation
  const hskEval = buildHskMultiMetricRoadmap({
    zhDictDb: [
      { id: 'zh1', hanzi: '你好', hsk: 1 },
      { id: 'zh2', hanzi: '谢谢', hsk: 1 },
      { id: 'zh3', hanzi: '因为', hsk: 2 }
    ],
    masteredZhIds: ['zh1'],
    completedSet: new Set()
  });
  assert.equal(hskEval.levels.HSK1.dictMastered, 1);
  assert.equal(hskEval.levels.HSK1.dictTotal, 2);
  assert.equal(hskEval.activeHskId, 'HSK1');

  // Diagnostic placement & 4-step daily guided loop
  const placement = computeLearnerDiagnosticPlacement({
    enEval,
    hskEval,
    roadmap: { focusLang: 'both', dailyWordGoal: 15, weeklyDaysGoal: 5, targetCefr: 'B2', targetHsk: 4, targetExamDate: '' },
    enRemaining: 100,
    zhRemaining: 100
  });
  assert.equal(placement.currentCefr, 'Pre-A1');
  assert.equal(placement.targetCefr, 'B2');

  const loop = buildTodayGuidedStudyLoop({ enEval, hskEval, roadmap: { focusLang: 'both' }, mistakeCount: 3 });
  assert.equal(loop.length, 4);
  assert.equal(loop[0].actionKind, 'mistake_clinic');
  assert.equal(loop[1].actionKind, 'en_unit');
  assert.equal(loop[1].payload.unitId, 'L1-U02');

  // Deep-link wiring in FullSystemVocabularyView & ChineseDictionaryPage
  const vocabView = readUtf8('client/src/components/FullSystemVocabularyView.jsx');
  assert.ok(vocabView.includes('consumeEnglishRoadmapTarget'));
  assert.ok(vocabView.includes('ROADMAP_DEEP_LINK_EVENT'));

  const zhView = readUtf8('client/src/components/ChineseDictionaryPage.jsx');
  assert.ok(zhView.includes('consumeChineseRoadmapTarget'));
  assert.ok(zhView.includes('ROADMAP_DEEP_LINK_EVENT'));
});

test('v113 Root-Level Omni-Governor AI exposes 10-subsystem diagnostics, self-heal & 12 new root actions with strict RBAC', () => {
  const diag = runClientRootDiagnostic();
  assert.equal(diag.subsystems.length, 10, 'Root diagnostic must cover all 10 subsystems');
  assert.ok(diag.healthScore >= 15 && diag.healthScore <= 100);
  const block = formatRootDiagnosticForAi(diag);
  assert.ok(block.includes('CHẨN ĐOÁN GỐC RỄ 10 TẦNG'));

  const heal = runClientRootSelfHeal('home');
  assert.equal(heal.ok, true);
  assert.ok(Array.isArray(heal.repairedKeys));

  // Verify strict RBAC separation of all 12 new Root Actions
  for (const adminAct of ['SYSTEM_ROOT_AUDIT', 'SYSTEM_OPTIMIZE', 'USER_UNLOCK_ACCOUNT', 'USER_REVOKE_SESSIONS', 'LEARNER_SET_LEVELS', 'BROADCAST_ANNOUNCEMENT', 'CHAT_MUTE_USER', 'RELEASE_ROLLBACK']) {
    assert.ok(ADMIN_ONLY_ACTION_TYPES.has(adminAct), `${adminAct} must be Admin-only`);
    assert.equal(LEARNER_SAFE_ACTION_TYPES.has(adminAct), false);
  }
  for (const safeAct of ['ROADMAP_JUMP', 'ROADMAP_UPDATE_GOALS', 'OPEN_MISTAKE_CLINIC', 'CLIENT_SELF_HEAL']) {
    assert.ok(LEARNER_SAFE_ACTION_TYPES.has(safeAct), `${safeAct} must be Learner-safe`);
  }

  const parsed = parseAllSystemActions(
    'Done.\n:::system_action\n{"type":"ROOT_AUDIT","label":"Audit","payload":{}}\n:::\n:::system_action\n{"type":"JUMP_ROADMAP","label":"Jump","payload":{"level":"L1","unitId":"L1-U02"}}\n:::'
  );
  assert.equal(parsed.actions.length, 2);
  assert.equal(parsed.actions[0].type, 'SYSTEM_ROOT_AUDIT');
  assert.equal(parsed.actions[0].isAdminAction, true);
  assert.equal(parsed.actions[1].type, 'ROADMAP_JUMP');
  assert.equal(parsed.actions[1].isAdminAction, false);

  const drawerSrc = readUtf8('client/src/components/GlobalAiCopilotDrawer.jsx');
  assert.ok(drawerSrc.includes('data-ai-root-governance-panel="true"'));
  assert.ok(drawerSrc.includes("case 'SYSTEM_ROOT_AUDIT':"));
  assert.ok(drawerSrc.includes("case 'SYSTEM_OPTIMIZE':"));
  assert.ok(drawerSrc.includes("case 'ROADMAP_JUMP':"));
  assert.ok(drawerSrc.includes("case 'CLIENT_SELF_HEAL':"));

  const workerSrc = readUtf8('worker/index.js');
  assert.ok(workerSrc.includes('SYSTEM_ROOT_AUDIT'));
  assert.ok(workerSrc.includes('ROADMAP_JUMP'));
});

test('v113 Codebase cleanup deletes orphan appMeta.js, fixes duplicate key, strips ALL JSX backdrop-blur & bumps SW v113', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'client/src/constants/appMeta.js')), false, 'Orphan appMeta.js must be removed');

  // Duplicate key "谢" fixed in worker/scenarioSpeechEngine.js
  const speechEngine = readUtf8('worker/scenarioSpeechEngine.js');
  const extrasStart = speechEngine.indexOf('const extras = {');
  const extrasEnd = speechEngine.indexOf('};', extrasStart);
  const extrasBlock = speechEngine.slice(extrasStart, extrasEnd);
  const xieMatches = extrasBlock.match(/谢\s*:/g) || [];
  assert.equal(xieMatches.length, 1, 'Duplicate key "谢" in scenarioSpeechEngine.js must be fixed');

  // ZERO active Tailwind backdrop-blur* classes across ALL JSX components in client/src/
  const walkJsx = (dir, out = []) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walkJsx(p, out);
      else if (e.name.endsWith('.jsx')) out.push(p);
    }
    return out;
  };
  const offending = [];
  for (const f of walkJsx(path.join(ROOT, 'client/src'))) {
    const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const t = line.trim();
      if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || t.startsWith('{/*')) continue;
      if (/(?<=['"\s`])backdrop-blur(?:-[a-z0-9\[\]]+)?(?=['"\s`])/.test(line)) {
        offending.push(path.relative(ROOT, f));
        break;
      }
    }
  }
  assert.deepEqual(offending, [], `Found active backdrop-blur classes in JSX: ${offending.join(', ')}`);

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v113';"));
});
