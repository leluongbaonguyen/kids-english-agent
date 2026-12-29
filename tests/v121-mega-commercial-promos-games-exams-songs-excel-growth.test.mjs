import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_20_PROMO_VOUCHERS,
  computePromoDiscount,
  clampPromoDiscountPercent
} from '../client/src/constants/promoVouchers20.js';
import {
  evaluateGameAccess,
  evaluateMemoryLevelAccess
} from '../client/src/services/subscriptionTierEngine.js';
import {
  auditAndDeduplicateExam,
  verifyBatchZeroDuplicates
} from '../client/src/services/examUniquenessGuard.js';
import {
  ALPHABET_SONGS,
  FLAGSHIP_3_BABY_SONGS,
  VOICE_STYLE_PROFILES
} from '../client/src/utils/alphabetSongPlayer.js';
import {
  isGlobalAutoReadEnabled,
  setGlobalAutoReadEnabled,
  toggleGlobalAutoRead,
  getAutoReadSnapshot
} from '../client/src/services/globalAutoReadEngine.js';
import { ENGLISH_THEORY_DOMAINS } from '../client/src/data/englishTheoryEncyclopedia.js';
import { CHINESE_THEORY_DOMAINS } from '../client/src/data/chineseTheoryEncyclopedia.js';
import {
  CUTE_EXCEL_SHEETS_SPEC,
  buildCuteProExcelWorkbookXml,
  parseCuteExcelXmlOrCsv
} from '../client/src/utils/cuteExcelTemplateBuilder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readRel(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

test('v121.1 VietQR payment modal fixes right-side overflow & LandingIntroHero aligns header evenly', () => {
  const modalSrc = readRel('client/src/components/SubscriptionUpgradeModal.jsx');
  assert.match(modalSrc, /data-vietqr-payment-panel="true"/);
  assert.match(modalSrc, /min-w-0 w-full overflow-hidden/);
  assert.match(modalSrc, /grid-cols-1 md:grid-cols-\[174px_minmax\(0,1fr\)\]/);
  assert.match(modalSrc, /data-checkout-promo-strip="true"/);

  const heroSrc = readRel('client/src/components/LandingIntroHero.jsx');
  assert.match(heroSrc, /data-landing-header-even="true"/);
  assert.match(heroSrc, /data-landing-action-bar="true"/);
  assert.match(heroSrc, /xl:flex-row xl:items-center xl:justify-between/);
});

test('v121.2 Exact 20 Holiday & New-Student Promo Vouchers (20%-40% OFF) work end-to-end across Client, Admin & Worker', () => {
  assert.equal(DEFAULT_20_PROMO_VOUCHERS.length, 20, 'Must define exact 20 official promo vouchers');
  const codeSet = new Set(DEFAULT_20_PROMO_VOUCHERS.map((v) => v.code));
  assert.equal(codeSet.size, 20, 'All 20 promo codes must be unique');

  const holidays = DEFAULT_20_PROMO_VOUCHERS.filter((v) => v.category === 'holiday');
  const newStudents = DEFAULT_20_PROMO_VOUCHERS.filter((v) => v.category === 'new_student');
  assert.ok(holidays.length >= 10, 'Must include rich Holiday & Tet vouchers');
  assert.ok(newStudents.length >= 3, 'Must include dedicated New Student vouchers');

  for (const v of DEFAULT_20_PROMO_VOUCHERS) {
    assert.ok(v.discountPercent >= 20 && v.discountPercent <= 40, `${v.code} discount must be 20–40%`);
  }
  assert.equal(clampPromoDiscountPercent(5), 20);
  assert.equal(clampPromoDiscountPercent(80), 40);

  // Discount math for Tet 40% & New Student 30%
  const tet = DEFAULT_20_PROMO_VOUCHERS.find((v) => v.code === 'TET2026');
  const calcTet = computePromoDiscount(499000, tet, { targetTier: 'vip_pro', isNewStudent: false });
  assert.equal(calcTet.applied, true);
  assert.equal(calcTet.discountPercent, 40);
  assert.equal(calcTet.finalPriceVnd, 299400);

  const newStu = DEFAULT_20_PROMO_VOUCHERS.find((v) => v.code === 'NEWSTUDENT30');
  assert.equal(computePromoDiscount(199000, newStu, { targetTier: 'advanced', isNewStudent: true }).applied, true);
  assert.equal(computePromoDiscount(199000, newStu, { targetTier: 'advanced', isNewStudent: false }).applied, false);

  // Worker SQLite & Admin UI wiring
  const doSrc = readRel('worker/systemAdminDO.js');
  assert.match(doSrc, /CREATE TABLE IF NOT EXISTS promo_vouchers/);
  assert.match(doSrc, /seedDefault20PromoVouchers/);
  assert.match(doSrc, /validatePromoVoucher/);
  const workerSrc = readRel('worker/index.js');
  assert.match(workerSrc, /billing\/promos\/seed-defaults/);
  assert.match(workerSrc, /\/api\/v1\/billing\/promos\/validate/);
  const adminSrc = readRel('client/src/components/SuperAdminCommandPanel.jsx');
  assert.match(adminSrc, /data-super-admin-20-promos="true"/);
});

