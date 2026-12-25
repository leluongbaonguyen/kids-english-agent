import { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { realtimeGameService } from '../services/realtimeGameService.js';

const CoStudyRoomContext = createContext(null);

function extractRoomCodeFromUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const combined = `${window.location.search || ''}&${window.location.hash || ''}`;
    const match = combined.match(/[?&]room=([A-Za-z0-9\-_]+)/i);
    return match ? match[1].toUpperCase().trim() : null;
  } catch {
    return null;
  }
}

function resolveDefaultProfile() {
  if (typeof window === 'undefined') return { name: 'Bé Yêu', avatar: '🐼' };
  try {
    const rawUser = window.localStorage.getItem('v5_user_info');
    const user = rawUser ? JSON.parse(rawUser) : null;
    const savedName = window.localStorage.getItem('kids_coop_player_name') || window.localStorage.getItem('kids_player_name') || '';
    const savedAvatar = window.localStorage.getItem('kids_coop_player_avatar') || window.localStorage.getItem('kids_player_avatar') || '';
    const displayName =
      savedName ||
      user?.displayName ||
      user?.display_name ||
      user?.name ||
      user?.username ||
      'Bé Yêu';
    const avatar = savedAvatar || (user?.role === 'admin' ? '👑' : user?.role === 'parent' ? '🌟' : '🐼');
    return { name: String(displayName).slice(0, 28), avatar: String(avatar).slice(0, 8) };
  } catch {
    return { name: 'Bé Yêu', avatar: '🐼' };
  }
}

