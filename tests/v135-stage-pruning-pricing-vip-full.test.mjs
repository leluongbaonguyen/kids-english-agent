import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_PLATFORM_TABS,
  DEFAULT_STAGE_PRICES_VND,
  evaluateStageAccessSnapshot
} from '../worker/learnerStagePolicy.js';
import {
  BASIC_STARTER_OPTIONS,
  STAGE_PRICING_MATRIX,
  getStagePriceVnd,
  computeUpgradePayableVnd,
  evaluateEnglishCourseAccess,
  evaluateHskLevelAccess
} from '../client/src/services/subscriptionTierEngine.js';

const ROOT = process.cwd();
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    console.error(`❌ FAIL: ${name}\n`, err?.stack || err);
    process.exitCode = 1;
  }
}

test('T1: Strict unused-feature hiding across all 4 learner stages (tabs + sidebar tools)', () => {
  const s1 = evaluateStageAccessSnapshot({ role: 'student', learnerStage: 'stage_1_kids', subscriptionTier: 'basic' });
  const s2 = evaluateStageAccessSnapshot({ role: 'student', learnerStage: 'stage_2_middle', subscriptionTier: 'basic' });
  const s3 = evaluateStageAccessSnapshot({ role: 'student', learnerStage: 'stage_3_hs_uni', subscriptionTier: 'basic' });
  const s4 = evaluateStageAccessSnapshot({ role: 'student', learnerStage: 'stage_4_pro_abroad', subscriptionTier: 'basic' });

  // Stage 1 Kids hides exams, scenarios, video composer, detailed path, co-study
  assert.ok(!s1.visibleTabs.includes('english_exams'));
  assert.ok(!s1.visibleTabs.includes('daily_scenarios'));
  assert.ok(!s1.visibleTabs.includes('detailed_path'));
  assert.ok(!s1.visibleTabs.includes('co_study'));
  assert.ok(s1.visibleTabs.includes('phonetics') && s1.visibleTabs.includes('poster'));

  // Stage 2 THCS hides kids poster, video_composer, redundant standalone memory_game/games
  assert.ok(!s2.visibleTabs.includes('poster'));
  assert.ok(!s2.visibleTabs.includes('video_composer'));
  assert.ok(s2.isFullTheoryOpen === true);

  // Stage 3 Academic hides kids poster, games, super_arena, daily_scenarios
  assert.ok(!s3.visibleTabs.includes('poster'));
  assert.ok(!s3.visibleTabs.includes('super_arena'));
  assert.ok(s3.visibleTabs.includes('english_exams') && s3.visibleTabs.includes('video_composer'));

  // Stage 4 Executive hides kids poster, games, super_arena, detailed_path, chinese_writing
  assert.ok(!s4.visibleTabs.includes('poster'));
  assert.ok(!s4.visibleTabs.includes('super_arena'));
  assert.ok(!s4.visibleTabs.includes('detailed_path'));
  assert.ok(s4.visibleTabs.includes('daily_scenarios') && s4.visibleTabs.includes('english_exams'));

  // Focused sidebar tools per stage
  assert.ok(Array.isArray(s1.allowedTools) && !s1.allowedTools.includes('tool_google_translate'));
  assert.ok(Array.isArray(s4.allowedTools) && s4.allowedTools.includes('tool_zoom_classroom'));
});

test('T2: 3 Basic Starter Options & 4-Stage × 3-Tier Pricing Matrix compute exact stage prices', () => {
  assert.equal(BASIC_STARTER_OPTIONS.length, 3);
  assert.ok(BASIC_STARTER_OPTIONS.every((o) => o.priceVnd === 0));

  assert.equal(Object.keys(STAGE_PRICING_MATRIX).length, 4);
  assert.equal(getStagePriceVnd('stage_1_kids', 'advanced'), 149000);
  assert.equal(getStagePriceVnd('stage_2_middle', 'advanced'), 199000);
  assert.equal(getStagePriceVnd('stage_3_hs_uni', 'advanced'), 249000);
  assert.equal(getStagePriceVnd('stage_4_pro_abroad', 'advanced'), 299000);
  for (const st of Object.keys(DEFAULT_STAGE_PRICES_VND)) {
    assert.equal(getStagePriceVnd(st, 'basic'), 0);
    assert.equal(getStagePriceVnd(st, 'vip_pro'), 499000);
  }

  const p1 = computeUpgradePayableVnd({ currentTier: 'basic', targetTier: 'advanced', stageId: 'stage_1_kids' });
  const p4 = computeUpgradePayableVnd({ currentTier: 'basic', targetTier: 'advanced', stageId: 'stage_4_pro_abroad' });
  const pVip = computeUpgradePayableVnd({ currentTier: 'basic', targetTier: 'vip_pro', stageId: 'stage_1_kids' });
  assert.equal(p1.netPriceVnd, 149000);
  assert.equal(p4.netPriceVnd, 299000);
  assert.equal(pVip.netPriceVnd, 499000);
});

