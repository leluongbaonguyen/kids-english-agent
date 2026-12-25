import { useState, useEffect } from 'react';
import {
  Activity,
  Clock,
  Cpu,
  Database,
  Layers,
  Moon,
  Power,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
  Zap
} from 'lucide-react';
import {
  ECO_MODES,
  SLEEP_LAYER_GROUPS,
  setEcoMode,
  getLifecycleSnapshot,
  subscribeLifecycle,
  putSubsystemToSleep,
  wakeSubsystem,
  sleepLayerNow,
  wakeLayerNow,
  updateSleepPolicy,
  resetSleepPolicy,
  hibernateNonEssentialNow,
  executeCleanShutdown
} from '../services/resourceLifecycleManager.js';
import {
  PERF_TIER_OPTIONS,
  getDevicePerfSnapshot,
  setPerfTierOverride,
  subscribeDevicePerf
} from '../services/devicePerformanceEngine.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

const CATEGORY_LABELS = {
  render: '🎨 Đồ họa 3D / Canvas',
  layout: '🖼️ Layout & Hiệu Ứng GPU',
  ai: '🤖 Bộ Não AI & RAG',
  audio: '🎵 Âm thanh & Giọng Studio',
  data: '📚 Kho Dữ Liệu & Cache RAM',
  timer: '⏱️ Tác vụ nền',
  function: '⚡ Chức năng hệ thống',
  network: '🌐 Kết nối mạng'
};

function formatClockTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return '';
  }
}

