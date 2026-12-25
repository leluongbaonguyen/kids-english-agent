import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

import {
  extractYouTubeVideoId,
  decodeHtmlEntities,
  detectTextLanguage,
  parseYouTubeTimedText,
  parseDescriptionFallbackLines,
  extractBalancedJsonArrayAfterKey,
  buildAutoStudyPackage
} from '../worker/videoTranslationEngine.js';
import {
  DAILY_SCENARIO_THEMES,
  SCENARIO_CONTENT_VERSION,
  generateAll1000DailyScenarios
} from '../worker/scenarioSeedEngine.js';
import {
  seedLocalScenariosDb,
  listLocalScenarioThemes,
  queryLocalScenarios,
  getLocalScenarioById,
  recordLocalScenarioProgress,
  toggleLocalScenarioSavedWord
} from '../worker/scenarioDbLocal.js';
import {
  extractDirectMediaUrl,
  encodePcmToWavBase64,
  downsamplePcmTo16k,
  tokenizeSubtitleLine,
  scoreShadowingSpeech
} from '../client/src/services/videoComposerService.js';
import {
  THEME_ROLEPLAY_PROFILES,
  listAllRoleplayProfiles,
  tokenizeLiveChinese,
  generateLiveRoleplayTurn
} from '../worker/scenarioAiDialogueEngine.js';
import {
  evaluatePronunciationScore,
  transcribeAndScoreSpeech
} from '../worker/scenarioSpeechEngine.js';
import {
  DEFAULT_AUTOPILOT_CONFIG,
  AUTOPILOT_FEATURES_CATALOG,
  getAutopilotConfig,
  updateAutopilotConfig,
  toggleMasterAutopilot,
  enableAllAutopilot,
  isAutopilotFeatureActive,
  getAutopilotSummary
} from '../client/src/services/systemAutopilotEngine.js';
import { getZeroLossPerfSnapshot } from '../client/src/services/zeroLossPerfEngine.js';
import {
  CHARACTER_VOICE_ARCHETYPES,
  VOICE_SHOWCASE_SAMPLES,
  resolveCharacterVoice,
  buildScenarioCastVoices,
  resolveUserDialogueVoice
} from '../client/src/services/dialogueVoiceCastingEngine.js';
import { wsolaTimeStretchMono } from '../client/src/services/characterAudioDspEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('Video Translation Engine parses all YouTube formats, timedtext XML/JSON3, chapters & direct URLs safely', () => {
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12s'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/shorts/Pqcd-Jrj0lo'), 'Pqcd-Jrj0lo');
  assert.equal(extractYouTubeVideoId('http://127.0.0.1:8787/admin'), '');

  assert.equal(extractDirectMediaUrl('https://cdn.example.com/lesson1.mp4?token=ok'), 'https://cdn.example.com/lesson1.mp4?token=ok');
  assert.equal(extractDirectMediaUrl('http://127.0.0.1/test.mp4'), '');
  assert.equal(extractDirectMediaUrl('javascript:alert(1)'), '');

  assert.equal(decodeHtmlEntities('We&#39;re &amp; &quot;ready&quot;'), 'We\'re & "ready"');
  assert.equal(detectTextLanguage('师傅，那个顾客一直骂我！'), 'zh');
  assert.equal(detectTextLanguage('Xin chào các bạn nhỏ hôm nay'), 'vi');
  assert.equal(detectTextLanguage('Hello everyone welcome back'), 'en');

  const xmlV3 = `<?xml version="1.0" encoding="utf-8"?><timedtext format="3"><body>
    <p t="1000" d="2500"><s>Hello </s><s>everyone!</s></p>
    <p t="4000" d="3000">Welcome to &quot;Kids Academy&quot;.</p>
  </body></timedtext>`;
  const parsedV3 = parseYouTubeTimedText(xmlV3);
  assert.equal(parsedV3.length, 2);
  assert.equal(parsedV3[0].startSec, 1);
  assert.equal(parsedV3[0].text, 'Hello everyone!');
  assert.equal(parsedV3[1].text, 'Welcome to "Kids Academy".');

  const json3 = JSON.stringify({
    events: [
      { tStartMs: 2000, dDurationMs: 2500, segs: [{ utf8: '你好，' }, { utf8: '世界！' }] }
    ]
  });
  const parsedJson3 = parseYouTubeTimedText(json3);
  assert.equal(parsedJson3.length, 1);
  assert.equal(parsedJson3[0].text, '你好，世界！');

  const chapters = parseDescriptionFallbackLines('HSK Lesson 1', '00:00 Greeting\n01:30 Ordering Tea');
  assert.equal(chapters.source, 'description_chapters');
  assert.equal(chapters.lines.length, 2);
  assert.equal(chapters.lines[1].startSec, 90);
});

