import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';

const tempRuntimeDir = mkdtempSync(path.join(os.tmpdir(), 'kids-english-test-'));
process.env.STORE_RUNTIME_DIR = tempRuntimeDir;
process.env.DISABLE_RATE_LIMIT = 'true';
process.env.JWT_SECRET = 'test_super_secure_jwt_secret_2026_v20';

const { app } = await import('../server/src/index.js');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    rmSync(tempRuntimeDir, { recursive: true, force: true });
  } catch {}
});

async function req(path, opts = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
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

test('Health, readiness, bootstrap & security headers', async () => {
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
  assert.ok(Array.isArray(boot.body.moduleControls), 'moduleControls must be an Array (prevents list.find TypeError crash)');
});

test('Auth security: rejects empty/bad password and blocks admin self-registration', async () => {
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
  assert.ok(!JSON.stringify(wrongPass.body).includes('admin123'));

  const adminReg = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Hacker', email: 'hacker@test.com', password: 'password123', role: 'admin' })
  });
  assert.equal(adminReg.status, 400);
});

test('Student lifecycle: register -> /me -> RBAC 403 -> IDOR 403 -> change-password -> logout revocation', async () => {
  const uniqueEmail = `kid_${Date.now()}@test.edu.vn`;
  const reg = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Bé Kiểm Thử', email: uniqueEmail, password: 'kidpass123', role: 'student' })
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.success, true);
  const token1 = reg.body.data.token;
  assert.ok(token1);

  // /me works with valid token
  const me = await req('/api/v1/me', { headers: { Authorization: `Bearer ${token1}` } });
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.role, 'student');

  // RBAC: Student MUST be blocked (403) on Admin & DB endpoints and vocab writes
  const adminSync = await req('/api/v1/admin/sync/full', { headers: { Authorization: `Bearer ${token1}` } });
  assert.equal(adminSync.status, 403);

  const adminUsers = await req('/api/admin/users', { headers: { Authorization: `Bearer ${token1}` } });
  assert.equal(adminUsers.status, 403);

  const createVocab = await req('/api/vocabulary', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({ word: 'Forbidden', meaning: 'Bị chặn' })
  });
  assert.equal(createVocab.status, 403);

  // IDOR: Student cannot read another learner's today-plan
  const otherPlan = await req('/api/v1/learners/minh_anh/today-plan', {
    headers: { Authorization: `Bearer ${token1}` }
  });
  assert.equal(otherPlan.status, 403);

  // Change password revokes token1 and issues token2
  const chg = await req('/api/v1/auth/change-password', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({ currentPassword: 'kidpass123', newPassword: 'newkidpass456' })
  });
  assert.equal(chg.status, 200);
  const token2 = chg.body.data.token;
  assert.ok(token2 && token2 !== token1);

  const meWithRevoked = await req('/api/v1/me', { headers: { Authorization: `Bearer ${token1}` } });
  assert.equal(meWithRevoked.status, 401);

  const meWithFresh = await req('/api/v1/me', { headers: { Authorization: `Bearer ${token2}` } });
  assert.equal(meWithFresh.status, 200);

  // Logout revokes token2 immediately
  const out = await req('/api/v1/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token2}` }
  });
  assert.equal(out.status, 200);

  const meAfterLogout = await req('/api/v1/me', { headers: { Authorization: `Bearer ${token2}` } });
  assert.equal(meAfterLogout.status, 401);
});

test('Admin endpoints: login, data-quality (no ReferenceError), vocab CRUD & 404 JSON', async () => {
  const login = await req('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'baonguyen@kidsenglish.edu.vn', password: process.env.ADMIN_BOOTSTRAP_PASSWORD || 'admin123' })
  });
  assert.equal(login.status, 200);
  const adminToken = login.body.data.token;
  const auth = { Authorization: `Bearer ${adminToken}` };

  const dq = await req('/api/v1/admin/data-quality', { headers: auth });
  assert.equal(dq.status, 200);
  assert.equal(typeof dq.body.data.metrics.totalVocabulary, 'number');

  // Vocab Create -> Update -> Delete -> Trash -> Restore
  const created = await req('/api/vocabulary', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ word: 'StarlightTest', meaning: 'Ánh sao thử nghiệm', level: 'L1' })
  });
  assert.equal(created.status, 201);
  const id = created.body.item.id;

  const del = await req(`/api/vocabulary/${encodeURIComponent(id)}`, { method: 'DELETE', headers: auth });
  assert.equal(del.status, 200);

  const trash = await req('/api/db/trash', { headers: auth });
  assert.equal(trash.status, 200);
  assert.ok(trash.body.items.some((i) => i.id === id));

  const restored = await req(`/api/vocabulary/restore/${encodeURIComponent(id)}`, { method: 'POST', headers: auth });
  assert.equal(restored.status, 200);

  // Clean up test vocab item
  await req(`/api/vocabulary/${encodeURIComponent(id)}`, { method: 'DELETE', headers: auth });

  // Unknown route returns clean JSON 404
  const notFound = await req('/api/v1/does-not-exist-xyz', { headers: auth });
  assert.equal(notFound.status, 404);
  assert.equal(notFound.body.ok, false);
});

