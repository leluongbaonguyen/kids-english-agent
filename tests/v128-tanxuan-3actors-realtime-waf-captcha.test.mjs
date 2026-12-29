import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SUPER_WAF_VERSION,
  inspectRequestWithSuperWaf,
  createSignedCaptchaChallenge,
  verifySignedCaptchaChallenge,
  evaluatePasswordStrength
} from '../worker/securityHelpers.js';
import {
  SCHOLARLY_TET_COUPLETS,
  getTodayScholarlyCouplet
} from '../client/src/services/newYearThemeEngine.js';
import { THREE_ACTOR_PROFILES } from '../client/src/services/roleRealtimeSync.js';

const ROOT = process.cwd();
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function mockReq(urlStr, method = 'GET', headers = {}) {
  const map = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)]));
  return {
    url: urlStr,
    method,
    headers: {
      get: (k) => map.get(String(k).toLowerCase()) || null
    }
  };
}

test('v128.1 Super Edge WAF blocks SQLi, XSS, Path Traversal, Scanner Bots & Protocol Anomalies without false positives', () => {
  assert.equal(SUPER_WAF_VERSION, 'KidsAcademy-WAF-v128');

  const sqli = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/auth/login?id=1%27+OR+1=1--'));
  assert.equal(sqli.blocked, true);
  assert.equal(sqli.ruleId, 'WAF_SQLI_SIGNATURE');

  const xss = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/student/homework?q=<script>alert(1)</script>'));
  assert.equal(xss.blocked, true);
  assert.equal(xss.ruleId, 'WAF_XSS_PAYLOAD');

  const trav = inspectRequestWithSuperWaf(mockReq('https://example.com/../../etc/passwd'));
  assert.equal(trav.blocked, true);
  assert.equal(trav.ruleId, 'WAF_PATH_TRAVERSAL');

  const envProbe = inspectRequestWithSuperWaf(mockReq('https://example.com/.env'));
  assert.equal(envProbe.blocked, true);
  assert.equal(envProbe.ruleId, 'WAF_PATH_TRAVERSAL');

  const scanner = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/public/bootstrap', 'GET', { 'User-Agent': 'sqlmap/1.8.4' }));
  assert.equal(scanner.blocked, true);
  assert.equal(scanner.ruleId, 'WAF_SCANNER_BOT_UA');

  const trace = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/public/bootstrap', 'TRACE'));
  assert.equal(trace.blocked, true);
  assert.equal(trace.ruleId, 'WAF_PROTOCOL_METHOD');

  const nullByte = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/me?x=abc%00def'));
  assert.equal(nullByte.blocked, true);
  assert.equal(nullByte.ruleId, 'WAF_PROTOCOL_ANOMALY');

  // Legitimate requests MUST NOT be falsely blocked
  const legit1 = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/public/bootstrap', 'GET', { 'User-Agent': 'Mozilla/5.0 Chrome/131.0' }));
  assert.equal(legit1.blocked, false);

  const legitDict = inspectRequestWithSuperWaf(mockReq('https://example.com/api/v1/dictionary/lookup?q=union+select+grammar', 'GET', { 'User-Agent': 'Mozilla/5.0' }));
  assert.equal(legitDict.blocked, false);
});