test('1,000 Daily-Life Scenarios Engine generates 1,000 strictly unique scenarios × 20 pages = 20,000 pages with exact 1-to-1 Ruby tokens & domain authenticity', () => {
  assert.equal(DAILY_SCENARIO_THEMES.length, 20, 'Must have exactly 20 daily-life themes');
  const all = generateAll1000DailyScenarios();
  assert.equal(all.length, 1000, 'Must generate exact 1,000 daily-life scenarios');

  const idSet = new Set();
  const zhSet = new Set();
  const viSet = new Set();
  const enSet = new Set();
  const themeCounts = new Map();
  let totalPages = 0;

  for (const s of all) {
    assert.ok(!idSet.has(s.id), `Duplicate id ${s.id}`);
    assert.ok(!zhSet.has(s.title_zh), `Duplicate title_zh ${s.title_zh}`);
    assert.ok(!viSet.has(s.title_vi), `Duplicate title_vi ${s.title_vi}`);
    assert.ok(!enSet.has(s.title_en), `Duplicate title_en ${s.title_en}`);
    idSet.add(s.id);
    zhSet.add(s.title_zh);
    viSet.add(s.title_vi);
    enSet.add(s.title_en);
    themeCounts.set(s.theme_id, (themeCounts.get(s.theme_id) || 0) + 1);

    assert.match(s.image_url, /^https:\/\//, `Scenario ${s.id} must have valid HTTPS image URL`);
    assert.ok(Array.isArray(s.turns) && s.turns.length === 20, `Scenario ${s.id} must have EXACT 20 interactive pages (got ${s.turns?.length})`);
    totalPages += s.turns.length;

    assert.equal(s.turns[0].v, SCENARIO_CONTENT_VERSION, `Scenario ${s.id} must carry content version ${SCENARIO_CONTENT_VERSION}`);

    const patterns = new Set();
    for (let idx = 0; idx < s.turns.length; idx += 1) {
      const turn = s.turns[idx];
      const joinedTokens = turn.tokens.map((t) => t.zh).join('');
      assert.equal(joinedTokens, turn.zh, `Token stream must reconstruct turn.zh verbatim in ${s.id} page ${turn.step}`);
      assert.equal(turn.choices.length, 3, `Page must have 3 choices A/B/C in ${s.id} page ${turn.step}`);
      const bestCount = turn.choices.filter((c) => c.isBest).length;
      assert.equal(bestCount, 1, `Page must have exact 1 optimal choice in ${s.id} page ${turn.step}`);
      assert.ok(turn.grammarPoint?.pattern && turn.grammarPoint?.explanation, `Missing grammarPoint in ${s.id} page ${turn.step}`);
      assert.ok(turn.cultureTip && turn.cultureTip.length >= 10, `Missing cultureTip in ${s.id} page ${turn.step}`);
      assert.ok(turn.storyBridge?.label && turn.storyBridge?.prevReplyVi, `Missing storyBridge in ${s.id} page ${turn.step}`);
      assert.equal(turn.storyBridge.fromStep, idx, `storyBridge.fromStep must link chronologically in ${s.id} page ${turn.step}`);
      assert.match(turn.visualExample?.imageUrl || '', /^https:\/\//, `Missing HTTPS visualExample.imageUrl in ${s.id} page ${turn.step}`);
      assert.notEqual(turn.visualExample.imageUrl, turn.sceneImageUrl, `visualExample photo should differ from stage backdrop in ${s.id} page ${turn.step}`);
      assert.ok(turn.visualExample.zh && turn.visualExample.pinyin && turn.visualExample.vi && turn.visualExample.captionVi, `Incomplete visualExample in ${s.id} page ${turn.step}`);
      assert.ok(!/系统显示有点异常|现在是清晨忙时|扫码确认一下/.test(turn.zh), `Legacy robotic template leaked into ${s.id} page ${turn.step}: ${turn.zh}`);
      patterns.add(turn.grammarPoint.pattern);
    }
    assert.ok(patterns.size >= 18, `Scenario ${s.id} should cover >=18 distinct grammar patterns across 20 pages (got ${patterns.size})`);
  }

  assert.equal(totalPages, 20000, 'Total interactive pages across 1,000 scenarios must be exact 20,000');

  for (const theme of DAILY_SCENARIO_THEMES) {
    assert.equal(themeCounts.get(theme.id), 50, `Theme ${theme.id} must have exactly 50 scenarios`);
  }

  // Flagship #1 honors the user's exact reference screenshot story across 20 full pages
  assert.equal(all[0].id, 'scn_0001');
  assert.equal(all[0].title_zh, '顾客与骑手发生争执');
  assert.equal(all[0].character_tag_zh, '新骑手');
  assert.equal(all[0].turns.length, 20);
  assert.ok(all[0].turns[0].zh.includes('骂'));

  // Domain authenticity checks across ALL newly authored themes (ZERO generic customer-service drift!)
  const domainExpectations = [
    ['cafe_boba', /奶茶|咖啡/],
    ['bank_payment', /银行卡|转账|二维码/],
    ['housing_neighbors', /租房|押金|房东|水管/],
    ['family_home', /妈妈|爸爸|野餐|爷爷/],
    ['friends_social', /电影|聚餐|朋友|火锅/],
    ['sports_fitness', /健身|深蹲|羽毛球|拉伸/],
    ['tech_internet', /屏幕|WiFi|备份|充电宝/],
    ['weather_nature', /下雨|台风|银杏|彩虹/],
    ['emergency_help', /走散|失物招领|电梯|120|燃气/],
    ['festivals_culture', /拜年|奥黛|月饼|李朝飞龙纹/],
    ['interview_study', /奖学金|面试|毕业论文|签证/]
  ];
  for (const [themeId, rx] of domainExpectations) {
    const sample = all.find((s) => s.theme_id === themeId);
    assert.ok(sample && sample.turns.some((pg) => rx.test(pg.zh)), `Theme "${themeId}" must use authentic domain dialogue matching ${rx}`);
  }
});

test('Real SQLite Database & CLI Command Tool (`scripts/scenarios-db.mjs`) query, progress & saved-words cleanly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scenarios-db-test-'));
  const tmpDbPath = path.join(tmpDir, 'test_scenarios.sqlite');
  try {
    const db = new DatabaseSync(tmpDbPath);
    const seedRes = seedLocalScenariosDb(db, { forceReset: true });
    assert.equal(seedRes.total, 1000);

    const themes = listLocalScenarioThemes(db, 'user_a');
    assert.equal(themes.totalScenarios, 1000);
    assert.equal(themes.themeCount, 20);

    const page1 = queryLocalScenarios(db, { userId: 'user_a', theme: 'delivery_rider', page: 1, limit: 10 });
    assert.equal(page1.total, 50);
    assert.equal(page1.items.length, 10);

    // Record user_a progress and verify strict isolation from user_b
    recordLocalScenarioProgress(db, 'user_a', 'scn_0001', { score: 100, completed: true, isFavorite: true });
    toggleLocalScenarioSavedWord(db, 'user_a', { zh: '骂', pinyin: 'mà', vi: 'chửi; mắng', hsk: 5, scenarioId: 'scn_0001' });

    const detailA = getLocalScenarioById(db, 'scn_0001', 'user_a');
    const detailB = getLocalScenarioById(db, 'scn_0001', 'user_b');
    assert.equal(detailA.scenario.turns.length, 20, 'Hydrated scenario from SQLite must have 20 pages');
    assert.equal(detailA.scenario.turns[0].v, SCENARIO_CONTENT_VERSION);
    assert.ok(detailA.scenario.turns[0].visualExample?.imageUrl?.startsWith('https://'));
    assert.equal(detailA.scenario.completed, true);
    assert.equal(detailA.scenario.isFavorite, true);
    assert.equal(detailA.savedWords.length, 1);
    assert.equal(detailB.scenario.completed, false);
    assert.equal(detailB.savedWords.length, 0);

    // Simulate legacy v2 cached row without content version -> verify automatic v3 upgrade preserves user progress & saved words!
    const legacyFake = JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ step: i + 1, zh: '旧版对话', tokens: [['旧版对话', 'jiùbǎn', 'cũ', 3]] })));
    db.prepare('UPDATE daily_scenario_pages SET pages_json = ? WHERE scenario_id = ?').run(legacyFake, 'scn_0001');
    db.prepare('UPDATE daily_scenario_pages SET pages_json = ? WHERE scenario_id = ?').run(legacyFake, 'scn_0601');

    const upgradedSingle = getLocalScenarioById(db, 'scn_0601', 'user_a');
    assert.equal(upgradedSingle.scenario.turns[0].v, SCENARIO_CONTENT_VERSION, 'getLocalScenarioById must auto-upgrade legacy cached rows');
    assert.ok(upgradedSingle.scenario.turns[0].visualExample?.imageUrl?.startsWith('https://'));

    const reseedCheck = seedLocalScenariosDb(db, { forceReset: false });
    assert.equal(reseedCheck.seeded, true, 'seedLocalScenariosDb must detect outdated sample version and auto-upgrade');
    const preservedA = getLocalScenarioById(db, 'scn_0001', 'user_a');
    assert.equal(preservedA.scenario.turns[0].v, SCENARIO_CONTENT_VERSION);
    assert.equal(preservedA.scenario.completed, true, 'Auto-upgrade must NEVER wipe user_scenario_progress');
    assert.equal(preservedA.scenario.isFavorite, true);
    assert.equal(preservedA.savedWords.length, 1, 'Auto-upgrade must NEVER wipe user_scenario_saved_words');
    db.close();

    // Test CLI script commands against the temp SQLite DB
    const statsOut = execFileSync(process.execPath, [
      path.join(ROOT, 'scripts/scenarios-db.mjs'),
      'stats',
      `--db=${tmpDbPath}`
    ], { encoding: 'utf8' });
    const statsJson = JSON.parse(statsOut);
    assert.equal(statsJson.totalScenarios, 1000);
    assert.equal(statsJson.themeCount, 20);

    const getOut = execFileSync(process.execPath, [
      path.join(ROOT, 'scripts/scenarios-db.mjs'),
      'get',
      'scn_0001',
      `--db=${tmpDbPath}`
    ], { encoding: 'utf8' });
    const scn1 = JSON.parse(getOut);
    assert.equal(scn1.titleZh, '顾客与骑手发生争执');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Zero scenario data hardcoded in client bundle + full system-wide wiring & Video Translator anti-blank invariants', () => {
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/DailyScenariosStudioPage.jsx'), 'utf8');
  const apiSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/dailyScenariosApi.js'), 'utf8');
  const videoPageSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/VideoTranscriptStudioPage.jsx'), 'utf8');
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');
  const locSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/PageLocationBar.jsx'), 'utf8');
  const sidebarSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/SystemVerticalSidebar.jsx'), 'utf8');
  const homeSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/HomeHubPage.jsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/KidsEnglishDashboard.jsx'), 'utf8');

  // Strict DB-only architecture: ZERO scenario seed imports in client/src
  assert.ok(!studioSrc.includes('scenarioSeedEngine'), 'Client UI must NEVER import scenarioSeedEngine');
  assert.ok(!apiSrc.includes('scenarioSeedEngine'), 'Client API must NEVER import scenarioSeedEngine');
  assert.ok(apiSrc.includes('/api/v1/scenarios/themes') && apiSrc.includes('/api/v1/scenarios/saved-words'));
  assert.ok(
    studioSrc.includes('data-daily-scenarios-list-view="true"') &&
      studioSrc.includes('data-scenario-20page-nav="true"') &&
      studioSrc.includes('data-scenario-grammar-box="true"') &&
      studioSrc.includes('data-scenario-visual-example="true"') &&
      studioSrc.includes('data-scenario-story-bridge="true"') &&
      studioSrc.includes('data-scenario-character-cast="true"') &&
      studioSrc.includes('data-scenario-dialogue-box="true"') &&
      studioSrc.includes('data-scenario-character-detail="true"') &&
      studioSrc.includes('data-scenario-conversation-thread="true"') &&
      studioSrc.includes('data-scenario-live-dialogue="true"')
  );

  // System-wide wiring
  assert.ok(locSrc.includes("'daily_scenarios'"));
  assert.ok(sidebarSrc.includes("id: 'daily_scenarios'"));
  assert.ok(homeSrc.includes("id: 'daily_scenarios'"));
  assert.ok(dashSrc.includes("activeTab === 'daily_scenarios'"));

  // Admin scenario route sits BEFORE Unknown admin endpoint 404
  const catchAllIdx = workerSrc.indexOf('Unknown admin endpoint');
  const adminScnIdx = workerSrc.indexOf("subPath === 'scenarios'");
  assert.ok(adminScnIdx > 0 && adminScnIdx < catchAllIdx, 'Admin /scenarios route must precede Unknown admin endpoint');

  // Video Translator end-to-end invariants
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/video/extract'"));
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/video/translate'"));
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/video/transcribe'"));
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/video/word'"));
  assert.ok(workerSrc.includes('@cf/openai/whisper-large-v3-turbo'), 'Worker transcribe must support Whisper Large v3 Turbo');
  assert.ok(serverSrc.includes("'/api/v1/video/extract'") && serverSrc.includes("'/api/v1/video/translate'") && serverSrc.includes("'/api/v1/video/word'"));
  assert.ok(videoPageSrc.includes('canHibernate: false'), 'Eco mode must NEVER unmount active Video Translator player');
  assert.ok(videoPageSrc.includes("'/api/v1/video/extract'") && videoPageSrc.includes('data-video-dual-subtitle="true"'));
  assert.ok(videoPageSrc.includes('data-video-realtime-controls="true"') && videoPageSrc.includes('data-video-reader-mode="true"'));
  assert.ok(videoPageSrc.includes('infoDelivery') && videoPageSrc.includes("const YOUTUBE_ORIGIN = 'https://www.youtube.com'"));
  assert.ok(!videoPageSrc.includes("postMessage(\n          JSON.stringify({ event: 'command', func: 'seekTo', args: [target, true] }),\n          'https://www.youtube-nocookie.com'"), 'Must never send postMessage to mismatched youtube-nocookie origin');
  assert.ok(videoPageSrc.includes('getDisplayMedia'), 'Must support live browser tab audio capture -> Whisper AI');
});

