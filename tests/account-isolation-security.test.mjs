import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isVaultKeyAllowedForUser, getAllowedAccountSlugsForUser } from '../worker/securityHelpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('isVaultKeyAllowedForUser enforces secret, partition, planner & cross-account attendance isolation', () => {
  const minhAnh = {
    id: 'usr_ma',
    username: 'minh_anh',
    displayName: 'Nguyễn Ngọc Minh Anh',
    email: 'minhanh@kidsenglish.edu.vn',
    role: 'student'
  };
  const studentB = {
    id: 'usr_b2',
    username: 'gia_bao',
    displayName: 'Bé Gia Bảo',
    email: 'giabao@kidsenglish.edu.vn',
    role: 'student'
  };
  const admin = {
    id: 'usr_03',
    username: 'bao_nguyen',
    displayName: 'Ba Bảo Nguyên',
    email: 'baonguyen@kidsenglish.edu.vn',
    role: 'admin'
  };

  // Normal learning keys allowed for everyone
  for (const u of [minhAnh, studentB, admin]) {
    assert.equal(isVaultKeyAllowedForUser('kids_stars_2000', u), true);
    assert.equal(isVaultKeyAllowedForUser('kids_video_watched_v1', u), true);
    assert.equal(isVaultKeyAllowedForUser('kids_video_study_docs_v1', u), true);
    assert.equal(isVaultKeyAllowedForUser('kids_en_theory_mastered_v1', u), true);
  }

  // Secrets, local sync cursors, and device-only keys blocked for everyone
  for (const blocked of [
    'v5_auth_token',
    'v5_user_info',
    'kids_authenticated',
    'kids_admin_password',
    'kids_device_id_v1',
    'kids_remembered_login_v1',
    'kids_admin_remembered_user_v1',
    'kids_vault_cloud_sync_meta_v1',
    'kids_vault_dirty_keys_v1',
    'kids_account_registry_v14',
    'kids_current_account_id_v14',
    'kids_perf_tier_override_v17',
    'kids_eco_performance_mode_v1',
    'kids_acct_partition_v14::minh_anh',
    'kids_acct_partition_v14::acct_giabao_kidsenglish.edu.vn'
  ]) {
    assert.equal(isVaultKeyAllowedForUser(blocked, studentB), false, `Must block ${blocked} for studentB`);
    assert.equal(isVaultKeyAllowedForUser(blocked, minhAnh), false, `Must block ${blocked} for minhAnh`);
    assert.equal(isVaultKeyAllowedForUser(blocked, admin), false, `Must block ${blocked} for admin`);
  }

  // Daily planner keys strictly allowed only for Minh Anh
  assert.equal(isVaultKeyAllowedForUser('kids_daily_planner_items_v12', minhAnh), true);
  assert.equal(isVaultKeyAllowedForUser('kids_daily_planner_bmi_v1', minhAnh), true);
  assert.equal(isVaultKeyAllowedForUser('kids_daily_planner_items_v12', studentB), false);
  assert.equal(isVaultKeyAllowedForUser('kids_daily_planner_water_v12', admin), false);

  // Per-account attendance ledger strictly locked to owner
  const bSlugs = getAllowedAccountSlugsForUser(studentB);
  assert.ok(bSlugs.has('acct_giabao_kidsenglish.edu.vn'));
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::acct_giabao_kidsenglish.edu.vn', studentB), true);
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::minh_anh', studentB), false);
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::bao_nguyen', studentB), false);
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::minh_anh', minhAnh), true);
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::acct_giabao_kidsenglish.edu.vn', minhAnh), false);
  assert.equal(isVaultKeyAllowedForUser('kids_acct_attendance_v14::bao_nguyen', admin), true);
});

