import React, { useState, useMemo } from 'react';
import {
  Users,
  Eye,
  Gamepad2,
  Copy,
  Check,
  Radio,
  LogOut,
  Send,
  Sparkles,
  MessageCircle,
  Play,
  ChevronDown,
  ChevronUp,
  Vote
} from 'lucide-react';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';

const QUICK_CHEERS = [
  { emoji: '🔥', text: 'Quá đỉnh!' },
  { emoji: '👏', text: 'Giỏi lắm!' },
  { emoji: '🎉', text: 'Chúc mừng!' },
  { emoji: '💪', text: 'Cố lên!' },
  { emoji: '🌟', text: 'Xuất sắc!' }
];

const QUICK_GAME_CHOICES = [
  { id: 'monopoly', emoji: '🎲', label: 'Cờ Tỉ Phú 3D PvP (Theo Lượt)', action: { kind: 'launch_game', gameId: 'monopoly' } },
  { id: 'dino_runner', emoji: '🦖', label: 'Đua Khủng Long Pro & Hỗ Trợ', action: { kind: 'launch_game', gameId: 'dino_runner' } },
  { id: 'tower', emoji: '🏰', label: 'Phá Tháp Co-op Đánh Boss Chung', action: { kind: 'launch_game', gameId: 'tower' } },
  { id: 'maze', emoji: '🧭', label: 'Mê Cung Chung Hiện Vị Trí Bạn', action: { kind: 'launch_game', gameId: 'maze' } },
  { id: 'treasure', emoji: '🏝️', label: 'Săn Kho Báu 6×5 Đào Chung Đảo', action: { kind: 'launch_game', gameId: 'treasure' } },
  { id: 'brain_sprint', emoji: '🧠', label: 'Siêu Trí Tuệ 5 Vòng Đấu Điểm', action: { kind: 'launch_game', gameId: 'brain_sprint' } },
  { id: 'garden', emoji: '🌱', label: 'Nông Trại Tri Thức Chăm Chung', action: { kind: 'launch_game', gameId: 'garden' } },
  { id: 'pet', emoji: '🐾', label: 'Đền Thú Cưng Nuôi Chung', action: { kind: 'launch_game', gameId: 'pet' } }
];

/**
 * OnlineCoPlayDock — Universal Real-Time Online Multiplayer Bar (2–12 Players)
 * Supports:
 * 1. Co-Play (Cùng chơi trực tuyến mọi Game 3D & mọi Bài tập)
 * 2. Co-Watch / Spectator Broadcast (Xem trực tiếp điểm số, tiến độ, câu hỏi & đáp án bạn đang làm)
 * 3. Co-Study Live Feed, Cheer Emotes, Room Invite Link & Community Chat Invite
 * Lightweight opaque panels -> 60 FPS smooth on every device!
 */
