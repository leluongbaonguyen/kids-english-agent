import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

// Minimal in-memory mock for `cloudflare:workers` so we can execute the REAL SystemAdminDO class against SQLite
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers') {
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'
      };
    }
    return nextLoad(url, context);
  }
});

const { SystemAdminDO } = await import('../worker/systemAdminDO.js');

function createMockDO(adminPassword = 'WorkerAdmin!2026#99', existingDb = null, extraEnv = {}) {
  const db = existingDb || new DatabaseSync(':memory:');
  const sockets = [];
  let bootPromise = Promise.resolve();

  const sql = {
    exec(query, ...params) {
      const trimmed = String(query || '').trim();
      const isSelect = /^(SELECT|PRAGMA)/i.test(trimmed);
      if (params.length === 0 && !isSelect && trimmed.includes(';')) {
        db.exec(trimmed);
        return { toArray: () => [], one: () => undefined };
      }
      const stmt = db.prepare(trimmed);
      if (isSelect) {
        const rows = stmt.all(...params);
        return { toArray: () => rows, one: () => rows[0] };
      }
      stmt.run(...params);
      return { toArray: () => [], one: () => undefined };
    }
  };

  const ctx = {
    storage: { sql, setAlarm: async () => {}, getAlarm: async () => null },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve(fn());
      return bootPromise;
    },
    getWebSockets: () => sockets
  };

  const makeMockSocket = (attachment) => {
    const sent = [];
    const closed = [];
    const ws = {
      sent,
      closed,
      deserializeAttachment: () => attachment,
      send: (msg) => sent.push(JSON.parse(msg)),
      close: (code, reason) => closed.push({ code, reason })
    };
    sockets.push(ws);
    return ws;
  };

  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: adminPassword, ...extraEnv });
  return { doInstance, ready: () => bootPromise, makeMockSocket, db };
}

