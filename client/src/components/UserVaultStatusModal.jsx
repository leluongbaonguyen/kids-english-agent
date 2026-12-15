import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  X,
  Download,
  Upload,
  RefreshCw,
  History,
  Database,
  CheckCircle2,
  Trash2,
  CalendarCheck,
  Users,
  Clock
} from 'lucide-react';
import {
  getVaultDiagnostics,
  getRecentUserActions,
  snapshotAllLocalStorageToVault,
  buildVaultExportPayload,
  importVaultPayload,
  resetVaultHistoryOnly,
  recordUserAction,
  syncCloudVaultNow,
  getCloudSyncStatus
} from '../services/userStateVault.js';
import {
  getCurrentAccountInfo,
  getAccountAttendanceSummary,
  getAllAccountsOverview,
  checkInAccountAttendance,
  saveCurrentAccountPartition,
  ATTENDANCE_UPDATED_EVENT,
  ACCOUNT_SWITCHED_EVENT
} from '../services/accountSessionEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { ROUTE_MAP } from './PageLocationBar.jsx';

export default function UserVaultStatusModal({
  isOpen,
  onClose,
  onNavigateTab,
  addToast
}) {
  const [diag, setDiag] = useState(() => getVaultDiagnostics());
  const [actions, setActions] = useState(() => getRecentUserActions(40));
  const [accountInfo, setAccountInfo] = useState(() => getCurrentAccountInfo());
  const [attendance, setAttendance] = useState(() => getAccountAttendanceSummary());
  const [allAccounts, setAllAccounts] = useState(() => getAllAccountsOverview());
  const [cloudStatus, setCloudStatus] = useState(() => getCloudSyncStatus());
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef(null);

  const refreshData = () => {
    const info = getCurrentAccountInfo();
    setAccountInfo(info);
    setAttendance(getAccountAttendanceSummary(info.accountId));
    setAllAccounts(getAllAccountsOverview());
    setDiag(getVaultDiagnostics());
    setActions(getRecentUserActions(40));
    setCloudStatus(getCloudSyncStatus());
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    refreshData();
    const handler = () => refreshData();
    window.addEventListener('kids-vault-updated', handler);
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, handler);
    window.addEventListener(ACCOUNT_SWITCHED_EVENT, handler);
    return () => {
      window.removeEventListener('kids-vault-updated', handler);
      window.removeEventListener(ATTENDANCE_UPDATED_EVENT, handler);
      window.removeEventListener(ACCOUNT_SWITCHED_EVENT, handler);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleManualCheckIn = () => {
    const res = checkInAccountAttendance(accountInfo.accountId, {
      source: 'manual_checkin',
      displayName: accountInfo.displayName,
      claimBonus: true
    });
    if (res?.bonusAwarded > 0) {
      awardLearningStars(res.bonusAwarded, 'daily_attendance_bonus', `Điểm danh ngày ${res.todayDate}`);
      recordUserAction(
        'attendance',
        `Điểm danh nhận +${res.bonusAwarded}⭐ (${accountInfo.displayName} • Chuỗi ${res.streakDays} ngày)`,
        { important: true }
      );
      addToast?.(`🎉 Điểm danh thành công cho ${accountInfo.displayName}! Nhận +${res.bonusAwarded}⭐ (Chuỗi ${res.streakDays} ngày 🔥)`, 'success');
    } else {
      addToast?.(`✅ ${accountInfo.displayName} đã điểm danh hôm nay rồi! Chuỗi hiện tại: ${res?.streakDays || 1} ngày 🔥`, 'info');
    }
    saveCurrentAccountPartition(accountInfo.accountId);
    refreshData();
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    saveCurrentAccountPartition(accountInfo.accountId);
    const { count } = await snapshotAllLocalStorageToVault();
    const cloudRes = await syncCloudVaultNow(true);
    recordUserAction('vault_sync', `Đồng bộ toàn diện ${count} khóa cục bộ + Cloud (${cloudRes?.totalEntries ?? 0} mục)`, { important: true });
    refreshData();
    setIsSyncing(false);
    addToast?.(`⚡ Đã đồng bộ tức thời ${count} khóa lên Cloud & toàn bộ thiết bị cùng tài khoản!`, 'success');
  };

  const handleExportJson = () => {
    saveCurrentAccountPartition(accountInfo.accountId);
    const payload = buildVaultExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kids-academy-vault-${accountInfo.accountId}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    recordUserAction('vault_export', `Xuất file sao lưu dữ liệu (${payload.keysCount} mục)`, { important: true });
    addToast?.('📥 Đã tải xuống file sao lưu toàn bộ tiến trình & điểm danh!', 'success');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { restored } = await importVaultPayload(parsed);
      refreshData();
      addToast?.(`✅ Đã khôi phục ${restored} mục trạng thái! Đang đồng bộ giao diện...`, 'success');
      setTimeout(() => window.location.reload(), 900);
    } catch (err) {
      addToast?.(`❌ Lỗi đọc file sao lưu: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const lastRoute = ROUTE_MAP[diag.lastTab] || ROUTE_MAP.home;

  const modalBody = (
    <div className="fixed inset-0 z-[100000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 animate-fadeIn" onClick={onClose}>
      <div className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Pinned Header with Always-Visible Close Button */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-slate-950/75">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
              <ShieldCheck className="w-3 h-3" />
              V14.0 PER-ACCOUNT VAULT &amp; ĐIỂM DANH RIÊNG BIỆT
            </div>
            <h2 className="text-sm sm:text-lg font-black text-white truncate">
              💾 Kho Lưu Trữ &amp; Sổ Điểm Danh: {accountInfo.avatar} {accountInfo.displayName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-slate-200 hover:bg-rose-600 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>Đóng</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable Inner Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-5 space-y-4">
          {/* V14.0 Lifecycle Guarantee Banner */}
          <div className="rounded-2xl bg-cyan-950/40 border border-cyan-400/35 p-3 text-[11.5px] text-cyan-100 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <strong>Bảo toàn 100% theo từng tài khoản:</strong> Toàn bộ thao tác quan trọng + điểm danh của <strong>{accountInfo.displayName}</strong> luôn được lưu riêng tự động. Hệ thống chỉ đưa về <strong>Màn hình Giới thiệu</strong> khi bạn <strong>tắt chạy nền hoặc đóng ứng dụng</strong> mở lại.
            </div>
          </div>

          {/* Real-Time Cloud Sync (1s Continuous Heartbeat + WebSocket) Banner */}
          <div className={`rounded-2xl p-3 border flex flex-wrap items-center justify-between gap-2 text-xs ${
            cloudStatus.authMode === 'local_offline_only'
              ? 'bg-rose-500/15 border-rose-400/45 text-rose-100'
              : cloudStatus.connected
                ? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-100'
                : 'bg-amber-500/10 border-amber-400/35 text-amber-100'
          }`}>
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                cloudStatus.authMode === 'local_offline_only'
                  ? 'bg-rose-400'
                  : cloudStatus.connected
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-amber-400'
              }`} />
              <div>
                <div className="font-black">
                  {cloudStatus.authMode === 'local_offline_only'
                    ? '⚠️ Thiết bị đang ở phiên Offline Cục Bộ — Hãy đăng xuất & đăng nhập lại tài khoản để bật đồng bộ 1s!'
                    : cloudStatus.wsConnected
                      ? `⚡ Đồng Bộ Liên Tục Mỗi 1 Giây (${cloudStatus.transport} • ${cloudStatus.activePeers} thiết bị online)`
                      : `☁️ Đồng Bộ Liên Tục Mỗi 1 Giây (${cloudStatus.transport})`}
                </div>
                <div className="text-[11px] opacity-80">
                  Nhịp đồng bộ: <strong>1s/lần</strong> (đã chạy <strong>{cloudStatus.syncTickCount || 0}</strong> nhịp) • Chờ đẩy: <strong>{cloudStatus.pendingCount}</strong> mục
                  {cloudStatus.lastSyncAt && (
                    <span> • Lần cuối: {new Date(cloudStatus.lastSyncAt).toLocaleTimeString('vi-VN')}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Per-Account 14-Day Attendance Card */}
          <div className="rounded-2xl bg-slate-900/90 border border-emerald-400/35 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-xs font-black text-white">
                    Sổ Điểm Danh Riêng • {accountInfo.displayName}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Chuỗi: <strong className="text-amber-300">{attendance.streakDays} ngày 🔥</strong> • Kỷ lục: <strong className="text-cyan-300">{attendance.longestStreak}</strong> • Tổng: <strong className="text-emerald-300">{attendance.totalDaysCheckedIn} ngày</strong>
                    {attendance.todayFirstCheckInAt && (
                      <span> • Hôm nay lúc {new Date(attendance.todayFirstCheckInAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleManualCheckIn}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition border shrink-0 ${
                  attendance.todayBonusClaimed
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                    : 'bg-gradient-to-r from-amber-400 to-pink-400 text-slate-950 border-white/70 shadow-md hover:scale-[1.02]'
                }`}
              >
                {attendance.todayBonusClaimed ? '✅ Đã Điểm Danh (+15⭐)' : '✨ Điểm Danh +15⭐'}
              </button>
            </div>

            {/* 14-Day Calendar Strip */}
            <div className="grid grid-cols-7 gap-1.5">
              {attendance.days14.map((d) => (
                <div
                  key={d.date}
                  title={`${d.date}${d.checkedIn ? ` • Đã điểm danh (${d.actionsCount} thao tác)` : ' • Chưa điểm danh'}`}
                  className={`rounded-xl py-1.5 px-1 text-center border text-[10px] transition ${
                    d.isToday
                      ? 'bg-pink-500/25 border-pink-300/80 text-white shadow'
                      : d.checkedIn
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100'
                        : 'bg-slate-950/60 border-white/10 text-slate-500'
                  }`}
                >
                  <div className="text-[9px] font-bold opacity-80">{d.weekday}</div>
                  <div className="font-black text-[11px]">{d.dayNum}</div>
                  <div className="text-[10px] leading-none mt-0.5">{d.checkedIn ? '✅' : '·'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* All Accounts Isolated Attendance & Vault Comparison Table */}
          {allAccounts.length > 0 && (
            <div className="rounded-2xl bg-slate-900/85 border border-purple-400/30 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-purple-300" />
                  Điểm Danh &amp; Lưu Trữ Riêng Từng Tài Khoản ({allAccounts.length})
                </h3>
                <span className="text-[10px] text-slate-400 font-semibold">Tách biệt 100%</span>
              </div>
              <div className="space-y-1.5">
                {allAccounts.map((acct) => {
                  const savedRt = ROUTE_MAP[acct.lastTab] || ROUTE_MAP.home;
                  return (
                    <div
                      key={acct.accountId}
                      className={`rounded-xl px-3 py-2 border flex flex-wrap items-center justify-between gap-2 text-xs ${
                        acct.isActive
                          ? 'bg-gradient-to-r from-pink-500/20 via-purple-500/15 to-cyan-500/20 border-pink-300/60'
                          : 'bg-slate-950/70 border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg leading-none">{acct.avatar}</span>
                        <div className="min-w-0">
                          <div className="font-black text-white truncate flex items-center gap-1.5">
                            <span>{acct.displayName}</span>
                            {acct.isActive && (
                              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[9px]">
                                Đang dùng
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            ⭐ {acct.stars} • 💾 {acct.actionsCount} thao tác • 📍 {savedRt.icon} {savedRt.title}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-[10.5px] font-black ${acct.attendance.todayCheckedIn ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {acct.attendance.todayCheckedIn ? '✅ Đã điểm danh hôm nay' : '⏳ Chưa điểm danh hôm nay'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono-code">
                          Chuỗi {acct.attendance.streakDays} ngày • Tổng {acct.attendance.totalDaysCheckedIn} ngày
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Live Telemetry Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
              <div className="text-lg font-black text-emerald-300">{diag.totalKeys}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Khóa Trạng Thái</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
              <div className="text-lg font-black text-cyan-300">{diag.totalKB} KB</div>
              <div className="text-[11px] text-slate-400 font-semibold">Dữ Liệu IndexedDB</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
              <div className="text-lg font-black text-amber-300">{diag.writingCount}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Chữ Hán Đã Viết</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
              <div className="text-lg font-black text-pink-300">{diag.actionsCount}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Nhật Ký Thao Tác</div>
            </div>
          </div>

          {/* Last Saved Position + Quick Backup Actions */}
          <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-200">
                <Database className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Vị trí lưu gần nhất: <strong className="text-amber-300">{lastRoute.icon} {lastRoute.title}</strong>
                </span>
              </div>
              {diag.lastSyncAt && (
                <span className="text-[11px] font-mono-code text-slate-400">
                  Sync: {new Date(diag.lastSyncAt).toLocaleTimeString('vi-VN')}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleManualSync}
                disabled={isSyncing}
                className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                Lưu Ngay Vào Vault
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất File Sao Lưu
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Khôi Phục Từ File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Chronological Recent Action Timeline */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-cyan-300" />
                Nhật Ký Thao Tác Quan Trọng ({actions.length})
              </h3>
              {actions.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await resetVaultHistoryOnly();
                    saveCurrentAccountPartition(accountInfo.accountId);
                    refreshData();
                  }}
                  className="text-[11px] text-slate-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Xóa nhật ký xem
                </button>
              )}
            </div>

            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {actions.length === 0 ? (
                <div className="rounded-xl bg-slate-900/70 border border-white/10 p-4 text-center text-xs text-slate-400">
                  Bắt đầu học, điểm danh, lật sách hoặc luyện viết chữ Hán — mọi thao tác của <strong>{accountInfo.displayName}</strong> sẽ tự động hiển thị tại đây!
                </div>
              ) : (
                actions.map((act) => {
                  const route = ROUTE_MAP[act.tab];
                  return (
                    <div
                      key={act.id}
                      className="rounded-xl bg-slate-900/85 border border-white/[0.08] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${act.important ? 'text-amber-400' : 'text-emerald-400'}`} />
                        <span className="text-slate-100 font-semibold truncate">{act.label}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {route && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateTab?.(act.tab);
                              onClose?.();
                            }}
                            className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-cyan-500/25 border border-white/10 text-[10px] font-bold text-cyan-300 cursor-pointer"
                            title="Quay lại đúng trang của thao tác này"
                          >
                            {route.icon} {route.path}
                          </button>
                        )}
                        <span className="text-[10px] font-mono-code text-slate-500">
                          {new Date(act.ts || act.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalBody, document.body);
  }
  return modalBody;
}
