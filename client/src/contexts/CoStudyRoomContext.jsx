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

export function CoStudyRoomProvider({ children, onNavigateTab, addToast }) {
  const [roomState, setRoomState] = useState(() => realtimeGameService.getState());
  const [chatMessages, setChatMessages] = useState([]);
  const [floatingEmote, setFloatingEmote] = useState(null);
  const [pendingInviteRoom, setPendingInviteRoom] = useState(() => extractRoomCodeFromUrl());
  const onNavigateRef = useRef(onNavigateTab);
  const addToastRef = useRef(addToast);
  const emoteTimerRef = useRef(null);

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

  useEffect(() => {
    const unsubStatus = realtimeGameService.onStatusChange((nextState) => {
      setRoomState(nextState);
      if (nextState.joinedPeer) {
        appendChat({
          kind: 'system',
          text: `🎉 ${nextState.joinedPeer.avatar || '🐼'} ${nextState.joinedPeer.name || 'Bạn học'} đã vào phòng ${nextState.roomCode} (${nextState.peerCount || 2} người chơi)!`
        });
      } else if (nextState.isNewConnection && nextState.opponentInfo) {
        appendChat({
          kind: 'system',
          text: `🎉 ${nextState.opponentInfo.name || 'Bạn học'} đã vào phòng ${nextState.roomCode}!`
        });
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
        setFloatingEmote({
          id: Date.now(),
          emoji: msg.emoji,
          senderName: msg.senderName || 'Bạn học'
        });
        if (emoteTimerRef.current) clearTimeout(emoteTimerRef.current);
        emoteTimerRef.current = setTimeout(() => {
          setFloatingEmote((curr) => (curr && Date.now() - curr.id >= 2400 ? null : curr));
        }, 2600);
      } else if (msg.type === 'ACTIVITY_NAVIGATE' && msg.tabId) {
        addToastRef.current?.(
          `🚀 ${msg.senderName || 'Chủ phòng'} đã chuyển sang ${msg.extra?.label || 'hoạt động mới'}!`,
          'info'
        );
        if (onNavigateRef.current) {
          onNavigateRef.current(msg.tabId, msg.activityId, msg.extra);
        }
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, [appendChat]);

  const createRoom = useCallback((profile, customCode = null) => {
    setChatMessages([]);
    const code = realtimeGameService.createRoom(customCode, profile);
    appendChat({
      kind: 'system',
      text: `✨ Đã tạo phòng ${code}. Gửi mã hoặc link mời cho bạn ở máy khác!`
    });
    return code;
  }, [appendChat]);

  const joinRoom = useCallback((code, profile) => {
    const clean = String(code || '').toUpperCase().trim();
    if (!clean) return null;
    setChatMessages([]);
    setPendingInviteRoom(null);
    realtimeGameService.joinRoom(clean, profile);
    appendChat({
      kind: 'system',
      text: `🔗 Đang kết nối vào phòng ${clean}...`
    });
    return clean;
  }, [appendChat]);

  const leaveRoom = useCallback(() => {
    realtimeGameService.disconnect();
    setChatMessages([]);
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
    setFloatingEmote({
      id: Date.now(),
      emoji,
      senderName: 'Bạn'
    });
    if (emoteTimerRef.current) clearTimeout(emoteTimerRef.current);
    emoteTimerRef.current = setTimeout(() => {
      setFloatingEmote((curr) => (curr && Date.now() - curr.id >= 2400 ? null : curr));
    }, 2600);
  }, []);

  const navigateTogether = useCallback((tabId, activityId = null, extra = {}) => {
    if (roomState.status === 'connected') {
      realtimeGameService.sendActivityNavigate(activityId, tabId, extra);
    }
    if (onNavigateRef.current) {
      onNavigateRef.current(tabId, activityId, extra);
    }
  }, [roomState.status]);

  const clearPendingInvite = useCallback(() => setPendingInviteRoom(null), []);
  const setPlayerInfo = useCallback((info) => realtimeGameService.setPlayerInfo(info), []);

  const value = useMemo(() => ({
    roomState,
    players: roomState.players || [],
    peers: roomState.peers || [],
    peerCount: roomState.peerCount || 1,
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
    setPlayerInfo
  }), [
    roomState,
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
    setPlayerInfo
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
