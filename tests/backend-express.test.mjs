import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';

const tempRuntimeDir = mkdtempSync(path.join(os.tmpdir(), 'kids-english-test-'));
const ADMIN_PASS = 'TestAdmin!2026#Secure';
process.env.STORE_RUNTIME_DIR = tempRuntimeDir;
process.env.DISABLE_RATE_LIMIT = 'true';
process.env.JWT_SECRET = 'test_super_secure_jwt_secret_2026_v20';
process.env.ADMIN_BOOTSTRAP_PASSWORD = ADMIN_PASS;
process.env.NODE_ENV = 'test';

const { app } = await import('../server/src/index.js');

let server;
let baseUrl;
let adminToken;
let devSeq = 1;

function nextDevice(label = 'Chrome trên Windows') {
  devSeq += 1;
  return { deviceId: `test_dev_${devSeq}_${Date.now()}`, deviceName: label };
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
  const login = await req('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'baonguyen@kidsenglish.edu.vn', password: ADMIN_PASS, ...nextDevice('Admin Console') })
  });
  assert.equal(login.status, 200, `Admin bootstrap login failed: ${JSON.stringify(login.body)}`);
  adminToken = login.body.data.token;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    rmSync(tempRuntimeDir, { recursive: true, force: true });
  } catch {}
});

async function req(urlPath, opts = {}) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    }
  });
  const ct = res.headers.get('content-type') || '';
  const body = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, headers: res.headers, body };
}

async function adminProvisionStudent({ name = 'Bé Kiểm Thử', username, email, role = 'student', maxDevices = 5, mustChangePassword = false } = {}) {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const u = username || `kid_${suffix}`;
  const em = email || `${u}@test.edu.vn`;
  const created = await req('/api/v1/admin/users', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ username: u, displayName: name, email: em, role, maxDevices, mustChangePassword })
  });
  assert.equal(created.status, 201, `Admin create failed: ${JSON.stringify(created.body)}`);
  const tempPassword = created.body.oneTimeTemporaryPassword;
  assert.ok(tempPassword && tempPassword.length >= 8);
  return { user: created.body.user, tempPassword };
}

async function loginWithDevice(identifier, password, device) {
  return req('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: identifier, password, ...(device || nextDevice()) })
  });
}

test('Health, readiness, AI health, bootstrap & security headers', async () => {
  const live = await req('/api/v1/health/live');
  assert.equal(live.status, 200);
  assert.equal(live.body.ok, true);
  assert.equal(live.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(live.headers.get('x-frame-options'), 'DENY');
  assert.equal(live.headers.get('x-powered-by'), null);
  assert.ok(live.headers.get('x-request-id'));

  const ready = await req('/api/v1/health/ready');
  assert.equal(ready.status, 200);
  assert.equal(ready.body.ok, true);

  const aiHealth = await req('/api/ai/health');
  assert.equal(aiHealth.status, 200);
  assert.equal(aiHealth.body.ok, true);

  const boot = await req('/api/v1/public/bootstrap');
  assert.equal(boot.status, 200);
  assert.equal(boot.body.ok, true);
  assert.ok(boot.body.systemConfig);
  assert.ok(Array.isArray(boot.body.moduleControls));
});

test('Auth security: rejects empty/bad password & blocks ALL public self-registration (403)', async () => {
  const emptyPass = await req('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'baonguyen@kidsenglish.edu.vn', password: '' })
  });
  assert.equal(emptyPass.status, 401);

  const wrongPass = await req('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'baonguyen@kidsenglish.edu.vn', password: 'wrong_password' })
  });
  assert.equal(wrongPass.status, 401);
  assert.ok(!JSON.stringify(wrongPass.body).includes(ADMIN_PASS));

  const studentReg = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Self', email: 'self@test.com', password: 'password123', role: 'student' })
  });
  assert.equal(studentReg.status, 403);
  assert.equal(studentReg.body.error.code, 'SELF_REGISTRATION_DISABLED');

  const adminReg = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Hacker', email: 'hacker@test.com', password: 'password123', role: 'admin' })
  });
  assert.equal(adminReg.status, 403);
});