test('v128.2 Cryptographic Server-Signed CAPTCHA (Visual SVG & Math) validates HMAC, scope, IP, TTL & case-insensitive answer', async () => {
  const secret = 'test_super_hmac_captcha_secret_v128';
  const now = 1798500000000;

  // Test visual code mode
  const codeChallenge = await createSignedCaptchaChallenge({
    secret,
    scope: 'login',
    ip: '203.0.113.10',
    mode: 'code',
    nowMs: now
  });
  assert.ok(codeChallenge.captchaToken.includes('.'));
  assert.ok(codeChallenge.svgDataUri.startsWith('data:image/svg+xml;charset=utf-8,'));
  assert.equal(codeChallenge.expiresInSec, 180);
  // Extract the exact 5 characters rendered inside audioTextVi (test-only probe)
  const charsMatch = codeChallenge.audioTextVi.match(/5 ký tự:\s*([A-Z0-9,\s]+)\./);
  assert.ok(charsMatch && charsMatch[1]);
  const correctCode = charsMatch[1].replace(/[,\s]+/g, '');
  assert.equal(correctCode.length, 5);

  const okRes = await verifySignedCaptchaChallenge({
    token: codeChallenge.captchaToken,
    answer: correctCode.toLowerCase(),
    secret,
    scope: 'login',
    ip: '203.0.113.10',
    nowMs: now + 3000
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.nonce, codeChallenge.challengeId);

  // Wrong answer rejected
  const wrongRes = await verifySignedCaptchaChallenge({
    token: codeChallenge.captchaToken,
    answer: 'ZZZZZ',
    secret,
    scope: 'login',
    ip: '203.0.113.10',
    nowMs: now + 3000
  });
  assert.equal(wrongRes.ok, false);
  assert.equal(wrongRes.code, 'CAPTCHA_INVALID');

  // Wrong scope rejected (cannot reuse student login token on admin portal!)
  const scopeMismatch = await verifySignedCaptchaChallenge({
    token: codeChallenge.captchaToken,
    answer: correctCode,
    secret,
    scope: 'admin_login',
    ip: '203.0.113.10',
    nowMs: now + 3000
  });
  assert.equal(scopeMismatch.ok, false);
  assert.equal(scopeMismatch.code, 'CAPTCHA_SCOPE_MISMATCH');

  // Expired token rejected (>180s)
  const expired = await verifySignedCaptchaChallenge({
    token: codeChallenge.captchaToken,
    answer: correctCode,
    secret,
    scope: 'login',
    ip: '203.0.113.10',
    nowMs: now + 185000
  });
  assert.equal(expired.ok, false);
  assert.equal(expired.code, 'CAPTCHA_EXPIRED');

  // Tampered signature rejected
  const tampered = await verifySignedCaptchaChallenge({
    token: `${codeChallenge.captchaToken}tampered`,
    answer: correctCode,
    secret,
    scope: 'login',
    ip: '203.0.113.10',
    nowMs: now + 3000
  });
  assert.equal(tampered.ok, false);
  assert.equal(tampered.code, 'CAPTCHA_SIGNATURE_INVALID');

  // Math mode verification
  const mathChallenge = await createSignedCaptchaChallenge({
    secret,
    scope: 'admin_login',
    ip: '203.0.113.20',
    mode: 'math',
    nowMs: now
  });
  assert.equal(mathChallenge.mode, 'math');
  const mathMatch = mathChallenge.audioTextVi.match(/(\d+)\s+(cộng|trừ)\s+(\d+)/);
  assert.ok(mathMatch);
  const expectedNum = mathMatch[2] === 'cộng'
    ? Number(mathMatch[1]) + Number(mathMatch[3])
    : Number(mathMatch[1]) - Number(mathMatch[3]);
  const mathOk = await verifySignedCaptchaChallenge({
    token: mathChallenge.captchaToken,
    answer: String(expectedNum),
    secret,
    scope: 'admin_login',
    ip: '203.0.113.20',
    nowMs: now + 2000
  });
  assert.equal(mathOk.ok, true);

  // Password strength helper
  assert.equal(evaluatePasswordStrength('Strong#2027!').score, 5);
  assert.ok(evaluatePasswordStrength('abc').score <= 1);
});

test('v128.3 Traditional Vietnamese Tet & Scholarly Tan Xuan UI upgrades preserve zero backdrop-filter & full heritage richness', () => {
  assert.ok(SCHOLARLY_TET_COUPLETS.length >= 6);
  const c0 = getTodayScholarlyCouplet(0);
  const c1 = getTodayScholarlyCouplet(1);
  assert.ok(c0.leftLine && c0.rightLine && c0.en && c0.zh && c0.pinyin && c0.seal);
  assert.notEqual(c0.id, c1.id);

  const festiveLayer = readText('client/src/components/NewYear2027FestiveLayer.jsx');
  assert.ok(festiveLayer.includes('DongSonBronzeDrumSvg'), 'Must render traditional Đông Sơn Bronze Drum motif');
  assert.ok(festiveLayer.includes('ScholarlyCoupletMarginScroll'), 'Must render traditional red lacquer Câu Đối scrolls');
  assert.ok(festiveLayer.includes('data-tanxuan-scholar-card="true"'), 'Must render scholarly Khai Bút greeting card');
  assert.ok(festiveLayer.includes('handleSpeakCouplet'), 'Must allow 1-tap TTS readout of scholarly couplets');

  const festiveCss = readText('client/src/styles/v124NewYear2027SystemTheme.css');
  const festiveCssNoComments = festiveCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(festiveCssNoComments.includes('.ny-dongson-watermark-anchor'), 'Must style Đông Sơn watermark');
  assert.ok(festiveCssNoComments.includes('.ny-couplet-scroll'), 'Must style vertical Câu Đối scrolls');
  assert.equal(/backdrop-filter|backdrop-blur/i.test(festiveCssNoComments), false, 'Must keep ZERO backdrop-filter for 60fps performance');
});

test('v128.4 3-Actor Clear Separation & Instant Realtime Cross-Role Sync wired across Worker DO & Client Shells', () => {
  assert.deepEqual(THREE_ACTOR_PROFILES.map((a) => a.id), ['student', 'teacher', 'parent']);

  const doSrc = readText('worker/systemAdminDO.js');
  assert.ok(doSrc.includes('waf_blocked_ips') && doSrc.includes('waf_security_events') && doSrc.includes('consumed_captcha_nonces'));
  assert.ok(doSrc.includes('`r:${roleTag}`'), 'DO WebSocket must tag sockets by role for instant 3-actor broadcast');
  assert.ok(doSrc.includes('_broadcastRoleSyncEvent('), 'DO must broadcast real-time cross-actor sync events');
  assert.ok(doSrc.includes("eventKind: 'homework_assigned'") && doSrc.includes("eventKind: 'homework_submitted'") && doSrc.includes("eventKind: 'homework_graded'"));
  assert.ok(doSrc.includes("eventKind: 'parent_controls_updated'") && doSrc.includes("'parent_praise_sent'") && doSrc.includes("eventKind: 'parent_report_sent'"));
  assert.ok(doSrc.includes("eventKind: 'student_progress_live'"), 'Student vault progress must live-sync to linked parents & teachers');

  const vaultSrc = readText('client/src/services/userStateVault.js');
  assert.ok(vaultSrc.includes("msg?.type === 'role_sync_event'") && vaultSrc.includes('publishIncomingRoleSyncEvent(msg)'));

  const teacherSrc = readText('client/src/components/TeacherPortalPage.jsx');
  const parentSrc = readText('client/src/components/ParentPortalPage.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const appSrc = readText('client/src/App.jsx');
  assert.ok(teacherSrc.includes('<RoleActorSyncBanner activeActorRole="teacher"') && teacherSrc.includes('subscribeRoleRealtimeSync'));
  assert.ok(parentSrc.includes('<RoleActorSyncBanner activeActorRole="parent"') && parentSrc.includes('subscribeRoleRealtimeSync'));
  assert.ok(homeSrc.includes('<RoleActorSyncBanner activeActorRole="student" compact'));
  assert.ok(appSrc.includes('subscribeRoleRealtimeSync'));
});

test('v128.5 Super Edge WAF, Login CAPTCHA & Admin Firewall SOC wired cleanly into Worker & UI', () => {
  const workerSrc = readText('worker/index.js');
  assert.ok(workerSrc.includes('inspectRequestWithSuperWaf('), 'Worker must enforce Super Edge WAF');
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/auth/captcha'"), 'Worker must expose CAPTCHA challenge endpoint');
  assert.ok(workerSrc.includes('verifySignedCaptchaChallenge(') && workerSrc.includes('consumeCaptchaNonce('), 'Worker must enforce single-use HMAC CAPTCHA on login');
  assert.ok(workerSrc.includes("subPath === 'firewall/overview'") && workerSrc.includes("subPath === 'firewall/block-ip'"));
  assert.ok(workerSrc.includes('Content-Security-Policy') && workerSrc.includes('X-Firewall-Shield'));

  const authGate = readText('client/src/components/AuthGateScreen.jsx');
  assert.ok(authGate.includes('data-auth-3-actor-selector="true"') && authGate.includes('<SecurityCaptchaBox'));
  assert.ok(authGate.includes('capsLockOn') && authGate.includes('honeypotVal'));

  const adminLogin = readText('client/src/components/AdminLoginPage.jsx');
  assert.ok(adminLogin.includes('<SecurityCaptchaBox') && adminLogin.includes('scope="admin_login"'));

  const adminDash = readText('client/src/components/AdminDashboardView.jsx');
  assert.ok(adminDash.includes("key: 'super_firewall'") && adminDash.includes('<AdminSuperFirewallPanel'));
});
