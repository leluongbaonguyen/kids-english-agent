import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const read = (rel) => readFile(path.join(rootDir, rel), 'utf8');

test('userStateVault eliminates idle localStorage/IDB/scroll storms while keeping instant WS sync', async () => {
  const src = await read('client/src/services/userStateVault.js');

  const excludedBlock = src.match(/const CLOUD_SYNC_EXCLUDED = new Set\(\[([\s\S]*?)\]\);/);
  assert.ok(excludedBlock, 'CLOUD_SYNC_EXCLUDED set must exist');
  assert.ok(
    excludedBlock[1].includes("'kids_vault_scroll_map_v1'"),
    'kids_vault_scroll_map_v1 must be excluded from cloud sync to prevent scroll sync storms'
  );

  assert.ok(
    src.includes('idbDirtyKeys') && src.includes('idbDeletedKeys'),
    'snapshotAllLocalStorageToVault must track dirty/deleted keys for incremental IDB snapshots'
  );
  assert.ok(
    src.includes('if (!forceAll && idbDirtyKeys.size === 0 && idbDeletedKeys.size === 0)'),
    'snapshotAllLocalStorageToVault must short-circuit when no keys changed'
  );
  assert.ok(
    src.includes('lastSnapshotCache.has(keyStr) &&') && src.includes('lastSnapshotCache.get(keyStr) === valueStr'),
    'patchedSetItem must skip identical localStorage writes for tracked cloud keys'
  );
  assert.ok(
    src.includes('cachedCloudMeta') && src.includes('cachedDirtyMap') && src.includes('cachedMustChangePassword'),
    'Cloud metadata, dirty map, and password-change flag must be cached in memory'
  );
  assert.ok(
    /if\s*\(syncTickCount\s*%\s*(?:15|18)\s*===\s*0\)/.test(src),
    'Full localStorage diff scan must run as a periodic safety net (>=15 ticks), not every tick'
  );
  assert.ok(
    src.includes('if (hasEntries || !hasCompletedInitialReconcile)'),
    'Empty vault_snapshot responses must not write cloud meta back to localStorage'
  );
  assert.ok(
    src.includes('if (!vaultWsReconnectTimer)'),
    'cloudPollTimer must respect WebSocket reconnect backoff timer'
  );
  assert.ok(
    src.includes("type === 'vault_delta'"),
    'Real-time cross-device vault_delta push handler must remain intact'
  );
});

test('Animated 3D canvas background is completely removed and devicePerformanceEngine prevents idle broadcasts', async () => {
  const perfSrc = await read('client/src/services/devicePerformanceEngine.js');
  const appSrc = await read('client/src/App.jsx');

  assert.ok(!appSrc.includes('Dynamic3DBackground'), 'App.jsx must not import or mount Dynamic3DBackground');
  assert.ok(!perfSrc.includes('canvasFpsTarget') && !perfSrc.includes('disableCanvasBackdrop'), 'devicePerformanceEngine must not retain removed background canvas config');

  assert.ok(
    perfSrc.includes('setAttrIfChanged'),
    'applyDocumentAttributes must avoid redundant setAttribute DOM writes'
  );
  assert.ok(
    perfSrc.includes('cores >= 12'),
    'Auto ultra tier must require high-core desktop hardware so 4-8 core laptops default to balanced'
  );
  assert.ok(
    perfSrc.includes('detectLegacyGpu') && perfSrc.includes("AUTO_PERF_DEFAULT_MIGRATION_KEY = 'kids_perf_auto_v62'"),
    'devicePerformanceEngine must detect legacy GPUs and default all devices to auto-adaptive mode'
  );
  assert.ok(
    perfSrc.includes("curTier === 'balanced' ? 'lite'") && perfSrc.includes('longtask_freeze_shield'),
    'Auto FPS/Long-Task governor must step down balanced -> lite on older/stalling devices'
  );
  const mainSrc = await read('client/src/main.jsx');
  assert.ok(
    mainSrc.includes('applyDocumentAttributes()'),
    'main.jsx must stamp data-perf-tier on Frame 0 before first React paint'
  );
  const gpuCss = await read('client/src/styles/zeroLossGpuPerf.css');
  assert.ok(
    gpuCss.includes('html[data-perf-tier="lite"] .kawaii-backdrop-svg') && gpuCss.includes('html[data-perf-tier="lite"][data-antilag-auto="engaged"]'),
    'zeroLossGpuPerf.css must shield old devices on lite tier by stripping heavy SVG/blur/shadow paints'
  );
  const probeBlock = perfSrc.match(/function runShortFpsProbe\(\) \{([\s\S]*?)\n\}/);
  assert.ok(probeBlock, 'runShortFpsProbe must exist');
  assert.equal(
    (probeBlock[1].match(/notifySubscribers\(\)/g) || []).length,
    2,
    'runShortFpsProbe should only call notifySubscribers on actual tier downgrade/recovery transitions'
  );
});