test('Video Translator 6-tier JSON extractor, auto study package, clickable word tokenizer, shadowing scorer & PCM WAV encoder', async () => {
  // Bracket-balanced captionTracks extraction works without "audioTracks"
  const fakeWatchHtml = `var yt = {"captions":{"playerCaptionsTracklistRenderer":{"captionTracks":[{"baseUrl":"https://yt.test/c1","languageCode":"en","name":{"simpleText":"English"}}],"translationLanguages":[]}}};`;
  const extracted = extractBalancedJsonArrayAfterKey(fakeWatchHtml, '"captionTracks"');
  assert.ok(Array.isArray(extracted) && extracted.length === 1 && extracted[0].languageCode === 'en');

  // Clickable word tokenizer reconstructs EN and ZH lines verbatim
  const enLine = "Hello, we're practicing English pronunciation!";
  const enTokens = tokenizeSubtitleLine(enLine, 'en');
  assert.equal(enTokens.map((t) => t.value).join(''), enLine);
  assert.ok(enTokens.some((t) => t.clickable && t.value === 'pronunciation'));

  const zhLine = '你好，今天我们学习声调！';
  const zhTokens = tokenizeSubtitleLine(zhLine, 'zh');
  assert.equal(zhTokens.map((t) => t.value).join(''), zhLine);
  assert.ok(zhTokens.some((t) => t.clickable && /[\u4e00-\u9fff]/.test(t.value)));

  // Shadowing speech scorer
  assert.equal(scoreShadowingSpeech('Hello world today', 'hello world today', 'en'), 100);
  assert.ok(scoreShadowingSpeech('今天天气很好', '今天天气好', 'zh') >= 80);

  // PCM downsampler + RIFF/WAVE base64 encoder
  const sample48k = new Float32Array(4800).fill(0.1);
  const down16k = downsamplePcmTo16k(sample48k, 48000);
  assert.equal(down16k.length, 1600);
  const b64 = encodePcmToWavBase64(down16k, 16000);
  const header = Buffer.from(b64, 'base64').subarray(0, 4).toString('ascii');
  assert.equal(header, 'RIFF');

  // Auto study package generates real vocabulary, grammar & quiz from translated lines
  const mockLines = [
    { startSec: 2, text: 'Welcome to English pronunciation training today.', translation: 'Chào mừng đến với buổi luyện phát âm tiếng Anh hôm nay.' },
    { startSec: 8, text: 'Listen carefully and repeat each vowel sound slowly.', translation: 'Hãy lắng nghe kỹ và lặp lại chậm rãi từng âm nguyên âm.' },
    { startSec: 15, text: 'Clear pronunciation helps everyone understand your speaking.', translation: 'Phát âm rõ ràng giúp mọi người hiểu lời nói của bạn.' },
    { startSec: 22, text: 'Practice every morning to build natural speaking confidence.', translation: 'Hãy luyện tập mỗi sáng để xây dựng sự tự tin khi nói tự nhiên.' }
  ];
  const pkg = await buildAutoStudyPackage(mockLines, { detectedLang: 'en', targetLang: '', title: 'Pronunciation Class' });
  assert.ok(pkg.vocabulary.length >= 4, 'Auto study package must extract vocabulary');
  assert.ok(pkg.grammar.length >= 3, 'Auto study package must extract sentence patterns');
  assert.ok(pkg.quiz.length >= 3, 'Auto study package must build real multiple-choice quiz');
  for (const q of pkg.quiz) {
    assert.equal(q.options.length, 4);
    assert.ok(q.answerIndex >= 0 && q.answerIndex < 4);
  }
});

