import { DurableObject } from 'cloudflare:workers';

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
    let rawText = typeof message === 'string' ? message : '';
    if (!rawText) return;

    // Handle lightweight keepalive ping directly at the edge
    if (rawText === '__PING__') {
      try { ws.send('__PONG__'); } catch {}
      return;
    }

    // Relay JSON payload to all other connected peers in this room
    const peers = this.ctx.getWebSockets();
    for (const peer of peers) {
      if (peer === ws) continue;
      try {
        peer.send(rawText);
      } catch {
        // Ignore broken sockets; webSocketClose/Error will clean up
      }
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
  async fetch(request, env) {
    const url = new URL(request.url);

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

    // 2. Relay & AI Edge Health Probes
    if (url.pathname === '/api/room-health') {
      return Response.json({
        ok: true,
        relay: 'cloudflare-durable-object-ws',
        timestamp: new Date().toISOString()
      });
    }

    if (url.pathname === '/api/ai/health') {
      return Response.json({
        ok: true,
        workersAiConfigured: Boolean(env.AI && typeof env.AI.run === 'function'),
        primaryModel: '@cf/qwen/qwen3-30b-a3b-fp8',
        fallbackModel: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
        timestamp: new Date().toISOString()
      });
    }

    // 3. Cloudflare Workers AI Bilingual Tutor Endpoint
    if (url.pathname === '/api/ai/chat') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          }
        });
      }

      if (request.method !== 'POST') {
        return Response.json({ ok: false, error: 'Method Not Allowed' }, { status: 405 });
      }

      if (!env.AI || typeof env.AI.run !== 'function') {
        return Response.json(
          { ok: false, error: 'Workers AI binding is unavailable in this environment' },
          { status: 503 }
        );
      }

      try {
        const body = await request.json();
        const messages = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
        if (messages.length === 0) {
          return Response.json({ ok: false, error: 'Missing chat messages' }, { status: 400 });
        }

        const modelCandidates = [
          '@cf/qwen/qwen3-30b-a3b-fp8',
          '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
          '@cf/meta/llama-4-scout-17b-16e-instruct'
        ];

        let modelUsed = modelCandidates[0];
        let aiResult = null;
        let lastErr = null;

        for (const candidate of modelCandidates) {
          try {
            const res = await env.AI.run(candidate, {
              messages,
              max_tokens: Number(body?.maxTokens) || 950,
              temperature: typeof body?.temperature === 'number' ? body.temperature : 0.45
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

        return Response.json(
          {
            ok: true,
            provider: 'cloudflare-workers-ai',
            model: modelUsed,
            reply: cleanReply
          },
          {
            headers: {
              'Access-Control-Allow-Origin': '*'
            }
          }
        );
      } catch (err) {
        return Response.json(
          { ok: false, error: err?.message || 'Workers AI inference failed' },
          { status: 500 }
        );
      }
    }

    // 4. Static SPA assets (./client/dist) with safe cache policies:
    // - Never cache HTML entrypoint (`index.html`) so tabs never reference deleted chunk hashes
    // - Never serve HTML fallback for missing `/assets/*.js` chunks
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
