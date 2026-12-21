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
    src.includes('if (syncTickCount % 15 === 0)'),
    'Full localStorage diff scan must run as a periodic 15s safety net, not every 1s'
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

test('Dynamic3DBackground and devicePerformanceEngine prevent GPU/rAF saturation and idle broadcasts', async () => {
  const bgSrc = await read('client/src/components/Dynamic3DBackground.jsx');
  const perfSrc = await read('client/src/services/devicePerformanceEngine.js');

  const scrollPauseBlock = bgSrc.match(/const onScrollPause = \(\) => \{([\s\S]*?)\n    \};/);
  assert.ok(scrollPauseBlock, 'onScrollPause handler must exist');
  assert.ok(
    scrollPauseBlock[1].includes('stopLoop()') && scrollPauseBlock[1].includes('scheduleNext()'),
    'onScrollPause must call stopLoop() during scroll and scheduleNext() on resume instead of busy-spinning rAF'
  );
  assert.ok(
    bgSrc.includes('POLY_VERTS_SCRATCH') && bgSrc.includes('POLY_FACES_SCRATCH'),
    'draw3DPolyhedron must reuse scratch arrays to avoid per-frame allocations'
  );
  assert.ok(
    bgSrc.includes("contain: 'strict'"),
    'Dynamic3DBackground wrapper must declare CSS containment'
  );
  assert.ok(
    bgSrc.includes('export const Dynamic3DBackground = memo('),
    'Dynamic3DBackground must be wrapped in React.memo'
  );

  assert.ok(
    perfSrc.includes('setAttrIfChanged'),
    'applyDocumentAttributes must avoid redundant setAttribute DOM writes'
  );
  assert.ok(
    perfSrc.includes('cores >= 12'),
    'Auto ultra tier must require high-core desktop hardware so 4-8 core laptops default to balanced'
  );
  const probeBlock = perfSrc.match(/function runShortFpsProbe\(\) \{([\s\S]*?)\n\}/);
  assert.ok(probeBlock, 'runShortFpsProbe must exist');
  assert.equal(
    (probeBlock[1].match(/notifySubscribers\(\)/g) || []).length,
    2,
    'runShortFpsProbe should only call notifySubscribers on actual tier downgrade/recovery transitions'
  );
});

test('intro keeps its small animations on Lite and caps the idle canvas while visible', async () => {
  const css = await read('client/src/index.css');
  const background = await read('client/src/components/Dynamic3DBackground.jsx');
  const hero = await read('client/src/components/LandingIntroHero.jsx');
  assert.ok(hero.includes('id="hero-3d"'));
  assert.match(css, /\[data-perf-tier="lite"\] [^\n]*\.cube-3d[^\n]*:not\(:where\(#hero-3d \*\)\)/);
  assert.match(css, /#hero-3d\) \.shimmer-text-rainbow\s*\{\s*animation:/);
  assert.ok(css.includes('[data-eco-mode="eco"] .shimmer-text-rainbow'));
  assert.ok(background.includes("const isIntro = activeTab === 'intro'"));
  assert.ok(background.includes('canHibernate: !isIntro'));
  assert.ok(background.includes('isIntro && idleRef.current ? 8 : TARGET_FPS'));
  assert.match(background, /const onVisChange[^]*?if \(document\.hidden\) \{\s*releaseCanvasMemory\(\)/);
});

test('toggling reduced motion updates the live canvas budget without a reload', async (t) => {
  const motion = Object.assign(new EventTarget(), { matches: false });
  const attrs = new Map();
  const globals = {
    window: Object.assign(new EventTarget(), {
      matchMedia: (q) => q.includes('reduced-motion') ? motion : { matches: false },
      setTimeout, clearTimeout
    }),
    document: Object.assign(new EventTarget(), {
      documentElement: { getAttribute: attrs.get.bind(attrs), setAttribute: attrs.set.bind(attrs) }
    }),
    navigator: { hardwareConcurrency: 4, deviceMemory: 4 }
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  const engine = await import('../client/src/services/devicePerformanceEngine.js');
  const cleanup = engine.installDevicePerformanceEngine();
  const budgets = [];
  const unsubscribe = engine.subscribeDevicePerf((snap) => budgets.push(snap.disableCanvasBackdrop));
  try {
    for (const reduced of [true, false]) {
      motion.matches = reduced;
      motion.dispatchEvent(new Event('change'));
      assert.equal(attrs.get('data-reduce-motion'), String(reduced));
    }
    assert.deepEqual(budgets, [false, true, false]);
  } finally {
    unsubscribe();
    cleanup();
  }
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

test('Dynamic3DBackground paces timers cleanly and Monopoly/Home/Header avoid layout & blur thrash', async () => {
  const bgSrc = await read('client/src/components/Dynamic3DBackground.jsx');
  assert.ok(bgSrc.includes('frameTimerId') && !bgSrc.includes('const tailGrad = ctx.createLinearGradient'), 'Dynamic3DBackground must sleep with frameTimerId between frames and avoid per-frame gradient allocations');

  const homeSrc = await read('client/src/components/HomeHubPage.jsx');
  assert.ok(!homeSrc.includes('blur-3xl'), 'HomeHubPage must use radial gradients instead of costly blur-3xl orbs');

  const flagSrc = await read('client/src/components/games/CountryMiniFlag.jsx');
  assert.ok(flagSrc.includes('React.memo(CountryMiniFlag)'), 'CountryMiniFlag must be memoized across 120-tile Monopoly board');

  const monoSrc = await read('client/src/components/games/MonopolyArenaGame.jsx');
  assert.ok(monoSrc.includes('hoverTileTimerRef'), 'Monopoly 120-tile hover must be debounced to prevent rapid full-board React churn');
});