test('Live Human <-> Machine Topic Dialogue Engine covers all 20 themes naturally + System Autopilot Engine invariants', async () => {
  const profiles = listAllRoleplayProfiles();
  assert.equal(profiles.length, 20, 'Must expose authentic live roleplay profiles for ALL 20 themes');
  assert.equal(Object.keys(THEME_ROLEPLAY_PROFILES).length, 20, 'Must have 20 bespoke counterpart profiles');

  for (const p of profiles) {
    assert.ok(p.personaName && p.personaRole && p.venueVi && p.missionTitleVi, `Incomplete roleplay profile for ${p.themeId}`);
    assert.equal(p.missions.length, 4, `Theme ${p.themeId} must have exact 4 even missions`);

    // Opening turn works instantaneously with tokenized Hanzi + 1-tap quick replies
    const open = await generateLiveRoleplayTurn({ themeId: p.themeId, userMessage: '' }, null);
    assert.equal(open.ok, true);
    assert.ok(open.machineReply?.zh && open.machineReply?.vi && open.machineReply?.pinyin);
    assert.ok(Array.isArray(open.machineReply.tokens) && open.machineReply.tokens.length > 0);
    assert.equal(open.machineReply.tokens.map((t) => t.zh).join(''), open.machineReply.zh, `Token stream must reconstruct machine opening verbatim for ${p.themeId}`);
    assert.ok(Array.isArray(open.quickReplies) && open.quickReplies.length >= 2);
  }

  // Test natural multi-turn flow in Milk Tea shop (Vietnamese input -> native Chinese coach + natural reply!)
  const viReply = await generateLiveRoleplayTurn(
    {
      themeId: 'cafe_boba',
      userMessage: 'Cho mình một ly trà sữa ít đá nửa đường nhé!',
      history: [],
      stageIndex: 0
    },
    null
  );
  assert.equal(viReply.ok, true);
  assert.ok(viReply.userCoach?.betterZh && /[\u4e00-\u9fff]/.test(viReply.userCoach.betterZh), 'Must coach Vietnamese input into natural spoken Chinese');
  assert.ok(viReply.machineReply?.zh && viReply.machineReply?.vi);

  // Test slow/repeat intent
  const slowReply = await generateLiveRoleplayTurn(
    { themeId: 'hospital_health', userMessage: '请说慢一点，我没听懂', history: [], stageIndex: 1 },
    null
  );
  assert.equal(slowReply.ok, true);
  assert.ok(slowReply.machineReply.zh.includes('慢一点'));

  // Test natural goodbye ending
  const byeReply = await generateLiveRoleplayTurn(
    { themeId: 'cafe_boba', userMessage: '谢谢你，再见！', history: [{ role: 'user', zh: '你好' }], stageIndex: 2 },
    null
  );
  assert.equal(byeReply.ok, true);
  assert.equal(byeReply.isNaturalEnd, true);
  assert.equal(byeReply.missionCompletedCount, 4);

  // Lexicon tokenizer reconstructs arbitrary Chinese sentence verbatim
  const sample = '我要一杯少冰半糖珍珠奶茶，谢谢！';
  const toks = tokenizeLiveChinese(sample);
  assert.equal(toks.map((t) => t.zh).join(''), sample);

  // System-Wide Autopilot Engine V28 invariants (8/8 full-system pillars default ON)
  assert.equal(DEFAULT_AUTOPILOT_CONFIG.masterEnabled, true);
  assert.equal(AUTOPILOT_FEATURES_CATALOG.length, 8, 'Must expose exact 8 even (2x4) system autopilot pillars');
  const initCfg = getAutopilotConfig();
  assert.equal(initCfg.masterEnabled, true);
  assert.equal(isAutopilotFeatureActive('autoSpeak'), true);
  assert.equal(isAutopilotFeatureActive('autoAdvance'), true);
  assert.equal(isAutopilotFeatureActive('autoMicDialogue'), true);
  assert.equal(isAutopilotFeatureActive('autoVocabPlay'), true);
  assert.equal(isAutopilotFeatureActive('autoWriteDemo'), true);
  assert.equal(isAutopilotFeatureActive('autoVideoFlow'), true);
  assert.equal(isAutopilotFeatureActive('autoSmartResume'), true);
  assert.equal(isAutopilotFeatureActive('autoMaintainSmooth'), true);
  assert.equal(getAutopilotSummary(initCfg).activeCount, 8);

  const offCfg = toggleMasterAutopilot();
  assert.equal(offCfg.masterEnabled, false);
  assert.equal(isAutopilotFeatureActive('autoAdvance'), false);
  assert.equal(getAutopilotSummary(offCfg).activeCount, 0);

  const restored = enableAllAutopilot();
  assert.equal(restored.masterEnabled, true);
  assert.equal(getAutopilotSummary(restored).activeCount, 8);

  // Zero-Loss 60 FPS GPU Turbo invariants (preserves 100% of effects!)
  const zlSnap = getZeroLossPerfSnapshot();
  assert.equal(zlSnap.preservesAllEffects, true);
  const zlCss = fs.readFileSync(path.join(ROOT, 'client/src/styles/zeroLossGpuPerf.css'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'client/src/App.jsx'), 'utf8');
  const indexCss = fs.readFileSync(path.join(ROOT, 'client/src/index.css'), 'utf8');
  assert.ok(indexCss.includes('@import "./styles/zeroLossGpuPerf.css";'));
  assert.ok(appSrc.includes('installZeroLossPerfEngine'));
  assert.ok(
    zlCss.includes('.kawaii-static-backdrop') &&
      zlCss.includes('translate3d(0, 0, 0)') &&
      zlCss.includes('content-visibility: auto') &&
      zlCss.includes('data-page-hidden="true"') &&
      zlCss.includes('data-fast-scrolling="true"')
  );

  // Verify full-system Auto wiring across ALL core learning modules
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');
  const headerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Header.jsx'), 'utf8');
  const liveSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');
  const runnerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/scenarios/ai-roleplay'"));
  assert.ok(serverSrc.includes("'/api/v1/scenarios/ai-roleplay'"));
  assert.ok(headerSrc.includes('data-header-autopilot-btn="true"') && headerSrc.includes('data-header-autopilot-panel="true"') && headerSrc.includes('AUTOPILOT_FEATURES_CATALOG'));
  assert.ok(liveSrc.includes('data-live-topic-dialogue="true"') && liveSrc.includes('data-live-handsfree-toggle="true"'));
  assert.ok(runnerSrc.includes('subscribeAutopilot') && runnerSrc.includes('exerciseAdvanceCorrectMs'));
  for (const modFile of [
    'HomeHubPage.jsx',
    'LessonRunnerModal.jsx',
    'HskExamSuite.jsx',
    'Hsk30DailyReviewPanel.jsx',
    'FullSystemVocabularyView.jsx',
    'ChineseDictionaryPage.jsx',
    'VideoTranscriptStudioPage.jsx',
    'ChineseWritingStudio.jsx',
    'DailyScenariosStudioPage.jsx'
  ]) {
    const src = fs.readFileSync(path.join(ROOT, 'client/src/components', modFile), 'utf8');
    assert.ok(src.includes('systemAutopilotEngine'), `${modFile} must be wired to systemAutopilotEngine`);
  }
});

