import { useState, useMemo } from 'react';
import { X, Sparkles, Search, CheckCircle2 } from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  COSMIC_MASCOTS_50,
  MASCOT_50_REALMS,
  getSavedMascot50Id,
  setSavedMascot50Id
} from '../constants/cosmicFairytaleMascots50.js';
import { CosmicMascot2DArt } from './CosmicMascot2DArt.jsx';

/**
 * Mascot50GalleryModal — Interactive Picker for ALL 50 Animated 2D Fairytale & Cosmic-Mystical Mascots
 * Applies instantaneously across Header, Home, Mobile App, Profile, Exam Hall & Learning Cards!
 */
export function Mascot50GalleryModal({ isOpen, onClose, addToast }) {
  const [selectedId, setSelectedId] = useState(() => getSavedMascot50Id());
  const [realm, setRealm] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COSMIC_MASCOTS_50.filter((m) => {
      if (realm !== 'all' && m.realm !== realm) return false;
      if (!q) return true;
      return `${m.index} ${m.name} ${m.nameEn} ${m.greeting}`.toLowerCase().includes(q);
    });
  }, [realm, query]);

  if (!isOpen) return null;

  const activeMascot = COSMIC_MASCOTS_50.find((m) => m.id === selectedId) || COSMIC_MASCOTS_50[0];

  const handleChoose = (mascot) => {
    setSavedMascot50Id(mascot.id);
    setSelectedId(mascot.id);
    addToast?.(`✨ Đã chọn linh vật 2D động: ${mascot.name} — áp dụng toàn hệ thống!`, 'success');
  };

  return (
    <ViewportModalPortal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      dataAttr="data-mascot50-gallery-modal"
    >
      <div className="bg-[#150d2d] border-2 border-pink-400/55 rounded-3xl overflow-hidden text-white shadow-2xl flex flex-col max-h-[88dvh]">
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-5 border-b border-pink-300/25 flex items-center justify-between gap-3 bg-gradient-to-r from-[#241246] via-[#1c0f38] to-[#2e1348]">
          <div className="flex items-center gap-3 min-w-0">
            <CosmicMascot2DArt mascotId={activeMascot.id} size={46} />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-pink-300">
                <Sparkles className="w-3 h-3" />
                <span>50 Linh Vật 2D Động · Cổ Tích &amp; Vũ Trụ Huyền Bí</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate">
                Đang đồng hành: #{activeMascot.index} {activeMascot.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Đóng kho 50 linh vật"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & 5 Realms */}
        <div className="px-4 py-3 border-b border-pink-300/20 space-y-2.5 bg-[#120b26]">
          <div className="relative">
            <Search className="w-4 h-4 text-pink-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm trong 50 linh vật (Hồ Ly, Kỳ Lân, Cá Voi Ngân Hà, Rồng Sao Thổ...)"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1c1238] border border-pink-300/35 text-xs font-bold text-white placeholder-pink-200/60 focus:outline-none focus:border-pink-400"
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
                    ? 'rose-btn-primary border-pink-200'
                    : 'bg-white/5 border-pink-300/25 text-pink-100 hover:bg-white/10'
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
                      ? 'bg-pink-500/22 border-pink-300 shadow-[0_0_18px_rgba(244,114,182,0.38)]'
                      : 'bg-[#1c1236] border-pink-300/25 hover:border-pink-300/70 hover:bg-[#241645]'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-[9.5px] font-mono font-black text-pink-200/80">
                    #{String(m.index).padStart(2, '0')}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 absolute top-1.5 right-1.5" />
                  )}
                  <CosmicMascot2DArt mascotId={m.id} size={62} />
                  <div className="text-[11.5px] font-black text-white leading-tight line-clamp-1">
                    {m.name}
                  </div>
                  <div className="text-[9.5px] font-semibold text-pink-200/80 leading-tight line-clamp-1">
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
