import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Send,
  Pin,
  Trash2,
  Reply,
  Users,
  Sparkles,
  Gamepad2,
  ShieldAlert,
  VolumeX,
  RefreshCw,
  Megaphone,
  DownloadCloud
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { apiRequest } from '../services/apiClient.js';
import { adminApi } from '../services/adminApi.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { ExclusiveBroadcastIcon } from './ExclusiveBroadcastIcons.jsx';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig } from '../services/liveSystemConfig.js';
import { getAppUpdateState, subscribeAppUpdate } from '../services/appUpdateService.js';
import {
  clearUnreadChatTickerDot,
  openUpdateFromBroadcast,
  recordLatestChatForTicker
} from '../services/broadcastHubBridge.js';

export const COMMUNITY_CHAT_CHANNELS = [
  { id: 'general', icon: '🇻🇳', label: 'Sảnh Chung Việt Nam', short: 'Sảnh Chung' },
  { id: 'study_qa', icon: '📚', label: 'Hỏi Bài Anh–Trung', short: 'Hỏi Bài' },
  { id: 'parents', icon: '👨‍👩‍👧', label: 'Góc Phụ Huynh', short: 'Phụ Huynh' },
  { id: 'multiplayer', icon: '🎮', label: 'Rủ Chơi 2–6 Người', short: 'Rủ Chơi Game' }
];

const HERITAGE_STICKERS = [
  { id: 'dragon', label: '🐉 Rồng Thời Lý Chúc Học Giỏi!' },
  { id: 'xmas', label: '🎄 Giáng Sinh An Lành & Vui Vẻ!' },
  { id: 'vn', label: '🇻🇳 Tự Hào Học Sinh Việt Nam!' },
  { id: 'star', label: '⭐ Quá Đỉnh Luôn Bạn Ơi!' },
  { id: 'cheer', label: '👏 Cố Lên! Cùng Vượt 300 Ải!' },
  { id: 'lotus', label: '🪷 Chào Cả Nhà Học Viện!' }
];

function formatChatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function RoleBadge({ role }) {
  const r = String(role || 'student').toLowerCase();
  if (r === 'admin') {
    return (
      <span className="px-1.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/60 text-amber-200 text-[9.5px] font-black whitespace-nowrap">
        👑 Admin
      </span>
    );
  }
  if (r === 'teacher') {
    return (
      <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/25 border border-emerald-300/60 text-emerald-200 text-[9.5px] font-black whitespace-nowrap">
        👩‍🏫 Giáo Viên
      </span>
    );
  }
  if (r === 'parent') {
    return (
      <span className="px-1.5 py-0.5 rounded-full bg-pink-400/25 border border-pink-300/55 text-pink-200 text-[9.5px] font-black whitespace-nowrap">
        👨‍👩‍👧 Phụ Huynh
      </span>
    );
  }
  return (
    <span className="px-1.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/45 text-cyan-200 text-[9.5px] font-black whitespace-nowrap">
      🎓 Học Viên
    </span>
  );
}