test('Whisper Speech Scoring Engine evaluates Chinese/homophone/digit pronunciation accurately & wires vertical scroll sliders', async () => {
  // Exact Chinese match -> 100 S
  const perfect = evaluatePronunciationScore('我要一杯少冰半糖珍珠奶茶', '我要一杯少冰半糖珍珠奶茶', 'zh');
  assert.equal(perfect.score, 100);
  assert.equal(perfect.grade, 'S');
  assert.equal(perfect.charBreakdown.every((c) => c.status === 'match'), true);

  // Homophone fairness (在 vs 再, digit 2 vs 二) still scores high with 'close' marker
  const homophone = evaluatePronunciationScore('再等两分钟', '在等两分钟', 'zh');
  assert.ok(homophone.score >= 90, `Homophone score should be >= 90, got ${homophone.score}`);
  assert.ok(homophone.charBreakdown.some((c) => c.status === 'close'));

  // Digit normalization (5 -> 五)
  const digits = evaluatePronunciationScore('提前五分钟送到', '提前5分钟送到', 'zh');
  assert.equal(digits.score, 100);

  // Mock Workers AI Whisper Large v3 Turbo transcription end-to-end
  const mockEnv = {
    AI: {
      async run(model, opts) {
        assert.equal(model, '@cf/openai/whisper-large-v3-turbo');
        assert.equal(opts.language, 'zh');
        assert.ok(opts.audio && opts.initial_prompt);
        return { text: '千万别骂，保安不让骑手上楼' };
      }
    }
  };
  const whisperOut = await transcribeAndScoreSpeech(
    {
      audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=',
      expectedText: '千万别骂，保安不让骑手上楼',
      lang: 'zh'
    },
    mockEnv
  );
  assert.equal(whisperOut.ok, true);
  assert.equal(whisperOut.engine, 'workers_ai_whisper_v3_turbo');
  assert.equal(whisperOut.score, 100);
  assert.equal(whisperOut.grade, 'S');

  // Empty speech handled cleanly without crashing
  const silent = await transcribeAndScoreSpeech({ audioBase64: 'AAAA', expectedText: '你好', lang: 'zh' }, null);
  assert.equal(silent.ok, true);
  assert.equal(silent.noSpeechDetected, true);
  assert.equal(silent.score, 0);

  // Verify Worker, Express, CSS & UI vertical scrollbar slider + Whisper scorer wiring
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/DailyScenariosStudioPage.jsx'), 'utf8');
  const liveSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'client/src/index.css'), 'utf8');

  assert.ok(workerSrc.includes("'/api/v1/scenarios/speech-score'"));
  assert.ok(serverSrc.includes("'/api/v1/scenarios/speech-score'"));
  assert.ok(studioSrc.includes('data-speech-score-card="true"') && studioSrc.includes('data-scenario-mic-btn="true"') && studioSrc.includes('startUniversalSpeechCapture'));
  assert.ok(liveSrc.includes('dialogue-vertical-scrollbar') && liveSrc.includes('data-live-mic-btn="true"') && liveSrc.includes('startUniversalSpeechCapture'));
  assert.ok(cssSrc.includes('.dialogue-vertical-scrollbar'));
});

