import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  OPEN_ZOOM_CLASSROOM_EVENT,
  DEFAULT_LESSON_AGENDA_PRESETS,
  normalizeZoomCodeClient,
  zoomApi,
  buildZoomWebSocketUrl,
  readLocalTeacherNotesMap,
  writeLocalTeacherNote
} from '../services/zoomClassroomService.js';
import { canHostZoomClassroom } from '../services/accountSessionEngine.js';

const ZoomClassroomContext = createContext(null);

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' }
];

const EMPTY_WHITEBOARD = {
  activePageIndex: 0,
  pages: [{ id: 'p1', name: 'Trang 1', template: 'plain', strokes: [] }]
};

const EMPTY_TEACHER_NOTES = {
  id: '',
  roomCode: '',
  title: '',
  subject: 'song_ngu',
  agenda: [],
  privateNotes: '',
  studentEvals: {},
  homeworkSummary: '',
  whiteboardMeta: [],
  updatedAt: ''
};

function createClientSessionId() {
  return `zc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function resolveUserAvatar(user) {
  if (!user) return '🐼';
  const role = String(user.role || '').toLowerCase();
  if (role === 'admin') return '🛡️';
  if (role === 'teacher') return '👩‍🏫';
  if (role === 'parent') return '👨‍👩‍👧';
  if (canHostZoomClassroom(user)) return '🦄';
  return '🎓';
}

export function ZoomClassroomProvider({ currentUser: propUser = null, isAuthenticated: propAuth = null, activeAppTab: propTab = null, onNavigateTab, addToast, children }) {
  const [syncedCtx, setSyncedCtx] = useState(() => {
    let initAuth = false;
    let initUser = null;
    if (typeof window !== 'undefined') {
      try {
        initAuth = window.localStorage.getItem('kids_authenticated') === 'true';
        const raw = window.localStorage.getItem('v5_user_info');
        initUser = raw ? JSON.parse(raw) : null;
      } catch {}
    }
    return { currentUser: initUser, isAuthenticated: initAuth, activeAppTab: 'home' };
  });

  useEffect(() => {
    const onSync = (e) => {
      const d = e?.detail || {};
      setSyncedCtx({
        currentUser: d.currentUser || null,
        isAuthenticated: Boolean(d.isAuthenticated),
        activeAppTab: d.activeAppTab || 'home'
      });
    };
    window.addEventListener('kids-zoom-sync-context', onSync);
    return () => window.removeEventListener('kids-zoom-sync-context', onSync);
  }, []);

  const currentUser = propUser !== null ? propUser : syncedCtx.currentUser;
  const isAuthenticated = propAuth !== null ? propAuth : syncedCtx.isAuthenticated;
  const activeAppTab = propTab !== null ? propTab : syncedCtx.activeAppTab;

  const canHost = useMemo(() => canHostZoomClassroom(currentUser), [currentUser]);
  const clientIdRef = useRef(createClientSessionId());

  // UI Display Modes: 'closed' | 'lobby' | 'full' | 'mini' | 'pill'
  const [viewMode, setViewMode] = useState('closed');
  const [stageMode, setStageMode] = useState('split'); // 'video' | 'whiteboard' | 'split'
  const [activeSideTab, setActiveSideTab] = useState(() => (canHost ? 'teacher_notes' : 'summary'));

  // Active live rooms discovery
  const [activeRooms, setActiveRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);

  // Connected Zoom Session State
  const [connectionStatus, setConnectionStatus] = useState('idle'); // 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error'
  const [connectionError, setConnectionError] = useState('');
  const [liveInviteAlert, setLiveInviteAlert] = useState(null);
  const [dismissedInviteKey, setDismissedInviteKey] = useState('');
  const [passcodePrompt, setPasscodePrompt] = useState(null); // { roomCode, roomTitle, hostName, error }
  const [roomInfo, setRoomInfo] = useState(null);
  const [zoomState, setZoomState] = useState({
    title: '',
    subject: 'song_ngu',
    hostClientId: '',
    hostName: '',
    allowStudentDraw: false,
    allowStudentMic: true,
    allowStudentCam: true,
    locked: false,
    spotlightClientId: null,
    sharedSummary: '',
    activeTabHint: null,
    startedAt: 0
  });
  const [peers, setPeers] = useState([]);
  const [whiteboard, setWhiteboard] = useState(EMPTY_WHITEBOARD);
  const [chatMessages, setChatMessages] = useState([]);
  const [activePoll, setActivePoll] = useState(null);
  const [reactions, setReactions] = useState([]);
  const [navFollowBanner, setNavFollowBanner] = useState(null);

  // Local Media & Remote WebRTC Streams
  const [mediaState, setMediaState] = useState({
    micOn: false,
    camOn: false,
    screenSharing: false,
    handRaised: false,
    speaking: false
  });
  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({}); // clientId -> MediaStream

  // Teacher Private Notes State (Strictly Host/Teacher/Admin/Minh Anh ONLY!)
  const [teacherNotes, setTeacherNotes] = useState(EMPTY_TEACHER_NOTES);
  const [teacherNotesSaving, setTeacherNotesSaving] = useState(false);
  const [teacherNotesHistory, setTeacherNotesHistory] = useState([]);

  // Refs for WebSocket, WebRTC peers, streams, reconnect & laser callbacks
  const wsRef = useRef(null);
  const pingTimerRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const noteAutoSaveTimerRef = useRef(null);
  const peerConnectionsRef = useRef(new Map()); // targetClientId -> RTCPeerConnection
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const mediaStateRef = useRef(mediaState);
  const roomInfoRef = useRef(roomInfo);
  const isHostRef = useRef(canHost);
  const laserListenersRef = useRef(new Set());
  const manualLeaveRef = useRef(false);

  mediaStateRef.current = mediaState;
  roomInfoRef.current = roomInfo;
  isHostRef.current = canHost;

  const isInClass = Boolean(roomInfo?.roomCode) && connectionStatus !== 'idle';

  const sendWs = useCallback((payload) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    try {
      ws.send(JSON.stringify({ ...payload, _senderId: clientIdRef.current }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const subscribeLaserStrokes = useCallback((fn) => {
    laserListenersRef.current.add(fn);
    return () => {
      laserListenersRef.current.delete(fn);
    };
  }, []);

  const refreshActiveRooms = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setActiveRooms((prev) => (prev.length === 0 ? prev : []));
      return [];
    }
    if (!silent) setRoomsLoading(true);
    try {
      const res = await zoomApi.listActiveRooms();
      if (res?.ok && Array.isArray(res.rooms)) {
        const nextSig = res.rooms
          .map((r) => `${r.roomCode}:${r.peerCount || 0}:${r.status || ''}:${r.updatedAt || ''}:${r.locked ? 1 : 0}`)
          .join('|');
        setActiveRooms((prev) => {
          const prevSig = prev
            .map((r) => `${r.roomCode}:${r.peerCount || 0}:${r.status || ''}:${r.updatedAt || ''}:${r.locked ? 1 : 0}`)
            .join('|');
          return prevSig === nextSig ? prev : res.rooms;
        });
        return res.rooms;
      }
      return [];
    } catch {
      return [];
    } finally {
      if (!silent) setRoomsLoading(false);
    }
  }, [isAuthenticated]);

  const refreshTeacherNotesHistory = useCallback(async () => {
    if (!isAuthenticated || !canHost) {
      setTeacherNotesHistory([]);
      return [];
    }
    try {
      const res = await zoomApi.listTeacherNotesHistory(25);
      const cloudList = res?.ok && Array.isArray(res.history) ? res.history : [];
      const localMap = readLocalTeacherNotesMap();
      const mergedMap = new Map();
      for (const item of Object.values(localMap)) {
        if (item?.roomCode) mergedMap.set(item.roomCode, item);
      }
      for (const item of cloudList) {
        if (item?.roomCode) mergedMap.set(item.roomCode, item);
      }
      const list = Array.from(mergedMap.values()).sort((a, b) =>
        String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
      );
      setTeacherNotesHistory(list);
      return list;
    } catch {
      const localList = Object.values(readLocalTeacherNotesMap());
      setTeacherNotesHistory(localList);
      return localList;
    }
  }, [isAuthenticated, canHost]);

  // Live discovery poll when signed in: staggered boot fetch + 3-minute jittered fallback poll
  // (0ms real-time updates arrive instantly via SystemAdminDO WebSocket `kids-zoom-class-event`!)
  useEffect(() => {
    if (!isAuthenticated) {
      setActiveRooms([]);
      setLiveInviteAlert(null);
      return undefined;
    }
    const bootDelayMs = 800 + Math.floor(Math.random() * 1800);
    const bootTimer = setTimeout(() => {
      refreshActiveRooms(true);
    }, bootDelayMs);
    const fallbackPollMs = 180000 + Math.floor(Math.random() * 45000);
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden && !roomInfoRef.current?.roomCode) {
        refreshActiveRooms(true);
      }
    }, fallbackPollMs);
    return () => {
      clearTimeout(bootTimer);
      clearInterval(id);
    };
  }, [isAuthenticated, refreshActiveRooms]);

  // 0-second Real-Time Global Zoom Class Events (pushed via SystemAdminDO WebSocket to ALL online users!)
  useEffect(() => {
    const onZoomGlobalEvent = (e) => {
      const msg = e?.detail || {};
      const action = String(msg.action || '');
      const room = msg.room || null;
      if (action === 'ended' && room?.roomCode) {
        setActiveRooms((prev) => prev.filter((r) => r.roomCode !== room.roomCode));
        setLiveInviteAlert((prev) => (prev?.room?.roomCode === room.roomCode ? null : prev));
        return;
      }
      if (room?.roomCode && (action === 'opened' || action === 'updated' || action === 'invite')) {
        setActiveRooms((prev) => {
          const filtered = prev.filter((r) => r.roomCode !== room.roomCode);
          return [room, ...filtered].slice(0, 24);
        });
        const currentlyInThisRoom = roomInfoRef.current?.roomCode === room.roomCode;
        if (!currentlyInThisRoom && (action === 'opened' || action === 'invite')) {
          const alertKey = `${room.roomCode}:${msg.inviteNonce || action}:${room.startedAt || ''}`;
          setLiveInviteAlert({
            key: alertKey,
            room,
            message: msg.message || `${room.hostAvatar || '👩‍🏫'} ${room.hostName || 'Giáo viên'} vừa mở lớp Zoom "${room.title}" (${room.roomCode})!`,
            at: Date.now()
          });
          if (action === 'invite') {
            setDismissedInviteKey('');
          }
          addToast?.(
            `🎥 ${room.hostName || 'Giáo viên'} đang mở lớp Zoom "${room.title}" (${room.roomCode})!`,
            'info',
            5000
          );
        }
      }
    };
    window.addEventListener('kids-zoom-class-event', onZoomGlobalEvent);
    return () => window.removeEventListener('kids-zoom-class-event', onZoomGlobalEvent);
  }, [addToast]);

  // Reset side tab cleanly if user role switches to student/parent
  useEffect(() => {
    if (!canHost && activeSideTab === 'teacher_notes') {
      setActiveSideTab('summary');
    }
  }, [canHost, activeSideTab]);

  // ─── WebRTC Helpers ───
  const getActiveOutgoingStream = useCallback(() => {
    return screenStreamRef.current || localStreamRef.current || null;
  }, []);

  const closePeerConnection = useCallback((targetClientId) => {
    const pc = peerConnectionsRef.current.get(targetClientId);
    if (pc) {
      try { pc.onicecandidate = null; pc.ontrack = null; pc.close(); } catch {}
      peerConnectionsRef.current.delete(targetClientId);
    }
    setRemoteStreams((prev) => {
      if (!prev[targetClientId]) return prev;
      const copy = { ...prev };
      delete copy[targetClientId];
      return copy;
    });
  }, []);

  const closeAllPeerConnections = useCallback(() => {
    for (const cid of Array.from(peerConnectionsRef.current.keys())) {
      closePeerConnection(cid);
    }
    peerConnectionsRef.current.clear();
    setRemoteStreams({});
  }, [closePeerConnection]);

  const createPeerConnection = useCallback((targetClientId) => {
    if (typeof RTCPeerConnection === 'undefined') return null;
    const existing = peerConnectionsRef.current.get(targetClientId);
    if (existing && existing.connectionState !== 'closed' && existing.connectionState !== 'failed') {
      return existing;
    }
    if (existing) closePeerConnection(targetClientId);

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    peerConnectionsRef.current.set(targetClientId, pc);

    const outStream = getActiveOutgoingStream();
    if (outStream) {
      for (const track of outStream.getTracks()) {
        try { pc.addTrack(track, outStream); } catch {}
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendWs({
          type: 'ZOOM_RTC_ICE',
          targetClientId,
          candidate: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate
        });
      }
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams?.[0] || new MediaStream([ev.track]);
      setRemoteStreams((prev) => ({ ...prev, [targetClientId]: stream }));
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        closePeerConnection(targetClientId);
      }
    };

    return pc;
  }, [closePeerConnection, getActiveOutgoingStream, sendWs]);

  const initiateRtcOfferTo = useCallback(async (targetClientId) => {
    if (!targetClientId || targetClientId === clientIdRef.current) return;
    const pc = createPeerConnection(targetClientId);
    if (!pc) return;
    try {
      const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
      await pc.setLocalDescription(offer);
      sendWs({
        type: 'ZOOM_RTC_OFFER',
        targetClientId,
        sdp: pc.localDescription
      });
    } catch {}
  }, [createPeerConnection, sendWs]);

  const renegotiateAllPeers = useCallback(async (nextStream) => {
    for (const [cid, pc] of peerConnectionsRef.current.entries()) {
      try {
        const senders = pc.getSenders();
        if (nextStream) {
          for (const track of nextStream.getTracks()) {
            const existingSender = senders.find((s) => s.track && s.track.kind === track.kind);
            if (existingSender) {
              await existingSender.replaceTrack(track);
            } else {
              pc.addTrack(track, nextStream);
            }
          }
        }
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
        await pc.setLocalDescription(offer);
        sendWs({ type: 'ZOOM_RTC_OFFER', targetClientId: cid, sdp: pc.localDescription });
      } catch {}
    }
  }, [sendWs]);

  const stopLocalMediaTracks = useCallback(() => {
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) {
        try { t.stop(); } catch {}
      }
      localStreamRef.current = null;
      setLocalStream(null);
    }
    if (screenStreamRef.current) {
      for (const t of screenStreamRef.current.getTracks()) {
        try { t.stop(); } catch {}
      }
      screenStreamRef.current = null;
      setScreenStream(null);
    }
    setMediaState({ micOn: false, camOn: false, screenSharing: false, handRaised: false, speaking: false });
  }, []);

  const teardownSocketAndMedia = useCallback(() => {
    if (pingTimerRef.current) { clearInterval(pingTimerRef.current); pingTimerRef.current = null; }
    if (reconnectTimerRef.current) { clearTimeout(reconnectTimerRef.current); reconnectTimerRef.current = null; }
    if (noteAutoSaveTimerRef.current) { clearTimeout(noteAutoSaveTimerRef.current); noteAutoSaveTimerRef.current = null; }
    if (wsRef.current) {
      try {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close(1000, 'LEAVE');
      } catch {}
      wsRef.current = null;
    }
    closeAllPeerConnections();
    stopLocalMediaTracks();
  }, [closeAllPeerConnections, stopLocalMediaTracks]);

  // ─── Incoming WebSocket Handler ───
  const handleWsFrame = useCallback(async (msg) => {
    if (!msg || typeof msg !== 'object') return;
    const type = msg.type;

    if (type === 'ZOOM_ROOM_SNAPSHOT') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      if (msg.zoomState) setZoomState((prev) => ({ ...prev, ...msg.zoomState }));
      if (msg.whiteboard?.pages?.length) setWhiteboard(msg.whiteboard);
      if (Array.isArray(msg.chat)) setChatMessages(msg.chat);
      setActivePoll(msg.activePoll || null);
      if (isHostRef.current && msg.teacherNotes) {
        setTeacherNotes((prev) => ({ ...prev, ...msg.teacherNotes }));
      }
      // Establish WebRTC mesh offers politely with existing peers
      if (Array.isArray(msg.peers)) {
        for (const p of msg.peers) {
          if (p.clientId && p.clientId !== clientIdRef.current && clientIdRef.current < p.clientId) {
            initiateRtcOfferTo(p.clientId);
          }
        }
      }
      return;
    }

    if (type === 'ZOOM_PEER_JOINED') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      const joinedCid = msg.peer?.clientId;
      if (joinedCid && joinedCid !== clientIdRef.current) {
        addToast?.(`${msg.peer?.avatar || '🎓'} ${msg.peer?.name || 'Thành viên'} vừa vào lớp Zoom!`, 'info', 3000);
        if (clientIdRef.current < joinedCid || getActiveOutgoingStream()) {
          initiateRtcOfferTo(joinedCid);
        }
      }
      return;
    }

    if (type === 'ZOOM_PEER_LEFT' || type === 'RELAY_PEER_LEFT') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      if (msg.clientId) closePeerConnection(msg.clientId);
      return;
    }

    if (type === 'ZOOM_MEDIA_STATE') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      return;
    }

    if (type === 'ZOOM_STATE_PATCH') {
      if (msg.zoomState) setZoomState((prev) => ({ ...prev, ...msg.zoomState }));
      return;
    }

    if (type === 'ZOOM_CHAT_MSG' && msg.message) {
      setChatMessages((prev) => [...prev.slice(-99), msg.message]);
      return;
    }

    if (type === 'ZOOM_REACTION') {
      const rid = `re_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setReactions((prev) => [...prev.slice(-10), { id: rid, name: msg.name, emoji: msg.emoji }]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== rid));
      }, 3200);
      return;
    }

    if (type === 'ZOOM_WB_STROKE' && msg.stroke) {
      if (msg.stroke.tool === 'laser') {
        for (const fn of laserListenersRef.current) {
          try { fn(msg.stroke); } catch {}
        }
        return;
      }
      setWhiteboard((prev) => {
        const idx = Math.max(0, Math.min(prev.pages.length - 1, Number(msg.pageIndex ?? prev.activePageIndex) || 0));
        const nextPages = prev.pages.map((p, i) => (
          i === idx ? { ...p, strokes: [...p.strokes.slice(-449), msg.stroke] } : p
        ));
        return { ...prev, pages: nextPages };
      });
      return;
    }

    if (type === 'ZOOM_WB_SYNC') {
      if (msg.whiteboard?.pages?.length) setWhiteboard(msg.whiteboard);
      if (typeof msg.allowStudentDraw === 'boolean') {
        setZoomState((prev) => ({ ...prev, allowStudentDraw: msg.allowStudentDraw }));
      }
      return;
    }

    if (type === 'ZOOM_POLL_SYNC') {
      setActivePoll(msg.activePoll || null);
      return;
    }

    if (type === 'ZOOM_BROADCAST_SUMMARY') {
      setZoomState((prev) => ({ ...prev, sharedSummary: msg.summary || '' }));
      addToast?.(`📌 ${msg.hostName || 'Giáo viên'} vừa gửi Tóm Tắt & Bài Tập Về Nhà cho cả lớp!`, 'success', 4500);
      return;
    }

    if (type === 'ZOOM_NAV_FOLLOW' && msg.tabId) {
      setNavFollowBanner({
        tabId: msg.tabId,
        label: msg.label || 'Trang bài học',
        hostName: msg.hostName || 'Giáo viên',
        at: Date.now()
      });
      return;
    }

    if (type === 'ZOOM_TEACHER_NOTE_SYNC' && isHostRef.current && msg.notes) {
      setTeacherNotes((prev) => ({ ...prev, ...msg.notes }));
      return;
    }

    if (type === 'ZOOM_MUTE_ALL') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      if (!isHostRef.current) {
        if (localStreamRef.current) {
          for (const t of localStreamRef.current.getAudioTracks()) t.enabled = false;
        }
        setMediaState((prev) => ({ ...prev, micOn: false, speaking: false }));
        addToast?.(`🔇 ${msg.byName || 'Giáo viên'} đã tắt mic toàn lớp để giữ trật tự.`, 'info');
      }
      return;
    }

    if (type === 'ZOOM_LOWER_ALL_HANDS') {
      if (Array.isArray(msg.peers)) setPeers(msg.peers);
      setMediaState((prev) => ({ ...prev, handRaised: false }));
      return;
    }

    if (type === 'ZOOM_END_CLASS') {
      manualLeaveRef.current = true;
      teardownSocketAndMedia();
      setConnectionStatus('idle');
      setRoomInfo(null);
      setPeers([]);
      setViewMode('closed');
      addToast?.(`🔔 ${msg.byName || 'Giáo viên'} đã kết thúc buổi học Zoom. Hẹn gặp lại!`, 'info', 5000);
      refreshActiveRooms(true);
      return;
    }

    if (type === 'ZOOM_ERROR' && msg.error) {
      addToast?.(`🔒 ${msg.error}`, 'error', 4500);
      return;
    }

    // WebRTC Signaling Frames
    if (type === 'ZOOM_RTC_OFFER' && msg.fromClientId && msg.sdp) {
      const pc = createPeerConnection(msg.fromClientId);
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendWs({ type: 'ZOOM_RTC_ANSWER', targetClientId: msg.fromClientId, sdp: pc.localDescription });
      } catch {}
      return;
    }

    if (type === 'ZOOM_RTC_ANSWER' && msg.fromClientId && msg.sdp) {
      const pc = peerConnectionsRef.current.get(msg.fromClientId);
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
      } catch {}
      return;
    }

    if (type === 'ZOOM_RTC_ICE' && msg.fromClientId && msg.candidate) {
      const pc = peerConnectionsRef.current.get(msg.fromClientId);
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
      } catch {}
    }
  }, [addToast, closePeerConnection, createPeerConnection, getActiveOutgoingStream, initiateRtcOfferTo, refreshActiveRooms, sendWs, teardownSocketAndMedia]);

  const connectZoomWebSocket = useCallback((roomObj, { intent = 'join', passcode = '' } = {}) => {
    teardownSocketAndMedia();
    manualLeaveRef.current = false;
    setConnectionStatus('connecting');

    const userName = String(currentUser?.displayName || currentUser?.name || currentUser?.username || 'Học Viên').slice(0, 48);
    const userAvatar = resolveUserAvatar(currentUser);
    const wsUrl = buildZoomWebSocketUrl({
      roomCode: roomObj.roomCode,
      clientId: clientIdRef.current,
      name: userName,
      avatar: userAvatar,
      intent,
      title: roomObj.title || '',
      subject: roomObj.subject || 'song_ngu',
      passcode
    });

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionStatus('connected');
      setConnectionError('');
      sendWs({ type: 'ZOOM_REQUEST_SNAPSHOT' });
      sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: { ...mediaStateRef.current, currentTab: activeAppTab } });
      pingTimerRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          try { ws.send('__PING__'); } catch {}
        }
      }, 22000);
    };

    ws.onmessage = (ev) => {
      if (ev.data === '__PONG__') return;
      try {
        const parsed = JSON.parse(ev.data);
        handleWsFrame(parsed);
      } catch {}
    };

    ws.onerror = () => {
      setConnectionError('Kết nối phòng Zoom gặp trục trặc mạng. Vui lòng bấm "Thử kết nối lại" nếu chưa thấy thành viên.');
    };

    ws.onclose = (ev) => {
      if (pingTimerRef.current) { clearInterval(pingTimerRef.current); pingTimerRef.current = null; }
      if (manualLeaveRef.current) return;
      const fatalCodes = new Set([1008, 4001, 4003]);
      if (fatalCodes.has(ev?.code)) {
        setConnectionStatus('error');
        setConnectionError(ev?.reason || 'Phòng Zoom từ chối kết nối (có thể đã bị khóa hoặc hết phiên đăng nhập).');
        addToast?.(`🔒 ${ev?.reason || 'Không thể giữ kết nối phòng Zoom.'}`, 'error', 5000);
        return;
      }
      setConnectionStatus('reconnecting');
      setConnectionError('Đang tự động kết nối lại phòng Zoom...');
      reconnectTimerRef.current = setTimeout(() => {
        if (!manualLeaveRef.current && roomInfoRef.current?.roomCode) {
          connectZoomWebSocket(roomInfoRef.current, { intent: isHostRef.current ? 'host' : 'join', passcode });
        }
      }, 2500);
    };
  }, [activeAppTab, currentUser, handleWsFrame, sendWs, teardownSocketAndMedia]);

  // Load Teacher Private Notes whenever Host enters a Zoom room
  const loadTeacherNotesForRoom = useCallback(async (roomObj) => {
    if (!isHostRef.current || !roomObj?.roomCode) return;
    const localMap = readLocalTeacherNotesMap();
    const localDraft = localMap[roomObj.roomCode];
    const baseNote = {
      ...EMPTY_TEACHER_NOTES,
      id: `zn_${roomObj.roomCode}`,
      roomCode: roomObj.roomCode,
      title: roomObj.title || `Buổi học ${roomObj.roomCode}`,
      subject: roomObj.subject || 'song_ngu',
      agenda: Array.isArray(roomObj.agenda) && roomObj.agenda.length > 0
        ? roomObj.agenda
        : (DEFAULT_LESSON_AGENDA_PRESETS[roomObj.subject] || DEFAULT_LESSON_AGENDA_PRESETS.song_ngu),
      ...(localDraft || {})
    };
    setTeacherNotes(baseNote);

    const res = await zoomApi.getTeacherNotes(roomObj.roomCode);
    if (res?.ok && res.notes) {
      const merged = {
        ...baseNote,
        ...res.notes,
        agenda: Array.isArray(res.notes.agenda) && res.notes.agenda.length > 0 ? res.notes.agenda : baseNote.agenda,
        privateNotes: res.notes.privateNotes || baseNote.privateNotes || '',
        studentEvals: Object.keys(res.notes.studentEvals || {}).length > 0 ? res.notes.studentEvals : (baseNote.studentEvals || {}),
        homeworkSummary: res.notes.homeworkSummary || baseNote.homeworkSummary || ''
      };
      setTeacherNotes(merged);
      writeLocalTeacherNote(roomObj.roomCode, merged);
    }
  }, []);

  // ─── Host Only: Create & Open a New Zoom Classroom ───
  const createAndStartZoomClass = useCallback(async (payload = {}) => {
    if (!canHost) {
      addToast?.('🔒 Chỉ Giáo viên, Admin và Tài khoản Nguyễn Ngọc Minh Anh mới có quyền mở phòng Zoom học bài!', 'error', 5000);
      return { ok: false, code: 'ZOOM_HOST_FORBIDDEN' };
    }
    const res = await zoomApi.createRoom({
      ...payload,
      announceToSystem: payload.announceToSystem !== false,
      postToChat: payload.postToChat !== false
    });
    if (!res?.ok || !res.room) {
      addToast?.(`⚠️ ${res?.error || 'Không thể mở phòng Zoom.'}`, 'error', 4500);
      return res;
    }
    const createdRoom = res.room;
    setRoomInfo(createdRoom);
    setConnectionError('');
    setLiveInviteAlert(null);
    setZoomState((prev) => ({
      ...prev,
      title: createdRoom.title,
      subject: createdRoom.subject,
      hostName: createdRoom.hostName,
      allowStudentDraw: Boolean(createdRoom.allowStudentDraw),
      allowStudentMic: createdRoom.allowStudentMic !== false,
      allowStudentCam: createdRoom.allowStudentCam !== false,
      locked: Boolean(createdRoom.locked),
      sharedSummary: createdRoom.sharedSummary || '',
      startedAt: Date.now()
    }));
    setWhiteboard(EMPTY_WHITEBOARD);
    setChatMessages([]);
    setActivePoll(null);
    setActiveSideTab('participants');
    setViewMode('full');
    connectZoomWebSocket(createdRoom, { intent: 'host', passcode: payload.passcode || '' });
    loadTeacherNotesForRoom(createdRoom);
    refreshActiveRooms(true);
    addToast?.(`🎥 Đã mở phòng Zoom "${createdRoom.title}" (${createdRoom.roomCode}) & đã phát thông báo mời cả hệ thống!`, 'success', 5000);
    return { ok: true, room: createdRoom };
  }, [addToast, canHost, connectZoomWebSocket, loadTeacherNotesForRoom, refreshActiveRooms]);

  // ─── Join an Existing Open Zoom Classroom (Students, Parents, Co-Teachers, Admin) ───
  const joinZoomClass = useCallback(async (rawRoomCode, passcode = '') => {
    const code = normalizeZoomCodeClient(rawRoomCode);
    if (!code) {
      addToast?.('⚠️ Vui lòng nhập mã phòng Zoom hợp lệ (ví dụ: ZOOM-AB12 hoặc link mời).', 'error');
      return { ok: false, error: 'Mã phòng không hợp lệ' };
    }
    const res = await zoomApi.getJoinInfo(code, passcode);
    if (!res?.ok || !res.room) {
      if (res?.code === 'ZOOM_PASSCODE_REQUIRED' || res?.requiresPasscode) {
        setPasscodePrompt({
          roomCode: code,
          roomTitle: res?.roomTitle || `Lớp Zoom ${code}`,
          hostName: res?.hostName || 'Giáo viên',
          error: passcode ? 'Mật khẩu chưa chính xác. Vui lòng thử lại!' : ''
        });
        return res;
      }
      addToast?.(`🔒 ${res?.error || 'Không thể vào phòng Zoom này.'}`, 'error', 5000);
      return res;
    }
    setPasscodePrompt(null);
    setLiveInviteAlert(null);
    setConnectionError('');
    const joinedRoom = res.room;
    setRoomInfo(joinedRoom);
    setZoomState((prev) => ({
      ...prev,
      title: joinedRoom.title,
      subject: joinedRoom.subject,
      hostName: joinedRoom.hostName,
      allowStudentDraw: Boolean(joinedRoom.allowStudentDraw),
      allowStudentMic: joinedRoom.allowStudentMic !== false,
      allowStudentCam: joinedRoom.allowStudentCam !== false,
      locked: Boolean(joinedRoom.locked),
      sharedSummary: joinedRoom.sharedSummary || '',
      startedAt: Date.parse(joinedRoom.startedAt) || Date.now()
    }));
    setActiveSideTab(canHost ? 'teacher_notes' : 'chat');
    setViewMode('full');
    connectZoomWebSocket(joinedRoom, { intent: canHost ? 'host' : 'join', passcode });
    if (canHost) {
      loadTeacherNotesForRoom(joinedRoom);
    }
    addToast?.(`🎓 Đã vào lớp Zoom "${joinedRoom.title}" (${joinedRoom.roomCode})!`, 'success', 3800);
    return { ok: true, room: joinedRoom };
  }, [addToast, canHost, connectZoomWebSocket, loadTeacherNotesForRoom]);

  // Broadcast live Zoom Invite popup + Chat Card to EVERY online user
  const inviteClassEverywhere = useCallback(async ({ message = '', postToChat = true, channel = 'general' } = {}) => {
    if (!canHost || !roomInfo?.roomCode) return { ok: false };
    const res = await zoomApi.inviteRoom(roomInfo.roomCode, { message, postToChat, channel });
    if (res?.ok) {
      addToast?.(
        `📢 Đã phát lời mời vào lớp ${roomInfo.roomCode} tới ${res.notifiedClients || 0} thiết bị online${postToChat ? ' & đăng thẻ vào Kênh Chat Chung' : ''}!`,
        'success',
        4500
      );
    } else {
      addToast?.(`⚠️ ${res?.error || 'Không gửi được lời mời.'}`, 'error', 4000);
    }
    return res;
  }, [addToast, canHost, roomInfo]);

  const forceSyncPeers = useCallback(() => {
    if (!roomInfoRef.current?.roomCode) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      connectZoomWebSocket(roomInfoRef.current, { intent: isHostRef.current ? 'host' : 'join' });
      addToast?.('🔄 Đang kết nối lại phòng Zoom để đồng bộ danh sách lớp...', 'info', 2500);
      return;
    }
    sendWs({ type: 'ZOOM_REQUEST_SNAPSHOT' });
    addToast?.('🔄 Đã làm mới danh sách thành viên trong lớp!', 'success', 2000);
  }, [addToast, connectZoomWebSocket, sendWs]);

  const leaveZoomClass = useCallback(() => {
    manualLeaveRef.current = true;
    teardownSocketAndMedia();
    setConnectionStatus('idle');
    setRoomInfo(null);
    setPeers([]);
    setNavFollowBanner(null);
    setViewMode('closed');
    refreshActiveRooms(true);
    addToast?.('👋 Bạn đã rời phòng học Zoom.', 'info');
  }, [addToast, refreshActiveRooms, teardownSocketAndMedia]);

  const endZoomClassForAll = useCallback(async () => {
    if (!canHost || !roomInfo?.roomCode) return;
    const code = roomInfo.roomCode;
    // Save final teacher notes before closing
    try {
      writeLocalTeacherNote(code, teacherNotes);
      await zoomApi.saveTeacherNotes(code, { ...teacherNotes, publishSummary: true });
    } catch {}
    sendWs({ type: 'ZOOM_END_CLASS' });
    await zoomApi.endRoom(code);
    manualLeaveRef.current = true;
    teardownSocketAndMedia();
    setConnectionStatus('idle');
    setRoomInfo(null);
    setPeers([]);
    setNavFollowBanner(null);
    setViewMode('closed');
    refreshActiveRooms(true);
    addToast?.(`✅ Đã kết thúc lớp Zoom ${code} và lưu trọn vẹn Ghi Chú Giáo Viên!`, 'success', 4500);
  }, [addToast, canHost, refreshActiveRooms, roomInfo, sendWs, teacherNotes, teardownSocketAndMedia]);

  // ─── Media Controls (Mic, Camera, Screen Share, Raise Hand) ───
  const toggleMic = useCallback(async () => {
    if (!canHost && zoomState.allowStudentMic === false) {
      addToast?.('🔇 Giáo viên đang tạm khóa mic học viên.', 'info');
      return;
    }
    const nextMic = !mediaStateRef.current.micOn;
    try {
      if (nextMic) {
        if (!localStreamRef.current || localStreamRef.current.getAudioTracks().length === 0) {
          if (!navigator?.mediaDevices?.getUserMedia) {
            throw new Error('Trình duyệt không hỗ trợ micro.');
          }
          const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (localStreamRef.current) {
            for (const track of audioStream.getAudioTracks()) localStreamRef.current.addTrack(track);
          } else {
            localStreamRef.current = audioStream;
          }
          setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
          await renegotiateAllPeers(getActiveOutgoingStream());
        } else {
          for (const t of localStreamRef.current.getAudioTracks()) t.enabled = true;
        }
      } else if (localStreamRef.current) {
        for (const t of localStreamRef.current.getAudioTracks()) t.enabled = false;
      }
      const nextState = { ...mediaStateRef.current, micOn: nextMic };
      setMediaState(nextState);
      sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: nextState });
    } catch (err) {
      addToast?.(`🎙️ Không bật được Micro (${err?.message || 'Chưa cấp quyền'}). Lớp vẫn hoạt động bình thường!`, 'info', 4200);
    }
  }, [addToast, canHost, getActiveOutgoingStream, renegotiateAllPeers, sendWs, zoomState.allowStudentMic]);

  const toggleCam = useCallback(async () => {
    if (!canHost && zoomState.allowStudentCam === false) {
      addToast?.('📷 Giáo viên đang tạm tắt camera học viên.', 'info');
      return;
    }
    const nextCam = !mediaStateRef.current.camOn;
    try {
      if (nextCam) {
        if (!localStreamRef.current || localStreamRef.current.getVideoTracks().length === 0) {
          if (!navigator?.mediaDevices?.getUserMedia) {
            throw new Error('Thiết bị không có Camera.');
          }
          const camStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 20 } }
          });
          if (localStreamRef.current) {
            for (const track of camStream.getVideoTracks()) localStreamRef.current.addTrack(track);
          } else {
            localStreamRef.current = camStream;
          }
          setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
          await renegotiateAllPeers(getActiveOutgoingStream());
        } else {
          for (const t of localStreamRef.current.getVideoTracks()) t.enabled = true;
        }
      } else if (localStreamRef.current) {
        for (const t of localStreamRef.current.getVideoTracks()) t.enabled = false;
      }
      const nextState = { ...mediaStateRef.current, camOn: nextCam };
      setMediaState(nextState);
      sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: nextState });
    } catch (err) {
      addToast?.(`📷 Không mở được Camera (${err?.message || 'Chưa cấp quyền'}). Đã dùng chế độ Avatar lớp học!`, 'info', 4200);
    }
  }, [addToast, canHost, getActiveOutgoingStream, renegotiateAllPeers, sendWs, zoomState.allowStudentCam]);

  const toggleScreenShare = useCallback(async () => {
    const nextShare = !mediaStateRef.current.screenSharing;
    if (!nextShare) {
      if (screenStreamRef.current) {
        for (const t of screenStreamRef.current.getTracks()) {
          try { t.stop(); } catch {}
        }
        screenStreamRef.current = null;
        setScreenStream(null);
      }
      const nextState = { ...mediaStateRef.current, screenSharing: false };
      setMediaState(nextState);
      sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: nextState });
      await renegotiateAllPeers(localStreamRef.current);
      return;
    }
    try {
      if (!navigator?.mediaDevices?.getDisplayMedia) {
        throw new Error('Thiết bị không hỗ trợ chia sẻ màn hình');
      }
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      screenStreamRef.current = display;
      setScreenStream(display);
      const videoTrack = display.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          screenStreamRef.current = null;
          setScreenStream(null);
          const reverted = { ...mediaStateRef.current, screenSharing: false };
          setMediaState(reverted);
          sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: reverted });
          renegotiateAllPeers(localStreamRef.current);
        };
      }
      const nextState = { ...mediaStateRef.current, screenSharing: true };
      setMediaState(nextState);
      sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: nextState });
      await renegotiateAllPeers(display);
      addToast?.('🖥️ Đang chia sẻ màn hình trực tiếp cho cả lớp Zoom!', 'success');
    } catch (err) {
      addToast?.(`🖥️ Chưa chia sẻ màn hình (${err?.message || 'Đã hủy'}).`, 'info');
    }
  }, [addToast, renegotiateAllPeers, sendWs]);

  const toggleRaiseHand = useCallback(() => {
    const nextHand = !mediaStateRef.current.handRaised;
    const nextState = { ...mediaStateRef.current, handRaised: nextHand };
    setMediaState(nextState);
    sendWs({ type: 'ZOOM_MEDIA_STATE', mediaState: nextState });
    if (nextHand) sendWs({ type: 'ZOOM_REACTION', emoji: '✋' });
  }, [sendWs]);

  // ─── Whiteboard Synced Actions ───
  const emitWhiteboardStroke = useCallback((stroke, pageIndex = whiteboard.activePageIndex) => {
    if (!canHost && !zoomState.allowStudentDraw) {
      addToast?.('🔒 Giáo viên đang khóa quyền vẽ bảng trắng của học viên.', 'info');
      return;
    }
    const clean = {
      ...stroke,
      id: stroke.id || `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      authorId: clientIdRef.current,
      authorName: currentUser?.displayName || currentUser?.username || 'Giáo Viên'
    };
    if (clean.tool !== 'laser') {
      setWhiteboard((prev) => {
        const idx = Math.max(0, Math.min(prev.pages.length - 1, Number(pageIndex) || 0));
        return {
          ...prev,
          pages: prev.pages.map((p, i) => (i === idx ? { ...p, strokes: [...p.strokes.slice(-449), clean] } : p))
        };
      });
    }
    sendWs({ type: 'ZOOM_WB_STROKE', pageIndex, stroke: clean });
  }, [addToast, canHost, currentUser, sendWs, whiteboard.activePageIndex, zoomState.allowStudentDraw]);

  const undoWhiteboard = useCallback(() => {
    if (!canHost && !zoomState.allowStudentDraw) return;
    setWhiteboard((prev) => {
      const idx = prev.activePageIndex;
      const pages = prev.pages.map((p, i) => {
        if (i !== idx || p.strokes.length === 0) return p;
        if (canHost) return { ...p, strokes: p.strokes.slice(0, -1) };
        const copy = [...p.strokes];
        for (let k = copy.length - 1; k >= 0; k -= 1) {
          if (copy[k]?.authorId === clientIdRef.current) {
            copy.splice(k, 1);
            break;
          }
        }
        return { ...p, strokes: copy };
      });
      return { ...prev, pages };
    });
    sendWs({ type: 'ZOOM_WB_UNDO', pageIndex: whiteboard.activePageIndex });
  }, [canHost, sendWs, whiteboard.activePageIndex, zoomState.allowStudentDraw]);

  const clearWhiteboardPage = useCallback(() => {
    if (!canHost) return;
    setWhiteboard((prev) => ({
      ...prev,
      pages: prev.pages.map((p, i) => (i === prev.activePageIndex ? { ...p, strokes: [] } : p))
    }));
    sendWs({ type: 'ZOOM_WB_CLEAR', pageIndex: whiteboard.activePageIndex });
  }, [canHost, sendWs, whiteboard.activePageIndex]);

  const addWhiteboardPage = useCallback((template = 'plain') => {
    if (!canHost) return;
    setWhiteboard((prev) => {
      if (prev.pages.length >= 15) return prev;
      const nextNum = prev.pages.length + 1;
      const pages = [...prev.pages, { id: `p_${Date.now()}_${nextNum}`, name: `Trang ${nextNum}`, template, strokes: [] }];
      return { activePageIndex: pages.length - 1, pages };
    });
    sendWs({ type: 'ZOOM_WB_PAGE_ADD', template });
  }, [canHost, sendWs]);

  const selectWhiteboardPage = useCallback((pageIndex) => {
    if (!canHost) return;
    setWhiteboard((prev) => ({
      ...prev,
      activePageIndex: Math.max(0, Math.min(prev.pages.length - 1, Number(pageIndex) || 0))
    }));
    sendWs({ type: 'ZOOM_WB_PAGE_SELECT', pageIndex });
  }, [canHost, sendWs]);

  const setWhiteboardTemplate = useCallback((template) => {
    if (!canHost) return;
    setWhiteboard((prev) => ({
      ...prev,
      pages: prev.pages.map((p, i) => (i === prev.activePageIndex ? { ...p, template } : p))
    }));
    sendWs({ type: 'ZOOM_WB_TEMPLATE', pageIndex: whiteboard.activePageIndex, template });
  }, [canHost, sendWs, whiteboard.activePageIndex]);

  const toggleStudentDrawPermission = useCallback(() => {
    if (!canHost) return;
    const nextVal = !zoomState.allowStudentDraw;
    setZoomState((prev) => ({ ...prev, allowStudentDraw: nextVal }));
    sendWs({ type: 'ZOOM_WB_PERMISSION', allowStudentDraw: nextVal });
    if (roomInfo?.roomCode) {
      zoomApi.updateRoom(roomInfo.roomCode, { allowStudentDraw: nextVal }).catch(() => {});
    }
    addToast?.(nextVal ? '✏️ Đã mở quyền cho học viên cùng viết lên Bảng Trắng!' : '🔒 Đã khóa Bảng Trắng — chỉ Giáo viên viết.', 'info');
  }, [addToast, canHost, roomInfo, sendWs, zoomState.allowStudentDraw]);

  // ─── Teacher Private Notes Actions (Strictly Host / Teacher / Admin / Minh Anh ONLY) ───
  const saveTeacherNotesNow = useCallback(async (overrideNotes = null, { publishSummary = false, silent = false } = {}) => {
    if (!canHost) return { ok: false };
    const payload = overrideNotes || teacherNotes;
    const code = payload.roomCode || roomInfo?.roomCode;
    if (!code) return { ok: false };
    setTeacherNotesSaving(true);
    writeLocalTeacherNote(code, payload);
    sendWs({ type: 'ZOOM_TEACHER_NOTE_SYNC', notes: payload });
    try {
      const res = await zoomApi.saveTeacherNotes(code, { ...payload, publishSummary });
      if (res?.ok && res.notes) {
        setTeacherNotes((prev) => ({ ...prev, updatedAt: res.notes.updatedAt }));
      }
      if (!silent) addToast?.('💾 Đã lưu Ghi Chú Giáo Viên lên Cloud & thiết bị!', 'success', 2600);
      return res;
    } catch {
      return { ok: false };
    } finally {
      setTeacherNotesSaving(false);
    }
  }, [addToast, canHost, roomInfo, sendWs, teacherNotes]);

  const updateTeacherNotes = useCallback((updater) => {
    if (!canHost) return;
    setTeacherNotes((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      const withTime = { ...next, updatedAt: new Date().toISOString() };
      const code = withTime.roomCode || roomInfoRef.current?.roomCode;
      if (code) {
        writeLocalTeacherNote(code, withTime);
        if (noteAutoSaveTimerRef.current) clearTimeout(noteAutoSaveTimerRef.current);
        noteAutoSaveTimerRef.current = setTimeout(() => {
          sendWs({ type: 'ZOOM_TEACHER_NOTE_SYNC', notes: withTime });
          zoomApi.saveTeacherNotes(code, withTime).catch(() => {});
        }, 1800);
      }
      return withTime;
    });
  }, [canHost, sendWs]);

  const broadcastHomeworkSummary = useCallback(async (summaryText) => {
    if (!canHost) return;
    const clean = String(summaryText ?? teacherNotes.homeworkSummary ?? '').trim();
    const updated = { ...teacherNotes, homeworkSummary: clean, updatedAt: new Date().toISOString() };
    setTeacherNotes(updated);
    setZoomState((prev) => ({ ...prev, sharedSummary: clean }));
    sendWs({ type: 'ZOOM_BROADCAST_SUMMARY', summary: clean });
    await saveTeacherNotesNow(updated, { publishSummary: true, silent: true });
    addToast?.('📢 Đã phát Tóm Tắt Bài Học & BTVN tới toàn bộ học viên trong lớp!', 'success', 3600);
  }, [addToast, canHost, saveTeacherNotesNow, sendWs, teacherNotes]);

  // ─── Classroom Chat, Reactions, Polls & Host Controls ───
  const sendZoomChat = useCallback((text, isAnnouncement = false) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    sendWs({ type: 'ZOOM_CHAT_MSG', text: clean, isAnnouncement: Boolean(canHost && isAnnouncement) });
  }, [canHost, sendWs]);

  const sendReaction = useCallback((emoji) => {
    sendWs({ type: 'ZOOM_REACTION', emoji });
  }, [sendWs]);

  const muteAllStudents = useCallback(() => {
    if (!canHost) return;
    sendWs({ type: 'ZOOM_MUTE_ALL' });
    addToast?.('🔇 Đã gửi lệnh tắt mic toàn bộ học viên!', 'info');
  }, [addToast, canHost, sendWs]);

  const lowerAllHands = useCallback(() => {
    if (!canHost) return;
    sendWs({ type: 'ZOOM_LOWER_ALL_HANDS' });
  }, [canHost, sendWs]);

  const toggleLockRoom = useCallback(() => {
    if (!canHost) return;
    const nextLocked = !zoomState.locked;
    setZoomState((prev) => ({ ...prev, locked: nextLocked }));
    sendWs({ type: 'ZOOM_LOCK_ROOM', locked: nextLocked });
    if (roomInfo?.roomCode) {
      zoomApi.updateRoom(roomInfo.roomCode, { locked: nextLocked }).catch(() => {});
    }
    addToast?.(nextLocked ? '🔒 Đã khóa phòng — không nhận thêm học viên mới.' : '🔓 Đã mở khóa phòng Zoom.', 'info');
  }, [addToast, canHost, roomInfo, sendWs, zoomState.locked]);

  const setSpotlight = useCallback((targetClientId) => {
    if (!canHost) return;
    const nextTarget = zoomState.spotlightClientId === targetClientId ? null : targetClientId;
    setZoomState((prev) => ({ ...prev, spotlightClientId: nextTarget }));
    sendWs({ type: 'ZOOM_SPOTLIGHT', targetClientId: nextTarget });
  }, [canHost, sendWs, zoomState.spotlightClientId]);

  const startLivePoll = useCallback((poll) => {
    if (!canHost) return;
    sendWs({ type: 'ZOOM_POLL_START', poll });
    addToast?.('📊 Đã phát câu hỏi kiểm tra nhanh tới cả lớp!', 'success');
  }, [addToast, canHost, sendWs]);

  const voteLivePoll = useCallback((pollId, optionId) => {
    sendWs({ type: 'ZOOM_POLL_VOTE', pollId, optionId });
  }, [sendWs]);

  const closeLivePoll = useCallback(() => {
    if (!canHost) return;
    sendWs({ type: 'ZOOM_POLL_CLOSE' });
  }, [canHost, sendWs]);

  const inviteClassToCurrentTab = useCallback((tabId, label) => {
    if (!canHost) return;
    sendWs({ type: 'ZOOM_NAV_FOLLOW', tabId, label });
    addToast?.(`🧭 Đã gửi lời mời cả lớp mở trang "${label}"!`, 'success');
  }, [addToast, canHost, sendWs]);

  const followTeacherTab = useCallback(() => {
    if (!navFollowBanner?.tabId) return;
    onNavigateTab?.(navFollowBanner.tabId);
    setViewMode('mini');
    setNavFollowBanner(null);
    addToast?.(`🧭 Đã chuyển sang "${navFollowBanner.label}" — Zoom đã tự thu nhỏ nổi góc màn hình!`, 'success', 3800);
  }, [addToast, navFollowBanner, onNavigateTab]);

  // Auto-detect URL Deep-Link ?zoom=ZOOM-XXXX or #/zoom/ZOOM-XXXX (persists across login!)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const hashStr = window.location.hash || '';
      const qCode = sp.get('zoom') || '';
      const hashMatch = hashStr.match(/^#\/?zoom\/([A-Za-z0-9_-]+)/i);
      const pendingFromUrl = qCode || (hashMatch ? hashMatch[1] : '');
      if (pendingFromUrl) {
        const cleanCode = normalizeZoomCodeClient(pendingFromUrl);
        if (cleanCode) {
          window.sessionStorage.setItem('kids_pending_zoom_join', cleanCode);
          if (qCode) {
            sp.delete('zoom');
            const qs = sp.toString();
            window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${hashStr}`);
          }
        }
      }
      if (!isAuthenticated) return;
      const pending = window.sessionStorage.getItem('kids_pending_zoom_join') || '';
      if (pending && !roomInfoRef.current?.roomCode) {
        window.sessionStorage.removeItem('kids_pending_zoom_join');
        setTimeout(() => {
          joinZoomClass(pending, '');
        }, 450);
      }
    } catch {}
  }, [isAuthenticated, joinZoomClass]);

  // Listen to global OPEN_ZOOM_CLASSROOM_EVENT from anywhere in the app (Header, Sidebar, Admin, Chat)
  useEffect(() => {
    const onOpenZoom = (e) => {
      const detail = e?.detail || {};
      if (detail.joinCode) {
        joinZoomClass(detail.joinCode, detail.passcode || '');
        return;
      }
      if (roomInfoRef.current?.roomCode) {
        setViewMode(detail.mode || 'full');
        if (detail.stageMode) setStageMode(detail.stageMode);
        if (detail.sideTab && (detail.sideTab !== 'teacher_notes' || isHostRef.current)) {
          setActiveSideTab(detail.sideTab);
        }
      } else {
        setViewMode('lobby');
        refreshActiveRooms(false);
        if (isHostRef.current) refreshTeacherNotesHistory();
      }
    };
    window.addEventListener(OPEN_ZOOM_CLASSROOM_EVENT, onOpenZoom);
    return () => window.removeEventListener(OPEN_ZOOM_CLASSROOM_EVENT, onOpenZoom);
  }, [joinZoomClass, refreshActiveRooms, refreshTeacherNotesHistory]);

  // Cleanup on logout or unmount
  useEffect(() => {
    if (!isAuthenticated && roomInfoRef.current) {
      manualLeaveRef.current = true;
      teardownSocketAndMedia();
      setConnectionStatus('idle');
      setRoomInfo(null);
      setPeers([]);
      setViewMode('closed');
    }
  }, [isAuthenticated, teardownSocketAndMedia]);

  useEffect(() => () => {
    manualLeaveRef.current = true;
    teardownSocketAndMedia();
  }, [teardownSocketAndMedia]);

  const value = useMemo(() => ({
    canHost,
    currentUser,
    myClientId: clientIdRef.current,
    activeAppTab,
    viewMode,
    setViewMode,
    stageMode,
    setStageMode,
    activeSideTab,
    setActiveSideTab: (tab) => {
      if (tab === 'teacher_notes' && !canHost) return;
      setActiveSideTab(tab);
    },
    activeRooms,
    roomsLoading,
    refreshActiveRooms,
    isInClass,
    connectionStatus,
    connectionError,
    liveInviteAlert,
    dismissLiveInviteAlert: () => {
      if (liveInviteAlert?.key) setDismissedInviteKey(liveInviteAlert.key);
      setLiveInviteAlert(null);
    },
    dismissedInviteKey,
    passcodePrompt,
    clearPasscodePrompt: () => setPasscodePrompt(null),
    inviteClassEverywhere,
    forceSyncPeers,
    roomInfo,
    zoomState,
    peers,
    whiteboard,
    chatMessages,
    activePoll,
    reactions,
    navFollowBanner,
    dismissNavFollowBanner: () => setNavFollowBanner(null),
    followTeacherTab,
    mediaState,
    localStream,
    screenStream,
    remoteStreams,
    teacherNotes,
    teacherNotesSaving,
    teacherNotesHistory,
    refreshTeacherNotesHistory,
    openZoomLobby: () => {
      setViewMode(roomInfo ? 'full' : 'lobby');
      refreshActiveRooms(false);
      if (canHost) refreshTeacherNotesHistory();
    },
    minimizeToPip: () => setViewMode('mini'),
    minimizeToPill: () => setViewMode('pill'),
    expandToFull: () => setViewMode('full'),
    closeLobby: () => { if (!isInClass) setViewMode('closed'); },
    createAndStartZoomClass,
    joinZoomClass,
    leaveZoomClass,
    endZoomClassForAll,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    toggleRaiseHand,
    emitWhiteboardStroke,
    undoWhiteboard,
    clearWhiteboardPage,
    addWhiteboardPage,
    selectWhiteboardPage,
    setWhiteboardTemplate,
    toggleStudentDrawPermission,
    subscribeLaserStrokes,
    updateTeacherNotes,
    saveTeacherNotesNow,
    broadcastHomeworkSummary,
    sendZoomChat,
    sendReaction,
    muteAllStudents,
    lowerAllHands,
    toggleLockRoom,
    setSpotlight,
    startLivePoll,
    voteLivePoll,
    closeLivePoll,
    inviteClassToCurrentTab
  }), [
    canHost, currentUser, activeAppTab, viewMode, stageMode, activeSideTab,
    activeRooms, roomsLoading, refreshActiveRooms, isInClass, connectionStatus,
    connectionError, liveInviteAlert, dismissedInviteKey, passcodePrompt,
    inviteClassEverywhere, forceSyncPeers,
    roomInfo, zoomState, peers, whiteboard, chatMessages, activePoll, reactions,
    navFollowBanner, followTeacherTab, mediaState, localStream, screenStream,
    remoteStreams, teacherNotes, teacherNotesSaving, teacherNotesHistory,
    refreshTeacherNotesHistory, createAndStartZoomClass, joinZoomClass,
    leaveZoomClass, endZoomClassForAll, toggleMic, toggleCam, toggleScreenShare,
    toggleRaiseHand, emitWhiteboardStroke, undoWhiteboard, clearWhiteboardPage,
    addWhiteboardPage, selectWhiteboardPage, setWhiteboardTemplate,
    toggleStudentDrawPermission, subscribeLaserStrokes, updateTeacherNotes,
    saveTeacherNotesNow, broadcastHomeworkSummary, sendZoomChat, sendReaction,
    muteAllStudents, lowerAllHands, toggleLockRoom, setSpotlight, startLivePoll,
    voteLivePoll, closeLivePoll, inviteClassToCurrentTab
  ]);

  return (
    <ZoomClassroomContext.Provider value={value}>
      {children}
    </ZoomClassroomContext.Provider>
  );
}

export function useZoomClassroom() {
  return useContext(ZoomClassroomContext);
}
