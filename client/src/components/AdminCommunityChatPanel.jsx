import { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  Megaphone,
  ShieldCheck,
  Trash2,
  Pin,
  VolumeX,
  Volume2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import { apiRequest } from '../services/apiClient.js';
import { COMMUNITY_CHAT_CHANNELS } from './CommunityChatModal.jsx';

export default function AdminCommunityChatPanel({
  sysConfig = {},
  onUpdateGlobalConfig,
  addToast
}) {
  const [channelFilter, setChannelFilter] = useState('all');
  const [messages, setMessages] = useState([]);
  const [mutes, setMutes] = useState([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [broadcastChannel, setBroadcastChannel] = useState('general');
  const [broadcastText, setBroadcastText] = useState('');
  const [loading, setLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [auditing, setAuditing] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [msgRes, muteRes] = await Promise.all([
        apiRequest(`/api/v1/community-chat/messages?channel=${encodeURIComponent(channelFilter)}&limit=80`, {
          method: 'GET',
          cache: 'no-store'
        }),
        adminApi.listChatMutes()
      ]);
      if (msgRes?.data?.ok) {
        setMessages(msgRes.data.messages || []);
        setOnlineCount(Number(msgRes.data.onlineUsersCount) || 0);
      }
      if (muteRes?.ok) {
        setMutes(muteRes.mutes || []);
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể tải dữ liệu Chat Chung.', 'error');
    } finally {
      setLoading(false);
    }
  }, [channelFilter, addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    try {
      const res = await adminApi.broadcastChatAnnouncement({
        channel: broadcastChannel,
        text: broadcastText.trim(),
        pinned: true
      });
      if (res?.ok) {
        setBroadcastText('');
        addToast?.('📢 Đã phát Thông Báo Quản Trị Vàng tới toàn bộ tài khoản!', 'success');
        loadAll();
      }
    } catch (err) {
      addToast?.(err?.message || 'Phát thông báo thất bại.', 'error');
    }
  };

  const handleRunLogicAudit = async () => {
    setAuditing(true);
    try {
      const res = await adminApi.runLogicAudit();
      setAuditResult(res);
      addToast?.(`🛡️ Kiểm tra logic hoàn tất: ${res.passedCount}/${res.totalChecks} hạng mục ĐẠT!`, 'success');
    } catch (err) {
      addToast?.(err?.message || 'Không thể chạy kiểm tra logic.', 'error');
    } finally {
      setAuditing(false);
    }
  };

  const chatEnabled = sysConfig.communityChatEnabled !== false;
  const slowModeSec = Number(sysConfig.communityChatSlowModeSec) || 0;

  return (
    <div className="space-y-4 text-left">
      {/* 1. Balanced 2-Column Command Top: Chat Control + Deep System Logic Audit */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
        <section className="rounded-3xl border border-pink-400/35 bg-slate-900/92 p-4 sm:p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-pink-300" />
                <h2 className="text-base font-black text-white">Điều Phối Kênh Chat Chung Toàn Hệ Thống</h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black">
                🟢 {onlineCount} Tài Khoản Online
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateGlobalConfig?.({ communityChatEnabled: !chatEnabled })}
                className={`arena-tactile-btn py-2.5 px-3 rounded-2xl text-xs font-black border cursor-pointer ${
                  chatEnabled
                    ? 'bg-emerald-500/25 border-emerald-300/60 text-emerald-100'
                    : 'bg-rose-500/25 border-rose-300/60 text-rose-100'
                }`}
              >
                {chatEnabled ? '✅ Chat Chung: ĐANG BẬT' : '🔒 Chat Chung: ĐANG KHÓA'}
              </button>

              <div className="rounded-2xl bg-slate-950/80 border border-white/15 px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300">Chống Spam:</span>
                <div className="flex items-center gap-1">
                  {[0, 2, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateGlobalConfig?.({ communityChatSlowModeSec: sec })}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-black cursor-pointer ${
                        slowModeSec === sec ? 'bg-cyan-400 text-slate-950' : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4" />
                Phát Thông Báo Vàng (Tự Động Ghim Đầu Kênh Chat)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {COMMUNITY_CHAT_CHANNELS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setBroadcastChannel(c.id)}
                    className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                      broadcastChannel === c.id
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-950/80 text-slate-300 border-white/10'
                    }`}
                  >
                    {c.icon} {c.short}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="Nhập thông báo gửi ngay tới tất cả học viên & phụ huynh..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-amber-300/35 text-xs text-white focus:outline-none focus:border-amber-300"
                />
                <button
                  type="submit"
                  className="arena-tactile-btn px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
                >
                  📢 Phát Ngay
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Deep System Logic & Security Integrity Command Card */}
        <section className="rounded-3xl border border-cyan-400/35 bg-slate-900/92 p-4 sm:p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-300" />
                <h2 className="text-base font-black text-white">Cỗ Máy Kiểm Soát Logic Toàn Hệ Thống</h2>
              </div>
              <button
                type="button"
                disabled={auditing}
                onClick={handleRunLogicAudit}
                className="arena-tactile-btn px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${auditing ? 'animate-spin' : ''}`} />
                <span>Chạy Kiểm Tra Logic</span>
              </button>
            </div>

            {auditResult ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(auditResult.checks || []).map((ck) => (
                  <div
                    key={ck.id}
                    className={`p-2.5 rounded-2xl border text-[11px] font-bold flex items-start gap-2 ${
                      ck.ok
                        ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-100'
                        : 'bg-rose-500/15 border-rose-400/45 text-rose-100'
                    }`}
                  >
                    {ck.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span>{ck.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-4 text-xs text-slate-300 leading-relaxed">
                Bấm <strong className="text-cyan-300">Chạy Kiểm Tra Logic</strong> để quét trực tiếp Cloudflare SQLite DO: xác thực bảo mật Fail-Closed, 20 Nền tối, 20 Họa tiết viền, kết nối WebSocket phòng chat &amp; các lỗi live chưa xử lý.
              </div>
            )}
          </div>

          {mutes.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="text-[11px] font-black text-rose-200">🔇 Tài Khoản Đang Bị Khóa Chat ({mutes.length})</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {mutes.map((mu) => (
                  <div key={mu.userId} className="px-2.5 py-1.5 rounded-xl bg-rose-950/40 border border-rose-400/35 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-rose-100 font-bold truncate">{mu.displayName}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.muteChatUser({ userId: mu.userId, minutes: 0 });
                        addToast?.(`🔊 Đã gỡ khóa chat cho ${mu.displayName}`, 'success');
                        loadAll();
                      }}
                      className="px-2 py-0.5 rounded-lg bg-emerald-500/25 text-emerald-200 font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3 h-3" /> Gỡ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 2. Live Message Moderation Feed */}
      <section className="rounded-3xl border border-white/15 bg-slate-900/92 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[{ id: 'all', icon: '✨', short: 'Tất Cả Kênh' }, ...COMMUNITY_CHAT_CHANNELS].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setChannelFilter(c.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                  channelFilter === c.id
                    ? 'bg-pink-500/35 border-pink-300/70 text-white'
                    : 'bg-slate-950/80 border-white/10 text-slate-300'
                }`}
              >
                {c.icon} {c.short}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Tải lại
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto custom-scrollbar">
          {messages.length === 0 ? (
            <div className="md:col-span-2 py-8 text-center text-xs text-slate-400">
              Chưa có tin nhắn nào trong bộ lọc này.
            </div>
          ) : (
            messages.slice().reverse().map((m) => (
              <div key={m.id} className="rounded-2xl bg-slate-950/85 border border-white/10 p-3 flex flex-col justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-white truncate">
                      {m.avatar} {m.displayName}{' '}
                      <span className="text-[10px] text-cyan-300 font-mono-code">#{m.channel}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono-code">
                      {new Date(m.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-200 leading-relaxed break-words">{m.text}</p>
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-white/10 text-[10.5px]">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.pinChatMessage(m.id, !m.pinned);
                      loadAll();
                    }}
                    className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pin className="w-3 h-3" /> {m.pinned ? 'Bỏ ghim' : 'Ghim'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.muteChatUser({ userId: m.userId, minutes: 60, reason: 'Admin khóa chat 60p' });
                      addToast?.(`🔇 Đã khóa chat 60 phút: ${m.displayName}`, 'warning');
                      loadAll();
                    }}
                    className="px-2 py-1 rounded-lg bg-orange-500/20 text-orange-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <VolumeX className="w-3 h-3" /> Khóa 60p
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/v1/community-chat/messages/${encodeURIComponent(m.id)}`, { method: 'DELETE' });
                      loadAll();
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Xóa
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
