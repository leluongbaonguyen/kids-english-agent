import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SUBSCRIPTION_TIERS,
  evaluateEnglishCourseAccess,
  evaluateHskLevelAccess,
  getRequiredTierForEnTrack,
  getRequiredTierForHskLevel,
  getRequiredTierForArenaStage,
  getRequiredTierForExamIndex
} from '../client/src/services/subscriptionTierEngine.js';
import { filterItemsWithin24h } from '../client/src/services/ephemeralDataPurgeService.js';
import { VISUAL_FX_MODES, BACKDROP_CLARITY_MODES } from '../client/src/services/visualEffectsStudioService.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v115 3-Tier Subscription & Strict Level-1 Progression Lock divides Courses, Exercises & Exams accurately', () => {
  assert.equal(SUBSCRIPTION_TIERS.length, 3);
  assert.deepEqual(SUBSCRIPTION_TIERS.map((t) => t.id), ['basic', 'advanced', 'vip_pro']);

  // Tier partitioning checks across courses, stages & exams
  assert.equal(getRequiredTierForEnTrack('L1'), 'basic');
  assert.equal(getRequiredTierForEnTrack('L2'), 'basic');
  assert.equal(getRequiredTierForEnTrack('L3'), 'advanced');
  assert.equal(getRequiredTierForEnTrack('L5'), 'vip_pro');
  assert.equal(getRequiredTierForHskLevel(1), 'basic');
  assert.equal(getRequiredTierForHskLevel(4), 'advanced');
  assert.equal(getRequiredTierForHskLevel(6), 'vip_pro');
  assert.equal(getRequiredTierForArenaStage(30), 'basic');
  assert.equal(getRequiredTierForArenaStage(120), 'advanced');
  assert.equal(getRequiredTierForArenaStage(260), 'vip_pro');
  assert.equal(getRequiredTierForExamIndex(10, 'ielts'), 'basic');
  assert.equal(getRequiredTierForExamIndex(250, 'ielts'), 'advanced');
  assert.equal(getRequiredTierForExamIndex(800, 'ielts'), 'vip_pro');

  // Strict Level-1-only default: L1 open, L2 locked until >=80% L1 completed, L3 needs advanced tier
  const l1 = evaluateEnglishCourseAccess({ trackId: 'L1', userTier: 'basic', trackMetrics: { L1: { pct: 0 } } });
  assert.equal(l1.allowed, true);

  const l2Locked = evaluateEnglishCourseAccess({
    trackId: 'L2',
    userTier: 'basic',
    strictSequentialLock: true,
    unlockedLevels: { L1: true, L2: false },
    trackMetrics: { L1: { pct: 45, isCompleted: false } }
  });
  assert.equal(l2Locked.allowed, false);
  assert.equal(l2Locked.reason, 'need_completion');

  const l2AutoUnlocked = evaluateEnglishCourseAccess({
    trackId: 'L2',
    userTier: 'basic',
    strictSequentialLock: true,
    unlockedLevels: { L1: true, L2: false },
    trackMetrics: { L1: { pct: 84, isCompleted: true } }
  });
  assert.equal(l2AutoUnlocked.allowed, true);
  assert.equal(l2AutoUnlocked.autoUnlockedNow, true);

  const l3NeedsTier = evaluateEnglishCourseAccess({
    trackId: 'L3',
    userTier: 'basic',
    trackMetrics: { L2: { pct: 100, isCompleted: true } }
  });
  assert.equal(l3NeedsTier.allowed, false);
  assert.equal(l3NeedsTier.reason, 'need_tier');
  assert.equal(l3NeedsTier.requiredTier, 'advanced');

  // HSK 1 open; HSK 2 locked until >=75% HSK 1
  assert.equal(evaluateHskLevelAccess({ hskLevel: 1, userTier: 'basic' }).allowed, true);
  assert.equal(
    evaluateHskLevelAccess({ hskLevel: 2, userTier: 'basic', hskLevelsMap: { HSK1: { readinessPct: 30 } } }).reason,
    'need_completion'
  );
  assert.equal(
    evaluateHskLevelAccess({ hskLevel: 2, userTier: 'basic', hskLevelsMap: { HSK1: { readinessPct: 80 } } }).allowed,
    true
  );
});

