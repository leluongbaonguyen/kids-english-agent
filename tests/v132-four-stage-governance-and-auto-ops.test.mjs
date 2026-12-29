import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  STAGE_IDS,
  LEARNER_STAGE_DEFINITIONS,
  ALL_EN_THEORY_DOMAIN_CATALOG,
  ALL_ZH_THEORY_DOMAIN_CATALOG,
  KIDS_SAFE_EN_THEORY_DOMAINS,
  KIDS_SAFE_ZH_THEORY_DOMAINS,
  sanitizeLearnerStage,
  evaluateStageAccessSnapshot
} from '../worker/learnerStagePolicy.js';

import {
  resolveActiveStageAccess,
  LEARNER_STAGES_CATALOG
} from '../client/src/services/learnerStageEngine.js';

import { evaluateModuleRouteAccess } from '../client/src/services/subscriptionTierEngine.js';

const ROOT = process.cwd();

test('v132-1: 4-Stage Policy resolves all 4 tiers, opens 100% theory for Stages 2–4, and restricts Stage 1 Kids until Parent/Admin grants access', () => {
  assert.deepEqual(STAGE_IDS, [
    'stage_1_kids',
    'stage_2_middle',
    'stage_3_hs_uni',
    'stage_4_pro_abroad'
  ]);
  assert.equal(LEARNER_STAGES_CATALOG.length, 4);

  // Legacy mapping & age inference
  assert.equal(sanitizeLearnerStage('', 5, '3-6'), 'stage_1_kids');
  assert.equal(sanitizeLearnerStage('', 9, '7-10'), 'stage_1_kids');
  assert.equal(sanitizeLearnerStage('', 13, '11-15'), 'stage_2_middle');
  assert.equal(sanitizeLearnerStage('', 18, '16-22'), 'stage_3_hs_uni');
  assert.equal(sanitizeLearnerStage('', 28, '18+'), 'stage_4_pro_abroad');
  assert.equal(sanitizeLearnerStage('', 25, '16+'), 'stage_4_pro_abroad');

  // Stage 1 (1 Tuổi -> Lớp 5): restricted theory + hidden noise tabs
  const s1 = evaluateStageAccessSnapshot({ role: 'student', learnerStage: 'stage_1_kids', age: 7 });
  assert.equal(s1.isKidsRestrictedStage, true);
  assert.equal(s1.isFullTheoryOpen, false);
  assert.deepEqual(s1.allowedEnDomainIds.sort(), [...KIDS_SAFE_EN_THEORY_DOMAINS].sort());
  assert.deepEqual(s1.allowedZhDomainIds.sort(), [...KIDS_SAFE_ZH_THEORY_DOMAINS].sort());
  assert.equal(s1.allowConnectedSpeech, false);
  assert.equal(s1.allowExams, false);
  assert.ok(s1.hiddenNoiseTabs.includes('english_exams'));
  assert.ok(s1.hiddenNoiseTabs.includes('video_composer'));

  // Stage 1 with Parent/Admin custom domain unlock
  const s1Custom = evaluateStageAccessSnapshot({
    role: 'student',
    learnerStage: 'stage_1_kids',
    stagePermissions: {
      theoryMode: 'custom_domains',
      unlockedEnDomains: ['twelve_tenses', 'passive_voice'],
      unlockedZhDomains: ['zh_ba_bei_special'],
      allowConnectedSpeech: true
    }
  });
  assert.ok(s1Custom.allowedEnDomainIds.includes('twelve_tenses'));
  assert.ok(s1Custom.allowedEnDomainIds.includes('passive_voice'));
  assert.ok(s1Custom.allowedZhDomainIds.includes('zh_ba_bei_special'));
  assert.equal(s1Custom.allowConnectedSpeech, true);
  assert.equal(s1Custom.allowedEnDomainIds.includes('c1_c2_mastery'), false);

  // Stage 1 when Parent/Admin explicitly grants full_theory
  const s1Full = evaluateStageAccessSnapshot({
    role: 'student',
    learnerStage: 'stage_1_kids',
    stagePermissions: { theoryMode: 'full_theory' }
  });
  assert.equal(s1Full.isFullTheoryOpen, true);
  assert.equal(s1Full.allowedEnDomainIds.length, ALL_EN_THEORY_DOMAIN_CATALOG.length);
  assert.equal(s1Full.allowedZhDomainIds.length, ALL_ZH_THEORY_DOMAIN_CATALOG.length);

  // Stages 2, 3, 4: 100% FULL Theory UNLOCKED by default!
  for (const sid of ['stage_2_middle', 'stage_3_hs_uni', 'stage_4_pro_abroad']) {
    const snap = evaluateStageAccessSnapshot({ role: 'student', learnerStage: sid });
    assert.equal(snap.isKidsRestrictedStage, false, `${sid} must not be kids-restricted`);
    assert.equal(snap.isFullTheoryOpen, true, `${sid} must have 100% full theory open`);
    assert.equal(snap.allowedEnDomainIds.length, ALL_EN_THEORY_DOMAIN_CATALOG.length);
    assert.equal(snap.allowedZhDomainIds.length, ALL_ZH_THEORY_DOMAIN_CATALOG.length);
    assert.equal(snap.allowConnectedSpeech, true);
    assert.ok(LEARNER_STAGE_DEFINITIONS[sid].foundationPack.length >= 3);
    assert.ok(LEARNER_STAGE_DEFINITIONS[sid].specializedPack.length >= 3);
  }
});