export function CoStudyRoomProvider({ children, onNavigateTab, addToast }) {
  const [roomState, setRoomState] = useState(() => realtimeGameService.getState());
  const [chatMessages, setChatMessages] = useState([]);
  const [floatingEmote, setFloatingEmote] = useState(null);
  const [pendingInviteRoom, setPendingInviteRoom] = useState(() => extractRoomCodeFromUrl());

  // Universal Online Co-Play / Co-Watch (Spectator) / Co-Study + Interactive Action & Choice Voting State
  const [coPlaySession, setCoPlaySession] = useState(null);
  const [pendingCoPlayLaunch, setPendingCoPlayLaunch] = useState(null);
  const [coPlayTelemetryMap, setCoPlayTelemetryMap] = useState({});
  const [myCoPlayMode, setMyCoPlayMode] = useState('playing'); // 'playing' | 'spectating'
  const [watchTargetId, setWatchTargetId] = useState(null);
  const [coPlayFeed, setCoPlayFeed] = useState([]);
  const [activeChoiceProposal, setActiveChoiceProposal] = useState(null);
  const [lastGameStateEvent, setLastGameStateEvent] = useState(null);
  const [lastGameActionEvent, setLastGameActionEvent] = useState(null);
  const [lastJoinAckEvent, setLastJoinAckEvent] = useState(null);

  const onNavigateRef = useRef(onNavigateTab);
  const addToastRef = useRef(addToast);
  const emoteTimerRef = useRef(null);
  const gameEventListenersRef = useRef(new Set());

  useEffect(() => {
    onNavigateRef.current = onNavigateTab;
    addToastRef.current = addToast;
  }, [onNavigateTab, addToast]);

  useEffect(() => {
    return () => {
      if (emoteTimerRef.current) clearTimeout(emoteTimerRef.current);
    };
  }, []);

  const appendChat = useCallback((entry) => {
    setChatMessages((prev) => [
      ...prev.slice(-60),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        ...entry
      }
    ]);
  }, []);

  const appendFeed = useCallback((entry) => {
    if (!entry || !entry.text) return;
    setCoPlayFeed((prev) => [
      ...prev.slice(-14),
      {
        id: entry.id || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        at: entry.at || Date.now(),
        emoji: entry.emoji || '✨',
        kind: entry.kind || 'info',
        text: entry.text
      }
    ]);
  }, []);

  const triggerFloatingEmote = useCallback((emoji, senderName) => {
    setFloatingEmote({
      id: Date.now(),
      emoji,
      senderName: senderName || 'Bạn học'
    });
    if (emoteTimerRef.current) clearTimeout(emoteTimerRef.current);
    emoteTimerRef.current = setTimeout(() => {
      setFloatingEmote((curr) => (curr && Date.now() - curr.id >= 2400 ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    const unsubStatus = realtimeGameService.onStatusChange((nextState) => {
      setRoomState(nextState);
      if (Array.isArray(nextState.peers)) {
        setCoPlayTelemetryMap((prev) => {
          const activeIds = new Set([nextState.myInfo?.id, ...nextState.peers.map((p) => p.id)].filter(Boolean));
          const next = {};
          let changed = false;
          for (const [k, v] of Object.entries(prev)) {
            if (activeIds.has(k)) {
              next[k] = v;
            } else {
              changed = true;
            }
          }
          for (const p of nextState.peers) {
            if (p.telemetry && (!next[p.id] || (p.telemetry.updatedAt || 0) > (next[p.id]?.updatedAt || 0))) {
              next[p.id] = { ...p.telemetry, coPlayMode: p.coPlayMode || p.telemetry.coPlayMode || 'playing' };
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }
      if (nextState.joinedPeer) {
        const msgText = `🎉 ${nextState.joinedPeer.avatar || '🐼'} ${nextState.joinedPeer.name || 'Bạn học'} đã vào phòng ${nextState.roomCode} (${nextState.peerCount || 2} người)!`;
        appendChat({ kind: 'system', text: msgText });
        appendFeed({ kind: 'join', emoji: '🎉', text: msgText });
      } else if (nextState.isNewConnection && nextState.opponentInfo) {
        const msgText = `🎉 ${nextState.opponentInfo.name || 'Bạn học'} đã vào phòng ${nextState.roomCode}!`;
        appendChat({ kind: 'system', text: msgText });
        appendFeed({ kind: 'join', emoji: '🎉', text: msgText });
      }
    });

    const unsubMsg = realtimeGameService.onMessage((msg) => {
      if (!msg || !msg.type) return;

      if (msg.type === 'TEXT_CHAT') {
        appendChat({
          kind: 'peer',
          senderName: msg.senderName || 'Bạn học',
          senderAvatar: msg.senderAvatar || '🐼',
          text: msg.text
        });
      } else if (msg.type === 'QUICK_CHAT' && msg.chatItem) {
        appendChat({
          kind: 'peer',
          senderName: msg.senderName || 'Bạn học',
          senderAvatar: msg.senderAvatar || '🐼',
          text: `${msg.chatItem.emoji || ''} ${msg.chatItem.text || ''}`.trim()
        });
      } else if (msg.type === 'EMOTE') {
        triggerFloatingEmote(msg.emoji, msg.senderName || 'Bạn học');
      } else if (msg.type === 'ACTIVITY_NAVIGATE' && msg.tabId) {
        addToastRef.current?.(
          `🚀 ${msg.senderName || 'Chủ phòng'} đã chuyển sang ${msg.extra?.label || 'hoạt động mới'}!`,
          'info'
        );
        if (onNavigateRef.current) {
          onNavigateRef.current(msg.tabId, msg.activityId, msg.extra);
        }
      } else if (msg.type === 'COPLAY_ROOM_SNAPSHOT') {
        if (msg.activeActivity) {
          setCoPlaySession(msg.activeActivity);
          setPendingCoPlayLaunch((cur) => cur || msg.activeActivity);
        }
        if (msg.activeProposal && msg.activeProposal.status === 'open') {
          setActiveChoiceProposal(msg.activeProposal);
        }
        if (msg.sharedGameStates && typeof msg.sharedGameStates === 'object') {
          Object.values(msg.sharedGameStates).forEach((entry) => {
            if (entry?.gameId && entry.senderId !== realtimeGameService.myInfo.id) {
              const ev = { type: 'COPLAY_GAME_STATE', ...entry, _at: Date.now() };
              setLastGameStateEvent(ev);
              gameEventListenersRef.current.forEach((fn) => { try { fn(ev); } catch {} });
            }
          });
        }
        if (msg.telemetry && typeof msg.telemetry === 'object') {
          setCoPlayTelemetryMap((prev) => ({ ...prev, ...msg.telemetry }));
        }
        if (Array.isArray(msg.feed) && msg.feed.length > 0) {
          setCoPlayFeed(msg.feed.slice(-14));
        }
      } else if (msg.type === 'COPLAY_SESSION_START' && msg.session) {
        setCoPlaySession(msg.session);
        setPendingCoPlayLaunch(msg.session);
        const label = `${msg.session.hostAvatar || '🎮'} ${msg.session.hostName || 'Chủ phòng'} mời cùng chơi/học: ${msg.session.title}`;
        appendFeed({ kind: 'session', emoji: msg.session.kind === 'game' ? '🎮' : '📝', text: label });
        addToastRef.current?.(`🌐 ${label}`, 'info');
      } else if (msg.type === 'COPLAY_SESSION_END') {
        setCoPlaySession(null);
        setPendingCoPlayLaunch(null);
      } else if (msg.type === 'COPLAY_TELEMETRY' && msg.telemetry?.clientId) {
        const t = msg.telemetry;
        setCoPlayTelemetryMap((prev) => ({
          ...prev,
          [t.clientId]: { ...(prev[t.clientId] || {}), ...t }
        }));
      } else if (msg.type === 'COPLAY_SPECTATE_MODE') {
        const cid = msg._senderId;
        const nextMode = msg.mode === 'spectating' ? 'spectating' : 'playing';
        if (cid) {
          setCoPlayTelemetryMap((prev) => ({
            ...prev,
            [cid]: {
              ...(prev[cid] || {}),
              clientId: cid,
              name: msg.senderName || prev[cid]?.name || 'Bạn học',
              avatar: msg.senderAvatar || prev[cid]?.avatar || '🐼',
              coPlayMode: nextMode,
              watchTargetId: msg.watchTargetId || null,
              updatedAt: Date.now()
            }
          }));
        }
        appendFeed({
          kind: 'mode',
          emoji: nextMode === 'spectating' ? '👁️' : '🎮',
          text: `${msg.senderAvatar || '🐼'} ${msg.senderName || 'Bạn học'} chuyển sang ${nextMode === 'spectating' ? 'Xem trực tiếp' : 'Cùng chơi'}`
        });
      } else if (msg.type === 'COPLAY_EXERCISE_ANSWER' && msg.answer?.clientId) {
        const a = msg.answer;
        setCoPlayTelemetryMap((prev) => ({
          ...prev,
          [a.clientId]: {
            ...(prev[a.clientId] || {}),
            clientId: a.clientId,
            name: a.name || prev[a.clientId]?.name || 'Bạn học',
            avatar: a.avatar || prev[a.clientId]?.avatar || '🐼',
            kind: 'exercise',
            coPlayMode: 'playing',
            activityTitle: a.activityTitle || prev[a.clientId]?.activityTitle || 'Cùng Làm Bài',
            qIndex: Number(a.qIndex) || 0,
            qTotal: Number(a.qTotal) || 0,
            correct: Number(a.correct) || 0,
            solved: Number(a.solved) || 0,
            streak: Number(a.streak) || 0,
            score: Number(a.score) || 0,
            currentPrompt: a.prompt || '',
            lastChoice: a.chosenLabel || '',
            lastCorrect: Boolean(a.isCorrect),
            status: a.finished ? 'finished' : 'active',
            updatedAt: a.updatedAt || Date.now()
          }
        }));
        appendFeed({
          kind: 'answer',
          emoji: a.isCorrect ? '✅' : '💡',
          text: `${a.avatar || '🐼'} ${a.name || 'Bạn học'} ${a.isCorrect ? 'đúng' : 'vừa trả lời'} câu ${(Number(a.qIndex) || 0) + 1}/${Math.max(1, Number(a.qTotal) || 1)}${Number(a.streak) >= 3 ? ` (🔥×${a.streak})` : ''}`
        });
      } else if (msg.type === 'COPLAY_CHEER') {
        const emo = msg.emoji || '🔥';
        triggerFloatingEmote(emo, msg.senderName || 'Bạn học');
        appendFeed({
          kind: 'cheer',
          emoji: emo,
          text: `${msg.senderAvatar || '🐼'} ${msg.senderName || 'Bạn học'} cổ vũ: ${emo} ${msg.text || ''}`.trim()
        });
      } else if (msg.type === 'COPLAY_GAME_STATE' && msg.gameId) {
        const ev = { ...msg, _at: Date.now() };
        setLastGameStateEvent(ev);
        gameEventListenersRef.current.forEach((fn) => { try { fn(ev); } catch {} });
      } else if (msg.type === 'COPLAY_GAME_ACTION' && msg.gameId) {
        const ev = { ...msg, _at: Date.now() };
        setLastGameActionEvent(ev);
        gameEventListenersRef.current.forEach((fn) => { try { fn(ev); } catch {} });
        if (msg.summary) {
          appendFeed({ kind: 'action', emoji: msg.emoji || '⚡', text: `${msg.senderAvatar || '🐼'} ${msg.senderName || 'Bạn học'}: ${msg.summary}` });
        }
      } else if (msg.type === 'COPLAY_CHOICE_PROPOSAL' && msg.proposal) {
        const p = msg.proposal;
        const proposerId = p.proposerId || msg._senderId;
        const initialVotes =
          p.proposerOptionId && proposerId
            ? { [proposerId]: { optionId: p.proposerOptionId, name: p.proposerName || 'Bạn học', avatar: p.proposerAvatar || '🐼' } }
            : {};
        setActiveChoiceProposal({ ...p, status: 'open', votes: initialVotes });
        appendFeed({ kind: 'proposal', emoji: '🎯', text: `${p.proposerAvatar || '🐼'} ${p.proposerName || 'Bạn học'} đưa ra lựa chọn: ${p.title}` });
        addToastRef.current?.(`🎯 ${p.proposerName || 'Bạn học'} đưa ra lựa chọn chung: ${p.title}`, 'info');
      } else if (msg.type === 'COPLAY_CHOICE_VOTE' && msg.proposalId) {
        const voterId = msg._senderId || msg.voterName || 'peer';
        setActiveChoiceProposal((prev) => {
          if (!prev || prev.id !== msg.proposalId) return prev;
          const nextVotes = {
            ...(prev.votes || {}),
            [voterId]: { optionId: msg.optionId, name: msg.voterName || 'Bạn học', avatar: msg.voterAvatar || '🐼' }
          };
          return {
            ...prev,
            votes: nextVotes,
            status: msg.resolved ? 'resolved' : prev.status,
            winningOptionId: msg.resolved ? msg.optionId : prev.winningOptionId
          };
        });
        const ev = { ...msg, _at: Date.now() };
        gameEventListenersRef.current.forEach((fn) => { try { fn(ev); } catch {} });
        appendFeed({
          kind: 'vote',
          emoji: '✅',
          text: `${msg.voterAvatar || '🐼'} ${msg.voterName || 'Bạn học'} đã chọn: ${msg.optionLabel || msg.optionId}`
        });
      } else if (msg.type === 'COPLAY_JOIN_ACK') {
        const ev = { ...msg, _at: Date.now() };
        setLastJoinAckEvent(ev);
        gameEventListenersRef.current.forEach((fn) => { try { fn(ev); } catch {} });
        appendFeed({
          kind: 'join_ack',
          emoji: '🤝',
          text: `${msg.senderAvatar || '🐼'} ${msg.senderName || 'Bạn học'} đã tham gia ván chơi trực tuyến cùng bạn!`
        });
        addToastRef.current?.(`🤝 ${msg.senderAvatar || '🐼'} ${msg.senderName || 'Bạn học'} đã vào ván cùng bạn!`, 'success');
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, [appendChat, appendFeed, triggerFloatingEmote]);

  const createRoom = useCallback((profile = null, customCode = null) => {
    setChatMessages([]);
    setCoPlayFeed([]);
    setCoPlaySession(null);
    setPendingCoPlayLaunch(null);
    setCoPlayTelemetryMap({});
    setActiveChoiceProposal(null);
    setMyCoPlayMode('playing');
    setWatchTargetId(null);
    const resolved = { ...resolveDefaultProfile(), ...(profile || {}) };
    const code = realtimeGameService.createRoom(customCode, resolved);
    appendChat({
      kind: 'system',
      text: `✨ Đã tạo phòng trực tuyến ${code}. Gửi mã hoặc link mời để nhiều người cùng chơi, cùng xem & cùng làm bài!`
    });
    appendFeed({ kind: 'system', emoji: '🌐', text: `Phòng Online ${code} đã mở (tối đa 12 người)!` });
    return code;
  }, [appendChat, appendFeed]);

  const joinRoom = useCallback((code, profile = null, opts = {}) => {
    const clean = String(code || '').toUpperCase().trim();
    if (!clean) return null;
    setChatMessages([]);
    setCoPlayFeed([]);
    setPendingInviteRoom(null);
    const resolved = { ...resolveDefaultProfile(), ...(profile || {}) };
    const startMode = opts?.spectate ? 'spectating' : 'playing';
    setMyCoPlayMode(startMode);
    setWatchTargetId(null);
    realtimeGameService.joinRoom(clean, resolved);
    if (startMode === 'spectating') {
      setTimeout(() => {
        realtimeGameService.sendCoPlaySpectateMode('spectating', null);
      }, 450);
    }
    appendChat({
      kind: 'system',
      text: `🔗 Đang kết nối phòng ${clean} (${startMode === 'spectating' ? '👁️ Chế độ Xem trực tiếp' : '🎮 Cùng chơi trực tuyến'})...`
    });
    return clean;
  }, [appendChat]);

  const leaveRoom = useCallback(() => {
    realtimeGameService.disconnect();
    setChatMessages([]);
    setCoPlayFeed([]);
    setCoPlaySession(null);
    setPendingCoPlayLaunch(null);
    setCoPlayTelemetryMap({});
    setActiveChoiceProposal(null);
    setMyCoPlayMode('playing');
    setWatchTargetId(null);
    setFloatingEmote(null);
  }, []);

  const sendTextChat = useCallback((text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    realtimeGameService.sendTextChat(clean);
    const st = realtimeGameService.getState();
    appendChat({
      kind: 'self',
      senderName: st.myInfo?.name || 'Mình',
      senderAvatar: st.myInfo?.avatar || '👧',
      text: clean
    });
  }, [appendChat]);

  const sendQuickChat = useCallback((chatItem) => {
    if (!chatItem) return;
    realtimeGameService.sendQuickChat(chatItem);
    const st = realtimeGameService.getState();
    appendChat({
      kind: 'self',
      senderName: st.myInfo?.name || 'Mình',
      senderAvatar: st.myInfo?.avatar || '👧',
      text: `${chatItem.emoji || ''} ${chatItem.text || ''}`.trim()
    });
  }, [appendChat]);

  const sendEmote = useCallback((emoji) => {
    realtimeGameService.sendEmote(emoji);
    triggerFloatingEmote(emoji, 'Bạn');
  }, [triggerFloatingEmote]);

  const sendCoPlayCheer = useCallback((emoji = '🔥', text = '', targetClientId = null) => {
    const st = realtimeGameService.getState();
    realtimeGameService.sendCoPlayCheer({ emoji, text, targetClientId });
    triggerFloatingEmote(emoji, st.myInfo?.name || 'Bạn');
    appendFeed({
      kind: 'cheer',
      emoji,
      text: `${st.myInfo?.avatar || '👧'} ${st.myInfo?.name || 'Bạn'} cổ vũ: ${emoji} ${text || ''}`.trim()
    });
  }, [triggerFloatingEmote, appendFeed]);

  const startCoPlaySession = useCallback((sessionPayload) => {
    const session = realtimeGameService.startCoPlaySession(sessionPayload);
    setCoPlaySession(session);
    setPendingCoPlayLaunch(null);
    appendFeed({
      kind: 'session',
      emoji: session.kind === 'game' ? '🚀' : '📝',
      text: `Bạn vừa mở phiên trực tuyến cho cả phòng: ${session.title}`
    });
    return session;
  }, [appendFeed]);

  const endCoPlaySession = useCallback(() => {
    realtimeGameService.endCoPlaySession();
    setCoPlaySession(null);
    setPendingCoPlayLaunch(null);
  }, []);

  const publishCoPlayTelemetry = useCallback((telemetry, opts = {}) => {
    const st = realtimeGameService.getState();
    if (!st.roomCode) return;
    const sent = realtimeGameService.sendCoPlayTelemetry(telemetry, opts);
    if (sent || opts.force) {
      const myId = st.myInfo?.id;
      if (myId) {
        setCoPlayTelemetryMap((prev) => ({
          ...prev,
          [myId]: {
            ...(prev[myId] || {}),
            clientId: myId,
            name: st.myInfo?.name || 'Mình',
            avatar: st.myInfo?.avatar || '👧',
            coPlayMode: myCoPlayMode,
            ...telemetry,
            updatedAt: Date.now()
          }
        }));
      }
    }
  }, [myCoPlayMode]);

  const publishExerciseAnswer = useCallback((answerPayload) => {
    const st = realtimeGameService.getState();
    if (!st.roomCode) return;
    realtimeGameService.sendCoPlayExerciseAnswer(answerPayload);
    const myId = st.myInfo?.id;
    if (myId) {
      setCoPlayTelemetryMap((prev) => ({
        ...prev,
        [myId]: {
          ...(prev[myId] || {}),
          clientId: myId,
          name: st.myInfo?.name || 'Mình',
          avatar: st.myInfo?.avatar || '👧',
          kind: 'exercise',
          coPlayMode: 'playing',
          activityTitle: answerPayload.activityTitle || prev[myId]?.activityTitle || 'Cùng Làm Bài',
          qIndex: Number(answerPayload.qIndex) || 0,
          qTotal: Number(answerPayload.qTotal) || 0,
          correct: Number(answerPayload.correct) || 0,
          solved: Number(answerPayload.solved) || 0,
          streak: Number(answerPayload.streak) || 0,
          score: Number(answerPayload.score) || 0,
          currentPrompt: answerPayload.prompt || '',
          lastChoice: answerPayload.chosenLabel || '',
          lastCorrect: Boolean(answerPayload.isCorrect),
          status: answerPayload.finished ? 'finished' : 'active',
          updatedAt: Date.now()
        }
      }));
    }
  }, []);

  const toggleCoPlayMode = useCallback((nextMode, targetId = null) => {
    const safeMode = nextMode === 'spectating' ? 'spectating' : 'playing';
    setMyCoPlayMode(safeMode);
    if (safeMode === 'spectating') {
      const fallbackTarget = targetId || realtimeGameService.getState().peers?.[0]?.id || null;
      setWatchTargetId(fallbackTarget);
      realtimeGameService.sendCoPlaySpectateMode('spectating', fallbackTarget);
    } else {
      setWatchTargetId(null);
      realtimeGameService.sendCoPlaySpectateMode('playing', null);
    }
  }, []);

  const clearPendingCoPlayLaunch = useCallback(() => setPendingCoPlayLaunch(null), []);
  const clearChoiceProposal = useCallback(() => setActiveChoiceProposal(null), []);

  const subscribeCoPlayGameEvents = useCallback((listener) => {
    if (typeof listener !== 'function') return () => {};
    gameEventListenersRef.current.add(listener);
    return () => {
      gameEventListenersRef.current.delete(listener);
    };
  }, []);

  const sendCoPlayGameState = useCallback((gameId, state) => {
    realtimeGameService.sendCoPlayGameState(gameId, state);
  }, []);

  const sendCoPlayGameAction = useCallback((gameId, actionKind, payload = {}, meta = {}) => {
    realtimeGameService.sendCoPlayGameAction(gameId, actionKind, payload, meta);
    if (meta?.summary) {
      const st = realtimeGameService.getState();
      appendFeed({
        kind: 'action',
        emoji: meta.emoji || '⚡',
        text: `${st.myInfo?.avatar || '👧'} ${st.myInfo?.name || 'Bạn'}: ${meta.summary}`
      });
    }
  }, [appendFeed]);

  const proposeCoPlayChoice = useCallback((proposal) => {
    const sent = realtimeGameService.sendCoPlayChoiceProposal(proposal);
    const st = realtimeGameService.getState();
    const myId = st.myInfo?.id || 'self';
    const initialVotes = sent.proposerOptionId
      ? { [myId]: { optionId: sent.proposerOptionId, name: st.myInfo?.name || 'Bạn', avatar: st.myInfo?.avatar || '👧' } }
      : {};
    setActiveChoiceProposal({ ...sent, status: 'open', votes: initialVotes });
    appendFeed({ kind: 'proposal', emoji: '🎯', text: `Bạn vừa đưa ra lựa chọn chung: ${sent.title}` });
    return sent;
  }, [appendFeed]);

  const voteCoPlayChoice = useCallback((proposalId, optionId, { resolved = true, optionLabel = '' } = {}) => {
    const st = realtimeGameService.getState();
    const myId = st.myInfo?.id || 'self';
    realtimeGameService.sendCoPlayChoiceVote(proposalId, optionId, { resolved, optionLabel });
    setActiveChoiceProposal((prev) => {
      if (!prev || prev.id !== proposalId) return prev;
      const nextVotes = {
        ...(prev.votes || {}),
        [myId]: { optionId, name: st.myInfo?.name || 'Bạn', avatar: st.myInfo?.avatar || '👧' }
      };
      return {
        ...prev,
        votes: nextVotes,
        status: resolved ? 'resolved' : prev.status,
        winningOptionId: resolved ? optionId : prev.winningOptionId
      };
    });
  }, []);

  const sendCoPlayJoinAck = useCallback((sessionId = null, gameId = null) => {
    realtimeGameService.sendCoPlayJoinAck(sessionId, gameId);
  }, []);

  const navigateTogether = useCallback((tabId, activityId = null, extra = {}) => {
    if (roomState.status === 'connected' || roomState.roomCode) {
      realtimeGameService.sendActivityNavigate(activityId, tabId, extra);
    }
    if (onNavigateRef.current) {
      onNavigateRef.current(tabId, activityId, extra);
    }
  }, [roomState.status, roomState.roomCode]);

  const clearPendingInvite = useCallback(() => setPendingInviteRoom(null), []);
  const setPlayerInfo = useCallback((info) => realtimeGameService.setPlayerInfo(info), []);

  // Combined live roster with telemetry sorted by live score/distance
  const livePlayers = useMemo(() => {
    const base = roomState.players || [];
    return base
      .map((p) => {
        const tel = coPlayTelemetryMap[p.id] || p.telemetry || null;
        const mode = p.isSelf ? myCoPlayMode : (tel?.coPlayMode || p.coPlayMode || 'playing');
        return {
          ...p,
          coPlayMode: mode,
          telemetry: tel
        };
      })
      .sort((a, b) => {
        if (a.coPlayMode !== b.coPlayMode) return a.coPlayMode === 'playing' ? -1 : 1;
        const scoreDiff = (Number(b.telemetry?.score) || 0) - (Number(a.telemetry?.score) || 0);
        if (scoreDiff !== 0) return scoreDiff;
        const distDiff = (Number(b.telemetry?.dist) || 0) - (Number(a.telemetry?.dist) || 0);
        if (distDiff !== 0) return distDiff;
        return (Number(b.telemetry?.correct) || 0) - (Number(a.telemetry?.correct) || 0);
      });
  }, [roomState.players, coPlayTelemetryMap, myCoPlayMode]);

  const isInRoom = Boolean(roomState.roomCode && roomState.status !== 'idle');

  const value = useMemo(() => ({
    roomState,
    players: roomState.players || [],
    livePlayers,
    peers: roomState.peers || [],
    peerCount: roomState.peerCount || 1,
    isInRoom,
    isConnected: roomState.status === 'connected',
    isWaiting: roomState.status === 'waiting',
    isConnecting: roomState.status === 'connecting',
    chatMessages,
    floatingEmote,
    pendingInviteRoom,
    clearPendingInvite,
    createRoom,
    joinRoom,
    leaveRoom,
    sendTextChat,
    sendQuickChat,
    sendEmote,
    navigateTogether,
    setPlayerInfo,
    coPlaySession,
    pendingCoPlayLaunch,
    clearPendingCoPlayLaunch,
    coPlayTelemetryMap,
    myCoPlayMode,
    watchTargetId,
    setWatchTargetId,
    coPlayFeed,
    startCoPlaySession,
    endCoPlaySession,
    publishCoPlayTelemetry,
    publishExerciseAnswer,
    toggleCoPlayMode,
    sendCoPlayCheer,
    activeChoiceProposal,
    clearChoiceProposal,
    lastGameStateEvent,
    lastGameActionEvent,
    lastJoinAckEvent,
    subscribeCoPlayGameEvents,
    sendCoPlayGameState,
    sendCoPlayGameAction,
    proposeCoPlayChoice,
    voteCoPlayChoice,
    sendCoPlayJoinAck
  }), [
    roomState,
    livePlayers,
    isInRoom,
    chatMessages,
    floatingEmote,
    pendingInviteRoom,
    clearPendingInvite,
    createRoom,
    joinRoom,
    leaveRoom,
    sendTextChat,
    sendQuickChat,
    sendEmote,
    navigateTogether,
    setPlayerInfo,
    coPlaySession,
    pendingCoPlayLaunch,
    clearPendingCoPlayLaunch,
    coPlayTelemetryMap,
    myCoPlayMode,
    watchTargetId,
    coPlayFeed,
    startCoPlaySession,
    endCoPlaySession,
    publishCoPlayTelemetry,
    publishExerciseAnswer,
    toggleCoPlayMode,
    sendCoPlayCheer,
    activeChoiceProposal,
    clearChoiceProposal,
    lastGameStateEvent,
    lastGameActionEvent,
    lastJoinAckEvent,
    subscribeCoPlayGameEvents,
    sendCoPlayGameState,
    sendCoPlayGameAction,
    proposeCoPlayChoice,
    voteCoPlayChoice,
    sendCoPlayJoinAck
  ]);

  return (
    <CoStudyRoomContext.Provider value={value}>
      {children}
    </CoStudyRoomContext.Provider>
  );
}

export function useCoStudyRoom() {
  return useContext(CoStudyRoomContext);
}