test('v115 Rose-Pink Luxury CSS removes ALL animated borders, enables 20 Backdrops + FX Studio & pins Cute AI Chatbox', () => {
  const css = readUtf8('client/src/styles/rosePinkLuxuryDesign.css');
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(noComments), false);
  assert.ok(css.includes('content: none !important;') && css.includes('animation: none !important;'), 'Must completely disable animated borders');
  assert.ok(css.includes('--rose-border:') && css.includes('border: 1px solid var(--rose-border) !important;'));
  assert.ok(css.includes('.kids-luminous-name') && css.includes('.kids-cute-ai-pill'));
  assert.ok(css.includes('html[data-backdrop-clarity="crisp"]'));

  assert.equal(VISUAL_FX_MODES.length, 3);
  assert.equal(BACKDROP_CLARITY_MODES.length, 2);

  const headerSrc = readUtf8('client/src/components/Header.jsx');
  assert.ok(headerSrc.includes('data-header-20-backdrops-studio="true"'));
  assert.ok(headerSrc.includes('KAWAII_BACKDROPS_CATALOG.map'));
  assert.ok(headerSrc.includes('data-header-subscription-btn="true"'));

  const aiWidgetSrc = readUtf8('client/src/components/GlobalAiCopilotWidget.jsx');
  assert.ok(aiWidgetSrc.includes('data-ai-cute-pinned="true"'));
  assert.ok(aiWidgetSrc.includes("localStorage.getItem(BUBBLE_HIDDEN_KEY) === '1'"), 'Cute AI Chatbox must be visible & pinned by default');
  assert.ok(aiWidgetSrc.includes('kids-cute-ai-pill'));
});

test('v115 Automatic 24-Hour Permanent Ephemeral Data Purge & Super Admin SQLite Control Plane are wired end-to-end', () => {
  const now = Date.now();
  const sample = [
    { id: 'old1', ts: now - 26 * 3600 * 1000 },
    { id: 'old2', createdAt: new Date(now - 48 * 3600 * 1000).toISOString() },
    { id: 'fresh', ts: now - 2 * 3600 * 1000 }
  ];
  const res = filterItemsWithin24h(sample, now);
  assert.equal(res.removedCount, 2);
  assert.equal(res.kept.length, 1);
  assert.equal(res.kept[0].id, 'fresh');

  const doSrc = readUtf8('worker/systemAdminDO.js');
  for (const sym of [
    'CREATE TABLE IF NOT EXISTS user_subscriptions',
    'CREATE TABLE IF NOT EXISTS topup_orders',
    'CREATE TABLE IF NOT EXISTS voucher_codes',
    'CREATE TABLE IF NOT EXISTS retention_purge_runs',
    'runEphemeral24hPurge(',
    'getSuperAdminOverview(',
    'approveTopUpOrder(',
    'redeemVoucherCode(',
    'autoUnlockProgressionLevel('
  ]) {
    assert.ok(doSrc.includes(sym), `SystemAdminDO missing ${sym}`);
  }

  const workerSrc = readUtf8('worker/index.js');
  for (const route of [
    "subPath === 'super/overview'",
    "subPath === 'billing/config'",
    "subPath === 'retention/purge-now'",
    "'/api/v1/billing/me'",
    "'/api/v1/billing/orders'",
    "'/api/v1/billing/redeem'",
    "'/api/v1/progression/auto-unlock'"
  ]) {
    assert.ok(workerSrc.includes(route), `worker/index.js missing route ${route}`);
  }

  const adminSrc = readUtf8('client/src/components/AdminDashboardView.jsx');
  assert.ok(adminSrc.includes('SuperAdminCommandPanel') && adminSrc.includes("useState('super_command')"));
  assert.ok(doSrc.includes('v116_strict_level1_lock_migrated'), 'Must migrate legacy SQLite accounts to strict Level-1 lock');

  const cssSrc = readUtf8('client/src/styles/rosePinkLuxuryDesign.css');
  assert.ok(
    cssSrc.includes('html[data-perf-tier="lite"][data-backdrop-clarity="crisp"]'),
    'Must restore crisp 20 backdrops even on lite/old devices'
  );

  const headerSrc = readUtf8('client/src/components/Header.jsx');
  assert.ok(headerSrc.includes('data-header-quick-backdrop-btn="true"'));
  assert.ok(headerSrc.includes('data-header-top-tier-btn="true"'));
  assert.ok(headerSrc.includes('data-header-live-update-pill="true"'));

  const swSrc = readUtf8('client/public/sw.js');
  assert.ok(swSrc.includes("const CACHE_VERSION = 'v117';"));
});