test('v132-2: Subscription engine leaves EN/ZH theory open for Stages 2–4 even on basic tier & client stage engine mirrors server rules', () => {
  const enRoute = evaluateModuleRouteAccess('english_theory', { userTier: 'basic', isAdmin: false, lockPaidTiers: true });
  const zhRoute = evaluateModuleRouteAccess('chinese_theory', { userTier: 'basic', isAdmin: false, lockPaidTiers: true });
  assert.equal(enRoute.allowed, true);
  assert.equal(zhRoute.allowed, true);

  const clientKids = resolveActiveStageAccess({ id: 'u1', role: 'student', learnerStage: 'stage_1_kids', age: 6 });
  assert.equal(clientKids.isKidsRestrictedStage, true);
  assert.equal(clientKids.canAccessEnTheoryDomain('phonetics_rules', 'basic'), true);
  assert.equal(clientKids.canAccessEnTheoryDomain('c1_c2_mastery', 'master'), false);
  assert.equal(clientKids.canViewTab('phonetics'), true);
  assert.equal(clientKids.canViewTab('english_exams'), false);

  const clientPro = resolveActiveStageAccess({ id: 'u4', role: 'student', learnerStage: 'stage_4_pro_abroad', age: 27 });
  assert.equal(clientPro.isFullTheoryOpen, true);
  assert.equal(clientPro.canAccessEnTheoryDomain('c1_c2_mastery', 'master'), true);
  assert.equal(clientPro.canAccessZhTheoryDomain('zh_hsk6_79_mastery', 'master'), true);
  assert.equal(clientPro.canViewTab('daily_scenarios'), true);
  assert.equal(clientPro.canViewTab('english_exams'), true);
  assert.equal(clientPro.canViewTab('poster'), false);
});

