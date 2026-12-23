import { memo, useState, useMemo } from 'react';
import { Check, Eye, RotateCcw, Search, Sparkles, UploadCloud, X } from 'lucide-react';
import {
  DEFAULT_KAWAII_BACKDROP_ID,
  KAWAII_BACKDROP_CATEGORIES,
  KAWAII_BACKDROPS_CATALOG,
  resolveKawaiiBackdrop
} from '../constants/kawaiiBackdropsCatalog.js';
import { KawaiiBackdropMiniPreview } from './KawaiiStaticBackdrop.jsx';
import { normalizeSearchText } from '../services/liveSystemConfig.js';

export const AdminBackdropStudioPanel = memo(function AdminBackdropStudioPanel({
  activeBackdropId = DEFAULT_KAWAII_BACKDROP_ID,
  previewBackdropId = '',
  onPreviewBackdrop,
  onPublishBackdrop,
  isSaving = false
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const livePreset = useMemo(() => resolveKawaiiBackdrop(activeBackdropId), [activeBackdropId]);
  const previewPreset = useMemo(
    () => (previewBackdropId ? resolveKawaiiBackdrop(previewBackdropId) : null),
    [previewBackdropId]
  );

  const filteredPresets = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return KAWAII_BACKDROPS_CATALOG.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        normalizeSearchText(item.name).includes(q) ||
        normalizeSearchText(item.subtitle).includes(q) ||
        normalizeSearchText(item.description).includes(q) ||
        normalizeSearchText(item.badge).includes(q) ||
        String(item.number).padStart(2, '0').includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section
      data-admin-backdrop-studio="true"
      className="space-y-4 text-left"
      aria-label="Studio 20 Nền Tối Siêu Dễ Thương"
    >
      {/* Hero Status Header showing Active Production Backdrop & Live Preview Controls */}
      <div className="rounded-3xl border border-pink-400/35 bg-slate-900/92 p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-28 sm:w-36 aspect-[16/10] rounded-2xl overflow-hidden border-2 border-pink-300/60 shadow-lg shrink-0">
              <KawaiiBackdropMiniPreview
                backdropId={previewPreset?.id || livePreset.id}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/50 text-pink-200 text-[10px] font-black uppercase tracking-wider">
                  🎨 20 Nền Tối Kawaii Pro
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black">
                  ⚡ 0% CPU • 60 FPS • Nền Tĩnh Ultra-HD
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white font-heading truncate">
                {livePreset.icon} Đang Phát Live: #{String(livePreset.number).padStart(2, '0')} {livePreset.name}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {livePreset.description} Hệ thống khóa cố định chế độ nền tối (đã xóa nền sáng) để chữ và hình luôn sắc nét tuyệt đối.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {previewPreset && previewPreset.id !== livePreset.id && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onPublishBackdrop?.(previewPreset.id)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-500 text-white font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Áp Dụng Live #{String(previewPreset.number).padStart(2, '0')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewBackdrop?.('')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tắt Xem Thử</span>
                </button>
              </>
            )}
            {livePreset.id !== DEFAULT_KAWAII_BACKDROP_ID && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onPublishBackdrop?.(DEFAULT_KAWAII_BACKDROP_ID)}
                className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
                title="Đặt lại nền mặc định #01 Vũ Trụ Nhung Kẹo Mây"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-300" />
                <span>Về Mặc Định #01</span>
              </button>
            )}
          </div>
        </div>

        {/* Preview Status Notice */}
        {previewPreset && previewPreset.id !== livePreset.id && (
          <div className="rounded-2xl border border-amber-400/45 bg-amber-500/12 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-100">
              👁️ Đang xem thử toàn màn hình: <strong className="text-white">{previewPreset.icon} #{String(previewPreset.number).padStart(2, '0')} {previewPreset.name}</strong> (chưa phát ra học sinh cho đến khi bấm &ldquo;Áp Dụng Live&rdquo;).
            </span>
          </div>
        )}

        {/* Filter Bar: Categories + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {KAWAII_BACKDROP_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-pink-500/35 to-purple-500/35 border-pink-300/75 text-white shadow'
                    : 'bg-slate-950/80 border-white/10 text-slate-300 hover:text-white hover:border-pink-300/35'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên nền (VD: dâu tây, sứa, anh đào)..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs font-semibold text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                aria-label="Xóa tìm kiếm nền"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 20-Backdrop Ultra-Detailed Visual Gallery Grid */}
      {filteredPresets.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-10 text-center space-y-2">
          <div className="text-3xl">🎨</div>
          <p className="text-sm font-black text-white">Không có nền nào khớp &ldquo;{searchQuery}&rdquo;</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="px-4 py-1.5 rounded-xl bg-pink-500/25 border border-pink-300/50 text-pink-100 text-xs font-black cursor-pointer"
          >
            Xem lại toàn bộ 20 nền
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {filteredPresets.map((preset) => {
            const isLive = livePreset.id === preset.id;
            const isPreviewing = previewPreset?.id === preset.id;

            return (
              <article
                key={preset.id}
                data-backdrop-card={preset.id}
                className={`group rounded-3xl border overflow-hidden flex flex-col justify-between bg-slate-950/92 transition ${
                  isLive
                    ? 'border-emerald-400/80 ring-1 ring-emerald-400/40 shadow-[0_12px_32px_rgba(16,185,129,0.22)]'
                    : isPreviewing
                      ? 'border-amber-300/80 ring-1 ring-amber-300/40 shadow-[0_12px_32px_rgba(251,191,36,0.2)]'
                      : 'border-white/12 hover:border-pink-300/55 shadow-lg'
                }`}
              >
                {/* Top 16:10 Authentic Miniature Live Vector Preview */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10">
                  <KawaiiBackdropMiniPreview backdropId={preset.id} className="w-full h-full" />

                  {/* Bottom-Left Number & Icon Pill (keeps upper-left corner kawaii artwork 100% unobstructed) */}
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/82 border border-white/20 text-[10px] font-black text-white">
                    <span>{preset.icon}</span>
                    <span className="font-mono-code">#{String(preset.number).padStart(2, '0')}</span>
                  </div>

                  {/* Top-Center/Right Status Badge */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2">
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[9.5px] font-black shadow whitespace-nowrap">
                        <Check className="w-3 h-3" />
                        Đang Live
                      </span>
                    ) : isPreviewing ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9.5px] font-black shadow whitespace-nowrap">
                        <Eye className="w-3 h-3" />
                        Đang Thử
                      </span>
                    ) : (
                      <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-950/78 border border-white/15 text-pink-100 text-[9.5px] font-black whitespace-nowrap">
                        {preset.badge}
                      </span>
                    )}
                  </div>

                  {/* Bottom Color Palette Swatch Dots */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-1 px-1.5 py-1 rounded-full bg-slate-950/75 border border-white/15">
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3 h-3 rounded-full border border-white/40"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                {/* Card Meta & Controls */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-[13px] font-black text-white leading-snug">
                      {preset.name}
                    </h3>
                    <p className="text-[10.5px] font-bold text-pink-200/90 leading-snug">
                      {preset.subtitle}
                    </p>
                    <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
                      {preset.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onPreviewBackdrop?.(isPreviewing ? '' : preset.id)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition ${
                        isPreviewing
                          ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                          : 'bg-slate-900 hover:bg-slate-800 border-white/12 text-slate-200 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>{isPreviewing ? 'Đang Thử' : 'Xem Thử'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSaving || isLive}
                      onClick={() => onPublishBackdrop?.(preset.id)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 transition ${
                        isLive
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 cursor-default'
                          : 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 border-pink-300/50 text-white cursor-pointer shadow'
                      }`}
                    >
                      {isLive ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Đang Bật</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-3.5 h-3.5 shrink-0" />
                          <span>Áp Dụng</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
});

export default AdminBackdropStudioPanel;