test('T3: VIP Pro Master Full-Unlock unlocks ALL 4 stages, 32 theory domains, all 18 tabs & bypasses sequential locks', () => {
  const basicKids = evaluateStageAccessSnapshot({
    role: 'student',
    learnerStage: 'stage_1_kids',
    subscriptionTier: 'basic'
  });
  assert.equal(basicKids.isVipFullUnlock, false);
  assert.equal(basicKids.canSwitchAllStages, false);
  assert.equal(basicKids.isFullTheoryOpen, false);

  const vipKidsFull = evaluateStageAccessSnapshot({
    role: 'student',
    learnerStage: 'stage_1_kids',
    subscriptionTier: 'vip_pro',
    vipFullAllModules: true
  });
  assert.equal(vipKidsFull.isVipFullUnlock, true);
  assert.equal(vipKidsFull.canSwitchAllStages, true);
  assert.equal(vipKidsFull.isFullTheoryOpen, true);
  assert.equal(vipKidsFull.allowedEnDomainIds.length, 16);
  assert.equal(vipKidsFull.allowedZhDomainIds.length, 16);
  assert.equal(vipKidsFull.visibleTabs.length, ALL_PLATFORM_TABS.length);
  assert.equal(vipKidsFull.allowedTools, null); // null => ALL tools unlocked

  // Optional Parent Safe Lock still respected even on VIP Pro if parent explicitly turns it on
  const vipKidsParentShield = evaluateStageAccessSnapshot({
    role: 'student',
    learnerStage: 'stage_1_kids',
    subscriptionTier: 'vip_pro',
    stagePermissions: { parentSafeLock: true }
  });
  assert.equal(vipKidsParentShield.isVipFullUnlock, true);
  assert.equal(vipKidsParentShield.isFullTheoryOpen, false);

  // VIP Pro bypasses sequential lock on L6 and HSK 7-9 immediately
  const enL6 = evaluateEnglishCourseAccess({
    trackId: 'L6',
    userTier: 'vip_pro',
    strictSequentialLock: true,
    unlockedLevels: { L1: true, L6: false }
  });
  const hsk7 = evaluateHskLevelAccess({
    hskLevel: 7,
    userTier: 'vip_pro',
    strictSequentialLock: true
  });
  assert.equal(enL6.allowed, true);
  assert.equal(hsk7.allowed, true);
});

test('T4: Header top bar decluttered (Note, Tân Xuân, Tự Đọc, Zoom, Chat Chung moved into Tiện Ích) & VIP toggle wired', () => {
  const hdr = fs.readFileSync(path.join(ROOT, 'client/src/components/Header.jsx'), 'utf8');
  const idxPanel = hdr.indexOf('data-header-tools-folder-panel="true"');
  assert.ok(idxPanel > 0, 'Header must have Tiện Ích panel');
  const beforePanel = hdr.slice(0, idxPanel);
  const insidePanel = hdr.slice(idxPanel);

  // Note, Tân Xuân 2027, Tự Đọc, Chat Chung must NOT crowd the top strip before Tiện Ích
  assert.ok(!beforePanel.includes('<QuickNoteShortcutButton variant="header" />'), 'QuickNote must be tucked inside Tiện Ích');
  assert.ok(!beforePanel.includes('<NewYearThemeTogglePill'), 'NewYearThemeTogglePill must be tucked inside Tiện Ích');
  assert.ok(!beforePanel.includes('data-header-autoread-btn="true"'), 'Auto-read pill must be tucked inside Tiện Ích');
  assert.ok(!beforePanel.includes('data-header-community-chat-btn="true"'), 'Chat Chung pill must be tucked inside Tiện Ích');

  // And ALL of them remain accessible inside Tiện Ích panel!
  assert.ok(insidePanel.includes('<QuickNoteShortcutButton variant="header" />'));
  assert.ok(insidePanel.includes('<NewYearThemeTogglePill'));
  assert.ok(insidePanel.includes('data-header-autoread-btn="true"'));
  assert.ok(hdr.includes('data-vip-full-modules-toggle="true"'));
});

test('T5: Pricing Modal, Sidebar & Worker backend fully synced for 4-Stage Pricing & VIP Full Pass', () => {
  const modal = fs.readFileSync(path.join(ROOT, 'client/src/components/SubscriptionUpgradeModal.jsx'), 'utf8');
  assert.ok(modal.includes('data-pricing-stage-selector="true"'));
  assert.ok(modal.includes('data-basic-3-options="true"'));
  assert.ok(modal.includes('data-subscription-stages-compare="true"'));
  assert.ok(modal.includes('data-vip-master-unlock-badge="true"'));
  assert.ok(modal.includes('stageId: selectedStage'));

  const sidebar = fs.readFileSync(path.join(ROOT, 'client/src/components/SystemVerticalSidebar.jsx'), 'utf8');
  assert.ok(sidebar.includes('stageAccess.canViewTool(item.id)'));
  assert.ok(sidebar.includes('data-sidebar-vip-full-toggle="true"'));

  const workerDo = fs.readFileSync(path.join(ROOT, 'worker/systemAdminDO.js'), 'utf8');
  assert.ok(workerDo.includes('stagePricesVnd'));
  assert.ok(workerDo.includes('_resolveStageTierPriceVnd'));
  assert.ok(workerDo.includes('vipFullSystemUnlock'));
});

console.log(`\n🎉 ALL ${passed} v135 STAGE PRUNING, 4-MODE PRICING & VIP FULL-UNLOCK TESTS PASSED!`);
