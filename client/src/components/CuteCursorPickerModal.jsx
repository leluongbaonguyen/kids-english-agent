import { memo, useMemo, useState, useEffect } from 'react';
import { Check, Lock, MousePointer2, RotateCcw, Search, Sparkles, Star, X } from 'lucide-react';
import {
  CUTE_CURSOR_CATEGORIES,
  CUTE_CURSOR_SIZES,
  CUTE_CURSOR_TRAIL_DENSITIES,
  CUTE_CURSORS_CATALOG,
  DEFAULT_CUTE_CURSOR_CONFIG,
  buildCuteCursorDataUri,
  sanitizeCuteCursorConfig
} from '../constants/cuteCursorsCatalog.js';
import {
  getUserCursorPreference,
  resetUserCursorPreference,
  resolveEffectiveCursorState,
  saveUserCursorPreference,
  subscribeUserCursorPreference
} from '../services/cuteCursorEngine.js';
import { normalizeSearchText } from '../services/liveSystemConfig.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

export const CuteCursorPickerModal = memo(function CuteCursorPickerModal({
  isOpen,
  onClose,
  adminConfig = DEFAULT_CUTE_CURSOR_CONFIG,
  role = 'student',
  addToast
}) {
  const [userPref, setUserPref] = useState(() => getUserCursorPreference());
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [testClicks, setTestClicks] = useState(0);

  useEffect(() => subscribeUserCursorPreference(setUserPref), []);

  const safeAdmin = useMemo(() => sanitizeCuteCursorConfig(adminConfig), [adminConfig]);
  const effective = useMemo(
    () => resolveEffectiveCursorState({ adminConfig: safeAdmin, userPref, role, isAdminView: false }),
    [safeAdmin, userPref, role]
  );

  const disabledSet = useMemo(() => new Set(safeAdmin.disabledCursorIds || []), [safeAdmin.disabledCursorIds]);
  const featuredSet = useMemo(() => new Set(safeAdmin.featuredCursorIds || []), [safeAdmin.featuredCursorIds]);

  const availableCursors = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const list = CUTE_CURSORS_CATALOG.filter((c) => {
      if (disabledSet.has(c.id)) return false;
      if (category === 'featured' && !featuredSet.has(c.id)) return false;
      if (category !== 'all' && category !== 'featured' && c.category !== category) return false;
      if (!q) return true;
      return (
        normalizeSearchText(c.name).includes(q) ||
        normalizeSearchText(c.englishName).includes(q) ||
        normalizeSearchText(c.description).includes(q) ||
        String(c.number).padStart(2, '0').includes(q)
      );
    });
    // Put featured picks gently near the top in 'all' view
    if (category === 'all' && !q) {
      return [...list].sort((a, b) => {
        const fa = featuredSet.has(a.id) ? 0 : 1;
        const fb = featuredSet.has(b.id) ? 0 : 1;
        if (fa !== fb) return fa - fb;
        return a.number - b.number;
      });
    }
    return list;
  }, [disabledSet, featuredSet, category, searchQuery]);

  if (!isOpen) return null;

  const canPick = effective.canUserCustomize && safeAdmin.enabled;
  const activeCursor = effective.cursor;

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999940]"
      backdropClassName="bg-slate-950/85 backdrop-blur-md"
    >
      <div
        data-cute-cursor-picker="true"
        onClick={(e) => e.stopPropagation()}
        className="viewport-modal-panel w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-3xl border-2 border-pink-400/50 bg-[#0b0f24]/98 text-white shadow-2xl overflow-hidden"
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 bg-gradient-to-r from-pink-950/60 via-purple-950/60 to-indigo-950/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-slate-950/80 border border-pink-400/50 flex items-center justify-center shrink-0 shadow-lg">
              <img
                src={buildCuteCursorDataUri(activeCursor, { mode: 'default', size: 36 })}
                alt={activeCursor.name}
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-sm sm:text-base font-black font-heading text-white truncate">
                  ✨ Bộ Sưu Tập Con Trỏ Chuột Siêu Cute ({CUTE_CURSORS_CATALOG.length - disabledSet.size}/30)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-200 text-[10px] font-black">
                  {effective.active ? `${activeCursor.emoji} ${activeCursor.name}` : '🖱️ Chuột mặc định'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                Đổi ngay con trỏ vector sắc nét 0ms độ trễ kèm hiệu ứng bụi sao &amp; bung hạt đáng yêu!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
            aria-label="Đóng bảng chọn con trỏ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-5 space-y-4">
          {!safeAdmin.enabled ? (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-center space-y-1.5">
              <div className="text-sm font-black text-amber-200 flex items-center justify-center gap-1.5">
                <Lock className="w-4 h-4" /> Quản trị viên hiện đang tắt Con Trỏ Cute toàn hệ thống
              </div>
              <p className="text-xs text-slate-300">Khi Admin bật lại trong bảng Quản Trị, bạn có thể chọn ngay 30 mẫu con trỏ dễ thương tại đây.</p>
            </div>
          ) : !canPick ? (
            <div className="rounded-2xl border border-amber-400/45 bg-amber-500/15 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-amber-100 font-bold">
                <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  Học viện đang khóa đồng bộ con trỏ sự kiện toàn hệ thống: <strong className="text-white">{activeCursor.emoji} #{String(activeCursor.number).padStart(2, '0')} {activeCursor.name}</strong>.
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/12 bg-slate-900/90 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {/* Personal Quick Switches */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = saveUserCursorPreference({ enabled: !userPref.enabled });
                      addToast?.(next.enabled ? '✨ Đã bật Con Trỏ Siêu Cute!' : '🖱️ Đã tạm chuyển về chuột hệ thống', 'info');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                      userPref.enabled
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                        : 'bg-slate-800 border-white/15 text-slate-300'
                    }`}
                  >
                    {userPref.enabled ? '✅ Đang Bật Con Trỏ Cute' : '⏸️ Đang Dùng Chuột Thường'}
                  </button>

                  {safeAdmin.trailEnabled && (
                    <button
                      type="button"
                      onClick={() => saveUserCursorPreference({ trailEnabled: !(effective.trailEnabled) })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                        effective.trailEnabled
                          ? 'bg-pink-500/20 border-pink-400/50 text-pink-200'
                          : 'bg-slate-950 border-white/10 text-slate-400'
                      }`}
                    >
                      ✨ Vệt Sao: {effective.trailEnabled ? 'BẬT' : 'TẮT'}
                    </button>
                  )}

                  {safeAdmin.clickBurstEnabled && (
                    <button
                      type="button"
                      onClick={() => saveUserCursorPreference({ clickBurstEnabled: !(effective.clickBurstEnabled) })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                        effective.clickBurstEnabled
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-950 border-white/10 text-slate-400'
                      }`}
                    >
                      💥 Click / Giữ: {effective.clickBurstEnabled ? 'BẬT' : 'TẮT'}
                    </button>
                  )}

                  {safeAdmin.hoverGlowEnabled && (
                    <button
                      type="button"
                      onClick={() => saveUserCursorPreference({ hoverGlowEnabled: !(effective.hoverGlowEnabled) })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                        effective.hoverGlowEnabled
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                          : 'bg-slate-950 border-white/10 text-slate-400'
                      }`}
                    >
                      🌟 Hào Quang Hover: {effective.hoverGlowEnabled ? 'BẬT' : 'TẮT'}
                    </button>
                  )}
                </div>

                {/* Size, Trail Density & Reset Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {CUTE_CURSOR_TRAIL_DENSITIES.map((d) => {
                    const isSel = effective.trailDensity === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => saveUserCursorPreference({ trailDensity: d.id, trailEnabled: true, enabled: true })}
                        className={`px-2 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                          isSel
                            ? 'bg-pink-400 text-slate-950 border-pink-200'
                            : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                  {CUTE_CURSOR_SIZES.map((sz) => {
                    const isSel = effective.size === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => saveUserCursorPreference({ size: sz.id, enabled: true })}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                          isSel
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                        }`}
                      >
                        {sz.px}px
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      resetUserCursorPreference();
                      addToast?.('🔄 Đã khôi phục con trỏ về mặc định Học Viện!', 'info');
                    }}
                    className="px-2.5 py-1 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-[11px] font-bold text-slate-300 flex items-center gap-1 cursor-pointer"
                    title="Về con trỏ mặc định Học Viện"
                  >
                    <RotateCcw className="w-3 h-3" /> Mặc định
                  </button>
                </div>
              </div>

              {/* Interactive Live Test Sandbox — Test ALL 4 States Right Here (Hover / Click-Dbl-Right / Hold-100% / Drag-Scroll)! */}
              <div
                data-cursor-sandbox="true"
                className="rounded-2xl bg-slate-950/95 border border-pink-400/35 p-3 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <MousePointer2 className="w-4 h-4 text-pink-300 shrink-0" />
                    <span>
                      Phòng thử 4 hiệu ứng GPU trực tiếp: <strong className="text-pink-200">{activeCursor.particles.join(' ')}</strong>
                    </span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200">
                    60 FPS • 0 Re-Render
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[10.5px]">
                  {/* 1. Button Hover + Single/Double/Right-Click + Hold 100% */}
                  <button
                    type="button"
                    onClick={() => setTestClicks((c) => c + 1)}
                    onContextMenu={(e) => e.preventDefault()}
                    className="rounded-xl bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 hover:from-pink-500/40 hover:to-cyan-500/40 border border-pink-300/45 px-2.5 py-2 text-left cursor-pointer transition space-y-0.5"
                  >
                    <div className="font-black text-white">💥 Nhấn / Đúp / Giữ / Chuột Phải ({testClicks})</div>
                    <div className="text-[9.5px] text-pink-200">Rơ thấy vòng quỹ đạo • Giữ 0.8s nổ ⚡</div>
                  </button>

                  {/* 2. Text Input Neon Caret Aura */}
                  <div className="rounded-xl bg-white/[0.04] border border-cyan-400/30 px-2.5 py-2 space-y-1">
                    <div className="font-black text-cyan-200">✨ Rơ vào ô chữ (Hào quang neon)</div>
                    <input
                      type="text"
                      readOnly
                      value="Rơ chuột vào đây..."
                      className="w-full rounded-lg bg-slate-900 border border-cyan-400/40 px-2 py-0.5 text-[10px] text-cyan-100 focus:outline-none"
                    />
                  </div>

                  {/* 3. 3D Card & Drag Comet Pad */}
                  <div
                    data-cursor-card="true"
                    className="rounded-xl bg-white/[0.04] border border-amber-400/35 px-2.5 py-2 select-none space-y-0.5"
                  >
                    <div className="font-black text-amber-200">☄️ Thẻ 3D &amp; Kéo Sao Chổi</div>
                    <div className="text-[9.5px] text-slate-300">Rơ thấy vầng sáng • Giữ chuột kéo vẽ sao chổi</div>
                  </div>

                  {/* 4. Scroll Wheel Direction Wave Pad */}
                  <div className="rounded-xl bg-white/[0.04] border border-emerald-400/35 px-2.5 py-2 space-y-0.5">
                    <div className="font-black text-emerald-200">🌊 Sóng Cuộn Chuột ▲ / ▼</div>
                    <div className="text-[9.5px] text-slate-300">Lăn bánh xe chuột để bật sóng chỉ hướng</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Category Filter + Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setCategory('featured')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer ${
                  category === 'featured'
                    ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                ⭐ Đề Xuất ({featuredSet.size})
              </button>
              {CUTE_CURSOR_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat.id
                      ? 'bg-gradient-to-r from-pink-500/35 to-purple-500/35 border-pink-300 text-white'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-56 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mèo, kỳ lân, trà sữa..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Cursors Grid */}
          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {availableCursors.map((c) => {
              const isSelected = effective.active && activeCursor.id === c.id;
              const isFeatured = featuredSet.has(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={!canPick}
                  onClick={() => {
                    saveUserCursorPreference({ cursorId: c.id, enabled: true });
                    addToast?.(`${c.emoji} Đã đổi sang con trỏ "${c.name}"!`, 'success');
                  }}
                  className={`group rounded-2xl border-2 p-3 text-left flex flex-col justify-between gap-2 transition cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50 shadow-lg'
                      : 'border-white/12 bg-slate-900/90 hover:border-pink-400/65 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono-code font-black text-slate-400">
                      #{String(c.number).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      {isFeatured && (
                        <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                      )}
                      {isSelected && (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Dùng
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dual Preview: Normal + Hover Pointer */}
                  <div className="py-2 rounded-xl bg-slate-950/90 border border-white/10 flex items-center justify-center gap-3">
                    <img
                      src={buildCuteCursorDataUri(c, { mode: 'default', size: 40 })}
                      alt={c.name}
                      className="w-9 h-9 object-contain group-hover:scale-110 transition-transform"
                    />
                    <img
                      src={buildCuteCursorDataUri(c, { mode: 'pointer', size: 40 })}
                      alt={`${c.name} hover`}
                      className="w-9 h-9 object-contain opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-transform"
                    />
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      {c.emoji} {c.name}
                    </div>
                    <div className="text-[10px] text-slate-400 line-clamp-2 leading-snug">
                      {c.description}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
                    <span className="tracking-widest">{c.particles.join('')}</span>
                    <span
                      className="w-3 h-3 rounded-full border border-white/40"
                      style={{ backgroundColor: c.accentColor }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ViewportModalPortal>
  );
});

export default CuteCursorPickerModal;
