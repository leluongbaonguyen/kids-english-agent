import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractApiErrorMessage } from '../client/src/services/apiClient.js';
import { applyUiTheme, UI_THEMES } from '../client/src/services/themeEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('apiClient error extraction handles both Express object and Worker string envelopes', () => {
  assert.equal(extractApiErrorMessage({ error: 'Sai mật khẩu' }), 'Sai mật khẩu');
  assert.equal(extractApiErrorMessage({ error: { code: 'FORBIDDEN', message: 'Yêu cầu quyền admin' } }), 'Yêu cầu quyền admin');
  assert.equal(extractApiErrorMessage({ message: 'Fallback msg' }), 'Fallback msg');
  assert.equal(extractApiErrorMessage(null, 'Default'), 'Default');
});

test('themeEngine supports Dual-Mode Cosmic Dark (default) & Soft Daylight Pearl toggle cleanly', () => {
  assert.ok(UI_THEMES.daylight && UI_THEMES.cosmic, 'Both Soft Daylight Pearl and Cosmic Dark themes must be registered');
  assert.equal(applyUiTheme('cosmic', false), 'cosmic', 'Cosmic Dark mode must be selectable');
  assert.equal(applyUiTheme('daylight', false), 'daylight', 'Soft Daylight Pearl mode must be selectable');
  assert.equal(applyUiTheme('invalid_theme', false), 'cosmic', 'Unknown themes must safely fall back to cosmic dark default');
});