test('liveSystemConfig uses conditional ETag / 304 and skips unchanged revision broadcasts', async () => {
  const src = await read('client/src/services/liveSystemConfig.js');
  assert.ok(src.includes("'If-None-Match'"), 'Bootstrap fetch must send If-None-Match header');
  assert.ok(src.includes('res.status === 304'), 'Bootstrap fetch must handle HTTP 304 without rewriting storage');
  assert.ok(
    src.includes("cache: 'no-cache'") && !src.includes("cache: 'no-store'"),
    'Bootstrap fetch should use no-cache (not no-store) so conditional ETag revalidation works'
  );
  assert.ok(
    src.includes('nextRev === Number(currentSnapshot.revision || 0)'),
    'Bootstrap fetch must skip redundant broadcast when revision is unchanged'
  );
  const workerSrc = await read('worker/index.js');
  assert.ok(
    workerSrc.includes("replace(/^W\\//i, '') === etag"),
    'Worker bootstrap route must perform weak ETag comparison so Cloudflare W/"rev-N" headers return 304'
  );
});

test('DailyPlannerPage, BmiHealthPlannerPanel, and video pages avoid spurious full re-renders and dead event names', async () => {
  const plannerSrc = await read('client/src/components/DailyPlannerPage.jsx');
  assert.ok(
    plannerSrc.includes('const LivePlannerClock = memo('),
    'DailyPlannerPage must isolate the 1s digital clock into LivePlannerClock'
  );
  assert.ok(
    !plannerSrc.includes('setNowClock(new Date())'),
    'DailyPlannerPage root must NOT tick state every 1000ms'
  );

  const bmiSrc = await read('client/src/components/BmiHealthPlannerPanel.jsx');
  assert.ok(
    bmiSrc.includes('const BmiHealthPlannerPanel = memo('),
    'BmiHealthPlannerPanel must be wrapped in React.memo'
  );
  assert.ok(
    bmiSrc.includes('isSameBmiSyncStatus'),
    'BmiHealthPlannerPanel must shallow-compare cloud sync status before updating state'
  );

  const academySrc = await read('client/src/components/BilingualVideoAcademyPage.jsx');
  const studioSrc = await read('client/src/components/VideoTranscriptStudioPage.jsx');
  assert.ok(!academySrc.includes('kids-vault-synced'), 'BilingualVideoAcademyPage must not listen to unused kids-vault-synced event');
  assert.ok(!studioSrc.includes('kids-vault-synced'), 'VideoTranscriptStudioPage must not listen to unused kids-vault-synced event');
  assert.ok(academySrc.includes('kids-vault-updated') && studioSrc.includes('kids-vault-updated'));
});

