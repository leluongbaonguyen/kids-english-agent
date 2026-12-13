import { DurableObject } from 'cloudflare:workers';
export { SystemAdminDO } from './systemAdminDO.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      ...CORS_HEADERS,
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    }
  });
}

function extractBearerToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}

async function safeReadBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

/**
 * CoStudyRoomDO — Cloudflare Durable Object (WebSocket Hibernation API)
 * Relays real-time Co-Study & Multiplayer Game messages between 2+ devices
 * across any network (4G/5G, corporate WiFi, symmetric NAT) with edge latency.
 */
export class CoStudyRoomDO extends DurableObject {
  async fetch(request) {
    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }

    const url = new URL(request.url);
    const role = url.searchParams.get('role') || 'guest';
    const clientId = url.searchParams.get('clientId') || crypto.randomUUID();

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role, clientId, joinedAt: Date.now() });

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }

  async webSocketMessage(ws, message) {
    const rawText = typeof message === 'string' ? message : '';
    if (!rawText) return;

    if (rawText === '__PING__') {
      try { ws.send('__PONG__'); } catch {}
      return;
    }

    const peers = this.ctx.getWebSockets();
    for (const peer of peers) {
      if (peer === ws) continue;
      try {
        peer.send(rawText);
      } catch {}
    }
  }

  async webSocketClose(ws) {
    const meta = ws.deserializeAttachment() || {};
    const peers = this.ctx.getWebSockets();
    const notice = JSON.stringify({
      type: 'RELAY_PEER_LEFT',
      clientId: meta.clientId || null,
      role: meta.role || null,
      _msgId: `relay-left-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    });
    for (const peer of peers) {
      if (peer === ws) continue;
      try {
        peer.send(notice);
      } catch {}
    }
  }

  async webSocketError(ws) {
    try { ws.close(1011, 'WebSocket error'); } catch {}
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    // Global CORS preflight for API routes
    if (method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // 1. Room WebSocket Relay endpoint: /ws/room/<ROOM_CODE>
    if (url.pathname.startsWith('/ws/room/')) {
      const roomCode = decodeURIComponent(url.pathname.slice('/ws/room/'.length))
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 32);

      if (!roomCode) {
        return new Response('Invalid room code', { status: 400 });
      }

      const stub = env.CO_STUDY_ROOM.getByName(roomCode);
      return stub.fetch(request);
    }

    // Helper: deterministic primary SystemAdminDO stub
    const getAdminStub = () => env.SYSTEM_ADMIN.getByName('primary-production-system');

    // 2. Public Health & Live System Bootstrap Endpoints
    if (url.pathname === '/api/room-health') {
      return jsonResponse({
        ok: true,
        relay: 'cloudflare-durable-object-ws',
        timestamp: new Date().toISOString()
      });
    }

    if (url.pathname === '/api/ai/health') {
      const cfg = env.SYSTEM_ADMIN ? await getAdminStub().getGlobalSettings() : {};
      return jsonResponse({
        ok: true,
        aiEnabled: cfg.aiEnabled !== false,
        workersAiConfigured: Boolean(env.AI && typeof env.AI.run === 'function'),
        primaryModel: cfg.aiPrimaryModel || '@cf/qwen/qwen3-30b-a3b-fp8',
        fallbackModel: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
        timestamp: new Date().toISOString()
      });
    }

    if (url.pathname === '/api/v1/public/bootstrap' && method === 'GET') {
      try {
        const started = Date.now();
        const data = await getAdminStub().getPublicBootstrap();
        return jsonResponse({ ...data, edgeLatencyMs: Date.now() - started });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Bootstrap failed' }, 500);
      }
    }

    // 2.5 Same-Origin Multi-Mirror Hanzi Stroke Data Proxy (Edge Cached 30 Days — Never Fails on Blocked CDNs!)
    if (url.pathname.startsWith('/api/v1/hanzi-data/') && method === 'GET') {
      const rawChar = decodeURIComponent(url.pathname.slice('/api/v1/hanzi-data/'.length)).trim();
      const ch = Array.from(rawChar)[0] || '';
      if (!ch || !/[\u4e00-\u9fff\u3400-\u4dbf\u2f00-\u2fdf]/.test(ch)) {
        return jsonResponse({ ok: false, error: 'Invalid Hanzi character' }, 400);
      }

      const cache = caches.default;
      const cacheKey = new Request(url.toString(), { method: 'GET' });
      try {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
      } catch {}

      const enc = encodeURIComponent(ch);
      const mirrors = [
        `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`,
        `https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`,
        `https://unpkg.com/hanzi-writer-data@2.0.1/${enc}.json`,
        `https://raw.githubusercontent.com/chanind/hanzi-writer-data/master/data/${enc}.json`
      ];

      for (const upstream of mirrors) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          const upRes = await fetch(upstream, {
            signal: controller.signal,
            headers: { Accept: 'application/json' }
          });
          clearTimeout(timer);
          if (!upRes.ok) continue;
          const text = await upRes.text();
          if (!text || !text.includes('"strokes"')) continue;

          const edgeResp = new Response(text, {
            status: 200,
            headers: {
              ...CORS_HEADERS,
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'public, max-age=2592000, immutable'
            }
          });
          try {
            ctx?.waitUntil?.(cache.put(cacheKey, edgeResp.clone()));
          } catch {}
          return edgeResp;
        } catch {}
      }

      return jsonResponse({ ok: false, error: 'Stroke data unavailable for this character' }, 404);
    }

    // 3. Real Production Authentication Endpoints
    if (url.pathname === '/api/v1/auth/login' && method === 'POST') {
      try {
        const body = await safeReadBody(request);
        const result = await getAdminStub().login(body);
        if (!result.ok) {
          return jsonResponse({ success: false, error: result.error }, result.status || 401);
        }
        return jsonResponse({
          success: true,
          data: { token: result.token, user: result.user }
        });
      } catch (err) {
        return jsonResponse({ success: false, error: err?.message || 'Login failed' }, 500);
      }
    }

    if (url.pathname === '/api/v1/auth/register' && method === 'POST') {
      try {
        const body = await safeReadBody(request);
        const result = await getAdminStub().register(body);
        if (!result.ok) {
          return jsonResponse({ success: false, error: result.error }, result.status || 400);
        }
        return jsonResponse({
          success: true,
          data: { token: result.token, user: result.user }
        }, 201);
      } catch (err) {
        return jsonResponse({ success: false, error: err?.message || 'Register failed' }, 500);
      }
    }

    if (url.pathname === '/api/v1/me' && method === 'GET') {
      try {
        const token = extractBearerToken(request);
        const user = await getAdminStub().verifyToken(token);
        if (!user) {
          return jsonResponse({ success: false, error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' }, 401);
        }
        return jsonResponse({ success: true, data: { user } });
      } catch (err) {
        return jsonResponse({ success: false, error: err?.message || 'Verify failed' }, 500);
      }
    }

    // 4. Learner Progress & Telemetry Endpoints
    if (url.pathname === '/api/v1/kids/progress') {
      const token = extractBearerToken(request);
      const user = await getAdminStub().verifyToken(token);
      if (!user) {
        return jsonResponse({ ok: true, localOnly: true });
      }
      if (method === 'GET') {
        return jsonResponse({
          ok: true,
          data: {
            stars: user.stars,
            streak: user.streak,
            level: user.level,
            unlockedLevels: user.unlockedLevels
          }
        });
      }
      if (method === 'POST') {
        const body = await safeReadBody(request);
        const synced = await getAdminStub().syncUserProgress(user.id, body);
        return jsonResponse({ ok: true, data: synced });
      }
    }

    if (url.pathname === '/api/v1/telemetry/errors' && method === 'POST') {
      try {
        const body = await safeReadBody(request);
        const res = await getAdminStub().ingestClientError(body);
        return jsonResponse(res, 201);
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message }, 500);
      }
    }

    if (
      url.pathname === '/api/analytics/events' ||
      url.pathname === '/api/v1/sync/batch' ||
      url.pathname === '/api/v1/srs/evidence'
    ) {
      return jsonResponse({ ok: true, accepted: true, timestamp: new Date().toISOString() });
    }

    // 4B. Daily Planner & iPhone Push Subscription Endpoints (Cloudflare SQLite Synced)
    if (url.pathname.startsWith('/api/v1/planner')) {
      try {
        const adminStub = getAdminStub();
        const token = extractBearerToken(request);
        const user = token ? await adminStub.verifyToken(token) : null;
        const ownerId = user?.id || 'global';

        if (url.pathname === '/api/v1/planner' && method === 'GET') {
          const data = await adminStub.getDailyPlan(ownerId);
          return jsonResponse(data);
        }
        if (url.pathname === '/api/v1/planner' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          const data = await adminStub.saveDailyPlanItem(ownerId, body);
          return jsonResponse(data);
        }
        if (url.pathname === '/api/v1/planner/batch' && method === 'POST') {
          const body = await safeReadBody(request);
          const data = await adminStub.batchSaveDailyPlan(ownerId, body?.items || [], body?.mode || 'merge');
          return jsonResponse(data);
        }
        if (url.pathname === '/api/v1/planner/toggle' && method === 'POST') {
          const body = await safeReadBody(request);
          const data = await adminStub.toggleDailyPlanComplete(ownerId, body?.id, body?.date);
          return jsonResponse(data);
        }
        if (url.pathname.startsWith('/api/v1/planner/') && method === 'DELETE') {
          const itemId = decodeURIComponent(url.pathname.slice('/api/v1/planner/'.length));
          const data = await adminStub.deleteDailyPlanItem(ownerId, itemId);
          return jsonResponse(data);
        }
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Planner API error' }, 500);
      }
    }

    if (url.pathname === '/api/v1/push/vapid-public-key' && method === 'GET') {
      try {
        const keys = await getAdminStub().getOrCreateVapidKeys();
        return jsonResponse({ ok: true, publicKey: keys.publicKey });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'VAPID key error' }, 500);
      }
    }

    if (url.pathname === '/api/v1/push/test' && method === 'POST') {
      try {
        const adminStub = getAdminStub();
        const token = extractBearerToken(request);
        const user = token ? await adminStub.verifyToken(token) : null;
        const ownerId = user?.id || 'global';
        const body = await safeReadBody(request);
        const res = await adminStub.scheduleTestBackgroundPush(ownerId, body?.delaySec ?? 0);
        return jsonResponse(res, res.ok ? 200 : 400);
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Push test error' }, 500);
      }
    }

    if (url.pathname === '/api/v1/push/subscriptions') {
      try {
        const adminStub = getAdminStub();
        const token = extractBearerToken(request);
        const user = token ? await adminStub.verifyToken(token) : null;
        const ownerId = user?.id || 'global';
        if (method === 'POST') {
          const body = await safeReadBody(request);
          const res = await adminStub.savePushSubscription(ownerId, body);
          return jsonResponse(res, 201);
        }
        if (method === 'GET') {
          const [cnt, realCnt] = await Promise.all([
            adminStub.getPushSubscriptionsCount(),
            adminStub.getRealWebPushCount()
          ]);
          return jsonResponse({ ok: true, subscriptionsCount: cnt, realWebPushCount: realCnt });
        }
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Push subscription error' }, 500);
      }
    }

    // 5. Protected Real Admin Control Plane API (/api/v1/admin/*)
    if (url.pathname.startsWith('/api/v1/admin/')) {
      try {
        const adminStub = getAdminStub();
        const token = extractBearerToken(request);
        const actorUser = await adminStub.verifyToken(token);

        if (!actorUser) {
          return jsonResponse({ ok: false, error: 'Yêu cầu đăng nhập bằng tài khoản Quản Trị Viên hợp lệ (401)' }, 401);
        }
        if (actorUser.role !== 'admin') {
          return jsonResponse({ ok: false, error: 'Tài khoản không có quyền Super Admin (403)' }, 403);
        }

        const actorName = actorUser.displayName || actorUser.username || 'Super Admin';
        const subPath = url.pathname.slice('/api/v1/admin/'.length);

        // Omni-AI Health Auto-Fix
        if (subPath === 'omni/autofix' && method === 'POST') {
          const res = await adminStub.runOmniHealthAutofix(actorName);
          return jsonResponse(res);
        }

        // Full Live Sync
        if (subPath === 'sync/full' && method === 'GET') {
          const started = Date.now();
          const snap = await adminStub.getAdminFullSnapshot();
          return jsonResponse({
            ...snap,
            edgeLatencyMs: Date.now() - started,
            workersAiConfigured: Boolean(env.AI && typeof env.AI.run === 'function'),
            currentAdmin: actorUser
          });
        }

        // Global Config
        if (subPath === 'config' && (method === 'PUT' || method === 'POST')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.updateGlobalConfig(body, actorName));
        }

        // Module Controls
        if (subPath.startsWith('modules/') && (method === 'PUT' || method === 'PATCH')) {
          const moduleKey = decodeURIComponent(subPath.slice('modules/'.length));
          const body = await safeReadBody(request);
          const result = await adminStub.updateModuleControl(moduleKey, body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Users CRUD
        if (subPath === 'users' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          const result = await adminStub.saveUser(body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath.startsWith('users/') && method === 'DELETE') {
          const userId = decodeURIComponent(subPath.slice('users/'.length));
          const result = await adminStub.softDeleteEntity('USER', userId, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Per-Learner or Global L1-L6 Level Locks
        const learnerLvlMatch = subPath.match(/^learners\/([^/]+)\/levels$/);
        if (learnerLvlMatch && method === 'POST') {
          const learnerId = decodeURIComponent(learnerLvlMatch[1]);
          const body = await safeReadBody(request);
          const result = await adminStub.updateLearnerLevels(learnerId, body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // English Vocab Overrides CRUD
        if (subPath === 'vocab' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          const result = await adminStub.saveVocabOverride(body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath.startsWith('vocab/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('vocab/'.length));
          const result = await adminStub.softDeleteEntity('VOCAB', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Chinese HSK Dictionary Overrides CRUD
        if (subPath === 'chinese' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          const result = await adminStub.saveChineseOverride(body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath.startsWith('chinese/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('chinese/'.length));
          const result = await adminStub.softDeleteEntity('CHINESE', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Video Academy CMS CRUD
        if (subPath === 'videos' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          const result = await adminStub.saveVideoOverride(body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath.startsWith('videos/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('videos/'.length));
          const result = await adminStub.softDeleteEntity('VIDEO', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Lessons CRUD
        if (subPath === 'lessons' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveLesson(body, actorName));
        }
        if (subPath.startsWith('lessons/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('lessons/'.length));
          const result = await adminStub.softDeleteEntity('LESSON', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Homework CRUD
        if (subPath === 'homework' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveHomework(body, actorName));
        }
        if (subPath.startsWith('homework/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('homework/'.length));
          const result = await adminStub.softDeleteEntity('HOMEWORK', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // SRS Records CRUD
        if (subPath === 'srs' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveSrs(body, actorName));
        }
        if (subPath.startsWith('srs/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('srs/'.length));
          const result = await adminStub.softDeleteEntity('SRS', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Age Groups CRUD
        if (subPath === 'age-groups' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveAgeGroup(body, actorName));
        }
        if (subPath.startsWith('age-groups/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('age-groups/'.length));
          const result = await adminStub.softDeleteEntity('AGE_GROUP', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Feature Flags CRUD
        if (subPath === 'feature-flags' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveFeatureFlag(body, actorName));
        }
        if (subPath.startsWith('feature-flags/') && (method === 'PUT' || method === 'DELETE')) {
          const id = decodeURIComponent(subPath.slice('feature-flags/'.length));
          if (method === 'DELETE') {
            const result = await adminStub.softDeleteEntity('FEATURE_FLAG', id, actorName);
            return jsonResponse(result, result.ok ? 200 : (result.status || 400));
          }
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveFeatureFlag({ ...body, id }, actorName));
        }

        // AI Agents CRUD
        if (subPath === 'agents' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveAiAgent(body, actorName));
        }
        if (subPath.startsWith('agents/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('agents/'.length));
          const result = await adminStub.softDeleteEntity('AI_AGENT', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Releases & Rollback
        if (subPath === 'releases' && (method === 'POST' || method === 'PUT')) {
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.saveRelease(body, actorName));
        }
        const rollbackMatch = subPath.match(/^releases\/([^/]+)\/rollback$/);
        if (rollbackMatch && method === 'POST') {
          const releaseId = decodeURIComponent(rollbackMatch[1]);
          const result = await adminStub.rollbackRelease(releaseId, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath.startsWith('releases/') && method === 'DELETE') {
          const id = decodeURIComponent(subPath.slice('releases/'.length));
          const result = await adminStub.softDeleteEntity('RELEASE', id, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        // Trash Restore & Purge
        const restoreMatch = subPath.match(/^trash\/([^/]+)\/restore$/);
        if (restoreMatch && method === 'POST') {
          const trashId = decodeURIComponent(restoreMatch[1]);
          const result = await adminStub.restoreTrashItem(trashId, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }
        if (subPath === 'trash' && method === 'DELETE') {
          return jsonResponse(await adminStub.purgeTrashItem('ALL', actorName));
        }
        if (subPath.startsWith('trash/') && method === 'DELETE') {
          const trashId = decodeURIComponent(subPath.slice('trash/'.length));
          return jsonResponse(await adminStub.purgeTrashItem(trashId, actorName));
        }

        // Telemetry Error Resolution
        if (subPath === 'errors' && method === 'DELETE') {
          return jsonResponse(await adminStub.updateErrorStatus('CLEAR_RESOLVED', 'resolved', actorName));
        }
        if (subPath.startsWith('errors/') && method === 'PATCH') {
          const errorId = decodeURIComponent(subPath.slice('errors/'.length));
          const body = await safeReadBody(request);
          return jsonResponse(await adminStub.updateErrorStatus(errorId, body.status || 'resolved', actorName));
        }

        // Full Production Backup & Restore
        if (subPath === 'backup' && method === 'GET') {
          return jsonResponse(await adminStub.exportBackup());
        }
        if (subPath === 'restore' && method === 'POST') {
          const body = await safeReadBody(request);
          const result = await adminStub.restoreBackup(body, actorName);
          return jsonResponse(result, result.ok ? 200 : (result.status || 400));
        }

        return jsonResponse({ ok: false, error: `Unknown admin endpoint: ${subPath}` }, 404);
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Admin API error' }, 500);
      }
    }

    // 6. Cloudflare Workers AI Bilingual Tutor Endpoint (Reads Live Admin Config!)
    if (url.pathname === '/api/ai/chat') {
      if (method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }

      if (!env.AI || typeof env.AI.run !== 'function') {
        return jsonResponse({ ok: false, error: 'Workers AI binding is unavailable in this environment' }, 503);
      }

      try {
        const liveCfg = env.SYSTEM_ADMIN ? await getAdminStub().getGlobalSettings() : {};
        if (liveCfg.aiEnabled === false) {
          return jsonResponse({ ok: false, error: 'Gia sư AI hiện đang tạm tắt bởi Quản trị viên hệ thống.' }, 503);
        }

        // Check caller identity & inject Live Omni-Governor V12.0 Context (System + Daily Planner)
        const token = extractBearerToken(request);
        let actorUser = null;
        let adminContextPrompt = '';
        if (env.SYSTEM_ADMIN) {
          try {
            if (token) actorUser = await getAdminStub().verifyToken(token);
            const ownerId = actorUser?.id || 'global';
            const planRes = await getAdminStub().getDailyPlan(ownerId);
            const planItems = planRes?.items || [];
            const planPreview = planItems
              .slice(0, 12)
              .map((p) => `${p.startTime}${p.endTime ? `-${p.endTime}` : ''} [${p.category}] ${p.title}`)
              .join(' | ');

            if (actorUser && (actorUser.role === 'admin' || actorUser.actor === 'bao_nguyen')) {
              const snap = await getAdminStub().getAdminFullSnapshot();
              const openErrors = (snap.errorLogs || []).filter((e) => e.status !== 'resolved');
              const activeUsers = (snap.users || []).filter((u) => u.status === 'active');
              const enabledMods = (snap.modules || []).filter((m) => m.enabled);
              const pushCount = await getAdminStub().getPushSubscriptionsCount();
              adminContextPrompt = [
                '=== SIÊU TRÍ TUỆ OMNI-GOVERNOR AI V12.0 (QUẢN TRỊ TOÀN HỆ THỐNG & LỊCH TRÌNH HẰNG NGÀY) ===',
                `Quản trị viên đăng nhập: "${actorUser.name || actorUser.displayName || 'Lê Lương Bảo Nguyên'}" (Role: ${actorUser.role}).`,
                'Dữ liệu hiện trạng hệ sinh thái Cloudflare Workers & SQLite thời gian thực:',
                `- Ứng dụng: ${snap.config?.appName || 'KIDS ACADEMY PRO'} | Phiên bản: ${snap.config?.versionLabel || 'V12.0'} | Revision: #${snap.telemetry?.revision || 1}`,
                `- Chế độ bảo trì: ${snap.config?.maintenanceMode ? 'ĐANG BẬT' : 'Đang tắt'} | Nền 3D: ${snap.config?.theme3D} | Chuyển động: ${snap.config?.motion3dMode}`,
                `- Module đang hoạt động: ${enabledMods.length}/${snap.modules?.length || 16} modules | Học viên: ${activeUsers.length} tài khoản | Thiết bị iPhone Push: ${pushCount}`,
                `- Kho Unit bài học: ${snap.lessons?.length || 0} | Bài tập về nhà: ${snap.homework?.length || 0} | Thẻ SRS: ${snap.srs?.length || 0}`,
                `- Lỗi hệ thống chưa xử lý: ${openErrors.length} lỗi | Thùng rác: ${snap.trash?.length || 0} mục | Cờ tính năng: ${snap.featureFlags?.length || 0}`,
                `- Lịch trình Hằng Ngày (Daily Plan): ${planItems.length} mốc (${planPreview || 'Đang dùng lịch mặc định'})`,
                '',
                'GIAO THỨC THỰC THI HÀNH ĐỘNG HỆ THỐNG V12.0 (OMNI ACTION PROTOCOL):',
                'Khi người dùng yêu cầu quản trị hệ thống, sửa lỗi, tạo kế hoạch hằng ngày (việc làm, học tập, ăn uống), bật chuông cute, hoặc điều hướng:',
                'Hãy phân tích siêu chi tiết bằng tiếng Việt chuyên nghiệp VÀ XUẤT KHỐI HÀNH ĐỘNG:',
                ':::system_action',
                '{',
                '  "type": "UPDATE_CONFIG" | "TOGGLE_MODULE" | "ADD_VOCAB" | "ADD_CHINESE" | "ADD_LESSON" | "ADD_HOMEWORK" | "SET_FEATURE_FLAG" | "CLEAR_ERRORS" | "PURGE_TRASH" | "BACKUP_SYSTEM" | "ADMIN_HEALTH_AUTOFIX" | "PLANNER_UPSERT_ITEM" | "PLANNER_BATCH_GENERATE" | "TEST_CUTE_BELL" | "NAVIGATE_TO_TAB",',
                '  "label": "Tên hành động ngắn gọn",',
                '  "summary": "Mô tả chi tiết những gì sẽ được thực thi",',
                '  "payload": { ...tham số tương ứng... }',
                '}',
                ':::',
                'Lưu ý với PLANNER_BATCH_GENERATE: payload = { "mode": "merge"|"replace", "items": [{ "startTime":"07:00","endTime":"07:30","category":"meal"|"work"|"study"|"health","title":"...","detail":"...","priority":"high"|"medium","bellTone":"music_box"|"kitty_bell"|"fairy_sparkle"|"morning_bird"|"anime_chime"|"candy_bubble","remindBefore":5,"calories":450,"waterMl":250 }] }.'
              ].join('\n');
            } else {
              adminContextPrompt = [
                '=== TRỢ LÝ AI HỌC TẬP & LẬP KẾ HOẠCH HẰNG NGÀY V12.0 ===',
                `Lịch trình hằng ngày hiện tại (${planItems.length} mốc): ${planPreview || 'Chưa đồng bộ'}`,
                'Nếu người dùng nhờ lập kế hoạch ngày, thêm lịch học/làm việc/ăn uống hoặc thử chuông cute, hãy xuất khối :::system_action với type "PLANNER_UPSERT_ITEM" hoặc "PLANNER_BATCH_GENERATE" hoặc "TEST_CUTE_BELL" hoặc "NAVIGATE_TO_TAB".'
              ].join('\n');
            }
          } catch (verifyErr) {
            console.warn('AI Omni context error:', verifyErr);
          }
        }

        const body = await safeReadBody(request);
        let messages = Array.isArray(body?.messages) ? body.messages.slice(-14) : [];
        if (messages.length === 0) {
          return jsonResponse({ ok: false, error: 'Missing chat messages' }, 400);
        }

        if (adminContextPrompt) {
          messages = [
            { role: 'system', content: adminContextPrompt },
            ...messages
          ];
        }

        if (liveCfg.aiCustomSystemPrompt && String(liveCfg.aiCustomSystemPrompt).trim()) {
          messages = [
            { role: 'system', content: String(liveCfg.aiCustomSystemPrompt).trim() },
            ...messages
          ];
        }

        const primaryModel = liveCfg.aiPrimaryModel || '@cf/qwen/qwen3-30b-a3b-fp8';
        const modelCandidates = Array.from(
          new Set([
            primaryModel,
            '@cf/qwen/qwen3-30b-a3b-fp8',
            '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
            '@cf/meta/llama-4-scout-17b-16e-instruct'
          ])
        );

        let modelUsed = modelCandidates[0];
        let aiResult = null;
        let lastErr = null;

        for (const candidate of modelCandidates) {
          try {
            const res = await env.AI.run(candidate, {
              messages,
              max_tokens: Number(body?.maxTokens) || (adminContextPrompt ? 1400 : Number(liveCfg.aiMaxTokens) || 950),
              temperature:
                typeof body?.temperature === 'number'
                  ? body.temperature
                  : (typeof liveCfg.aiTemperature === 'number' ? liveCfg.aiTemperature : 0.45)
            });
            const rawText =
              res?.response ||
              res?.choices?.[0]?.message?.content ||
              (typeof res === 'string' ? res : '');
            if (String(rawText || '').trim()) {
              modelUsed = candidate;
              aiResult = String(rawText);
              break;
            }
          } catch (err) {
            lastErr = err;
          }
        }

        if (!aiResult) {
          throw lastErr || new Error('All configured Workers AI models failed');
        }

        const cleanReply = aiResult
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .trim();

        return jsonResponse({
          ok: true,
          provider: 'cloudflare-workers-ai',
          model: modelUsed,
          reply: cleanReply
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Workers AI inference failed' }, 500);
      }
    }

    // 7. Static SPA assets (./client/dist) with safe cache policies
    const assetRes = await env.ASSETS.fetch(request);

    if (url.pathname.startsWith('/assets/')) {
      const ct = (assetRes.headers.get('content-type') || '').toLowerCase();
      if (!assetRes.ok || ct.includes('text/html')) {
        return new Response('Chunk outdated or missing after deploy', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store'
          }
        });
      }
      return assetRes;
    }

    const resCt = (assetRes.headers.get('content-type') || '').toLowerCase();
    if (resCt.includes('text/html') || url.pathname === '/' || url.pathname.endsWith('.html')) {
      const freshHeaders = new Headers(assetRes.headers);
      freshHeaders.set('Cache-Control', 'no-store, no-cache, must-revalidate');
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers: freshHeaders
      });
    }

    return assetRes;
  }
};