export default function CommunityChatModal({
  isOpen,
  initialChannel = 'general',
  initialRoomInvite = '',
  currentUser = null,
  onClose,
  onJoinGameRoom,
  addToast
}) {
  const [channel, setChannel] = useState(initialChannel || 'general');
  const [messages, setMessages] = useState([]);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [onlineUsersCount, setOnlineUsersCount] = useState(1);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [slowModeSec, setSlowModeSec] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [muteInfo, setMuteInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [roomInviteCode, setRoomInviteCode] = useState(initialRoomInvite || '');
  const [errorNote, setErrorNote] = useState('');
  const [liveSysCfg, setLiveSysCfg] = useState(() => getLiveSystemSnapshot()?.systemConfig || {});
  const [appUpdateInfo, setAppUpdateInfo] = useState(() => getAppUpdateState());
  const activeMotif = useActiveLayoutMotif();
  const bottomRef = useRef(null);
  const lastSoundAtRef = useRef(0);
  const incomingQueueRef = useRef([]);
  const flushTimerRef = useRef(null);

  useEffect(() => {
    const u1 = subscribeLiveSystemConfig((snap) => setLiveSysCfg(snap?.systemConfig || {}));
    const u2 = subscribeAppUpdate(setAppUpdateInfo);
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    if (isOpen) clearUnreadChatTickerDot();
  }, [isOpen]);

  const isAdmin = String(currentUser?.role || '').toLowerCase() === 'admin';
  const myUserId = String(currentUser?.id || '');

  useEffect(() => {
    if (isOpen) {
      if (initialChannel) setChannel(initialChannel);
      if (initialRoomInvite) {
        setRoomInviteCode(initialRoomInvite);
        setInputText(`🎮 Mình vừa mở phòng ${initialRoomInvite} (chơi 2–6 người), cả nhà bấm vào chơi cùng nhé!`);
      }
    }
  }, [isOpen, initialChannel, initialRoomInvite]);

  const loadMessages = useCallback(async (targetChannel = channel) => {
    setLoading(true);
    setErrorNote('');
    try {
      const { data } = await apiRequest(
        `/api/v1/community-chat/messages?channel=${encodeURIComponent(targetChannel)}&limit=70`,
        { method: 'GET', cache: 'no-store' }
      );
      if (data?.ok) {
        setMessages(Array.isArray(data.messages) ? data.messages : []);
        setPinnedMessages(Array.isArray(data.pinnedMessages) ? data.pinnedMessages : []);
        setOnlineUsersCount(Math.max(1, Number(data.onlineUsersCount) || 1));
        setChatEnabled(data.chatEnabled !== false);
        setSlowModeSec(Number(data.slowModeSec) || 0);
        setAnnouncement(data.announcement || '');
        setMuteInfo(data.muteInfo || null);
      }
    } catch (err) {
      setErrorNote(err?.message || 'Không thể tải kênh chat lúc này.');
    } finally {
      setLoading(false);
    }
  }, [channel]);

  useEffect(() => {
    if (!isOpen) return;
    loadMessages(channel);
  }, [isOpen, channel, loadMessages]);

  // Real-time WebSocket updates broadcast from Cloudflare SystemAdminDO (micro-batched 120ms for 2,000-user burst smoothness!)
  useEffect(() => {
    if (!isOpen) return undefined;
    const flushIncomingBatch = () => {
      flushTimerRef.current = null;
      const batch = incomingQueueRef.current;
      if (!batch.length) return;
      incomingQueueRef.current = [];
      let hasPinned = false;
      const pinnedAdditions = [];
      let shouldChime = false;
      for (let i = 0; i < batch.length; i += 1) {
        const m = batch[i];
        if (m.pinned) {
          hasPinned = true;
          pinnedAdditions.push(m);
        }
        if (String(m.userId) !== myUserId) shouldChime = true;
      }
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const next = [...prev];
        let added = false;
        for (let i = 0; i < batch.length; i += 1) {
          if (!existingIds.has(batch[i].id)) {
            existingIds.add(batch[i].id);
            next.push(batch[i]);
            added = true;
          }
        }
        return added ? next.slice(-120) : prev;
      });
      if (hasPinned) {
        setPinnedMessages((prev) => {
          const map = new Map(prev.map((p) => [p.id, p]));
          for (const pa of pinnedAdditions) map.set(pa.id, pa);
          return Array.from(map.values()).slice(-5).reverse();
        });
      }
      if (shouldChime) {
        const now = Date.now();
        if (now - lastSoundAtRef.current >= 1200) {
          lastSoundAtRef.current = now;
          playClickSound();
        }
      }
    };

    const onLiveEvent = (ev) => {
      const detail = ev?.detail || {};
      if (typeof detail.onlineUsersCount === 'number') {
        setOnlineUsersCount(Math.max(1, detail.onlineUsersCount));
      }
      if (detail.action === 'new_message' && detail.message) {
        recordLatestChatForTicker({ ...detail.message, channel: detail.channel || channel });
        if (detail.channel === channel) {
          incomingQueueRef.current.push(detail.message);
          if (!flushTimerRef.current) {
            flushTimerRef.current = setTimeout(flushIncomingBatch, 120);
          }
        }
      } else if (detail.action === 'delete_message' && detail.messageId) {
        setMessages((prev) => prev.filter((m) => m.id !== detail.messageId));
        setPinnedMessages((prev) => prev.filter((m) => m.id !== detail.messageId));
      } else if (detail.action === 'pin_message' && detail.messageId) {
        // Update local pin state directly instead of causing 2,000 clients to fire HTTP loadMessages() simultaneously!
        const isPinnedNow = Boolean(detail.pinned);
        setMessages((prev) => {
          let targetMsg = null;
          const next = prev.map((m) => {
            if (m.id === detail.messageId) {
              targetMsg = { ...m, pinned: isPinnedNow };
              return targetMsg;
            }
            return m;
          });
          if (targetMsg) {
            setPinnedMessages((pPrev) =>
              isPinnedNow
                ? [targetMsg, ...pPrev.filter((p) => p.id !== targetMsg.id)].slice(0, 5)
                : pPrev.filter((p) => p.id !== detail.messageId)
            );
          } else if (!isPinnedNow) {
            setPinnedMessages((pPrev) => pPrev.filter((p) => p.id !== detail.messageId));
          }
          return next;
        });
      }
    };
    window.addEventListener('kids-community-chat-event', onLiveEvent);
    return () => {
      window.removeEventListener('kids-community-chat-event', onLiveEvent);
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      incomingQueueRef.current = [];
    };
  }, [isOpen, channel, myUserId]);

  useEffect(() => {
    if (isOpen && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [isOpen, messages.length]);

  const handleSend = async (e, customSticker = '') => {
    e?.preventDefault();
    const text = customSticker ? customSticker : inputText.trim();
    if (!text && !roomInviteCode) return;
    setSending(true);
    setErrorNote('');
    try {
      const { data } = await apiRequest('/api/v1/community-chat/messages', {
        method: 'POST',
        body: JSON.stringify({
          channel,
          text,
          sticker: customSticker || '',
          roomInviteCode: roomInviteCode || '',
          replyToId: replyTo?.id || '',
          replyPreview: replyTo ? `${replyTo.displayName}: ${replyTo.text.slice(0, 80)}` : ''
        })
      });
      if (data?.ok && data?.message) {
        playMatchSound();
        setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev.slice(-119), data.message]));
        if (!customSticker) setInputText('');
        setReplyTo(null);
        setRoomInviteCode('');
      }
    } catch (err) {
      setErrorNote(err?.message || 'Gửi tin nhắn thất bại.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (msgId) => {
    try {
      await apiRequest(`/api/v1/community-chat/messages/${encodeURIComponent(msgId)}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      setPinnedMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch (err) {
      addToast?.(err?.message || 'Không thể xóa tin nhắn.', 'error');
    }
  };

  const handlePin = async (msg) => {
    if (!isAdmin) return;
    try {
      await adminApi.pinChatMessage(msg.id, !msg.pinned);
      loadMessages(channel);
      addToast?.(msg.pinned ? 'Đã bỏ ghim tin nhắn.' : '📌 Đã ghim tin nhắn lên đầu kênh!', 'success');
    } catch (err) {
      addToast?.(err?.message || 'Không thể ghim tin nhắn.', 'error');
    }
  };

  const handleMuteUser = async (msg) => {
    if (!isAdmin || String(msg.userId) === myUserId) return;
    try {
      await adminApi.muteChatUser({ userId: msg.userId, minutes: 30, reason: 'Quản trị viên tạm khóa chat 30 phút' });
      addToast?.(`🔇 Đã tạm khóa chat 30 phút đối với ${msg.displayName}.`, 'warning');
    } catch (err) {
      addToast?.(err?.message || 'Không thể khóa chat tài khoản này.', 'error');
    }
  };

  const handleBroadcastMessageToBanner = async (msg) => {
    if (!isAdmin || !msg?.text) return;
    try {
      await adminApi.updateConfig({
        announcementEnabled: true,
        announcementText: String(msg.text).trim().slice(0, 240),
        announcementSyncChatPin: true,
        announcementLockedNoDismiss: true
      });
      playMatchSound();
      addToast?.('📢 Đã đẩy tin nhắn này lên Thanh Quảng Cáo Khóa Cố Định toàn hệ thống!', 'success');
    } catch (err) {
      addToast?.(err?.message || 'Không thể đẩy tin nhắn lên Banner.', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <ViewportModalPortal
      onClose={onClose}
      mobileSheet
      zIndexClass="z-[999930]"
      backdropClassName="bg-slate-950/80"
    >
      <div
        data-community-chat-modal="true"
        className="mobile-bottom-sheet viewport-modal-panel arena-hero-flagship w-full sm:max-w-3xl h-[90dvh] sm:h-[88dvh] sm:max-h-[820px] rounded-t-[24px] sm:rounded-[28px] overflow-hidden flex flex-col border-t-2 sm:border-2 border-amber-300/55 shadow-2xl pb-[env(safe-area-inset-bottom,0px)]"
      >
        {/* Top Header */}
        <div className="shrink-0 px-3 py-2.5 sm:px-4 sm:py-3.5 border-b border-white/15 flex items-center justify-between gap-2 bg-[#1c1345]/95">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl kawaii-mascot-badge flex items-center justify-center shrink-0">
              <ThemeMascotArt motifId={activeMotif.id} size={32} showGlow={false} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-xs sm:text-base font-black text-white truncate">
                  Kênh Chat Chung 🇻🇳
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <Users className="w-3 h-3" />
                  {onlineUsersCount} Online
                </span>
              </div>
              <p className="hidden sm:block text-[10.5px] text-pink-200/85 truncate">
                Kết nối trực tiếp toàn bộ Học Viên, Phụ Huynh &amp; Quản Trị Viên Real-Time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => loadMessages(channel)}
              className="h-9 w-9 sm:h-8 sm:w-8 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center cursor-pointer"
              title="Làm mới tin nhắn"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 sm:h-8 sm:w-8 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white flex items-center justify-center cursor-pointer transition"
              aria-label="Đóng Kênh Chat Chung"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Even 4-Channel Bar (2×2 Mobile / 4×1 Desktop) */}
        <div className="shrink-0 px-3 sm:px-3.5 py-2 sm:py-2.5 border-b border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 bg-[#140e34]/90">
          {COMMUNITY_CHAT_CHANNELS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                playClickSound();
                setChannel(ch.id);
              }}
              className={`arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                channel === ch.id
                  ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 text-white border-pink-200 shadow'
                  : 'bg-[#21194d]/85 text-slate-200 border-white/15 hover:bg-[#2c2164]'
              }`}
            >
              <span>{ch.icon}</span>
              <span className="truncate">{ch.short}</span>
            </button>
          ))}
        </div>

        {/* Unified System Broadcast, New Update & Pinned Messages Header */}
        {((liveSysCfg.announcementEnabled && liveSysCfg.announcementText) || appUpdateInfo?.hasUpdate || announcement || pinnedMessages.length > 0) && (
          <div data-chat-broadcast-sync="true" className="shrink-0 px-3.5 py-2 bg-amber-500/12 border-b border-amber-300/30 space-y-1.5">
            {liveSysCfg.announcementEnabled && liveSysCfg.announcementText && (
              <div className="text-[11px] font-bold text-pink-100 flex items-center gap-2 min-w-0">
                <ExclusiveBroadcastIcon id={liveSysCfg.announcementIcon || 'celestial_megaphone'} size={18} className="shrink-0" />
                <span className="truncate">{liveSysCfg.announcementText}</span>
              </div>
            )}
            {appUpdateInfo?.hasUpdate && (
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 rounded-xl px-2.5 py-1">
                <span className="truncate">
                  🆕 Đã có bản cập nhật mới ({appUpdateInfo.latestBuildId || 'mới'})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    openUpdateFromBroadcast();
                    onClose?.();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-400 text-slate-950 font-black text-[10px] shrink-0 cursor-pointer"
                >
                  <DownloadCloud className="w-3 h-3" /> Cập nhật
                </button>
              </div>
            )}
            {announcement && announcement !== liveSysCfg.announcementText && (
              <div className="text-[11px] font-black text-amber-200 flex items-center gap-1.5">
                <span>📢</span>
                <span className="truncate">{announcement}</span>
              </div>
            )}
            {pinnedMessages.slice(0, 2).map((pm) => (
              <div key={pm.id} className="text-[11px] text-amber-100 flex items-center justify-between gap-2">
                <span className="truncate">
                  📌 <strong>{pm.displayName}:</strong> {pm.text}
                </span>
                {pm.roomInviteCode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (String(pm.roomInviteCode).toUpperCase().startsWith('ZOOM-')) {
                        openGlobalZoomClassroom({ joinCode: pm.roomInviteCode });
                      } else {
                        onJoinGameRoom?.(pm.roomInviteCode);
                      }
                      onClose?.();
                    }}
                    className={`px-2 py-0.5 rounded-lg text-slate-950 text-[10px] font-black shrink-0 cursor-pointer ${
                      String(pm.roomInviteCode).toUpperCase().startsWith('ZOOM-') ? 'bg-cyan-400' : 'bg-emerald-400'
                    }`}
                  >
                    {String(pm.roomInviteCode).toUpperCase().startsWith('ZOOM-') ? `🎥 Vào ${pm.roomInviteCode}` : `Vào ${pm.roomInviteCode}`}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 custom-scrollbar bg-[#100b2a]/85">
          {messages.length === 0 && !loading ? (
            <div className="py-12 text-center space-y-2">
              <div className="text-4xl">🐉✨</div>
              <div className="text-sm font-black text-white">Chưa có tin nhắn trong kênh này</div>
              <p className="text-xs text-slate-300">
                Hãy gửi lời chào đầu tiên hoặc bấm nhãn dán Rồng Thời Lý / Giáng Sinh bên dưới nhé!
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMine = myUserId && String(m.userId) === myUserId;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-3.5 py-2.5 border space-y-1.5 ${
                      m.isAdminBroadcast
                        ? 'bg-gradient-to-r from-amber-500/25 via-rose-500/20 to-amber-500/25 border-amber-300/75 text-amber-50'
                        : isMine
                          ? 'bg-gradient-to-br from-indigo-600/80 to-fuchsia-700/75 border-pink-300/45 text-white'
                          : 'bg-[#1f174a]/90 border-white/15 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-base leading-none">{m.avatar || '🇻🇳'}</span>
                        <span className="text-xs font-black text-white truncate">{m.displayName}</span>
                        <RoleBadge role={m.role} />
                        {m.pinned && <span className="text-[10px] text-amber-300 font-black">📌</span>}
                      </div>
                      <span className="text-[9.5px] text-slate-300/80 font-mono-code">
                        {formatChatTime(m.createdAt)}
                      </span>
                    </div>

                    {m.replyPreview && (
                      <div className="px-2.5 py-1 rounded-xl bg-black/25 border-l-2 border-cyan-300 text-[10.5px] text-cyan-100/90 truncate">
                        ↩ {m.replyPreview}
                      </div>
                    )}

                    <div className="text-xs sm:text-[13px] leading-relaxed break-words font-medium">
                      {m.text}
                    </div>

                    {m.roomInviteCode && (() => {
                      const isZoomInvite = String(m.roomInviteCode).toUpperCase().startsWith('ZOOM-');
                      return (
                        <div className={`mt-1 p-2.5 rounded-xl bg-slate-950/80 border flex items-center justify-between gap-2 ${
                          isZoomInvite ? 'border-cyan-400/60' : 'border-emerald-400/50'
                        }`}>
                          <div className="flex items-center gap-2 min-w-0">
                            {isZoomInvite ? (
                              <span className="text-lg shrink-0">🎥</span>
                            ) : (
                              <Gamepad2 className="w-4 h-4 text-emerald-300 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className={`text-[10px] font-bold uppercase ${isZoomInvite ? 'text-cyan-200' : 'text-emerald-200'}`}>
                                {isZoomInvite ? 'Lớp Học Zoom Trực Tuyến' : 'Phòng Chơi 2–6 Người'}
                              </div>
                              <div className="text-xs font-black font-mono-code text-white">{m.roomInviteCode}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (isZoomInvite) {
                                openGlobalZoomClassroom({ joinCode: m.roomInviteCode });
                              } else {
                                onJoinGameRoom?.(m.roomInviteCode);
                              }
                              onClose?.();
                            }}
                            className={`arena-tactile-btn px-3 py-1.5 rounded-xl text-slate-950 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                              isZoomInvite
                                ? 'bg-gradient-to-r from-cyan-400 to-sky-400'
                                : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                            }`}
                          >
                            {isZoomInvite ? '🎥 Vào Học Zoom Ngay' : '🚀 Vào Chơi Ngay'}
                          </button>
                        </div>
                      );
                    })()}

                    <div className="flex items-center justify-end gap-1.5 pt-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setReplyTo(m)}
                        className="px-1.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Reply className="w-3 h-3" /> Trả lời
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePin(m)}
                            className="px-1.5 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pin className="w-3 h-3" /> {m.pinned ? 'Bỏ ghim' : 'Ghim'}
                          </button>
                          <button
                            type="button"
                            data-chat-push-banner-btn="true"
                            onClick={() => handleBroadcastMessageToBanner(m)}
                            className="px-1.5 py-0.5 rounded-lg bg-pink-500/25 hover:bg-pink-500/40 text-pink-100 inline-flex items-center gap-1 cursor-pointer"
                            title="Đẩy tin nhắn này lên Thanh Quảng Cáo toàn hệ thống"
                          >
                            <Megaphone className="w-3 h-3" /> Đẩy Banner
                          </button>
                          {!isMine && (
                            <button
                              type="button"
                              onClick={() => handleMuteUser(m)}
                              className="px-1.5 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                              title="Tạm khóa chat 30 phút"
                            >
                              <VolumeX className="w-3 h-3" /> Khóa 30p
                            </button>
                          )}
                        </>
                      )}
                      {(isMine || isAdmin) && (
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          className="px-1.5 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Xóa
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Even 6-Sticker Quick Bar + Composer */}
        <div className="shrink-0 p-3 border-t border-white/15 bg-[#19123e]/95 space-y-2">
          {errorNote && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-100 text-[11px] font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{errorNote}</span>
            </div>
          )}

          {muteInfo && !isAdmin && (
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-100 text-[11px] font-bold">
              🔇 Bạn đang bị tạm khóa chat đến {formatChatTime(muteInfo.mutedUntil)} ({muteInfo.reason}).
            </div>
          )}

          {/* 6 Even Heritage & Christmas Quick Stickers */}
          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {HERITAGE_STICKERS.map((st) => (
              <button
                key={st.id}
                type="button"
                disabled={sending || (!chatEnabled && !isAdmin) || (Boolean(muteInfo) && !isAdmin)}
                onClick={(e) => handleSend(e, st.label)}
                className="px-2 py-1 rounded-xl bg-white/[0.08] hover:bg-pink-500/25 border border-white/15 text-[10.5px] font-bold text-pink-100 truncate cursor-pointer transition disabled:opacity-45"
              >
                {st.label}
              </button>
            ))}
          </div>

          {(replyTo || roomInviteCode) && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-indigo-950/80 border border-cyan-400/35 text-[11px] text-cyan-100">
              <span className="truncate">
                {roomInviteCode
                  ? `🎮 Đính kèm lời mời phòng 2–6 người: ${roomInviteCode}`
                  : `↩ Trả lời ${replyTo.displayName}: ${replyTo.text.slice(0, 60)}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setRoomInviteCode('');
                }}
                className="text-rose-300 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              disabled={sending || (!chatEnabled && !isAdmin) || (Boolean(muteInfo) && !isAdmin)}
              onChange={(e) => setInputText(e.target.value)}
              maxLength={500}
              placeholder={
                !chatEnabled && !isAdmin
                  ? 'Kênh chat đang tạm khóa bởi Admin...'
                  : `Nhắn vào #${COMMUNITY_CHAT_CHANNELS.find((c) => c.id === channel)?.short || 'Sảnh Chung'}${slowModeSec > 0 ? ` (chống spam ${slowModeSec}s)` : ''}...`
              }
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-950/90 border border-pink-300/30 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || (!inputText.trim() && !roomInviteCode) || (!chatEnabled && !isAdmin) || (Boolean(muteInfo) && !isAdmin)}
              className="arena-tactile-btn arena-btn-3d px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-500 border border-pink-200/70 text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
