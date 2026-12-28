import { useState, useMemo, useEffect } from 'react';
import { X, Sparkles, Search, CheckCircle2, ArrowRight } from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  COSMIC_MASCOTS_50,
  MASCOT_50_REALMS,
  getSavedMascot50Id,
  setSavedMascot50Id,
  subscribeMascot50
} from '../constants/cosmicFairytaleMascots50.js';
import { isNewYearThemeEnabled, subscribeNewYearTheme } from '../services/newYearThemeEngine.js';
import { CosmicMascot2DArt } from './CosmicMascot2DArt.jsx';

const REALM_LABELS = {
  fairytale: 'Cổ Tích',
  cosmic: 'Vũ Trụ',
  elemental: 'Hiện Đại',
  academy: 'Học Viện',
  mythic: 'Thần Thú'
};

// Diverse curated 12-mascot preview slice spanning all 5 realms for instant 1-tap browsing on Home & Mobile!
const FEATURED_PREVIEW_IDS = [
  'astral_moon_fox',
  'crystal_unicorn',
  'sakura_cloud_dragon',
  'milky_way_whale',
  'nebula_jellyfish',
  'saturn_ring_dragon',
  'cyber_volt_cat',
  'frost_crystal_panda',
  'golden_starlight_koi',
  'golden_scholar_owl',
  'jade_celestial_qilin',
  'snow_nine_tails'
];

/**
 * Mascot50ShowcaseStrip — Prominent inline strip on Desktop Home & Mobile App
 * so users immediately see their distinct animated 2D mascots and can open all 50 in 1 tap!
 */
