import { memo, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  MonitorUp,
  Hand,
  MessageSquare,
  Users,
  BarChart3,
  FileText,
  PenTool,
  LayoutGrid,
  Columns2,
  Minimize2,
  Maximize2,
  Minus,
  PhoneOff,
  Power,
  Lock,
  Unlock,
  Copy,
  Send,
  Compass,
  VolumeX,
  Pin,
  X,
  Plus,
  RefreshCw,
  LogIn,
  ShieldCheck,
  Sparkles,
  Smile,
  GripHorizontal,
  BookOpen
} from 'lucide-react';
import { useZoomClassroom } from '../contexts/ZoomClassroomContext.jsx';
import {
  ZOOM_SUBJECT_CATALOG,
  formatZoomDuration,
  normalizeZoomCodeClient,
  buildZoomInviteUrl,
  buildZoomZaloInviteText
} from '../services/zoomClassroomService.js';
import { ROUTE_MAP } from './PageLocationBar.jsx';
import ZoomWhiteboardCanvas from './ZoomWhiteboardCanvas.jsx';
import ZoomTeacherNotesPanel from './ZoomTeacherNotesPanel.jsx';

const REACTION_EMOJIS = ['👏', '❤️', '😂', '👍', '🎉', '🔥'];

const VideoTile = memo(function VideoTile({
  peer,
  stream,
  isSelf = false,
  isSpotlight = false,
  canHost = false,
  onToggleSpotlight,
  compact = false
}) {
  const videoRef = useRef(null);
  const hasLiveVideo = useMemo(() => {
    if (!stream) return false;
    const tracks = stream.getVideoTracks ? stream.getVideoTracks() : [];
    return tracks.some((t) => t.readyState === 'live' && t.enabled !== false);
  }, [stream]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (stream) {
      if (el.srcObject !== stream) el.srcObject = stream;
      el.play?.().catch(() => {});
    } else {
      el.srcObject = null;
    }
  }, [stream, hasLiveVideo]);

  const showVideo = Boolean(stream && (peer?.mediaState?.camOn || peer?.mediaState?.screenSharing || hasLiveVideo));

  return (
    <div
      className={`relative rounded-2xl border overflow-hidden flex items-center justify-center bg-slate-900 select-none ${
        peer?.mediaState?.screenSharing
          ? 'border-emerald-400/70'
          : isSpotlight
            ? 'border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
            : peer?.isZoomHost
              ? 'border-cyan-400/55'
              : 'border-white/15'
      } ${compact ? 'aspect-video min-h-[76px]' : 'aspect-video min-h-[120px] sm:min-h-[150px]'}`}
    >
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isSelf}
          className={`w-full h-full ${peer?.mediaState?.screenSharing ? 'object-contain bg-slate-950' : 'object-cover'} ${isSelf && !peer?.mediaState?.screenSharing ? 'scale-x-[-1]' : ''}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1.5 p-3 text-center">
          <div className={`${compact ? 'w-10 h-10 text-xl' : 'w-14 h-14 text-3xl'} rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-500/30 via-fuchsia-500/20 to-cyan-500/25 flex items-center justify-center shadow-lg`}>
            {peer?.avatar || '🎓'}
          </div>
          {!compact && (
            <span className="text-[10.5px] font-bold text-slate-300">
              {peer?.isZoomHost ? 'Giáo viên / Host' : 'Học viên'}
            </span>
          )}
        </div>
      )}

      {/* Hand raised indicator */}
      {peer?.mediaState?.handRaised && (
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow flex items-center gap-1">
          <span>✋</span>
          {!compact && <span>Giơ tay</span>}
        </div>
      )}

      {/* Spotlight pin button (Host only) */}
      {canHost && !compact && peer?.clientId && (
        <button
          type="button"
          onClick={() => onToggleSpotlight?.(peer.clientId)}
          title={isSpotlight ? 'Bỏ ghim nổi bật' : 'Ghim nổi bật toàn lớp'}
          className={`absolute top-2 right-2 h-7 w-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition ${
            isSpotlight
              ? 'bg-amber-400 border-amber-200 text-slate-950'
              : 'bg-slate-950/80 border-white/20 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Pin className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Bottom Nameplate */}
      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1.5 pointer-events-none">
        <div className="px-2 py-0.5 rounded-lg bg-slate-950/85 border border-white/15 text-[10.5px] font-black text-white truncate flex items-center gap-1 max-w-[82%]">
          {peer?.isZoomHost && <span className="text-amber-300 shrink-0">👑</span>}
          <span className="truncate">{peer?.name || 'Thành viên'}{isSelf ? ' (Bạn)' : ''}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {peer?.mediaState?.screenSharing && (
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[9px] font-black">SHARE</span>
          )}
          <span className={`h-5 w-5 rounded-md inline-flex items-center justify-center border ${
            peer?.mediaState?.micOn
              ? 'bg-emerald-500/85 border-emerald-200 text-slate-950'
              : 'bg-rose-950/90 border-rose-400/50 text-rose-300'
          }`}>
            {peer?.mediaState?.micOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3" />}
          </span>
        </div>
      </div>
    </div>
  );
});

export const GlobalZoomClassroomStudio = memo(function GlobalZoomClassroomStudio({ addToast }) {
  const {
    canHost,
    currentUser,
    myClientId,
    activeAppTab,
    viewMode,
    stageMode,
    setStageMode,
    activeSideTab,
    setActiveSideTab,
    activeRooms,
    roomsLoading,
    refreshActiveRooms,
    isInClass,
    connectionStatus,
    connectionError,
    liveInviteAlert,
    dismissLiveInviteAlert,
    dismissedInviteKey,
    passcodePrompt,
    clearPasscodePrompt,
    inviteClassEverywhere,
    forceSyncPeers,
    roomInfo,
    zoomState,
    peers,
    chatMessages,
    activePoll,
    reactions,
    navFollowBanner,
    dismissNavFollowBanner,
    followTeacherTab,
    mediaState,
    localStream,
    screenStream,
    remoteStreams,
    teacherNotesHistory,
    openZoomLobby,
    minimizeToPip,
    minimizeToPill,
    expandToFull,
    closeLobby,
    createAndStartZoomClass,
    joinZoomClass,
    leaveZoomClass,
    endZoomClassForAll,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    toggleRaiseHand,
    toggleStudentDrawPermission,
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
  } = useZoomClassroom();

  // Lobby form state
  const [hostTitle, setHostTitle] = useState('Lớp Học Song Ngữ Trực Tuyến');
  const [hostSubject, setHostSubject] = useState('song_ngu');
  const [hostCustomCode, setHostCustomCode] = useState('');
  const [hostPasscode, setHostPasscode] = useState('');
  const [hostAllowDraw, setHostAllowDraw] = useState(false);
  const [hostAnnounceAll, setHostAnnounceAll] = useState(true);
  const [hostPostToChat, setHostPostToChat] = useState(true);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinPassInput, setJoinPassInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In-class UI state
  const [chatInput, setChatInput] = useState('');
  const [chatAnnouncement, setChatAnnouncement] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['A', 'B', 'C', 'D']);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteCustomMsg, setInviteCustomMsg] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [passPromptInput, setPassPromptInput] = useState('');
  const [bannerDismissedRoom, setBannerDismissedRoom] = useState('');

  // Draggable Mini PiP position
  const [pipPos, setPipPos] = useState({ x: null, y: null });
  const dragRef = useRef(null);

  // Live call duration timer
  useEffect(() => {
    if (!isInClass) {
      setElapsedMs(0);
      return undefined;
    }
    const baseStart = zoomState.startedAt || Date.now();
    const tick = () => setElapsedMs(Math.max(0, Date.now() - baseStart));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isInClass, zoomState.startedAt]);

  // Escape key gently minimizes Full Zoom to Mini PiP (so users never accidentally drop the call!)
  useEffect(() => {
    if (viewMode !== 'full' && viewMode !== 'lobby') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmEndOpen) {
          setConfirmEndOpen(false);
        } else if (viewMode === 'full' && isInClass) {
          minimizeToPip();
        } else if (viewMode === 'lobby') {
          closeLobby();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeLobby, confirmEndOpen, isInClass, minimizeToPip, viewMode]);

  // Drag handlers for Mini PiP & Pill
  const handlePipDragStart = useCallback((e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const el = e.currentTarget.closest('[data-zoom-draggable="true"]');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      w: rect.width,
      h: rect.height
    };
    const onMove = (ev) => {
      if (!dragRef.current) return;
      const d = dragRef.current;
      const nx = Math.max(8, Math.min(window.innerWidth - d.w - 8, d.origX + (ev.clientX - d.startX)));
      const ny = Math.max(8, Math.min(window.innerHeight - d.h - 8, d.origY + (ev.clientY - d.startY)));
      setPipPos({ x: nx, y: ny });
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  const raisedHandCount = useMemo(
    () => (peers || []).filter((p) => p?.mediaState?.handRaised).length,
    [peers]
  );

  // Build self peer entry merged with live server roster
  const allDisplayPeers = useMemo(() => {
    const selfPeer = {
      clientId: myClientId,
      name: currentUser?.displayName || currentUser?.name || currentUser?.username || 'Bạn',
      avatar: canHost ? (currentUser?.role === 'admin' ? '🛡️' : currentUser?.role === 'teacher' ? '👩‍🏫' : '🦄') : '🎓',
      isZoomHost: canHost,
      mediaState,
      isSelf: true,
      stream: screenStream || localStream
    };
    const remotes = (peers || [])
      .filter((p) => p.clientId && p.clientId !== myClientId)
      .map((p) => ({
        ...p,
        isSelf: false,
        stream: remoteStreams[p.clientId] || null
      }));
    return [selfPeer, ...remotes];
  }, [canHost, currentUser, localStream, mediaState, myClientId, peers, remoteStreams, screenStream]);

  const spotlightPeer = useMemo(() => {
    if (zoomState.spotlightClientId) {
      const found = allDisplayPeers.find((p) => p.clientId === zoomState.spotlightClientId);
      if (found) return found;
    }
    const sharer = allDisplayPeers.find((p) => p?.mediaState?.screenSharing);
    if (sharer) return sharer;
    const hostPeer = allDisplayPeers.find((p) => p.isZoomHost);
    return hostPeer || allDisplayPeers[0];
  }, [allDisplayPeers, zoomState.spotlightClientId]);

  const handleHostSubmit = async (e) => {
    e.preventDefault();
    if (!canHost || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await createAndStartZoomClass({
        title: hostTitle.trim() || 'Lớp Học Zoom Song Ngữ Trực Tuyến',
        subject: hostSubject,
        roomCode: hostCustomCode.trim(),
        passcode: hostPasscode.trim(),
        allowStudentDraw: hostAllowDraw,
        announceToSystem: hostAnnounceAll,
        postToChat: hostPostToChat
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const normalized = normalizeZoomCodeClient(joinCodeInput);
    if (!normalized) {
      addToast?.('⚠️ Nhập mã phòng Zoom (ví dụ: ZOOM-AB12 hoặc AB12).', 'info');
      return;
    }
    setIsSubmitting(true);
    try {
      await joinZoomClass(normalized, joinPassInput.trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRoomCode = async () => {
    if (!roomInfo?.roomCode) return;
    try {
      await navigator.clipboard.writeText(roomInfo.roomCode);
      addToast?.(`📋 Đã sao chép mã lớp Zoom: ${roomInfo.roomCode}`, 'success');
    } catch {
      addToast?.(`Mã phòng Zoom: ${roomInfo.roomCode}`, 'info');
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendZoomChat(chatInput, chatAnnouncement);
    setChatInput('');
  };

  const handleCreatePoll = (e) => {
    e.preventDefault();
    const q = pollQuestion.trim();
    const opts = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!q || opts.length < 2) {
      addToast?.('⚠️ Nhập câu hỏi và ít nhất 2 lựa chọn.', 'info');
      return;
    }
    startLivePoll({
      question: q,
      options: opts.map((label, idx) => ({ id: `o_${idx}`, label }))
    });
    setPollQuestion('');
  };

  const handleCopyInviteLink = async () => {
    const link = buildZoomInviteUrl(roomInfo?.roomCode || '');
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      addToast?.(`🔗 Đã sao chép link vào thẳng lớp: ${link}`, 'success', 4000);
    } catch {
      addToast?.(`Link vào lớp: ${link}`, 'info', 4500);
    }
  };

  const handleCopyZaloInvite = async () => {
    if (!roomInfo?.roomCode) return;
    const text = buildZoomZaloInviteText({ ...roomInfo, title: zoomState.title || roomInfo.title });
    try {
      await navigator.clipboard.writeText(text);
      addToast?.('💬 Đã sao chép lời mời đầy đủ để dán Zalo / Messenger!', 'success', 4000);
    } catch {
      addToast?.('⚠️ Không tự sao chép được, hãy copy trực tiếp link ở trên.', 'info');
    }
  };

  const handleBroadcastInvite = async (postToChat = true) => {
    if (!canHost || !roomInfo?.roomCode || isInviting) return;
    setIsInviting(true);
    try {
      await inviteClassEverywhere({ message: inviteCustomMsg.trim(), postToChat, channel: 'general' });
      setInviteCustomMsg('');
    } finally {
      setIsInviting(false);
    }
  };

  const handlePasscodeSubmit = async (e) => {
    e.preventDefault();
    if (!passcodePrompt?.roomCode) return;
    await joinZoomClass(passcodePrompt.roomCode, passPromptInput.trim());
    setPassPromptInput('');
  };

  const currentTabMeta = ROUTE_MAP[activeAppTab] || ROUTE_MAP.home;

  if (typeof document === 'undefined') return null;

  // Shared Passcode Prompt Overlay (works from ANY mode: banner, lobby, chat, deep-link)
  const passcodeOverlay = passcodePrompt ? createPortal(
    <div
      data-zoom-passcode-modal="true"
      className="fixed inset-0 z-[999960] bg-slate-950/85 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handlePasscodeSubmit}
        className="w-full max-w-sm rounded-3xl border-2 border-amber-400/60 bg-slate-900 p-5 text-white shadow-2xl space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-300" />
            <h3 className="text-sm font-black text-amber-200">Nhập Mật Khẩu Lớp Zoom</h3>
          </div>
          <button
            type="button"
            onClick={() => { clearPasscodePrompt(); setPassPromptInput(''); }}
            className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-rose-600 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs space-y-0.5">
          <div className="font-black text-white truncate">{passcodePrompt.roomTitle}</div>
          <div className="text-[11px] text-slate-400">
            Mã lớp: <span className="font-mono-code text-cyan-300">{passcodePrompt.roomCode}</span> • {passcodePrompt.hostName}
          </div>
        </div>
        {passcodePrompt.error && (
          <div className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-[11px] font-bold text-rose-200">
            {passcodePrompt.error}
          </div>
        )}
        <input
          autoFocus
          type="password"
          required
          value={passPromptInput}
          onChange={(e) => setPassPromptInput(e.target.value)}
          placeholder="Nhập mật khẩu do Giáo viên cung cấp..."
          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-amber-400/45 text-sm text-white focus:outline-none focus:border-amber-300"
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => { clearPasscodePrompt(); setPassPromptInput(''); }}
            className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-200 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="py-2 rounded-xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            Vào Lớp Ngay
          </button>
        </div>
      </form>
    </div>,
    document.body
  ) : null;

  // Global Floating Live Zoom Alert Banner (visible on EVERY tab when a Zoom class is open & user isn't inside!)
  const bannerRoom = liveInviteAlert?.room || (activeRooms.length > 0 ? activeRooms[0] : null);
  const showGlobalLiveBanner =
    viewMode === 'closed' &&
    !isInClass &&
    bannerRoom &&
    bannerRoom.status !== 'ended' &&
    !bannerRoom.locked &&
    (liveInviteAlert ? liveInviteAlert.key !== dismissedInviteKey : bannerDismissedRoom !== bannerRoom.roomCode);

  if (viewMode === 'closed') {
    return (
      <>
        {passcodeOverlay}
        {showGlobalLiveBanner && createPortal(
          <div
            data-zoom-global-live-banner="true"
            className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] sm:bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:w-[400px] z-[999860] rounded-2xl border-2 border-cyan-300/80 bg-[#0b132b]/98 p-3.5 shadow-[0_18px_48px_rgba(6,182,212,0.35)] text-white flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-xl shrink-0 shadow">
                  {bannerRoom.hostAvatar || '🎥'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      LIVE ZOOM
                    </span>
                    <span className="text-[10px] font-mono-code font-black text-cyan-300">{bannerRoom.roomCode}</span>
                    {bannerRoom.hasPasscode && <Lock className="h-3 w-3 text-amber-300" />}
                  </div>
                  <div className="text-xs font-black text-white truncate mt-0.5">
                    {bannerRoom.title || 'Lớp Học Zoom Song Ngữ'}
                  </div>
                  <div className="text-[10.5px] text-slate-300 truncate">
                    {bannerRoom.hostName || 'Giáo viên'} • 👥 {Math.max(1, bannerRoom.participantCount || 1)} người đang trong lớp
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (liveInviteAlert) dismissLiveInviteAlert();
                  else setBannerDismissedRoom(bannerRoom.roomCode);
                }}
                className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 inline-flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Ẩn thông báo Zoom"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-zoom-banner-join-btn="true"
                onClick={() => joinZoomClass(bannerRoom.roomCode, '')}
                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-105 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Vào Học Zoom Ngay</span>
              </button>
              <button
                type="button"
                onClick={openZoomLobby}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer shrink-0"
              >
                Xem DS ({activeRooms.length})
              </button>
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ULTRA-COMPACT PILL MODE (Draggable floating capsule while studying)
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'pill' && isInClass) {
    const stylePos = pipPos.x !== null && pipPos.y !== null
      ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` }
      : { right: '16px', bottom: '86px' };
    return createPortal(
      <div
        data-zoom-studio="pill"
        data-zoom-draggable="true"
        style={stylePos}
        className="fixed z-[999850] rounded-full border-2 border-emerald-400/75 bg-slate-950/95 shadow-[0_12px_36px_rgba(2,6,23,0.85)] px-2.5 py-1.5 flex items-center gap-2 text-white"
      >
        <button
          type="button"
          onPointerDown={handlePipDragStart}
          className="text-slate-400 hover:text-white cursor-grab active:cursor-grabbing p-0.5"
          title="Kéo di chuyển"
        >
          <GripHorizontal className="h-3.5 w-3.5" />
        </button>
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        <button
          type="button"
          onClick={expandToFull}
          className="text-[11px] font-black text-emerald-200 hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          title="Mở rộng toàn màn hình lớp Zoom"
        >
          <span>{roomInfo?.roomCode}</span>
          <span className="font-mono-code text-slate-300">{formatZoomDuration(elapsedMs)}</span>
          <span className="text-cyan-300">👥{allDisplayPeers.length}</span>
        </button>
        <button
          type="button"
          onClick={toggleMic}
          className={`h-7 w-7 rounded-full border inline-flex items-center justify-center cursor-pointer ${
            mediaState.micOn ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200' : 'bg-rose-500/25 border-rose-400/60 text-rose-200'
          }`}
          title={mediaState.micOn ? 'Tắt Mic' : 'Bật Mic'}
        >
          {mediaState.micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={minimizeToPip}
          className="h-7 w-7 rounded-full bg-slate-800 hover:bg-slate-700 border border-white/15 inline-flex items-center justify-center cursor-pointer"
          title="Mở cửa sổ thu nhỏ (PiP)"
        >
          <Video className="h-3.5 w-3.5 text-cyan-300" />
        </button>
        <button
          type="button"
          onClick={expandToFull}
          className="h-7 w-7 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 inline-flex items-center justify-center cursor-pointer"
          title="Mở toàn màn hình"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>,
      document.body
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. FLOATING MINI PIP MODE (Draggable picture-in-picture across ALL tabs!)
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'mini' && isInClass) {
    const stylePos = pipPos.x !== null && pipPos.y !== null
      ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` }
      : { right: '16px', bottom: '86px' };
    return createPortal(
      <div
        data-zoom-studio="mini"
        data-zoom-draggable="true"
        style={stylePos}
        className="fixed z-[999850] w-[280px] sm:w-[320px] rounded-2xl border-2 border-cyan-400/70 bg-slate-950 shadow-[0_18px_50px_rgba(2,6,23,0.9)] overflow-hidden text-white flex flex-col"
      >
        {/* Drag Header */}
        <div
          onPointerDown={handlePipDragStart}
          className="px-2.5 py-1.5 bg-slate-900 border-b border-white/10 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-[11px] font-black text-cyan-200 truncate">{zoomState.title || roomInfo?.roomCode}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[10px] font-mono-code text-slate-300">{formatZoomDuration(elapsedMs)}</span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={minimizeToPill}
              className="h-6 w-6 rounded-lg bg-slate-800 hover:bg-slate-700 inline-flex items-center justify-center cursor-pointer"
              title="Thu gọn thành thanh nhỏ"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={expandToFull}
              className="h-6 w-6 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 inline-flex items-center justify-center cursor-pointer"
              title="Mở toàn màn hình Zoom"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Mini spotlight video */}
        <div className="p-2 space-y-2">
          <VideoTile
            peer={spotlightPeer}
            stream={spotlightPeer?.stream}
            isSelf={spotlightPeer?.isSelf}
            compact
          />

          {/* Quick Follow Teacher Navigation Alert */}
          {navFollowBanner && (
            <button
              type="button"
              onClick={followTeacherTab}
              className="w-full px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[10.5px] font-black flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">🧭 Mở bài: {navFollowBanner.label}</span>
              <span className="shrink-0">Đi →</span>
            </button>
          )}

          {/* Mini Action Strip */}
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={toggleMic}
              className={`h-8 flex-1 rounded-xl border text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer ${
                mediaState.micOn ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100' : 'bg-rose-950/70 border-rose-400/45 text-rose-200'
              }`}
              title="Bật/Tắt Mic"
            >
              {mediaState.micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleCam}
              className={`h-8 flex-1 rounded-xl border text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer ${
                mediaState.camOn ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100' : 'bg-slate-900 border-white/15 text-slate-300'
              }`}
              title="Bật/Tắt Camera"
            >
              {mediaState.camOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => { setStageMode('whiteboard'); expandToFull(); }}
              className="h-8 flex-1 rounded-xl bg-indigo-500/25 border border-indigo-400/45 text-indigo-100 inline-flex items-center justify-center cursor-pointer"
              title="Mở Bảng Trắng"
            >
              <PenTool className="h-3.5 w-3.5" />
            </button>
            {canHost && (
              <button
                type="button"
                onClick={() => { setActiveSideTab('teacher_notes'); expandToFull(); }}
                className="h-8 flex-1 rounded-xl bg-amber-500/25 border border-amber-400/50 text-amber-100 inline-flex items-center justify-center cursor-pointer"
                title="Mở Sổ Ghi Chú Giáo Viên"
              >
                <FileText className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={leaveZoomClass}
              className="h-8 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center justify-center cursor-pointer"
              title="Rời lớp Zoom"
            >
              <PhoneOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. ZOOM LOBBY MODAL (Host Creation strictly RBAC-gated + Live Room Join)
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'lobby') {
    return createPortal(
      <div
        data-zoom-studio="lobby"
        className="fixed inset-0 z-[999920] bg-slate-950/90 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      >
        {passcodeOverlay}
        <div className="w-full max-w-4xl rounded-3xl border border-cyan-400/40 bg-[#0d1226] shadow-2xl overflow-hidden text-white flex flex-col max-h-[92dvh]">
          {/* Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-slate-900/95 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 border border-cyan-300/60 flex items-center justify-center text-2xl shrink-0 shadow-lg">
                🎥
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-black text-white truncate">
                    Phòng Học Zoom Trực Tuyến • Bảng Trắng &amp; Ghi Chú
                  </h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                    canHost
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                  }`}>
                    {canHost ? '👑 Quyền Mở Lớp & Ghi Chú GV' : '🎓 Chế độ Học Viên / Phụ Huynh'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  Video/Micro HD • Chia sẻ màn hình • Bảng trắng đa trang • Thu nhỏ PiP học song song mọi phân hệ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeLobby}
              className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-rose-600 border border-white/15 inline-flex items-center justify-center cursor-pointer shrink-0 transition"
              aria-label="Đóng cửa sổ Zoom"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* LEFT: CREATE ZOOM CLASS (STRICTLY Teacher / Admin / Nguyễn Ngọc Minh Anh ONLY!) */}
              {canHost ? (
                <form
                  data-zoom-create-form="true"
                  onSubmit={handleHostSubmit}
                  className="p-4 sm:p-5 rounded-2xl border border-emerald-400/40 bg-emerald-950/20 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-300" />
                    <h3 className="text-sm font-black text-emerald-200">Mở Phòng Zoom Học Bài Mới</h3>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <span className="font-bold text-slate-300">Tên buổi học</span>
                    <input
                      type="text"
                      required
                      value={hostTitle}
                      onChange={(e) => setHostTitle(e.target.value)}
                      placeholder="Ví dụ: Luyện Phát Âm Anh–Trung Unit 5"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <span className="font-bold text-slate-300">Chuyên đề lớp học</span>
                    <select
                      value={hostSubject}
                      onChange={(e) => setHostSubject(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white font-semibold"
                    >
                      {ZOOM_SUBJECT_CATALOG.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.icon} {sub.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <label className="block space-y-1">
                      <span className="font-bold text-slate-300">Mã lớp (tùy chọn)</span>
                      <input
                        type="text"
                        value={hostCustomCode}
                        onChange={(e) => setHostCustomCode(e.target.value.toUpperCase())}
                        placeholder="Tự tạo ZOOM-XXXX"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-cyan-200 font-mono-code focus:outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-bold text-slate-300">Mật khẩu (tùy chọn)</span>
                      <input
                        type="text"
                        value={hostPasscode}
                        onChange={(e) => setHostPasscode(e.target.value)}
                        placeholder="Để trống = Mở tự do"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white focus:outline-none focus:border-emerald-400"
                      />
                    </label>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-200 font-semibold cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hostAllowDraw}
                      onChange={(e) => setHostAllowDraw(e.target.checked)}
                      className="h-4 w-4 rounded accent-emerald-400"
                    />
                    <span>Cho phép học viên cùng vẽ lên Bảng Trắng ngay từ đầu</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-cyan-200 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hostAnnounceAll}
                      onChange={(e) => setHostAnnounceAll(e.target.checked)}
                      className="h-4 w-4 rounded accent-cyan-400"
                    />
                    <span>Bật popup mời 0 giây trên màn hình toàn bộ tài khoản online</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-amber-200 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hostPostToChat}
                      onChange={(e) => setHostPostToChat(e.target.checked)}
                      className="h-4 w-4 rounded accent-amber-400"
                    />
                    <span>Tự đăng thẻ mời bấm vào ngay lên Kênh Chat Chung</span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-105 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-60"
                  >
                    <Video className="h-4 w-4" />
                    <span>{isSubmitting ? 'Đang mở lớp Zoom...' : 'Bắt Đầu Lớp Học Zoom Ngay'}</span>
                  </button>
                </form>
              ) : (
                <div
                  data-zoom-host-restricted="true"
                  className="p-5 rounded-2xl border border-amber-400/35 bg-amber-950/15 flex flex-col items-center justify-center text-center gap-2.5"
                >
                  <div className="h-12 w-12 rounded-2xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-amber-300" />
                  </div>
                  <h3 className="text-sm font-black text-amber-200">
                    Quyền Mở Phòng Zoom Được Bảo Vệ
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
                    Chỉ <strong>Giáo viên</strong>, <strong>Admin</strong> và tài khoản <strong>Nguyễn Ngọc Minh Anh</strong> mới có quyền mở lớp Zoom mới và sử dụng Sổ Ghi Chú Giáo Viên. Bạn có thể tham gia ngay bất kỳ lớp đang mở nào ở cột bên cạnh!
                  </p>
                </div>
              )}

              {/* RIGHT: JOIN OPEN ZOOM ROOM BY CODE */}
              <form
                onSubmit={handleJoinSubmit}
                className="p-4 sm:p-5 rounded-2xl border border-cyan-400/35 bg-cyan-950/15 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <LogIn className="h-4 w-4 text-cyan-300" />
                    <h3 className="text-sm font-black text-cyan-200">Vào Lớp Zoom Bằng Mã Phòng</h3>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <span className="font-bold text-slate-300">Mã lớp Zoom hoặc Link mời</span>
                    <input
                      type="text"
                      required
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value)}
                      placeholder="Dán mã ZOOM-0WDZ hoặc link mời..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-cyan-200 font-mono-code text-sm tracking-wider focus:outline-none focus:border-cyan-400"
                    />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <span className="font-bold text-slate-300">Mật khẩu phòng (nếu Giáo viên đặt)</span>
                    <input
                      type="password"
                      value={joinPassInput}
                      onChange={(e) => setJoinPassInput(e.target.value)}
                      placeholder="Để trống nếu không yêu cầu"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-105 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{isSubmitting ? 'Đang vào lớp...' : 'Tham Gia Lớp Học Ngay'}</span>
                </button>
              </form>
            </div>

            {/* Active Live Zoom Rooms List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wide text-slate-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Các Lớp Zoom Đang Mở ({activeRooms.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => refreshActiveRooms(false)}
                  className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-[11px] font-bold text-cyan-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${roomsLoading ? 'animate-spin' : ''}`} />
                  <span>Làm mới</span>
                </button>
              </div>

              {activeRooms.length === 0 ? (
                <div className="p-5 rounded-2xl border border-dashed border-white/15 bg-slate-950/60 text-center text-xs text-slate-400">
                  Hiện chưa có lớp Zoom nào đang mở.{canHost ? ' Hãy bấm "Bắt Đầu Lớp Học Zoom Ngay" ở trên để mở lớp đầu tiên!' : ' Vui lòng đợi Giáo viên, Admin hoặc Minh Anh mở lớp nhé!'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeRooms.map((r) => {
                    const sub = ZOOM_SUBJECT_CATALOG.find((s) => s.id === r.subject) || ZOOM_SUBJECT_CATALOG[0];
                    return (
                      <div key={r.roomCode} className="p-3.5 rounded-2xl border border-white/12 bg-slate-950/90 flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-black ${sub.badgeCls}`}>
                              {sub.icon} {sub.label}
                            </span>
                            {r.hasPasscode && <Lock className="h-3 w-3 text-amber-300" />}
                            {r.locked && <span className="text-[9.5px] font-black text-rose-300">• ĐÃ KHÓA</span>}
                          </div>
                          <div className="text-xs font-black text-white truncate">{r.title}</div>
                          <div className="text-[10.5px] text-slate-400 truncate">
                            {r.hostAvatar} {r.hostName} • <span className="font-mono-code text-cyan-300">{r.roomCode}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => joinZoomClass(r.roomCode, '')}
                          className="px-3 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[11px] shrink-0 cursor-pointer shadow"
                        >
                          Vào lớp →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Host-Only Past Notes Preview */}
            {canHost && teacherNotesHistory.length > 0 && (
              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Ghi Chú Giáo Viên Gần Nhất ({teacherNotesHistory.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {teacherNotesHistory.slice(0, 3).map((n) => (
                    <div key={n.id || n.roomCode} className="p-2.5 rounded-xl bg-slate-950 border border-amber-400/20 text-[11px] space-y-1">
                      <div className="font-black text-white truncate">{n.title || n.roomCode}</div>
                      <div className="text-[10px] font-mono-code text-slate-400">{n.roomCode}</div>
                      <p className="text-slate-300 line-clamp-2">{n.privateNotes || 'Chưa có ghi chú văn bản.'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. FULL-SCREEN INTERACTIVE ZOOM CLASSROOM STUDIO
  // ═══════════════════════════════════════════════════════════════════════════
  const sideTabs = [
    ...(canHost ? [{ id: 'teacher_notes', label: 'Ghi chú GV', Icon: FileText, tone: 'amber' }] : []),
    { id: 'chat', label: 'Chat', Icon: MessageSquare, tone: 'cyan' },
    { id: 'participants', label: `Lớp (${allDisplayPeers.length})`, Icon: Users, tone: 'emerald' },
    { id: 'poll', label: 'Bình chọn', Icon: BarChart3, tone: 'violet' },
    { id: 'summary', label: 'Tóm tắt', Icon: BookOpen, tone: 'pink' }
  ];

  return createPortal(
    <div
      data-zoom-studio="full"
      className="fixed inset-0 z-[999920] bg-[#060914] text-white flex flex-col overflow-hidden"
    >
      {/* Floating Emoji Reactions Stream */}
      {reactions.length > 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[999935] flex items-center gap-2 pointer-events-none">
          {reactions.map((r) => (
            <div key={r.id} className="px-3 py-1 rounded-full bg-slate-950/90 border border-amber-300/60 shadow-lg flex items-center gap-1.5 text-sm font-black">
              <span>{r.emoji}</span>
              <span className="text-[11px] text-amber-200">{r.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Confirm End Class Dialog (Host only) */}
      {passcodeOverlay}
      {inviteModalOpen && canHost && (
        <div
          data-zoom-invite-modal="true"
          className="fixed inset-0 z-[999945] bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-3xl border-2 border-cyan-400/60 bg-[#0d142c] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">📨</span>
                <h3 className="text-sm sm:text-base font-black text-cyan-200">Mời Học Viên Vào Lớp Zoom</h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="h-8 w-8 rounded-xl bg-slate-800 hover:bg-rose-600 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Room Status Readiness */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 font-bold">Mã phòng vào nhanh:</span>
                <button
                  type="button"
                  onClick={handleCopyRoomCode}
                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 font-mono-code font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{roomInfo?.roomCode}</span>
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                <span className={zoomState.locked ? 'text-rose-300 font-black' : 'text-emerald-300 font-black'}>
                  {zoomState.locked ? '🔒 Phòng đang bị KHÓA (HV không vào được!)' : '🟢 Phòng đang MỞ tự do'}
                </span>
                <span className="text-slate-300 font-semibold">
                  {roomInfo?.passcode ? `🔑 Mật khẩu: ${roomInfo.passcode}` : '🔓 Không yêu cầu mật khẩu'}
                </span>
              </div>
              {zoomState.locked && (
                <button
                  type="button"
                  onClick={toggleLockRoom}
                  className="w-full py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-black cursor-pointer"
                >
                  🔓 Mở Khóa Phòng Ngay Để Học Viên Vào
                </button>
              )}
            </div>

            {/* Direct Link */}
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-slate-300">Link vào thẳng lớp học (gửi là vào luôn):</div>
              <div className="flex items-center gap-1.5">
                <input
                  readOnly
                  value={buildZoomInviteUrl(roomInfo?.roomCode || '')}
                  className="flex-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-[11px] text-cyan-200 font-mono-code"
                />
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="px-3 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                >
                  Copy Link
                </button>
              </div>
            </div>

            {/* Live Push Message to Entire System & Community Chat */}
            <div className="space-y-2 text-xs">
              <input
                type="text"
                value={inviteCustomMsg}
                onChange={(e) => setInviteCustomMsg(e.target.value)}
                placeholder="Lời nhắn mời tùy chọn (VD: Cả lớp vào ôn phát âm ngay nhé!)..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                disabled={isInviting}
                onClick={() => handleBroadcastInvite(true)}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-105 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{isInviting ? 'Đang phát lời mời...' : '📢 Phát Popup Toàn Hệ Thống + Kênh Chat Chung'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyZaloInvite}
                className="w-full py-2 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-amber-200 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Sao Chép Lời Mời Đầy Đủ (Gửi Zalo / Messenger)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmEndOpen && (
        <div className="fixed inset-0 z-[999940] bg-slate-950/85 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-3xl border border-rose-400/50 bg-slate-900 p-5 text-center space-y-4 shadow-2xl">
            <div className="text-3xl">🔔</div>
            <h3 className="text-base font-black text-white">Kết thúc buổi học cho cả lớp?</h3>
            <p className="text-xs text-slate-300">
              Hệ thống sẽ tự động lưu toàn bộ <strong>Ghi Chú Giáo Viên</strong> và phát <strong>Tóm Tắt Bài Học</strong> trước khi đóng phòng.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmEndOpen(false)}
                className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-200 cursor-pointer"
              >
                Ở lại lớp
              </button>
              <button
                type="button"
                onClick={() => { setConfirmEndOpen(false); endZoomClassForAll(); }}
                className="py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white cursor-pointer"
              >
                Kết thúc lớp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── TOP HEADER BAR ─── */}
      <header className="shrink-0 px-3 sm:px-4 py-2 border-b border-white/10 bg-slate-950/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
            connectionStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-ping'
          }`} />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xs sm:text-sm font-black text-white truncate max-w-[200px] sm:max-w-[340px]">
                {zoomState.title || roomInfo?.title || 'Lớp Học Zoom'}
              </h1>
              <button
                type="button"
                onClick={handleCopyRoomCode}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-[10.5px] font-mono-code font-black inline-flex items-center gap-1 cursor-pointer"
                title="Sao chép mã phòng Zoom gửi học viên"
              >
                <span>{roomInfo?.roomCode}</span>
                <Copy className="h-3 w-3" />
              </button>
              <span className="text-[10.5px] font-mono-code text-emerald-300 font-bold">
                ⏱ {formatZoomDuration(elapsedMs)}
              </span>
              {zoomState.locked && (
                <span className="px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px] font-black">
                  🔒 Đã khóa
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Layout Mode Switcher + Minimize PiP / Pill */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="inline-flex rounded-xl bg-slate-900 border border-white/10 p-0.5">
            {[
              { id: 'split', label: 'Chia đôi', Icon: Columns2 },
              { id: 'whiteboard', label: 'Bảng trắng', Icon: PenTool },
              { id: 'video', label: 'Camera', Icon: LayoutGrid }
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStageMode(id)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition ${
                  stageMode === id ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </div>

          {canHost && (
            <button
              type="button"
              data-zoom-host-invite-btn="true"
              onClick={() => setInviteModalOpen(true)}
              className="h-8 px-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-105 text-slate-950 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer shadow"
              title="Mời học viên vào lớp (Copy link, phát popup toàn hệ thống, gửi Chat Chung & Zalo)"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Mời lớp</span>
            </button>
          )}

          {canHost && (
            <button
              type="button"
              onClick={() => inviteClassToCurrentTab(activeAppTab, currentTabMeta.title || 'Bài học')}
              className="h-8 px-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Mời cả lớp cùng mở trang bài học bạn đang xem"
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Kéo lớp theo trang</span>
            </button>
          )}

          <button
            type="button"
            data-zoom-minimize-pip-btn="true"
            onClick={minimizeToPip}
            className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
            title="Thu nhỏ Zoom thành cửa sổ nổi PiP để vẫn xem bài & chơi game"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Thu nhỏ</span>
          </button>

          <button
            type="button"
            data-zoom-minimize-pill-btn="true"
            onClick={minimizeToPill}
            className="h-8 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
            title="Thu gọn thành thanh nổi nhỏ gọn"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* WebSocket Connection Warning / Retry Banner */}
      {connectionError && (
        <div className="shrink-0 px-4 py-1.5 bg-rose-600/95 text-white text-xs font-black flex flex-wrap items-center justify-between gap-2">
          <span>⚠️ {connectionError}</span>
          <button
            type="button"
            onClick={forceSyncPeers}
            className="px-3 py-1 rounded-lg bg-slate-950 text-amber-300 font-black cursor-pointer inline-flex items-center gap-1"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Thử kết nối lại</span>
          </button>
        </div>
      )}

      {/* Follow Teacher Navigation Banner for Students */}
      {navFollowBanner && (
        <div className="shrink-0 px-4 py-1.5 bg-amber-400 text-slate-950 text-xs font-black flex flex-wrap items-center justify-between gap-2">
          <span>🧭 {navFollowBanner.hostName} mời cả lớp mở trang: <strong>{navFollowBanner.label}</strong></span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={followTeacherTab}
              className="px-3 py-1 rounded-lg bg-slate-950 text-amber-300 font-black cursor-pointer"
            >
              Mở bài &amp; Thu nhỏ Zoom
            </button>
            <button type="button" onClick={dismissNavFollowBanner} className="p-1 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ─── MAIN STAGE + SIDE PANEL ─── */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Main Stage: Video / Split / Whiteboard */}
        <main className="flex-1 min-w-0 min-h-0 p-2.5 sm:p-3 flex flex-col gap-2.5 overflow-y-auto lg:overflow-hidden">
          {stageMode === 'whiteboard' && (
            <div className="flex-1 min-h-[340px]">
              <ZoomWhiteboardCanvas />
            </div>
          )}

          {stageMode === 'split' && (
            <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-2.5">
              {/* Whiteboard takes primary 68% */}
              <div className="flex-[2.2] min-w-0 min-h-[280px]">
                <ZoomWhiteboardCanvas compact />
              </div>
              {/* Camera filmstrip */}
              <div className="flex-1 min-w-0 xl:max-w-[300px] flex xl:flex-col gap-2 overflow-x-auto xl:overflow-y-auto pb-1">
                {allDisplayPeers.map((p) => (
                  <div key={p.clientId} className="min-w-[180px] xl:min-w-0 shrink-0">
                    <VideoTile
                      peer={p}
                      stream={p.stream}
                      isSelf={p.isSelf}
                      isSpotlight={zoomState.spotlightClientId === p.clientId}
                      canHost={canHost}
                      onToggleSpotlight={setSpotlight}
                      compact
                    />
                  </div>
                ))}

                {/* Instant Invite Card shown right below host camera when waiting for students (`Lớp (1)`) */}
                {allDisplayPeers.length === 1 && canHost && (
                  <div className="min-w-[220px] xl:min-w-0 p-3 rounded-2xl border border-dashed border-cyan-400/50 bg-cyan-950/20 space-y-2 text-center shrink-0">
                    <div className="text-[11px] font-black text-cyan-200">
                      📡 Đang chờ học viên vào lớp...
                    </div>
                    <div className="text-[10.5px] text-slate-300">
                      Mã: <strong className="font-mono-code text-white">{roomInfo?.roomCode}</strong>
                      {zoomState.locked ? ' • 🔒 Đang khóa!' : ' • 🟢 Mở tự do'}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyInviteLink}
                        className="py-1.5 px-2 rounded-xl bg-cyan-400 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        🔗 Copy Link
                      </button>
                      <button
                        type="button"
                        disabled={isInviting}
                        onClick={() => handleBroadcastInvite(true)}
                        className="py-1.5 px-2 rounded-xl bg-emerald-400 text-slate-950 text-[10px] font-black cursor-pointer disabled:opacity-60"
                      >
                        📢 Mời Cả Web
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyZaloInvite}
                      className="w-full py-1.5 px-2 rounded-xl bg-slate-900 border border-white/15 text-amber-200 text-[10px] font-bold cursor-pointer"
                    >
                      💬 Copy lời mời gửi Zalo
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {stageMode === 'video' && (
            <div className="flex-1 min-h-0 overflow-y-auto">
              <div className={`grid gap-2.5 h-full ${
                allDisplayPeers.length <= 1
                  ? 'grid-cols-1 max-w-3xl mx-auto'
                  : allDisplayPeers.length <= 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : allDisplayPeers.length <= 4
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-2 lg:grid-cols-3'
              }`}>
                {allDisplayPeers.map((p) => (
                  <VideoTile
                    key={p.clientId}
                    peer={p}
                    stream={p.stream}
                    isSelf={p.isSelf}
                    isSpotlight={zoomState.spotlightClientId === p.clientId}
                    canHost={canHost}
                    onToggleSpotlight={setSpotlight}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Right Side Panel (Teacher Notes / Chat / Participants / Poll / Summary) */}
        <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-slate-900/95 flex flex-col max-h-[42dvh] lg:max-h-none min-h-0">
          {/* Side tabs header */}
          <div className="shrink-0 grid gap-1 p-1.5 border-b border-white/10 bg-slate-950/90" style={{ gridTemplateColumns: `repeat(${sideTabs.length}, minmax(0, 1fr))` }}>
            {sideTabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSideTab(id)}
                className={`py-1.5 px-1 rounded-xl border text-[10px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                  activeSideTab === id
                    ? id === 'teacher_notes'
                      ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                      : 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                    : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            {activeSideTab === 'teacher_notes' && canHost && (
              <ZoomTeacherNotesPanel elapsedMs={elapsedMs} addToast={addToast} />
            )}

            {activeSideTab === 'chat' && (
              <div className="flex flex-col h-full min-h-0">
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {chatMessages.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-6">
                      Chưa có tin nhắn nào. Gửi lời chào tới cả lớp nhé!
                    </div>
                  ) : (
                    chatMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-2xl border text-xs space-y-0.5 ${
                          m.isAnnouncement
                            ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                            : m.clientId === myClientId
                              ? 'bg-cyan-500/15 border-cyan-400/35 text-cyan-50 ml-4'
                              : 'bg-slate-950 border-white/10 text-slate-100 mr-4'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-black">
                          <span className={m.isHost ? 'text-amber-300' : 'text-cyan-300'}>
                            {m.isHost ? '👑 ' : ''}{m.avatar} {m.name}
                          </span>
                          <span className="text-slate-500 font-mono-code">
                            {new Date(m.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="leading-relaxed break-words whitespace-pre-line">{m.text}</div>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSendChat} className="shrink-0 p-2.5 border-t border-white/10 bg-slate-950 space-y-1.5">
                  {canHost && (
                    <label className="flex items-center gap-1.5 text-[10.5px] font-bold text-amber-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chatAnnouncement}
                        onChange={(e) => setChatAnnouncement(e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span>Ghim nổi bật như Thông báo Giáo viên</span>
                    </label>
                  )}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Nhập tin nhắn lớp học..."
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="submit"
                      className="h-9 w-9 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSideTab === 'participants' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {canHost && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={muteAllStudents}
                      className="py-2 px-2 rounded-xl bg-rose-950/70 hover:bg-rose-800 border border-rose-400/40 text-rose-100 text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Tắt mic tất cả</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleLockRoom}
                      className={`py-2 px-2 rounded-xl border text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer ${
                        zoomState.locked
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-950 text-slate-200 border-white/15 hover:bg-slate-800'
                      }`}
                    >
                      {zoomState.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      <span>{zoomState.locked ? 'Mở khóa phòng' : 'Khóa phòng'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleStudentDrawPermission}
                      className={`py-2 px-2 rounded-xl border text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer ${
                        zoomState.allowStudentDraw
                          ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50'
                          : 'bg-slate-950 text-slate-300 border-white/15'
                      }`}
                    >
                      <PenTool className="h-3.5 w-3.5" />
                      <span>{zoomState.allowStudentDraw ? 'Khóa vẽ bảng' : 'Cho HV vẽ bảng'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={lowerAllHands}
                      className="py-2 px-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-200 text-[10.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Hand className="h-3.5 w-3.5" />
                      <span>Hạ hết tay ({raisedHandCount})</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-slate-300">
                  <span>Thành viên trực tuyến ({allDisplayPeers.length}/12)</span>
                  <button
                    type="button"
                    onClick={forceSyncPeers}
                    className="px-2 py-0.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/15 text-cyan-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Làm mới</span>
                  </button>
                </div>
                <div className="space-y-1.5">
                  {allDisplayPeers.map((p) => (
                    <div key={p.clientId} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{p.avatar || '🎓'}</span>
                        <div className="min-w-0">
                          <div className="font-black text-white truncate">
                            {p.isZoomHost ? '👑 ' : ''}{p.name}{p.isSelf ? ' (Bạn)' : ''}
                          </div>
                          <div className="text-[10px] text-slate-400 font-semibold">
                            {p.isZoomHost ? 'Giáo viên / Host' : 'Học viên'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {p.mediaState?.handRaised && <span title="Đang giơ tay">✋</span>}
                        {p.mediaState?.camOn ? <Video className="h-3.5 w-3.5 text-emerald-300" /> : <VideoOff className="h-3.5 w-3.5 text-slate-500" />}
                        {p.mediaState?.micOn ? <Mic className="h-3.5 w-3.5 text-emerald-300" /> : <MicOff className="h-3.5 w-3.5 text-rose-400" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSideTab === 'poll' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {activePoll ? (
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-violet-400/40 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase text-violet-300">
                        {activePoll.status === 'closed' ? '📊 Đã chốt kết quả' : '📊 Bình chọn đang mở'}
                      </span>
                      {canHost && activePoll.status !== 'closed' && (
                        <button
                          type="button"
                          onClick={closeLivePoll}
                          className="px-2 py-0.5 rounded-lg bg-rose-500/25 text-rose-200 text-[10px] font-black cursor-pointer"
                        >
                          Chốt kết quả
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-black text-white">{activePoll.question}</div>
                    <div className="space-y-1.5">
                      {(activePoll.options || []).map((opt) => {
                        const votesArr = Object.values(activePoll.votes || {});
                        const optVotes = votesArr.filter((v) => v.optionId === opt.id).length;
                        const pct = votesArr.length > 0 ? Math.round((optVotes / votesArr.length) * 100) : 0;
                        const myVote = activePoll.votes?.[myClientId]?.optionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={activePoll.status === 'closed'}
                            onClick={() => voteLivePoll(activePoll.id, opt.id)}
                            className={`relative w-full text-left px-3 py-2 rounded-xl border overflow-hidden cursor-pointer ${
                              myVote ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/15 bg-slate-900'
                            }`}
                          >
                            <div
                              className="absolute inset-y-0 left-0 bg-violet-500/25 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-bold">
                              <span>{opt.label}</span>
                              <span className="font-mono-code text-[11px] text-cyan-200">{optVotes} ({pct}%)</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-center text-xs text-slate-400">
                    Chưa có câu hỏi kiểm tra nhanh nào đang mở.
                  </div>
                )}

                {canHost && (
                  <form onSubmit={handleCreatePoll} className="p-3 rounded-2xl bg-slate-950 border border-white/12 space-y-2.5 text-xs">
                    <div className="font-black text-violet-200">➕ Tạo câu hỏi kiểm tra nhanh</div>
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="Nhập câu hỏi trắc nghiệm nhanh..."
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-white focus:outline-none focus:border-violet-400"
                    />
                    <div className="space-y-1.5">
                      {pollOptions.map((opt, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={opt}
                          onChange={(e) => setPollOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))}
                          placeholder={`Lựa chọn ${idx + 1}`}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-white"
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {pollOptions.length < 6 && (
                        <button
                          type="button"
                          onClick={() => setPollOptions((p) => [...p, ''])}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" /> Thêm đáp án
                        </button>
                      )}
                      <button
                        type="submit"
                        className="ml-auto px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-black text-[11px] cursor-pointer"
                      >
                        Phát tới lớp
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {activeSideTab === 'summary' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-pink-400/35 space-y-2">
                  <div className="text-xs font-black text-pink-200">📘 Tóm Tắt Bài Học &amp; BTVN</div>
                  {zoomState.sharedSummary ? (
                    <div className="text-xs text-slate-100 leading-relaxed whitespace-pre-line">
                      {zoomState.sharedSummary}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Giáo viên chưa phát tóm tắt buổi học. Khi Giáo viên gửi tóm tắt từ mục <strong>Gửi lớp</strong>, nội dung sẽ hiện ngay tại đây cho toàn bộ học viên!
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ─── BOTTOM ZOOM CONTROL BAR ─── */}
      <footer className="shrink-0 px-3 sm:px-4 py-2.5 pb-[max(env(safe-area-inset-bottom,0px),10px)] border-t border-white/10 bg-slate-950/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <button
            type="button"
            onClick={toggleMic}
            className={`h-10 px-3 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition ${
              mediaState.micOn
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                : 'bg-rose-950/80 border-rose-400/50 text-rose-200 hover:bg-rose-900'
            }`}
          >
            {mediaState.micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            <span className="hidden sm:inline">{mediaState.micOn ? 'Tắt Mic' : 'Bật Mic'}</span>
          </button>

          <button
            type="button"
            onClick={toggleCam}
            className={`h-10 px-3 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition ${
              mediaState.camOn
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                : 'bg-slate-900 border-white/15 text-slate-200 hover:bg-slate-800'
            }`}
          >
            {mediaState.camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            <span className="hidden sm:inline">{mediaState.camOn ? 'Tắt Cam' : 'Bật Cam'}</span>
          </button>

          <button
            type="button"
            onClick={toggleScreenShare}
            className={`h-10 px-3 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition ${
              mediaState.screenSharing
                ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                : 'bg-slate-900 border-white/15 text-cyan-200 hover:bg-slate-800'
            }`}
          >
            <MonitorUp className="h-4 w-4" />
            <span className="hidden md:inline">{mediaState.screenSharing ? 'Dừng chia sẻ' : 'Chia sẻ MH'}</span>
          </button>

          <button
            type="button"
            onClick={toggleRaiseHand}
            className={`h-10 px-3 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition ${
              mediaState.handRaised
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-900 border-white/15 text-amber-200 hover:bg-slate-800'
            }`}
          >
            <Hand className="h-4 w-4" />
            <span className="hidden md:inline">{mediaState.handRaised ? 'Hạ tay' : 'Giơ tay'}</span>
          </button>

          {/* Reactions popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowReactions((v) => !v)}
              className="h-10 px-3 rounded-2xl border border-white/15 bg-slate-900 hover:bg-slate-800 text-pink-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              title="Thả cảm xúc"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showReactions && (
              <div className="absolute bottom-12 left-0 flex items-center gap-1 p-1.5 rounded-2xl bg-slate-950 border border-white/20 shadow-2xl">
                {REACTION_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => { sendReaction(em); setShowReactions(false); }}
                    className="h-8 w-8 rounded-xl hover:bg-white/10 text-lg cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Leave or Host End Class */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={leaveZoomClass}
            className="h-10 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-xs font-black text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneOff className="h-4 w-4 text-rose-400" />
            <span>Rời lớp</span>
          </button>
          {canHost && (
            <button
              type="button"
              onClick={() => setConfirmEndOpen(true)}
              className="h-10 px-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Power className="h-4 w-4" />
              <span className="hidden sm:inline">Kết thúc lớp</span>
            </button>
          )}
        </div>
      </footer>
    </div>,
    document.body
  );
});

export default GlobalZoomClassroomStudio;
