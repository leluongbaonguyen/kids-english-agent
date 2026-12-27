import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  DownloadCloud,
  HardDrive,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
  X
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  applyLatestAppUpdate,
  checkForAppUpdate,
  getAppUpdateState,
  subscribeAppUpdate
} from '../services/appUpdateService.js';
import { getCloudSyncStatus, syncCloudVaultNow } from '../services/userStateVault.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

function formatBuildTime(ts) {
  if (!ts) return 'Chưa xác định';
  try {
    return new Date(ts).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return 'Chưa xác định';
  }
}

export default function AppUpdateModal({ isOpen, onClose, addToast }) {
  const [state, setState] = useState(() => getAppUpdateState());
  const [syncInfo, setSyncInfo] = useState(() => getCloudSyncStatus());
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    setState(getAppUpdateState());
    setSyncInfo(getCloudSyncStatus());
    const unsub = subscribeAppUpdate((next) => setState(next));
    // Auto-check server version immediately upon opening modal
    checkForAppUpdate({ force: true, silent: false }).catch(() => {});
    return unsub;
  }, [isOpen]);

  if (!isOpen) return null;

  const isUpdating = state.status === 'updating';
  const isChecking = state.status === 'checking';

  const handleCheckNow = async () => {
    playClickSound();
    const res = await checkForAppUpdate({ force: true, silent: false });
    setSyncInfo(getCloudSyncStatus());
    if (res.hasUpdate) {
      playMatchSound();
      addToast?.('🚀 Đã phát hiện phiên bản mới! Bấm "Cập Nhật & Tải Lại Ngay" để lên bản mới nhất.', 'success');
    } else if (res.status === 'up_to_date') {
      addToast?.('✅ Ứng dụng đang ở phiên bản mới nhất!', 'success');
    } else if (res.error) {
      addToast?.(`⚠️ ${res.error}`, 'warning');
    }
  };

  const handleApplyUpdate = async () => {
    playClickSound();
    await applyLatestAppUpdate();
  };

  const handleSyncDataOnly = async () => {
    playClickSound();
    setIsManualSyncing(true);
    try {
      await syncCloudVaultNow(true);
      setSyncInfo(getCloudSyncStatus());
      playMatchSound();
      addToast?.('⚡ Đã đồng bộ 100% dữ liệu học tập, Kế hoạch & BMI lên mọi thiết bị!', 'success');
    } finally {
      setIsManualSyncing(false);
    }
  };

  return (
    <ViewportModalPortal onClose={isUpdating ? undefined : onClose} zIndexClass="z-[999960]">
      <div
        onClick={(e) => e.stopPropagation()}
        className="viewport-modal-panel silk-modal-card w-full max-w-xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-[28px] border border-pink-200/30 p-5 sm:p-6 space-y-4"
        style={{
          background:
            'radial-gradient(circle at 14% 0%, rgba(249,168,212,0.14), transparent 46%), linear-gradient(158deg, rgba(22,20,52,0.97) 0%, rgba(12,16,38,0.98) 100%)'
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden border-2 border-pink-200/75 bg-gradient-to-tr from-pink-400 via-purple-400 to-sky-400 shrink-0 shadow-lg">
              <img
                src="/mascots/astral_moon_fox.webp"
                alt="Cáo Mặt Trăng"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-white font-heading truncate">
                Cập Nhật &amp; Đồng Bộ Hệ Thống
              </h2>
              <p className="text-[11px] text-cyan-200 font-bold truncate">
                {state.platform} • Nghỉ êm 10s tải dữ liệu siêu mượt
              </p>
            </div>
          </div>

          {!isUpdating && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Banner */}
        <div
          className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
            state.status === 'update_available'
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
              : state.status === 'offline'
                ? 'bg-amber-500/15 border-amber-400/45 text-amber-100'
                : state.status === 'error'
                  ? 'bg-rose-500/15 border-rose-400/45 text-rose-100'
                  : 'bg-slate-950/80 border-white/12 text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isChecking || isUpdating ? (
              <Loader2 className="w-5 h-5 text-cyan-300 animate-spin shrink-0" />
            ) : state.status === 'update_available' ? (
              <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
            ) : state.status === 'offline' ? (
              <WifiOff className="w-5 h-5 text-amber-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black">
                {isUpdating
                  ? `Đang cập nhật hệ thống (Bước ${state.updateStep}/5)...`
                  : isChecking
                    ? 'Đang kiểm tra phiên bản mới từ Cloudflare...'
                    : state.status === 'update_available'
                      ? '🚀 Đã có phiên bản mới sẵn sàng cài đặt!'
                      : state.status === 'offline'
                        ? 'Thiết bị đang ngoại tuyến (Offline)'
                        : state.status === 'error'
                          ? 'Chưa kiểm tra được phiên bản mới'
                          : '✅ Thiết bị đang chạy phiên bản mới nhất'}
              </div>
              <div className="text-[11px] opacity-80 truncate">
                {state.error
                  ? state.error
                  : state.lastCheckedAt
                    ? `Kiểm tra lúc: ${formatBuildTime(state.lastCheckedAt)}`
                    : 'Bấm "Kiểm Tra Bản Mới" hoặc "Cập Nhật & Tải Lại Ngay"'}
              </div>
            </div>
          </div>

          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
              state.hasUpdate
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-white/10 text-cyan-200'
            }`}
          >
            {state.hasUpdate ? 'CÓ BẢN MỚI' : 'ĐÃ MỚI NHẤT'}
          </span>
        </div>

        {/* Side-by-Side Sync Status Comparison (Clean — no raw version/build numbers) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-slate-950/85 border border-white/10 p-3 space-y-1.5">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              Đang chạy trên máy này
            </div>
            <div className="text-sm font-black text-white">
              {state.hasUpdate ? 'Cần làm mới dữ liệu' : 'Đã đồng bộ mới nhất'}
            </div>
            <div className="text-[11px] text-slate-400">Cập nhật: {formatBuildTime(state.currentBuiltAt)}</div>
            <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-300 flex-wrap">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                <HardDrive className="w-3 h-3 text-amber-300" />
                {state.cacheCount} gói cache
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                SW: {state.swRegistered ? (state.swWaiting ? 'Có bản chờ' : 'Hoạt động') : 'Web'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/85 border border-cyan-400/25 p-3 space-y-1.5">
            <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              Mới nhất trên Cloudflare
            </div>
            <div className="text-sm font-black text-emerald-300">
              {state.hasUpdate ? 'Sẵn sàng cài đặt ngay' : 'Trùng khớp 100%'}
            </div>
            <div className="text-[11px] text-slate-400">
              Đồng bộ: {formatBuildTime(state.latestBuiltAt || state.currentBuiltAt)}
            </div>
            <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-300 flex-wrap">
              <span
                className={`px-1.5 py-0.5 rounded border font-bold ${
                  syncInfo.authMode === 'cloud_jwt'
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                }`}
              >
                {syncInfo.authMode === 'cloud_jwt'
                  ? `☁️ Cloud Online (${Math.max(1, syncInfo.activePeers || 1)} máy)`
                  : '💾 Lưu cục bộ'}
              </span>
            </div>
          </div>
        </div>

        {/* Release Notes */}
        {Array.isArray(state.latestNotes) && state.latestNotes.length > 0 && (
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3 space-y-1.5">
            <div className="text-[11px] font-black text-pink-200">✨ Nội dung mới trong bản phát hành này:</div>
            <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside leading-relaxed">
              {state.latestNotes.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Live 5-Step Update Progress + Cute 0% -> 100% Bar */}
        {Array.isArray(state.updateSteps) && state.updateSteps.length > 0 && (
          <div className="rounded-2xl bg-slate-950/90 border border-pink-300/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-black">
              <span className="text-pink-100">
                🌸 Tiến trình cập nhật êm ái (5 bước)
                {isUpdating && state.countdownSec > 0 ? ` • Còn ~${state.countdownSec}s` : ''}
              </span>
              <span className="tabular-nums text-amber-200">
                {Math.round(Number(state.progressPct) || 0)}% / 100%
              </span>
            </div>
            <div
              data-update-progress-bar="true"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Number(state.progressPct) || 0)}
              className="silk-progress-track w-full h-3.5 rounded-full p-[2px]"
            >
              <div
                className="silk-progress-fill"
                style={{
                  transform: `scaleX(${Math.max(0.04, Math.min(100, Number(state.progressPct) || 0) / 100)})`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
                }}
              />
            </div>
            <div className="space-y-1.5">
              {state.updateSteps.map((step) => (
                <div key={step.id} className="flex items-center gap-2 text-xs">
                  {step.status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : step.status === 'running' ? (
                    <Loader2 className="w-4 h-4 text-cyan-300 animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600 inline-block shrink-0" />
                  )}
                  <span
                    className={
                      step.status === 'done'
                        ? 'text-emerald-200 font-bold'
                        : step.status === 'running'
                          ? 'text-white font-black'
                          : 'text-slate-500'
                    }
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Zero Data Loss Guarantee */}
        <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/25 px-3 py-2 flex items-start gap-2 text-[11px] text-emerald-200/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong>An toàn 100% dữ liệu:</strong> Cơ chế cập nhật luôn sao lưu &amp; đồng bộ tài khoản, sao thưởng, tiến độ HSK, Kế hoạch &amp; BMI trước khi dọn cache giao diện cũ.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={isChecking || isUpdating}
            onClick={handleCheckNow}
            className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>Kiểm Tra Bản Mới</span>
          </button>

          <button
            type="button"
            disabled={isManualSyncing || isUpdating}
            onClick={handleSyncDataOnly}
            className="py-2.5 px-3.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Cloud className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-pulse' : ''}`} />
            <span>{isManualSyncing ? 'Đang đồng bộ...' : 'Đồng Bộ Dữ Liệu Cloud'}</span>
          </button>

          <button
            type="button"
            disabled={isUpdating}
            onClick={handleApplyUpdate}
            className="sm:col-span-2 btn-3d-kawaii py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-lg"
          >
            {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
            <span>
              {isUpdating
                ? 'Đang làm mới & tải phiên bản mới nhất...'
                : state.hasUpdate
                  ? '🚀 Cập Nhật Phiên Bản Mới Nhất Ngay'
                  : '🔄 Xóa Cache Cũ & Làm Mới Phiên Bản Mới Nhất'}
            </span>
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