test('index.css caps backdrop-blur on balanced/ultra and disables 4D icon loops on lite tier', async () => {
  const css = await read('client/src/index.css');
  assert.ok(
    css.includes('[data-perf-tier="balanced"] .backdrop-blur-md'),
    'balanced tier must cap backdrop-blur-md'
  );
  assert.ok(
    css.includes('[data-perf-tier="ultra"] .backdrop-blur-2xl'),
    'ultra tier must cap backdrop-blur-2xl'
  );
  assert.ok(
    css.includes('[data-perf-tier="lite"] .vocab-smart-icon .icon-4d-body') &&
      css.includes('[data-perf-tier="lite"] .vocab-smart-icon .icon-4d-orbit'),
    'lite tier must stop infinite 4D icon body and orbit animations'
  );

  // V21.1 Compositor-only & Zero Idle-Recalc Guards (Zero lost visual effects)
  const shimmerRule = css.match(/\.shimmer-text-rainbow\s*\{[\s\S]*?\}/)?.[0] || '';
  assert.ok(!shimmerRule.includes('animation: shimmer 4s infinite'), '.shimmer-text-rainbow must not run 60Hz background-position repaint while idle');
  const neonCyanKeyframes = css.slice(
    css.indexOf('@keyframes pulseNeonCyan'),
    css.indexOf('.glow-neon-cyan-active')
  );
  const neonAmberKeyframes = css.slice(
    css.indexOf('@keyframes pulseNeonAmber'),
    css.indexOf('.glow-neon-amber-active')
  );
  assert.ok(
    neonCyanKeyframes.length > 0 &&
      neonAmberKeyframes.length > 0 &&
      !neonCyanKeyframes.includes('box-shadow:') &&
      !neonAmberKeyframes.includes('box-shadow:'),
    'pulseNeonCyan/Amber keyframes must animate transform/opacity on GPU compositor instead of box-shadow'
  );
  assert.ok(css.includes('.vocab-card-perf {\n  contain: layout style paint;') || css.includes('.vocab-card-perf {\r\n  contain: layout style paint;'), 'vocab cards must declare layout+style+paint containment');
});

test('Monopoly/Home/Header avoid layout & blur thrash with zero animated background canvas', async () => {
  const homeSrc = await read('client/src/components/HomeHubPage.jsx');
  assert.ok(!homeSrc.includes('blur-3xl'), 'HomeHubPage must use radial gradients instead of costly blur-3xl orbs');

  const flagSrc = await read('client/src/components/games/CountryMiniFlag.jsx');
  assert.ok(flagSrc.includes('React.memo(CountryMiniFlag)'), 'CountryMiniFlag must be memoized across 120-tile Monopoly board');

  const monoSrc = await read('client/src/components/games/MonopolyArenaGame.jsx');
  assert.ok(monoSrc.includes('hoverTileTimerRef'), 'Monopoly 120-tile hover must be debounced to prevent rapid full-board React churn');
});

test('Boot optimization invariants: TTS engine decoupled from boot shell, chunks split, non-blocking fonts & off-screen containment', async () => {
  const [headerSrc, pillSrc, viteSrc, htmlSrc, twSrc, kawaiiCss] = await Promise.all([
    read('client/src/components/Header.jsx'),
    read('client/src/components/VietnameseTtsStatusPill.jsx'),
    read('client/vite.config.js'),
    read('client/index.html'),
    read('client/tailwind.config.js'),
    read('client/src/styles/kawaiiProDesign.css')
  ]);

  assert.ok(
    headerSrc.includes('voiceSettingsLite.js') && !headerSrc.includes("from '../services/nativeSpeechEngine.js'"),
    'Header.jsx must use lightweight voiceSettingsLite.js instead of statically importing 166 KB nativeSpeechEngine.js'
  );
  assert.ok(
    !pillSrc.includes("from '../services/nativeSpeechEngine.js'"),
    'VietnameseTtsStatusPill.jsx must not statically pull nativeSpeechEngine.js into boot bundle'
  );
  assert.ok(
    viteSrc.includes("return 'speech-engine'") && viteSrc.includes("return 'theme-studio'"),
    'vite.config.js must split speech-engine and theme-studio into dedicated long-cached chunks'
  );
  assert.ok(
    htmlSrc.includes('media="print"') && htmlSrc.includes("onload=\"this.media='all'\""),
    'index.html must load Google Fonts non-render-blocking for instant FCP'
  );
  assert.ok(
    twSrc.includes('!./src/constants/hskExamsDatabase.js') && twSrc.includes('!./src/constants/chineseDict/**'),
    'tailwind.config.js must skip scanning multi-MB zero-Tailwind vocabulary/exam databases'
  );
  assert.ok(
    kawaiiCss.includes('content-visibility: auto'),
    'kawaiiProDesign.css must enable content-visibility: auto on off-screen card grids'
  );
});

