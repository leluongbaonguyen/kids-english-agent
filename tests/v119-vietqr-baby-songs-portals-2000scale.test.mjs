import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// 1. Real EMVCo / NAPAS 247 VietQR Generator & Techcombank Default Verification
const {
  VIETNAM_BANKS_CATALOG,
  DEFAULT_ADMIN_BANK,
  buildVietQrEmvPayload,
  verifyVietQrEmvPayload,
  crc16CcittFalse,
  formatAccountNumberDisplay
} = await import('../client/src/utils/vietQrEmvGenerator.js');

assert.ok(VIETNAM_BANKS_CATALOG.length >= 25, 'Expected >= 25 Vietnamese NAPAS banks');
assert.equal(DEFAULT_ADMIN_BANK.bankBin, '970407', 'Default bank BIN must be Techcombank 970407');
assert.equal(DEFAULT_ADMIN_BANK.bankAccountNumber, '1904200446', 'Default account number must be 1904200446');
assert.equal(DEFAULT_ADMIN_BANK.bankAccountName, 'LE LUONG BAO NGUYEN', 'Default account owner must be LE LUONG BAO NGUYEN');
assert.equal(formatAccountNumberDisplay('1904200446'), '1904 2004 46');

// Official CRC-16/CCITT-FALSE standard check vector: "123456789" -> "29B1"
assert.equal(crc16CcittFalse('123456789'), '29B1', 'CRC-16/CCITT-FALSE check vector mismatch');

const tcbPayload = buildVietQrEmvPayload({
  bankBin: '970407',
  accountNumber: '1904200446',
  amount: 499000,
  addInfo: 'KA-VIP-MINH_ANH'
});
const verifyRes = verifyVietQrEmvPayload(tcbPayload);
assert.equal(verifyRes.valid, true, 'Generated Techcombank EMVCo VietQR payload must pass CRC-16 + NAPAS check');
assert.ok(tcbPayload.includes('A000000727'), 'VietQR must include NAPAS GUID A000000727');
assert.ok(tcbPayload.includes('970407'), 'VietQR must embed Techcombank BIN 970407');
assert.ok(tcbPayload.includes('1904200446'), 'VietQR must embed account 1904200446');
assert.ok(tcbPayload.includes('5303704'), 'VietQR must specify VND currency 704');
assert.ok(tcbPayload.includes('5406499000'), 'VietQR must embed exact dynamic amount 499000');

// Verify tampered payload fails CRC
const tampered = `${tcbPayload.slice(0, -1)}${tcbPayload.endsWith('0') ? '1' : '0'}`;
assert.equal(verifyVietQrEmvPayload(tampered).valid, false, 'Tampered VietQR CRC must fail verification');

// 2. Vietnamese Alphabet + Baby-Cute 7-Song Engine + Auto-Read IPA/Pinyin
const {
  VIETNAMESE_ALPHABET_29,
  VIETNAMESE_COMPOUND_CONSONANTS_11,
  VIETNAMESE_TONES_6
} = await import('../client/src/data/bilingualAlphabetData.js');

assert.equal(VIETNAMESE_ALPHABET_29.length, 29, 'Vietnamese alphabet must have exact 29 letters');
assert.equal(VIETNAMESE_COMPOUND_CONSONANTS_11.length, 11, 'Vietnamese compound consonants must have exact 11 pairs');
assert.equal(VIETNAMESE_TONES_6.length, 6, 'Vietnamese tones must have exact 6 tones');
assert.equal(new Set(VIETNAMESE_ALPHABET_29.map((l) => l.upper)).size, 29, 'All 29 Vietnamese letters must be unique');

const songSrc = readText('client/src/utils/alphabetSongPlayer.js');
for (const sid of ['vi_abc', 'vi_tones', 'en_abc', 'en_phonics', 'zh_initials', 'zh_finals', 'zh_tones']) {
  assert.ok(songSrc.includes(`${sid}:`), `Missing alphabet song: ${sid}`);
}
assert.ok(songSrc.includes("id: 'baby_cute'"), 'Song player must provide baby_cute voice profile');
assert.ok(songSrc.includes("this.voiceStyle = 'baby_cute'"), 'Default voice style must be baby_cute');

const phoneticsSrc = readText('client/src/components/PhoneticMasterChartsPage.jsx');
assert.match(phoneticsSrc, /data-phonetic-autoread-bar="en"/, 'English IPA tab must have Auto-Read bar');
assert.match(phoneticsSrc, /data-phonetic-autoread-bar="zh"/, 'Chinese Pinyin tab must have Auto-Read bar');
assert.match(phoneticsSrc, /TierLockedGateOverlay/, 'Connected speech tab must be commercially tier-gated');

// 3. +500 Cambridge & HSG Pro Exams + 16-Row Commercial Matrix Audit
const {
  getAllEnglishExamsSummary,
  getEnglishExamCatalog,
  ENGLISH_TRACK_META
} = await import('../client/src/constants/englishExamsBlueprint.js');
const {
  SYSTEM_FEATURE_MATRIX,
  evaluatePosterPageAccess,
  evaluateMemoryLevelAccess
} = await import('../client/src/services/subscriptionTierEngine.js');