test('v121.3 ALL 10+ 3D Games & all 10 Memory stages are 100% unlocked for all learners', () => {
  const allGames = [
    'memory', 'quiz', 'dino', 'dino_runner', 'pet',
    'garden', 'pvz', 'pvz_defense', 'tower', 'maze',
    'treasure', 'monopoly', 'brain_sprint', 'brain_show'
  ];
  for (const g of allGames) {
    assert.equal(evaluateGameAccess(g, { userTier: 'basic', isAdmin: false }).allowed, true, `Game ${g} must be unlocked`);
  }
  for (let lv = 1; lv <= 10; lv += 1) {
    assert.equal(evaluateMemoryLevelAccess(lv, { userTier: 'basic', isAdmin: false }).allowed, true, `Memory level ${lv} must be unlocked`);
  }
});

test('v121.4 Zero-duplicate Exam Guard eliminates duplicates & certifies distinct exam signatures', () => {
  const dirtyExam = {
    id: 'ielts-001',
    questions: [
      { id: 'q1', skill: 'reading', promptEn: 'What does paragraph A state about solar roofs?', options: [{ id: 'A', text: 'Cooler' }, { id: 'B', text: 'Cooler' }, { id: 'C', text: 'Warmer' }], correctIndex: 0 },
      { id: 'q2', skill: 'reading', promptEn: 'What does paragraph A state about solar roofs?', options: [{ id: 'A', text: 'Cooler' }, { id: 'B', text: 'Warmer' }], correctIndex: 0 },
      { id: 'q3', skill: 'reading', promptEn: 'Which trend peaked in 2026?', options: [{ id: 'A', text: 'Digital' }, { id: 'B', text: 'Legacy' }], correctIndex: 0 }
    ]
  };
  const clean1 = auditAndDeduplicateExam(dirtyExam, 'en');
  assert.equal(clean1.questions.length, 2, 'Duplicate prompt must be stripped');
  assert.equal(clean1.questions[0].options.length, 2, 'Duplicate option must be deduplicated');
  assert.equal(clean1.uniquenessAudit.verifiedZeroDuplicate, true);

  const clean2 = auditAndDeduplicateExam({
    id: 'ielts-002',
    questions: [{ id: 'q1', skill: 'reading', promptEn: 'How do vertical farms save freshwater?', options: [{ id: 'A', text: 'Closed loop' }, { id: 'B', text: 'Open field' }], correctIndex: 0 }]
  }, 'en');
  const batch = verifyBatchZeroDuplicates([clean1, clean2]);
  assert.equal(batch.passed, true);
  assert.equal(batch.duplicateExamSignatures, 0);

  // Wired into BOTH English and HSK composers
  assert.match(readRel('client/src/services/english100QuestionComposer.js'), /auditAndDeduplicateExam/);
  assert.match(readRel('client/src/services/hsk100QuestionComposer.js'), /auditAndDeduplicateExam/);
});