test('Character Voice Casting Engine gives distinct voices per character & contrasting user voice across all 1,000 scenarios & 20 AI themes', () => {
  assert.equal(Object.keys(CHARACTER_VOICE_ARCHETYPES).length, 12, 'Must define 12 bespoke character & learner voice archetypes');

  // Gender & age accuracy across flagship roles
  const rider = resolveCharacterVoice('阿杰', 'Tài xế mới');
  const master = resolveCharacterVoice('陈师傅', 'Sư phụ giao hàng');
  const boba = resolveCharacterVoice('小琳', 'Nhân viên pha chế trà sữa');
  const mom = resolveCharacterVoice('妈妈', 'Mẹ');
  const kid = resolveCharacterVoice('安安', 'Con');
  const prof = resolveCharacterVoice('张教授', 'Giáo sư');

  assert.equal(rider.gender, 'male');
  assert.equal(master.gender, 'male');
  assert.ok(master.pitch < rider.pitch, 'Senior master voice must be deeper than young delivery rider');
  assert.equal(boba.gender, 'female');
  assert.equal(mom.gender, 'female');
  assert.ok(mom.pitch < boba.pitch, 'Warm mother voice must be warmer/lower than sweet young barista');
  assert.equal(kid.ageGroup, 'child');
  assert.ok(kid.pitch >= 1.2, 'Child voice must have bright higher pitch');
  assert.equal(prof.zhPersona, 'yunjian');

  // Anti-collision casting guarantees EVERY speaker in Scenario #1 gets a distinct voice signature
  const all = generateAll1000DailyScenarios();
  const cast1 = buildScenarioCastVoices(all[0].turns);
  const castEntries = Object.values(cast1);
  assert.ok(castEntries.length >= 3, 'Scenario #1 must cast >=3 speakers');
  for (let i = 0; i < castEntries.length; i += 1) {
    for (let j = i + 1; j < castEntries.length; j += 1) {
      const samePersona = castEntries[i].zhPersona === castEntries[j].zhPersona;
      const pitchGap = Math.abs(castEntries[i].pitch - castEntries[j].pitch);
      assert.ok(!samePersona || pitchGap >= 0.08, `Speakers ${castEntries[i].speakerName} & ${castEntries[j].speakerName} must be audibly distinct`);
    }
  }

  // Auto user voice ALWAYS contrasts opposite gender against counterpart!
  const userVsMale = resolveUserDialogueVoice(master, 'auto');
  const userVsFemale = resolveUserDialogueVoice(boba, 'auto');
  assert.equal(userVsMale.gender, 'female', 'Auto user voice must contrast female against male character');
  assert.equal(userVsFemale.gender, 'male', 'Auto user voice must contrast male against female character');
  assert.equal(userVsMale.speechOptions.useCharacterVoice, true);
  assert.equal(userVsFemale.speechOptions.useCharacterVoice, true);

  // All 20 Live AI Roleplay partners resolve strictly to Mandarin (never Cantonese zh-HK)
  for (const p of listAllRoleplayProfiles()) {
    const v = resolveCharacterVoice(p.personaName, p.personaRole);
    assert.ok(v.zhRegion === 'zh-CN' || v.zhRegion === 'zh-TW', `Partner ${p.personaName} must stay Mandarin, got ${v.zhRegion}`);
    assert.ok(v.speechOptions.useCharacterVoice === true && v.speechOptions.zhVoiceURI === '');
  }

  // UI & TTS engine wiring checks
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/DailyScenariosStudioPage.jsx'), 'utf8');
  const liveSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');
  const ttsSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  assert.ok(ttsSrc.includes('options.useCharacterVoice'));
  assert.ok(
    studioSrc.includes('data-character-voice-badge="true"') &&
      studioSrc.includes('data-user-voice-bar="true"') &&
      studioSrc.includes('data-two-role-play-btn="true"')
  );
  assert.ok(
    liveSrc.includes('data-live-partner-voice="true"') &&
      liveSrc.includes('data-live-user-voice-btn="true"') &&
      liveSrc.includes('data-live-voice-lab-btn="true"')
  );
  assert.ok(studioSrc.includes('data-scenario-voice-lab-btn="true"') && studioSrc.includes('data-scenario-voice-lab-panel="true"'));
});

