import { memo, useState, useMemo } from 'react';
import { Check, Eye, RotateCcw, Search, Sparkles, UploadCloud, X } from 'lucide-react';
import {
  DEFAULT_KAWAII_BACKDROP_ID,
  KAWAII_BACKDROP_CATEGORIES,
  getKawaiiBackdropsCatalog,
  resolveKawaiiBackdrop
} from '../constants/kawaiiBackdropsCatalog.js';
import { useUiTheme } from '../services/themeEngine.js';
import { ThemeModeToggle } from './ThemeModeToggle.jsx';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  LAYOUT_MOTIF_CATEGORIES,
  LAYOUT_MOTIFS_CATALOG,
  resolveLayoutMotif,
  getMotifPreviewRibbonUri
} from '../constants/layoutMotifsCatalog.js';
import { KawaiiBackdropMiniPreview } from './KawaiiStaticBackdrop.jsx';
import { ThemeMascotArt } from './ThemeMascotArt.jsx';
import { Mascot50ShowcaseStrip } from './Mascot50GalleryModal.jsx';
import { NewYearThemeTogglePill } from './NewYear2027FestiveLayer.jsx';
import { AdminCursorStudioPanel } from './AdminCursorStudioPanel.jsx';
import { DEFAULT_CUTE_CURSOR_CONFIG } from '../constants/cuteCursorsCatalog.js';
import {
  DEFAULT_BORDER_ANIM_CONFIG,
  BORDER_ANIM_MODES,
  BORDER_ANIM_SPEEDS,
  BORDER_ANIM_THICKNESSES,
  sanitizeBorderAnimConfig
} from '../services/themeBorderEngine.js';
import {
  DEFAULT_CLOUD_GLASS_CONFIG,
  GLASS_LEVEL_OPTIONS,
  CLOUD_VEIN_OPTIONS,
  THEME_BORDER_SYNC_OPTIONS,
  sanitizeCloudGlassConfig
} from '../services/cloudGlassStudioService.js';
import { normalizeSearchText } from '../services/liveSystemConfig.js';

