import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return { shortCircuit: true, url: 'mock://cloudflare-workers-v105' };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'mock://cloudflare-workers-v105') {
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'
      };
    }
    return nextLoad(url, context);
  }
});

const workerMod = await import('../worker/index.js');
const worker = workerMod.default;
const { SystemAdminDO } = await import('../worker/systemAdminDO.js');

const ROOT = path.resolve('.');
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createInstrumentedDO(mockWebSockets = []) {
  const db = new DatabaseSync(':memory:');
  const sqlCounts = {
    sessionLastSeenUpdates: 0,
    transactions: 0,
    totalExecs: 0
  };
  const sqlAdapter = {
    exec(query, ...params) {
      sqlCounts.totalExecs += 1;
      const trimmed = query.trim();
      if (/^UPDATE\s+user_sessions\s+SET\s+last_seen_at/i.test(trimmed)) {
        sqlCounts.sessionLastSeenUpdates += 1;
      }
      const stmt = db.prepare(trimmed);
      if (/^(SELECT|PRAGMA|WITH)/i.test(trimmed)) {
        const rows = stmt.all(...params);
        return { toArray: () => rows, one: () => rows[0] };
      }
      if (/CREATE\s+TABLE|CREATE\s+INDEX/i.test(trimmed) && params.length === 0) {
        db.exec(trimmed);
        return { toArray: () => [], one: () => undefined };
      }
      stmt.run(...params);
      return { toArray: () => [], one: () => undefined };
    }
  };
  let bootPromise = Promise.resolve();
  const ctx = {
    storage: {
      sql: sqlAdapter,
      transactionSync(fn) {
        sqlCounts.transactions += 1;
        db.exec('BEGIN');
        try {
          const out = fn();
          db.exec('COMMIT');
          return out;
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
      },
      getAlarm: async () => null,
      setAlarm: async () => {}
    },
    blockConcurrencyWhile(fn) {
      bootPromise = Promise.resolve().then(fn);
      return bootPromise;
    },
    getWebSockets: () => mockWebSockets,
    setWebSocketAutoResponse: () => {}
  };
  const doInstance = new SystemAdminDO(ctx, { ADMIN_BOOTSTRAP_PASSWORD: 'LoadTestAdmin!2026#99' });
  return { doInstance, db, sqlCounts, ready: () => bootPromise };
}

test('2,000-User Burst Stress: Worker coalesces /public/bootstrap?rev=, /zoom/rooms/active, /community-chat/messages & /me', async () => {
  const rpcCounts = {
    getPublicBootstrap: 0,
    listActiveZoomClassrooms: 0,
    listCommunityChatMessages: 0,
    verifyToken: 0
  };

  const studentUser = {
    id: 'usr_student_1',
    username: 'student_01',
    displayName: 'Học Viên 01',
    role: 'student',
    mustChangePassword: false
  };
  const mutedStudentUser = {
    id: 'usr_muted_9',
    username: 'student_muted',
    displayName: 'Học Viên Bị Khóa Chat',
    role: 'student',
    mustChangePassword: false
  };
  const hostUser = {
    id: 'usr_teacher_1',
    username: 'teacher_01',
    displayName: 'Cô Giáo Lan',
    role: 'teacher',
    mustChangePassword: false
  };

  const fakeAdminStub = {
    async getPublicBootstrap() {
      rpcCounts.getPublicBootstrap += 1;
      await new Promise((r) => setTimeout(r, 8));
      return {
        ok: true,
        revision: 42,
        systemConfig: { appName: 'KIDS ACADEMY PRO' },
        moduleControls: [],
        featureFlags: []
      };
    },
    async verifyToken(token) {
      rpcCounts.verifyToken += 1;
      await new Promise((r) => setTimeout(r, 3));
      if (token === 'jwt_student_token_00000001') return studentUser;
      if (token === 'jwt_muted_token_0000000009') return mutedStudentUser;
      if (token === 'jwt_teacher_token_00000001') return hostUser;
      return null;
    },
    async listActiveZoomClassrooms(u) {
      rpcCounts.listActiveZoomClassrooms += 1;
      await new Promise((r) => setTimeout(r, 6));
      const isHost = u?.role === 'teacher' || u?.role === 'admin';
      return {
        ok: true,
        canHost: isHost,
        rooms: [
          {
            roomCode: 'ZOOM-2000',
            title: 'Lớp Học 2.000 Học Viên',
            status: 'live',
            hasPasscode: true,
            ...(isHost ? { passcode: 'SECRET99' } : {})
          }
        ]
      };
    },
    async listCommunityChatMessages({ channel, limit }) {
      rpcCounts.listCommunityChatMessages += 1;
      await new Promise((r) => setTimeout(r, 6));
      return {
        ok: true,
        channel,
        chatEnabled: true,
        slowModeSec: 2,
        announcement: 'Chào 2.000 bạn!',
        onlineUsersCount: 2000,
        muteInfo: null,
        activeMutesMap: {
          usr_muted_9: {
            mutedUntil: new Date(Date.now() + 600_000).toISOString(),
            reason: 'Spam test'
          }
        },
        pinnedMessages: [],
        messages: [{ id: 'msg_1', channel, text: 'Xin chào cả học viện!' }].slice(0, limit)
      };
    }
  };

  const mockEnv = {
    SYSTEM_ADMIN: { getByName: () => fakeAdminStub },
    ASSETS: { fetch: async () => new Response('ok', { status: 200 }) }
  };
  const mockCtx = { waitUntil: () => {} };

  // 1) 2,000 simultaneous WS-triggered bootstrap?rev=42 refreshes must collapse into 1 DO RPC!
  const t0 = Date.now();
  const bootResponses = await Promise.all(
    Array.from({ length: 2000 }, () =>
      worker.fetch(new Request('https://kids.example/api/v1/public/bootstrap?rev=42'), mockEnv, mockCtx)
    )
  );
  const bootMs = Date.now() - t0;
  assert.equal(rpcCounts.getPublicBootstrap, 1, '2,000 simultaneous ?rev=42 bootstrap requests must trigger exactly 1 DO RPC');
  assert.equal(bootResponses.every((r) => r.status === 200), true);
  assert.ok(
    (bootResponses[0].headers.get('Cache-Control') || '').includes('public, max-age='),
    'Revision-pinned bootstrap without fresh=1 must be CDN-cacheable (not no-store)'
  );
  assert.ok(bootMs < 4000, `2,000 coalesced bootstrap requests must complete smoothly (took ${bootMs}ms)`);

  // 2) 2,000 simultaneous /api/v1/me bursts coalesce through verifyTokenCached (NOT hitting DO 2,000 times)
  const meResponses = await Promise.all(
    Array.from({ length: 2000 }, (_, i) => {
      const tok = i % 200 === 0 ? 'jwt_teacher_token_00000001' : 'jwt_student_token_00000001';
      return worker.fetch(
        new Request('https://kids.example/api/v1/me', { headers: { Authorization: `Bearer ${tok}` } }),
        mockEnv,
        mockCtx
      );
    })
  );
  assert.equal(meResponses.every((r) => r.status === 200), true);
  assert.equal(rpcCounts.verifyToken, 2, '2,000 concurrent /me requests across 2 tokens must invoke DO verifyToken only twice');

  // 3) 2,000 simultaneous /api/v1/zoom/rooms/active requests (1,990 students + 10 hosts) => <=2 DO RPCs & zero passcode leak!
  const zoomResponses = await Promise.all(
    Array.from({ length: 2000 }, (_, i) => {
      const tok = i < 10 ? 'jwt_teacher_token_00000001' : 'jwt_student_token_00000001';
      return worker.fetch(
        new Request('https://kids.example/api/v1/zoom/rooms/active', { headers: { Authorization: `Bearer ${tok}` } }),
        mockEnv,
        mockCtx
      );
    })
  );
  assert.equal(rpcCounts.listActiveZoomClassrooms, 2, '2,000 Zoom room polls must coalesce to 1 student + 1 host DO RPC');
  const hostZoomJson = await zoomResponses[0].json();
  const studentZoomJson = await zoomResponses[15].json();
  assert.equal(hostZoomJson.rooms[0].passcode, 'SECRET99', 'Host must still see room passcode');
  assert.equal(studentZoomJson.rooms[0].passcode, undefined, 'Students MUST NEVER receive host passcode');

  // 4) 2,000 simultaneous /api/v1/community-chat/messages requests => 1 DO RPC, personalized per-user muteInfo!
  const chatResponses = await Promise.all(
    Array.from({ length: 2000 }, (_, i) => {
      const tok = i === 0 ? 'jwt_muted_token_0000000009' : 'jwt_student_token_00000001';
      return worker.fetch(
        new Request('https://kids.example/api/v1/community-chat/messages?channel=general&limit=60', {
          headers: { Authorization: `Bearer ${tok}` }
        }),
        mockEnv,
        mockCtx
      );
    })
  );
  assert.equal(rpcCounts.listCommunityChatMessages, 1, '2,000 concurrent chat list loads must trigger exactly 1 DO RPC');
  const mutedChatJson = await chatResponses[0].json();
  const normalChatJson = await chatResponses[1].json();
  assert.equal(mutedChatJson.muteInfo?.reason, 'Spam test', 'Muted user must still receive personalized muteInfo');
  assert.equal(normalChatJson.muteInfo, null, 'Unmuted user must receive null muteInfo');
  assert.equal(normalChatJson.activeMutesMap, undefined, 'Internal activeMutesMap must be stripped before sending to clients');
});

test('SystemAdminDO 2,000-User Hardening: batched last_seen_at writes, atomic syncUserVault, LRU scenario cache & 2,000-WS fan-out', async () => {
  // Build 2,000 simulated live WebSockets (including 5 broken sockets that must be auto-pruned)
  const sentPayloads = [];
  let closedCount = 0;
  let deserializedCalls = 0;
  const sockets = Array.from({ length: 2000 }, (_, idx) => ({
    deserializeAttachment() {
      deserializedCalls += 1;
      return { userId: `u_${idx % 1500}`, clientId: `c_${idx}`, sessionId: `s_${idx}` };
    },
    send(payload) {
      if (idx < 5) throw new Error('Broken pipe');
      if (idx === 5) sentPayloads.push(payload);
    },
    close() {
      closedCount += 1;
    }
  }));

  const { doInstance, db, sqlCounts, ready } = createInstrumentedDO(sockets);
  await ready();

  // 1) Broadcast to 2,000 WebSockets: fast, serializes once, prunes 5 broken sockets cleanly
  const bStart = Date.now();
  const delivered = doInstance._broadcastAllWebSockets({ type: 'system_config_updated', revision: 99 });
  const bMs = Date.now() - bStart;
  assert.equal(delivered, 1995, 'Must deliver to all 1,995 healthy sockets');
  assert.equal(closedCount, 5, 'Must auto-prune all 5 dead/throwing sockets');
  assert.equal(sentPayloads.length, 1);
  assert.ok(bMs < 500, `2,000-socket broadcast must stay ultra-fast (took ${bMs}ms)`);

  // 2) _countOnlineUniqueUsers() must cache for 5s so consecutive chat events do NOT re-scan 2,000 sockets!
  deserializedCalls = 0;
  const c1 = doInstance._countOnlineUniqueUsers();
  const c2 = doInstance._countOnlineUniqueUsers();
  const c3 = doInstance._countOnlineUniqueUsers();
  assert.equal(c1, 1500);
  assert.equal(c2, 1500);
  assert.equal(c3, 1500);
  assert.equal(deserializedCalls, 2000, 'Second & third online count calls within 5s must use RAM cache (0 extra socket scans)');

  // 3) verifyToken() must batch last_seen_at writes in RAM instead of writing SQLite on every call!
  const loginRes = await doInstance.login(
    { username: 'bao_nguyen', password: 'LoadTestAdmin!2026#99', deviceId: 'dev_load_1' },
    { deviceId: 'dev_load_1' }
  );
  assert.equal(loginRes.ok, true);
  // Age last_seen_at by 10 minutes so verifyToken triggers last_seen tracking
  db.prepare('UPDATE user_sessions SET last_seen_at = ? WHERE id = ?').run(
    new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    loginRes.session.id
  );
  sqlCounts.sessionLastSeenUpdates = 0;
  const verified = await doInstance.verifyToken(loginRes.token);
  assert.ok(verified && verified.id);
  assert.equal(sqlCounts.sessionLastSeenUpdates, 0, 'verifyToken must queue last_seen_at in RAM, NOT execute immediate SQLite UPDATE');
  const flushed = doInstance._flushPendingSessionLastSeen(true);
  assert.equal(flushed, 1, 'Flushing pending last_seen_at queue must write cleanly in batch');
  assert.equal(sqlCounts.sessionLastSeenUpdates, 1);

  // 4) syncUserVault() wraps multi-key upserts in a single atomic SQLite transaction
  const txBefore = sqlCounts.transactions;
  const changes = Array.from({ length: 40 }, (_, k) => ({
    key: `kids_perf_key_${k}`,
    value: JSON.stringify({ n: k }),
    updatedAt: Date.now()
  }));
  const syncRes = await doInstance.syncUserVault(loginRes.user.id, changes, 'client_perf');
  assert.equal(syncRes.applied, 40);
  assert.equal(sqlCounts.transactions, txBefore + 1, '40 vault key upserts must commit inside 1 atomic transactionSync');

  // 5) Scenario detail LRU cache & zero-write Zoom room list
  const s1 = doInstance.getDailyScenarioById('scn_0001', loginRes.user.id);
  assert.equal(s1.ok, true);
  assert.ok(doInstance._scenarioDetailCache.has('scn_0001'), 'Scenario detail must populate in-DO LRU cache');
  const z1 = doInstance.listActiveZoomClassrooms(loginRes.user);
  assert.equal(z1.ok, true);
  assert.ok(doInstance._lastZoomPruneAt > 0, 'Zoom room prune timestamp must throttle redundant UPDATEs on reads');
});

test('Client Anti-Stampede, Burst Smoothing, Git Safety & v105 Service Worker Invariants', () => {
  const vaultSrc = readText('client/src/services/userStateVault.js');
  assert.ok(vaultSrc.includes('scheduleHttpBootPullFallback') && vaultSrc.includes('cancelHttpBootPullFallback'),
    'userStateVault must avoid duplicate HTTP + WS vault pull on boot');

  const liveCfgSrc = readText('client/src/services/liveSystemConfig.js');
  assert.ok(
    /if\s*\(isWsBroadcast\)\s*\{[\s\S]*refreshLiveSystemSnapshot\(false,\s*rev\)/.test(liveCfgSrc),
    'WS config broadcast must use Edge-cacheable refreshLiveSystemSnapshot(false, rev) without fresh=1 stampede'
  );

  const zoomCtxSrc = readText('client/src/contexts/ZoomClassroomContext.jsx');
  assert.ok(!zoomCtxSrc.includes('}, 30000);'), 'ZoomClassroomContext must not poll every 30s for 2,000 users');
  assert.ok(zoomCtxSrc.includes('180000 + Math.floor(Math.random()'), 'ZoomClassroomContext must use jittered 180s fallback poll');

  const updSrc = readText('client/src/services/appUpdateService.js');
  assert.ok(updSrc.includes("const metaUrl = force ? `/build-meta.json?_t=${now}` : '/build-meta.json'"),
    'Silent background update checks must share Edge CDN /build-meta.json without ?_t= cache-buster');

  const chatSrc = readText('client/src/components/CommunityChatModal.jsx');
  assert.ok(chatSrc.includes('incomingQueueRef') && chatSrc.includes('lastSoundAtRef'),
    'CommunityChatModal must micro-batch incoming WS chat bursts and throttle notification sounds');
  assert.ok(!/pin_message[\s\S]{0,120}loadMessages\(channel\)/.test(chatSrc),
    'pin_message WS event must update local state directly instead of firing 2,000 HTTP loadMessages() calls');

  const bridgeSrc = readText('client/src/services/broadcastHubBridge.js');
  assert.ok(bridgeSrc.includes('lastTickerDispatchAt') && bridgeSrc.includes('2500'),
    'broadcastHubBridge must throttle top marquee ticker dispatches during chat bursts');

  const swSrc = readText('client/public/sw.js');
  assert.ok(swSrc.includes("CACHE_VERSION = 'v115'"), 'sw.js must be bumped to CACHE_VERSION v105');

  const gitignoreSrc = readText('.gitignore');
  assert.ok(gitignoreSrc.includes('marketing/*.mp4'), '.gitignore must exclude large >100MB marketing/*.mp4 files');

  const wranglerSrc = readText('wrangler.toml');
  assert.ok(wranglerSrc.includes('head_sampling_rate = 0.2'), 'wrangler.toml must sample 20% to reduce high-load logging overhead');

  // Verify ZERO active backdrop-filter: blur(...) across all stylesheets (ignore comments & explicit 'none')
  const stylesDir = path.join(ROOT, 'client/src/styles');
  for (const file of fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(stylesDir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/backdrop-filter\s*:(?!\s*none\b)/i.test(css), `${file} must contain ZERO active backdrop-filter blur`);
  }
});
