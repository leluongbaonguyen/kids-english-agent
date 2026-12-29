import { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Ban,
  Unlock,
  Trash2,
  Save,
  Activity,
  Lock,
  Radio
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';

const SHIELD_MODES = [
  {
    id: 'standard',
    badge: '🟢 TIÊU CHUẨN',
    title: 'Standard Edge WAF',
    desc: 'Chặn SQLi, XSS, Path Traversal, Scanner Bots, Honeypot & tự khóa IP vượt ngưỡng.'
  },
  {
    id: 'strict',
    badge: '🟠 NGHIÊM NGẶT',
    title: 'Strict Deep Inspect',
    desc: 'Quét sâu cả JSON body trên mọi API đăng nhập/quản trị + siết ngưỡng chống brute-force.'
  },
  {
    id: 'under_attack',
    badge: '🔴 KHẨN CẤP',
    title: 'Under Attack Lock',
    desc: 'Phòng thủ tối đa: chặn request API thiếu User-Agent hợp lệ + khóa IP tấn công tức thì.'
  }
];

function fmtTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  } catch {
    return String(iso);
  }
}

/**
 * AdminSuperFirewallPanel — Super Edge WAF, Cryptographic CAPTCHA & Login Security SOC (v128)
 */
export default function AdminSuperFirewallPanel({ onRefreshSnapshot, addToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [policyForm, setPolicyForm] = useState({
    wafShieldMode: 'standard',
    captchaEnabled: true,
    captchaAdminRequired: true,
    wafAutoBanThreshold: 6,
    maxFailedLoginAttempts: 7,
    lockoutMinutes: 15
  });
  const [blockIpForm, setBlockIpForm] = useState({
    ip: '',
    reason: 'Phát hiện dò mật khẩu / tấn công hệ thống',
    durationMinutes: 60
  });

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getFirewallOverview();
      if (res?.ok) {
        setData(res);
        if (res.config) {
          setPolicyForm((prev) => ({ ...prev, ...res.config }));
        }
      }
    } catch (err) {
      addToast?.(`❌ Lỗi tải Siêu Tường Lửa: ${err?.message || 'Unknown'}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSavePolicy = async () => {
    setSaving(true);
    try {
      await adminApi.updateConfig({
        wafShieldMode: policyForm.wafShieldMode,
        captchaEnabled: Boolean(policyForm.captchaEnabled),
        captchaAdminRequired: Boolean(policyForm.captchaAdminRequired),
        wafAutoBanThreshold: Number(policyForm.wafAutoBanThreshold) || 6,
        maxFailedLoginAttempts: Number(policyForm.maxFailedLoginAttempts) || 7,
        lockoutMinutes: Number(policyForm.lockoutMinutes) || 15
      });
      addToast?.('🛡️ Đã cập nhật chính sách Siêu Tường Lửa WAF & CAPTCHA tức thì toàn hệ thống!', 'success');
      await loadOverview();
      onRefreshSnapshot?.();
    } catch (err) {
      addToast?.(`❌ ${err?.message || 'Không thể lưu chính sách bảo mật.'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBlockIp = async (e) => {
    e.preventDefault();
    if (!blockIpForm.ip.trim()) return;
    setSaving(true);
    try {
      await adminApi.blockFirewallIp({
        ip: blockIpForm.ip.trim(),
        reason: blockIpForm.reason.trim(),
        durationMinutes: Number(blockIpForm.durationMinutes) || 0
      });
      addToast?.(`⛔ Đã thêm IP ${blockIpForm.ip.trim()} vào danh sách chặn Siêu Tường Lửa!`, 'success');
      setBlockIpForm((p) => ({ ...p, ip: '' }));
      await loadOverview();
    } catch (err) {
      addToast?.(`❌ ${err?.message || 'Không thể chặn IP.'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUnblockIp = async (ip) => {
    setSaving(true);
    try {
      await adminApi.unblockFirewallIp(ip);
      addToast?.(`✅ Đã gỡ chặn IP ${ip}!`, 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(`❌ ${err?.message || 'Không thể gỡ chặn IP.'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClearEvents = async () => {
    setSaving(true);
    try {
      await adminApi.clearFirewallEvents();
      addToast?.('🧹 Đã làm sạch nhật ký sự kiện Siêu Tường Lửa.', 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(`❌ ${err?.message || 'Không thể xóa nhật ký.'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const summary = data?.summary || { blocked24h: 0, critical24h: 0, captchaBlocked24h: 0, activeBannedIps: 0 };
  const online = data?.onlineActors || { student: 0, teacher: 0, parent: 0, admin: 0, total: 0 };
  const blockedIps = data?.blockedIps || [];
  const recentEvents = data?.recentEvents || [];

  return (
    <div data-admin-super-firewall="true" className="space-y-4">
      {/* HEADER + KPI ROW */}
      <div className="rounded-3xl border-2 border-amber-400/55 bg-slate-900/95 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KidsAcademy-WAF-v128 • 7 Lớp Phòng Thủ Edge</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white mt-1">
              🛡️ Siêu Tường Lửa WAF, Mã CAPTCHA HMAC &amp; Giám Sát An Ninh Trực Tiếp
            </h2>
            <p className="text-xs text-slate-300">
              Bảo vệ toàn hệ thống bằng Edge WAF (SQLi/XSS/Traversal/Scanner), CAPTCHA mật mã 1 lần chống dùng lại, Honeypot chống bot, PBKDF2-100K &amp; đồng bộ trực tiếp 3 Tác Nhân.
            </p>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-xs font-black text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới SOC</span>
          </button>
        </div>

        {/* 4 Security KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-slate-950/90 border border-emerald-400/40 p-3">
            <div className="text-[10px] font-black text-emerald-300 uppercase">Đòn Tấn Công Đã Chặn (24h)</div>
            <div className="text-2xl font-black font-mono text-white mt-1">{summary.blocked24h}</div>
            <div className="text-[10px] text-slate-400">Ngắt kết nối ngay tại Edge</div>
          </div>
          <div className="rounded-2xl bg-slate-950/90 border border-rose-400/40 p-3">
            <div className="text-[10px] font-black text-rose-300 uppercase">Cảnh Báo Nghiêm Trọng</div>
            <div className="text-2xl font-black font-mono text-rose-200 mt-1">{summary.critical24h}</div>
            <div className="text-[10px] text-slate-400">SQLi / Traversal / Scanner</div>
          </div>
          <div className="rounded-2xl bg-slate-950/90 border border-amber-400/40 p-3">
            <div className="text-[10px] font-black text-amber-300 uppercase">Bot Bị Chặn CAPTCHA</div>
            <div className="text-2xl font-black font-mono text-amber-200 mt-1">{summary.captchaBlocked24h}</div>
            <div className="text-[10px] text-slate-400">Chống brute-force &amp; replay</div>
          </div>
          <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/40 p-3">
            <div className="text-[10px] font-black text-cyan-300 uppercase">IP Đang Bị Khóa</div>
            <div className="text-2xl font-black font-mono text-cyan-200 mt-1">{summary.activeBannedIps}</div>
            <div className="text-[10px] text-slate-400">Auto-Ban &amp; Khóa thủ công</div>
          </div>
        </div>

        {/* Live 3-Actor Realtime WebSocket Connections Telemetry */}
        <div className="rounded-2xl bg-slate-950/85 border border-amber-300/35 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-black text-amber-200">
            <Radio className="w-4 h-4 text-emerald-400" />
            <span>Kênh Đồng Bộ Tức Thì 3 Tác Nhân Online:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-black">
            <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-100">🎓 Học Viên: {online.student}</span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-100">👩‍🏫 Giáo Viên: {online.teacher}</span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-100">👨‍👩‍👧 Phụ Huynh: {online.parent}</span>
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-100">👑 Admin: {online.admin}</span>
          </div>
        </div>
      </div>

      {/* SHIELD MODE & CAPTCHA LOGIN SECURITY CONTROLS */}
      <div className="rounded-3xl border border-amber-300/40 bg-slate-900/95 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black text-amber-200 flex items-center gap-1.5">
            <Lock className="w-4 h-4" />
            <span>Cấu Hình Cấp Độ Siêu Tường Lửa &amp; Bảo Mật Đăng Nhập</span>
          </h3>
          <button
            type="button"
            onClick={handleSavePolicy}
            disabled={saving}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Đang áp dụng...' : 'Áp Dụng Ngay Toàn Hệ Thống'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {SHIELD_MODES.map((m) => {
            const active = policyForm.wafShieldMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-waf-shield-mode={m.id}
                onClick={() => setPolicyForm((p) => ({ ...p, wafShieldMode: m.id }))}
                className={`p-3.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                  active
                    ? 'border-amber-300 bg-amber-500/15 text-white shadow-md'
                    : 'border-white/10 bg-slate-950/75 text-slate-300 hover:border-amber-300/40'
                }`}
              >
                <div className="text-[10.5px] font-black">{m.badge}</div>
                <div className="text-xs font-black text-white mt-0.5">{m.title}</div>
                <div className="text-[10.5px] text-slate-300 mt-1 leading-snug">{m.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-2 cursor-pointer">
            <div>
              <div className="font-black text-white">🛡️ Bắt buộc mã CAPTCHA HMAC khi đăng nhập 3 Tác Nhân</div>
              <div className="text-[10.5px] text-slate-400">Học Viên · Giáo Viên · Phụ Huynh nhập mã hình/toán 1 lần</div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(policyForm.captchaEnabled)}
              onChange={(e) => setPolicyForm((p) => ({ ...p, captchaEnabled: e.target.checked }))}
              className="w-4 h-4 accent-emerald-400"
            />
          </label>
          <label className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-2 cursor-pointer">
            <div>
              <div className="font-black text-white">👑 Bắt buộc mã CAPTCHA riêng tại Cổng Super Admin</div>
              <div className="text-[10.5px] text-slate-400">Tách phạm vi scope riêng, không dùng chéo token</div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(policyForm.captchaAdminRequired)}
              onChange={(e) => setPolicyForm((p) => ({ ...p, captchaAdminRequired: e.target.checked }))}
              className="w-4 h-4 accent-amber-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1">
            <label className="font-bold text-slate-300 block">Ngưỡng Auto-Ban IP (vi phạm / 15p)</label>
            <input
              type="number"
              min={3}
              max={30}
              value={policyForm.wafAutoBanThreshold}
              onChange={(e) => setPolicyForm((p) => ({ ...p, wafAutoBanThreshold: Number(e.target.value) }))}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-black"
            />
          </div>
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1">
            <label className="font-bold text-slate-300 block">Số lần sai MK tối đa</label>
            <input
              type="number"
              min={3}
              max={20}
              value={policyForm.maxFailedLoginAttempts}
              onChange={(e) => setPolicyForm((p) => ({ ...p, maxFailedLoginAttempts: Number(e.target.value) }))}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-black"
            />
          </div>
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1">
            <label className="font-bold text-slate-300 block">Khóa tạm tài khoản (phút)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={policyForm.lockoutMinutes}
              onChange={(e) => setPolicyForm((p) => ({ ...p, lockoutMinutes: Number(e.target.value) }))}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-black"
            />
          </div>
        </div>
      </div>

      {/* MANUAL IP BLOCKLIST + ACTIVE BANS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-rose-400/35 bg-slate-900/95 p-4 space-y-3">
          <h3 className="text-sm font-black text-rose-200 flex items-center gap-1.5">
            <Ban className="w-4 h-4" />
            <span>Danh Sách Chặn IP Chủ Động ({blockedIps.length})</span>
          </h3>
          <form onSubmit={handleBlockIp} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <input
              type="text"
              value={blockIpForm.ip}
              onChange={(e) => setBlockIpForm((p) => ({ ...p, ip: e.target.value }))}
              placeholder="Nhập IP cần chặn (vd 1.2.3.4)..."
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold"
            />
            <select
              value={blockIpForm.durationMinutes}
              onChange={(e) => setBlockIpForm((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
            >
              <option value={60}>Khóa 60 phút</option>
              <option value={1440}>Khóa 24 giờ</option>
              <option value={10080}>Khóa 7 ngày</option>
              <option value={0}>Khóa vĩnh viễn</option>
            </select>
            <button
              type="submit"
              disabled={saving || !blockIpForm.ip.trim()}
              className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black cursor-pointer"
            >
              ⛔ Chặn IP Ngay
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
            {blockedIps.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 text-center text-xs text-slate-400">
                ✅ Chưa có IP nào nằm trong danh sách bị khóa.
              </div>
            ) : (
              blockedIps.map((b) => (
                <div key={b.ip} className="p-2.5 rounded-xl bg-slate-950/90 border border-rose-400/35 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-mono font-black text-rose-200">{b.ip}</div>
                    <div className="text-[10.5px] text-slate-300 truncate">{b.reason}</div>
                    <div className="text-[10px] text-slate-400">
                      {b.ruleId} • {b.expiresAt ? `Hết hạn: ${fmtTime(b.expiresAt)}` : 'Vĩnh viễn'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblockIp(b.ip)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/50 text-emerald-200 text-[10.5px] font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Unlock className="w-3 h-3" />
                    <span>Gỡ chặn</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* LIVE WAF SECURITY EVENTS FEED */}
        <div className="rounded-3xl border border-amber-400/35 bg-slate-900/95 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-amber-200 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Nhật Ký Tường Lửa Trực Tiếp ({recentEvents.length})</span>
            </h3>
            {recentEvents.length > 0 && (
              <button
                type="button"
                onClick={handleClearEvents}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10.5px] font-black text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Dọn nhật ký</span>
              </button>
            )}
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar text-[11px]">
            {recentEvents.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 text-center text-xs text-slate-400">
                <Activity className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
                Hệ thống sạch an toàn — chưa phát hiện cuộc tấn công nào bị chặn.
              </div>
            ) : (
              recentEvents.map((ev) => (
                <div key={ev.id} className="p-2.5 rounded-xl bg-slate-950/90 border border-white/10 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-black uppercase border ${
                      ev.severity === 'critical'
                        ? 'bg-rose-600/30 border-rose-400/60 text-rose-100'
                        : ev.severity === 'high'
                          ? 'bg-orange-500/25 border-orange-400/50 text-orange-100'
                          : 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                    }`}>
                      {ev.ruleId}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{fmtTime(ev.createdAt)}</span>
                  </div>
                  <div className="text-white font-semibold">{ev.reasonVi}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">
                    {ev.maskedIp || ev.ip}{ev.country ? ` (${ev.country})` : ''} • {ev.method} {ev.path}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