test('SystemAdminDO: bootstrap, disabled self-register, admin provisioning, 5-device cap, WS kick, lockout & vault edit', async () => {
  const ADMIN_PASS = 'WorkerAdmin!2026#99';
  const { doInstance, ready, makeMockSocket } = createMockDO(ADMIN_PASS);
  await ready();

  // 1. Fresh DB only contains 1 admin user, no demo accounts, no password leaks in snapshot/backup
  const snap0 = doInstance.getAdminFullSnapshot();
  assert.equal(snap0.users.length, 1);
  assert.equal(snap0.users[0].username, 'bao_nguyen');
  const snapRaw = JSON.stringify(snap0);
  assert.ok(!snapRaw.includes(ADMIN_PASS));
  assert.ok(!snapRaw.includes('password_hash'));
  assert.ok(!snapRaw.includes('pbkdf2$'));
  assert.equal(snap0.users[0].pinCode, undefined);

  // 2. Public self-registration is strictly disabled
  const reg = await doInstance.register();
  assert.equal(reg.ok, false);
  assert.equal(reg.status, 403);
  assert.equal(reg.code, 'SELF_REGISTRATION_DISABLED');

  // 3. Cannot delete or demote last active Super Admin
  const delAdmin = doInstance.softDeleteEntity('USER', 'usr_03', 'Super Admin');
  assert.equal(delAdmin.ok, false);

  // 4. Admin creates student with auto-generated temp password (shown ONCE)
  const created = await doInstance.saveUser({
    username: 'hocvien_01',
    displayName: 'Nguyễn Minh An',
    email: 'an@kidsenglish.edu.vn',
    role: 'student',
    className: '3A',
    pinCode: '9876',
    maxDevices: 5
  }, 'Super Admin');
  assert.equal(created.ok, true);
  assert.equal(created.user.mustChangePassword, true);
  assert.equal(created.user.pinCode, undefined);
  assert.equal(created.user.pinCodeMasked, '••••');
  const tempPass = created.oneTimeTemporaryPassword;
  assert.ok(tempPass && tempPass.length >= 10);

  // Backup and export must NEVER leak tempPass, password_hash, or plaintext PIN
  const backupRaw = JSON.stringify(doInstance.exportBackup());
  assert.ok(!backupRaw.includes(tempPass));
  assert.ok(!backupRaw.includes('9876'));
  assert.ok(!backupRaw.includes('pbkdf2$'));
  assert.ok(!backupRaw.includes('_internal_hmac_secret'));

  // 5. Bulk create handles both valid rows and duplicate usernames
  const bulk = await doInstance.adminBulkCreateUsers([
    { username: 'hocvien_02', displayName: 'Trần Bình' },
    { username: 'hocvien_01', displayName: 'Trùng Username' }
  ], 'Super Admin');
  assert.equal(bulk.createdCount, 1);
  assert.equal(bulk.failedCount, 1);

  // 6. Strict 5-device cap + same-device reuse
  const logins = [];
  for (let i = 1; i <= 5; i += 1) {
    const res = await doInstance.login(
      { username: 'hocvien_01', password: tempPass, deviceId: `d_${i}`, deviceName: `Device ${i}` },
      { ip: `10.0.0.${i}`, country: 'VN', userAgent: 'Chrome Windows' }
    );
    assert.equal(res.ok, true, `Login ${i} failed`);
    assert.equal(res.activeDevicesCount, i);
    logins.push(res);
  }

  // Same device d_2 reuses slot
  const d2OldWs = makeMockSocket({ userId: created.user.id, clientId: 'c2', sessionId: logins[1].session.id });
  const d2Relogin = await doInstance.login({ username: 'hocvien_01', password: tempPass, deviceId: 'd_2' });
  assert.equal(d2Relogin.ok, true);
  assert.equal(d2Relogin.activeDevicesCount, 5);
  assert.equal(d2OldWs.closed[0]?.code, 4001);
  assert.equal(await doInstance.verifyToken(logins[1].token), null);
  logins[1] = d2Relogin;

  // 6th device rejected with 409 MAX_DEVICES_REACHED
  const d6 = await doInstance.login({ username: 'hocvien_01', password: tempPass, deviceId: 'd_6', deviceName: 'Device 6' });
  assert.equal(d6.ok, false);
  assert.equal(d6.status, 409);
  assert.equal(d6.code, 'MAX_DEVICES_REACHED');
  assert.equal(d6.data.activeDevices.length, 5);

  // 7. First-login password change keeps current device & kicks all 4 other devices via WS 4001
  const wsDev1 = makeMockSocket({ userId: created.user.id, clientId: 'c1', sessionId: logins[0].session.id });
  const wsDev3 = makeMockSocket({ userId: created.user.id, clientId: 'c3', sessionId: logins[2].session.id });
  const newPass = 'AnNewSecret!2026';
  const chg = await doInstance.changePassword(
    created.user.id,
    { currentPassword: tempPass, newPassword: newPass, revokeOtherSessions: true },
    logins[0].session.id
  );
  assert.equal(chg.ok, true);
  assert.equal(chg.user.mustChangePassword, false);
  assert.equal(chg.revokedOthersCount, 4);
  assert.equal(wsDev1.closed.length, 0, 'Current device WS stays open');
  assert.equal(wsDev3.closed[0]?.code, 4001, 'Other device WS closed immediately');
  assert.equal(await doInstance.verifyToken(logins[2].token), null);
  assert.ok(await doInstance.verifyToken(chg.token));

  // 8. Admin updates student Vault directly & broadcasts vault_delta live
  const vaultRes = await doInstance.adminUpdateUserVault(created.user.id, [
    { key: 'kids_earned_stars_2000', value: '777', deleted: false }
  ], 'Super Admin');
  assert.equal(vaultRes.applied, 1);
  assert.ok(wsDev1.sent.some((m) => m.type === 'vault_delta' && m.entries[0].key === 'kids_earned_stars_2000'));

  const detail = await doInstance.adminGetUserDetail(created.user.id);
  assert.equal(detail.ok, true);
  assert.ok(detail.vaultEntries.some((e) => e.key === 'kids_earned_stars_2000' && e.value === '777'));
  assert.ok(!JSON.stringify(detail).includes(newPass));

  // 9. Brute-force lockout after 7 failed logins + admin unlock
  const targetUser = 'hocvien_02';
  for (let i = 1; i <= 6; i += 1) {
    const f = await doInstance.login({ username: targetUser, password: 'wrong' });
    assert.equal(f.status, 401);
  }
  const locked = await doInstance.login({ username: targetUser, password: 'wrong' });
  assert.equal(locked.status, 423);
  assert.equal(locked.code, 'ACCOUNT_LOCKED');

  const hv2Id = bulk.created[0].user.id;
  const hv2Pass = bulk.created[0].oneTimeTemporaryPassword;
  assert.equal((await doInstance.login({ username: targetUser, password: hv2Pass })).status, 423);
  doInstance.adminUnlockUser(hv2Id, 'Super Admin');
  assert.equal((await doInstance.login({ username: targetUser, password: hv2Pass })).ok, true);

  // 10. Admin revoke session kills WS 4001 & token immediately
  const rev = doInstance.adminRevokeSession(logins[0].session.id, 'Super Admin');
  assert.equal(rev.ok, true);
  assert.equal(wsDev1.closed[0]?.code, 4001);
  assert.equal(await doInstance.verifyToken(chg.token), null);

  // 11. Admin reset password returns new temp pass & forces mustChangePassword
  const reset = await doInstance.adminResetUserPassword(created.user.id, { mustChangePassword: true }, 'Super Admin');
  assert.equal(reset.ok, true);
  assert.equal(reset.user.mustChangePassword, true);
  assert.notEqual(reset.oneTimeTemporaryPassword, newPass);
});