test('v121.5 3 Flagship Baby-Cute Alphabet Songs + Full-System Auto-Read + Upgraded 2026 Bilingual Theory', () => {
  assert.equal(FLAGSHIP_3_BABY_SONGS.length, 3);
  assert.deepEqual(FLAGSHIP_3_BABY_SONGS.map((s) => s.id), ['vi_abc', 'en_abc', 'zh_initials']);
  assert.ok(VOICE_STYLE_PROFILES[0].id === 'baby_cute' && VOICE_STYLE_PROFILES[0].pitch >= 1.0 && VOICE_STYLE_PROFILES[0].pitch <= 1.25);
  assert.ok(ALPHABET_SONGS.vi_abc.steps.length >= 29);
  assert.ok(ALPHABET_SONGS.en_abc.steps.length >= 26);
  assert.ok(ALPHABET_SONGS.zh_initials.steps.length >= 23);

  // Global Auto-Read state & Header wiring
  setGlobalAutoReadEnabled(true);
  assert.equal(isGlobalAutoReadEnabled(), true);
  toggleGlobalAutoRead();
  assert.equal(isGlobalAutoReadEnabled(), false);
  setGlobalAutoReadEnabled(true);
  assert.equal(getAutoReadSnapshot().enabled, true);
  assert.match(readRel('client/src/components/Header.jsx'), /data-header-autoread-btn="true"/);

  // Upgraded 2026 Bilingual Theory (16 domains each!)
  assert.ok(ENGLISH_THEORY_DOMAINS.length >= 16, 'English Theory must include 2026 Master Part 4 domains');
  assert.ok(CHINESE_THEORY_DOMAINS.length >= 16, 'Chinese Theory must include 2026 CTI 3.0 Part 4 domains');
  assert.ok(ENGLISH_THEORY_DOMAINS.some((d) => d.id === 'en_master_inversion_cleft_2026'));
  assert.ok(CHINESE_THEORY_DOMAINS.some((d) => d.id === 'zh_7_complements_ba_bei_2026'));
});

test('v121.6 Compact Toasts with Complete Checkmark + Cute 6-Sheet Excel Template + System Growth Charts across all Portals', () => {
  // Compact Toast with Complete checkmark
  const toastSrc = readRel('client/src/components/ToastContainer.jsx');
  assert.match(toastSrc, /export function formatCompactToastMessage/);
  assert.match(toastSrc, /data-compact-toast-stack="true"/);
  assert.match(toastSrc, /data-toast-complete-btn="true"/);
  assert.match(toastSrc, /Đã hoàn thành!/);

  // Cute 6-Sheet Styled Excel Template & Roundtrip Parser
  assert.equal(CUTE_EXCEL_SHEETS_SPEC.length, 6);
  const xml = buildCuteProExcelWorkbookXml();
  assert.ok(xml.includes('01_TU_VUNG_ANH_3D') && xml.includes('05_VOUCHER_20_40') && xml.includes('TET2026'));
  const parsed = parseCuteExcelXmlOrCsv(xml, 'Kids_Academy_Pro_Template_6Sheets_Cute.xls');
  assert.equal(parsed.sheets.length, 5, 'Must parse all 5 data sheets excluding guide sheet');
  const voucherSheet = parsed.sheets.find((s) => s.name === '05_VOUCHER_20_40');
  assert.equal(voucherSheet?.rows.length, 20, 'Voucher sheet must round-trip all 20 vouchers');
  assert.match(readRel('client/src/components/ExcelImportWizardModal.jsx'), /data-download-cute-excel-btn="true"/);

  // System Growth Charts integrated across Admin, SuperAdmin, HomeHub, Profile, Teacher & Parent Portals
  for (const rel of [
    'client/src/components/SystemGrowthChartsPanel.jsx',
    'client/src/components/AdminDashboardView.jsx',
    'client/src/components/SuperAdminCommandPanel.jsx',
    'client/src/components/HomeHubPage.jsx',
    'client/src/components/UserProfileAuthModal.jsx',
    'client/src/components/TeacherPortalPage.jsx',
    'client/src/components/ParentPortalPage.jsx'
  ]) {
    assert.match(readRel(rel), /SystemGrowthChartsPanel/, `${rel} must include SystemGrowthChartsPanel`);
  }
});