test('v132-3: Backend SQLite tables, Auto-Ops alarm integration, Admin provisioning, Parent controls & Dedicated 4-Stage UI are fully wired', () => {
  const doSrc = fs.readFileSync(path.join(ROOT, 'worker/systemAdminDO.js'), 'utf8');
  const idxSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const modalSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AdminEntityModals.jsx'), 'utf8');
  const adminSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AdminDashboardView.jsx'), 'utf8');
  const parentSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/ParentPortalPage.jsx'), 'utf8');
  const homeSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/HomeHubPage.jsx'), 'utf8');
  const mobSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/MobileNativeHomeApp.jsx'), 'utf8');

  for (const token of [
    'CREATE TABLE IF NOT EXISTS theory_unlock_requests',
    'CREATE TABLE IF NOT EXISTS admin_auto_ops_runs',
    "ALTER TABLE users ADD COLUMN learner_stage",
    "ALTER TABLE users ADD COLUMN stage_permissions_json",
    "ALTER TABLE parent_child_controls ADD COLUMN theory_permissions_json",
    'runAdminAutoOpsEngine(',
    'reviewTheoryUnlockRequest(',
    'adminUpdateUserStagePermissions('
  ]) {
    assert.ok(doSrc.includes(token), `Missing in systemAdminDO.js: ${token}`);
  }

  for (const route of [
    "subPath === 'stages/config'",
    "subPath === 'auto-ops/run'",
    "subPath === 'theory-requests'",
    "/api/v1/parent/theory-requests/",
    "/api/v1/learner/stage-access",
    "/api/v1/learner/theory-unlock-request"
  ]) {
    assert.ok(idxSrc.includes(route), `Missing route in worker/index.js: ${route}`);
  }

  assert.ok(modalSrc.includes('LEARNER_STAGES_CATALOG'));
  assert.ok(adminSrc.includes('AdminStageAutomationPanel'));
  assert.ok(adminSrc.includes('stage_automation'));
  assert.ok(parentSrc.includes('handleParentReviewUnlockRequest'));
  assert.ok(parentSrc.includes('ALL_EN_THEORY_DOMAIN_CATALOG'));
  assert.ok(homeSrc.includes('StageIndependentRouter'));
  for (const stageView of [
    'client/src/components/stages/StageIndependentRouter.jsx',
    'client/src/components/stages/Stage1KidsWorld.jsx',
    'client/src/components/stages/Stage2MiddleCampus.jsx',
    'client/src/components/stages/Stage3AcademicHall.jsx',
    'client/src/components/stages/Stage4ExecutiveStudio.jsx'
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, stageView)), `Missing independent stage UI: ${stageView}`);
  }
  const headerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Header.jsx'), 'utf8');
  assert.ok(headerSrc.includes('data-header-stage-pill'), 'Header must expose active stage pill / 4-stage switcher');
});

test('v132-4: Zero shadowed global JS constructors (e.g. lucide-react Map shadowing new Map()) across entire client/src', () => {
  const GLOBALS = [
    'Map', 'Set', 'WeakMap', 'WeakSet', 'Image', 'Audio', 'File', 'Blob',
    'URL', 'Error', 'Date', 'Event', 'CustomEvent', 'Worker', 'WebSocket',
    'Headers', 'Request', 'Response', 'FormData', 'RegExp', 'Promise'
  ];
  const walk = (dir, out = []) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'node_modules' || ent.name === 'dist') continue;
        walk(p, out);
      } else if (/\.(jsx?|mjs|tsx?)$/.test(ent.name)) {
        out.push(p);
      }
    }
    return out;
  };
  const violations = [];
  for (const file of walk(path.join(ROOT, 'client/src'))) {
    const src = fs.readFileSync(file, 'utf8');
    const imported = new Set();
    for (const m of src.matchAll(/import\s+([\s\S]*?)\s+from\s+['"][^'"]+['"]/g)) {
      const spec = m[1];
      const braces = spec.match(/\{([\s\S]*?)\}/);
      if (braces) {
        for (const part of braces[1].split(',')) {
          const clean = part.trim();
          if (!clean) continue;
          const asM = clean.match(/\bas\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
          imported.add(asM ? asM[1] : clean.split(/\s+/)[0]);
        }
      }
      const defPart = spec.replace(/\{[\s\S]*?\}/, '').replace(/,\s*$/, '').trim();
      if (defPart && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(defPart)) imported.add(defPart);
    }
    for (const g of GLOBALS) {
      if (!imported.has(g)) continue;
      if (new RegExp(`\\bnew\\s+${g}\\b`).test(src)) {
        violations.push(`${path.relative(ROOT, file)} shadows global new ${g}()`);
      }
    }
  }
  assert.deepEqual(violations, [], `Shadowed global constructors detected: ${violations.join('; ')}`);
});