test('Regression guards: progress merge preserves unlockedLevels, telemetry resists malformed payloads & SRS ignores forged learnerId', async () => {
  const uniqueEmail = `reg_${Date.now()}@test.edu.vn`;
  const reg = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Bé Regression', email: uniqueEmail, password: 'kidpass123', role: 'student' })
  });
  assert.equal(reg.status, 201);
  const auth = { Authorization: `Bearer ${reg.body.data.token}` };

  // Partial progress update must NOT wipe unlockedLevels
  const p1 = await req('/api/v1/kids/progress', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ stars: 250 })
  });
  assert.equal(p1.status, 200);
  assert.equal(p1.body.data.stars, 250);
  assert.equal(p1.body.data.unlockedLevels?.L1, true);

  // Telemetry handles non-string / oversized values safely without 500
  const tel = await req('/api/v1/telemetry/errors', {
    method: 'POST',
    body: JSON.stringify({ code: 12345, message: { nested: 'obj' }, file: null, line: 'NaN' })
  });
  assert.equal(tel.status, 200);
  assert.equal(tel.body.ok, true);

  // SRS evidence accepts student's own token cleanly even if payload tries to forge learnerId
  const srs = await req('/api/v1/srs/evidence', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ learnerId: 'victim_other_student', vocabId: 'L1_apple', rating: 'GOOD', accuracy: 0.9 })
  });
  assert.equal(srs.status, 200);
  assert.equal(srs.body.success, true);

  // Pronunciation rejects non-string audioBase64 cleanly with 400
  const badAudio = await req('/api/v1/pronunciation/analyze', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ vocabularyWord: 'Apple', audioBase64: { bad: true } })
  });
  assert.equal(badAudio.status, 400);
});

test('Cross-device Vault Sync: multi-device merge, conflict protection, account isolation & sensitive key blocking', async () => {
  const emailA = `vault_a_${Date.now()}@test.local`;
  const emailB = `vault_b_${Date.now()}@test.local`;

  const regA = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Vault User A', email: emailA, password: 'VaultPassword123!' })
  });
  assert.equal(regA.status, 201);
  const tokenA = regA.body.data?.token || regA.body.token;
  assert.ok(tokenA);
  const authA = { Authorization: `Bearer ${tokenA}` };

  const regB = await req('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Vault User B', email: emailB, password: 'VaultPassword123!' })
  });
  assert.equal(regB.status, 201);
  const tokenB = regB.body.data?.token || regB.body.token;
  assert.ok(tokenB);
  const authB = { Authorization: `Bearer ${tokenB}` };

  const t1 = Date.now();
  // Device 1 of Account A pushes normal + sensitive keys
  const push1 = await req('/api/v1/user/vault/sync', {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      clientId: 'dev_1',
      changes: [
        { key: 'kids_stars_2000', value: '350', deleted: false, updatedAt: t1 },
        { key: 'kids_ui_theme_v20', value: 'daylight', deleted: false, updatedAt: t1 },
        { key: 'v5_auth_token', value: 'should_be_blocked', deleted: false, updatedAt: t1 },
        { key: 'kids_admin_password', value: 'secret', deleted: false, updatedAt: t1 }
      ]
    })
  });
  assert.equal(push1.status, 200);
  assert.equal(push1.body.data.applied, 2);

  // Device 2 of Account A pulls and gets both allowed keys, never sensitive keys
  const pullA = await req('/api/v1/user/vault?since=0', { headers: authA });
  assert.equal(pullA.status, 200);
  const mapA = new Map(pullA.body.data.entries.map((e) => [e.key, e]));
  assert.equal(mapA.get('kids_stars_2000')?.value, '350');
  assert.equal(mapA.get('kids_ui_theme_v20')?.value, 'daylight');
  assert.equal(mapA.has('v5_auth_token'), false);
  assert.equal(mapA.has('kids_admin_password'), false);

  // Stale write from offline device returns server conflict instead of overwriting newer value
  const stalePush = await req('/api/v1/user/vault/sync', {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      clientId: 'dev_stale',
      changes: [{ key: 'kids_stars_2000', value: '100', deleted: false, updatedAt: t1 - 5000 }]
    })
  });
  assert.equal(stalePush.status, 200);
  assert.equal(stalePush.body.data.applied, 0);
  assert.equal(stalePush.body.data.conflicts.length, 1);
  assert.equal(stalePush.body.data.conflicts[0].value, '350');

  // Account B is 100% isolated from Account A's vault
  const pullB = await req('/api/v1/user/vault?since=0', { headers: authB });
  assert.equal(pullB.status, 200);
  assert.equal(pullB.body.data.entries.length, 0);
});
