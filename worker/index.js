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

    // 2. Relay health probe
    if (url.pathname === '/api/room-health') {
      return Response.json({
        ok: true,
        relay: 'cloudflare-durable-object-ws',
        timestamp: new Date().toISOString()
      });
    }

    // 3. Static SPA assets (./client/dist)
    return env.ASSETS.fetch(request);
  }
};
