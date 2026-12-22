import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Cpu,
  Moon,
  Zap,
  Trash2,
  X
} from 'lucide-react';
import {
  ECO_MODES,
  setEcoMode,
  getLifecycleSnapshot,
  subscribeLifecycle,
  putSubsystemToSleep,
  wakeSubsystem,
  hibernateNonEssentialNow
} from '../services/resourceLifecycleManager.js';
import {
  PERF_TIER_OPTIONS,
  getDevicePerfSnapshot,
  setPerfTierOverride,
  subscribeDevicePerf
} from '../services/devicePerformanceEngine.js';

const CATEGORY_LABELS = {
  render: '🎨 Đồ họa 3D / Canvas',
  ai: '🤖 Bộ Não AI & RAG',
  audio: '🎵 Âm thanh WebAudio',
  data: '📚 Kho Dữ Liệu Lớn',
  timer: '⏱️ Tác vụ nền'
};

export default function EcoSleepControlModal({ isOpen, onClose, addToast }) {
  const [snap, setSnap] = useState(() => getLifecycleSnapshot());
  const [perfSnap, setPerfSnap] = useState(() => getDevicePerfSnapshot());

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

  const handleHibernateAll = () => {
    const count = hibernateNonEssentialNow('Người dùng bấm giải phóng RAM ngay');
    addToast?.(
      `🧹 Đã đưa ${count} module sang trạng thái Ngủ Đông (0% CPU) & xả cache RAM thành công!`,
      'success'
    );
  };

  const modalBody = (
    <div className="fixed inset-0 z-[100000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 animate-fadeIn" onClick={onClose}>
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-3xl border border-cyan-400/35 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/45 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Pinned Header with Always-Visible Close Button */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-slate-950/75">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-black">
              <Moon className="w-3 h-3" />
              SMART HIBERNATE • ECO RAM
            </div>
            <h2 className="text-sm sm:text-lg font-black text-white truncate">
              🌿 Cơ Chế Ngủ Đông &amp; Giải Phóng Bộ Nhớ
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
            Hệ thống tự động nhận diện phần cứng mọi thiết bị (máy yếu / iPhone / Android / Tablet / PC mạnh) và đo FPS thực tế để tối ưu độ mượt mà không mất tính năng.
          </p>

          {/* V17.0 Live Adaptive Device & FPS Governor Card */}
          <div className="rounded-2xl p-3.5 bg-slate-950/90 border border-cyan-400/35 space-y-3">
            {perfSnap.prefersReducedMotion && !perfSnap.allowMotion && (
              <div className="rounded-xl p-2.5 bg-amber-500/15 border border-amber-400/45 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100">
                <span>
                  ⚠️ Windows/thiết bị đang tắt hiệu ứng chuyển động (<code>prefers-reduced-motion</code>), nên hiệu ứng nghiêng thẻ tạm ẩn ở chế độ Tự Động.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPerfTierOverride('balanced');
                    addToast?.('✨ Đã bật lại toàn bộ hiệu ứng 3D trong ứng dụng!', 'success');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black cursor-pointer shrink-0"
                >
                  Bật 3D Ngay
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wider">
                  📱 Hồ Sơ Thiết Bị &amp; Bộ Điều Tốc FPS Thực Tế (V17.0)
                </div>
                <div className="text-xs font-bold text-white">{perfSnap.deviceLabel}</div>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black font-mono-code border ${
                    perfSnap.liveFps >= 50
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/45'
                      : perfSnap.liveFps >= 35
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/45'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/45'
                  }`}
                >
                  ⚡ {perfSnap.liveFps} FPS
                </span>
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-black bg-purple-500/20 text-purple-200 border border-purple-400/40 uppercase">
                  Tier: {perfSnap.effectiveTier}
                </span>
              </div>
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
                      addToast?.(`⚡ Chế độ tối ưu thiết bị: ${opt.label}`, 'success');
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition space-y-0.5 ${
                      active
                        ? 'bg-gradient-to-br from-cyan-500/25 to-emerald-500/20 border-cyan-300 shadow'
                        : 'bg-slate-900/90 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="text-[11px] font-black text-white">{opt.shortLabel}</div>
                    <div className="text-[10px] text-slate-300 leading-tight line-clamp-2">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

        {/* Performance / Eco Mode Picker */}
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-300 uppercase tracking-wider">
            ⚙️ Chế Độ Vận Hành Tài Nguyên Hệ Thống
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {Object.values(ECO_MODES).map((m) => {
              const isSelected = snap.ecoMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setEcoMode(m.id);
                    addToast?.(`Đã chuyển sang chế độ: ${m.label}`, 'info');
                  }}
                  className={`rounded-2xl p-3 text-left border cursor-pointer transition space-y-1 ${
                    isSelected
                      ? 'bg-gradient-to-br from-emerald-500/20 to-cyan-500/15 border-emerald-400 shadow-lg'
                      : 'bg-slate-900/80 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-black text-white">{m.label}</div>
                  <div className="text-[11px] text-slate-300 leading-snug">{m.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Telemetry Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
            <div className="text-lg font-black text-emerald-300">{snap.sleepingCount}</div>
            <div className="text-[11px] text-slate-400 font-semibold">Module Đang Ngủ</div>
          </div>
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
            <div className="text-lg font-black text-cyan-300">{snap.activeCount}</div>
            <div className="text-[11px] text-slate-400 font-semibold">Module Đang Chạy</div>
          </div>
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
            <div className="text-lg font-black text-amber-300">~{snap.estSavedMB} MB</div>
            <div className="text-[11px] text-slate-400 font-semibold">RAM Đã Giải Phóng</div>
          </div>
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 text-center">
            <div className="text-lg font-black text-pink-300">
              {snap.heapUsedMB !== null ? `${snap.heapUsedMB} MB` : `${snap.totalReclaimedCount}x`}
            </div>
            <div className="text-[11px] text-slate-400 font-semibold">
              {snap.heapUsedMB !== null ? 'JS Heap Thực Tế' : 'Lượt Thu Hồi'}
            </div>
          </div>
        </div>

        {/* 1-Click Hibernate Button */}
        <button
          type="button"
          onClick={handleHibernateAll}
          className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg flex items-center justify-center gap-2 transition"
        >
          <Trash2 className="w-4 h-4" />
          🧹 Ngủ Đông &amp; Giải Phóng Toàn Bộ Tài Nguyên Chưa Dùng Ngay Lập Tức
        </button>

        {/* Registered Subsystems Live Table */}
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-300" />
            Trạng Thái Từng Thành Phần Đã Đăng Ký ({snap.subsystems.length})
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {snap.subsystems.length === 0 ? (
              <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 text-center text-xs text-slate-400">
                Hiện chưa có module nặng nào đang chiếm bộ nhớ.
              </div>
            ) : (
              snap.subsystems.map((sub) => {
                const isSleeping = sub.state === 'sleeping';
                const isIdle = sub.state === 'idle';
                return (
                  <div
                    key={sub.id}
                    className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
                      isSleeping
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : isIdle
                        ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-slate-900/90 border-white/10'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-white truncate">{sub.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-white/10 text-[10px] text-slate-300 shrink-0">
                          ~{sub.estMemoryMB} MB
                        </span>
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
                        onClick={() => putSubsystemToSleep(sub.id, 'Cho ngủ thủ công')}
                        className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Moon className="w-3 h-3" /> Cho Ngủ Ngay
                      </button>
                    )}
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