export const AdminBackdropStudioPanel = memo(function AdminBackdropStudioPanel({
  activeBackdropId = DEFAULT_KAWAII_BACKDROP_ID,
  previewBackdropId = '',
  onPreviewBackdrop,
  onPublishBackdrop,
  activeUiThemeMode = 'cosmic',
  onPublishUiThemeMode,
  activeMotifId = DEFAULT_LAYOUT_MOTIF_ID,
  previewMotifId = '',
  onPreviewMotif,
  onPublishMotif,
  borderAnimConfig = DEFAULT_BORDER_ANIM_CONFIG,
  previewBorderCfg = null,
  onPreviewBorderCfg,
  onPublishBorderAnimConfig,
  cloudGlassConfig = DEFAULT_CLOUD_GLASS_CONFIG,
  onPreviewCloudGlass,
  onPublishCloudGlass,
  cursorConfig = DEFAULT_CUTE_CURSOR_CONFIG,
  previewCursorId = '',
  onPreviewCursor,
  onPublishCursorConfig,
  initialMode = 'backdrops',
  isSaving = false
}) {
  const [studioMode, setStudioMode] = useState(initialMode || 'backdrops'); // 'backdrops' | 'motifs' | 'cursors'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [motifCategory, setMotifCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftCloudGlass, setDraftCloudGlass] = useState(() => sanitizeCloudGlassConfig(cloudGlassConfig));
  const { theme: activeUiTheme, isDark } = useUiTheme();

  const liveCloudGlass = useMemo(() => sanitizeCloudGlassConfig(cloudGlassConfig), [cloudGlassConfig]);
  const isCloudGlassDirty = JSON.stringify(draftCloudGlass) !== JSON.stringify(liveCloudGlass);

  const livePreset = useMemo(
    () => resolveKawaiiBackdrop(activeBackdropId, activeUiTheme),
    [activeBackdropId, activeUiTheme]
  );
  const previewPreset = useMemo(
    () => (previewBackdropId ? resolveKawaiiBackdrop(previewBackdropId, activeUiTheme) : null),
    [previewBackdropId, activeUiTheme]
  );
  const liveMotif = useMemo(() => resolveLayoutMotif(activeMotifId), [activeMotifId]);
  const previewMotif = useMemo(
    () => (previewMotifId ? resolveLayoutMotif(previewMotifId) : null),
    [previewMotifId]
  );
  const effectiveBorderCfg = useMemo(
    () => sanitizeBorderAnimConfig(previewBorderCfg || borderAnimConfig),
    [previewBorderCfg, borderAnimConfig]
  );
  const liveBorderCfg = useMemo(
    () => sanitizeBorderAnimConfig(borderAnimConfig),
    [borderAnimConfig]
  );
  const isBorderDirty = JSON.stringify(effectiveBorderCfg) !== JSON.stringify(liveBorderCfg);

  const filteredMotifs = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return LAYOUT_MOTIFS_CATALOG.filter((item) => {
      if (motifCategory !== 'all' && item.category !== motifCategory) return false;
      if (!q) return true;
      return (
        normalizeSearchText(item.name).includes(q) ||
        normalizeSearchText(item.region).includes(q) ||
        normalizeSearchText(item.mascotName).includes(q) ||
        normalizeSearchText(item.subtitle).includes(q) ||
        normalizeSearchText(item.description).includes(q) ||
        String(item.number).padStart(2, '0').includes(q)
      );
    });
  }, [motifCategory, searchQuery]);

  const filteredPresets = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const activeCatalog = getKawaiiBackdropsCatalog(activeUiTheme);
    return activeCatalog.filter((item) => {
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
  }, [selectedCategory, searchQuery, activeUiTheme]);

  return (
    <section
      data-admin-backdrop-studio="true"
      className="space-y-4 text-left"
      aria-label="Studio 50 Siêu Linh Vật 2D Động & Chủ Đề Năm Mới 2027"
    >
      {/* NEW YEAR 2027 SYSTEM THEME & 50 DISTINCT 2D MASCOTS CONTROL BAR (V124) */}
      <div
        data-admin-newyear-mascot50-bar="true"
        className="rounded-3xl border-2 border-amber-300/55 bg-gradient-to-r from-[#3f091b] via-[#260a24] to-[#3f1118] p-4 space-y-3 shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-2">
              <span>🧧✨</span>
              <span>Chủ Đề Năm Mới 2027 Toàn Hệ Thống &amp; 50 Linh Vật 2D Động Khác Biệt</span>
            </h3>
            <p className="text-[11px] text-amber-100/80">
              Đèn lồng chữ Phúc · Cành hoa mai &amp; hoa đào · Pháo hoa 60 FPS · Lì Xì Tri Thức + Đủ 50/50 linh vật có hình dáng &amp; pháp bảo riêng biệt.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NewYearThemeTogglePill />
          </div>
        </div>
        <Mascot50ShowcaseStrip compact />
      </div>

      {/* GLOBAL TRANSLUCENT SILK-FROST • LUMINOUS CLOUD-VEINS • THEME-ADAPTIVE BORDERS STUDIO (V106) */}
      <div
        data-admin-cloud-glass-studio="true"
        className="rounded-3xl border-2 border-cyan-300/45 bg-slate-950/70 p-4 space-y-3 shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <span>☁️✨</span>
              <span>Layout Trong Suốt • Vân Mây Tường Vân • Viền Theo Chủ Đề (Toàn Hệ Thống)</span>
            </h3>
            <p className="text-[11px] text-slate-300">
              Áp dụng mượt 60 FPS không lag lên Header, Sidebar, Mọi Khung Chức Năng, Thẻ &amp; Modal cho toàn bộ 2.000 học viên (không dùng backdrop-filter nặng GPU).
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onPublishCloudGlass?.(draftCloudGlass)}
            className={`px-4 py-2 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer transition ${
              isCloudGlassDirty
                ? 'bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 text-slate-950 border-white shadow-lg'
                : 'bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-100 border-cyan-300/50'
            }`}
          >
            <UploadCloud className="h-3.5 w-3.5" />
            <span>{isCloudGlassDirty ? 'Phát Live Toàn Hệ Thống' : 'Đồng Bộ Mặc Định Live'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
          {/* 1. Độ Trong Suốt Nền Lụa */}
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/12 space-y-2">
            <div className="font-black text-cyan-200">🫧 1. Độ trong suốt lớp Lụa Pha Lê:</div>
            <div className="flex items-center gap-1.5">
              {GLASS_LEVEL_OPTIONS.map((opt) => {
                const active = draftCloudGlass.glassLevel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const next = { ...draftCloudGlass, glassLevel: opt.id };
                      setDraftCloudGlass(next);
                      onPreviewCloudGlass?.(next);
                    }}
                    className={`flex-1 px-2 py-2 rounded-xl text-[11px] font-black border transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-cyan-500/35 to-pink-500/30 border-cyan-300 text-white'
                        : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div>{opt.icon} {opt.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Mức Vân Mây & Viền Chủ Đề */}
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/12 space-y-2">
            <div className="font-black text-pink-200">🌤️ 2. Họa tiết Vân Mây Tường Vân:</div>
            <div className="flex items-center gap-1.5">
              {CLOUD_VEIN_OPTIONS.map((opt) => {
                const active = draftCloudGlass.cloudVeinLevel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const next = { ...draftCloudGlass, cloudVeinLevel: opt.id };
                      setDraftCloudGlass(next);
                      onPreviewCloudGlass?.(next);
                    }}
                    className={`flex-1 px-2 py-2 rounded-xl text-[11px] font-black border transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-pink-500/35 to-purple-500/30 border-pink-300 text-white'
                        : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div>{opt.icon} {opt.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Viền 4 Cạnh Theo Chủ Đề */}
          <div className="lg:col-span-2 p-3 rounded-2xl bg-slate-900/80 border border-white/12 space-y-2">
            <div className="font-black text-amber-200">🎨 3. Đồng bộ Viền 4 Cạnh Theo 20 Chủ Đề Linh Vật:</div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              {THEME_BORDER_SYNC_OPTIONS.map((opt) => {
                const active = draftCloudGlass.themeBorderSync === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const next = { ...draftCloudGlass, themeBorderSync: opt.id };
                      setDraftCloudGlass(next);
                      onPreviewCloudGlass?.(next);
                    }}
                    className={`flex-1 px-3 py-2 rounded-xl text-[11px] font-black border text-left transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-amber-500/35 to-rose-500/30 border-amber-300 text-white'
                        : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div>{opt.icon} {opt.fullLabel}</div>
                    <div className="text-[10px] font-normal text-slate-300 truncate">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Even 3-Tab Visual Studio Switcher: 20 Motifs • 20 Backdrops • 30 Cute Cursors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-2 rounded-2xl bg-slate-900/92 border border-amber-300/35">
        <button
          type="button"
          onClick={() => {
            setStudioMode('motifs');
            setSearchQuery('');
          }}
          className={`arena-tactile-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black border flex items-center justify-center gap-2 cursor-pointer ${
            studioMode === 'motifs'
              ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-slate-950 border-amber-200 shadow-lg'
              : 'bg-slate-950/80 text-slate-200 border-white/15 hover:bg-slate-800'
          }`}
        >
          <span>✨🦊</span>
          <span>20 Linh Vật Huyền Bí &amp; Viền</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setStudioMode('backdrops');
            setSearchQuery('');
          }}
          className={`arena-tactile-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black border flex items-center justify-center gap-2 cursor-pointer ${
            studioMode === 'backdrops'
              ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white border-pink-200 shadow-lg'
              : 'bg-slate-950/80 text-slate-200 border-white/15 hover:bg-slate-800'
          }`}
        >
          <span>{isDark ? '🌌✨' : '☀️🌙'}</span>
          <span>20 Nền Sáng / Tối</span>
        </button>
        <button
          type="button"
          data-admin-cursor-studio-tab="true"
          onClick={() => {
            setStudioMode('cursors');
            setSearchQuery('');
          }}
          className={`arena-tactile-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black border flex items-center justify-center gap-2 cursor-pointer ${
            studioMode === 'cursors'
              ? 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 text-slate-950 border-pink-200 shadow-lg'
              : 'bg-slate-950/80 text-slate-200 border-white/15 hover:bg-slate-800'
          }`}
        >
          <span>🖱️✨</span>
          <span>30 Con Trỏ Chuột Cute</span>
        </button>
      </div>

      {/* MODE A: 20 BESPOKE LAYOUT MOTIFS & MASCOT BORDERS (Rồng Thời Lý • Giáng Sinh • Bắc–Trung–Nam) */}
      {studioMode === 'motifs' && (
        <div className="space-y-4">
          <div className="tb-animated-frame relative rounded-3xl border border-amber-400/40 bg-slate-900/92 p-4 sm:p-5 shadow-xl space-y-4 overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-2xl kawaii-mascot-badge flex items-center justify-center shrink-0">
                  <ThemeMascotArt motifId={(previewMotif || liveMotif).id} size={58} showGlow />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/55 text-amber-200 text-[10px] font-black uppercase tracking-wider">
                      ✨ 20 Siêu Linh Vật Huyền Bí 3D
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-300/45 text-rose-200 text-[10px] font-black">
                      Linh vật: {liveMotif.mascotEmoji} {liveMotif.mascotName}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-white font-heading truncate">
                    {liveMotif.icon} Đang Phát Live: #{String(liveMotif.number).padStart(2, '0')} {liveMotif.name} ({liveMotif.region})
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{liveMotif.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {previewMotif && previewMotif.id !== liveMotif.id && (
                  <>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => onPublishMotif?.(previewMotif.id)}
                      className="arena-tactile-btn px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Áp Dụng Live #{String(previewMotif.number).padStart(2, '0')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewMotif?.('')}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tắt Thử</span>
                    </button>
                  </>
                )}
                {liveMotif.id !== DEFAULT_LAYOUT_MOTIF_ID && (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onPublishMotif?.(DEFAULT_LAYOUT_MOTIF_ID)}
                    className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                    <span>Về #01 Hồ Ly Trăng Bạc</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {LAYOUT_MOTIF_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMotifCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 cursor-pointer transition ${
                      motifCategory === cat.id
                        ? 'bg-gradient-to-r from-amber-500/35 to-rose-500/35 border-amber-300/75 text-white shadow'
                        : 'bg-slate-950/80 border-white/10 text-slate-300 hover:text-white hover:border-amber-300/35'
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
                  placeholder="Tìm Hồ Ly, Tiểu Long, Kỳ Lân, Cú Sao, Bướm..."
                  className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs font-semibold text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            {/* LIVE ANIMATED THEME BORDER & REALISTIC 3D MASCOT ENGINE CONTROL MATRIX (60 FPS GPU) */}
            <div
              data-admin-border-anim-studio="true"
              className="rounded-2xl border border-cyan-400/35 bg-slate-950/90 p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 text-[10px] font-black uppercase">
                      ✨ Viền Động Theo Chủ Đề • 0% Lag GPU
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black">
                      Tự dừng khi ẩn tab / Eco / Chơi game
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Chỉnh kiểu viền động, tốc độ, độ dày và phong cách 20 Linh Vật — phát đồng bộ Live qua Cloudflare SQLite.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {isBorderDirty && (
                    <button
                      type="button"
                      onClick={() => onPreviewBorderCfg?.(null)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-[11px] font-bold cursor-pointer"
                    >
                      Hoàn tác thử
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSaving || !isBorderDirty}
                    onClick={() => onPublishBorderAnimConfig?.(effectiveBorderCfg)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition ${
                      isBorderDirty
                        ? 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 text-slate-950 shadow-lg'
                        : 'bg-slate-800/80 text-slate-400 border border-white/10 cursor-default'
                    }`}
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isBorderDirty ? 'Lưu & Phát Viền Động Live' : '✓ Đã Đồng Bộ Live'}</span>
                  </button>
                </div>
              </div>

              {/* Row 1: 5 Border Modes */}
              <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BORDER_ANIM_MODES.map((bm) => {
                  const active = effectiveBorderCfg.mode === bm.id;
                  return (
                    <button
                      key={bm.id}
                      type="button"
                      onClick={() => onPreviewBorderCfg?.({ ...effectiveBorderCfg, mode: bm.id })}
                      className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-gradient-to-br from-cyan-500/25 via-purple-500/20 to-amber-500/20 border-cyan-300/80 text-white shadow'
                          : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-cyan-400/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black truncate">{bm.icon} {bm.shortLabel}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-cyan-200 font-bold shrink-0">{bm.badge}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-snug">{bm.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Speed + Thickness + Mascot Render Mode */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap bg-slate-900/70 rounded-xl p-2 border border-white/10">
                  <span className="text-[10px] font-black text-amber-300 uppercase mr-1">Tốc độ:</span>
                  {BORDER_ANIM_SPEEDS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => onPreviewBorderCfg?.({ ...effectiveBorderCfg, speed: sp.id })}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-black cursor-pointer transition ${
                        effectiveBorderCfg.speed === sp.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-950 text-slate-300 hover:text-white'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap bg-slate-900/70 rounded-xl p-2 border border-white/10">
                  <span className="text-[10px] font-black text-pink-300 uppercase mr-1">Độ dày:</span>
                  {BORDER_ANIM_THICKNESSES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => onPreviewBorderCfg?.({ ...effectiveBorderCfg, thickness: th.id })}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-black cursor-pointer transition ${
                        effectiveBorderCfg.thickness === th.id
                          ? 'bg-pink-400 text-slate-950'
                          : 'bg-slate-950 text-slate-300 hover:text-white'
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap bg-slate-900/70 rounded-xl p-2 border border-white/10">
                  <span className="text-[10px] font-black text-emerald-300 uppercase mr-1">Linh vật:</span>
                  {[
                    { id: 'realistic_3d', label: '🌟 Huyền Bí 3D Chuẩn' },
                    { id: 'crystal_halo', label: '💎 Hào Quang Pha Lê' }
                  ].map((ms) => (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => onPreviewBorderCfg?.({ ...effectiveBorderCfg, mascotStyle: ms.id })}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-black cursor-pointer transition ${
                        effectiveBorderCfg.mascotStyle === ms.id
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-slate-950 text-slate-300 hover:text-white'
                      }`}
                    >
                      {ms.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {filteredMotifs.map((m) => {
              const isLive = liveMotif.id === m.id;
              const isPreviewing = previewMotif?.id === m.id;
              return (
                <article
                  key={m.id}
                  data-motif-card={m.id}
                  className={`rounded-3xl border-2 overflow-hidden flex flex-col justify-between bg-slate-950/92 transition ${
                    isLive
                      ? 'border-emerald-400/85 ring-1 ring-emerald-400/40 shadow-xl'
                      : isPreviewing
                        ? 'border-amber-300/85 ring-1 ring-amber-300/40 shadow-xl'
                        : 'border-white/15 hover:border-amber-300/60 shadow-lg'
                  }`}
                >
                  <div
                    className="pt-7 px-3.5 pb-3.5 border-b border-white/10 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${m.velvetTop} 0%, ${m.velvetBot} 100%)`,
                      boxShadow: `inset 0 2.5px 0 ${m.borderColor}`
                    }}
                  >
                    {/* Live Rendered Intricate Border Ribbon Preview inside every single card! */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 inset-x-0 h-[26px] pointer-events-none"
                      style={{
                        backgroundImage: getMotifPreviewRibbonUri(m),
                        backgroundSize: '360px 24px',
                        backgroundRepeat: 'repeat-x',
                        backgroundPosition: 'center top'
                      }}
                    />
                    <div className="flex items-center justify-between gap-2 relative z-10">
                      <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/20 text-[10px] font-black text-white">
                        {m.icon} #{String(m.number).padStart(2, '0')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-amber-300/35 text-[9.5px] font-black text-amber-200 truncate">
                        {isLive ? '✓ Đang Live' : isPreviewing ? '👁️ Đang Thử' : m.region}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 relative z-10">
                      <div className="flex items-center gap-2.5">
                        <span className="w-14 h-14 rounded-2xl kawaii-mascot-badge flex items-center justify-center shrink-0">
                          <ThemeMascotArt motifId={m.id} size={52} showGlow={isLive || isPreviewing} />
                        </span>
                        <div>
                          <div className="text-[9.5px] font-bold text-slate-300">Linh Vật Hệ Thống</div>
                          <div className="text-xs font-black text-white leading-tight">{m.mascotName}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {m.swatches.map((hex, idx) => (
                          <span key={idx} className="w-3 h-3 rounded-full border border-white/40" style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-[13px] font-black text-white leading-snug">{m.name}</h3>
                      <p className="text-[10.5px] font-bold text-amber-200/90 leading-snug">{m.subtitle}</p>
                      <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">{m.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onPreviewMotif?.(isPreviewing ? '' : m.id)}
                        className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 text-[11px] font-black cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-300" />
                        <span>{isPreviewing ? 'Tắt Thử' : 'Xem Thử'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSaving || isLive}
                        onClick={() => onPublishMotif?.(m.id)}
                        className={`arena-tactile-btn py-2 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isLive
                            ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 cursor-default'
                            : 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isLive ? 'Đang Live' : 'Phát Live'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE B: 20 STATIC DARK KAWAII BACKDROPS */}
      {studioMode === 'backdrops' && (
      <>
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
                  {isDark ? '🌌 20 Nền Tối Cosmic Cũ' : '☀️ 20 Nền Sáng Dịu Ngọc Trai'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black">
                  ⚡ 0% CPU • 60 FPS • Hỗ Trợ Đổi Sáng/Tối
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white font-heading truncate">
                {livePreset.icon} Đang Phát Live: #{String(livePreset.number).padStart(2, '0')} {livePreset.name}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {livePreset.description} Người dùng có thể bật/tắt 1 chạm giữa <strong>Sáng Dịu Ngọc Trai</strong> và <strong>Nền Tối Cosmic cũ</strong> bất kỳ lúc nào.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <ThemeModeToggle variant="segmented" size="sm" />
            {onPublishUiThemeMode && (
              <button
                type="button"
                disabled={isSaving || activeUiTheme === activeUiThemeMode}
                onClick={() => onPublishUiThemeMode(activeUiTheme)}
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-55 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer transition shadow"
                title="Đặt chế độ nền đang xem (Sáng Dịu hoặc Nền Tối Cosmic) làm mặc định cho khách truy cập mới"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>
                  {activeUiTheme === activeUiThemeMode
                    ? `Mặc định hệ thống: ${activeUiThemeMode === 'cosmic' ? 'Nền Tối' : 'Sáng Dịu'}`
                    : `Đặt ${isDark ? 'Nền Tối' : 'Sáng Dịu'} làm mặc định`}
                </span>
              </button>
            )}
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
                title="Đặt lại nền mặc định #01 Ánh Mai Ngọc Trai"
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
      </>
      )}

      {/* MODE C: 30 KAWAII VECTOR CURSORS SUPER-DETAILED ADMIN STUDIO */}
      {studioMode === 'cursors' && (
        <AdminCursorStudioPanel
          cursorConfig={cursorConfig}
          previewCursorId={previewCursorId}
          onPreviewCursor={onPreviewCursor}
          onPublishCursorConfig={onPublishCursorConfig}
          isSaving={isSaving}
        />
      )}
    </section>
  );
});

export default AdminBackdropStudioPanel;