test('SystemAdminDO: admin first-login forced password change & one-time secret-rotation recovery', async () => {
  const SEED_PASS = 'InitAdmin!2026#01';
  const { doInstance: do1, ready: r1, db } = createMockDO(SEED_PASS);
  await r1();

  // 1. Fresh DB enforces mustChangePassword = true for Super Admin & never leaks secret or fingerprint
  const snap = do1.getAdminFullSnapshot();
  assert.equal(snap.users[0].username, 'bao_nguyen');
  assert.equal(snap.users[0].mustChangePassword, true);
  const backupRaw = JSON.stringify(do1.exportBackup());
  assert.ok(!backupRaw.includes(SEED_PASS));
  assert.ok(!backupRaw.includes('_internal_admin_bootstrap_fp'));

  // 2. Admin logs in with bootstrap password -> mustChangePassword = true -> changes password
  const login1 = await do1.login({ username: 'bao_nguyen', password: SEED_PASS, deviceId: 'adm_d1' });
  assert.equal(login1.ok, true);
  assert.equal(login1.user.mustChangePassword, true);

  const CUSTOM_PASS = 'MyPrivateAdmin!2026#99';
  const chg = await do1.changePassword(
    login1.user.id,
    { currentPassword: SEED_PASS, newPassword: CUSTOM_PASS, revokeOtherSessions: true },
    login1.session.id
  );
  assert.equal(chg.ok, true);
  assert.equal(chg.user.mustChangePassword, false);
  assert.equal((await do1.login({ username: 'bao_nguyen', password: SEED_PASS, deviceId: 'adm_d2' })).ok, false);
  assert.equal((await do1.login({ username: 'bao_nguyen', password: CUSTOM_PASS, deviceId: 'adm_d2' })).ok, true);

  // 3. Restarting DO with the SAME secret MUST preserve admin's custom password (no overwrite loop!)
  const { doInstance: do2, ready: r2 } = createMockDO(SEED_PASS, db);
  await r2();
  const stillCustom = await do2.login({ username: 'bao_nguyen', password: CUSTOM_PASS, deviceId: 'adm_d1' });
  assert.equal(stillCustom.ok, true);
  assert.equal(stillCustom.user.mustChangePassword, false);
  assert.equal((await do2.login({ username: 'bao_nguyen', password: SEED_PASS, deviceId: 'adm_d3' })).ok, false);

  // 4. Restarting DO with a NEW secret resets admin password, forces first-login change, revokes old session
  const ROTATED_PASS = 'RotatedAdmin!2026#77';
  const { doInstance: do3, ready: r3 } = createMockDO(ROTATED_PASS, db);
  await r3();
  assert.equal(await do3.verifyToken(stillCustom.token), null);
  assert.equal((await do3.login({ username: 'bao_nguyen', password: CUSTOM_PASS, deviceId: 'adm_d1' })).ok, false);
  const loginRotated = await do3.login({ username: 'bao_nguyen', password: ROTATED_PASS, deviceId: 'adm_d1' });
  assert.equal(loginRotated.ok, true);
  assert.equal(loginRotated.user.mustChangePassword, true);

  // Change again, then verify ADMIN_BOOTSTRAP_RESET_NONCE triggers reset even with same secret
  const chg2 = await do3.changePassword(
    loginRotated.user.id,
    { currentPassword: ROTATED_PASS, newPassword: CUSTOM_PASS },
    loginRotated.session.id
  );
  assert.equal(chg2.ok, true);
  const { doInstance: do4, ready: r4 } = createMockDO(ROTATED_PASS, db, { ADMIN_BOOTSTRAP_RESET_NONCE: 'reset-2' });
  await r4();
  const loginNonce = await do4.login({ username: 'bao_nguyen', password: ROTATED_PASS, deviceId: 'adm_d1' });
  assert.equal(loginNonce.ok, true);
  assert.equal(loginNonce.user.mustChangePassword, true);
});

