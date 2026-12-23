import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  GAME_CATALOG_META,
  collectSystemAnalyticsSnapshot,
  evaluateSmartReminders,
  isInQuietHours,
  getAiCoachPrefs,
  snoozeReminder,
  toggleMuteReminder,
  clearMutedAndSnoozedReminders,
  setAiLiveContext,
  clearAiLiveContext,
  getAiLiveContext,
  inferGameIdFromText,
  buildLiveExerciseHint,
  buildGameStrategyGuide,
  normalizeSystemActionType,
  parseAllSystemActions,
  formatAnalyticsGroundingBlock
} from '../client/src/services/aiCoachHub.js';
import { AI_MODES, extractSpeakableSnippet } from '../client/src/services/globalAiEngine.js';
import { encodeMasteredBitset, setWordMasteredBit, HSK30_TOTAL_WORDS, getTodayEpochDay } from '../client/src/services/hsk30VocabService.js';

function withMockStorage(seed = {}, fn) {
  const map = new Map();
  for (const [k, v] of Object.entries(seed)) {
    map.set(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  const prevLS = globalThis.localStorage;
  const prevWin = globalThis.window;
  const mockLS = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
  globalThis.localStorage = mockLS;
  if (!prevWin) {
    globalThis.window = {
      localStorage: mockLS,
      dispatchEvent: () => {},
      addEventListener: () => {},
      removeEventListener: () => {}
    };
  }
  try {
    return fn(map);
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
}

test('aiCoachHub: collectSystemAnalyticsSnapshot aggregates all web modules accurately', () => {
  let bytes = new Uint8Array(Math.ceil((HSK30_TOTAL_WORDS + 1) / 8));
  bytes = setWordMasteredBit(bytes, 1, true);
  bytes = setWordMasteredBit(bytes, 2, true);
  bytes = setWordMasteredBit(bytes, 305, true); // HSK 2
  const todayEpoch = getTodayEpochDay();
  const now = new Date(2026, 11, 16, 18, 0, 0); // Wed 2026-12-16 18:00 local

  withMockStorage(
    {
      kids_authenticated: 'true',
      v5_user_info: { id: 'minh_anh', username: 'minh_anh', displayName: 'Bé Nguyễn Ngọc Minh Anh', email: 'minhanh@kidsenglish.edu.vn', role: 'student' },
      kids_stars_2000: '350',
      kids_mastered_words_2000: ['w1', 'w2', 'w3', 'w4'],
      kids_zh_dict_mastered_v1: ['z1', 'z2'],
      kids_daily_streak_v1: { count: 7, lastDate: '2026-12-15', activeDates: ['2026-12-15'] },
      kids_hsk30_vocab_mastered_v1: encodeMasteredBitset(bytes),
      kids_hsk30_vocab_srs_v1: { '1': [1, todayEpoch - 1], '2': [2, todayEpoch], '3': [1, todayEpoch + 5] },
      kids_hsk_cbt_history_v1: [{ id: 'e1', score: 85 }],
      kids_hsk_wrong_book_v1: [{ id: 'hw1' }],
      kids_zh_writing_mastery_v1: { 好: 3, 爱: 2, 学: 1 },
      kids_watched_videos_v1: ['v1', 'v2'],
      kids_super_arena_state_v1: {
        xp: 900,
        coins: 450,
        highestTier: 2,
        totalSolved: 20,
        totalCorrect: 16,
        bestStreak: 8,
        clearedStages: {
          T1_S1: { passed: true },
          T1_S2: { passed: true },
          T1_S3: { passed: true },
          T1_S4: { passed: true },
          T1_S5: { passed: true },
          T2_S1: { passed: true }
        },
        wrongBook: [
          { term: 'apple', meaning: 'quả táo', lang: 'en', mode: 'mcq', count: 3 },
          { term: '学习', meaning: 'học tập', lang: 'zh', mode: 'write_hanzi', count: 1 }
        ],
        modeSolved: { mcq: 10, scramble: 4, translate: 2, write_hanzi: 0, vi_to_build: 0, image_guess: 0 },
        seenByMode: { monopoly: ['m1', 'm2', 'm3'] },
        pet: { name: 'Mochi', xp: 520, hunger: 40, happiness: 50, energy: 80, intellect: 25 },
        garden: {
          harvestedTrees: 2,
          waterDrops: 1,
          fertilizers: 1,
          plots: [
            { id: 0, growth: 4 },
            { id: 1, growth: 4 },
            { id: 2, growth: 0 },
            { id: 3, growth: 0 },
            { id: 4, growth: 0 },
            { id: 5, growth: 0 }
          ]
        },
        games: { monopolyWins: 1, monopolyBestWealth: 4200, towerBestFloor: 6, mazesEscaped: 2, treasuresFound: 1, sprintBestScore: 1800 },
        dailyArena: { dateKey: '2026-12-16', solvedToday: 12, bestStreakToday: 6, gamesCompletedToday: 1, claimedMissions: [], chestClaimed: false }
      },
      kids_daily_planner_items_v12: [
        { id: 'p1', startTime: '08:00', title: 'Học sáng', enabled: true, days: ['daily'], completedDates: ['2026-12-16'] },
        { id: 'p2', startTime: '14:00', title: 'Đọc sách chiều', enabled: true, days: ['Wed'], completedDates: [] },
        { id: 'p3', startTime: '18:10', title: 'Ôn HSK tối', enabled: true, days: ['Wed'], completedDates: [] }
      ],
      kids_daily_planner_water_v12: { date: '2026-12-16', ml: 500 },
      kids_daily_planner_bmi_v1: { profile: { heightCm: 170, weightKg: 60, targetKg: 58 }, dailyLogs: {} }
    },
    () => {
      const snap = collectSystemAnalyticsSnapshot(now);
      assert.equal(snap.enMastered, 4);
      assert.equal(snap.zhMastered, 2);
      assert.equal(snap.hsk30MasteredTotal, 3);
      assert.equal(snap.hsk30DueCount, 2);
      assert.equal(snap.hskWrongCount, 1);
      assert.equal(snap.writingCount, 3);
      assert.equal(snap.watchedVideosCount, 2);
      assert.equal(snap.arena.stagesCleared, 6);
      assert.deepEqual(snap.arena.nextStage, { tier: 1, stage: 6, isBoss: false });
      assert.equal(snap.arena.accuracyPct, 80);
      assert.equal(snap.arena.wrongBookTop[0].term, 'apple');
      assert.equal(snap.arena.games.monopolyWins, 1);
      assert.equal(snap.arena.games.monopolySeen, 3);
      assert.equal(snap.arena.garden.readyCount, 2);
      assert.equal(snap.arena.garden.emptyCount, 4);
      assert.equal(snap.arena.missionsReady.length, 3);
      assert.equal(snap.planner.totalToday, 3);
      assert.equal(snap.planner.doneToday, 1);
      assert.equal(snap.planner.overdueItems.length, 1);
      assert.equal(snap.planner.upcomingItem?.id, 'p3');
      assert.equal(snap.planner.bmi?.bmi, 20.8);
      assert.equal(snap.radarAxes.length, 5);
      assert.ok(snap.readinessScore >= 0 && snap.readinessScore <= 100);
      assert.equal(snap.activities.length, 10);
      assert.ok(snap.activities.some((a) => a.id === 'study_clock_3d'), 'Activities must include 10th EVEN Study Clock 3D item');
      assert.ok(snap.studyClock && typeof snap.studyClock.goalMin === 'number');

      // Reminders priority, snooze & mute
      const res = evaluateSmartReminders(snap, getAiCoachPrefs(), now);
      const ids = res.items.map((r) => r.id);
      assert.ok(ids.includes('streak_protect'), 'Should warn streak at risk after 17:00');
      assert.ok(ids.includes('planner_upcoming_p3'));
      assert.ok(ids.includes('planner_overdue'));
      assert.ok(ids.includes('arena_missions_ready'));
      assert.ok(ids.includes('garden_ready'));
      assert.ok(ids.includes('hsk30_srs_due'));
      assert.ok(ids.includes('wrong_book_due'));
      assert.ok(ids.includes('pet_needs_care'));
      assert.ok(ids.includes('garden_empty'));
      assert.equal(res.items[0].priority, 'critical');

      snoozeReminder('garden_ready', 60, now.getTime());
      toggleMuteReminder('garden_empty');
      const after = evaluateSmartReminders(snap, getAiCoachPrefs(), now);
      assert.ok(!after.items.some((r) => r.id === 'garden_ready'));
      assert.ok(!after.items.some((r) => r.id === 'garden_empty'));
      clearMutedAndSnoozedReminders();
      const restored = evaluateSmartReminders(snap, getAiCoachPrefs(), now);
      assert.ok(restored.items.some((r) => r.id === 'garden_ready'));

      const grounding = formatAnalyticsGroundingBlock(snap, null, res);
      assert.ok(grounding.length > 100 && grounding.length <= 2100);
      assert.ok(grounding.includes('Cờ Tỉ Phú 3D'));
    }
  );
});

test('aiCoachHub: isInQuietHours handles overnight wrap and daytime windows', () => {
  const overnight = { quietEnabled: true, quietStartHour: 23, quietEndHour: 6 };
  assert.equal(isInQuietHours(overnight, new Date(2026, 0, 1, 23, 30)), true);
  assert.equal(isInQuietHours(overnight, new Date(2026, 0, 1, 3, 0)), true);
  assert.equal(isInQuietHours(overnight, new Date(2026, 0, 1, 6, 0)), false);
  assert.equal(isInQuietHours(overnight, new Date(2026, 0, 1, 14, 0)), false);
  assert.equal(isInQuietHours({ ...overnight, quietEnabled: false }, new Date(2026, 0, 1, 2, 0)), false);
});

test('aiCoachHub: parseAllSystemActions parses multiple blocks & normalizes canonical aliases', () => {
  assert.equal(normalizeSystemActionType('UPDATE_SYSTEM_CONFIG'), 'UPDATE_CONFIG');
  assert.equal(normalizeSystemActionType('AUTOFIX_ALL_ERRORS'), 'ADMIN_HEALTH_AUTOFIX');
  assert.equal(normalizeSystemActionType('TOGGLE_FEATURE_FLAG'), 'SET_FEATURE_FLAG');
  assert.equal(normalizeSystemActionType('SAVE_LESSON'), 'ADD_LESSON');
  assert.equal(normalizeSystemActionType('CREATE_RELEASE_SNAPSHOT'), 'SAVE_RELEASE');

  const raw = [
    'Phân tích xong rồi!',
    ':::system_action\n{ "type": "UPDATE_SYSTEM_CONFIG", "label": "Cập nhật", "payload": { "motion3dMode": "balanced" } }\n:::',
    ':::system_action\n{ broken json }\n:::',
    ':::system_action\n{ "type": "PLANNER_ADD_WATER", "label": "Uống nước", "payload": { "delta": 250 } }\n:::'
  ].join('\n');

  const { cleanText, actions } = parseAllSystemActions(raw);
  assert.equal(cleanText, 'Phân tích xong rồi!');
  assert.equal(actions.length, 2);
  assert.equal(actions[0].type, 'UPDATE_CONFIG');
  assert.equal(actions[0].isAdminAction, true);
  assert.equal(actions[0].isSupported, true);
  assert.equal(actions[1].type, 'PLANNER_ADD_WATER');
  assert.equal(actions[1].isAdminAction, false);
  assert.equal(actions[1].isSupported, true);
});

test('aiCoachHub: live exercise Socratic hint hides answer before reveal & 9-game guides cover all games', () => {
  const exCtx = {
    sourceId: 'exercise_runner',
    kind: 'exercise',
    mode: 'mcq',
    lang: 'en',
    tier: 1,
    prompt: 'Chọn nghĩa đúng của từ "apple"',
    term: 'apple',
    meaning: 'quả táo đỏ',
    answerDisplay: 'quả táo đỏ',
    topic: 'Fruits',
    phonetic: '/ˈæp.əl/',
    options: [
      { id: 'a', label: 'con mèo', isCorrect: false },
      { id: 'b', label: 'quả táo đỏ', isCorrect: true },
      { id: 'c', label: 'quyển sách', isCorrect: false },
      { id: 'd', label: 'ngôi nhà', isCorrect: false }
    ],
    feedback: null
  };

  setAiLiveContext(exCtx);
  assert.equal(getAiLiveContext()?.term, 'apple');
  clearAiLiveContext('other_source');
  assert.equal(getAiLiveContext()?.term, 'apple', 'Clearing a different sourceId must not drop active context');

  const hidden = buildLiveExerciseHint(exCtx, 2, { reveal: false });
  assert.ok(!hidden.steps[0].text.includes('quả táo đỏ'), 'Step 1 must not leak answer');
  assert.ok(!hidden.steps[1].text.includes('quả táo đỏ'), 'Step 2 must not leak answer');
  assert.equal(hidden.steps[2].locked, true);

  const shown = buildLiveExerciseHint(exCtx, 3, { reveal: true });
  assert.ok(shown.steps[2].text.includes('quả táo đỏ'));
  assert.equal(shown.steps[2].locked, false);

  clearAiLiveContext('exercise_runner');
  assert.equal(getAiLiveContext(), null);

  assert.equal(GAME_CATALOG_META.length, 9);
  for (const g of GAME_CATALOG_META) {
    const guide = buildGameStrategyGuide(g.id);
    assert.ok(guide.title && guide.tips.length >= 2 && guide.action?.type);
  }
  assert.equal(inferGameIdFromText('Cờ Tỉ Phú Vũ Trụ 3D'), 'monopoly');
  assert.equal(inferGameIdFromText('Khủng Long Chạy Vũ Trụ'), 'dino_runner');
  assert.equal(inferGameIdFromText('Mê Cung Vũ Trụ Song Ngữ'), 'maze');
});

test('globalAiEngine: 6 symmetric modes, extractSpeakableSnippet filters Vietnamese, zero boot bloat & Worker sync', () => {
  assert.equal(AI_MODES.length, 6);
  assert.deepEqual(extractSpeakableSnippet('Học chữ 学习 rất thú vị!'), { lang: 'zh', text: '学习' });
  const enSnip = extractSpeakableSnippet('Phân biệt Present Perfect vs Past Simple nhé!');
  assert.equal(enSnip?.lang, 'en');
  assert.ok(enSnip?.text.includes('Present Perfect'));
  assert.equal(extractSpeakableSnippet('Chào bạn, hôm nay trời rất đẹp và mát mẻ!'), null);

  const read = (rel) => fs.readFileSync(path.resolve(rel), 'utf8');
  const heavyImports = ['kidsVocabularyDatabase', 'chineseDictionaryDatabase', 'superArenaEngine', 'hanziWritingCatalog'];
  for (const rel of [
    'client/src/services/aiCoachHub.js',
    'client/src/components/GlobalAiCopilotWidget.jsx',
    'client/src/components/GlobalAiCopilotDrawer.jsx'
  ]) {
    const src = read(rel);
    const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const heavy of heavyImports) {
      assert.ok(!codeOnly.includes(heavy), `${rel} must NOT import heavy module ${heavy}`);
    }
    assert.ok(!codeOnly.includes('speakVietnamese') && !codeOnly.includes("'vi-VN'"), `${rel} must not use Vietnamese TTS`);
  }

  const engineSrc = read('client/src/services/globalAiEngine.js');
  assert.ok(engineSrc.includes('rag?.groundingText'), 'askGlobalAiTutor must send rag?.groundingText to /api/ai/chat');
  assert.ok(!engineSrc.includes('rag?.contextBlock'), 'Broken rag?.contextBlock reference must remain removed');
  assert.ok(!engineSrc.includes('Chuông giọng nói Tiếng Việt'), 'Removed Vietnamese TTS copy must stay removed');

  const workerSrc = read('worker/index.js');
  assert.ok(workerSrc.includes('exercise_coach:'), 'Worker /api/ai/chat must register exercise_coach mode');
  assert.ok(workerSrc.includes('.slice(0, 4800)'), 'Worker groundingContext cap should be 4800');
  assert.ok(!workerSrc.includes('UPDATE_SYSTEM_CONFIG'), 'Worker prompt must use canonical UPDATE_CONFIG');
  assert.ok(!workerSrc.includes('AUTOFIX_ALL_ERRORS'), 'Worker prompt must use canonical ADMIN_HEALTH_AUTOFIX');
  assert.ok(workerSrc.includes('ARENA_UNLOCK_ALL') && workerSrc.includes('ARENA_OPEN'));

  const widgetSrc = read('client/src/components/GlobalAiCopilotWidget.jsx');
  const drawerSrc = read('client/src/components/GlobalAiCopilotDrawer.jsx');
  for (const bad of ['py-0.2', 'scale-102', 'scale-98']) {
    assert.ok(!widgetSrc.includes(bad) && !drawerSrc.includes(bad), `Invalid Tailwind v3 class ${bad} must not appear`);
  }

  const acctSrc = read('client/src/services/accountSessionEngine.js');
  assert.ok(acctSrc.includes("'kids_ai_coach_prefs_v1'"), 'ACCOUNT_SCOPED_KEYS must include kids_ai_coach_prefs_v1');
});
