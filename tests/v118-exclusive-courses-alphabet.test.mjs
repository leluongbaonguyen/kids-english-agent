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

// 1. Billing double-envelope unwrap & Exclusive Tier Courses runtime tests
const subSrc = readText('client/src/services/subscriptionTierEngine.js');
assert.match(subSrc, /export function unwrapBillingPayload\s*\(/, 'subscriptionTierEngine must export unwrapBillingPayload');
assert.match(subSrc, /unwrapBillingPayload\(rawBody\)/, 'billing API handlers must unwrap nested { ok, data } envelopes');

const {
  EXCLUSIVE_TIER_COURSES,
  evaluateExclusiveCourseAccess,
  unwrapBillingPayload
} = await import('../client/src/services/subscriptionTierEngine.js');

// Verify double-envelope unwrapping handles nested, flat, and null inputs safely
const unwrappedNested = unwrapBillingPayload({ ok: true, data: { tier: 'vip_pro', walletBalance: 500000 } });
assert.equal(unwrappedNested.ok, true, 'unwrapBillingPayload must preserve ok');
assert.equal(unwrappedNested.tier, 'vip_pro', 'unwrapBillingPayload must flatten Worker data.tier');
assert.equal(unwrappedNested.walletBalance, 500000, 'unwrapBillingPayload must flatten Worker data.walletBalance');
assert.deepEqual(
  unwrapBillingPayload({ ok: true, tier: 'advanced', orders: [] }),
  { ok: true, tier: 'advanced', orders: [] },
  'unwrapBillingPayload must keep already-flat payloads intact'
);
assert.deepEqual(unwrapBillingPayload(null), {}, 'unwrapBillingPayload must return {} for null/undefined');

// Verify exclusive course catalog separation (2 basic, 4 advanced, 4 vip_pro)
assert.equal(EXCLUSIVE_TIER_COURSES.length, 10, 'Expected 10 exclusive tier courses');
const basicCourses = EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'basic');
const advCourses = EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'advanced');
const vipCourses = EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'vip_pro');
assert.equal(basicCourses.length, 2, 'Expected 2 basic courses');
assert.equal(advCourses.length, 4, 'Expected 4 upgrade-only advanced courses');
assert.equal(vipCourses.length, 4, 'Expected 4 upgrade-only VIP Pro courses');

// Verify upgrade-only strict access locks
assert.equal(evaluateExclusiveCourseAccess(basicCourses[0], { userTier: 'basic', isAdmin: false }).allowed, true);
assert.equal(evaluateExclusiveCourseAccess(advCourses[0], { userTier: 'basic', isAdmin: false }).allowed, false);
assert.equal(evaluateExclusiveCourseAccess(advCourses[0], { userTier: 'basic', isAdmin: false }).reason, 'upgrade_only');
assert.equal(evaluateExclusiveCourseAccess(advCourses[0], { userTier: 'advanced', isAdmin: false }).allowed, true);
assert.equal(evaluateExclusiveCourseAccess(vipCourses[0], { userTier: 'advanced', isAdmin: false }).allowed, false);
assert.equal(evaluateExclusiveCourseAccess(vipCourses[0], { userTier: 'advanced', isAdmin: false }).reason, 'upgrade_only');
assert.equal(evaluateExclusiveCourseAccess(vipCourses[0], { userTier: 'vip_pro', isAdmin: false }).allowed, true);
assert.equal(evaluateExclusiveCourseAccess(vipCourses[0], { userTier: 'basic', isAdmin: true }).allowed, true);

// 2. Bilingual English & Chinese Alphabet data exactness
const {
  ENGLISH_ALPHABET_26,
  ENGLISH_VOWEL_DIGRAPHS,
  CHINESE_PINYIN_INITIALS_23,
  CHINESE_PINYIN_FINALS_24,
  CHINESE_WHOLE_SYLLABLES_16,
  CHINESE_TONES_5,
  CHINESE_ZHUYIN_BOPOMOFO_37,
  CHINESE_BASIC_STROKES_8
} = await import('../client/src/data/bilingualAlphabetData.js');