test('Client auth flows never write v5_auth_token before atomic partition swap', () => {
  for (const rel of [
    'client/src/components/AuthGateScreen.jsx',
    'client/src/components/AdminLoginPage.jsx',
    'client/src/components/UserProfileAuthModal.jsx'
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    // UserProfileAuthModal legitimately refreshes token on change-password (same user), NOT on login
    if (rel.includes('UserProfileAuthModal')) {
      const loginBlock = src.slice(src.indexOf('const handleLogin'), src.indexOf('const handleChangePasswordSubmit'));
      assert.ok(!loginBlock.includes("setItem('v5_auth_token'"), `${rel} login flow must not write v5_auth_token before partition swap`);
      assert.ok(loginBlock.includes('onSwitchActor?.(nextActor, result.data.user, result.data.token)'), `${rel} must forward token to onSwitchActor`);
    } else {
      assert.ok(!src.includes("setItem('v5_auth_token'"), `${rel} must delegate v5_auth_token write to App.handleLoginSuccess`);
    }
  }

  const appSrc = fs.readFileSync(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  assert.ok(appSrc.includes('runWithVaultSyncSuspended(') && appSrc.includes('clearWorkingSetKeys()'), 'App.handleLogout must clear working set with sync suspended');
  assert.ok(appSrc.includes('switchVaultAccountScope(null)'), 'App.handleLogout must detach IndexedDB vault scope');
  assert.ok(appSrc.includes('const handleSwitchActor = (actorId, userObj = null, tokenOverride = null)'), 'App.handleSwitchActor must accept tokenOverride for atomic switch');

  const dashSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/KidsEnglishDashboard.jsx'), 'utf8');
  assert.ok(dashSrc.includes('onSwitchActorProps(json.data.user.username || \'admin\', json.data.user, json.data.token)'));
});

test('ACCOUNT_SCOPED_KEYS covers all user data keys & userStateVault enforces per-account IndexedDB scope', () => {
  const acctSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  for (const key of [
    'kids_video_watched_v1',
    'kids_video_bookmarks_v1',
    'kids_video_custom_v1',
    'kids_video_study_docs_v1',
    'kids_en_theory_mastered_v1',
    'kids_zh_theory_mastered_v1',
    'kids_srs_completed_reports_v20',
    'kids_homework_submissions_v2',
    'kids_bgm_tracks_v3',
    'kids_ui_theme_v20',
    'kids_player_name',
    'kids_coop_player_name',
    'kids_zh_recent_searches_v1',
    'kids_native_voice_settings_v1',
    'v5_offline_queue',
    'v3_srs_items'
  ]) {
    assert.ok(acctSrc.includes(`'${key}'`), `ACCOUNT_SCOPED_KEYS must include ${key}`);
  }
  assert.ok(acctSrc.includes('switchVaultAccountScope(nextAccountId)'));
  assert.ok(acctSrc.includes('runWithVaultSyncSuspended('));
  assert.ok(acctSrc.includes('if (legacy && legacy.accountId && legacy.accountId !== accountId) return;'));
  assert.ok(acctSrc.includes('if (isMinhAnhPlannerAccount(userObj))'), 'Planner updated event must only fire for Minh Anh');
  assert.ok(!acctSrc.includes("'system_bg_config_v1'"), 'Removed system_bg_config_v1 must not remain in ACCOUNT_SCOPED_KEYS');
  const secSrc = fs.readFileSync(path.join(rootDir, 'worker/securityHelpers.js'), 'utf8');
  assert.ok(secSrc.includes("'system_bg_config_v1'"), 'BLOCKED_VAULT_KEYS must block obsolete system_bg_config_v1');

  const vaultSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/userStateVault.js'), 'utf8');
  assert.ok(vaultSrc.includes('const dbName = `${DB_NAME}__${scopeId}`;'), 'IndexedDB must be isolated per account');
  assert.ok(vaultSrc.includes('export function runWithVaultSyncSuspended('));
  assert.ok(vaultSrc.includes('export function switchVaultAccountScope('));
  assert.ok(vaultSrc.includes('storedAcctId !== expectedAcctId'), 'queueUnsyncedLocalKeysForUpload must fail closed on account mismatch');

  const doSrc = fs.readFileSync(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes('isVaultKeyAllowedForUser(key, ownerRow)'), 'DO syncUserVault must validate keys per owner');
  assert.ok(doSrc.includes('isVaultKeyAllowedForUser(r.vault_key, ownerRow)'), 'DO getUserVault must filter keys per owner');
  assert.ok(doSrc.includes("SELECT id FROM user_sessions WHERE id = ? AND user_id = ? AND revoked_at IS NULL"), 'DO webSocketMessage must verify active session');
});

test('Brand-new account partition swap starts completely clean with zero bleed from previous account', async () => {
  const prevLS = globalThis.localStorage;
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  const prevBC = globalThis.BroadcastChannel;
  const origSetInterval = globalThis.setInterval;
  const origSetTimeout = globalThis.setTimeout;
  const createdIntervals = [];
  const createdTimeouts = [];
  globalThis.BroadcastChannel = undefined;
  globalThis.setInterval = (...args) => {
    const id = origSetInterval(...args);
    createdIntervals.push(id);
    id?.unref?.();
    return id;
  };
  globalThis.setTimeout = (...args) => {
    const id = origSetTimeout(...args);
    createdTimeouts.push(id);
    id?.unref?.();
    return id;
  };
  const store = new Map();
  const mockLS = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(String(k), String(v)),
    removeItem: (k) => store.delete(String(k)),
    clear: () => store.clear(),
    key: (i) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; }
  };
  globalThis.localStorage = mockLS;
  globalThis.document = {
    visibilityState: 'hidden',
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  globalThis.window = {
    localStorage: mockLS,
    Storage: { prototype: { setItem: function () {}, removeItem: function () {} } },
    location: { protocol: 'http:', host: '127.0.0.1', href: 'http://127.0.0.1/' },
    dispatchEvent: () => {},
    addEventListener: () => {},
    removeEventListener: () => {}
  };

  try {
    const { activateAccountPartition, clearWorkingSetKeys } = await import('../client/src/services/accountSessionEngine.js');
    const { runWithVaultSyncSuspended, switchVaultAccountScope } = await import('../client/src/services/userStateVault.js');

    const userA = { id: 'usr_a', username: 'alice_iso', displayName: 'Alice', email: 'alice@test.local', role: 'student', stars: 0 };
    const userB = { id: 'usr_b', username: 'bob_iso', displayName: 'Bob', email: 'bob@test.local', role: 'student', stars: 0 };

    activateAccountPartition('alice_iso', userA);
    store.set('kids_stars_2000', '777');
    store.set('kids_video_watched_v1', '["vid_1","vid_2"]');
    store.set('kids_video_study_docs_v1', '[{"id":"doc_a"}]');
    store.set('kids_en_theory_mastered_v1', '["tense_1"]');
    store.set('kids_zh_theory_mastered_v1', '["tone_1"]');
    store.set('kids_player_name', 'AlicePro');
    store.set('kids_daily_streak_v1', JSON.stringify({ accountId: 'acct_alice_test.local', count: 9, activeDates: ['2026-12-20', '2026-12-21', '2026-12-22'] }));

    // Switch to brand-new Bob
    const swapB = activateAccountPartition('bob_iso', userB);
    assert.equal(swapB.isNewAccount, true);
    assert.equal(store.get('kids_stars_2000'), '0', 'New student must start at 0 stars, not bleed Alice 777');
    assert.equal(store.get('kids_video_watched_v1'), undefined, 'Alice watched videos must not bleed into Bob');
    assert.equal(store.get('kids_video_study_docs_v1'), undefined, 'Alice video docs must not bleed into Bob');
    assert.equal(store.get('kids_en_theory_mastered_v1'), undefined, 'Alice EN theory must not bleed into Bob');
    assert.equal(store.get('kids_zh_theory_mastered_v1'), undefined, 'Alice ZH theory must not bleed into Bob');
    assert.equal(store.get('kids_player_name'), undefined, 'Alice player name must not bleed into Bob');

    const bobStreak = JSON.parse(store.get('kids_daily_streak_v1'));
    assert.equal(bobStreak.count, 1, 'Bob must start fresh at streak 1 today, not inherit Alice 9-day streak');

    // Switch back to Alice -> 100% of Alice data is intact!
    const swapA = activateAccountPartition('alice_iso', userA);
    assert.equal(swapA.isNewAccount, false);
    assert.equal(store.get('kids_stars_2000'), '777');
    assert.equal(store.get('kids_video_watched_v1'), '["vid_1","vid_2"]');
    assert.equal(store.get('kids_player_name'), 'AlicePro');

    // Simulate logout cleanup
    runWithVaultSyncSuspended(() => clearWorkingSetKeys());
    switchVaultAccountScope(null);
    assert.equal(store.get('kids_stars_2000'), undefined);
    assert.equal(store.get('kids_video_watched_v1'), undefined);
  } finally {
    createdIntervals.forEach((id) => clearInterval(id));
    createdTimeouts.forEach((id) => clearTimeout(id));
    globalThis.setInterval = origSetInterval;
    globalThis.setTimeout = origSetTimeout;
    if (prevBC === undefined) delete globalThis.BroadcastChannel;
    else globalThis.BroadcastChannel = prevBC;
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});