test('Admin 1-Tap Anti-Lag Optimize invariants: route before 404, zero heavy boot imports, GPU CSS boost & 8-tile UI', async () => {
  const [workerSrc, optSvcSrc, vaultSrc, kawaiiCss, adminSrc, panelSrc] = await Promise.all([
    read('worker/index.js'),
    read('client/src/services/systemAntiLagOptimizer.js'),
    read('client/src/services/userStateVault.js'),
    read('client/src/styles/kawaiiProDesign.css'),
    read('client/src/components/AdminDashboardView.jsx'),
    read('client/src/components/AdminSystemOptimizerPanel.jsx')
  ]);

  const optRouteIdx = workerSrc.indexOf("subPath === 'system/optimize'");
  const unknownIdx = workerSrc.indexOf('Unknown admin endpoint:');
  assert.ok(optRouteIdx > 0 && optRouteIdx < unknownIdx, 'system/optimize route must be registered before 404 fallback in worker/index.js');

  assert.ok(!optSvcSrc.includes('nativeSpeechEngine'), 'systemAntiLagOptimizer.js must never pull nativeSpeechEngine into boot bundle');
  assert.ok(vaultSrc.includes("msg?.type === 'system_optimize_boost'"), 'userStateVault must dispatch realtime system_optimize_boost WS events');
  assert.ok(
    kawaiiCss.includes('html[data-antilag-boost="ultra_smooth"]') && kawaiiCss.includes('backdrop-filter: none !important'),
    'kawaiiProDesign.css must disable GPU backdrop-filter under ultra_smooth anti-lag boost'
  );
  assert.ok(adminSrc.includes('data-admin-header-antilag-btn="true"'), 'Admin header must expose 1-tap Tối Ưu Chống Lag button');
  assert.ok(panelSrc.includes('data-admin-antilag-metrics="8"'), 'AdminSystemOptimizerPanel must render symmetric 8-tile detailed report');
});

test('Zero-Loss 60 FPS regression guards: viewport border governor, zero universal scroll recalc, WAAPI cursor pool & lazy Zoom Studio', async () => {
  const [borderCss, borderEng, cursorSrc, appSrc, zoomCtx, dashSrc, aiWidget] = await Promise.all([
    read('client/src/styles/animatedThemeBorders.css'),
    read('client/src/services/themeBorderEngine.js'),
    read('client/src/components/CuteCursorLayer.jsx'),
    read('client/src/App.jsx'),
    read('client/src/contexts/ZoomClassroomContext.jsx'),
    read('client/src/components/KidsEnglishDashboard.jsx'),
    read('client/src/components/GlobalAiCopilotWidget.jsx')
  ]);

  assert.ok(borderCss.includes('[data-tb-offscreen="true"]::after'), 'animatedThemeBorders.css must pause off-screen border frames');
  assert.ok(!borderCss.includes('html[data-fast-scrolling="true"] ::after'), 'animatedThemeBorders.css must NEVER use universal html[data-fast-scrolling] ::after selector');
  const shimmerBlock = borderCss.slice(borderCss.indexOf('@keyframes tbRibbonShimmer'), borderCss.indexOf('/* ===', borderCss.indexOf('@keyframes tbRibbonShimmer')));
  assert.ok(!shimmerBlock.includes('filter:'), 'tbRibbonShimmer must use compositor-only opacity without filter passes');
  assert.ok(borderEng.includes('export function installThemeBorderViewportGovernor'), 'themeBorderEngine must export IntersectionObserver viewport governor');
  assert.ok(appSrc.includes('installThemeBorderViewportGovernor'), 'App.jsx must install the viewport border governor');

  assert.ok(cursorSrc.includes('const createPool =') && cursorSrc.includes('el.animate('), 'CuteCursorLayer must use pre-allocated WAAPI pool to avoid runtime DOM layout churn');
  assert.ok(cursorSrc.includes('flushPointerMove') && cursorSrc.includes('lastHoverTarget'), 'CuteCursorLayer must RAF-coalesce pointermove and cache hover targets');

  assert.ok(appSrc.includes("lazyWithRetry(() => import('./components/GlobalZoomClassroomStudio.jsx'))"), 'App.jsx must lazy-load GlobalZoomClassroomStudio out of boot bundle');
  assert.ok(zoomCtx.includes('prevSig === nextSig ? prev : res.rooms'), 'ZoomClassroomContext must skip redundant activeRooms state updates when unchanged');
  assert.ok(dashSrc.includes('lastVocabOverrideSigRef'), 'KidsEnglishDashboard must skip redundant vocabDatabase rebuilds on unrelated liveConfig updates');
  assert.ok(!aiWidget.includes('setIsBlinking'), 'GlobalAiCopilotWidget must use pure CSS blinking instead of 3.8s React state intervals');
});
