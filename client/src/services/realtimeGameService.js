// Real-Time P2P WebRTC & BroadcastChannel Engine for Kids Academy Co-Study & Multiplayer Games
// Supports:
// 1. Cross-device WebRTC P2P DataChannels via PeerJS with multi-region STUN servers & auto-retry
// 2. Zero-latency BroadcastChannel fallback for dual-tab/same-machine play
// 3. Automated room matchmaking (STAR-782), latency ping/pong, message deduplication
// 4. Unified events for Co-Study Flashcards, Live Whiteboard, Speed Quiz Battle, EN Memory & ZH Flip Card PvP

let cachedPeerClass = null;
async function loadPeerClass() {
  if (!cachedPeerClass) {
    const mod = await import('peerjs');
    cachedPeerClass = mod?.Peer || mod?.default?.Peer || mod?.default || mod;
  }
  return cachedPeerClass;
}

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: 'stun:global.stun.twilio.com:3478' }
];

class RealtimeGameEngine {
  constructor() {
    this.peer = null;
    this.connection = null;
    this.connections = new Map(); // multi-peer WebRTC map (2–6 players)
    this.peers = new Map(); // clientId -> { id, name, avatar, role }
    this.broadcastChannel = null;
    this.wsRelay = null;
    this.wsPingInterval = null;
    this._wsReconnectAttempts = 0;
    this._wsReconnectTimer = null;
    this._announceTimer = null;
    this.roomCode = null;
    this.role = null; // 'host' | 'guest'
    this.status = 'idle'; // 'idle' | 'connecting' | 'waiting' | 'connected' | 'disconnected' | 'error'
    this.latency = 0;
    this.opponentInfo = null;
    this.myInfo = {
      name: 'Bé Yêu',
      avatar: '👧',
      id: Math.random().toString(36).substring(2, 9)
    };

    this.listeners = {
      statusChange: [],
      message: []
    };

    this.seenMessageIds = new Set();
    this.pingInterval = null;
    this.guestRetryTimer = null;
    this.guestRetryCount = 0;
    this.transportMode = 'none'; // 'none' | 'webrtc' | 'broadcast' | 'edge-ws'
    this.hasNotifiedConnected = false;
  }

  getPlayersList() {
    const selfEntry = {
      id: this.myInfo.id,
      name: this.myInfo.name || 'Mình',
      avatar: this.myInfo.avatar || '👧',
      role: this.role || 'guest',
      isSelf: true
    };
    const others = Array.from(this.peers.values()).map((p) => ({
      ...p,
      isSelf: false
    }));
    return [selfEntry, ...others];
  }

  getState() {
    const players = this.getPlayersList();
    return {
      status: this.status,
      role: this.role,
      roomCode: this.roomCode,
      latency: this.latency,
      opponentInfo: this.opponentInfo,
      peers: Array.from(this.peers.values()),
      players,
      peerCount: players.length,
      myInfo: this.myInfo,
      transportMode: this.transportMode
    };
  }