test('SystemAdminDO: live Admin controls (20 motifs, 20 backdrops, modules, arena, community chat & logic audit) persist and invalidate bootstrap immediately', async () => {
  const { doInstance, ready } = createMockDO('AdminControlTest!2026');
  await ready();

  const beforeBoot = doInstance.getPublicBootstrap();
  const rev0 = beforeBoot.revision;

  // 1. Update motif, backdrop, announcement & community chat controls
  const cfgRes = doInstance.updateGlobalConfig(
    {
      layoutMotifId: 'celestial_jade_dragon',
      kawaiiBackdropId: 'starlight_unicorn_nebula',
      announcementEnabled: true,
      announcementText: 'Chào mừng bộ 20 Siêu Linh Vật Huyền Bí & Nền Sáng Dịu!',
      communityChatEnabled: true,
      communityChatSlowModeSec: 5
    },
    'Super Admin'
  );
  assert.equal(cfgRes.ok, true);
  assert.ok(cfgRes.revision > rev0);

  const afterCfgBoot = doInstance.getPublicBootstrap();
  assert.equal(afterCfgBoot.revision, cfgRes.revision);
  assert.equal(afterCfgBoot.systemConfig.layoutMotifId, 'celestial_jade_dragon');
  assert.equal(afterCfgBoot.systemConfig.kawaiiBackdropId, 'starlight_unicorn_nebula');
  assert.equal(afterCfgBoot.systemConfig.announcementEnabled, true);
  assert.equal(afterCfgBoot.systemConfig.communityChatSlowModeSec, 5);

  // 2. Toggle module switchboard live
  const modRes = doInstance.updateModuleControl('poster', { enabled: false }, 'Super Admin');
  assert.equal(modRes.ok, true);
  const afterModBoot = doInstance.getPublicBootstrap();
  assert.equal(afterModBoot.moduleControls.find((m) => m.moduleKey === 'poster')?.enabled, false);

  // 3. Toggle Arena game & unlock-all live
  const arenaRes = doInstance.updateArenaAdminConfig({ unlockAllArenaStages: true, unlockedMaxTier: 10 }, 'Super Admin');
  assert.equal(arenaRes.ok, true);
  assert.equal(doInstance.getPublicBootstrap().arenaConfig.unlockAllArenaStages, true);

  // 4. Community Chat Admin Broadcast, Pin, Mute & List Mutes
  const adminUser = doInstance.getAdminFullSnapshot().users[0];
  const createdStudent = await doInstance.saveUser({ username: 'chat_kid', displayName: 'Bé Chat', role: 'student' }, 'Super Admin');
  assert.equal(createdStudent.ok, true);

  const bc = doInstance.postCommunityChatMessage(adminUser, {
    channel: 'general',
    text: 'Thông báo từ Quản Trị Viên!',
    isAdminBroadcast: true,
    pinned: true
  });
  assert.equal(bc.ok, true);
  assert.equal(bc.message.isAdminBroadcast, true);
  assert.equal(bc.message.pinned, true);

  const unpin = doInstance.pinCommunityChatMessage('Super Admin', bc.message.id, false);
  assert.equal(unpin.ok, true);
  assert.equal(unpin.pinned, false);

  const muteRes = doInstance.muteCommunityChatUser('Super Admin', { userId: createdStudent.user.id, minutes: 30, reason: 'Test mute' });
  assert.equal(muteRes.ok, true);
  const mutes = doInstance.listCommunityChatMutes();
  assert.equal(mutes.ok, true);
  assert.equal(mutes.mutes.some((m) => m.userId === createdStudent.user.id), true);

  const blockedPost = doInstance.postCommunityChatMessage(createdStudent.user, { channel: 'general', text: 'Hi' });
  assert.equal(blockedPost.ok, false);
  assert.equal(blockedPost.status, 403);

  const unmuteRes = doInstance.muteCommunityChatUser('Super Admin', { userId: createdStudent.user.id, minutes: 0 });
  assert.equal(unmuteRes.ok, true);

  // 5. Deep System Logic Audit executes cleanly against real telemetry_errors SQLite table!
  const audit = doInstance.runDeepSystemLogicAudit('Super Admin');
  assert.equal(audit.ok, true);
  assert.equal(audit.totalChecks, 6);
  assert.equal(audit.passedCount, 6);
});

