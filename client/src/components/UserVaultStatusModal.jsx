import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck, X, Download, Upload, RefreshCw, History, Database,
  CheckCircle2, Sparkles, Compass, Trash2
} from 'lucide-react';
import {
  getVaultDiagnostics,
  getRecentUserActions,
  snapshotAllLocalStorageToVault,
  buildVaultExportPayload,
  importVaultPayload,
  resetVaultHistoryOnly,
  recordUserAction
} from '../services/userStateVault.js';
import { ROUTE_MAP } from './PageLocationBar.jsx';

export default function UserVaultStatusModal({
  isOpen,
  onClose,
  onNavigateTab,
  addToast
}) {
  const [diag, setDiag] = useState(() => getVaultDiagnostics());
  const [actions, setActions] = useState(() => getRecentUserActions(35));
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef(null);

  const refreshData = () => {
    setDiag(getVaultDiagnostics());
    setActions(getRecentUserActions(35));
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    refreshData();
    const handler = () => refreshData();
    window.addEventListener('kids-vault-updated', handler);
    return () => window.removeEventListener('kids-vault-updated', handler);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleManualSync = async () => {
    setIsSyncing(true);
    const { count } = await snapshotAllLocalStorageToVault();
    recordUserAction('vault_sync', `Đồng bộ thủ công toàn bộ ${count} khóa dữ liệu vào IndexedDB`);
    refreshData();
    setIsSyncing(false);
    addToast?.(`💾 Đã sao lưu tức thời ${count} khóa trạng thái vào IndexedDB Vault!`, 'success');
  };

  const handleExportJson = () => {
    const payload = buildVaultExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kids-academy-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    recordUserAction('vault_export', `Xuất file sao lưu dữ liệu (${payload.keysCount} mục)`);
    addToast?.('📥 Đã tải xuống file sao lưu toàn bộ tiến trình học tập!', 'success');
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
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Pinned Header with Always-Visible Close Button */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-slate-950/75">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
              <ShieldCheck className="w-3 h-3" />
              ZERO-LOSS INDEXEDDB VAULT
            </div>
            <h2 className="text-sm sm:text-lg font-black text-white truncate">
              💾 Kho Lưu Trữ &amp; Khôi Phục Phiên Học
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
          <p className="text-xs text-slate-300">
            Mọi thao tác (chuyển tab, trang sách đang đọc, bộ lọc tìm kiếm, chữ Hán đã tập viết, hội thoại AI và vị trí cuộn) đều tự động sao lưu vào IndexedDB ngay khi bạn thao tác — tải lại hoặc thoát trình duyệt cũng không bao giờ mất.
          </p>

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
              Dòng Thời Gian Thao Tác Gần Đây ({actions.length})
            </h3>
            {actions.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  await resetVaultHistoryOnly();
                  refreshData();
                }}
                className="text-[11px] text-slate-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Xóa nhật ký xem
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {actions.length === 0 ? (
              <div className="rounded-xl bg-slate-900/70 border border-white/10 p-4 text-center text-xs text-slate-400">
                Bắt đầu học, lật sách hoặc luyện viết chữ Hán — mọi thao tác sẽ tự động hiển thị tại đây!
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
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