test('Frontend architecture invariants: boot decoupling, no Dashboard tab-remount, Vault auth exclusion & balanced 10-slot nav', async () => {
  const appSrc = await readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  assert.ok(appSrc.includes("from './utils/hanziEvents.js'"), 'App.jsx must import OPEN_HANZI_WRITING_EVENT from lightweight hanziEvents.js');
  assert.ok(!appSrc.includes("from './utils/hanziWritingCatalog.js'"), 'App.jsx must NOT statically import hanziWritingCatalog.js (1.25 MB boot regression)');
  assert.ok(!appSrc.includes('key={`${effectiveActiveTab}_${currentAccountId}`}'), 'App.jsx must NOT remount KidsEnglishDashboard on tab switch');
  assert.ok(appSrc.includes('purgeAuthKeysFromVault'), 'App.jsx handleLogout must purge auth keys from IndexedDB Vault');
  assert.ok(!appSrc.includes("password: 'admin123'"), 'App.jsx must NOT contain hardcoded admin123 password');

  // Strict security invariant: no hardcoded demo passwords or offline token_v6_ fabrication in client auth paths
  for (const rel of [
    'client/src/App.jsx',
    'client/src/components/AuthGateScreen.jsx',
    'client/src/components/UserProfileAuthModal.jsx',
    'client/src/components/KidsEnglishDashboard.jsx',
    'client/src/services/localPersistentStore.js'
  ]) {
    const src = await readFile(path.join(rootDir, rel), 'utf8');
    assert.ok(!/admin123|minhanh123|parent123|giabao123|teacher123|baobaonguyen/.test(src), `${rel} must NOT contain hardcoded demo passwords`);
    assert.ok(!src.includes('token_v6_session_'), `${rel} must NOT fabricate offline token_v6_session_ tokens`);
  }

  const vaultSrc = await readFile(path.join(rootDir, 'client/src/services/userStateVault.js'), 'utf8');
  assert.ok(vaultSrc.includes('SENSITIVE_VAULT_EXCLUDED_KEYS'), 'Vault must exclude sensitive tokens/secrets from plaintext backups');
  assert.ok(vaultSrc.includes("'v5_auth_token'") && vaultSrc.includes("'kids_gemini_api_key_v1'"));

  const acctSrc = await readFile(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes("'kids_earned_stars_2000'"));
  assert.ok(acctSrc.includes("'srs_offline_queue_v1'"));
  assert.ok(acctSrc.includes("'kids_hsk30_daily_review_v16'"));
  assert.ok(acctSrc.includes('cancelPendingCloudProgressSync'));

  const locSrc = await readFile(path.join(rootDir, 'client/src/components/PageLocationBar.jsx'), 'utf8');
  const navBlock = locSrc.match(/export const PRIMARY_NAV_ITEMS = \[([\s\S]*?)\];/);
  assert.ok(navBlock, 'PRIMARY_NAV_ITEMS should exist');
  const navCount = (navBlock[1].match(/\{\s*id:/g) || []).length;
  assert.equal(navCount, 10, `PRIMARY_NAV_ITEMS must have exact 10 symmetric slots (found ${navCount})`);
});

test('Frontend bug-fix invariants: portal stack, retired SRS/Flip/Return-Intro removal, Chinese override norms, Planner empty delete & CoStudy HSK filter', async () => {
  const portalSrc = await readFile(path.join(rootDir, 'client/src/components/ViewportModalPortal.jsx'), 'utf8');
  assert.ok(portalSrc.includes('ACTIVE_MODAL_STACK'), 'ViewportModalPortal must enforce topmost-only keyboard stack');

  const dashSrc = await readFile(path.join(rootDir, 'client/src/components/KidsEnglishDashboard.jsx'), 'utf8');
  assert.ok(!dashSrc.includes('setZoomCard('), 'KidsEnglishDashboard must not call undefined setZoomCard()');
  assert.ok(dashSrc.includes('setZoomModalCard(null)'), 'KidsEnglishDashboard Escape handler must close zoomModalCard');
  assert.ok(!dashSrc.includes('ReviewCyclesPage') && !dashSrc.includes('ChineseFlipCardGame'), 'KidsEnglishDashboard must not mount retired ReviewCyclesPage or ChineseFlipCardGame');

  for (const retiredRel of [
    'client/src/components/ChineseFlipCardGame.jsx',
    'client/src/components/ReviewCyclesPage.jsx',
    'client/src/components/SrsReviewCard.jsx',
    'client/src/components/SrsSessionSummary.jsx',
    'client/src/services/srsService.js',
    'client/src/services/oop/FsrsMemoryEngine.js',
    'server/src/modules/srs/srs.service.js'
  ]) {
    let exists = true;
    try {
      await readFile(path.join(rootDir, retiredRel), 'utf8');
    } catch {
      exists = false;
    }
    assert.equal(exists, false, `${retiredRel} must remain completely deleted`);
  }

  for (const introRel of [
    'client/src/components/LandingIntroHero.jsx',
    'client/src/components/SessionGuardModal.jsx',
    'client/src/services/accountSessionEngine.js',
    'client/src/App.jsx'
  ]) {
    const src = await readFile(path.join(rootDir, introRel), 'utf8');
    assert.ok(
      !/VỪA MỞ LẠI SAU KHI TẮT CHẠY NỀN|returnIntroNotice|evaluateBootLifecycle|onSimulateReturnIntro/.test(src),
      `${introRel} must not contain removed background-kill return-to-intro banner or logic`
    );
  }

  for (const backendRel of ['worker/index.js', 'server/src/index.js']) {
    const src = await readFile(path.join(rootDir, backendRel), 'utf8');
    assert.ok(
      !src.includes('/api/v1/srs/due') && !src.includes('/api/v1/srs/evidence'),
      `${backendRel} must not expose retired /api/v1/srs/* endpoints`
    );
  }

  const liveCfgSrc = await readFile(path.join(rootDir, 'client/src/services/liveSystemConfig.js'), 'utf8');
  assert.ok(liveCfgSrc.includes('Array.isArray(snap?.moduleControls)'), 'isModuleEnabled must guard against non-array moduleControls');
  assert.ok(liveCfgSrc.includes('pinyinTonesNoSpace') && liveCfgSrc.includes('hanVietNorm'), 'applyChineseOverrides must compute normalized search fields');

  const plannerSrc = await readFile(path.join(rootDir, 'client/src/services/dailyPlannerService.js'), 'utf8');
  assert.ok(!plannerSrc.includes('Array.isArray(parsed) && parsed.length > 0'), 'Deleting last planner item must not resurrect 14 default items');

  const coStudySrc = await readFile(path.join(rootDir, 'client/src/components/CoStudyMultiplayerHub.jsx'), 'utf8');
  assert.ok(!coStudySrc.includes('size="lg"'), 'CoStudyMultiplayerHub must pass numeric size to VocabSmartIcon');
  assert.ok(coStudySrc.includes('v.hsk ??'), 'CoStudyMultiplayerHub must filter Chinese words by v.hsk');

  const quizDeclIdx = dashSrc.indexOf('const [quizScore, setQuizScore] = useState(');
  const quizSyncIdx = dashSrc.indexOf('[stars, masteredCards, adminLevelOverrides, quizScore]');
  assert.ok(quizDeclIdx !== -1 && quizSyncIdx !== -1 && quizDeclIdx < quizSyncIdx, 'quizScore state must be initialized before sync useEffect dependency array (TDZ guard)');

  const iconSrc = await readFile(path.join(rootDir, 'client/src/components/VocabSmartIcon.jsx'), 'utf8');
  assert.ok(!iconSrc.includes('icon-4d-orbit') && !iconSrc.includes('icon-dance'), 'VocabSmartIcon must stay static without 4D orbit/dance animations');

  const strokeSrc = await readFile(path.join(rootDir, 'client/src/utils/hanziStrokeLoader.js'), 'utf8');
  assert.ok(strokeSrc.includes('getNinePalaceZoneVi') && strokeSrc.includes('preloadHanziChars'), 'hanziStrokeLoader must provide Nine-Palace zone classifier and preloader');

  const catalogSrc = await readFile(path.join(rootDir, 'client/src/utils/hanziWritingCatalog.js'), 'utf8');
  assert.ok(catalogSrc.includes('findVocabularyEntryByHanzi') && catalogSrc.includes('analyzeHanziPhraseBreakdown'), 'hanziWritingCatalog must provide word lookup and per-char breakdown');

  const studioSrc = await readFile(path.join(rootDir, 'client/src/components/ChineseWritingStudio.jsx'), 'utf8');
  const strokeDeclIdx = studioSrc.indexOf('const strokeBreakdownList = useMemo');
  const exportDepsIdx = studioSrc.indexOf('[activeChar, activeCharDetail, matchedWordEntry, phraseInput, strokeBreakdownList, addToast]');
  assert.ok(strokeDeclIdx !== -1 && exportDepsIdx !== -1 && strokeDeclIdx < exportDepsIdx, 'strokeBreakdownList must be initialized before handleExportWorksheetPng dependency array');

  const localStoreSrc = await readFile(path.join(rootDir, 'client/src/services/localPersistentStore.js'), 'utf8');
  assert.ok(!localStoreSrc.includes('kidsVocabularyDatabase.js'), 'localPersistentStore.js must NOT statically import kidsVocabularyDatabase.js (1.1 MB boot bloat guard)');

  const motionSrc = await readFile(path.join(rootDir, 'client/src/components/Global3DMotionEngine.jsx'), 'utf8');
  assert.ok(!motionSrc.includes('MutationObserver'), 'Global3DMotionEngine must NOT attach a document.body MutationObserver');

  const bg3dPath = path.join(rootDir, 'client/src/components/Dynamic3DBackground.jsx');
  let bg3dExists = true;
  try {
    await readFile(bg3dPath, 'utf8');
  } catch {
    bg3dExists = false;
  }
  assert.equal(bg3dExists, false, 'Dynamic3DBackground.jsx must remain completely deleted (static backdrop only)');

  const staticBgSrc = await readFile(path.join(rootDir, 'client/src/components/KawaiiStaticBackdrop.jsx'), 'utf8');
  assert.ok(staticBgSrc.includes('export const KawaiiStaticBackdrop = memo('), 'KawaiiStaticBackdrop must be memoized');
  assert.ok(
    !/<canvas|requestAnimationFrame|setInterval|setTimeout|useEffect|@keyframes/i.test(staticBgSrc),
    'KawaiiStaticBackdrop must stay 100% static with zero canvas, timers, effects, or keyframe animations'
  );

  // Ultra-HD Crisp Typography & Zero Subpixel Text Blur Invariants
  const htmlSrc = await readFile(path.join(rootDir, 'client/index.html'), 'utf8');
  assert.ok(!htmlSrc.includes('antialiased'), 'index.html body must not force grayscale antialiased smoothing over native ClearType');
  assert.ok(htmlSrc.includes('Plus+Jakarta+Sans:wght@400;500;600;700;800') && htmlSrc.includes('Outfit:wght@600;700;800;900'), 'index.html must load complete native font weights to prevent blurry faux-bold');

  const cssSrc = await readFile(path.join(rootDir, 'client/src/index.css'), 'utf8');
  assert.ok(cssSrc.includes('font-synthesis: none;'), 'index.css must disable blurry faux-bold/italic font synthesis');
  assert.ok(!cssSrc.includes('translateZ(1px)'), 'card-flip faces must not use translateZ(1px) subpixel scale blur at rest');
  assert.ok(!motionSrc.includes('perspective(1200px)'), 'Global3DMotionEngine must not perspective-warp card text into blurry textures on hover');

  for (const relPath of [
    'client/src/App.jsx',
    'client/src/components/LandingIntroHero.jsx',
    'client/src/components/AdminDashboardView.jsx',
    'client/src/components/BackgroundMusicPlayer.jsx',
    'client/src/services/liveSystemConfig.js',
    'server/src/store.js',
    'server/src/index.js',
    'worker/systemAdminDO.js',
    'worker/index.js'
  ]) {
    const src = await readFile(path.join(rootDir, relPath), 'utf8');
    assert.ok(
      !/Dynamic3DBackground|galaxy3d|kawaii_candy3d|crystals3d|aurora3d|cybergrid|KHÔNG GIAN 3D TRỰC TIẾP|Không gian 3D trực tiếp/i.test(src),
      `${relPath} must not contain removed dynamic 3D background code or presets`
    );
  }
  const lifecycleSrc = await readFile(path.join(rootDir, 'client/src/services/resourceLifecycleManager.js'), 'utf8');
  assert.ok(lifecycleSrc.includes('reclaimInactiveRouteCachesNow') && lifecycleSrc.includes('isMobileViewport'), 'Lifecycle manager must evict route-scoped caches with device-aware delay');

  const strokeLoaderSrc = await readFile(path.join(rootDir, 'client/src/utils/hanziStrokeLoader.js'), 'utf8');
  assert.ok(strokeLoaderSrc.includes('setMemoryStrokeBounded') && strokeLoaderSrc.includes("id: 'hanzi_stroke_memory_cache'"), 'Hanzi stroke RAM cache must be bounded & lifecycle-registered');

  const mobileBarSrc = await readFile(path.join(rootDir, 'client/src/components/MobileBottomBar.jsx'), 'utf8');
  assert.ok((mobileBarSrc.match(/^\s+id: '/gm) || []).length === 5, 'MobileBottomBar must keep exactly 5 balanced slots');

  const launcherSrc = await readFile(path.join(rootDir, 'client/src/components/AppLauncherDrawer.jsx'), 'utf8');
  assert.ok(launcherSrc.includes('mobileSheet') && launcherSrc.includes('reclaimInactiveRouteCachesNow'), 'AppLauncherDrawer must render as native bottom sheet on phones with RAM reclamation trigger');

  for (const relPath of [
    'client/src/utils/hanziWritingCatalog.js',
    'client/src/utils/hsk30MasterTaxonomy.js'
  ]) {
    const src = await readFile(path.join(rootDir, relPath), 'utf8');
    assert.ok(src.includes('registerSubsystem(') && src.includes('onSleep:'), `${relPath} must register route-scoped cache eviction via registerSubsystem + onSleep`);
  }

  const landingSrc = await readFile(path.join(rootDir, 'client/src/components/LandingIntroHero.jsx'), 'utf8');
  const mojiPattern = /\u00C3[\u0080-\u00BF]|\u00C4[\u0080-\u00BF]|\u00E1\u00BB[\u0080-\u00BF]|\u00F0\u0178|\uFFFD/;
  assert.ok(!mojiPattern.test(landingSrc), 'LandingIntroHero.jsx must remain clean UTF-8 without mojibake');
  assert.ok(landingSrc.includes('HỌC VIỆN SONG NGỮ 3D') && landingSrc.includes('Vào Học Ngay 3D'));
});

test('Deep 20-examples & grammar structure engines cover 100% of EN (1500+) & ZH (2310+) vocab without errors or mojibake', async () => {
  const [{ VOCABULARY_DATABASE }, { CHINESE_DICTIONARY_DATABASE }, { getEnglishDeepVocabBundle }, { getChineseDeepVocabBundle }] = await Promise.all([
    import('../client/src/constants/kidsVocabularyDatabase.js'),
    import('../client/src/constants/chineseDictionaryDatabase.js'),
    import('../client/src/utils/englishDeepVocabEngine.js'),
    import('../client/src/utils/chineseDeepVocabEngine.js')
  ]);

  const badPattern = /\uFFFD|\bundefined\b|\bNaN\b|\[object Object\]/;
  const dupColorPattern = /màu màu /i;

  assert.ok(VOCABULARY_DATABASE.length >= 1500, `Expected >= 1500 EN words, got ${VOCABULARY_DATABASE.length}`);
  for (const item of VOCABULARY_DATABASE) {
    const bundle = getEnglishDeepVocabBundle(item);
    assert.ok(bundle, `Missing EN bundle for ${item.word}`);
    assert.equal(bundle.examples20.length, 20, `EN word "${item.word}" must have 20 examples`);
    assert.ok(bundle.structures.length >= 3, `EN word "${item.word}" must have >= 3 grammar structures`);
    assert.ok(bundle.morphology.length >= 3 && bundle.collocations.length >= 3, `EN word "${item.word}" missing morphology/collocations`);
    for (const ex of bundle.examples20) {
      assert.ok(ex.en && ex.vi && !badPattern.test(ex.en) && !badPattern.test(ex.vi) && !dupColorPattern.test(ex.vi), `Bad EN example for "${item.word}" #${ex.num}: ${ex.en} / ${ex.vi}`);
    }
  }

  assert.ok(CHINESE_DICTIONARY_DATABASE.length >= 2310, `Expected >= 2310 ZH words, got ${CHINESE_DICTIONARY_DATABASE.length}`);
  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    const bundle = getChineseDeepVocabBundle(entry);
    assert.ok(bundle, `Missing ZH bundle for ${entry.hanzi}`);
    assert.equal(bundle.examples20.length, 20, `ZH word "${entry.hanzi}" must have 20 examples`);
    assert.ok(bundle.structures.length >= 3, `ZH word "${entry.hanzi}" must have >= 3 grammar structures`);
    assert.ok(bundle.morphology.length >= 3 && bundle.collocations.length >= 3, `ZH word "${entry.hanzi}" missing morphology/collocations`);
    for (const ex of bundle.examples20) {
      assert.ok(ex.zh && ex.pinyin && ex.vi && !badPattern.test(ex.zh) && !badPattern.test(ex.pinyin) && !badPattern.test(ex.vi) && !dupColorPattern.test(ex.vi), `Bad ZH example for "${entry.hanzi}" #${ex.num}`);
    }
  }

  for (const rel of [
    'client/src/components/FullSystemVocabularyView.jsx',
    'client/src/components/KidsEnglishDashboard.jsx',
    'client/src/components/ChineseDictionaryPage.jsx'
  ]) {
    const src = await readFile(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('VocabDeepExamplesPanel'), `${rel} must mount VocabDeepExamplesPanel`);
  }

  for (const rel of [
    'client/src/utils/englishDeepVocabEngine.js',
    'client/src/utils/chineseDeepVocabEngine.js'
  ]) {
    const src = await readFile(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('registerSubsystem(') && src.includes('onSleep:'), `${rel} must register bounded cache with lifecycle eviction`);
  }
});

test('ChineseWritingStudio V21.2 arbitrary sentence analyzer, char structure wireframe & positional stepper invariants', async () => {
  const [{ SENTENCE_WRITING_PRESETS, analyzeArbitraryChineseSentence }, { analyzeCharacterStructure, buildStrokeBreakdownList }] = await Promise.all([
    import('../client/src/utils/hanziWritingCatalog.js'),
    import('../client/src/utils/hanziStrokeLoader.js')
  ]);

  assert.ok(Array.isArray(SENTENCE_WRITING_PRESETS) && SENTENCE_WRITING_PRESETS.length >= 6, 'Must export curated sentence writing presets');

  // Test arbitrary multi-word sentence with repeated characters ("天") and Chinese punctuation
  const sentence = '我每天学习汉字，天天进步！';
  const analysis = analyzeArbitraryChineseSentence(sentence);
  assert.equal(analysis.totalChars, 11, 'Must preserve every CJK char including repeated "天"');
  assert.ok(analysis.isSentence, 'Must mark multi-char text as sentence');
  assert.ok(analysis.segments.length >= 4, 'Must segment sentence into words and punctuation');
  assert.ok(analysis.segments.some((s) => s.isPunct && s.surface === '，'), 'Must keep Chinese punctuation in segments');
  assert.ok(analysis.sentencePinyin.length > 0 && analysis.grammarPattern?.formula, 'Must synthesize Pinyin & grammar pattern');
  assert.ok(Array.isArray(analysis.sentenceCalligraphyTips) && analysis.sentenceCalligraphyTips.length >= 2, 'Must provide calligraphy tips');

  // Every preset must analyze cleanly with valid characters & non-empty tips
  for (const preset of SENTENCE_WRITING_PRESETS) {
    const res = analyzeArbitraryChineseSentence(preset.zh);
    assert.ok(res.totalChars >= 2, `Preset ${preset.id} must contain Hanzi`);
    assert.ok(res.exactTranslationVi, `Preset ${preset.id} must resolve exact translation or gloss`);
  }

  // Verify analyzeCharacterStructure with synthetic left-right char stroke geometry
  const mockCharData = {
    strokes: ['M 100 500 L 350 500', 'M 220 200 L 220 800', 'M 550 500 L 880 500', 'M 710 200 L 710 800'],
    medians: [
      [[100, 500], [350, 500]],
      [[220, 800], [220, 200]],
      [[550, 500], [880, 500]],
      [[710, 800], [710, 200]]
    ],
    radStrokes: [0, 1]
  };
  const strokesList = buildStrokeBreakdownList(mockCharData, 280, 18);
  const struct = analyzeCharacterStructure(mockCharData, strokesList, { id: 9, rad: '亻', hv: 'Nhân' });
  assert.equal(struct.layoutType, 'left_right', 'Should detect left-right structure from radical/body bounding boxes');
  assert.equal(struct.hasRadicalSplit, true);
  assert.equal(struct.radicalStrokesCount, 2);
  assert.equal(struct.bodyStrokesCount, 2);
  assert.ok(Array.isArray(struct.strokeTypeList) && struct.strokeTypeList.length >= 2, 'Must tally 8 basic stroke types');
  assert.ok(Array.isArray(struct.ruleMatches) && struct.ruleMatches.length >= 1, 'Must match golden stroke-order rules');

  // UI invariants inside ChineseWritingStudio.jsx
  const studioSrc = await readFile(path.join(rootDir, 'client/src/components/ChineseWritingStudio.jsx'), 'utf8');
  assert.ok(studioSrc.includes('activeCharPos') && studioSrc.includes('handleSelectCharPos'), 'ChineseWritingStudio must use positional index for repeated chars');
  assert.ok(studioSrc.includes('handleExportSentenceWorksheetPng'), 'ChineseWritingStudio must support exporting full-sentence worksheet PNG');
  assert.ok(studioSrc.includes('charStructureAnalysis'), 'ChineseWritingStudio must render charStructureAnalysis wireframe & diagnostics');
  assert.ok(!/backdrop-blur/.test(studioSrc), 'ChineseWritingStudio must stay fast with zero backdrop-blur overlays');
});

test('Layout single-header invariant & EN/ZH Super Arena question semantics, anti-leak & bank counter integrity', async () => {
  // 1. Strictly ONE <Header and ONE <AdminDashboardView mount in App.jsx (prevents stacked duplicate chrome bug)
  const appSrc = await readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  const headerMounts = appSrc.match(/<Header\b/g) || [];
  assert.equal(headerMounts.length, 1, `App.jsx must mount exactly ONE <Header /> (found ${headerMounts.length})`);
  const adminDashMounts = appSrc.match(/<AdminDashboardView\b/g) || [];
  assert.equal(adminDashMounts.length, 1, `App.jsx must mount exactly ONE <AdminDashboardView /> (found ${adminDashMounts.length})`);

  // 2. Super Arena question bank integrity across EN, ZH & Academic 2000
  const [
    { buildModeCatalog, buildExerciseFromSlot, getNextAcademic2000Batch },
    { CHINESE_DICTIONARY_DATABASE }
  ] = await Promise.all([
    import('../client/src/services/superArenaEngine.js'),
    import('../client/src/constants/chineseDictionaryDatabase.js')
  ]);

  // Verify fixed cultural/semantic Chinese examples (no A:/B: dialogues, no ungrammatical 一人民币, clean 岁 example)
  const sui = CHINESE_DICTIONARY_DATABASE.find((x) => x.id === 'zh-part9-173');
  assert.equal(sui?.exampleZh, '小朋友，你今年几岁了？', 'zh-part9-173 (岁) must use single culturally accurate sentence');
  for (const it of CHINESE_DICTIONARY_DATABASE) {
    const s = String(it.exampleZh || '');
    assert.ok(!/(?:^|\s)[AB][:：]/.test(s), `ZH example ${it.id} must not use broken A:/B: dialogue format`);
    assert.ok(!s.includes('一人民币'), `ZH example ${it.id} must not use ungrammatical 一人民币`);
  }

  // Zero Cloze answer leaks, zero multi-sentence Cloze, zero EN sentence-initial case giveaways
  for (const lang of ['en', 'zh']) {
    for (const slot of buildModeCatalog('mcq', lang)) {
      const q = buildExerciseFromSlot({ ...slot, variant: 1 }, 'mcq', 11);
      if (!q.badge.includes('Điền từ')) continue;
      if (lang === 'zh') {
        assert.ok(!q.prompt.includes(q.term), `ZH cloze leaked answer "${q.term}" in "${q.prompt}"`);
        assert.ok(!/[。！？!?]/.test(q.prompt.slice(0, -1)), `ZH cloze must be a single sentence: "${q.prompt}"`);
      } else {
        const esc = q.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        assert.ok(!new RegExp(`\\b${esc}\\b`, 'i').test(q.prompt), `EN cloze leaked answer "${q.term}" in "${q.prompt}"`);
        if (q.prompt.startsWith('______')) {
          const allCap = q.options.every((o) => /^[A-Z0-9]/.test(String(o.label || '')));
          assert.ok(allCap, `Sentence-initial EN cloze must capitalize all 4 options: ${q.options.map((o) => o.label).join('/')}`);
        }
      }
      const labels = q.options.map((o) => String(o.label || '').trim().toLowerCase());
      assert.equal(new Set(labels).size, labels.length, `Duplicate cloze options for ${q.term}`);
    }
  }

  // Academic 2000 counter must always stay within 1..2000 (never #10168/3,000)
  for (let lvl = 1; lvl <= 8; lvl += 1) {
    const batch = getNextAcademic2000Batch({ academicLevel: lvl, count: 25, sessionSalt: 55 });
    for (const q of batch) {
      assert.ok(q.bankDisplayIdx >= 1 && q.bankDisplayIdx <= 2000, `Invalid academic bankDisplayIdx ${q.bankDisplayIdx}`);
      assert.equal(q.bankTotal, 2000);
    }
  }
});

test('Zero Temporal Dead Zone (TDZ) bugs across client components and hooks (prevents minified ReferenceError crashes)', async () => {
  const require = createRequire(import.meta.url);
  const babelParser = require('@babel/parser');

  async function walkJsFiles(dir, out = []) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walkJsFiles(full, out);
      else if (/\.(jsx|js)$/.test(entry.name)) out.push(full);
    }
    return out;
  }

  function collectPatternNames(node, out = []) {
    if (!node) return out;
    if (node.type === 'Identifier') out.push(node.name);
    else if (node.type === 'ArrayPattern') node.elements.forEach((e) => collectPatternNames(e, out));
    else if (node.type === 'ObjectPattern') node.properties.forEach((p) => collectPatternNames(p.type === 'RestElement' ? p.argument : p.value, out));
    else if (node.type === 'AssignmentPattern') collectPatternNames(node.left, out);
    else if (node.type === 'RestElement') collectPatternNames(node.argument, out);
    return out;
  }

  function collectBlockLexicalNames(stmts) {
    const names = new Set();
    if (!Array.isArray(stmts)) return names;
    for (const s of stmts) {
      if (s.type === 'VariableDeclaration' && (s.kind === 'const' || s.kind === 'let')) {
        for (const d of s.declarations) collectPatternNames(d.id).forEach((n) => names.add(n));
      } else if (s.type === 'ExportNamedDeclaration' && s.declaration?.type === 'VariableDeclaration' && (s.declaration.kind === 'const' || s.declaration.kind === 'let')) {
        for (const d of s.declaration.declarations) collectPatternNames(d.id).forEach((n) => names.add(n));
      } else if (s.type === 'ClassDeclaration' && s.id) {
        names.add(s.id.name);
      }
    }
    return names;
  }

  function findSyncRefsScoped(node, shadowed, refs = []) {
    if (!node || typeof node !== 'object') return refs;
    if (Array.isArray(node)) {
      for (const item of node) findSyncRefsScoped(item, shadowed, refs);
      return refs;
    }
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
      return refs;
    }
    if (node.type === 'BlockStatement') {
      const innerShadow = new Set(shadowed);
      for (const n of collectBlockLexicalNames(node.body)) innerShadow.add(n);
      for (const st of node.body) findSyncRefsScoped(st, innerShadow, refs);
      return refs;
    }
    if (node.type === 'ForStatement' || node.type === 'ForOfStatement' || node.type === 'ForInStatement') {
      const innerShadow = new Set(shadowed);
      const init = node.init || node.left;
      if (init?.type === 'VariableDeclaration' && (init.kind === 'const' || init.kind === 'let')) {
        for (const d of init.declarations) collectPatternNames(d.id).forEach((n) => innerShadow.add(n));
      }
      for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) {
        if (node[k]) findSyncRefsScoped(node[k], innerShadow, refs);
      }
      return refs;
    }
    if (node.type === 'CatchClause') {
      const innerShadow = new Set(shadowed);
      if (node.param) collectPatternNames(node.param).forEach((n) => innerShadow.add(n));
      findSyncRefsScoped(node.body, innerShadow, refs);
      return refs;
    }
    if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
      findSyncRefsScoped(node.superClass, shadowed, refs);
      return refs;
    }
    if (node.type === 'Identifier') {
      if (!shadowed.has(node.name)) refs.push({ name: node.name, line: node.loc?.start?.line });
      return refs;
    }
    if (node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression') {
      findSyncRefsScoped(node.object, shadowed, refs);
      if (node.computed) findSyncRefsScoped(node.property, shadowed, refs);
      return refs;
    }
    if (node.type === 'ObjectProperty') {
      if (node.computed) findSyncRefsScoped(node.key, shadowed, refs);
      findSyncRefsScoped(node.value, shadowed, refs);
      return refs;
    }
    if (node.type === 'VariableDeclarator') {
      findSyncRefsScoped(node.init, shadowed, refs);
      return refs;
    }
    if (node.type === 'JSXOpeningElement') {
      if (node.name?.type === 'JSXIdentifier' && /^[A-Z]/.test(node.name.name) && !shadowed.has(node.name.name)) {
        refs.push({ name: node.name.name, line: node.name.loc?.start?.line });
      }
      findSyncRefsScoped(node.attributes, shadowed, refs);
      return refs;
    }
    if (node.type === 'JSXAttribute') {
      findSyncRefsScoped(node.value, shadowed, refs);
      return refs;
    }
    if (node.type === 'ImportDeclaration' || node.type === 'ExportSpecifier' || node.type === 'BreakStatement' || node.type === 'ContinueStatement') {
      return refs;
    }
    if (node.type === 'LabeledStatement') {
      findSyncRefsScoped(node.body, shadowed, refs);
      return refs;
    }
    for (const key of Object.keys(node)) {
      if (['loc', 'start', 'end', 'extra', 'comments', 'leadingComments', 'trailingComments', 'type'].includes(key)) continue;
      findSyncRefsScoped(node[key], shadowed, refs);
    }
    return refs;
  }

  const hits = [];
  function checkBlock(stmts, relFile) {
    if (!Array.isArray(stmts)) return;
    const lexicalDecls = new Map();
    stmts.forEach((stmt, idx) => {
      const addDecl = (decl) => {
        for (const name of collectPatternNames(decl.id)) {
          lexicalDecls.set(name, { stmtIdx: idx, line: decl.loc?.start?.line });
        }
      };
      if (stmt.type === 'VariableDeclaration' && (stmt.kind === 'const' || stmt.kind === 'let')) {
        stmt.declarations.forEach(addDecl);
      } else if (stmt.type === 'ExportNamedDeclaration' && stmt.declaration?.type === 'VariableDeclaration' && (stmt.declaration.kind === 'const' || stmt.declaration.kind === 'let')) {
        stmt.declaration.declarations.forEach(addDecl);
      } else if (stmt.type === 'ClassDeclaration' && stmt.id) {
        lexicalDecls.set(stmt.id.name, { stmtIdx: idx, line: stmt.loc?.start?.line });
      }
    });
    stmts.forEach((stmt, idx) => {
      if (stmt.type === 'VariableDeclaration' && (stmt.kind === 'const' || stmt.kind === 'let')) {
        for (const decl of stmt.declarations) {
          const ownNames = new Set(collectPatternNames(decl.id));
          for (const r of findSyncRefsScoped(decl.init, new Set())) {
            if (ownNames.has(r.name)) {
              hits.push(`${relFile}:${r.line} self-TDZ '${r.name}' in its own initializer`);
            }
          }
        }
      }
      for (const r of findSyncRefsScoped(stmt, new Set())) {
        const decl = lexicalDecls.get(r.name);
        if (decl && decl.stmtIdx > idx) {
          hits.push(`${relFile}:${r.line} uses '${r.name}' synchronously before declaration at line ${decl.line}`);
        }
      }
    });
  }

  function traverse(node, relFile) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((n) => traverse(n, relFile));
      return;
    }
    if (node.type === 'Program' || node.type === 'BlockStatement') checkBlock(node.body, relFile);
    for (const key of Object.keys(node)) {
      if (['loc', 'start', 'end', 'extra', 'comments', 'type'].includes(key)) continue;
      traverse(node[key], relFile);
    }
  }

  const files = await walkJsFiles(path.join(rootDir, 'client/src'));
  for (const full of files) {
    const rel = path.relative(rootDir, full);
    const ast = babelParser.parse(await readFile(full, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
    traverse(ast.program, rel);
  }
  assert.deepEqual(hits, [], `Detected TDZ bugs:\n${hits.join('\n')}`);
});