test('Mandatory first-login password change & hidden passwords across API responses', async () => {
  const { user, tempPassword } = await adminProvisionStudent({ name: 'Bé Đổi MK', mustChangePassword: true });

  // Admin list MUST NOT leak temp password or passwordHash
  const listRes = await req('/api/v1/admin/users', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert.equal(listRes.status, 200);
  const rawList = JSON.stringify(listRes.body);
  assert.ok(!rawList.includes(tempPassword), 'Admin user list must never expose temp password');
  assert.ok(!rawList.includes('passwordHash'), 'Admin user list must never expose passwordHash');
  assert.ok(!rawList.includes('password_hash'), 'Admin user list must never expose password_hash');

  // Login with temp password succeeds with mustChangePassword = true
  const login = await loginWithDevice(user.username, tempPassword);
  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.mustChangePassword, true);
  const token1 = login.body.data.token;

  // Learning endpoints blocked (403 PASSWORD_CHANGE_REQUIRED) until password is changed
  const blockedProg = await req('/api/v1/kids/progress', { headers: { Authorization: `Bearer ${token1}` } });
  assert.equal(blockedProg.status, 403);
  assert.equal(blockedProg.body.error.code, 'PASSWORD_CHANGE_REQUIRED');

  // Cannot reuse same temp password
  const samePass = await req('/api/v1/auth/change-password', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({ currentPassword: tempPassword, newPassword: tempPassword })
  });
  assert.equal(samePass.status, 400);

  // Change to strong new password
  const newPass = 'MyNewStrong!2026';
  const chg = await req('/api/v1/auth/change-password', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({ currentPassword: tempPassword, newPassword: newPass })
  });
  assert.equal(chg.status, 200);
  assert.equal(chg.body.data.user.mustChangePassword, false);
  const token2 = chg.body.data.token;
  assert.ok(token2 && token2 !== token1);

  // Old token revoked, new token unlocked for learning
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${token1}` } })).status, 401);
  assert.equal((await req('/api/v1/kids/progress', { headers: { Authorization: `Bearer ${token2}` } })).status, 200);
});

test('Strict 5-device concurrency limit, same-device slot reuse, single-device logout & admin revoke', async () => {
  const { user, tempPassword } = await adminProvisionStudent({ name: 'Bé 5 Thiết Bị', maxDevices: 5, mustChangePassword: false });
  const devices = Array.from({ length: 6 }, (_, i) => ({ deviceId: `cap_dev_${i + 1}_${Date.now()}`, deviceName: `Máy ${i + 1}` }));
  const tokens = [];
  const sids = [];

  for (let i = 0; i < 5; i += 1) {
    const r = await loginWithDevice(user.username, tempPassword, devices[i]);
    assert.equal(r.status, 200, `Device ${i + 1} should succeed`);
    assert.equal(r.body.data.activeDevicesCount, i + 1);
    tokens.push(r.body.data.token);
    sids.push(r.body.data.session.id);
  }

  // Re-login on device 3 reuses its slot (still 5/5)
  const relogin = await loginWithDevice(user.username, tempPassword, devices[2]);
  assert.equal(relogin.status, 200);
  assert.equal(relogin.body.data.activeDevicesCount, 5);
  // Old token on device 3 is revoked immediately
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${tokens[2]}` } })).status, 401);
  tokens[2] = relogin.body.data.token;
  sids[2] = relogin.body.data.session.id;

  // 6th distinct device MUST be rejected with 409 MAX_DEVICES_REACHED
  const sixth = await loginWithDevice(user.username, tempPassword, devices[5]);
  assert.equal(sixth.status, 409);
  assert.equal(sixth.body.error.code, 'MAX_DEVICES_REACHED');
  assert.equal(sixth.body.error.details.activeDevices.length, 5);

  // Logout ONLY device 5 -> device 1 stays alive, device 5 is dead, device 6 can now log in
  const out5 = await req('/api/v1/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${tokens[4]}` } });
  assert.equal(out5.status, 200);
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${tokens[4]}` } })).status, 401);
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${tokens[0]}` } })).status, 200);

  const sixthOk = await loginWithDevice(user.username, tempPassword, devices[5]);
  assert.equal(sixthOk.status, 200);

  // Admin revokes device 1 remotely
  const rev = await req(`/api/v1/admin/sessions/${encodeURIComponent(sids[0])}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(rev.status, 200);
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${tokens[0]}` } })).status, 401);

  // Admin resets temp password -> invalidates remaining sessions & forces mustChangePassword
  const reset = await req(`/api/v1/admin/users/${encodeURIComponent(user.id)}/reset-password`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ mustChangePassword: true })
  });
  assert.equal(reset.status, 200);
  assert.ok(reset.body.oneTimeTemporaryPassword);
  assert.equal((await req('/api/v1/me', { headers: { Authorization: `Bearer ${sixthOk.body.data.token}` } })).status, 401);

  // Login history recorded MAX_DEVICES block and password reset
  const hist = await req(`/api/v1/admin/login-history?userId=${encodeURIComponent(user.id)}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(hist.status, 200);
  const types = new Set(hist.body.items.map((h) => h.eventType));
  assert.ok(types.has('LOGIN_BLOCKED_MAX_DEVICES'));
  assert.ok(types.has('PASSWORD_RESET'));
});

test('Student RBAC 403 & IDOR 403 guards', async () => {
  const { user, tempPassword } = await adminProvisionStudent({ name: 'Bé RBAC', mustChangePassword: false });
  const login = await loginWithDevice(user.username, tempPassword);
  const token1 = login.body.data.token;

  assert.equal((await req('/api/v1/admin/sync/full', { headers: { Authorization: `Bearer ${token1}` } })).status, 403);
  assert.equal((await req('/api/admin/users', { headers: { Authorization: `Bearer ${token1}` } })).status, 403);
  assert.equal((await req('/api/v1/admin/users', { headers: { Authorization: `Bearer ${token1}` } })).status, 403);
  assert.equal((await req('/api/vocabulary', { method: 'POST', headers: { Authorization: `Bearer ${token1}` }, body: JSON.stringify({ word: 'Forbidden', meaning: 'Bị chặn' }) })).status, 403);
  assert.equal((await req('/api/v1/learners/minh_anh/today-plan', { headers: { Authorization: `Bearer ${token1}` } })).status, 403);
});

test('Admin endpoints: data-quality, vocab CRUD & 404 JSON', async () => {
  const auth = { Authorization: `Bearer ${adminToken}` };
  const dq = await req('/api/v1/admin/data-quality', { headers: auth });
  assert.equal(dq.status, 200);
  assert.equal(typeof dq.body.data.metrics.totalVocabulary, 'number');

  const created = await req('/api/vocabulary', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ word: 'StarlightTest', meaning: 'Ánh sao thử nghiệm', level: 'L1' })
  });
  assert.equal(created.status, 201);
  const id = created.body.item.id;

  assert.equal((await req(`/api/vocabulary/${encodeURIComponent(id)}`, { method: 'DELETE', headers: auth })).status, 200);
  const trash = await req('/api/db/trash', { headers: auth });
  assert.ok(trash.body.items.some((i) => i.id === id));
  assert.equal((await req(`/api/vocabulary/restore/${encodeURIComponent(id)}`, { method: 'POST', headers: auth })).status, 200);
  await req(`/api/vocabulary/${encodeURIComponent(id)}`, { method: 'DELETE', headers: auth });

  const notFound = await req('/api/v1/does-not-exist-xyz', { headers: auth });
  assert.equal(notFound.status, 404);
  assert.equal(notFound.body.ok, false);
});

test('Regression guards: progress merge preserves unlockedLevels, telemetry resists malformed payloads & SRS ignores forged learnerId', async () => {
  const { user, tempPassword } = await adminProvisionStudent({ name: 'Bé Regression', mustChangePassword: false });
  const login = await loginWithDevice(user.username, tempPassword);
  const auth = { Authorization: `Bearer ${login.body.data.token}` };

  const p1 = await req('/api/v1/kids/progress', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ stars: 250 })
  });
  assert.equal(p1.status, 200);
  assert.equal(p1.body.data.stars, 250);
  assert.equal(p1.body.data.unlockedLevels?.L1, true);

  const tel = await req('/api/v1/telemetry/errors', {
    method: 'POST',
    body: JSON.stringify({ code: 12345, message: { nested: 'obj' }, file: null, line: 'NaN' })
  });
  assert.equal(tel.status, 200);
  assert.equal(tel.body.ok, true);

  const srsDue = await req('/api/v1/srs/due', { headers: auth });
  assert.equal(srsDue.status, 404);
  const srsEvidence = await req('/api/v1/srs/evidence', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ vocabId: 'L1_apple', rating: 'GOOD', accuracy: 0.9 })
  });
  assert.equal(srsEvidence.status, 404);

  const badAudio = await req('/api/v1/pronunciation/analyze', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ vocabularyWord: 'Apple', audioBase64: { bad: true } })
  });
  assert.equal(badAudio.status, 400);
});

test('Cross-device Vault Sync: multi-device merge, conflict protection, account isolation & sensitive key blocking', async () => {
  const a = await adminProvisionStudent({ name: 'Vault A', mustChangePassword: false });
  const b = await adminProvisionStudent({ name: 'Vault B', mustChangePassword: false });
  const authA = { Authorization: `Bearer ${(await loginWithDevice(a.user.username, a.tempPassword)).body.data.token}` };
  const authB = { Authorization: `Bearer ${(await loginWithDevice(b.user.username, b.tempPassword)).body.data.token}` };

  const t1 = Date.now();
  const push1 = await req('/api/v1/user/vault/sync', {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      clientId: 'dev_1',
      changes: [
        { key: 'kids_stars_2000', value: '350', deleted: false, updatedAt: t1 },
        { key: 'kids_ui_theme_v20', value: 'daylight', deleted: false, updatedAt: t1 },
        { key: 'v5_auth_token', value: 'should_be_blocked', deleted: false, updatedAt: t1 },
        { key: 'kids_device_id_v1', value: 'blocked_device_id', deleted: false, updatedAt: t1 },
        { key: 'kids_admin_password', value: 'secret', deleted: false, updatedAt: t1 }
      ]
    })
  });
  assert.equal(push1.status, 200);
  assert.equal(push1.body.data.applied, 2);

  const pullA = await req('/api/v1/user/vault?since=0', { headers: authA });
  const mapA = new Map(pullA.body.data.entries.map((e) => [e.key, e]));
  assert.equal(mapA.get('kids_stars_2000')?.value, '350');
  assert.equal(mapA.has('v5_auth_token'), false);
  assert.equal(mapA.has('kids_device_id_v1'), false);

  const stalePush = await req('/api/v1/user/vault/sync', {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      clientId: 'dev_stale',
      changes: [{ key: 'kids_stars_2000', value: '100', deleted: false, updatedAt: t1 - 5000 }]
    })
  });
  assert.equal(stalePush.body.data.applied, 0);
  assert.equal(stalePush.body.data.conflicts.length, 1);
  assert.equal(stalePush.body.data.conflicts[0].value, '350');

  const pullB = await req('/api/v1/user/vault?since=0', { headers: authB });
  assert.equal(pullB.body.data.entries.length, 0);
});

test('GET /api/v1/video/metadata enforces authentication and strict YouTube ID SSRF guard', async () => {
  const anon = await req('/api/v1/video/metadata?id=Lpig0AEHZ0E');
  assert.equal(anon.status, 401);

  const auth = { Authorization: `Bearer ${adminToken}` };
  for (const bad of ['', 'short', 'http://127.0.0.1:8787/admin', 'http://169.254.169.254/latest/meta-data', 'https://evil.example/foo']) {
    const res = await req(`/api/v1/video/metadata?url=${encodeURIComponent(bad)}`, { headers: auth });
    assert.equal(res.status, 400, `Expected 400 for invalid input "${bad}", got ${res.status}`);
  }
});

test('POST /api/v1/tts/speak enforces auth, validates text, and signals 501 on local Express', async () => {
  const anon = await req('/api/v1/tts/speak', { method: 'POST', body: JSON.stringify({ voiceId: 'en_us_thalia', text: 'Hello' }) });
  assert.equal(anon.status, 401);

  const auth = { Authorization: `Bearer ${adminToken}` };
  const empty = await req('/api/v1/tts/speak', { method: 'POST', headers: auth, body: JSON.stringify({ voiceId: 'en_us_thalia', text: '   ' }) });
  assert.equal(empty.status, 400);

  const localStub = await req('/api/v1/tts/speak', { method: 'POST', headers: auth, body: JSON.stringify({ voiceId: 'en_us_thalia', text: 'Hello' }) });
  assert.equal(localStub.status, 501);
});