assert.equal(ENGLISH_ALPHABET_26.length, 26, 'English alphabet must contain 26 letters A–Z');
assert.equal(ENGLISH_VOWEL_DIGRAPHS.length, 12, 'English digraphs must contain 12 patterns');
assert.equal(CHINESE_PINYIN_INITIALS_23.length, 23, 'Chinese Pinyin initials must contain 23 items');
assert.equal(CHINESE_PINYIN_FINALS_24.length, 24, 'Chinese Pinyin finals must contain 24 items');
assert.equal(CHINESE_WHOLE_SYLLABLES_16.length, 16, 'Chinese whole syllables must contain 16 items');
assert.equal(CHINESE_TONES_5.length, 5, 'Chinese tones must contain 5 tones (1–4 + neutral)');
assert.equal(CHINESE_ZHUYIN_BOPOMOFO_37.length, 37, 'Zhuyin/Bopomofo must contain 37 symbols');
assert.equal(CHINESE_BASIC_STROKES_8.length, 8, 'Basic calligraphy strokes must contain 8 strokes');

// Ensure A–Z uniqueness & every entry has examples + phonetic guidance
const upperSet = new Set(ENGLISH_ALPHABET_26.map((l) => l.upper));
assert.equal(upperSet.size, 26, 'All 26 English letters must be unique');
for (const letter of ENGLISH_ALPHABET_26) {
  assert.ok(letter.nameIpa && letter.nameVi && Array.isArray(letter.examples) && letter.examples.length >= 2, `Letter ${letter.upper} missing nameIpa/nameVi or examples`);
}

// 3. UI wiring verification
const modalSrc = readText('client/src/components/SubscriptionUpgradeModal.jsx');
assert.match(modalSrc, /data-subscription-error="true"/, 'SubscriptionUpgradeModal must display visible billing API error banner');

const pathSrc = readText('client/src/components/Detailed6LevelPathPage.jsx');
assert.match(pathSrc, /<ExclusiveTierCoursesSection\b/, 'Detailed6LevelPathPage must render ExclusiveTierCoursesSection');

const phoneticsSrc = readText('client/src/components/PhoneticMasterChartsPage.jsx');
assert.match(phoneticsSrc, /BilingualAlphabetMasterPanel/, 'PhoneticMasterChartsPage must wire BilingualAlphabetMasterPanel');
assert.match(phoneticsSrc, /data-open-alphabet-studio-tab="true"/, 'PhoneticMasterChartsPage must expose alphabet studio tab button');
assert.match(phoneticsSrc, /'alphabet'/, 'PhoneticMasterChartsPage must support alphabet deep-link tab');

const homeSrc = readText('client/src/components/HomeHubPage.jsx');
assert.match(homeSrc, /data-home-alphabet-shortcut="true"/, 'HomeHubPage must expose 1-tap alphabet studio shortcut');
assert.match(homeSrc, /data-home-exclusive-courses-shortcut="true"/, 'HomeHubPage must expose 1-tap exclusive courses shortcut');

const sidebarSrc = readText('client/src/components/SystemVerticalSidebar.jsx');
assert.match(sidebarSrc, /Bảng Chữ Cái/, 'SystemVerticalSidebar must label Alphabet inside phonetics route');

// 4. Alphabet Song Player & Layout Overlap Fix verification
const songSrc = readText('client/src/utils/alphabetSongPlayer.js');
for (const songId of ['en_abc', 'en_phonics', 'zh_initials', 'zh_finals', 'zh_tones']) {
  assert.ok(songSrc.includes(`${songId}:`), `alphabetSongPlayer must include song ${songId}`);
}
assert.match(songSrc, /AudioContext/, 'alphabetSongPlayer must synthesize Web Audio melody');

const panelSrc = readText('client/src/components/BilingualAlphabetMasterPanel.jsx');
assert.ok(!panelSrc.includes('sticky top-20'), 'Spotlight card must NOT use sticky top-20 (prevents overlap)');
assert.ok(!panelSrc.includes('scale-[1.03]'), 'Active grid cell must NOT scale into neighbors');
assert.match(panelSrc, /pb-24 sm:pb-28/, 'Panel must include bottom clearance for floating AI chat pill');
assert.match(panelSrc, /AlphabetSongStudioBar/, 'Panel must integrate AlphabetSongStudioBar');

console.log('✅ v118-exclusive-courses-alphabet PASSED: billing unwrap + 10 exclusive courses + complete EN/ZH alphabet studio + songs + zero overlap!');
