import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Check, Search } from 'lucide-react';
import {
  COSMIC_MASCOTS_50,
  MASCOT_50_REALMS,
  getSavedMascot50Id,
  setSavedMascot50Id,
  resolveCosmicMascot50
} from '../constants/cosmicFairytaleMascots50.js';
import { isNewYearThemeEnabled } from '../services/newYearThemeEngine.js';
import { CosmicMascot2DArt } from './CosmicMascot2DArt.jsx';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';

export default function AvatarPetCustomizationModal({
  isOpen,
  onClose,
  totalXP = 420,
  addToast
}) {
  const learner = useLearnerIdentity();
  const [selectedMascotId, setSelectedMascotId] = useState(() => getSavedMascot50Id());
  const [realmFilter, setRealmFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [equippedHat, setEquippedHat] = useState('🧧 Mũ Lân 2027');
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const festiveOn = isNewYearThemeEnabled();

  const filteredMascots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COSMIC_MASCOTS_50.filter((m) => {
      if (realmFilter !== 'all' && m.realm !== realmFilter) return false;
      if (!q) return true;
      return `${m.index} ${m.name} ${m.nameEn} ${m.species} ${m.greeting}`.toLowerCase().includes(q);
    });
  }, [realmFilter, searchQuery]);

  if (!isOpen) return null;

  const chosenMascot = resolveCosmicMascot50(selectedMascotId);

  const hats = [
    { name: '🧧 Mũ Lân 2027', xpReq: 0, icon: '🧧' },
    { name: '👑 Vương Miện', xpReq: 0, icon: '👑' },
    { name: '🎩 Mũ Phù Thủy', xpReq: 200, icon: '🎩' },
    { name: '🎓 Mũ Cử Nhân', xpReq: 500, icon: '🎓' }
  ];

  const petDialogue = [
    `${learner.vocative}! ${chosenMascot.greeting}`,
    `Chúc mừng Năm Mới 2027 ${learner.vocative}! ${chosenMascot.name} sẽ đồng hành cùng ${learner.callName} đạt điểm 10! 🎆`,
    `${learner.callNameCap} cùng ${chosenMascot.name} ôn thêm 5 từ vựng song ngữ hôm nay nhé! ✨`,
    `Tích lũy thêm XP để mở khóa phụ kiện hoàng gia cùng ${chosenMascot.name} nha! 🏆`
  ];

  const handleSelectMascot = (m) => {
    setSelectedMascotId(m.id);
    setSavedMascot50Id(m.id);
    addToast?.(`✨ Đã đổi linh vật đồng hành sang #${m.index} ${m.name} (${m.nameEn})!`, 'success');
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-slate-950/92 p-2 sm:p-4 overflow-y-auto animate-fadeIn cursor-pointer"
      onClick={onClose}
    >
      <div
        data-avatar-50-mascots-modal="true"
        className="viewport-modal-panel relative w-full max-w-5xl max-h-[92vh] overflow-y-auto my-auto rounded-3xl border-2 border-amber-400/55 bg-gradient-to-b from-[#230b1f] via-[#15091f] to-[#1e0a1a] p-4 sm:p-6 space-y-4 text-white shadow-2xl custom-scrollbar cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-amber-300/25 pb-3 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CosmicMascot2DArt mascotId={chosenMascot.id} size={54} festiveAccent={festiveOn} />
            <div className="min-w-0">
              <h2 className="text-base sm:text-2xl font-black font-heading text-amber-200 truncate">
                ✨ 50 SIÊU LINH VẬT 2D ĐỘNG KHÁC BIỆT &amp; ĐỒNG HÀNH
              </h2>
              <p className="text-xs text-amber-100/80">
                50 hình dáng, pháp bảo &amp; hiệu ứng hoàn toàn khác nhau — áp dụng tức thì cho <strong className="text-amber-300">{learner.callNameCap}</strong>!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-rose-950 border border-rose-500/45 text-rose-200 hover:bg-rose-900 transition cursor-pointer shrink-0"
            aria-label="Đóng cửa sổ linh vật"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ACTIVE MASCOT SPOTLIGHT STAGE */}
        <div className="relative p-4 sm:p-5 rounded-3xl border border-amber-300/45 bg-gradient-to-r from-[#340d22] via-[#1b0b28] to-[#34111b] text-center space-y-3 shadow-2xl overflow-hidden">
          <div
            onClick={() => setDialogueIdx((prev) => (prev + 1) % petDialogue.length)}
            className="max-w-xl mx-auto p-3 rounded-2xl bg-slate-950/90 border border-amber-300/50 text-xs font-black text-amber-100 shadow-xl cursor-pointer hover:scale-[1.01] transition"
          >
            💬 {chosenMascot.name} nói: "{petDialogue[dialogueIdx]}" <span className="text-[10px] text-amber-300/75">(Bấm đổi lời)</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <CosmicMascot2DArt mascotId={chosenMascot.id} size={138} festiveAccent={festiveOn} />
              <span className="absolute -top-1 -right-2 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
                {equippedHat.split(' ')[0]}
              </span>
            </div>
            <div className="space-y-0.5">
              <h3 className="text-lg sm:text-xl font-black font-heading text-amber-300 flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{chosenMascot.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-pink-200 font-bold">
                  #{String(chosenMascot.index).padStart(2, '0')}/50
                </span>
              </h3>
              <p className="text-xs text-amber-100/80">{chosenMascot.nameEn}</p>
            </div>
          </div>

          {/* Accessories & XP */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {hats.map((h) => {
              const unlocked = totalXP >= h.xpReq;
              return (
                <button
                  key={h.name}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setEquippedHat(h.name)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                    equippedHat === h.name
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : unlocked
                        ? 'bg-white/10 text-amber-100 border-amber-300/35 hover:bg-white/20'
                        : 'bg-slate-900/60 text-slate-500 border-slate-700 cursor-not-allowed'
                  }`}
                >
                  {h.name} {!unlocked && `(${h.xpReq} XP)`}
                </button>
              );
            })}
          </div>
        </div>

        {/* SEARCH + 5 REALMS FILTER */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-amber-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm trong đủ 50 linh vật 2D động..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/90 border border-amber-300/35 text-xs font-bold text-white placeholder-amber-100/50 focus:outline-none focus:border-amber-300"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 mobile-chip-rail">
            {MASCOT_50_REALMS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRealmFilter(r.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black border shrink-0 cursor-pointer transition ${
                  realmFilter === r.id
                    ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white border-amber-200'
                    : 'bg-white/5 border-amber-300/25 text-amber-100 hover:bg-white/10'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* ALL 50 DISTINCT 2D ANIMATED MASCOTS GRID */}
        <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {filteredMascots.map((m) => {
            const active = m.id === chosenMascot.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMascot(m)}
                className={`relative p-2.5 rounded-2xl border text-center flex flex-col items-center gap-1.5 cursor-pointer transition ${
                  active
                    ? 'bg-amber-400/20 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                    : 'bg-[#220e28] border-amber-300/25 hover:border-amber-300/70 hover:bg-[#2d1332]'
                }`}
              >
                <span className="absolute top-1.5 left-2 text-[9.5px] font-mono font-black text-amber-200/80">
                  #{String(m.index).padStart(2, '0')}
                </span>
                {active && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <div className="mt-1.5">
                  <CosmicMascot2DArt mascotId={m.id} size={66} festiveAccent={festiveOn} />
                </div>
                <div className="text-[11px] font-black text-white leading-tight line-clamp-1">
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
    </div>,
    document.body
  );
}