export function Mascot50ShowcaseStrip({ compact = false, addToast }) {
  const [selectedId, setSelectedId] = useState(() => getSavedMascot50Id());
  const [festiveOn, setFestiveOn] = useState(() => isNewYearThemeEnabled());

  useEffect(() => {
    const u1 = subscribeMascot50((m) => m?.id && setSelectedId(m.id));
    const u2 = subscribeNewYearTheme(setFestiveOn);
    return () => {
      u1();
      u2();
    };
  }, []);

  const activeMascot = useMemo(
    () => COSMIC_MASCOTS_50.find((m) => m.id === selectedId) || COSMIC_MASCOTS_50[0],
    [selectedId]
  );

  const previewList = useMemo(() => {
    const base = FEATURED_PREVIEW_IDS
      .map((id) => COSMIC_MASCOTS_50.find((m) => m.id === id))
      .filter(Boolean);
    if (!base.some((m) => m.id === activeMascot.id)) {
      return [activeMascot, ...base.slice(0, 11)];
    }
    return base;
  }, [activeMascot]);

  const handleQuickPick = (m) => {
    setSavedMascot50Id(m.id);
    setSelectedId(m.id);
    addToast?.(`✨ Đã đổi sang #${m.index} ${m.name} — đồng bộ toàn hệ thống!`, 'success');
  };

  return (
    <section
      data-mascot50-showcase-strip="true"
      className={`rounded-2xl border border-amber-300/45 bg-[#1b0b1d]/90 ${compact ? 'p-2.5' : 'p-3.5'} space-y-2.5 shadow-lg`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <CosmicMascot2DArt mascotId={activeMascot.id} size={compact ? 34 : 40} festiveAccent={festiveOn} />
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Kho 50 Linh Vật 2D Động Khác Biệt (50/50)</span>
            </div>
            <div className="text-xs sm:text-[13px] font-black text-white truncate">
              Đang chọn: #{String(activeMascot.index).padStart(2, '0')} {activeMascot.name} · {REALM_LABELS[activeMascot.realm]}
            </div>
          </div>
        </div>

        <button
          type="button"
          data-open-all-50-mascots-btn="true"
          onClick={() => window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'))}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[11px] inline-flex items-center gap-1 cursor-pointer active:scale-95 transition shrink-0 shadow"
        >
          <span>Xem Đủ 50 Linh Vật</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 mobile-chip-rail">
        {previewList.map((m) => {
          const isSelected = m.id === selectedId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleQuickPick(m)}
              className={`shrink-0 ${compact ? 'w-[78px] p-1.5' : 'w-[92px] p-2'} rounded-xl border text-center flex flex-col items-center gap-1 cursor-pointer transition ${
                isSelected
                  ? 'bg-amber-400/20 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                  : 'bg-white/[0.05] border-pink-300/25 hover:border-amber-300/70'
              }`}
              title={`#${m.index} ${m.name} (${m.nameEn}) — ${m.greeting}`}
            >
              <CosmicMascot2DArt mascotId={m.id} size={compact ? 42 : 48} festiveAccent={festiveOn} />
              <span className="text-[9.5px] font-black text-white leading-tight line-clamp-1 w-full">
                {m.name}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'))}
          className={`shrink-0 ${compact ? 'w-[82px] p-2' : 'w-[96px] p-2.5'} rounded-xl border-2 border-dashed border-amber-300/60 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-black text-[10.5px] flex flex-col items-center justify-center gap-1 cursor-pointer transition`}
        >
          <span className="text-lg">✨</span>
          <span>+38 Con Nữa</span>
          <span className="text-[9px] text-amber-100/80">Đủ 50/50</span>
        </button>
      </div>
    </section>
  );
}

/**
 * Mascot50GalleryModal — Full Interactive Showcase & Picker for ALL 50 Distinct Animated 2D Mascots
 */
export function Mascot50GalleryModal({ isOpen, onClose, addToast }) {
  const [selectedId, setSelectedId] = useState(() => getSavedMascot50Id());
  const [festiveOn, setFestiveOn] = useState(() => isNewYearThemeEnabled());
  const [realm, setRealm] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const u1 = subscribeMascot50((m) => m?.id && setSelectedId(m.id));
    const u2 = subscribeNewYearTheme(setFestiveOn);
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COSMIC_MASCOTS_50.filter((m) => {
      if (realm !== 'all' && m.realm !== realm) return false;
      if (!q) return true;
      return `${m.index} ${m.name} ${m.nameEn} ${m.species} ${m.relic} ${m.greeting}`.toLowerCase().includes(q);
    });
  }, [realm, query]);

  if (!isOpen) return null;

  const activeMascot = COSMIC_MASCOTS_50.find((m) => m.id === selectedId) || COSMIC_MASCOTS_50[0];

  const handleChoose = (mascot) => {
    setSavedMascot50Id(mascot.id);
    setSelectedId(mascot.id);
    addToast?.(`✨ Đã chọn linh vật 2D động #${mascot.index} ${mascot.name} — áp dụng toàn hệ thống!`, 'success');
  };

  return (
    <ViewportModalPortal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      dataAttr="data-mascot50-gallery-modal"
    >
      <div className="bg-[#180a1d] border-2 border-amber-300/65 rounded-3xl overflow-hidden text-white shadow-2xl flex flex-col max-h-[90dvh]">
        {/* Header + Active Spotlight */}
        <div className="px-4 py-3.5 sm:px-5 border-b border-amber-300/25 flex items-center justify-between gap-3 bg-gradient-to-r from-[#2c0c24] via-[#1f0a2b] to-[#34111c]">
          <div className="flex items-center gap-3 min-w-0">
            <CosmicMascot2DArt mascotId={activeMascot.id} size={58} festiveAccent={festiveOn} />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3 h-3" />
                <span>50 Linh Vật 2D Siêu Chi Tiết · 50/50 Hình Dáng &amp; Pháp Bảo Riêng</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate">
                #{String(activeMascot.index).padStart(2, '0')} {activeMascot.name} ({activeMascot.nameEn})
              </h2>
              <p className="text-[11px] text-amber-100/90 truncate">{activeMascot.greeting}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-300/45 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Đóng kho 50 linh vật"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & 5 Realms */}
        <div className="px-4 py-3 border-b border-amber-300/20 space-y-2.5 bg-[#13081a]">
          <div className="relative">
            <Search className="w-4 h-4 text-amber-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm trong 50 linh vật (Hồ Ly, Kỳ Lân, Cá Voi, Voi Con, Bạch Tuộc, Khổng Tước, Cửu Vĩ Hồ...)"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#220e2a] border border-amber-300/40 text-xs font-bold text-white placeholder-amber-100/55 focus:outline-none focus:border-amber-300"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 mobile-chip-rail">
            {MASCOT_50_REALMS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRealm(r.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black border shrink-0 cursor-pointer transition ${
                  realm === r.id
                    ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white border-amber-200'
                    : 'bg-white/5 border-amber-300/25 text-amber-100 hover:bg-white/10'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* 50 Animated 2D Mascots Grid */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 custom-scrollbar">
          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {filtered.map((m) => {
              const isSelected = m.id === selectedId;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-mascot50-card={m.id}
                  onClick={() => handleChoose(m)}
                  className={`relative p-2.5 rounded-2xl border text-center flex flex-col items-center gap-1.5 cursor-pointer transition ${
                    isSelected
                      ? 'bg-amber-400/18 border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.4)]'
                      : 'bg-[#210d28] border-amber-300/25 hover:border-amber-300/75 hover:bg-[#2c1232]'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-[9.5px] font-mono font-black text-amber-200/85">
                    #{String(m.index).padStart(2, '0')}
                  </span>
                  <span className="absolute top-1.5 right-2 text-[8.5px] font-black px-1.5 py-0.5 rounded-full bg-white/10 text-amber-200">
                    {isSelected ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 inline" /> : REALM_LABELS[m.realm]}
                  </span>
                  <div className="mt-2">
                    <CosmicMascot2DArt mascotId={m.id} size={70} festiveAccent={festiveOn} />
                  </div>
                  <div className="text-[11.5px] font-black text-white leading-tight line-clamp-1">
                    {m.name}
                  </div>
                  <div className="text-[9.5px] font-semibold text-amber-200/80 leading-tight line-clamp-1">
                    {m.nameEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ViewportModalPortal>
  );
}

export default Mascot50GalleryModal;