test('SystemAdminDO: runDeepAntiLagOptimization prunes stale SQLite clutter, keeps active sessions, persists global ultra_smooth & pushes WS boost', async () => {
  const { doInstance, ready, makeMockSocket } = createMockDO('AntiLagTest!2026');
  await ready();

  const sql = doInstance.ctx.storage.sql;
  const pastIso = new Date(Date.now() - 30 * 86400 * 1000).toISOString();
  const futureIso = new Date(Date.now() + 7 * 86400 * 1000).toISOString();

  // Seed 1 expired session + 1 active session (active MUST survive!)
  sql.exec(
    `INSERT INTO user_sessions (id, user_id, device_id, device_name, created_at, last_seen_at, expires_at)
     VALUES ('sess_expired_1', 'usr_01', 'dev_old', 'Old Phone', ?, ?, ?)`,
    pastIso, pastIso, pastIso
  );
  sql.exec(
    `INSERT INTO user_sessions (id, user_id, device_id, device_name, created_at, last_seen_at, expires_at)
     VALUES ('sess_active_1', 'usr_01', 'dev_live', 'Live Phone', ?, ?, ?)`,
    pastIso, futureIso, futureIso
  );

  // Seed resolved error + open error (open MUST survive!)
  sql.exec(
    `INSERT INTO telemetry_errors (id, error_code, severity, message, status, last_seen_at)
     VALUES ('err_res_1', 'E_OLD', 'P3_LOW', 'Old resolved err', 'resolved', ?)`,
    pastIso
  );
  sql.exec(
    `INSERT INTO telemetry_errors (id, error_code, severity, message, status, last_seen_at)
     VALUES ('err_open_1', 'E_OPEN', 'P2_HIGH', 'Active open err', 'open', ?)`,
    pastIso
  );

  // Seed old push_sent_log, old sync_idempotency, soft-deleted chat msg & expired mute
  sql.exec(`INSERT INTO push_sent_log (sent_key, sent_at) VALUES ('old_push_1', ?)`, pastIso);
  sql.exec(`INSERT INTO sync_idempotency (event_key, owner_id, scope, created_at) VALUES ('old_idem_1', 'usr_01', 'vault', ?)`, pastIso);
  sql.exec(
    `INSERT INTO community_chat_messages (id, channel, user_id, username, display_name, role, text, deleted, created_at)
     VALUES ('msg_del_1', 'general', 'usr_01', 'kid1', 'Bé 1', 'student', 'Deleted', 1, ?)`,
    pastIso
  );
  sql.exec(
    `INSERT INTO community_chat_mutes (user_id, username, display_name, muted_until, reason, muted_by, updated_at)
     VALUES ('usr_muted_old', 'kid2', 'Bé 2', ?, 'old', 'Admin', ?)`,
    pastIso, pastIso
  );

  // Attach mock online WebSocket client to capture realtime push boost
  const wsClient = makeMockSocket({ userId: 'usr_01', sessionId: 'sess_active_1' });

  const res = doInstance.runDeepAntiLagOptimization({ mode: 'ultra_smooth' }, 'Super Admin');
  assert.equal(res.ok, true);
  assert.equal(res.mode, 'ultra_smooth');
  assert.equal(res.motion3dMode, 'eco');
  assert.equal(res.seq, 1);
  assert.equal(res.pragmaOptimized, true);
  assert.equal(res.edgeCachesFlushed, 5);
  assert.equal(res.wsNotifiedClients, 1);
  assert.equal(res.sqlite.prunedSessions, 1);
  assert.equal(res.sqlite.clearedResolvedErrors, 1);
  assert.equal(res.sqlite.prunedPushLogs, 1);
  assert.equal(res.sqlite.prunedIdempotency, 1);
  assert.equal(res.sqlite.prunedDeletedChat, 1);
  assert.equal(res.sqlite.prunedExpiredMutes, 1);
  assert.equal(res.sqlite.totalRecordsCleaned, 6);

  // Active session & open error must remain completely untouched
  assert.equal(sql.exec("SELECT COUNT(*) AS cnt FROM user_sessions WHERE id = 'sess_active_1'").one().cnt, 1);
  assert.equal(sql.exec("SELECT COUNT(*) AS cnt FROM telemetry_errors WHERE id = 'err_open_1'").one().cnt, 1);

  // Realtime WebSocket push payload delivered
  const boostEvent = wsClient.sent.find((p) => p.type === 'system_optimize_boost');
  assert.ok(boostEvent, 'WebSocket client must receive system_optimize_boost event');
  assert.equal(boostEvent.mode, 'ultra_smooth');
  assert.equal(boostEvent.seq, 1);

  // Public bootstrap reflects new anti-lag mode immediately
  const boot = doInstance.getPublicBootstrap();
  assert.equal(boot.systemConfig.performanceOptimizeMode, 'ultra_smooth');
  assert.equal(boot.systemConfig.performanceOptimizeSeq, 1);
  assert.equal(boot.systemConfig.motion3dMode, 'eco');

  // Reverting to standard mode increments seq cleanly
  const resetRes = doInstance.runDeepAntiLagOptimization({ mode: 'standard' }, 'Super Admin');
  assert.equal(resetRes.ok, true);
  assert.equal(resetRes.mode, 'standard');
  assert.equal(resetRes.motion3dMode, 'ultra');
  assert.equal(resetRes.seq, 2);
});
