import React from 'react';
import { Clock, ShieldCheck, Sparkles } from 'lucide-react';
import {
  DEFAULT_UPDATE_WAIT_CONFIG,
  UPDATE_WAIT_PRESETS,
  formatWaitCountdown,
  formatWaitHumanLabel,
  sanitizeUpdateWaitConfig
} from '../constants/updateWaitCatalog.js';

/**
 * AdminUpdateWaitPanel — Admin-controlled Update Wait & Countdown Manager (v95)
 * Supports 10s, 1m, 2m, 10m, 1h, 2h presets, display modes (Full cute modal vs Floating pill),
 * skip toggle, auto-chunk sync toggle, and custom admin message.
 */
export default function AdminUpdateWaitPanel({
  value,
  onChange,
  onSaveLive,
  isSaving = false
}) {
  const cfg = sanitizeUpdateWaitConfig(value || DEFAULT_UPDATE_WAIT_CONFIG);
  const update = (patch) => onChange?.(sanitizeUpdateWaitConfig({ ...cfg, ...patch }));

  return (
    <div
      data-admin-update-wait-panel="true"
      className="sm:col-span-2 rounded-[22px] border border-pink-200/28 p-4 space-y-3.5 text-xs"
      style={{
        background:
          'radial-gradient(circle at 8% 0%, rgba(249,168,212,0.12), transparent 46%), linear-gradient(158deg, rgba(22,18,48,0.95) 0%, rgba(11,15,34,0.96) 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 12px 28px rgba(4,6,20,0.42)'
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 via-pink-500 to-amber-400 flex items-center justify-center text-white shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-black text-pink-100 text-xs sm:text-sm truncate">
              ⏱️ Thời Gian Chờ Cập Nhật Hệ Thống (Admin Quản Lý)
            </div>
            <div className="text-[10.5px] text-slate-300 truncate">
              Đang áp dụng: <span className="font-black text-amber-300">{formatWaitHumanLabel(cfg.durationMs)}</span> ({formatWaitCountdown(cfg.durationMs)}) •{' '}
              {cfg.waitMode === 'silent_banner' ? 'Thanh đếm ngược nền êm ái' : 'Màn chờ pastel 0%→100%'}
            </div>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/40 text-pink-100 font-black text-[10px]">
          {cfg.presetId.toUpperCase()}
        </span>
      </div>

      {/* 6 Official Presets: 10s • 1p • 2p • 10p • 1h • 2h */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {UPDATE_WAIT_PRESETS.map((preset) => {
          const active = cfg.durationMs === preset.ms;
          return (
            <button
              key={preset.id}
              type="button"
              data-wait-preset={preset.id}
              onClick={() =>
                update({
                  presetId: preset.id,
                  durationMs: preset.ms,
                  waitMode: preset.recommendedMode
                })
              }
              className={`silk-btn p-2.5 rounded-2xl border text-center cursor-pointer ${
                active
                  ? 'border-amber-200/75 bg-gradient-to-br from-pink-400/30 to-sky-400/25 text-white shadow-md'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-pink-200/40 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <div className="text-base leading-none">{preset.emoji}</div>
              <div className="font-black text-xs mt-1">{preset.shortLabel}</div>
              <div className="text-[9.5px] opacity-80 mt-0.5">
                {preset.recommendedMode === 'silent_banner' ? 'Nền êm' : 'Toàn màn'}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Chế độ hiển thị khi chờ</label>
          <select
            value={cfg.waitMode}
            onChange={(e) => update({ waitMode: e.target.value })}
            className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-200 font-bold text-xs"
          >
            <option value="countdown_modal">🌸 Màn chờ pastel 0% → 100% toàn màn hình</option>
            <option value="silent_banner">⏳ Thanh đếm ngược nhỏ góc phải (10s cuối mở toàn màn)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Lời nhắn hiển thị cho học sinh</label>
          <input
            type="text"
            maxLength={180}
            value={cfg.customMessage}
            onChange={(e) => update({ customMessage: e.target.value })}
            placeholder="Ví dụ: Nghỉ uống nước chút nhé, web đang nâng cấp mượt hơn!"
            className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-pink-100 placeholder:text-slate-500 font-semibold text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/10 cursor-pointer">
          <input
            type="checkbox"
            checked={cfg.allowSkipWait !== false}
            onChange={(e) => update({ allowSkipWait: e.target.checked })}
            className="accent-pink-400 w-3.5 h-3.5"
          />
          <span className="text-[11px] font-bold text-slate-200">Cho phép bấm &quot;Vào ngay&quot;</span>
        </label>
        <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/10 cursor-pointer">
          <input
            type="checkbox"
            checked={cfg.applyToAutoChunkReload !== false}
            onChange={(e) => update({ applyToAutoChunkReload: e.target.checked })}
            className="accent-sky-400 w-3.5 h-3.5"
          />
          <span className="text-[11px] font-bold text-slate-200">Áp dụng cả khi tự tải gói mới</span>
        </label>
        <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/10 cursor-pointer">
          <input
            type="checkbox"
            checked={cfg.showCountdownToUsers !== false}
            onChange={(e) => update({ showCountdownToUsers: e.target.checked })}
            className="accent-amber-400 w-3.5 h-3.5"
          />
          <span className="text-[11px] font-bold text-slate-200">Hiện đồng hồ đếm ngược</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
        <div className="inline-flex items-center gap-1.5 text-[10.5px] text-emerald-200 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Đồng bộ live Cloudflare tới mọi thiết bị Desktop &amp; Mobile</span>
        </div>
        {typeof onSaveLive === 'function' && (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSaveLive(cfg)}
            className="silk-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-300 via-pink-300 to-amber-200 text-slate-950 font-black text-[11px] cursor-pointer disabled:opacity-50 shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Lưu Thời Gian Chờ Live
          </button>
        )}
      </div>
    </div>
  );
}
