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
    this.broadcastChannel = null;
    this.wsRelay = null;
    this.wsPingInterval = null;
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

  getState() {
    return {
      status: this.status,
      role: this.role,
      roomCode: this.roomCode,
      latency: this.latency,
      opponentInfo: this.opponentInfo,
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
    const state = {
      status,
      role: this.role,
      roomCode: this.roomCode,
      latency: this.latency,
      opponentInfo: this.opponentInfo,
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

  // Setup Cloudflare Durable Object Edge WebSocket Relay (100% reliable across 4G/5G/NAT)
  setupEdgeWebSocketRelay(code) {
    if (typeof window === 'undefined' || typeof window.WebSocket === 'undefined') return;
    // Skip Edge WS on local Vite dev port unless explicitly using wrangler dev
    const isViteDev =
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port === '5174';
    if (isViteDev) return;

    try {
      if (this.wsRelay) {
        try { this.wsRelay.close(); } catch {}
        this.wsRelay = null;
      }
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/ws/room/${encodeURIComponent(code)}?role=${encodeURIComponent(this.role || 'guest')}&clientId=${encodeURIComponent(this.myInfo.id)}`;
      const ws = new WebSocket(wsUrl);
      this.wsRelay = ws;

      ws.onopen = () => {
        if (this.wsRelay !== ws) return;
        this.send({
          type: this.role === 'host' ? 'HOST_WELCOME' : 'GUEST_HELLO',
          playerInfo: this.myInfo
        });
        this.startHeartbeat();
        clearInterval(this.wsPingInterval);
        this.wsPingInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            try { ws.send('__PING__'); } catch {}
          }
        }, 20000);
      };

      ws.onmessage = (event) => {
        if (typeof event.data !== 'string' || event.data === '__PONG__') return;
        try {
          const parsed = JSON.parse(event.data);
          if (parsed?.type === 'RELAY_PEER_LEFT') {
            if (!this.connection || !this.connection.open) {
              this.emitStatus('disconnected', {
                message: 'Bạn học ở máy kia đã rời phòng.'
              });
              this.stopHeartbeat();
            }
            return;
          }
          this.handleIncomingRaw(parsed, 'edge-ws');
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        // Silent fallback to PeerJS WebRTC / BroadcastChannel
      };

      ws.onclose = () => {
        clearInterval(this.wsPingInterval);
        if (this.wsRelay === ws) this.wsRelay = null;
        if (this.roomCode && this.role && (this._wsReconnectAttempts || 0) < 4) {
          this._wsReconnectAttempts = (this._wsReconnectAttempts || 0) + 1;
          const delay = 1200 * this._wsReconnectAttempts;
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

  // Create a Room as Host
  createRoom(customCode = null, playerInfo = null) {
    this.disconnect();
    this.role = 'host';
    this.roomCode = (customCode || this.generateRoomCode()).toUpperCase().trim();
    if (playerInfo) this.myInfo = { ...this.myInfo, ...playerInfo };

    this.emitStatus('connecting', { message: 'Đang khởi tạo phòng thi đấu...' });
    this.setupBroadcastChannel(this.roomCode);
    this.setupEdgeWebSocketRelay(this.roomCode);

    const peerId = `kids-card-pvp-${this.roomCode}-host`;
    const activeRoomCode = this.roomCode;

    loadPeerClass()
      .then((Peer) => {
        if (this.roomCode !== activeRoomCode || this.role !== 'host') return;
        this.peer = new Peer(peerId, {
          debug: 1,
          config: { iceServers: ICE_SERVERS }
        });

        this.peer.on('open', (id) => {
          this.emitStatus('waiting', {
            message: 'Phòng đã sẵn sàng! Gửi mã phòng hoặc link mời cho bạn ở máy khác...',
            peerId: id
          });
        });

        this.peer.on('connection', (conn) => {
          this.setupConnection(conn);
        });

        this.peer.on('error', (err) => {
          console.warn('Peer error (host):', err);
          if (err.type === 'unavailable-id' && (this._createRetries || 0) < 3) {
            this._createRetries = (this._createRetries || 0) + 1;
            const fallbackCode = this.generateRoomCode();
            this.createRoom(fallbackCode, playerInfo);
          } else {
            this._createRetries = 0;
            this.emitStatus('waiting', {
              message: 'Đang dùng kênh kết nối dự phòng / chờ bạn tham gia...',
              warning: err.message
            });
          }
        });

        this.peer.on('disconnected', () => {
          if (this.peer && !this.peer.destroyed) {
            try { this.peer.reconnect(); } catch {}
          }
        });
      })
      .catch((e) => {
        console.error('Failed to create host peer:', e);
        this.emitStatus('waiting', {
          message: 'Đang kết nối qua kênh nội bộ BroadcastChannel...'
        });
      });

    return this.roomCode;
  }

  // Join an existing Room as Guest
  joinRoom(roomCode, playerInfo = null) {
    this.disconnect();
    this.role = 'guest';
    this.roomCode = String(roomCode || '').toUpperCase().trim();
    this.guestRetryCount = 0;
    if (playerInfo) this.myInfo = { ...this.myInfo, ...playerInfo };

    this.emitStatus('connecting', { message: `Đang kết nối vào phòng ${this.roomCode}...` });
    this.setupBroadcastChannel(this.roomCode);
    this.setupEdgeWebSocketRelay(this.roomCode);

    const guestPeerId = `kids-card-pvp-${this.roomCode}-guest-${Math.random().toString(36).substring(2, 7)}`;
    const hostPeerId = `kids-card-pvp-${this.roomCode}-host`;

    const attemptConnectToHost = () => {
      if (!this.peer || this.peer.destroyed || this.status === 'connected') return;
      try {
        const conn = this.peer.connect(hostPeerId, { reliable: true });
        this.setupConnection(conn);
      } catch (e) {
        console.warn('Guest connect attempt failed:', e);
      }
      this.send({
        type: 'GUEST_HELLO',
        playerInfo: this.myInfo
      });
    };

    const activeRoomCode = this.roomCode;
    loadPeerClass()
      .then((Peer) => {
        if (this.roomCode !== activeRoomCode || this.role !== 'guest') return;
        this.peer = new Peer(guestPeerId, {
          debug: 1,
          config: { iceServers: ICE_SERVERS }
        });

        this.peer.on('open', () => {
          attemptConnectToHost();
        });

        this.peer.on('error', (err) => {
          console.warn('Peer error (guest):', err);
          if (err.type === 'peer-unavailable' && this.guestRetryCount < 4) {
            this.guestRetryCount += 1;
            this.emitStatus('connecting', {
              message: `Đang tìm phòng ${this.roomCode} (thử lại ${this.guestRetryCount}/4)...`
            });
            clearTimeout(this.guestRetryTimer);
            this.guestRetryTimer = setTimeout(attemptConnectToHost, 1600);
            return;
          }
          this.emitStatus('connecting', {
            message: 'Đang thử kết nối trực tiếp / nội bộ...'
          });
        });
      })
      .catch((e) => {
        console.error('Failed to create guest peer:', e);
      });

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

    // Handle internal handshake messages
    if (data.type === 'HOST_WELCOME' || data.type === 'GUEST_HELLO' || data.type === 'PLAYER_INFO_UPDATE') {
      const prevOpponentId = this.opponentInfo?.id;
      this.transportMode = transport || this.transportMode;
      if (data.playerInfo) {
        this.opponentInfo = data.playerInfo;
      }
      const isFreshPeer = !prevOpponentId && Boolean(this.opponentInfo);
      this.emitStatus('connected', {
        opponentInfo: this.opponentInfo,
        transportMode: this.transportMode,
        isLatencyUpdate: !isFreshPeer && this.hasNotifiedConnected,
        message: `Đã kết nối với ${this.opponentInfo?.name || 'Bạn học'}!`
      });

      // If Host receiving GUEST_HELLO over BroadcastChannel or Edge WS, acknowledge back once
      if (this.role === 'host' && data.type === 'GUEST_HELLO') {
        this.send({
          type: 'HOST_WELCOME',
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

  // Disconnect & cleanup
  disconnect() {
    clearTimeout(this.guestRetryTimer);
    clearInterval(this.wsPingInterval);
    this.stopHeartbeat();

    if (this.wsRelay) {
      try { this.wsRelay.close(); } catch (e) {}
      this.wsRelay = null;
    }

    if (this.connection) {
      try { this.connection.close(); } catch (e) {}
      this.connection = null;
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
    this.latency = 0;
    this.transportMode = 'none';
    this.hasNotifiedConnected = false;
    this.seenMessageIds.clear();
    this.emitStatus('idle');
  }
}

export const realtimeGameService = new RealtimeGameEngine();
