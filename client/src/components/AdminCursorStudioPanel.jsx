import { memo, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  MousePointer2,
  Power,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Unlock,
  UploadCloud,
  Users,
  X
} from 'lucide-react';
import {
  CUTE_CURSOR_CATEGORIES,
  CUTE_CURSOR_SIZES,
  CUTE_CURSOR_TRAIL_DENSITIES,
  CUTE_CURSORS_CATALOG,
  DEFAULT_CUTE_CURSOR_CONFIG,
  DEFAULT_CUTE_CURSOR_ID,
  buildCuteCursorDataUri,
  resolveCuteCursor,
  sanitizeCuteCursorConfig
} from '../constants/cuteCursorsCatalog.js';
import { normalizeSearchText } from '../services/liveSystemConfig.js';

export const AdminCursorStudioPanel = memo(function AdminCursorStudioPanel({
  cursorConfig = DEFAULT_CUTE_CURSOR_CONFIG,
  previewCursorId = '',
  onPreviewCursor,
  onPublishCursorConfig,
  isSaving = false
}) {
  const safeLive = useMemo(() => sanitizeCuteCursorConfig(cursorConfig), [cursorConfig]);
  const [draft, setDraft] = useState(() => safeLive);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'enabled' | 'disabled' | 'featured'
  const [searchQuery, setSearchQuery] = useState('');
  const [sandboxClicks, setSandboxClicks] = useState(0);
  const [sandboxText, setSandboxText] = useState('');

  // Keep draft synchronized when authoritative server config refreshes
  useEffect(() => {
    setDraft(safeLive);
  }, [safeLive]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(safeLive),
    [draft, safeLive]
  );

  const disabledSet = useMemo(() => new Set(draft.disabledCursorIds || []), [draft.disabledCursorIds]);
  const featuredSet = useMemo(() => new Set(draft.featuredCursorIds || []), [draft.featuredCursorIds]);
  const liveCursor = useMemo(() => resolveCuteCursor(safeLive.defaultCursorId), [safeLive.defaultCursorId]);
  const draftCursor = useMemo(() => resolveCuteCursor(draft.defaultCursorId), [draft.defaultCursorId]);
  const previewCursor = useMemo(
    () => (previewCursorId ? resolveCuteCursor(previewCursorId) : null),
    [previewCursorId]
  );

  const activeShowcase = previewCursor || draftCursor;
  const enabledCount = CUTE_CURSORS_CATALOG.length - disabledSet.size;

  const filteredCursors = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return CUTE_CURSORS_CATALOG.filter((c) => {
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
      if (statusFilter === 'enabled' && disabledSet.has(c.id)) return false;
      if (statusFilter === 'disabled' && !disabledSet.has(c.id)) return false;
      if (statusFilter === 'featured' && !featuredSet.has(c.id)) return false;
      if (!q) return true;
      return (
        normalizeSearchText(c.name).includes(q) ||
        normalizeSearchText(c.englishName).includes(q) ||
        normalizeSearchText(c.description).includes(q) ||
        normalizeSearchText(c.badge).includes(q) ||
        String(c.number).padStart(2, '0').includes(q)
      );
    });
  }, [selectedCategory, statusFilter, searchQuery, disabledSet, featuredSet]);

  const commitConfigNow = (nextCfg, toastMessage) => {
    const clean = sanitizeCuteCursorConfig(nextCfg);
    setDraft(clean);
    onPublishCursorConfig?.(clean, toastMessage);
  };

  const toggleDisableCursor = (cursorId) => {
    if (cursorId === draft.defaultCursorId) return; // Default cursor stays enabled
    setDraft((prev) => {
      const nextDisabled = new Set(prev.disabledCursorIds || []);
      if (nextDisabled.has(cursorId)) nextDisabled.delete(cursorId);
      else nextDisabled.add(cursorId);
      return sanitizeCuteCursorConfig({ ...prev, disabledCursorIds: Array.from(nextDisabled) });
    });
  };

  const toggleFeatureCursor = (cursorId) => {
    setDraft((prev) => {
      const nextFeat = new Set(prev.featuredCursorIds || []);
      if (nextFeat.has(cursorId)) nextFeat.delete(cursorId);
      else nextFeat.add(cursorId);
      return sanitizeCuteCursorConfig({ ...prev, featuredCursorIds: Array.from(nextFeat) });
    });
  };

  const handleBulkEnableAll = () => {
    setDraft((prev) => sanitizeCuteCursorConfig({ ...prev, disabledCursorIds: [] }));
  };

  const handleBulkOnlyFeatured = () => {
    const keep = new Set([...(draft.featuredCursorIds || []), draft.defaultCursorId]);
    const disabled = CUTE_CURSORS_CATALOG.filter((c) => !keep.has(c.id)).map((c) => c.id);
    setDraft((prev) => sanitizeCuteCursorConfig({ ...prev, disabledCursorIds: disabled }));
  };

  const handleBulkToggleCategory = (catId, disable) => {
    const catIds = CUTE_CURSORS_CATALOG.filter((c) => c.category === catId && c.id !== draft.defaultCursorId).map((c) => c.id);
    setDraft((prev) => {
      const nextDisabled = new Set(prev.disabledCursorIds || []);
      catIds.forEach((id) => {
        if (disable) nextDisabled.add(id);
        else nextDisabled.delete(id);
      });
      return sanitizeCuteCursorConfig({ ...prev, disabledCursorIds: Array.from(nextDisabled) });
    });
  };

  return (
    <section
      data-admin-cursor-studio="true"
      className="space-y-4 text-left"
      aria-label="Admin Studio Quản Lý 30 Con Trỏ Chuột Siêu Cute"
    >
      {/* 1. HERO COMMAND BAR & INTERACTIVE TEST SANDBOX */}
      <div className="rounded-3xl border border-pink-400/40 bg-slate-900/95 p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-950/90 border border-pink-400/45 shadow-lg shrink-0">
              <div className="flex flex-col items-center gap-0.5">
                <img
                  src={buildCuteCursorDataUri(activeShowcase, { mode: 'default', size: 48 })}
                  alt={activeShowcase.name}
                  className="w-11 h-11 object-contain"
                />
                <span className="text-[8.5px] font-black text-slate-400">THƯỜNG</span>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="flex flex-col items-center gap-0.5">
                <img
                  src={buildCuteCursorDataUri(activeShowcase, { mode: 'pointer', size: 48 })}
                  alt={`${activeShowcase.name} hover`}
                  className="w-11 h-11 object-contain"
                />
                <span className="text-[8.5px] font-black text-amber-300">RÊ NÚT</span>
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/50 text-pink-200 text-[10px] font-black uppercase tracking-wider">
                  🖱️ 30 Con Trỏ Chuột Siêu Cute Vector HD
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                  safeLive.enabled
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                    : 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                }`}>
                  {safeLive.enabled ? `● LIVE • ${enabledCount}/30 Đang Mở` : '● ĐANG TẮT TOÀN WEB'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[10px] font-black">
                  ⭐ {featuredSet.size} Đề Xuất
                </span>
                {safeLive.forceGlobalCursor && (
                  <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/25 border border-fuchsia-300/50 text-fuchsia-100 text-[10px] font-black">
                    🔒 Đang Khóa Đồng Bộ Toàn Hệ Thống
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black text-white font-heading truncate">
                {liveCursor.emoji} Live Mặc Định: #{String(liveCursor.number).padStart(2, '0')} {liveCursor.name} ({liveCursor.englishName})
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Quản lý tập trung toàn bộ 30 mẫu con trỏ chuột (6 chủ đề), phân quyền theo vai trò Học Sinh / Phụ Huynh / Admin, bật/tắt từng mẫu, khóa sự kiện &amp; tinh chỉnh hiệu ứng bụi sao / click-burst đồng bộ Cloudflare SQLite Live.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {previewCursor && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    const next = sanitizeCuteCursorConfig({
                      ...draft,
                      enabled: true,
                      defaultCursorId: previewCursor.id,
                      disabledCursorIds: (draft.disabledCursorIds || []).filter((id) => id !== previewCursor.id)
                    });
                    onPreviewCursor?.('');
                    commitConfigNow(
                      next,
                      `${previewCursor.emoji} Đã đặt #${String(previewCursor.number).padStart(2, '0')} ${previewCursor.name} làm con trỏ Live toàn web!`
                    );
                  }}
                  className="arena-tactile-btn px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Áp Dụng Live #{String(previewCursor.number).padStart(2, '0')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewCursor?.('')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tắt Xem Thử</span>
                </button>
              </>
            )}

            <button
              type="button"
              disabled={isSaving || !hasUnsavedChanges}
              onClick={() =>
                commitConfigNow(
                  draft,
                  '💾 Đã lưu & đồng bộ cấu hình 30 Con Trỏ Cute lên Production Live!'
                )
              }
              className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-lg transition cursor-pointer disabled:opacity-45 ${
                hasUnsavedChanges
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 animate-pulse'
                  : 'bg-slate-800 text-slate-300 border border-white/10'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{hasUnsavedChanges ? 'Lưu & Xuất Bản Live*' : 'Đã Đồng Bộ Live'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Live Cursor Test Sandbox */}
        <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/30 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs text-cyan-100 font-bold">
            <MousePointer2 className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>
              <strong>Bàn Kiểm Thử Trực Tiếp:</strong> Đang hiện <strong className="text-pink-300">{activeShowcase.emoji} {activeShowcase.name}</strong> • Hạt: {activeShowcase.particles.join(' ')} • Điểm chạm ({activeShowcase.hotspot[0]}, {activeShowcase.hotspot[1]})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={sandboxText}
              onChange={(e) => setSandboxText(e.target.value)}
              placeholder="Rê vào đây test con trỏ gõ chữ..."
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder-slate-400 w-52 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSandboxClicks((c) => c + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 text-slate-950 font-black text-xs shadow cursor-pointer hover:brightness-110 active:scale-95 transition"
            >
              💥 Click Test Hiệu Ứng ({sandboxClicks})
            </button>
          </div>
        </div>
      </div>

      {/* 2. SUPER-DETAILED POLICY, EFFECTS & ROLE GOVERNANCE MATRIX */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Card A: Global Switches & Policy */}
        <div className="rounded-3xl border border-purple-400/30 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-xs font-black uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-300" />
              <span>Chính Sách Hệ Thống</span>
            </h3>
            <button
              type="button"
              onClick={() => setDraft((p) => ({ ...p, enabled: !p.enabled }))}
              className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border flex items-center gap-1 cursor-pointer ${
                draft.enabled
                  ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                  : 'bg-rose-500/20 border-rose-400/55 text-rose-200'
              }`}
            >
              <Power className="w-3 h-3" />
              <span>{draft.enabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}</span>
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-950/85 border border-white/10 cursor-pointer">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  {draft.forceGlobalCursor ? <Lock className="w-3.5 h-3.5 text-amber-300" /> : <Unlock className="w-3.5 h-3.5 text-emerald-300" />}
                  <span>Khóa 1 Con Trỏ Toàn Web</span>
                </div>
                <div className="text-[10.5px] text-slate-400">Ép tất cả tài khoản dùng mẫu mặc định (dịp lễ/Noel).</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(draft.forceGlobalCursor)}
                onChange={(e) => setDraft((p) => ({ ...p, forceGlobalCursor: e.target.checked }))}
                className="w-4 h-4 accent-amber-400 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-950/85 border border-white/10 cursor-pointer">
              <div>
                <div className="font-bold text-white">Cho Người Dùng Tự Chọn</div>
                <div className="text-[10.5px] text-slate-400">Học sinh/Phụ huynh đổi mẫu trong menu Tiện Ích.</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(draft.allowUserCustomization)}
                onChange={(e) => setDraft((p) => ({ ...p, allowUserCustomization: e.target.checked }))}
                className="w-4 h-4 accent-pink-400 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-950/85 border border-white/10 cursor-pointer">
              <div>
                <div className="font-bold text-white">Bật Cả Trong Trang Admin</div>
                <div className="text-[10.5px] text-slate-400">Tắt nếu Admin thích chuột hệ thống khi thao tác dữ liệu.</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(draft.applyOnAdminPanel)}
                onChange={(e) => setDraft((p) => ({ ...p, applyOnAdminPanel: e.target.checked }))}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Card B: Visual Effects & Sizing */}
        <div className="rounded-3xl border border-pink-400/30 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-xs font-black uppercase tracking-wider text-pink-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-300" />
              <span>Hiệu Ứng &amp; Kích Thước</span>
            </h3>
            <span className="text-[10px] font-mono-code font-black text-cyan-300">
              {CUTE_CURSOR_SIZES.find((s) => s.id === draft.size)?.px || 32}px Vector
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <div className="text-[10.5px] font-bold text-slate-300 mb-1.5">Kích thước mặc định toàn web:</div>
              <div className="grid grid-cols-3 gap-1.5">
                {CUTE_CURSOR_SIZES.map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, size: sz.id }))}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                      draft.size === sz.id
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-950 border-white/12 text-slate-300 hover:text-white'
                    }`}
                  >
                    {sz.px}px
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <label className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-950/85 border border-white/10 cursor-pointer">
                <span className="font-bold text-white">✨ Vệt bụi sao khi di chuột</span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.trailEnabled)}
                  onChange={(e) => setDraft((p) => ({ ...p, trailEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-pink-400 cursor-pointer"
                />
              </label>

              {draft.trailEnabled && (
                <div className="grid grid-cols-3 gap-1.5 px-1">
                  {CUTE_CURSOR_TRAIL_DENSITIES.map((den) => (
                    <button
                      key={den.id}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, trailDensity: den.id }))}
                      className={`py-1 rounded-lg text-[10px] font-black border cursor-pointer ${
                        draft.trailDensity === den.id
                          ? 'bg-pink-500/30 border-pink-300 text-pink-100'
                          : 'bg-slate-950 border-white/10 text-slate-400'
                      }`}
                    >
                      {den.label}
                    </button>
                  ))}
                </div>
              )}

              <label className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-950/85 border border-white/10 cursor-pointer">
                <span className="font-bold text-white">💥 Bung hạt &amp; vòng sáng khi click</span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.clickBurstEnabled)}
                  onChange={(e) => setDraft((p) => ({ ...p, clickBurstEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-cyan-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-950/85 border border-white/10 cursor-pointer">
                <span className="font-bold text-white">🌈 Hào quang dịu khi rê vào nút</span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.hoverGlowEnabled)}
                  onChange={(e) => setDraft((p) => ({ ...p, hoverGlowEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-purple-400 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Card C: Per-Role Defaults & Instant Event Presets */}
        <div className="rounded-3xl border border-cyan-400/30 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-xs font-black uppercase tracking-wider text-cyan-200 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-300" />
              <span>Phân Quyền Theo Vai Trò &amp; Nhanh</span>
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { roleKey: 'student', label: '🎒 Mặc định Học Sinh' },
              { roleKey: 'parent', label: '👨‍👩‍👧 Mặc định Phụ Huynh' },
              { roleKey: 'admin', label: '⚡ Mặc định Quản Trị' }
            ].map((row) => (
              <div key={row.roleKey} className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300 shrink-0">{row.label}</span>
                <select
                  value={draft.roleDefaultCursors?.[row.roleKey] || draft.defaultCursorId}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      roleDefaultCursors: {
                        ...(p.roleDefaultCursors || {}),
                        [row.roleKey]: e.target.value
                      }
                    }))
                  }
                  className="w-44 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-[11px] font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                >
                  {CUTE_CURSORS_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{String(c.number).padStart(2, '0')} {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleBulkEnableAll}
              className="py-1.5 px-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-[10.5px] font-black cursor-pointer"
            >
              ✅ Mở Cả 30 Mẫu
            </button>
            <button
              type="button"
              onClick={handleBulkOnlyFeatured}
              className="py-1.5 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-[10.5px] font-black cursor-pointer"
            >
              ⭐ Chỉ Mở Đề Xuất
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() =>
                commitConfigNow(
                  {
                    ...draft,
                    enabled: true,
                    defaultCursorId: 'reindeer_noel',
                    forceGlobalCursor: true,
                    trailEnabled: true,
                    clickBurstEnabled: true
                  },
                  '🎄 Đã kích hoạt Sự Kiện Noel: Khóa toàn web sang #19 Tuần Lộc Mũi Đỏ!'
                )
              }
              className="py-1.5 px-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 text-[10.5px] font-black cursor-pointer"
            >
              🎄 Sự Kiện Noel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                onPreviewCursor?.('');
                commitConfigNow(
                  DEFAULT_CUTE_CURSOR_CONFIG,
                  '🔄 Đã khôi phục cấu hình 30 Con Trỏ Cute về mặc định!'
                );
              }}
              className="py-1.5 px-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-300 text-[10.5px] font-black flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Về Chuẩn Gốc
            </button>
          </div>
        </div>
      </div>

      {/* 3. FILTER & BULK CATEGORY TOOLBAR */}
      <div className="rounded-2xl border border-white/12 bg-slate-900/90 p-3 space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {CUTE_CURSOR_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-pink-500/35 to-purple-500/35 border-pink-300/75 text-white shadow'
                    : 'bg-slate-950/80 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              {[
                { id: 'all', label: `Tất cả (${CUTE_CURSORS_CATALOG.length})` },
                { id: 'enabled', label: `Bật (${enabledCount})` },
                { id: 'disabled', label: `Ẩn (${disabledSet.size})` },
                { id: 'featured', label: `⭐ (${featuredSet.size})` }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer ${
                    statusFilter === st.id
                      ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                      : 'bg-slate-950 border-white/10 text-slate-400'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm #01–#30, Mèo, Rồng, Trà sữa..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {selectedCategory !== 'all' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px]">
            <span className="text-slate-300 font-bold">
              Thao tác nhanh cho danh mục đang lọc:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkToggleCategory(selectedCategory, false)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-black cursor-pointer"
              >
                👁️ Bật cả nhóm này
              </button>
              <button
                type="button"
                onClick={() => handleBulkToggleCategory(selectedCategory, true)}
                className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-black cursor-pointer"
              >
                🔒 Ẩn cả nhóm này
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. 30-CURSOR MASTER MANAGEMENT GRID */}
      <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3.5">
        {filteredCursors.map((c) => {
          const isLiveDefault = safeLive.defaultCursorId === c.id;
          const isDraftDefault = draft.defaultCursorId === c.id;
          const isPreviewing = previewCursorId === c.id;
          const isDisabled = disabledSet.has(c.id);
          const isFeatured = featuredSet.has(c.id);

          return (
            <article
              key={c.id}
              data-admin-cursor-card={c.id}
              className={`rounded-3xl border-2 p-3.5 flex flex-col justify-between gap-3 bg-slate-950/95 transition ${
                isLiveDefault
                  ? 'border-emerald-400/85 ring-1 ring-emerald-400/40 shadow-xl'
                  : isPreviewing
                    ? 'border-amber-300/85 ring-1 ring-amber-300/40 shadow-xl'
                    : isDisabled
                      ? 'border-rose-500/30 opacity-65'
                      : 'border-white/12 hover:border-pink-400/60 shadow-lg'
              }`}
            >
              {/* Top ID + Status Badges */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono-code font-black text-white">
                    #{String(c.number).padStart(2, '0')} • {c.badge}
                  </span>
                  <div className="flex items-center gap-1">
                    {isLiveDefault && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black">
                        LIVE
                      </span>
                    )}
                    {isPreviewing && !isLiveDefault && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black">
                        THỬ
                      </span>
                    )}
                    {isDisabled && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/30 border border-rose-400/50 text-rose-200 text-[9px] font-black">
                        ẨN
                      </span>
                    )}
                  </div>
                </div>

                {/* Dual SVG Showcase (Default vs Hover Pointer) */}
                <div
                  className="rounded-2xl p-3 border border-white/10 flex items-center justify-around relative overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 50% 30%, ${c.glowColor} 0%, rgba(15,23,42,0.95) 75%)`
                  }}
                >
                  <div className="flex flex-col items-center gap-1">
                    <img
                      src={buildCuteCursorDataUri(c, { mode: 'default', size: 44 })}
                      alt={c.name}
                      className="w-10 h-10 object-contain drop-shadow"
                    />
                    <span className="text-[8.5px] font-bold text-slate-300">Thường</span>
                  </div>
                  <div className="w-px h-9 bg-white/15" />
                  <div className="flex flex-col items-center gap-1">
                    <img
                      src={buildCuteCursorDataUri(c, { mode: 'pointer', size: 44 })}
                      alt={`${c.name} hover`}
                      className="w-10 h-10 object-contain drop-shadow"
                    />
                    <span className="text-[8.5px] font-bold text-amber-200">Rê nút</span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="space-y-1">
                  <div className="text-sm font-black text-white leading-tight truncate">
                    {c.emoji} {c.name}
                  </div>
                  <div className="text-[10px] font-semibold text-cyan-300/90 truncate">
                    {c.englishName} • Tip ({c.hotspot[0]},{c.hotspot[1]})
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                    {c.description}
                  </p>
                  <div className="flex items-center justify-between pt-0.5 text-[10.5px]">
                    <span className="text-slate-400">Hạt: {c.particles.join(' ')}</span>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: c.accentColor }} />
                      <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: c.secondaryColor }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Granular Admin Actions */}
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreviewCursor?.(isPreviewing ? '' : c.id)}
                    className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border flex items-center justify-center gap-1 cursor-pointer ${
                      isPreviewing
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-900 hover:bg-slate-800 border-white/15 text-slate-200'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>{isPreviewing ? 'Tắt Thử' : 'Dùng Thử'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      const next = sanitizeCuteCursorConfig({
                        ...draft,
                        enabled: true,
                        defaultCursorId: c.id,
                        disabledCursorIds: (draft.disabledCursorIds || []).filter((id) => id !== c.id)
                      });
                      onPreviewCursor?.('');
                      commitConfigNow(
                        next,
                        `${c.emoji} Đã phát Live con trỏ mặc định #${String(c.number).padStart(2, '0')} ${c.name} toàn hệ thống!`
                      );
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border flex items-center justify-center gap-1 cursor-pointer ${
                      isLiveDefault
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-gradient-to-r from-pink-500/30 to-indigo-500/30 hover:from-pink-500/45 hover:to-indigo-500/45 border-pink-300/45 text-white'
                    }`}
                  >
                    {isLiveDefault ? <Check className="w-3 h-3" /> : <UploadCloud className="w-3 h-3" />}
                    <span>{isLiveDefault ? 'Đang Live' : 'Đặt Live'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleFeatureCursor(c.id)}
                    className={`py-1 px-2 rounded-xl text-[10px] font-black border flex items-center justify-center gap-1 cursor-pointer ${
                      isFeatured
                        ? 'bg-amber-400/20 border-amber-300/55 text-amber-200'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                    title="Ghim lên đầu bảng chọn của học viên"
                  >
                    <Star className={`w-3 h-3 ${isFeatured ? 'fill-amber-300 text-amber-300' : ''}`} />
                    <span>{isFeatured ? 'Đã Ghim' : 'Ghim ⭐'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDraftDefault}
                    onClick={() => toggleDisableCursor(c.id)}
                    className={`py-1 px-2 rounded-xl text-[10px] font-black border flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDisabled
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : 'bg-slate-900 border-white/10 text-emerald-300 hover:bg-slate-800'
                    }`}
                    title={isDraftDefault ? 'Không thể ẩn mẫu đang làm mặc định' : isDisabled ? 'Bật lại cho người dùng chọn' : 'Ẩn khỏi danh sách chọn của học viên'}
                  >
                    {isDisabled ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{isDisabled ? 'Đang Ẩn' : 'Đang Bật'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
});

export default AdminCursorStudioPanel;
