import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SUBSCRIPTION_TIERS,
  SYSTEM_FEATURE_MATRIX,
  MODULE_ROUTE_GATES,
  evaluateModuleRouteAccess,
  evaluateGameAccess,
  evaluateExerciseModeAccess,
  evaluateArenaStageAccess,
  evaluateExamSuiteAccess,
  evaluateScenarioAccess,
  evaluateVideoAccess,
  evaluateCapabilityAccess,
  computeUpgradePayableVnd
} from '../client/src/services/subscriptionTierEngine.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v117 Full-System 3-Tier Engine strictly locks Nâng Cao & VIP Pro across ALL 12 areas until paid or Admin-opened', () => {
  assert.equal(SUBSCRIPTION_TIERS.length, 3);
  assert.ok(SYSTEM_FEATURE_MATRIX.length >= 12, 'SYSTEM_FEATURE_MATRIX must cover at least 12 areas');
  assert.equal(SUBSCRIPTION_TIERS[0].lockedByDefault, false);
  assert.equal(SUBSCRIPTION_TIERS[1].lockedByDefault, true);
  assert.equal(SUBSCRIPTION_TIERS[2].lockedByDefault, true);

  // Module route locks:
  // V132 policy: EN/ZH Theory Encyclopedias are open at subscription layer (100% open for Stages 2–4; Parent/Admin gated for Stage 1 Kids)
  for (const theoryMod of ['english_theory', 'chinese_theory']) {
    assert.ok(MODULE_ROUTE_GATES[theoryMod], `Missing MODULE_ROUTE_GATES.${theoryMod}`);
    assert.equal(evaluateModuleRouteAccess(theoryMod, { userTier: 'basic', isAdmin: false }).allowed, true);
  }
  // Paid Nâng Cao modules remain strictly locked until paid or Admin-opened
  for (const advMod of ['chinese_writing', 'co_study']) {
    assert.ok(MODULE_ROUTE_GATES[advMod], `Missing MODULE_ROUTE_GATES.${advMod}`);
    assert.equal(evaluateModuleRouteAccess(advMod, { userTier: 'basic', isAdmin: false }).allowed, false);
    assert.equal(evaluateModuleRouteAccess(advMod, { userTier: 'advanced', isAdmin: false }).allowed, true);
    assert.equal(evaluateModuleRouteAccess(advMod, { userTier: 'basic', isAdmin: true }).allowed, true);
  }
  for (const vipMod of ['video_composer', 'zoom']) {
    assert.equal(evaluateModuleRouteAccess(vipMod, { userTier: 'basic', isAdmin: false }).allowed, false);
    assert.equal(evaluateModuleRouteAccess(vipMod, { userTier: 'advanced', isAdmin: false }).allowed, false);
    assert.equal(evaluateModuleRouteAccess(vipMod, { userTier: 'vip_pro', isAdmin: false }).allowed, true);
    assert.equal(evaluateModuleRouteAccess(vipMod, { userTier: 'basic', isAdmin: true }).allowed, true);
  }

  // Games unlocked 100% for ALL learners (v121: Full 10/10 3D Games open across all tiers!)
  assert.equal(evaluateGameAccess('dino_runner', { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateGameAccess('garden', { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateGameAccess('garden', { userTier: 'advanced' }).allowed, true);
  assert.equal(evaluateGameAccess('monopoly', { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateGameAccess('monopoly', { userTier: 'vip_pro' }).allowed, true);

  // Exercise modes division: 2 basic -> 6 advanced
  assert.equal(evaluateExerciseModeAccess('mcq', { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateExerciseModeAccess('scramble', { userTier: 'basic' }).allowed, false);
  assert.equal(evaluateExerciseModeAccess('scramble', { userTier: 'advanced' }).allowed, true);

  // Arena 300 stages: 1-60 basic, 61-180 advanced, 181-300 vip_pro
  assert.equal(evaluateArenaStageAccess(60, { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateArenaStageAccess(61, { userTier: 'basic' }).allowed, false);
  assert.equal(evaluateArenaStageAccess(180, { userTier: 'advanced' }).allowed, true);
  assert.equal(evaluateArenaStageAccess(181, { userTier: 'advanced' }).allowed, false);
  assert.equal(evaluateArenaStageAccess(300, { userTier: 'vip_pro' }).allowed, true);

  // Exams & Difficulties & Word Export
  assert.equal(evaluateExamSuiteAccess({ suite: 'ielts', examIndex: 10, difficulty: 'chuan', userTier: 'basic' }).allowed, true);
  assert.equal(evaluateExamSuiteAccess({ suite: 'ielts', examIndex: 25, difficulty: 'chuan', userTier: 'basic' }).allowed, false);
  assert.equal(evaluateExamSuiteAccess({ suite: 'ielts', examIndex: 10, difficulty: 'dia_nguc', userTier: 'advanced' }).allowed, false);
  assert.equal(evaluateExamSuiteAccess({ suite: 'ielts', examIndex: 900, difficulty: 'sieu_cap_vu_tru', userTier: 'vip_pro' }).allowed, true);
  assert.equal(evaluateExamSuiteAccess({ suite: 'hsk', hskLevel: 2, userTier: 'basic' }).allowed, true);
  assert.equal(evaluateExamSuiteAccess({ suite: 'hsk', hskLevel: 3, userTier: 'basic' }).allowed, false);
  assert.equal(evaluateExamSuiteAccess({ suite: 'hsk', hskLevel: 6, userTier: 'advanced' }).allowed, false);
  assert.equal(evaluateExamSuiteAccess({ suite: 'hsk', hskLevel: 7, userTier: 'vip_pro' }).allowed, true);
  assert.equal(evaluateCapabilityAccess('docx_export', { userTier: 'basic' }).allowed, false);
  assert.equal(evaluateCapabilityAccess('docx_export', { userTier: 'advanced' }).allowed, true);

  // Scenarios (100 / 500 / 1,000) & Videos (15 / 50 / 100)
  assert.equal(evaluateScenarioAccess(100, { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateScenarioAccess(101, { userTier: 'basic' }).allowed, false);
  assert.equal(evaluateScenarioAccess(500, { userTier: 'advanced' }).allowed, true);
  assert.equal(evaluateScenarioAccess(501, { userTier: 'advanced' }).allowed, false);
  assert.equal(evaluateScenarioAccess(1000, { userTier: 'vip_pro' }).allowed, true);
  assert.equal(evaluateVideoAccess(15, { userTier: 'basic' }).allowed, true);
  assert.equal(evaluateVideoAccess(16, { userTier: 'basic' }).allowed, false);
  assert.equal(evaluateVideoAccess(50, { userTier: 'advanced' }).allowed, true);
  assert.equal(evaluateVideoAccess(51, { userTier: 'advanced' }).allowed, false);
  assert.equal(evaluateVideoAccess(100, { userTier: 'vip_pro' }).allowed, true);

  // Smart upgrade proration & wallet instant buy math
  const futureExp = new Date(Date.now() + 45 * 86400000).toISOString();
  const proration = computeUpgradePayableVnd({
    currentTier: 'advanced',
    targetTier: 'vip_pro',
    expiresAt: futureExp,
    walletBalance: 500000
  });
  assert.ok(proration.prorationCreditVnd > 0, 'Active Nâng Cao upgrading to VIP Pro must receive proration credit');
  assert.ok(proration.netPriceVnd < 499000);
  assert.equal(proration.canPayWithWallet, true);
});

test('v117 Whole-System UI Wiring covers Dashboard, Arena, English/HSK Exams, Chinese CSC, Scenarios, Videos, Zoom & Sidebar', () => {
  const dashSrc = readUtf8('client/src/components/KidsEnglishDashboard.jsx');
  assert.ok(dashSrc.includes('TierLockedGateOverlay') && dashSrc.includes('renderWithTierGate('));
  for (const mod of ['english_theory', 'chinese_theory', 'chinese_writing', 'co_study', 'video_composer']) {
    assert.ok(new RegExp(`renderWithTierGate\\(\\s*'${mod}'`).test(dashSrc), `Dashboard must tier-gate ${mod}`);
  }

  const arenaSrc = readUtf8('client/src/components/SuperArenaPage.jsx');
  assert.ok(arenaSrc.includes('evaluateArenaStageAccess(') && arenaSrc.includes('evaluateExerciseModeAccess(') && arenaSrc.includes('evaluateGameAccess('));

  const enExamSrc = readUtf8('client/src/components/EnglishProExamSuite.jsx');
  assert.ok(enExamSrc.includes('evaluateExamSuiteAccess(') && enExamSrc.includes("evaluateCapabilityAccess('docx_export'"));

  const hskExamSrc = readUtf8('client/src/components/HskExamSuite.jsx');
  assert.ok(hskExamSrc.includes('evaluateExamSuiteAccess('));

  const zhDictSrc = readUtf8('client/src/components/ChineseDictionaryPage.jsx');
  assert.ok(zhDictSrc.includes("evaluateCapabilityAccess('study_abroad_csc'") && zhDictSrc.includes('TierLockedGateOverlay'));

  const scenSrc = readUtf8('client/src/components/DailyScenariosStudioPage.jsx');
  assert.ok(scenSrc.includes('evaluateScenarioAccess('));

  const vidSrc = readUtf8('client/src/components/BilingualVideoAcademyPage.jsx');
  assert.ok(vidSrc.includes('evaluateVideoAccess(') && vidSrc.includes("evaluateCapabilityAccess('video_translator'"));

  const headerSrc = readUtf8('client/src/components/Header.jsx');
  assert.ok(headerSrc.includes("evaluateCapabilityAccess('zoom_classroom'"));

  const sidebarSrc = readUtf8('client/src/components/SystemVerticalSidebar.jsx');
  assert.ok(sidebarSrc.includes('evaluateModuleRouteAccess(') && sidebarSrc.includes('🔒 VIP'));

  const modalSrc = readUtf8('client/src/components/SubscriptionUpgradeModal.jsx');
  assert.ok(modalSrc.includes('data-subscription-matrix-tab="true"') && modalSrc.includes('purchaseTierWithWallet'));

  const superAdminSrc = readUtf8('client/src/components/SuperAdminCommandPanel.jsx');
  assert.ok(superAdminSrc.includes('data-super-admin-user-tiers-table="true"') && superAdminSrc.includes('handleQuickTierAction'));
});

test('v117 Fail-Closed Server SQLite, AI Quota, Wallet Instant Buy & Real-Time WS Push are wired cleanly', () => {
  const doSrc = readUtf8('worker/systemAdminDO.js');
  for (const sym of [
    'CREATE TABLE IF NOT EXISTS ai_daily_usage',
    '_sendToUserWebSockets(',
    'checkAndConsumeAiQuota(',
    'checkUserFeatureEntitlement(',
    'purchaseTierWithWallet(',
    "type: 'subscription_updated'",
    'usersTiers'
  ]) {
    assert.ok(doSrc.includes(sym), `SystemAdminDO missing ${sym}`);
  }

  const workerSrc = readUtf8('worker/index.js');
  for (const sym of [
    "'/api/v1/billing/purchase-wallet'",
    'checkAndConsumeAiQuota(actorUser)',
    "checkUserFeatureEntitlement(actor, 'vip_pro')"
  ]) {
    assert.ok(workerSrc.includes(sym), `worker/index.js missing ${sym}`);
  }

  const vaultSrc = readUtf8('client/src/services/userStateVault.js');
  assert.ok(vaultSrc.includes("msg?.type === 'subscription_updated'") && vaultSrc.includes('kids-subscription-ws-push'));

  const appSrc = readUtf8('client/src/App.jsx');
  assert.ok(appSrc.includes('kids-subscription-ws-push') && appSrc.includes('applyLiveSubscriptionPush'));

  const swSrc = readUtf8('client/public/sw.js');
  assert.ok(swSrc.includes("const CACHE_VERSION = 'v117';"));
});