test('Real Acoustic WSOLA Vocal-Tract Formant DSP & Cloud Mandarin TTS produce dramatic Male/Female/Elder/Young/Child separation', () => {
  // 1. Verify WSOLA pure-JS time-stretch math at 24kHz & 48kHz (shortening for deep male, lengthening for child)
  for (const sr of [24000, 48000]) {
    const len = sr; // 1.0s synthetic voiced speech (220Hz + 440Hz harmonics)
    const wave = new Float32Array(len);
    for (let i = 0; i < len; i += 1) {
      wave[i] = 0.55 * Math.sin((2 * Math.PI * 220 * i) / sr) + 0.25 * Math.sin((2 * Math.PI * 440 * i) / sr);
    }

    // Deep male compensation ratio ~0.758, child compensation ratio ~1.20
    for (const ratio of [0.76, 1.22]) {
      const out = wsolaTimeStretchMono(wave, sr, ratio);
      const expected = Math.round(len * ratio);
      assert.ok(
        Math.abs(out.length - expected) <= Math.round(sr * 0.04),
        `WSOLA output length (${out.length}) must track target (${expected}) at ${sr}Hz ratio=${ratio}`
      );
      let peak = 0;
      let rmsAcc = 0;
      for (let i = 0; i < out.length; i += 1) {
        const v = out[i];
        assert.ok(Number.isFinite(v), 'WSOLA must never produce NaN/Infinity');
        const av = Math.abs(v);
        if (av > peak) peak = av;
        rmsAcc += v * v;
      }
      const rms = Math.sqrt(rmsAcc / out.length);
      assert.ok(peak <= 0.99, `WSOLA peak (${peak}) must stay clipped-safe <= 0.99`);
      assert.ok(rms > 0.25, `WSOLA signal energy RMS (${rms}) must be preserved`);
    }
  }

  // 2. Verify unmistakable acoustic semitone hierarchy across ALL gender & age archetypes!
  const master = resolveCharacterVoice('陈师傅', 'Sư phụ giao hàng');
  const prof = resolveCharacterVoice('张教授', 'Giáo sư');
  const adultMale = resolveCharacterVoice('张先生', 'Khách đặt đơn');
  const youngMale = resolveCharacterVoice('阿杰', 'Tài xế mới');
  const mother = resolveCharacterVoice('妈妈', 'Mẹ');
  const broadcastFemale = resolveCharacterVoice('李老师', 'Giáo viên');
  const sweetFemale = resolveCharacterVoice('小琳', 'Pha chế trà sữa');
  const bubblyFemale = resolveCharacterVoice('明月', 'Nữ sinh');
  const kid = resolveCharacterVoice('安安', 'Bé An An');

  assert.ok(master.dsp.semitones <= -6.5, `Elder master male must be deep bass <= -6.5st, got ${master.dsp.semitones}`);
  assert.ok(prof.dsp.semitones <= -5.8, `Professor male must be deep <= -5.8st, got ${prof.dsp.semitones}`);
  assert.ok(adultMale.dsp.semitones <= -4.8 && adultMale.dsp.semitones > master.dsp.semitones);
  assert.ok(youngMale.dsp.semitones <= -3.5 && youngMale.dsp.semitones > adultMale.dsp.semitones);
  assert.ok(mother.dsp.semitones >= -2.2 && mother.dsp.semitones <= -1.2, `Mother must sit warmly between male & young female, got ${mother.dsp.semitones}`);
  assert.ok(broadcastFemale.dsp.semitones >= 0 && broadcastFemale.dsp.semitones < sweetFemale.dsp.semitones);
  assert.ok(sweetFemale.dsp.semitones >= 1.5 && bubblyFemale.dsp.semitones > sweetFemale.dsp.semitones);
  assert.ok(kid.dsp.semitones >= 4.0, `Child voice must be bright >= +4.0st, got ${kid.dsp.semitones}`);

  // Full span from Elder Male to Child exceeds 11 semitones (nearly a full octave!)
  assert.ok(kid.dsp.semitones - master.dsp.semitones >= 11.0);
  // Male vs Female average separation exceeds 5 semitones
  assert.ok(sweetFemale.dsp.semitones - youngMale.dsp.semitones >= 5.0);

  // 3. Anti-collision DSP semitone separation across multi-male Scenario #1 cast
  const all = generateAll1000DailyScenarios();
  const cast1 = buildScenarioCastVoices(all[0].turns);
  const castList = Object.values(cast1);
  for (let i = 0; i < castList.length; i += 1) {
    assert.ok(castList[i].speechOptions?.cloudVoiceId?.startsWith('zh_'), 'Every cast member must map to a Cloud Mandarin voiceId');
    assert.ok(Number.isFinite(castList[i].speechOptions?.dsp?.semitones), 'Every cast member must carry numeric DSP semitones');
    for (let j = i + 1; j < castList.length; j += 1) {
      const gap = Math.abs(castList[i].speechOptions.dsp.semitones - castList[j].speechOptions.dsp.semitones);
      assert.ok(gap >= 1.0, `DSP semitone separation between ${castList[i].speakerName} & ${castList[j].speakerName} must be >= 1.0st, got ${gap}`);
    }
  }

  // 4. 6-Voice Instant Showcase presets cover the complete Male/Female/Elder/Young/Child spectrum
  assert.equal(VOICE_SHOWCASE_SAMPLES.length, 6);
  const showcaseSemitones = VOICE_SHOWCASE_SAMPLES.map((s) => s.archetype.dsp.semitones);
  assert.ok(Math.min(...showcaseSemitones) <= -6.5 && Math.max(...showcaseSemitones) >= 4.0);

  // 5. Verify Worker, Express server & Client TTS wiring for Cloud Mandarin + WSOLA DSP
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');
  const ttsSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  assert.ok(workerSrc.includes('zh_cn_yunjian') && workerSrc.includes('zh_cn_yunxia') && workerSrc.includes('X-TTS-Native-Actor'));
  assert.ok(serverSrc.includes('zh_cn_yunjian') && serverSrc.includes('zh_tw_hsiaochen') && serverSrc.includes('X-TTS-Native-Actor'));
  assert.ok(
    ttsSrc.includes('playCharacterAudioBuffer') &&
      ttsSrc.includes('stopCharacterDspPlayback') &&
      ttsSrc.includes('tryPlayChineseCharacterCloudTts') &&
      ttsSrc.includes('zh_cloud_dsp')
  );
});