export default function OnlineCoPlayDock({
  contextKind = 'hub', // 'hub' | 'game' | 'exercise'
  currentActivity = null, // { kind, gameId, mode, tier, stage, title, subtitle, langFilter, paceId, questionCount, exercises }
  onJoinSharedSession, // (session, opts) => void
  compact = false
}) {
  const room = useCoStudyRoom();
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [expanded, setExpanded] = useState(!compact);
  const [showFeedChat, setShowFeedChat] = useState(false);
  const [showChoiceBuilder, setShowChoiceBuilder] = useState(false);
  const [customPollTitle, setCustomPollTitle] = useState('');
  const [customOptA, setCustomOptA] = useState('');
  const [customOptB, setCustomOptB] = useState('');
  const [chatInput, setChatInput] = useState('');

  const livePlayersList = room?.livePlayers || [];
  const watchTargetIdVal = room?.watchTargetId || null;

  const watchedPlayer = useMemo(() => {
    if (!livePlayersList.length) return null;
    if (watchTargetIdVal) {
      const exact = livePlayersList.find((p) => p.id === watchTargetIdVal);
      if (exact) return exact;
    }
    return livePlayersList.find((p) => !p.isSelf && p.coPlayMode === 'playing') || livePlayersList.find((p) => !p.isSelf) || livePlayersList[0];
  }, [livePlayersList, watchTargetIdVal]);

  if (!room) return null;

  const {
    roomState,
    livePlayers,
    isInRoom,
    isConnected,
    peerCount,
    coPlaySession,
    pendingCoPlayLaunch,
    clearPendingCoPlayLaunch,
    myCoPlayMode,
    setWatchTargetId,
    coPlayFeed,
    floatingEmote,
    createRoom,
    joinRoom,
    leaveRoom,
    startCoPlaySession,
    toggleCoPlayMode,
    sendCoPlayCheer,
    sendTextChat,
    chatMessages,
    proposeCoPlayChoice,
    sendCoPlayJoinAck
  } = room;

  const roomCode = roomState?.roomCode || '';

  const playingCount = livePlayers.filter((p) => p.coPlayMode !== 'spectating').length;
  const spectatingCount = livePlayers.filter((p) => p.coPlayMode === 'spectating').length;

  const handleCopyInvite = () => {
    if (!roomCode || typeof window === 'undefined') return;
    const url = `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`;
    try {
      navigator.clipboard?.writeText(url);
    } catch {}
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleInviteCommunityChat = () => {
    if (!roomCode || typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent('kids-open-community-chat', {
        detail: { channel: 'games', roomInviteCode: roomCode }
      })
    );
  };

  const handleBroadcastCurrentActivity = () => {
    if (!currentActivity) return;
    startCoPlaySession({
      ...currentActivity,
      seed: currentActivity.seed || Date.now()
    });
  };

  const handleQuickJoin = (spectate = false) => {
    const clean = joinCodeInput.trim().toUpperCase();
    if (!clean) return;
    joinRoom(clean, null, { spectate });
    setJoinCodeInput('');
    setExpanded(true);
  };

  const handleSendMiniChat = (e) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    sendTextChat(clean);
    setChatInput('');
  };

  // NOT IN A ROOM YET: Ultra-clean Compact Online Multiplayer Launcher (Balanced Mobile & Desktop)
  if (!isInRoom) {
    return (
      <div
        data-online-coplay-dock="idle"
        className="rounded-2xl border border-cyan-400/35 bg-[#120d2f]/95 p-2.5 sm:px-3 sm:py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white shadow-lg"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-7 w-7 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
            <Radio className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-cyan-100 leading-tight truncate">
              🌐 Chơi, Xem &amp; Làm Bài Online (2–12 Người)
            </div>
            <div className="hidden sm:block text-[10px] text-slate-300 truncate">
              {contextKind === 'game'
                ? 'Tạo phòng để bạn bè vào cùng đua điểm hoặc xem trực tiếp ván game này!'
                : contextKind === 'exercise'
                  ? 'Học nhóm trực tuyến: cùng làm chung bộ đề, xem tiến độ & cổ vũ nhau!'
                  : 'Toàn bộ 8 Siêu Game 3D & 26,000+ Bài Tập đều hỗ trợ phòng Online đa thiết bị!'}
            </div>
          </div>
        </div>

        <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-1.5 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            data-coplay-create-btn="true"
            onClick={() => {
              const code = createRoom();
              setExpanded(true);
              if (currentActivity && code) {
                setTimeout(() => {
                  startCoPlaySession({ ...currentActivity, seed: currentActivity.seed || Date.now() });
                }, 550);
              }
            }}
            className="min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Tạo Phòng Online</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-950/85 border border-white/15 rounded-xl p-1 pl-2.5 flex-1 sm:flex-initial">
            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickJoin(false)}
              placeholder="Mã phòng..."
              aria-label="Nhập mã phòng trực tuyến"
              className="flex-1 min-w-0 sm:w-32 bg-transparent text-[11px] font-mono font-bold text-white placeholder-slate-400 focus:outline-none uppercase"
            />
            <button
              type="button"
              onClick={() => handleQuickJoin(false)}
              disabled={!joinCodeInput.trim()}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white text-[10.5px] font-black cursor-pointer whitespace-nowrap shrink-0"
              title="Vào phòng để cùng chơi & làm bài"
            >
              Chơi
            </button>
            <button
              type="button"
              onClick={() => handleQuickJoin(true)}
              disabled={!joinCodeInput.trim()}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-fuchsia-500/80 hover:bg-fuchsia-500 disabled:opacity-40 text-white text-[10.5px] font-black cursor-pointer whitespace-nowrap shrink-0"
              title="Vào phòng ở chế độ Xem trực tiếp"
            >
              👁️ Xem
            </button>
          </div>
        </div>
      </div>
    );
  }

  // CONNECTED / ACTIVE ONLINE ROOM DOCK
  return (
    <div
      data-online-coplay-dock="active"
      data-coplay-mode={myCoPlayMode}
      className="relative rounded-2xl border border-emerald-400/45 bg-[#100c2b]/95 text-white shadow-xl overflow-hidden"
    >
      {/* Floating Live Cheer Toast */}
      {floatingEmote && (
        <div className="pointer-events-none absolute top-2 right-14 z-20 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg animate-bounce">
          {floatingEmote.emoji} {floatingEmote.senderName}
        </div>
      )}

      {/* Top Compact Room Status Bar */}
      <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-black whitespace-nowrap ${
              isConnected
                ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                : 'bg-amber-500/20 border-amber-400/55 text-amber-200'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            <span className="font-mono tracking-wider">{roomCode}</span>
            <span className="text-[10px] opacity-85">
              • 👥 {peerCount} ({playingCount}🎮{spectatingCount > 0 ? ` • ${spectatingCount}👁️` : ''})
            </span>
          </span>

          {/* Mode Toggle: Play vs Spectate Live */}
          <div className="inline-flex rounded-xl bg-slate-950/90 border border-white/15 p-0.5">
            <button
              type="button"
              onClick={() => toggleCoPlayMode('playing')}
              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition ${
                myCoPlayMode === 'playing'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3 h-3" />
              <span>Cùng Chơi</span>
            </button>
            <button
              type="button"
              onClick={() => toggleCoPlayMode('spectating', watchedPlayer?.id)}
              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition ${
                myCoPlayMode === 'spectating'
                  ? 'bg-fuchsia-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Xem Trực Tiếp</span>
            </button>
          </div>

          {currentActivity && myCoPlayMode === 'playing' && (
            <button
              type="button"
              onClick={handleBroadcastCurrentActivity}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[10.5px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap hover:brightness-110"
              title="Đồng bộ đúng game/bộ đề hiện tại sang máy của tất cả bạn trong phòng!"
            >
              <Play className="w-3 h-3 fill-slate-950" />
              <span>Mời Cả Phòng Vào Chung</span>
            </button>
          )}

          <button
            type="button"
            data-coplay-choice-builder-btn="true"
            onClick={() => {
              setExpanded(true);
              setShowChoiceBuilder((v) => !v);
            }}
            className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap transition ${
              showChoiceBuilder
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-indigo-500/25 hover:bg-indigo-500/40 border-indigo-300/50 text-indigo-100'
            }`}
            title="Đưa ra các lựa chọn game/bài tập/hành động để đối phương chọn & tham gia ngay!"
          >
            <Vote className="w-3 h-3" />
            <span>Đưa Ra Lựa Chọn</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="px-2 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-black text-cyan-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Sao chép đường dẫn mời vào phòng"
          >
            {copiedLink ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
            <span className="hidden sm:inline">{copiedLink ? 'Đã Copy' : 'Link Mời'}</span>
          </button>

          <button
            type="button"
            onClick={handleInviteCommunityChat}
            className="px-2 py-1 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-[10.5px] font-black text-indigo-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Gửi lời mời vào phòng lên Kênh Chat Chung"
          >
            <MessageCircle className="w-3 h-3" />
            <span className="hidden sm:inline">Chat Chung</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
            title={expanded ? 'Thu gọn thanh phòng Online' : 'Mở rộng bảng xếp hạng & chế độ xem trực tiếp'}
            aria-label="Thu gọn hoặc mở rộng phòng Online"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={leaveRoom}
            className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/35 cursor-pointer"
            title="Rời phòng trực tuyến"
            aria-label="Rời phòng trực tuyến"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Incoming Synchronized Game / Exercise Invite Banner */}
      {pendingCoPlayLaunch && onJoinSharedSession && (
        <div className="px-3 py-2 bg-gradient-to-r from-indigo-600/35 via-fuchsia-600/30 to-cyan-600/35 border-b border-fuchsia-300/35 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-black text-white min-w-0">
            🚀 {pendingCoPlayLaunch.hostAvatar || '🐼'} {pendingCoPlayLaunch.hostName || 'Chủ phòng'} đang mở:{' '}
            <span className="text-amber-200">{pendingCoPlayLaunch.title}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                toggleCoPlayMode('playing');
                sendCoPlayJoinAck?.(pendingCoPlayLaunch.sessionId, pendingCoPlayLaunch.gameId);
                onJoinSharedSession(pendingCoPlayLaunch, { spectate: false });
                clearPendingCoPlayLaunch();
              }}
              className="px-2.5 py-1 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-[11px] font-black cursor-pointer"
            >
              🎮 Vào Chơi / Làm Chung
            </button>
            <button
              type="button"
              onClick={() => {
                toggleCoPlayMode('spectating', pendingCoPlayLaunch.hostId);
                clearPendingCoPlayLaunch();
              }}
              className="px-2.5 py-1 rounded-xl bg-fuchsia-400 hover:bg-fuchsia-300 text-slate-950 text-[11px] font-black cursor-pointer"
            >
              👁️ Xem Trực Tiếp
            </button>
            <button
              type="button"
              onClick={clearPendingCoPlayLaunch}
              className="px-2 py-1 rounded-xl bg-white/10 text-slate-200 text-[10.5px] font-bold cursor-pointer"
            >
              Ẩn
            </button>
          </div>
        </div>
      )}

      {/* Expanded Live Multiplayer Standings + Interactive Choice Builder + Spectator Broadcast + Cheer Bar */}
      {expanded && (
        <div className="p-2.5 sm:p-3 space-y-2.5">
          {/* Interactive Shared Choice & Match Proposal Builder */}
          {showChoiceBuilder && (
            <div
              data-coplay-choice-builder="true"
              className="rounded-2xl border border-amber-400/50 bg-[#17103c] p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-200">
                  🎯 Đưa Ra Lựa Chọn Để Đối Phương Chọn &amp; Tham Gia Ngay:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    proposeCoPlayChoice?.({
                      title: 'Cả phòng cùng chọn Game chơi trực tuyến nào?',
                      subtitle: 'Bấm vào 1 game bên dưới — máy mọi người sẽ tự động mở và đồng bộ chơi chung ngay!',
                      kind: 'game_vote',
                      options: QUICK_GAME_CHOICES.slice(0, 4)
                    });
                    setShowChoiceBuilder(false);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-[10.5px] font-black cursor-pointer"
                >
                  ⚡ Gửi Bảng Chọn 4 Game Hot
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {QUICK_GAME_CHOICES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      const seed = Date.now();
                      const sess = {
                        sessionId: `co_${g.id}_${seed}`,
                        kind: 'game',
                        gameId: g.id,
                        tier: currentActivity?.tier || 1,
                        seed,
                        title: `${g.emoji} ${g.label}`
                      };
                      startCoPlaySession(sess);
                      onJoinSharedSession?.(sess, { spectate: false });
                      setShowChoiceBuilder(false);
                    }}
                    className="p-2 rounded-xl bg-slate-950/85 hover:bg-indigo-500/30 border border-white/15 hover:border-cyan-300/60 text-left text-[10.5px] font-black text-white cursor-pointer transition truncate"
                    title={`Mở ngay & mời cả phòng cùng chơi ${g.label}`}
                  >
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const title = customPollTitle.trim() || 'Mình cùng chọn phương án nào?';
                  const optA = customOptA.trim() || '✅ Đồng ý chơi ngay!';
                  const optB = customOptB.trim() || '🔄 Đổi trò / bài tập khác';
                  proposeCoPlayChoice?.({
                    title,
                    subtitle: 'Bấm chọn 1 phương án bên dưới để đồng bộ quyết định!',
                    kind: 'custom_poll',
                    options: [
                      { id: 'opt_a', emoji: '🅰️', label: optA },
                      { id: 'opt_b', emoji: '🅱️', label: optB }
                    ]
                  });
                  setCustomPollTitle('');
                  setCustomOptA('');
                  setCustomOptB('');
                  setShowChoiceBuilder(false);
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-1.5 pt-1 border-t border-white/10"
              >
                <input
                  type="text"
                  value={customPollTitle}
                  onChange={(e) => setCustomPollTitle(e.target.value)}
                  placeholder="Câu hỏi lựa chọn (VD: Chơi cấp nào?)"
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-[11px] text-white placeholder-slate-400"
                />
                <input
                  type="text"
                  value={customOptA}
                  onChange={(e) => setCustomOptA(e.target.value)}
                  placeholder="Lựa chọn A (VD: Cấp 1 Cơ Bản)"
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-[11px] text-white placeholder-slate-400"
                />
                <input
                  type="text"
                  value={customOptB}
                  onChange={(e) => setCustomOptB(e.target.value)}
                  placeholder="Lựa chọn B (VD: Cấp 5 Thử Thách)"
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-[11px] text-white placeholder-slate-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                >
                  📨 Gửi Lựa Chọn
                </button>
              </form>
            </div>
          )}
          {/* Live Players & Spectators Scoreboard Strip */}
          <div className="flex flex-nowrap items-stretch gap-2 overflow-x-auto pb-1">
            {livePlayers.map((p, idx) => {
              const tel = p.telemetry || {};
              const isWatchingThis = myCoPlayMode === 'spectating' && watchedPlayer?.id === p.id;
              const isSpec = p.coPlayMode === 'spectating';
              return (
                <div
                  key={p.id}
                  className={`shrink-0 min-w-[170px] max-w-[220px] rounded-xl border px-2.5 py-2 flex flex-col justify-between gap-1 ${
                    isWatchingThis
                      ? 'bg-fuchsia-500/20 border-fuchsia-300/70'
                      : p.isSelf
                        ? 'bg-cyan-500/15 border-cyan-300/50'
                        : 'bg-slate-950/75 border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[10px] font-black text-amber-300">#{idx + 1}</span>
                      <span className="text-base leading-none">{p.avatar || '🐼'}</span>
                      <span className="text-[11px] font-black text-white truncate">
                        {p.name}{p.isSelf ? ' (Bạn)' : ''}
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-[1px] rounded-md text-[9px] font-black shrink-0 ${
                        isSpec
                          ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40'
                          : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                      }`}
                    >
                      {isSpec ? '👁️ Xem' : '🎮 Chơi'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-200">
                    {Number(tel.score) > 0 && <span className="text-amber-300">⭐ {Number(tel.score).toLocaleString()}đ</span>}
                    {Number(tel.dist) > 0 && <span className="text-cyan-300">🏃 {Math.floor(tel.dist)}m</span>}
                    {Number(tel.qTotal) > 0 && (
                      <span className="text-emerald-300">
                        📝 {Math.min(Number(tel.qTotal), (Number(tel.qIndex) || 0) + 1)}/{tel.qTotal} ({tel.correct || 0}✓)
                      </span>
                    )}
                    {Number(tel.streak) >= 2 && <span className="text-orange-300">🔥×{tel.streak}</span>}
                    {!tel.score && !tel.dist && !tel.qTotal && (
                      <span className="text-slate-400">
                        {isSpec ? 'Đang cổ vũ phòng' : coPlaySession?.title ? 'Đang sẵn sàng...' : 'Đang trong phòng'}
                      </span>
                    )}
                  </div>

                  {!p.isSelf && !isSpec && (
                    <button
                      type="button"
                      onClick={() => {
                        if (myCoPlayMode !== 'spectating') {
                          toggleCoPlayMode('spectating', p.id);
                        } else {
                          setWatchTargetId(p.id);
                        }
                      }}
                      className={`mt-0.5 w-full py-0.5 rounded-lg text-[10px] font-black cursor-pointer transition ${
                        isWatchingThis
                          ? 'bg-fuchsia-400 text-slate-950'
                          : 'bg-white/10 hover:bg-fuchsia-500/35 text-fuchsia-200'
                      }`}
                    >
                      {isWatchingThis ? '👁️ Đang Xem Trực Tiếp' : '👁️ Xem Bạn Này'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* LIVE SPECTATOR BROADCAST PANEL (When user toggles 👁️ Xem Trực Tiếp) */}
          {myCoPlayMode === 'spectating' && watchedPlayer && (
            <div
              data-coplay-spectator-panel="true"
              className="rounded-2xl border border-fuchsia-400/50 bg-[#1a0f3b] p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[9.5px] font-black uppercase tracking-wider">
                    LIVE • XEM TRỰC TIẾP
                  </span>
                  <span className="text-xs font-black text-white truncate">
                    {watchedPlayer.avatar || '🐼'} {watchedPlayer.name} —{' '}
                    <span className="text-amber-200">
                      {watchedPlayer.telemetry?.activityTitle || coPlaySession?.title || 'Đang chọn trò chơi / bài tập'}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCoPlayMode('playing')}
                  className="px-2.5 py-1 rounded-xl bg-emerald-400 text-slate-950 text-[10.5px] font-black cursor-pointer"
                >
                  🎮 Tham Gia Chơi Ngay
                </button>
              </div>

              {/* Watched Player Live Telemetry Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-slate-950/75 border border-white/10 py-1.5 px-2">
                  <div className="text-[9.5px] text-slate-400 font-bold">ĐIỂM LIVE</div>
                  <div className="text-sm font-black text-amber-300">
                    {(Number(watchedPlayer.telemetry?.score) || 0).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 py-1.5 px-2">
                  <div className="text-[9.5px] text-slate-400 font-bold">
                    {Number(watchedPlayer.telemetry?.dist) > 0 ? 'QUÃNG ĐƯỜNG' : 'TIẾN ĐỘ CÂU'}
                  </div>
                  <div className="text-sm font-black text-cyan-300">
                    {Number(watchedPlayer.telemetry?.dist) > 0
                      ? `${Math.floor(watchedPlayer.telemetry.dist)}m`
                      : Number(watchedPlayer.telemetry?.qTotal) > 0
                        ? `${Math.min(watchedPlayer.telemetry.qTotal, (watchedPlayer.telemetry.qIndex || 0) + 1)}/${watchedPlayer.telemetry.qTotal}`
                        : `Lv${watchedPlayer.telemetry?.level || 1}`}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 py-1.5 px-2">
                  <div className="text-[9.5px] text-slate-400 font-bold">ĐÚNG / CHUỖI</div>
                  <div className="text-sm font-black text-emerald-300">
                    {Number(watchedPlayer.telemetry?.solved) > 0
                      ? `${watchedPlayer.telemetry.correct || 0}/${watchedPlayer.telemetry.solved}`
                      : `🔥×${watchedPlayer.telemetry?.streak || watchedPlayer.telemetry?.combo || 0}`}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 py-1.5 px-2">
                  <div className="text-[9.5px] text-slate-400 font-bold">TRẠNG THÁI</div>
                  <div className="text-xs font-black text-pink-200 mt-0.5">
                    {watchedPlayer.telemetry?.status === 'crashed'
                      ? '💥 Vừa va cản'
                      : watchedPlayer.telemetry?.status === 'finished'
                        ? '🏆 Hoàn thành!'
                        : '⚡ Đang thi đấu'}
                  </div>
                </div>
              </div>

              {watchedPlayer.telemetry?.currentPrompt && (
                <div className="rounded-xl bg-slate-950/85 border border-cyan-400/30 px-3 py-2 text-xs space-y-1">
                  <div className="text-[10px] font-black text-cyan-300 uppercase">Câu hỏi bạn đang giải:</div>
                  <div className="font-bold text-white">{watchedPlayer.telemetry.currentPrompt}</div>
                  {watchedPlayer.telemetry.lastChoice && (
                    <div
                      className={`text-[11px] font-black ${
                        watchedPlayer.telemetry.lastCorrect ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {watchedPlayer.telemetry.lastCorrect ? '✅ Chọn đúng: ' : '💡 Vừa chọn: '}
                      {watchedPlayer.telemetry.lastChoice}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Quick Cheer Bar + Live Activity Ticker + Optional Mini Chat */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[10px] font-black text-slate-400 mr-0.5">Cổ vũ:</span>
              {QUICK_CHEERS.map((c) => (
                <button
                  key={c.emoji}
                  type="button"
                  onClick={() => sendCoPlayCheer(c.emoji, c.text, watchedPlayer?.id)}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-amber-400/25 border border-white/10 text-[10.5px] font-black text-white cursor-pointer transition"
                  title={c.text}
                >
                  {c.emoji} <span className="hidden md:inline text-[10px]">{c.text}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFeedChat((v) => !v)}
              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-black text-cyan-200 cursor-pointer flex items-center gap-1"
            >
              <Users className="w-3 h-3" />
              <span>Nhật ký &amp; Chat Phòng ({coPlayFeed.length + chatMessages.length})</span>
            </button>
          </div>

          {showFeedChat && (
            <div className="rounded-xl bg-slate-950/90 border border-white/12 p-2.5 space-y-2">
              <div className="max-h-28 overflow-y-auto space-y-1 text-[11px]">
                {coPlayFeed.slice(-6).map((f) => (
                  <div key={f.id} className="text-slate-200 leading-snug">
                    <span className="mr-1">{f.emoji}</span>
                    <span>{f.text}</span>
                  </div>
                ))}
                {chatMessages.slice(-6).map((m) => (
                  <div key={m.id} className="text-cyan-100 leading-snug">
                    <span className="font-black text-amber-200">
                      {m.senderAvatar || ''} {m.senderName || 'Hệ thống'}:{' '}
                    </span>
                    <span>{m.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendMiniChat} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Nhắn nhanh với cả phòng..."
                  className="flex-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Gửi</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