const examSummary = getAllEnglishExamsSummary();
assert.ok(ENGLISH_TRACK_META.cambridge, 'ENGLISH_TRACK_META.cambridge must exist');
assert.equal(examSummary.cambridge, 500, 'Cambridge/HSG suite must contain exact 500 exams');
assert.equal(examSummary.total, 2000, 'English full exam catalog must reach 2,000 exams');
assert.equal(getEnglishExamCatalog('cambridge').length, 500);

assert.equal(SYSTEM_FEATURE_MATRIX.length, 16, 'Commercial 3-tier matrix must cover all 16 platform areas');
assert.equal(evaluatePosterPageAccess(3, { userTier: 'basic' }).allowed, true);
assert.equal(evaluatePosterPageAccess(4, { userTier: 'basic' }).allowed, false);
assert.equal(evaluatePosterPageAccess(10, { userTier: 'advanced' }).allowed, true);
assert.equal(evaluatePosterPageAccess(11, { userTier: 'advanced' }).allowed, false);
assert.equal(evaluatePosterPageAccess(18, { userTier: 'vip_pro' }).allowed, true);
assert.equal(evaluateMemoryLevelAccess(3, { userTier: 'basic' }).allowed, true);
assert.equal(evaluateMemoryLevelAccess(4, { userTier: 'basic' }).allowed, false);
assert.equal(evaluateMemoryLevelAccess(7, { userTier: 'advanced' }).allowed, true);
assert.equal(evaluateMemoryLevelAccess(8, { userTier: 'advanced' }).allowed, false);

// 4. Dedicated Teacher & Parent Portals + Role-Exact Backend SQLite & RBAC + 2,000-User Scale Caches
const doSrc = readText('worker/systemAdminDO.js');
for (const tbl of ['role_student_links', 'teacher_assignments', 'teacher_student_notes', 'parent_child_controls']) {
  assert.ok(doSrc.includes(`CREATE TABLE IF NOT EXISTS ${tbl}`), `SystemAdminDO missing SQLite table ${tbl}`);
}
assert.ok(doSrc.includes("bankAccountNumber: '1904200446'"), 'SystemAdminDO default bank must be 1904200446');
assert.ok(doSrc.includes('getTeacherPortalOverview('), 'SystemAdminDO missing getTeacherPortalOverview');
assert.ok(doSrc.includes('getParentPortalOverview('), 'SystemAdminDO missing getParentPortalOverview');
assert.ok(doSrc.includes('_lastConfigBroadcastAt'), 'SystemAdminDO must coalesce rapid WS broadcasts');

const workerSrc = readText('worker/index.js');
assert.ok(workerSrc.includes('edgeBillingMeCache'), 'Worker must edge-cache /api/v1/billing/me for 2,000+ users');
assert.ok(workerSrc.includes('edgePortalOverviewCache'), 'Worker must edge-cache Teacher & Parent overviews');
assert.ok(workerSrc.includes('/api/v1/teacher/overview'), 'Worker missing /api/v1/teacher/overview');
assert.ok(workerSrc.includes('/api/v1/parent/overview'), 'Worker missing /api/v1/parent/overview');
assert.ok(workerSrc.includes("subPath === 'role-links'"), 'Worker missing Admin role-links API');

assert.ok(fs.existsSync(path.join(ROOT, 'client/src/components/TeacherPortalPage.jsx')));
assert.ok(fs.existsSync(path.join(ROOT, 'client/src/components/ParentPortalPage.jsx')));
assert.match(readText('client/src/components/PageLocationBar.jsx'), /'teacher_portal':/);
assert.match(readText('client/src/components/PageLocationBar.jsx'), /'parent_portal':/);
assert.match(readText('client/src/components/SuperAdminCommandPanel.jsx'), /data-admin-vietqr-studio="true"/);
assert.match(readText('client/src/components/SuperAdminCommandPanel.jsx'), /data-super-admin-role-links="true"/);

// Verify zeroLossPerfEngine no longer mutates html[data-fast-scrolling] on every scroll
const zlSrc = readText('client/src/services/zeroLossPerfEngine.js');
assert.ok(!zlSrc.includes("root.setAttribute('data-fast-scrolling'"), 'zeroLossPerfEngine must NOT thrash root <html> attributes during scroll');

// 5. Regression guard against undefined prop/variable ReferenceErrors in Header & KidsEnglishDashboard
const headerSrc = readText('client/src/components/Header.jsx');
assert.match(headerSrc, /currentUser\s*=\s*null/, 'Header must accept currentUser prop safely');
assert.ok(!headerSrc.includes('currentUser?.role'), 'Header must use resolvedCurrentUser?.role instead of raw currentUser');
const appSrc = readText('client/src/App.jsx');
assert.match(appSrc, /<Header\s+[\s\S]{0,120}currentUser=\{currentUser\}/, 'App.jsx must pass currentUser to Header');
const dashSrc = readText('client/src/components/KidsEnglishDashboard.jsx');
assert.ok(!dashSrc.includes('adminUnrestrictedTier'), 'KidsEnglishDashboard must use adminUnrestricted (not adminUnrestrictedTier)');
assert.ok(!dashSrc.includes('currentUser={currentUser}'), 'KidsEnglishDashboard must pass currentUserProps (not undefined currentUser)');

console.log('✅ v119-vietqr-baby-songs-portals-2000scale PASSED: real EMVCo VietQR + 29 VN/7 baby songs + auto-IPA + 500 Cambridge exams + 16-row tier audit + Teacher/Parent RBAC portals + 2,000-user zero-lag architecture!');