  // Generate a friendly, kid-memorable room code like "STAR-782" or "KIDS-391"
  generateRoomCode() {
    const prefixes = ['KIDS', 'STAR', 'HERO', 'LION', 'PANDA', 'MAGIC', 'LUCKY'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${prefix}-${num}`;
  }

  // Subscribe to engine events
  onStatusChange(callback) {
    this.listeners.statusChange.push(callback);
    return () => {
      this.listeners.statusChange = this.listeners.statusChange.filter(cb => cb !== callback);
    };
  }

  onMessage(callback) {
    this.listeners.message.push(callback);
    return () => {
      this.listeners.message = this.listeners.message.filter(cb => cb !== callback);
    };
  }

  emitStatus(status, extra = {}) {
    // Never downgrade an already-connected room back to waiting/connecting from a slower transport
    if (this.status === 'connected' && (status === 'waiting' || status === 'connecting')) {
      return;
    }

    let isNewConnection = false;
    if (status === 'connected' && !extra.isLatencyUpdate && !this.hasNotifiedConnected) {
      this.hasNotifiedConnected = true;
      isNewConnection = true;
    }

    this.status = status;
    const players = this.getPlayersList();
    const state = {
      status,
      role: this.role,
      roomCode: this.roomCode,
      latency: this.latency,
      opponentInfo: this.opponentInfo,
      peers: Array.from(this.peers.values()),
      players,
      peerCount: players.length,
      myInfo: this.myInfo,
      transportMode: this.transportMode,
      isNewConnection,
      ...extra
    };
    this.listeners.statusChange.forEach(cb => {
      try { cb(state); } catch (e) { console.warn('Error in status subscriber', e); }
    });
  }

  emitMessage(payload) {
    this.listeners.message.forEach(cb => {
      try { cb(payload); } catch (e) { console.warn('Error in message subscriber', e); }
    });
  }

  // Update current player info
  setPlayerInfo(info) {
    this.myInfo = { ...this.myInfo, ...info };
    if (this.status === 'connected') {
      this.send({
        type: 'PLAYER_INFO_UPDATE',
        playerInfo: this.myInfo
      });
    }
  }

  // Setup local BroadcastChannel bridge for instant local tab sync
  setupBroadcastChannel(code) {
    if (typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') return;
    try {
      if (this.broadcastChannel) {
        this.broadcastChannel.close();
      }
      this.broadcastChannel = new BroadcastChannel(`kids_memory_room_${code}`);
      this.broadcastChannel.onmessage = (event) => {
        this.handleIncomingRaw(event.data, 'broadcast');
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported or error', e);
    }
  }

  // Setup Cloudflare Durable Object Edge WebSocket Relay (PRIMARY zero-NAT 2–6+ player engine across 4G/5G/Wi-Fi!)
  setupEdgeWebSocketRelay(code) {
    if (typeof window === 'undefined' || typeof window.WebSocket === 'undefined') return;
    // Skip Edge WS only on standalone local Vite dev port 5174 without Worker
    const isViteDev =
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port === '5174';
    if (isViteDev) {
      if (this.role === 'host') {
        this.emitStatus('waiting', { message: 'Phòng nội bộ đã sẵn sàng! Mở thêm tab trình duyệt để chơi 2–6 người.' });
      }
      return;
    }

    try {
      if (this.wsRelay) {
        try { this.wsRelay.close(); } catch {}
        this.wsRelay = null;
      }
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const qs = new URLSearchParams({
        role: this.role || 'guest',
        clientId: this.myInfo.id,
        name: this.myInfo.name || 'Bạn Học',
        avatar: this.myInfo.avatar || '🐼',
        room: code
      });
      const wsUrl = `${proto}//${window.location.host}/ws/room/${encodeURIComponent(code)}?${qs.toString()}`;
      const ws = new WebSocket(wsUrl);
      this.wsRelay = ws;

      ws.onopen = () => {
        if (this.wsRelay !== ws) return;
        this._wsReconnectAttempts = 0;
        this.transportMode = 'edge-ws';
        if (this.status !== 'connected') {
          this.emitStatus('waiting', {
            message:
              this.role === 'host'
                ? `Phòng ${code} (Cloud 2–6 người) đã sẵn sàng! Gửi mã hoặc mời trong Chat Chung.`
                : `Đã kết nối phòng ${code}! Đang đồng bộ danh sách người chơi...`
          });
        }
        this.send({
          type: this.role === 'host' ? 'HOST_WELCOME' : 'GUEST_HELLO',
          playerInfo: this.myInfo
        });
        this.startHeartbeat();
        clearInterval(this._announceTimer);
        this._announceTimer = setInterval(() => {
          if (!this.roomCode || this.wsRelay !== ws || ws.readyState !== WebSocket.OPEN) {
            clearInterval(this._announceTimer);
            return;
          }
          if (this.peers.size === 0) {
            try { ws.send(JSON.stringify({ type: 'REQUEST_ROSTER', playerInfo: this.myInfo })); } catch {}
          }
        }, 2800);
        clearInterval(this.wsPingInterval);
        this.wsPingInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            try { ws.send('__PING__'); } catch {}
          }
        }, 18000);
      };

      ws.onmessage = (event) => {
        if (typeof event.data !== 'string' || event.data === '__PONG__') return;
        try {
          const parsed = JSON.parse(event.data);
          if (parsed?.type === 'RELAY_ROOM_ROSTER' && Array.isArray(parsed.peers)) {
            this.applyRemoteRoster(parsed.peers, 'edge-ws');
            return;
          }
          if (parsed?.type === 'RELAY_PEER_LEFT') {
            if (parsed.clientId) {
              this.peers.delete(parsed.clientId);
            }
            if (Array.isArray(parsed.peers)) {
              this.applyRemoteRoster(parsed.peers, 'edge-ws');
              return;
            }
            const firstPeer = this.peers.values().next().value || null;
            this.opponentInfo = firstPeer;
            if (this.peers.size === 0) {
              this.hasNotifiedConnected = false;
              this.emitStatus(this.role === 'host' ? 'waiting' : 'disconnected', {
                message: `${parsed.name || 'Bạn học'} đã rời phòng. Phòng vẫn mở chờ người chơi mới!`
              });
            } else {
              this.emitStatus('connected', {
                isLatencyUpdate: true,
                message: `${parsed.name || 'Bạn học'} đã rời phòng (còn ${this.peers.size + 1} người).`
              });
            }
            return;
          }
          this.handleIncomingRaw(parsed, 'edge-ws');
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        // Silent fallback to BroadcastChannel / PeerJS
      };

      ws.onclose = () => {
        clearInterval(this.wsPingInterval);
        clearInterval(this._announceTimer);
        if (this.wsRelay === ws) this.wsRelay = null;
        if (this.roomCode && this.role && (this._wsReconnectAttempts || 0) < 8) {
          this._wsReconnectAttempts = (this._wsReconnectAttempts || 0) + 1;
          const delay = Math.min(8000, 900 * this._wsReconnectAttempts);
          clearTimeout(this._wsReconnectTimer);
          this._wsReconnectTimer = setTimeout(() => {
            if (this.roomCode && !this.wsRelay) {
              this.setupEdgeWebSocketRelay(this.roomCode);
            }
          }, delay);
        }
      };
    } catch (e) {
      console.warn('Edge WebSocket Relay setup skipped:', e);
    }
  }

  applyRemoteRoster(rawPeers = [], transport = 'edge-ws') {
    const prevCount = this.peers.size;
    const prevIds = new Set(this.peers.keys());
    const nextMap = new Map();
    let newestJoined = null;

    for (const p of rawPeers) {
      const pid = String(p?.id || p?.clientId || '').trim();
      if (!pid || pid === this.myInfo.id) continue;
      const normalized = {
        id: pid,
        name: p.name || 'Bạn Học',
        avatar: p.avatar || '🐼',
        role: p.role || 'guest',
        coPlayMode: p.coPlayMode === 'spectating' ? 'spectating' : 'playing',
        watchTargetId: p.watchTargetId || null,
        telemetry: p.telemetry || null
      };
      nextMap.set(pid, normalized);
      if (!prevIds.has(pid)) newestJoined = normalized;
    }

    this.peers = nextMap;
    this.opponentInfo = this.peers.values().next().value || null;
    this.transportMode = transport || this.transportMode;

    if (this.peers.size > 0) {
      const isFresh = prevCount === 0 || Boolean(newestJoined);
      this.emitStatus('connected', {
        opponentInfo: this.opponentInfo,
        transportMode: this.transportMode,
        isLatencyUpdate: !isFresh && this.hasNotifiedConnected,
        joinedPeer: newestJoined,
        message: newestJoined
          ? `🎉 ${newestJoined.name} đã vào phòng (tổng ${this.peers.size + 1} người)!`
          : `Đang kết nối ${this.peers.size + 1} người chơi!`
      });
    } else if (this.status === 'connected') {
      this.hasNotifiedConnected = false;
      this.emitStatus(this.role === 'host' ? 'waiting' : 'waiting', {
        message: 'Đang chờ bạn bè tham gia phòng...'
      });
    }
  }

  // Create a Room as Host (2–6+ Players via Cloudflare Edge WS + local BroadcastChannel)
  createRoom(customCode = null, playerInfo = null) {
    this.disconnect();
    this.role = 'host';
    this.roomCode = (customCode || this.generateRoomCode()).toUpperCase().trim();
    this._wsReconnectAttempts = 0;
    if (playerInfo) this.myInfo = { ...this.myInfo, ...playerInfo };

    this.emitStatus('connecting', { message: `Đang mở phòng Cloud ${this.roomCode} cho 2–6 người...` });
    this.setupBroadcastChannel(this.roomCode);
    this.setupEdgeWebSocketRelay(this.roomCode);

    // Broadcast presence on local tab channel immediately
    this.send({ type: 'HOST_WELCOME', playerInfo: this.myInfo });

    // Optional secondary PeerJS WebRTC ONLY if Edge WS is unavailable (e.g. local Vite dev) — NEVER mutates roomCode!
    const isViteDev =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port === '5174';

    if (isViteDev) {
      const peerId = `kids-card-pvp-${this.roomCode}-host`;
      const activeRoomCode = this.roomCode;
      loadPeerClass()
        .then((Peer) => {
          if (this.roomCode !== activeRoomCode || this.role !== 'host') return;
          this.peer = new Peer(peerId, { debug: 0, config: { iceServers: ICE_SERVERS } });
          this.peer.on('open', (id) => {
            this.emitStatus('waiting', { message: 'Phòng đã sẵn sàng! Gửi mã phòng cho bạn bè...', peerId: id });
          });
          this.peer.on('connection', (conn) => this.setupConnection(conn));
          this.peer.on('error', () => {
            this.emitStatus('waiting', { message: 'Phòng đang hoạt động qua kênh nội bộ!' });
          });
        })
        .catch(() => {});
    }

    return this.roomCode;
  }

  // Join an existing Room as Guest (supports 2, 3, 4, 5, 6+ simultaneous players!)
  joinRoom(roomCode, playerInfo = null) {
    this.disconnect();
    this.role = 'guest';
    this.roomCode = String(roomCode || '').toUpperCase().trim();
    this.guestRetryCount = 0;
    this._wsReconnectAttempts = 0;
    if (playerInfo) this.myInfo = { ...this.myInfo, ...playerInfo };

    this.emitStatus('connecting', { message: `Đang kết nối vào phòng ${this.roomCode}...` });
    this.setupBroadcastChannel(this.roomCode);
    this.setupEdgeWebSocketRelay(this.roomCode);
    this.send({ type: 'GUEST_HELLO', playerInfo: this.myInfo });

    const isViteDev =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port === '5174';

    if (isViteDev) {
      const guestPeerId = `kids-card-pvp-${this.roomCode}-guest-${Math.random().toString(36).substring(2, 7)}`;
      const hostPeerId = `kids-card-pvp-${this.roomCode}-host`;
      const activeRoomCode = this.roomCode;
      loadPeerClass()
        .then((Peer) => {
          if (this.roomCode !== activeRoomCode || this.role !== 'guest') return;
          this.peer = new Peer(guestPeerId, { debug: 0, config: { iceServers: ICE_SERVERS } });
          this.peer.on('open', () => {
            if (!this.peer || this.peer.destroyed || this.status === 'connected') return;
            try {
              const conn = this.peer.connect(hostPeerId, { reliable: true });
              this.setupConnection(conn);
            } catch {}
            this.send({ type: 'GUEST_HELLO', playerInfo: this.myInfo });
          });
          this.peer.on('error', () => {});
        })
        .catch(() => {});
    }

    return this.roomCode;
  }

  // Setup connection handlers
  setupConnection(conn) {
    this.connection = conn;

    conn.on('open', () => {
      this.transportMode = 'webrtc';
      this.emitStatus('connected', {
        message: 'Kết nối WebRTC thành công!'
      });

      // Send introduction
      this.send({
        type: this.role === 'host' ? 'HOST_WELCOME' : 'GUEST_HELLO',
        playerInfo: this.myInfo
      });

      this.startHeartbeat();
    });

    conn.on('data', (data) => {
      this.handleIncomingRaw(data, 'webrtc');
    });

    conn.on('close', () => {
      const wsStillOpen = this.wsRelay && this.wsRelay.readyState === WebSocket.OPEN;
      if (!wsStillOpen) {
        this.emitStatus('disconnected', {
          message: 'Đối thủ đã ngắt kết nối hoặc rời phòng.'
        });
        this.stopHeartbeat();
      }
    });

    conn.on('error', (err) => {
      console.warn('Connection error:', err);
    });
  }

  // Handle incoming raw payload from either WebRTC or BroadcastChannel
  handleIncomingRaw(data, transport) {
    if (!data || typeof data !== 'object') return;

    // Deduplication check
    if (data._msgId) {
      if (this.seenMessageIds.has(data._msgId)) return;
      this.seenMessageIds.add(data._msgId);
      if (this.seenMessageIds.size > 200) {
        const first = this.seenMessageIds.values().next().value;
        this.seenMessageIds.delete(first);
      }
    }

    // Ignore messages sent by self over BroadcastChannel
    if (data._senderId === this.myInfo.id) return;

    // Handle internal handshake messages (supports 2, 3, 4, 5, 6+ simultaneous peers!)
    if (data.type === 'HOST_WELCOME' || data.type === 'GUEST_HELLO' || data.type === 'PLAYER_INFO_UPDATE') {
      const peerId = String(data.playerInfo?.id || data._senderId || '').trim();
      const existed = peerId ? this.peers.has(peerId) : Boolean(this.opponentInfo);
      this.transportMode = transport || this.transportMode;
      if (data.playerInfo && peerId && peerId !== this.myInfo.id) {
        this.peers.set(peerId, {
          id: peerId,
          name: data.playerInfo.name || 'Bạn Học',
          avatar: data.playerInfo.avatar || '🐼',
          role: data._senderRole || 'guest'
        });
      }
      this.opponentInfo = this.peers.values().next().value || data.playerInfo || this.opponentInfo;
      const isFreshPeer = !existed;
      this.emitStatus('connected', {
        opponentInfo: this.opponentInfo,
        transportMode: this.transportMode,
        isLatencyUpdate: !isFreshPeer && this.hasNotifiedConnected,
        joinedPeer: isFreshPeer ? (data.playerInfo || null) : null,
        message: `Đã kết nối ${this.peers.size + 1} người chơi!`
      });

      // Acknowledge any new peer so 2-player, 3-player, and 4–6 player rooms immediately discover everyone
      if ((data.type === 'GUEST_HELLO' || data.type === 'HOST_WELCOME') && isFreshPeer) {
        this.send({
          type: this.role === 'host' ? 'HOST_WELCOME' : 'PLAYER_INFO_UPDATE',
          playerInfo: this.myInfo
        });
      }
      return;
    }

    // Ping / Pong latency check
    if (data.type === 'PING') {
      this.send({
        type: 'PONG',
        origTime: data.timestamp
      });
      return;
    }

    if (data.type === 'PONG') {
      if (data.origTime) {
        this.latency = Math.max(1, Math.round((Date.now() - data.origTime) / 2));
        this.emitStatus(this.status, { isLatencyUpdate: true });
      }
      return;
    }

    // Forward gameplay payload to game subscribers
    this.emitMessage(data);
  }

  // Send payload over WebRTC and BroadcastChannel
  send(payload) {
    const enriched = {
      ...payload,
      _msgId: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      _senderId: this.myInfo.id,
      _senderRole: this.role,
      _timestamp: Date.now()
    };

    // 1. Send via WebRTC DataChannel if open
    if (this.connection && this.connection.open) {
      try {
        this.connection.send(enriched);
      } catch (e) {
        console.warn('WebRTC send failed:', e);
      }
    }

    // 2. Send via Cloudflare Edge WebSocket Relay if open
    if (this.wsRelay && this.wsRelay.readyState === WebSocket.OPEN) {
      try {
        this.wsRelay.send(JSON.stringify(enriched));
      } catch (e) {
        console.warn('Edge WebSocket send failed:', e);
      }
    }

    // 3. Also send via BroadcastChannel for dual-tab/local instant sync
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(enriched);
      } catch (e) {
        console.warn('BroadcastChannel send failed:', e);
      }
    }
  }

  // Heartbeat ping
  startHeartbeat() {
    this.stopHeartbeat();
    this.pingInterval = setInterval(() => {
      this.send({
        type: 'PING',
        timestamp: Date.now()
      });
    }, 3000);
  }

  stopHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  // Specific game actions helpers
  sendGameDeck(cards, config) {
    this.send({
      type: 'SYNC_GAME_DECK',
      cards,
      config,
      hostInfo: this.myInfo
    });
  }

  sendCardFlip(cardIndex) {
    this.send({
      type: 'CARD_FLIP',
      cardIndex,
      playerRole: this.role
    });
  }

  sendMatchResult({ firstIndex, secondIndex, isMatch, pairId, points, combo, nextTurn, matchedPairIds }) {
    this.send({
      type: 'MATCH_RESULT',
      firstIndex,
      secondIndex,
      isMatch,
      pairId,
      points,
      combo,
      nextTurn,
      matchedPairIds: Array.from(matchedPairIds || []),
      playerRole: this.role
    });
  }

  sendTurnChange(nextTurn, reason = 'timer') {
    this.send({
      type: 'TURN_CHANGE',
      nextTurn,
      reason
    });
  }

  sendEmote(emoji) {
    this.send({
      type: 'EMOTE',
      emoji,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendQuickChat(chatItem) {
    this.send({
      type: 'QUICK_CHAT',
      chatItem,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendRematchRequest() {
    this.send({
      type: 'REMATCH_REQUEST',
      senderName: this.myInfo.name
    });
  }

  sendRematchAccept(newCards, config) {
    this.send({
      type: 'REMATCH_ACCEPT',
      cards: newCards,
      config
    });
  }

  // ── Online Settings Change Consensus Voting (Bidirectional Host <-> Guest) ──
  sendSettingsChangeProposal(proposal) {
    const payload = {
      id: proposal.id || `prop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      proposedAt: proposal.proposedAt || Date.now(),
      expiresInSec: proposal.expiresInSec || 20,
      proposerName: proposal.proposerName || this.myInfo.name || 'Người chơi',
      proposerAvatar: proposal.proposerAvatar || this.myInfo.avatar || '👧',
      proposerRole: proposal.proposerRole || this.role || 'guest',
      ...proposal
    };
    this.send({
      type: 'SETTINGS_CHANGE_PROPOSAL',
      proposal: payload
    });
    return payload;
  }

  sendSettingsChangeResponse({
    proposalId,
    gameType,
    accepted,
    reason = '',
    nextConfig = null,
    detailRows = [],
    summaryLabel = '',
    proposedAt = null
  }) {
    const respondedAt = Date.now();
    const responsePayload = {
      proposalId,
      gameType,
      accepted: Boolean(accepted),
      reason: String(reason || ''),
      nextConfig,
      detailRows,
      summaryLabel,
      proposedAt: proposedAt || respondedAt,
      respondedAt,
      elapsedMs: proposedAt ? Math.max(50, respondedAt - proposedAt) : 0,
      responderName: this.myInfo.name || 'Đối thủ',
      responderAvatar: this.myInfo.avatar || '👦',
      responderRole: this.role || 'guest'
    };
    this.send({
      type: 'SETTINGS_CHANGE_RESPONSE',
      response: responsePayload
    });
    return responsePayload;
  }

  sendSettingsChangeCancel({ proposalId, gameType, reason = 'cancelled' }) {
    this.send({
      type: 'SETTINGS_CHANGE_CANCEL',
      proposalId,
      gameType,
      reason,
      senderName: this.myInfo.name || 'Người chơi',
      senderRole: this.role || 'guest'
    });
  }

  // ── Co-Study & Cross-Device Collaboration Helpers ──
  sendTextChat(text) {
    this.send({
      type: 'TEXT_CHAT',
      text,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendActivityNavigate(activityId, tabId = null, extra = {}) {
    this.send({
      type: 'ACTIVITY_NAVIGATE',
      activityId,
      tabId,
      extra,
      senderName: this.myInfo.name
    });
  }

  sendCoStudySync(payload) {
    this.send({
      type: 'CO_STUDY_SYNC',
      ...payload,
      senderName: this.myInfo.name
    });
  }

  sendCoStudyAudio(payload) {
    this.send({
      type: 'CO_STUDY_AUDIO',
      ...payload,
      senderName: this.myInfo.name
    });
  }

  sendCoStudyPopQuiz(quizData) {
    this.send({
      type: 'CO_STUDY_POP_QUIZ',
      quizData,
      senderName: this.myInfo.name
    });
  }

  sendCoStudyPopAnswer(answerResult) {
    this.send({
      type: 'CO_STUDY_POP_ANSWER',
      ...answerResult,
      senderName: this.myInfo.name
    });
  }

  sendWhiteboardStroke(stroke) {
    this.send({
      type: 'WHITEBOARD_STROKE',
      stroke
    });
  }

  sendWhiteboardClear() {
    this.send({
      type: 'WHITEBOARD_CLEAR',
      senderName: this.myInfo.name
    });
  }

  // ── Live Speed Quiz Battle Helpers ──
  sendQuizDeck(questions, config) {
    this.send({
      type: 'QUIZ_SYNC_DECK',
      questions,
      config,
      hostInfo: this.myInfo
    });
  }

  sendQuizAnswer(questionIdx, isCorrect, scoreDelta, combo, elapsedMs) {
    this.send({
      type: 'QUIZ_PLAYER_ANSWER',
      questionIdx,
      isCorrect,
      scoreDelta,
      combo,
      elapsedMs,
      senderName: this.myInfo.name
    });
  }

  sendQuizNext(questionIdx) {
    this.send({
      type: 'QUIZ_NEXT_QUESTION',
      questionIdx
    });
  }

  // ── Universal Online Co-Play / Co-Watch (Spectator) / Co-Study Protocol (ALL Games & Exercises) ──
  startCoPlaySession(sessionPayload = {}) {
    const session = {
      sessionId: sessionPayload.sessionId || `cp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: sessionPayload.kind === 'exercise' ? 'exercise' : 'game',
      gameId: sessionPayload.gameId || null,
      mode: sessionPayload.mode || null,
      tier: Number(sessionPayload.tier) || 1,
      stage: sessionPayload.stage || null,
      langFilter: sessionPayload.langFilter || 'both',
      paceId: sessionPayload.paceId || 'chill',
      questionCount: Number(sessionPayload.questionCount) || 10,
      seed: Number(sessionPayload.seed) || Date.now(),
      title: sessionPayload.title || 'Phòng Chơi Trực Tuyến',
      subtitle: sessionPayload.subtitle || '',
      bucketId: sessionPayload.bucketId || null,
      registerFilter: sessionPayload.registerFilter || null,
      exercises: Array.isArray(sessionPayload.exercises) ? sessionPayload.exercises.slice(0, 20) : null,
      hostId: this.myInfo.id,
      hostName: this.myInfo.name,
      hostAvatar: this.myInfo.avatar,
      startedAt: Date.now()
    };
    this.send({
      type: 'COPLAY_SESSION_START',
      session
    });
    return session;
  }

  endCoPlaySession() {
    this.send({
      type: 'COPLAY_SESSION_END',
      senderName: this.myInfo.name
    });
  }

  sendCoPlayTelemetry(telemetry = {}, { force = false } = {}) {
    const now = Date.now();
    if (!force && this._lastCoPlayTelAt && now - this._lastCoPlayTelAt < 450) {
      return false;
    }
    this._lastCoPlayTelAt = now;
    this.send({
      type: 'COPLAY_TELEMETRY',
      telemetry: {
        clientId: this.myInfo.id,
        name: this.myInfo.name,
        avatar: this.myInfo.avatar,
        ...telemetry,
        updatedAt: now
      }
    });
    return true;
  }

  sendCoPlaySpectateMode(mode = 'playing', watchTargetId = null) {
    const safeMode = mode === 'spectating' ? 'spectating' : 'playing';
    this.send({
      type: 'COPLAY_SPECTATE_MODE',
      mode: safeMode,
      watchTargetId: watchTargetId || null,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendCoPlayExerciseAnswer(answerPayload = {}) {
    this.send({
      type: 'COPLAY_EXERCISE_ANSWER',
      answer: {
        clientId: this.myInfo.id,
        name: this.myInfo.name,
        avatar: this.myInfo.avatar,
        ...answerPayload,
        updatedAt: Date.now()
      }
    });
  }

  sendCoPlayCheer({ emoji = '🔥', text = '', targetClientId = null } = {}) {
    this.send({
      type: 'COPLAY_CHEER',
      emoji,
      text,
      targetClientId,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  requestCoPlaySnapshot() {
    this.send({
      type: 'COPLAY_REQUEST_SNAPSHOT'
    });
  }

  // ── Shared Turn/Board State, Real-Time Co-Op Actions & Interactive Choice Voting ──
  sendCoPlayGameState(gameId, state = {}) {
    if (!gameId) return;
    this.send({
      type: 'COPLAY_GAME_STATE',
      gameId,
      state,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendCoPlayGameAction(gameId, actionKind, payload = {}, { summary = '', emoji = '⚡' } = {}) {
    if (!gameId || !actionKind) return;
    this.send({
      type: 'COPLAY_GAME_ACTION',
      gameId,
      actionKind,
      payload,
      summary,
      emoji,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  sendCoPlayChoiceProposal(proposal = {}) {
    const id = proposal.id || `prop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const normalized = {
      id,
      title: proposal.title || 'Lựa chọn chơi chung',
      subtitle: proposal.subtitle || 'Chọn 1 phương án để cả phòng cùng tham gia ngay!',
      kind: proposal.kind || 'poll',
      gameId: proposal.gameId || null,
      options: Array.isArray(proposal.options) ? proposal.options : [],
      proposerOptionId: proposal.proposerOptionId || proposal.options?.[0]?.id || null,
      proposerId: this.myInfo.id,
      proposerName: this.myInfo.name,
      proposerAvatar: this.myInfo.avatar,
      createdAt: Date.now()
    };
    this.send({
      type: 'COPLAY_CHOICE_PROPOSAL',
      proposal: normalized
    });
    return normalized;
  }

  sendCoPlayChoiceVote(proposalId, optionId, { resolved = false, optionLabel = '' } = {}) {
    if (!proposalId || !optionId) return;
    this.send({
      type: 'COPLAY_CHOICE_VOTE',
      proposalId,
      optionId,
      resolved: Boolean(resolved),
      optionLabel,
      voterName: this.myInfo.name,
      voterAvatar: this.myInfo.avatar
    });
  }

  sendCoPlayJoinAck(sessionId = null, gameId = null) {
    this.send({
      type: 'COPLAY_JOIN_ACK',
      sessionId,
      gameId,
      senderName: this.myInfo.name,
      senderAvatar: this.myInfo.avatar
    });
  }

  // Disconnect & cleanup
  disconnect() {
    clearTimeout(this.guestRetryTimer);
    clearTimeout(this._wsReconnectTimer);
    clearInterval(this.wsPingInterval);
    clearInterval(this._announceTimer);
    this.stopHeartbeat();

    if (this.wsRelay) {
      try { this.wsRelay.close(); } catch (e) {}
      this.wsRelay = null;
    }

    if (this.connection) {
      try { this.connection.close(); } catch (e) {}
      this.connection = null;
    }

    if (this.connections && this.connections.size > 0) {
      for (const conn of this.connections.values()) {
        try { conn.close(); } catch {}
      }
      this.connections.clear();
    }

    if (this.peer) {
      try { this.peer.destroy(); } catch (e) {}
      this.peer = null;
    }

    if (this.broadcastChannel) {
      try { this.broadcastChannel.close(); } catch (e) {}
      this.broadcastChannel = null;
    }

    this.role = null;
    this.roomCode = null;
    this.opponentInfo = null;
    this.peers.clear();
    this.latency = 0;
    this._wsReconnectAttempts = 0;
    this.transportMode = 'none';
    this.hasNotifiedConnected = false;
    this.seenMessageIds.clear();
    this.emitStatus('idle');
  }
}

export const realtimeGameService = new RealtimeGameEngine();
