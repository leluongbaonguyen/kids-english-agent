import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('v137-1: Canonical 4-Stage Commercial Profiles are strictly distinct with ascending prices & unique exclusives', async () => {
  const mod = await import('../client/src/constants/fourStagesCommercialCatalog.js');
  const stageIds = ['stage_1_kids', 'stage_2_middle', 'stage_3_hs_uni', 'stage_4_pro_abroad'];
  const prices = [];
  const seenOutcomes = new Set();

  for (const sid of stageIds) {
    const p = mod.STAGE_DIFFERENTIATION_PROFILES[sid];
    assert.ok(p, `Missing profile ${sid}`);
    assert.equal(p.exclusivePillars.length, 3, `${sid} must have 3 exclusive pillars`);
    assert.ok(p.hiddenNoiseGuarantee.length >= 2, `${sid} must declare hidden noise guarantee`);
    assert.ok(p.outcome90Days.length >= 40, `${sid} must have concrete 90-day outcome`);
    assert.ok(!seenOutcomes.has(p.outcome90Days), `${sid} outcome must be unique`);
    seenOutcomes.add(p.outcome90Days);
    prices.push(p.priceAdvancedVnd);
  }
  assert.deepEqual(prices, [149000, 199000, 249000, 299000], 'Stage prices must ascend cleanly 149k -> 199k -> 249k -> 299k');
});

test('v137-2: 12-Dimension 4-Stage Comparison Matrix covers every stage across 12 concrete criteria', async () => {
  const mod = await import('../client/src/constants/fourStagesCommercialCatalog.js');
  assert.equal(mod.FOUR_STAGE_12_DIMENSIONS.length, 12, 'Must provide 12 clear comparison dimensions');
  for (const row of mod.FOUR_STAGE_12_DIMENSIONS) {
    assert.ok(row.id && row.label && row.icon);
    for (const sid of ['stage_1_kids', 'stage_2_middle', 'stage_3_hs_uni', 'stage_4_pro_abroad']) {
      assert.ok(row[sid]?.badge && row[sid]?.text, `Missing cell ${row.id}.${sid}`);
    }
  }
});

test('v137-3: 5-Need Buyer Recommender accurately matches each learner goal to the optimal stage & tier', async () => {
  const mod = await import('../client/src/constants/fourStagesCommercialCatalog.js');
  assert.equal(mod.BUYER_NEEDS_GUIDE.length, 5);

  const r1 = mod.recommendPlanByNeed('need_kids_parent');
  assert.equal(r1.recommendedStage, 'stage_1_kids');
  assert.equal(r1.recommendedTier, 'advanced');
  assert.equal(r1.recommendedPriceVnd, 149000);

  const r2 = mod.recommendPlanByNeed('need_thcs_exam10');
  assert.equal(r2.recommendedStage, 'stage_2_middle');
  assert.equal(r2.recommendedPriceVnd, 199000);

  const r3 = mod.recommendPlanByNeed('need_hs_uni_certs');
  assert.equal(r3.recommendedStage, 'stage_3_hs_uni');
  assert.equal(r3.recommendedPriceVnd, 249000);

  const r4 = mod.recommendPlanByNeed('need_adult_career');
  assert.equal(r4.recommendedStage, 'stage_4_pro_abroad');
  assert.equal(r4.recommendedPriceVnd, 299000);

  const r5 = mod.recommendPlanByNeed('need_family_vip_full');
  assert.equal(r5.recommendedTier, 'vip_pro');
  assert.equal(r5.recommendedPriceVnd, 499000);
});

test('v137-4: Pricing Modal, StageIndependentRouter, App & LandingIntroHero wire 12-dimension comparison & recommender', () => {
  const modalSrc = readText('client/src/components/SubscriptionUpgradeModal.jsx');
  const routerSrc = readText('client/src/components/stages/StageIndependentRouter.jsx');
  const appSrc = readText('client/src/App.jsx');
  const landingSrc = readText('client/src/components/LandingIntroHero.jsx');

  assert.match(modalSrc, /data-buyer-needs-recommender="true"/, 'Modal must render interactive needs recommender');
  assert.match(modalSrc, /data-four-stage-identity-cards="true"/, 'Modal must render 4 distinct stage identity cards');
  assert.match(modalSrc, /data-four-stage-12dim-table="true"/, 'Modal must render 12-dimension side-by-side matrix');
  assert.match(modalSrc, /data-active-stage-differentiation=/, 'Plans tab must show 3-column active stage differentiation strip');
  assert.match(modalSrc, /initialTab = 'plans'/, 'Modal must support initialTab prop');

  assert.match(routerSrc, /data-router-compare-4stages-btn="true"/, 'StageIndependentRouter must expose direct compare-4-stages button');
  assert.match(routerSrc, /initialTab: 'stages_compare'/, 'StageIndependentRouter must deep-link straight to stages_compare tab');
  assert.match(appSrc, /initialTab: d\.initialTab \|\| d\.tab \|\| 'plans'/, 'App must pass initialTab into SubscriptionUpgradeModal');
  assert.match(landingSrc, /data-landing-four-stages="true"/, 'LandingIntroHero must showcase the 4 distinct commercial stages');
});