export default function EcoSleepControlModal({ isOpen, onClose, addToast }) {
  const [snap, setSnap] = useState(() => getLifecycleSnapshot());
  const [perfSnap, setPerfSnap] = useState(() => getDevicePerfSnapshot());
  const [layerFilter, setLayerFilter] = useState('all'); // 'all' | 'functions' | 'layout' | 'data'
  const [activeSubTab, setActiveSubTab] = useState('layers'); // 'layers' | 'subsystems' | 'log'

  useEffect(() => {
    if (!isOpen) return undefined;
    const unsubLife = subscribeLifecycle(setSnap);
    const unsubPerf = subscribeDevicePerf(setPerfSnap);
    return () => {
      unsubLife();
      unsubPerf();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const policy = snap.sleepPolicy || {};
  const byLayer = snap.byLayer || {
    functions: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 },
    layout: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 },
    data: { total: 0, active: 0, idle: 0, sleeping: 0, savedMB: 0, activeMB: 0 }
  };

  const filteredSubsystems = (snap.subsystems || []).filter((s) =>
    layerFilter === 'all' ? true : s.layerGroup === layerFilter
  );

  const handleHibernateAll = () => {
    const count = hibernateNonEssentialNow('Người dùng bấm Ngủ Đông giải phóng RAM ngay');
    addToast?.(
      `🧹 Đã đưa ${count} thành phần sang Ngủ Đông (0% CPU) & xả cache RAM thành công!`,
      'success'
    );
  };

  const handleDeepShutdownClean = () => {
    const res = executeCleanShutdown('Người dùng kích hoạt Xả Sạch Toàn Diện (Deep Clean)');
    addToast?.(
      `🔌 Đã xả sạch ${res.count} phân hệ (~${res.freedMB} MB RAM, hủy Blob thừa, đóng băng GPU)! Di chuột hoặc chạm để đánh thức tức thì.`,
      'success'
    );
  };

  const stateBadge =
    snap.globalActivityState === 'sleeping'
      ? { label: '🌙 Đang Ngủ Đông (0% CPU)', cls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' }
      : snap.globalActivityState === 'idle'
        ? { label: '🟡 Đang Nghỉ Nhẹ (Idle)', cls: 'bg-amber-500/20 border-amber-400/50 text-amber-200' }
        : { label: '🟢 Đang Hoạt Động Mượt', cls: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' };

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[100000]"
      backdropClassName="bg-slate-950/85 backdrop-blur-md"
    >
      <div
        data-eco-sleep-modal="true"
        className="viewport-modal-panel w-full max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden rounded-3xl border-2 border-cyan-400/40 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/45 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-slate-950/85">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-black">
                <Moon className="w-3 h-3" />
                AUTO-SLEEP 4 TẦNG • CHỐNG LAG &amp; XẢ RAM
              </span>
              <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${stateBadge.cls}`}>
                {stateBadge.label}
              </span>
            </div>
            <h2 className="text-sm sm:text-lg font-black text-white truncate">
              🌿 Trung Tâm Tự Động Ngủ Đông (Chức Năng • Layout • Dữ Liệu • Đóng Trang)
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
          {/* Telemetry Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-slate-900/90 border border-emerald-400/30 p-3 text-center">
              <div className="text-lg font-black text-emerald-300">{snap.sleepingCount}/{snap.totalCount}</div>
              <div className="text-[10.5px] text-slate-400 font-semibold">Phân Hệ Đang Ngủ</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/30 p-3 text-center">
              <div className="text-lg font-black text-cyan-300">~{snap.estSavedMB} MB</div>
              <div className="text-[10.5px] text-slate-400 font-semibold">RAM Đang Giải Phóng</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-amber-400/30 p-3 text-center">
              <div className="text-lg font-black text-amber-300">{perfSnap.liveFps} FPS</div>
              <div className="text-[10.5px] text-slate-400 font-semibold">Tốc Độ Khung Hình</div>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-pink-400/30 p-3 text-center">
              <div className="text-lg font-black text-pink-300">
                {snap.heapUsedMB !== null ? `${snap.heapUsedMB} MB` : `${snap.totalReclaimedCount}x`}
              </div>
              <div className="text-[10.5px] text-slate-400 font-semibold">
                {snap.heapUsedMB !== null ? 'JS Heap Thực Tế' : 'Lượt Thu Hồi RAM'}
              </div>
            </div>
          </div>

          {/* 3 Eco Mode Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {Object.values(ECO_MODES).map((m) => {
              const isSelected = snap.ecoMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setEcoMode(m.id);
                    addToast?.(`Đã chuyển chế độ Tự Động Ngủ: ${m.label}`, 'info');
                  }}
                  className={`rounded-2xl p-3 text-left border cursor-pointer transition space-y-1 ${
                    isSelected
                      ? 'bg-gradient-to-br from-emerald-500/20 to-cyan-500/15 border-emerald-400 shadow-lg'
                      : 'bg-slate-900/80 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-black text-white">{m.label}</div>
                  <div className="text-[10.5px] text-slate-300 leading-snug">{m.desc}</div>
                </button>
              );
            })}
          </div>

          {/* 2 Instant Power Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleHibernateAll}
              className="py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs cursor-pointer shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>🧹 Ngủ Đông Mọi Mục Chưa Dùng Ngay</span>
            </button>
            <button
              type="button"
              onClick={handleDeepShutdownClean}
              className="py-2.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-500/35 to-fuchsia-500/35 hover:brightness-110 border border-fuchsia-300/45 text-white font-black text-xs cursor-pointer shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Power className="w-4 h-4 text-fuchsia-300 shrink-0" />
              <span>🔌 Xả Sạch Toàn Diện (Deep Clean 0% CPU)</span>
            </button>
          </div>

          {/* 3-Tab Inner Navigation */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-950/90 border border-white/10">
            {[
              { id: 'layers', label: '⚙️ 4 Tầng & Hẹn Giờ' },
              { id: 'subsystems', label: `🧩 Phân Hệ (${snap.totalCount})` },
              { id: 'log', label: `📜 Nhật Ký (${(snap.sleepEventsLog || []).length})` }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSubTab(t.id)}
                className={`py-2 px-2 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                  activeSubTab === t.id
                    ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* SUB-TAB 1: 4-LAYER GRANULAR CONTROLS & TIMERS */}
          {activeSubTab === 'layers' && (
            <div className="space-y-4">
              {/* 3 Resource Layers Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'functions',
                    policyKey: 'sleepFunctions',
                    icon: Zap,
                    tone: 'border-cyan-400/35 bg-cyan-950/20',
                    badgeTone: 'text-cyan-300'
                  },
                  {
                    id: 'layout',
                    policyKey: 'sleepLayout',
                    icon: Layers,
                    tone: 'border-pink-400/35 bg-pink-950/20',
                    badgeTone: 'text-pink-300'
                  },
                  {
                    id: 'data',
                    policyKey: 'sleepData',
                    icon: Database,
                    tone: 'border-emerald-400/35 bg-emerald-950/20',
                    badgeTone: 'text-emerald-300'
                  }
                ].map((layer) => {
                  const meta = SLEEP_LAYER_GROUPS[layer.id];
                  const st = byLayer[layer.id] || { total: 0, sleeping: 0, savedMB: 0 };
                  const enabled = policy[layer.policyKey] !== false;
                  const Icon = layer.icon;
                  return (
                    <div
                      key={layer.id}
                      data-sleep-layer-card={layer.id}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${layer.tone}`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-black flex items-center gap-1.5 ${layer.badgeTone}`}>
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{meta.label}</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={(e) => updateSleepPolicy({ [layer.policyKey]: e.target.checked })}
                            className="w-4 h-4 accent-emerald-400 cursor-pointer"
                            title="Bật/tắt tự ngủ tầng này"
                          />
                        </div>
                        <p className="text-[10.5px] text-slate-300 leading-snug">{meta.desc}</p>
                        <div className="text-[10.5px] font-mono-code font-bold text-white">
                          🌙 {st.sleeping}/{st.total} đang ngủ • xả ~{st.savedMB} MB
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const res = sleepLayerNow(layer.id);
                            addToast?.(`🌙 Đã cho ngủ ${res.count} mục ở ${meta.label} (~${res.freedMB} MB)!`, 'success');
                          }}
                          className="py-1.5 px-2 rounded-xl bg-slate-950/90 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black cursor-pointer"
                        >
                          🌙 Ngủ Tầng
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const n = wakeLayerNow(layer.id);
                            addToast?.(`⚡ Đã đánh thức ${n} mục ở ${meta.label}!`, 'info');
                          }}
                          className="py-1.5 px-2 rounded-xl bg-slate-950/90 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[10.5px] font-black cursor-pointer"
                        >
                          ⚡ Đánh Thức
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Layer 4: Tab Hidden, Window Blur & Page Close Clean Shutdown */}
              <div className="rounded-2xl border border-indigo-400/35 bg-slate-950/85 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-indigo-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-indigo-300" />
                    <span>🔌 Tầng 4: Tự Ngủ Khi Ẩn Tab, Đổi Cửa Sổ &amp; Xả Sạch Khi Tắt Web</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetSleepPolicy();
                      addToast?.('🔄 Đã khôi phục cấu hình Tự Động Ngủ chuẩn!', 'info');
                    }}
                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Mặc định
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { key: 'sleepOnTabHidden', label: 'Ngủ ngay khi ẩn tab trình duyệt', sub: 'Dừng 100% animation & tác vụ khi chuyển tab khác' },
                    { key: 'sleepOnWindowBlur', label: 'Tự ngủ khi chuyển sang ứng dụng khác', sub: `Ngủ sau ${policy.blurSleepSec || 20}s khi mất tiêu điểm cửa sổ (blur)` },
                    { key: 'cleanOnPageClose', label: 'Xả sạch RAM/Audio/Blob khi tắt web', sub: 'Đóng WebAudio, hủy Blob MP3 & timer khi pagehide/freeze' },
                    { key: 'showSleepBanner', label: 'Hiện thanh báo Ngủ Đông mini', sub: 'Báo 0% CPU khi đang ngủ, tự ẩn ở 0ms khi di chuột' }
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-white/10 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white text-[11.5px]">{item.label}</div>
                        <div className="text-[10px] text-slate-400">{item.sub}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={policy[item.key] !== false}
                        onChange={(e) => updateSleepPolicy({ [item.key]: e.target.checked })}
                        className="w-4 h-4 accent-cyan-400 cursor-pointer shrink-0"
                      />
                    </label>
                  ))}
                </div>

                {/* Granular Timer Threshold Pickers */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
                  {[
                    { key: 'idlePauseSec', label: 'Nghỉ nhẹ (Idle)', options: [10, 20, 35, 60, 120] },
                    { key: 'deepSleepSec', label: 'Ngủ đông sâu', options: [25, 45, 90, 180, 300] },
                    { key: 'routeEvictSec', label: 'Xả trang cũ', options: [1, 3, 8, 15, 30] },
                    { key: 'blurSleepSec', label: 'Rời cửa sổ', options: [5, 10, 20, 45, 90] }
                  ].map((ctrl) => (
                    <div key={ctrl.key} className="rounded-xl bg-slate-900/90 border border-white/10 p-2 space-y-1">
                      <div className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-300" />
                        <span>{ctrl.label}</span>
                      </div>
                      <select
                        value={policy[ctrl.key] || ctrl.options[2]}
                        onChange={(e) => updateSleepPolicy({ [ctrl.key]: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-white/15 text-xs font-black text-cyan-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
                      >
                        {ctrl.options.map((sec) => (
                          <option key={sec} value={sec}>{sec} giây</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Adaptive Hardware Tier Picker */}
              <div className="rounded-2xl p-3.5 bg-slate-950/90 border border-cyan-400/25 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wider">
                    📱 Hồ Sơ Phần Cứng &amp; GPU ({perfSnap.deviceLabel})
                  </div>
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-purple-500/20 text-purple-200 border border-purple-400/40 uppercase">
                    Tier: {perfSnap.effectiveTier}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PERF_TIER_OPTIONS.map((opt) => {
                    const active = perfSnap.override === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPerfTierOverride(opt.id);
                          addToast?.(`⚡ Chế độ đồ họa thiết bị: ${opt.label}`, 'success');
                        }}
                        className={`p-2 rounded-xl border text-left cursor-pointer transition space-y-0.5 ${
                          active
                            ? 'bg-gradient-to-br from-cyan-500/25 to-emerald-500/20 border-cyan-300 shadow'
                            : 'bg-slate-900/90 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="text-[11px] font-black text-white">{opt.shortLabel}</div>
                        <div className="text-[9.5px] text-slate-300 leading-tight line-clamp-2">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: ALL REGISTERED SUBSYSTEMS BY LAYER */}
          {activeSubTab === 'subsystems' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: `Tất cả (${snap.totalCount})` },
                  { id: 'functions', label: `⚡ Chức năng (${byLayer.functions.total})` },
                  { id: 'layout', label: `🎨 Layout (${byLayer.layout.total})` },
                  { id: 'data', label: `📚 Dữ liệu (${byLayer.data.total})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLayerFilter(f.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                      layerFilter === f.id
                        ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                        : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                {filteredSubsystems.length === 0 ? (
                  <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 text-center text-xs text-slate-400">
                    Chưa có phân hệ nào đang hoạt động ở nhóm này.
                  </div>
                ) : (
                  filteredSubsystems.map((sub) => {
                    const isSleeping = sub.state === 'sleeping';
                    const isIdle = sub.state === 'idle';
                    return (
                      <div
                        key={sub.id}
                        className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          isSleeping
                            ? 'bg-emerald-950/20 border-emerald-500/35'
                            : isIdle
                              ? 'bg-amber-950/20 border-amber-500/35'
                              : 'bg-slate-900/90 border-white/10'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-black text-white truncate">{sub.name}</span>
                            <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-white/10 text-[10px] font-mono-code text-slate-300 shrink-0">
                              ~{sub.estMemoryMB} MB
                            </span>
                            {Array.isArray(sub.routeScope) && sub.routeScope.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/30 text-[9.5px] font-bold text-indigo-200">
                                Tự xả khi rời trang
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                            <span>{CATEGORY_LABELS[sub.category] || sub.category}</span>
                            {sub.sleepReason && (
                              <span className="text-emerald-300 font-semibold">• {sub.sleepReason}</span>
                            )}
                          </div>
                        </div>

                        {isSleeping ? (
                          <button
                            type="button"
                            onClick={() => wakeSubsystem(sub.id)}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <Zap className="w-3 h-3" /> Đánh Thức
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => putSubsystemToSleep(sub.id, 'Cho ngủ thủ công', { force: true })}
                            className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <Moon className="w-3 h-3" /> Cho Ngủ
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: LIVE SLEEP & RECLAMATION LOG */}
          {activeSubTab === 'log' && (
            <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {(snap.sleepEventsLog || []).length === 0 ? (
                <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-5 text-center text-xs text-slate-400">
                  Hệ thống sẽ tự động ghi lại từng lượt Ngủ Đông, xả RAM trang cũ &amp; dọn sạch khi đóng trang tại đây.
                </div>
              ) : (
                snap.sleepEventsLog.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="font-bold text-slate-100 truncate">{ev.detail}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[10.5px] font-mono-code">
                      {ev.freedMB > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black">
                          -{ev.freedMB} MB
                        </span>
                      )}
                      <span className="text-slate-400">{formatClockTime(ev.at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </ViewportModalPortal>
  );
}
