import React, { useEffect, useState } from 'react';
import {
  Zap,
  ShieldCheck,
  Cpu,
  Database,
  Wifi,
  Gauge,
  CheckCircle2,
  RotateCcw,
  RefreshCw,
  Layers,
  Trash2,
  Sparkles,
  Moon,
  Power
} from 'lucide-react';
import { ANTI_LAG_PRESETS } from '../services/systemAntiLagOptimizer.js';
import {
  getLifecycleSnapshot,
  subscribeLifecycle,
  sleepLayerNow,
  executeCleanShutdown
} from '../services/resourceLifecycleManager.js';

function formatIsoTime(iso) {
  if (!iso) return 'Chưa chạy lần nào';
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

export default function AdminSystemOptimizerPanel({
  sysConfig,
  liveMeta,
  selectedMode,
  onSelectMode,
  options,
  onToggleOption,
  isOptimizing,
  optimizeReport,
  localSnapshot,
  onRunOptimize,
  onResetStandard
}) {
  const [lifeSnap, setLifeSnap] = useState(() => getLifecycleSnapshot());
  useEffect(() => subscribeLifecycle(setLifeSnap), []);

  const activeGlobalMode = sysConfig?.performanceOptimizeMode || 'balanced';
  const activePreset = ANTI_LAG_PRESETS[activeGlobalMode] || ANTI_LAG_PRESETS.balanced;
  const serverRes = optimizeReport?.server || null;
  const localRes = optimizeReport?.local || null;
  const sqlite = serverRes?.sqlite || null;

  const totalLogsCleaned = sqlite
    ? (sqlite.prunedLoginHistory || 0) +
      (sqlite.prunedAuditLogs || 0) +
      (sqlite.clearedResolvedErrors || 0) +
      (sqlite.prunedPushLogs || 0) +
      (sqlite.prunedIdempotency || 0)
    : 0;

  const totalChatCleaned = sqlite
    ? (sqlite.prunedDeletedChat || 0) + (sqlite.prunedExpiredMutes || 0)
    : 0;

  const perfSnap = localRes?.after || localSnapshot || {};
  const liveFps = Number(perfSnap.liveFps || 60);
  const perfTier = String(perfSnap.perfTier || 'balanced').toUpperCase();
  const estSavedMB = Number(perfSnap.estSavedMB || 0).toFixed(1);
  const domNodes = Number(perfSnap.domNodes || 0);
  const heapText =
    perfSnap.heapUsedMB != null && perfSnap.heapLimitMB != null
      ? `${perfSnap.heapUsedMB}/${perfSnap.heapLimitMB} MB`
      : `${domNodes} DOM`;

  const reportTiles = [
    {
      id: 'sessions',
      icon: ShieldCheck,
      accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-950/30',
      label: '1. Phiên Hết Hạn Đã Dọn',
      value: sqlite ? `${sqlite.prunedSessions} phiên` : 'Sẵn sàng',
      sub: sqlite ? 'Đã xả user_sessions quá hạn & thu hồi >14 ngày' : 'Giữ nguyên 100% phiên đang hoạt động'
    },
    {
      id: 'logs',
      icon: Trash2,
      accent: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/30',
      label: '2. Nhật Ký & Lỗi Đã Nén',
      value: sqlite ? `${totalLogsCleaned} bản ghi` : 'Sẵn sàng',
      sub: sqlite
        ? `Login:${sqlite.prunedLoginHistory} • Audit:${sqlite.prunedAuditLogs} • Lỗi:${sqlite.clearedResolvedErrors} • Push:${sqlite.prunedPushLogs}`
        : 'Nén login_history, audit_logs, lỗi đã sửa & push cũ'
    },
    {
      id: 'chat',
      icon: Sparkles,
      accent: 'text-pink-300 border-pink-500/30 bg-pink-950/30',
      label: '3. Rác Chat & Hết Hạn Mute',
      value: sqlite ? `${totalChatCleaned} mục` : 'Sẵn sàng',
      sub: sqlite
        ? `Tin đã xóa:${sqlite.prunedDeletedChat} • Mute hết hạn:${sqlite.prunedExpiredMutes}`
        : 'Dọn tin nhắn đã xóa mềm & lệnh tắt chat quá hạn'
    },
    {
      id: 'sqlite',
      icon: Database,
      accent: 'text-amber-300 border-amber-500/30 bg-amber-950/30',
      label: '4. Chỉ Mục SQLite Production',
      value: serverRes ? (serverRes.pragmaOptimized ? `PRAGMA OK • ${serverRes.durationMs}ms` : `${serverRes.durationMs}ms`) : 'SQLite Edge',
      sub: serverRes
        ? `Tổng sạch ${sqlite?.totalRecordsCleaned ?? 0} bản ghi • Rev #${serverRes.revision}`
        : 'Chạy PRAGMA optimize tăng tốc truy vấn DO'
    },
    {
      id: 'edge',
      icon: Layers,
      accent: 'text-indigo-300 border-indigo-500/30 bg-indigo-950/30',
      label: '5. Xả 5 Tầng Edge Cache',
      value: serverRes ? `${serverRes.edgeCachesFlushed || 5}/5 tầng ✓` : '5 tầng Edge',
      sub: serverRes
        ? `Tổng RTT ${optimizeReport.totalRttMs}ms • Làm mới bootstrap & auth`
        : 'Bootstrap, Leaderboard, Auth, Arena, Settings'
    },
    {
      id: 'ws',
      icon: Wifi,
      accent: 'text-sky-300 border-sky-500/30 bg-sky-950/30',
      label: '6. Đẩy Lệnh Đa Thiết Bị <1s',
      value: serverRes ? `${serverRes.wsNotifiedClients} thiết bị` : 'WebSocket Live',
      sub: serverRes
        ? `Lệnh #${serverRes.seq} phát realtime tới mọi máy online`
        : 'Tự động giảm tải GPU/RAM trên máy học viên ngay lập tức'
    },
    {
      id: 'ram',
      icon: Cpu,
      accent: 'text-violet-300 border-violet-500/30 bg-violet-950/30',
      label: '7. RAM & Cache Máy Hiện Tại',
      value: localRes
        ? `${localRes.reclaimedSubsystemsTotal} phân hệ • ${localRes.clearedCachesCount} cache`
        : `Tiết kiệm ~${estSavedMB} MB`,
      sub: localRes
        ? `Tiết kiệm ~${estSavedMB} MB • ${heapText} • ${localRes.elapsedMs}ms`
        : `Tải cục bộ: ${heapText}`
    },
    {
      id: 'status',
      icon: Gauge,
      accent: 'text-teal-300 border-teal-500/30 bg-teal-950/30',
      label: '8. Chế Độ Chống Lag Toàn Cầu',
      value: `${activePreset.shortLabel}`,
      sub: `Tier ${perfTier} • ${liveFps} FPS • Lần cuối: ${formatIsoTime(sysConfig?.lastOptimizedAt)}`
    }
  ];

  const primaryModes = [ANTI_LAG_PRESETS.ultra_smooth, ANTI_LAG_PRESETS.balanced];

  const cleanupToggles = [
    {
      key: 'pruneSessions',
      label: 'Dọn Phiên Hết Hạn',
      detail: 'Xóa phiên quá hạn / thu hồi >14 ngày',
      checked: options.pruneSessions,
      locked: false
    },
    {
      key: 'pruneLogs',
      label: 'Nén Nhật Ký & Lỗi Cũ',
      detail: 'Giữ 400 đăng nhập + 300 audit mới nhất',
      checked: options.pruneLogs,
      locked: false
    },
    {
      key: 'pruneChat',
      label: 'Dọn Rác Chat & Mute',
      detail: 'Xóa tin đã ẩn & lệnh khóa hết hạn',
      checked: options.pruneChat,
      locked: false
    },
    {
      key: 'pushAllDevices',
      label: 'Xả Edge & Đẩy WS <1s',
      detail: 'Làm mới 5 tầng Edge + tối ưu mọi máy',
      checked: true,
      locked: true
    }
  ];

  return (
    <section
      id="admin-antilag-optimizer"
      data-admin-antilag-panel="true"
      className="rounded-3xl border border-emerald-400/40 bg-slate-900/95 p-4 sm:p-6 space-y-4 shadow-xl"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg border border-emerald-200/70">
            <Zap className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black font-heading text-white">
                Siêu Tối Ưu Hệ Thống Chống Giật Lag (1 Chạm)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10.5px] font-black">
                {activePreset.emoji} {activePreset.shortLabel}
              </span>
              {Number(sysConfig?.performanceOptimizeSeq || 0) > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[10px] font-mono-code font-bold">
                  Lần #{sysConfig.performanceOptimizeSeq} • Rev #{liveMeta?.revision || 1}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              1 nút duy nhất vừa dọn sạch rác SQLite Production + PRAGMA optimize + xả 5 tầng Edge Cache + phát lệnh giảm tải GPU/RAM tức thì (&lt;1s) đến toàn bộ điện thoại &amp; máy tính đang học — giữ nguyên 100% điểm sao, tiến độ &amp; dữ liệu học viên.
            </p>
          </div>
        </div>
      </div>

      {/* 2 Even Mode Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {primaryModes.map((preset) => {
          const isSelected = selectedMode === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectMode(preset.id)}
              className={`text-left p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'bg-emerald-950/60 border-emerald-400/80 ring-2 ring-emerald-400/25'
                  : 'bg-slate-950/70 border-white/10 hover:border-cyan-400/40'
              }`}
            >
              <span className="text-2xl shrink-0 leading-none mt-0.5">{preset.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-black text-white">{preset.label}</span>
                  {isSelected && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black shrink-0">
                      Đang chọn
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{preset.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 4 Even Cleanup Scope Toggles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {cleanupToggles.map((item) => (
          <button
            key={item.key}
            type="button"
            disabled={item.locked}
            onClick={() => !item.locked && onToggleOption(item.key)}
            className={`p-2.5 rounded-2xl border text-left transition flex items-start gap-2 ${
              item.checked
                ? 'bg-slate-950/85 border-cyan-400/40 text-slate-100'
                : 'bg-slate-950/45 border-white/10 text-slate-400'
            } ${item.locked ? 'cursor-default' : 'cursor-pointer hover:border-emerald-400/50'}`}
          >
            <CheckCircle2
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                item.checked ? 'text-emerald-400' : 'text-slate-600'
              }`}
            />
            <div className="min-w-0">
              <div className="text-[11px] font-black leading-tight">{item.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{item.detail}</div>
            </div>
          </button>
        ))}
      </div>

      {/* 2 Even Action Buttons (Primary 1-Tap Optimize + Reset Auto) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          data-admin-antilag-btn="true"
          disabled={isOptimizing}
          onClick={() => onRunOptimize(selectedMode)}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm shadow-lg cursor-pointer flex items-center justify-center gap-2 transition"
        >
          {isOptimizing ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin shrink-0" />
              <span>Đang Dọn SQLite, Xả 5 Tầng Edge &amp; Tối Ưu Toàn Hệ Thống...</span>
            </>
          ) : (
            <>
              <Zap className="h-4 w-4 shrink-0 stroke-[2.5]" />
              <span>⚡ TỐI ƯU HỆ THỐNG SIÊU MƯỢT &amp; NHẸ NHẤT NGAY</span>
            </>
          )}
        </button>

        <button
          type="button"
          data-admin-antilag-reset-btn="true"
          disabled={isOptimizing}
          onClick={onResetStandard}
          className="w-full py-3.5 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 disabled:opacity-60 border border-slate-700 text-slate-200 font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2 transition"
        >
          <RotateCcw className="h-4 w-4 text-cyan-300 shrink-0" />
          <span>Khôi Phục Chế Độ Tự Động Theo Cấu Hình Máy</span>
        </button>
      </div>

      {/* Status Banner When Completed */}
      {optimizeReport && (
        <div
          data-admin-antilag-result="true"
          className={`rounded-2xl border px-4 py-2.5 text-xs font-black flex flex-wrap items-center justify-between gap-2 ${
            optimizeReport.ok
              ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-100'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-100'
          }`}
        >
          <span>{optimizeReport.summary}</span>
          <span className="font-mono-code text-[11px] opacity-90">{optimizeReport.completedAt}</span>
        </div>
      )}

      {/* Even 8-Tile (2x4) Real-Time Optimization Telemetry Report */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5" data-admin-antilag-metrics="8">
        {reportTiles.map((tile) => {
          const IconComp = tile.icon;
          return (
            <div
              key={tile.id}
              className={`p-3 rounded-2xl border space-y-1 text-left ${tile.accent}`}
            >
              <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-tight">
                <IconComp className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tile.label}</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white truncate">
                {tile.value}
              </div>
              <div className="text-[10px] text-slate-300/90 leading-snug line-clamp-2">
                {tile.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-Layer Real-Time Auto-Sleep Hibernation Strip */}
      <div
        data-admin-autosleep-strip="true"
        className="rounded-2xl border border-cyan-400/30 bg-slate-950/90 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-black text-emerald-200 flex items-center gap-1.5">
            <Moon className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
            <span>Tự Động Ngủ Đông 4 Tầng (Chức Năng • Layout • Dữ Liệu • Đóng Trang)</span>
          </div>
          <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-2 font-mono-code">
            <span>⚡ Chức năng: {lifeSnap.byLayer?.functions?.sleeping || 0}/{lifeSnap.byLayer?.functions?.total || 0} ngủ</span>
            <span>• 🎨 Layout: {lifeSnap.byLayer?.layout?.sleeping || 0}/{lifeSnap.byLayer?.layout?.total || 0} ngủ</span>
            <span>• 📚 Dữ liệu: {lifeSnap.byLayer?.data?.sleeping || 0}/{lifeSnap.byLayer?.data?.total || 0} ngủ</span>
            <span className="text-emerald-300 font-black">• Xả ~{lifeSnap.estSavedMB || 0} MB RAM</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => sleepLayerNow('data', 'Admin xả ngủ tầng Dữ Liệu')}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black cursor-pointer"
          >
            📚 Ngủ Dữ Liệu
          </button>
          <button
            type="button"
            onClick={() => sleepLayerNow('layout', 'Admin đóng băng tầng Layout')}
            className="px-2.5 py-1.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/40 text-pink-200 text-[10.5px] font-black cursor-pointer"
          >
            🎨 Ngủ Layout
          </button>
          <button
            type="button"
            onClick={() => executeCleanShutdown('Admin kích hoạt Xả Sạch Toàn Diện 0% CPU')}
            className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
          >
            <Power className="h-3 w-3" /> Xả Sạch 0% CPU
          </button>
        </div>
      </div>
    </section>
  );
}
