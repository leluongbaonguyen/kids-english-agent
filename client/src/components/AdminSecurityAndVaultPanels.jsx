import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Search,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Unlock,
  LogOut,
  Trash2,
  Plus,
  Edit,
  Save,
  ShieldAlert,
  History,
  FileText,
  Users
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';

function DeviceIcon({ type }) {
  if (type === 'mobile') return <Smartphone className="h-4 w-4 text-cyan-300 shrink-0" />;
  if (type === 'tablet') return <Tablet className="h-4 w-4 text-purple-300 shrink-0" />;
  return <Monitor className="h-4 w-4 text-amber-300 shrink-0" />;
}

function fmtTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return String(iso);
  }
}

export function downloadTextFile(filename, content, mime = 'application/json;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function toCsvString(headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return `\uFEFF${[headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n')}`;
}

const EVENT_BADGE = {
  LOGIN_OK: { label: 'Đăng nhập OK', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  LOGIN_FAILED: { label: 'Sai mật khẩu', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/40' },
  LOGIN_BLOCKED_MAX_DEVICES: { label: 'Chặn >5 thiết bị', cls: 'bg-amber-500/25 text-amber-200 border-amber-400/50' },
  ACCOUNT_LOCKED: { label: 'Khóa tạm', cls: 'bg-rose-600/30 text-rose-100 border-rose-400/60' },
  LOGIN_BLOCKED_SUSPENDED: { label: 'TK bị khóa', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/40' },
  LOGIN_BLOCKED_EXPIRED: { label: 'TK hết hạn', cls: 'bg-orange-500/20 text-orange-200 border-orange-400/40' },
  PASSWORD_CHANGED: { label: 'Đổi mật khẩu', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40' },
  PASSWORD_RESET: { label: 'Admin cấp lại MK', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/40' },
  SESSION_REVOKED: { label: 'Thu hồi phiên', cls: 'bg-orange-500/20 text-orange-200 border-orange-400/40' },
  LOGOUT: { label: 'Đăng xuất', cls: 'bg-slate-700/60 text-slate-200 border-slate-500/40' },
  LOGOUT_ALL: { label: 'Đăng xuất tất cả', cls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40' }
};

/* ============================================================================
 * 1. GLOBAL SESSIONS, LOGIN HISTORY & FULL AUDIT LOGS PANEL
 * ============================================================================ */
export function AdminSessionsAndLogsPanel({ usersList = [], securitySummary = {}, onRefreshSnapshot, addToast }) {
  const [subTab, setSubTab] = useState('sessions'); // 'sessions' | 'login_history' | 'audit_logs'
  const [loading, setLoading] = useState(false);

  // Sessions state
  const [sessions, setSessions] = useState([]);
  const [sessionStatus, setSessionStatus] = useState('active');
  const [sessionUserFilter, setSessionUserFilter] = useState('');
  const [sessionSearch, setSessionSearch] = useState('');

  // Login history state
  const [loginHistory, setLoginHistory] = useState([]);
  const [historyEventType, setHistoryEventType] = useState('ALL');
  const [historySearch, setHistorySearch] = useState('');

  // Audit logs state
  const [auditItems, setAuditItems] = useState([]);
  const [auditEntity, setAuditEntity] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (subTab === 'sessions') {
        const res = await adminApi.listSessions({ status: sessionStatus, userId: sessionUserFilter, search: sessionSearch, limit: 300 });
        setSessions(res.sessions || []);
      } else if (subTab === 'login_history') {
        const res = await adminApi.getLoginHistory({ eventType: historyEventType, search: historySearch, limit: 500 });
        setLoginHistory(res.items || []);
      } else {
        const res = await adminApi.getAuditLogs({ entityType: auditEntity, search: auditSearch, limit: 800 });
        setAuditItems(res.items || []);
      }
    } catch (err) {
      addToast?.(`❌ Lỗi tải dữ liệu bảo mật: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [subTab, sessionStatus, sessionUserFilter, sessionSearch, historyEventType, historySearch, auditEntity, auditSearch, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRevokeSession = async (s) => {
    try {
      await adminApi.revokeSession(s.id);
      addToast?.(`🔌 Đã thu hồi thiết bị "${s.deviceName}" ngay lập tức!`, 'success');
      await loadData();
      onRefreshSnapshot?.();
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  const handleRevokeUserAll = async (userId, label) => {
    if (!window.confirm(`Đăng xuất toàn bộ thiết bị đang hoạt động của "${label}"?`)) return;
    try {
      const res = await adminApi.revokeUserSessions(userId);
      addToast?.(`🔌 Đã thu hồi ${res.revokedCount ?? 0} thiết bị của "${label}"!`, 'success');
      await loadData();
      onRefreshSnapshot?.();
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 text-center">
        {[
          { label: 'Thiết bị đang đăng nhập', val: securitySummary.totalActiveSessions ?? sessions.length, cls: 'border-emerald-400/40 text-emerald-300' },
          { label: 'Tài khoản đang online', val: securitySummary.onlineUsersCount ?? 0, cls: 'border-cyan-400/40 text-cyan-300' },
          { label: 'Chờ đổi MK lần đầu', val: securitySummary.pendingPasswordChangeCount ?? 0, cls: 'border-amber-400/40 text-amber-300' },
          { label: 'Chặn vượt 5 thiết bị (24h)', val: securitySummary.blockedMaxDevices24h ?? 0, cls: 'border-orange-400/40 text-orange-300' },
          { label: 'Sai MK / Khóa (24h)', val: securitySummary.failedLogins24h ?? 0, cls: 'border-rose-400/40 text-rose-300' }
        ].map((k) => (
          <div key={k.label} className={`p-3 rounded-2xl bg-slate-900/90 border ${k.cls}`}>
            <div className="text-xl sm:text-2xl font-black font-mono-code">{k.val}</div>
            <div className="text-[10px] font-bold text-slate-300 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl bg-slate-900/90 border border-white/10">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'sessions', label: '📱 Thiết Bị Đang Đăng Nhập', icon: Smartphone },
            { id: 'login_history', label: '🧾 Lịch Sử Đăng Nhập', icon: History },
            { id: 'audit_logs', label: '📋 Nhật Ký Hệ Thống (Audit)', icon: FileText }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                subTab === t.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow'
                  : 'bg-slate-950/70 text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* SUBTAB 1: SESSIONS */}
      {subTab === 'sessions' && (
        <div className="rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={sessionSearch}
                onChange={(e) => setSessionSearch(e.target.value)}
                placeholder="Tìm theo tài khoản, thiết bị, trình duyệt, IP..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <select
              value={sessionUserFilter}
              onChange={(e) => setSessionUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
            >
              <option value="">Tất cả tài khoản</option>
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>@{u.username} ({u.activeSessionsCount ?? 0}/{u.maxDevices ?? 5})</option>
              ))}
            </select>
            <select
              value={sessionStatus}
              onChange={(e) => setSessionStatus(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
            >
              <option value="active">🟢 Đang hoạt động</option>
              <option value="revoked">⛔ Đã thu hồi / hết hạn</option>
              <option value="all">Tất cả phiên</option>
            </select>
            <button
              type="button"
              onClick={() => {
                const csv = toCsvString(
                  ['SessionID', 'Username', 'DisplayName', 'DeviceName', 'Browser', 'OS', 'IP', 'Country', 'Status', 'CreatedAt', 'LastSeenAt', 'RevokedAt', 'RevokeReason'],
                  sessions.map((s) => [s.id, s.username, s.displayName, s.deviceName, s.browser, s.os, s.ipAddress, s.country, s.isActive ? 'ACTIVE' : 'REVOKED', s.createdAt, s.lastSeenAt, s.revokedAt, s.revokeReason])
                );
                downloadTextFile(`sessions_${Date.now()}.csv`, csv, 'text/csv;charset=utf-8');
              }}
              className="px-3 py-2 rounded-xl bg-emerald-600/25 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {sessions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {loading ? '⏳ Đang tải danh sách thiết bị...' : 'Không có phiên thiết bị nào khớp bộ lọc.'}
              </div>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                    s.isActive ? 'bg-slate-950/90 border-emerald-500/30' : 'bg-slate-950/50 border-white/5 opacity-75'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-slate-900 border border-white/10 mt-0.5">
                      <DeviceIcon type={s.deviceType} />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black text-white">{s.deviceName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-bold">
                          @{s.username || s.userId} {s.displayName ? `• ${s.displayName}` : ''}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black ${s.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200'}`}>
                          {s.isActive ? '🟢 ACTIVE' : `⛔ ${s.revokeReason || 'REVOKED'}`}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 font-mono-code flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>IP: {s.ipAddress || '—'}{s.country ? ` (${s.country})` : ''}</span>
                        <span>Đăng nhập: {fmtTime(s.createdAt)}</span>
                        <span>Hoạt động: {fmtTime(s.lastSeenAt)}</span>
                      </div>
                    </div>
                  </div>
                  {s.isActive && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(s)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-rose-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <LogOut className="h-3 w-3" /> Thu hồi
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRevokeUserAll(s.userId, s.username || s.userId)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-[11px] font-bold cursor-pointer"
                        title="Đăng xuất tất cả thiết bị của tài khoản này"
                      >
                        Kick hết user
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: LOGIN HISTORY */}
      {subTab === 'login_history' && (
        <div className="rounded-3xl bg-slate-900/90 border border-amber-500/30 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Tìm theo tài khoản, thiết bị, IP, lý do..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <select
              value={historyEventType}
              onChange={(e) => setHistoryEventType(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
            >
              <option value="ALL">Tất cả sự kiện</option>
              {Object.entries(EVENT_BADGE).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const csv = toCsvString(
                  ['Time', 'Event', 'Success', 'Username', 'DisplayName', 'Device', 'IP', 'Country', 'Reason'],
                  loginHistory.map((h) => [h.createdAt, h.eventType, h.success, h.username, h.displayName, h.deviceName, h.ipAddress, h.country, h.reason])
                );
                downloadTextFile(`login_history_${Date.now()}.csv`, csv, 'text/csv;charset=utf-8');
              }}
              className="px-3 py-2 rounded-xl bg-emerald-600/25 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>
          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto custom-scrollbar text-xs">
            {loginHistory.length === 0 ? (
              <div className="text-center py-8 text-slate-400">Chưa có bản ghi lịch sử đăng nhập nào.</div>
            ) : (
              loginHistory.map((h) => {
                const meta = EVENT_BADGE[h.eventType] || { label: h.eventType, cls: 'bg-slate-800 text-slate-200 border-slate-600' };
                return (
                  <div key={h.id} className="p-2.5 rounded-xl bg-slate-950/90 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black border ${meta.cls}`}>{meta.label}</span>
                        <span className="font-bold text-white">{h.username ? `@${h.username}` : 'Ẩn danh'}</span>
                        {h.displayName && <span className="text-slate-400">({h.displayName})</span>}
                      </div>
                      <div className="text-[11px] text-slate-300">{h.reason}</div>
                    </div>
                    <div className="text-[10px] font-mono-code text-slate-400 sm:text-right shrink-0">
                      <div>{fmtTime(h.createdAt)}</div>
                      <div>{h.deviceName || '—'} {h.ipAddress ? `• ${h.ipAddress}` : ''}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: FULL AUDIT LOGS */}
      {subTab === 'audit_logs' && (
        <div className="rounded-3xl bg-slate-900/90 border border-purple-500/30 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Tìm trong toàn bộ nhật ký hành động..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <select
              value={auditEntity}
              onChange={(e) => setAuditEntity(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
            >
              <option value="ALL">Tất cả đối tượng</option>
              {['USER', 'SESSION', 'SYSTEM_CONFIG', 'MODULE', 'VOCAB', 'CHINESE', 'VIDEO', 'LESSON', 'HOMEWORK', 'RELEASE', 'BACKUP', 'TRASH'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => downloadTextFile(`audit_logs_${Date.now()}.json`, JSON.stringify(auditItems, null, 2))}
              className="px-3 py-2 rounded-xl bg-emerald-600/25 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
          </div>
          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto custom-scrollbar text-xs">
            {auditItems.map((l) => (
              <div key={l.id} className="p-2.5 rounded-xl bg-slate-950/90 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-200 font-mono-code text-[9.5px] font-black">{l.action}</span>
                    <span className="text-[10px] text-cyan-300 font-bold">{l.entityType}</span>
                    <span className="text-[10px] text-slate-400">bởi {l.actor}</span>
                  </div>
                  <div className="text-[11px] text-slate-200 mt-0.5">{l.summary}</div>
                </div>
                <div className="text-[10px] font-mono-code text-slate-500 shrink-0">{fmtTime(l.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. USER DETAIL INSPECTOR (PROFILE + SESSIONS + LIVE VAULT EDITOR + HISTORY)
 * ============================================================================ */
export function AdminUserInspectorModal({ userId, onClose, onRefreshSnapshot, onTriggerResetPassword, addToast }) {
  const [tab, setTab] = useState('profile'); // 'profile' | 'sessions' | 'vault' | 'history'
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [vaultSearch, setVaultSearch] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  const loadDetail = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await adminApi.getUserDetail(userId);
      setDetail(res);
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [userId, addToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const filteredVault = useMemo(() => {
    const entries = detail?.vaultEntries || [];
    const q = vaultSearch.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => String(e.key).toLowerCase().includes(q) || String(e.value || '').toLowerCase().includes(q));
  }, [detail, vaultSearch]);

  if (!userId) return null;
  const user = detail?.user;

  const handleSaveVaultKey = async (key, value) => {
    try {
      await adminApi.updateUserVault(userId, [{ key, value, deleted: false }]);
      addToast?.(`💾 Đã lưu khóa "${key}" & đồng bộ tức thời tới thiết bị học viên!`, 'success');
      setEditingKey(null);
      setNewKey('');
      setNewValue('');
      await loadDetail();
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  const handleDeleteVaultKey = async (key) => {
    if (!window.confirm(`Xóa khóa dữ liệu Vault "${key}" của tài khoản này?`)) return;
    try {
      await adminApi.updateUserVault(userId, [{ key, deleted: true }]);
      addToast?.(`🗑️ Đã xóa khóa "${key}"!`, 'info');
      await loadDetail();
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  const handleExportUser = async () => {
    try {
      const data = await adminApi.exportUserData(userId);
      downloadTextFile(`user_${user?.username || userId}_${Date.now()}.json`, JSON.stringify(data, null, 2));
      addToast?.('📥 Đã xuất toàn bộ dữ liệu học viên (JSON, không kèm mật khẩu)!', 'success');
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[999940] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-3xl bg-slate-900 border-2 border-cyan-400/50 shadow-2xl overflow-hidden text-white my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-white/10 bg-slate-950 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black truncate">
              🔍 Chi Tiết &amp; Quản Lý Dữ Liệu: {user?.displayName || 'Đang tải...'}
            </h3>
            {user && (
              <p className="text-[11px] font-mono-code text-slate-400 truncate">
                @{user.username} • {user.email} • {user.role.toUpperCase()} • Thiết bị: {user.activeSessionsCount ?? 0}/{user.maxDevices ?? 5}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button type="button" onClick={loadDetail} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 cursor-pointer" title="Làm mới">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 px-4 py-2.5 bg-slate-950/70 border-b border-white/10 shrink-0 text-xs">
          {[
            { id: 'profile', label: '👤 Hồ Sơ & Bảo Mật' },
            { id: 'sessions', label: `📱 Thiết Bị (${(detail?.sessions || []).filter((s) => s.isActive).length}/${user?.maxDevices ?? 5})` },
            { id: 'vault', label: `🗄️ Dữ Liệu Vault (${(detail?.vaultEntries || []).length})` },
            { id: 'history', label: `🧾 Lịch Sử (${(detail?.loginHistory || []).length})` }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl font-black cursor-pointer transition ${
                tab === t.id ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 custom-scrollbar text-xs">
          {loading && !detail ? (
            <div className="text-center py-12 text-slate-400">⏳ Đang truy xuất toàn bộ dữ liệu tài khoản từ SQLite...</div>
          ) : !user ? (
            <div className="text-center py-12 text-rose-300">Không tìm thấy tài khoản.</div>
          ) : tab === 'profile' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10">
                  <div className="text-[10px] text-slate-400">Mật khẩu</div>
                  <div className="font-mono-code font-black text-emerald-300 mt-0.5">•••••••• (PBKDF2)</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{user.mustChangePassword ? '⚠️ Chờ đổi lần đầu' : (user.passwordChangedAt ? `Đổi: ${fmtTime(user.passwordChangedAt)}` : 'Đã thiết lập')}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10">
                  <div className="text-[10px] text-slate-400">Suất thiết bị</div>
                  <div className="font-mono-code font-black text-cyan-300 text-lg">{user.activeSessionsCount ?? 0} / {user.maxDevices ?? 5}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10">
                  <div className="text-[10px] text-slate-400">Số lần đăng nhập</div>
                  <div className="font-mono-code font-black text-amber-300 text-lg">{user.loginCount ?? 0}</div>
                  <div className="text-[10px] text-rose-300">Sai MK liên tiếp: {user.failedLoginCount ?? 0}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10">
                  <div className="text-[10px] text-slate-400">Tiến độ học tập</div>
                  <div className="font-black text-white">{user.level} • ⭐ {user.stars} • 🔥 {user.streak}d</div>
                  <div className="text-[10px] text-slate-400">
                    Vault: {(detail.vaultEntries || []).length} khóa
                    {(detail.plannerItems || []).length > 0 ? ` • Lịch: ${detail.plannerItems.length}` : ''}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3.5 rounded-2xl bg-slate-950 border border-white/10">
                <div><span className="text-slate-400">ID:</span> <span className="font-mono-code">{user.id}</span></div>
                <div><span className="text-slate-400">Lớp / Nhóm:</span> <strong>{user.className || '—'}</strong></div>
                <div><span className="text-slate-400">SĐT phụ huynh:</span> <span className="font-mono-code">{user.parentPhone || '—'}</span></div>
                <div><span className="text-slate-400">Tạo bởi:</span> <strong>{user.createdBy || 'admin'}</strong> ({fmtTime(user.createdAt)})</div>
                <div><span className="text-slate-400">IP đăng nhập gần nhất:</span> <span className="font-mono-code">{user.lastLoginIp || '—'}</span></div>
                <div><span className="text-slate-400">Thiết bị gần nhất:</span> <strong>{user.lastLoginDevice || '—'}</strong></div>
                <div><span className="text-slate-400">Hết hạn:</span> <span className="font-mono-code">{user.expiresAt ? fmtTime(user.expiresAt) : 'Vô thời hạn'}</span></div>
                <div><span className="text-slate-400">Trạng thái khóa:</span> <strong>{user.isLocked ? `🔒 Khóa tới ${fmtTime(user.lockedUntil)}` : (user.status === 'active' ? '✅ Bình thường' : '⛔ Tạm khóa')}</strong></div>
                <div className="sm:col-span-2"><span className="text-slate-400">Ghi chú:</span> <span>{user.notes || 'Không có'}</span></div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onTriggerResetPassword?.(user)} className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 font-black flex items-center gap-1.5 cursor-pointer">
                  <KeyRound className="h-3.5 w-3.5" /> Cấp lại mật khẩu tạm (1 lần)
                </button>
                {(user.isLocked || user.status !== 'active') && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.unlockUser(user.id);
                      addToast?.(`🔓 Đã mở khóa tài khoản @${user.username}!`, 'success');
                      await loadDetail();
                      onRefreshSnapshot?.();
                    }}
                    className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="h-3.5 w-3.5" /> Mở khóa tài khoản
                  </button>
                )}
                {user.status === 'active' && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Tạm khóa tài khoản @${user.username} và đăng xuất mọi thiết bị?`)) return;
                      await adminApi.saveUser({ id: user.id, status: 'suspended' });
                      addToast?.(`⛔ Đã tạm khóa @${user.username}!`, 'warning');
                      await loadDetail();
                      onRefreshSnapshot?.();
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" /> Tạm khóa tài khoản
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Thu hồi toàn bộ thiết bị đang đăng nhập của @${user.username}?`)) return;
                    await adminApi.revokeUserSessions(user.id);
                    addToast?.(`🔌 Đã đăng xuất toàn bộ thiết bị của @${user.username}!`, 'success');
                    await loadDetail();
                    onRefreshSnapshot?.();
                  }}
                  className="px-3 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/35 border border-orange-400/45 text-orange-200 font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Thu hồi tất cả thiết bị
                </button>
                <button type="button" onClick={handleExportUser} className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 font-black flex items-center gap-1.5 cursor-pointer">
                  <Download className="h-3.5 w-3.5" /> Xuất JSON học viên
                </button>
              </div>
            </div>
          ) : tab === 'sessions' ? (
            <div className="space-y-2">
              {(detail.sessions || []).length === 0 ? (
                <div className="text-center py-8 text-slate-400">Chưa có thiết bị nào đăng nhập tài khoản này.</div>
              ) : (
                detail.sessions.map((s) => (
                  <div key={s.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${s.isActive ? 'bg-slate-950 border-emerald-500/35' : 'bg-slate-950/40 border-white/5 opacity-65'}`}>
                    <div className="flex items-start gap-2.5 min-w-0">
                      <DeviceIcon type={s.deviceType} />
                      <div className="min-w-0">
                        <div className="font-black text-white flex items-center gap-2 flex-wrap">
                          <span>{s.deviceName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9.5px] ${s.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200'}`}>
                            {s.isActive ? '🟢 ACTIVE' : `⛔ ${s.revokeReason || 'REVOKED'}`}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-slate-400 font-mono-code">
                          IP: {s.ipAddress || '—'} {s.country ? `(${s.country})` : ''} • Đăng nhập: {fmtTime(s.createdAt)} • Cuối: {fmtTime(s.lastSeenAt)}
                        </div>
                      </div>
                    </div>
                    {s.isActive && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.revokeSession(s.id);
                          addToast?.('🔌 Đã thu hồi thiết bị!', 'success');
                          await loadDetail();
                          onRefreshSnapshot?.();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/45 text-rose-200 font-black cursor-pointer shrink-0"
                      >
                        Thu hồi
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : tab === 'vault' ? (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-2">
                <div className="font-black text-cyan-200 flex items-center gap-1.5"><Plus className="h-3.5 w-3.5" /> Thêm / Ghi đè khóa Vault (đồng bộ live &lt;1s)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="VD: kids_earned_stars_2000" className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono-code text-white" />
                  <input type="text" value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Giá trị (chuỗi hoặc JSON)..." className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono-code text-white" />
                  <button type="button" disabled={!newKey.trim()} onClick={() => handleSaveVaultKey(newKey.trim(), newValue)} className="px-3 py-2 rounded-xl bg-cyan-500 disabled:opacity-50 text-slate-950 font-black cursor-pointer">
                    💾 Lưu khóa mới
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" value={vaultSearch} onChange={(e) => setVaultSearch(e.target.value)} placeholder="Lọc theo tên khóa hoặc nội dung (BMI, stars, planner...)" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white" />
              </div>

              <div className="space-y-1.5 max-h-[42vh] overflow-y-auto custom-scrollbar">
                {filteredVault.length === 0 ? (
                  <div className="text-center py-6 text-slate-400">Chưa có dữ liệu Vault nào được đồng bộ.</div>
                ) : (
                  filteredVault.map((entry) => (
                    <div key={entry.key} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code font-bold text-cyan-300 break-all">{entry.key}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[9.5px] text-slate-500 mr-1">{entry.updatedAt ? new Date(entry.updatedAt).toLocaleTimeString('vi-VN') : ''}</span>
                          <button type="button" onClick={() => { setEditingKey(entry.key); setEditingValue(String(entry.value ?? '')); }} className="p-1.5 rounded-lg bg-amber-500/20 text-amber-200 cursor-pointer" title="Sửa">
                            <Edit className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => handleDeleteVaultKey(entry.key)} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-200 cursor-pointer" title="Xóa">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      {editingKey === entry.key ? (
                        <div className="space-y-1.5">
                          <textarea rows={3} value={editingValue} onChange={(e) => setEditingValue(e.target.value)} className="w-full p-2 rounded-lg bg-slate-900 border border-amber-400/50 font-mono-code text-[11px] text-white" />
                          <div className="flex gap-1.5 justify-end">
                            <button type="button" onClick={() => setEditingKey(null)} className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer">Hủy</button>
                            <button type="button" onClick={() => handleSaveVaultKey(entry.key, editingValue)} className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-black flex items-center gap-1 cursor-pointer">
                              <Save className="h-3 w-3" /> Lưu
                            </button>
                          </div>
                        </div>
                      ) : (
                        <pre className="text-[10.5px] font-mono-code text-slate-300 whitespace-pre-wrap break-all max-h-24 overflow-y-auto bg-slate-900/60 p-2 rounded-lg">
                          {String(entry.value ?? '').slice(0, 600)}{String(entry.value ?? '').length > 600 ? '…' : ''}
                        </pre>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              {(detail.loginHistory || []).map((h) => {
                const meta = EVENT_BADGE[h.eventType] || { label: h.eventType, cls: 'bg-slate-800 text-slate-200 border-slate-600' };
                return (
                  <div key={h.id} className="p-2.5 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-between gap-2">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black border mr-2 ${meta.cls}`}>{meta.label}</span>
                      <span className="text-slate-200">{h.reason}</span>
                    </div>
                    <span className="text-[10px] font-mono-code text-slate-400 shrink-0">{fmtTime(h.createdAt)} • {h.deviceName || '—'}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. ONE-TIME MASKED CREDENTIAL PROVISIONING MODAL (SHOWN ONCE ONLY)
 * ============================================================================ */
export function AdminOneTimeCredentialModal({ items = [], title = 'Phiếu Cấp Tài Khoản (Hiển Thị 1 Lần)', onClose, addToast }) {
  const [revealed, setRevealed] = useState({});
  const [copiedId, setCopiedId] = useState('');

  if (!items || items.length === 0) return null;

  const loginUrl = typeof window !== 'undefined' ? `${window.location.origin}/#/dang-nhap` : '';

  const formatSlip = (item) => [
    '=== THÔNG TIN TÀI KHOẢN KIDS ACADEMY PRO ===',
    `Liên kết đăng nhập: ${loginUrl}`,
    `Họ tên: ${item.user?.displayName || item.user?.username}`,
    `Tên đăng nhập: ${item.user?.username}`,
    `Email: ${item.user?.email}`,
    `Mật khẩu tạm (chỉ dùng lần đầu): ${item.oneTimeTemporaryPassword}`,
    `Giới hạn thiết bị: Tối đa ${item.user?.maxDevices ?? 5} thiết bị cùng lúc`,
    item.user?.mustChangePassword ? 'Lưu ý: Hệ thống sẽ yêu cầu đổi mật khẩu mới ngay khi đăng nhập lần đầu.' : ''
  ].filter(Boolean).join('\n');

  const copyText = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
      addToast?.('📋 Đã sao chép phiếu thông tin tài khoản vào clipboard!', 'success');
    } catch {
      addToast?.('⚠️ Không thể tự sao chép, vui lòng copy thủ công.', 'warning');
    }
  };

  return (
    <div className="fixed inset-0 z-[999950] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl border-2 border-amber-400/65 bg-slate-900 p-5 sm:p-6 text-white shadow-2xl space-y-4 my-auto">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-200">{title}</h3>
              <p className="text-[11px] text-slate-300">Gửi riêng cho học viên/phụ huynh qua kênh bảo mật.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-400/45 text-[11px] text-rose-100 leading-relaxed font-bold">
          ⚠️ Mật khẩu tạm dưới đây chỉ hiển thị <strong>1 lần duy nhất</strong> ngay tại thời điểm tạo/cấp lại. Hệ thống chỉ lưu mã băm mã hóa PBKDF2 — sau khi đóng cửa sổ này, kể cả Admin cũng không thể xem lại (chỉ có thể cấp lại mật khẩu tạm mới).
        </div>

        <div className="space-y-2.5 max-h-[50vh] overflow-y-auto custom-scrollbar text-xs">
          {items.map((item, idx) => {
            const key = item.user?.id || String(idx);
            const isShown = Boolean(revealed[key]);
            return (
              <div key={key} className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-black text-white">{item.user?.displayName}</div>
                    <div className="text-[10.5px] font-mono-code text-slate-400">@{item.user?.username} • {item.user?.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(formatSlip(item), key)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 font-black flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedId === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === key ? 'Đã chép' : 'Copy phiếu'}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900 border border-amber-400/30">
                  <div className="font-mono-code">
                    <span className="text-slate-400 mr-2">Mật khẩu tạm:</span>
                    <strong className="text-amber-200 tracking-wider select-text">
                      {isShown ? item.oneTimeTemporaryPassword : '••••••••••'}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealed((p) => ({ ...p, [key]: !p[key] }))}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    title={isShown ? 'Ẩn mật khẩu tạm' : 'Hiện mật khẩu tạm'}
                  >
                    {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-white/10">
          {items.length > 1 && (
            <button
              type="button"
              onClick={() => copyText(items.map(formatSlip).join('\n\n'), 'ALL')}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" /> Copy toàn bộ ({items.length} phiếu)
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs cursor-pointer"
          >
            Tôi đã lưu &amp; Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. BULK CREATE STUDENT ACCOUNTS MODAL
 * ============================================================================ */
export function AdminBulkCreateUsersModal({ isOpen, onClose, onCreated, addToast }) {
  const [rawText, setRawText] = useState('');
  const [defaultRole, setDefaultRole] = useState('student');
  const [defaultLevel, setDefaultLevel] = useState('L1');
  const [defaultClass, setDefaultClass] = useState('');
  const [defaultMaxDevices, setDefaultMaxDevices] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [failedRows, setFailedRows] = useState([]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFailedRows([]);
    const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      addToast?.('⚠️ Vui lòng nhập ít nhất 1 dòng tài khoản.', 'warning');
      return;
    }
    const items = lines.map((line) => {
      const parts = line.split(/[,\t;|]/).map((p) => p.trim());
      return {
        username: parts[0] || '',
        displayName: parts[1] || parts[0] || '',
        email: parts[2] || '',
        role: parts[3] || defaultRole,
        level: parts[4] || defaultLevel,
        className: parts[5] || defaultClass,
        maxDevices: Number(parts[6]) || defaultMaxDevices,
        mustChangePassword: true,
        autoGeneratePassword: true
      };
    });

    setSubmitting(true);
    try {
      const res = await adminApi.bulkCreateUsers(items);
      if (res.failed?.length) setFailedRows(res.failed);
      if (res.created?.length) {
        addToast?.(`✅ Đã tạo thành công ${res.created.length}/${items.length} tài khoản!`, 'success');
        onCreated?.(res.created);
        if (!res.failed?.length) {
          setRawText('');
          onClose?.();
        }
      } else {
        addToast?.('❌ Không tạo được tài khoản nào. Kiểm tra danh sách lỗi bên dưới.', 'error');
      }
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999945] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 overflow-y-auto" onClick={onClose}>
      <form onSubmit={handleSubmit} className="w-full max-w-2xl rounded-3xl border-2 border-indigo-400/55 bg-slate-900 p-5 text-white shadow-2xl space-y-4 my-auto text-xs" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-300" />
            <h3 className="text-base font-black">Cấp Tài Khoản Học Viên Hàng Loạt (Tối đa 100/lần)</h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"><X className="h-4 w-4" /></button>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          Mỗi dòng 1 tài khoản, phân tách bằng dấu phẩy hoặc Tab: <code className="text-cyan-300">username, Họ và Tên, email (tùy chọn), vai trò, level, lớp, số thiết bị</code>. Hệ thống tự sinh mật khẩu tạm ngẫu nhiên 10 ký tự và bắt buộc đổi ở lần đăng nhập đầu tiên.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select value={defaultRole} onChange={(e) => setDefaultRole(e.target.value)} className="p-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold">
            <option value="student">Mặc định: Student</option>
            <option value="parent">Mặc định: Parent</option>
            <option value="teacher">Mặc định: Teacher</option>
          </select>
          <select value={defaultLevel} onChange={(e) => setDefaultLevel(e.target.value)} className="p-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold">
            {['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((l) => <option key={l} value={l}>Level: {l}</option>)}
          </select>
          <input type="text" value={defaultClass} onChange={(e) => setDefaultClass(e.target.value)} placeholder="Lớp mặc định..." className="p-2 rounded-xl bg-slate-950 border border-slate-700 text-white" />
          <input type="number" min="1" max="20" value={defaultMaxDevices} onChange={(e) => setDefaultMaxDevices(Number(e.target.value) || 5)} placeholder="Max thiết bị" className="p-2 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-mono-code font-bold" />
        </div>

        <textarea
          rows={7}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={'nguyen_an, Nguyễn Minh An\ntran_binh, Trần Gia Bình, binh@example.com, student, L2, Lớp 3A, 5'}
          className="w-full p-3 rounded-2xl bg-slate-950 border border-slate-700 font-mono-code text-white focus:outline-none focus:border-indigo-400"
        />

        {failedRows.length > 0 && (
          <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-400/45 space-y-1 max-h-32 overflow-y-auto">
            <div className="font-black text-rose-200">Các dòng lỗi ({failedRows.length}):</div>
            {failedRows.map((f) => (
              <div key={`${f.row}_${f.username}`} className="text-[11px] text-rose-100">Dòng {f.row} ({f.username || 'trống'}): {f.error}</div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold cursor-pointer">Hủy</button>
          <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-black cursor-pointer disabled:opacity-60">
            {submitting ? '⏳ Đang tạo...' : '✨ Tạo & Sinh Phiếu Mật Khẩu Tạm'}
          </button>
        </div>
      </form>
    </div>
  );
}
