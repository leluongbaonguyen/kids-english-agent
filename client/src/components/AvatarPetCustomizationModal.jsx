import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Check } from 'lucide-react';
import { LAYOUT_MOTIFS_CATALOG, applyLayoutMotifToDocument } from '../constants/layoutMotifsCatalog.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';

export default function AvatarPetCustomizationModal({
  isOpen,
  onClose,
  totalXP = 420,
  addToast
}) {
  const activeMotif = useActiveLayoutMotif();
  const learner = useLearnerIdentity();
  const [selectedMascotId, setSelectedMascotId] = useState(activeMotif.id);
  const [equippedHat, setEquippedHat] = useState('👑 Vương Miện');
  const [dialogueIdx, setDialogueIdx] = useState(0);

  if (!isOpen) return null;

  const chosenMascot = LAYOUT_MOTIFS_CATALOG.find((m) => m.id === selectedMascotId) || activeMotif;

  const hats = [
    { name: '👑 Vương Miện', xpReq: 0, icon: '👑' },
    { name: '🧢 Mũ Lưỡi Trai', xpReq: 100, icon: '🧢' },
    { name: '🎩 Mũ Phù Thủy', xpReq: 300, icon: '🎩' },
    { name: '🎓 Mũ Cử Nhân', xpReq: 500, icon: '🎓' }
  ];

  const petDialogue = [
    `${learner.vocative}! ${chosenMascot.mascotGreeting}`,
    `Xuất sắc lắm ${learner.vocative}! ${chosenMascot.mascotName} rất tự hào về ${learner.callName}! 🌟`,
    `${learner.callNameCap} cùng ${chosenMascot.mascotName} ôn thêm 5 từ vựng mới hôm nay nhé! ✨`,
    `Tích lũy thêm XP để mở khóa phụ kiện hoàng gia cùng ${chosenMascot.mascotName} nha! 🏆`
  ];

  const handleSelectMascot = (m) => {
    setSelectedMascotId(m.id);
    applyLayoutMotifToDocument(m.id, true);
    addToast?.(`✨ Đã đổi linh vật đồng hành sang ${m.mascotEmoji} ${m.mascotName} (${m.name})!`, 'success');
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-slate-950/92 p-2 sm:p-4 overflow-y-auto animate-fadeIn cursor-pointer"
      onClick={onClose}
    >
      <div
        className="viewport-modal-panel relative w-full max-w-4xl max-h-[90vh] overflow-y-auto my-auto rounded-3xl border-2 border-purple-500/50 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-4 sm:p-6 space-y-4 text-white shadow-2xl custom-scrollbar cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ThemeMascotArt motifId={chosenMascot.id} size={50} showGlow />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-black font-heading text-white truncate">
                20 SIÊU LINH VẬT 3D CHÂN THẬT &amp; ĐỒNG HÀNH
              </h2>
              <p className="text-xs text-slate-300">
                Chọn linh vật chân thật siêu dễ thương đồng hành cùng <strong className="text-amber-300">{learner.callNameCap}</strong> trên toàn hệ thống!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-rose-950 border border-rose-500/40 text-rose-300 hover:bg-rose-900 transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ACTIVE MASCOT SPOTLIGHT STAGE */}
        <div className="tb-animated-frame relative p-5 rounded-3xl border border-purple-400/45 bg-gradient-to-r from-purple-950/90 via-slate-950/95 to-pink-950/90 text-center space-y-3.5 shadow-2xl overflow-hidden">
          <div
            onClick={() => setDialogueIdx((prev) => (prev + 1) % petDialogue.length)}
            className="max-w-lg mx-auto p-3 rounded-2xl bg-slate-900/95 border border-purple-400/55 text-xs font-black text-pink-200 shadow-xl cursor-pointer hover:scale-[1.02] transition"
          >
            💬 {chosenMascot.mascotName} nói: "{petDialogue[dialogueIdx]}" <span className="text-[10px] text-slate-400">(Bấm đổi lời)</span>
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <div className="relative">
              <ThemeMascotArt motifId={chosenMascot.id} size={136} showGlow />
              <span className="absolute -top-2 -right-2 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
                {equippedHat.split(' ')[0]}
              </span>
            </div>
            <div className="space-y-0.5">
              <h3 className="text-xl font-black font-heading text-yellow-300 flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{chosenMascot.mascotName}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-pink-200 font-bold">
                  #{String(chosenMascot.number).padStart(2, '0')}
                </span>
              </h3>
              <p className="text-xs text-slate-300">{chosenMascot.name} • {chosenMascot.region}</p>
            </div>
          </div>

          {/* XP PROGRESS BAR */}
          <div className="max-w-md mx-auto space-y-1 font-mono-code text-xs font-bold">
            <div className="flex justify-between text-purple-300">
              <span>Năng lượng tiến hóa của {learner.shortName}:</span>
              <span className="text-yellow-300">{totalXP} / 500 XP</span>
            </div>
            <div className="h-3 w-full bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (totalXP / 500) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 20 REALISTIC 3D MASCOT GALLERY PICKER */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-black uppercase text-amber-300 tracking-wider">
            🐾 Bộ Sưu Tập 20 Siêu Linh Vật Chân Thật 3D (Bấm Để Thử Ngay):
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {LAYOUT_MOTIFS_CATALOG.map((m) => {
              const isSelected = m.id === chosenMascot.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMascot(m)}
                  className={`p-2.5 rounded-2xl border-2 transition text-center flex flex-col items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/15 shadow-lg scale-[1.02]'
                      : 'border-white/10 bg-slate-900/80 hover:border-pink-400/55 hover:bg-slate-800/80'
                  }`}
                >
                  <ThemeMascotArt motifId={m.id} size={64} showGlow={isSelected} />
                  <div className="text-[11px] font-black text-white leading-tight line-clamp-1">
                    {m.mascotName}
                  </div>
                  <div className="text-[9.5px] text-slate-400 line-clamp-1">{m.name}</div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                      <Check className="w-2.5 h-2.5" /> Đang chọn
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* HAT / ITEM UNLOCKS GRID */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-black uppercase text-purple-300 tracking-wider">Phụ Kiện Vinh Danh Đã Mở Khóa:</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {hats.map((h, idx) => {
              const isUnlocked = totalXP >= h.xpReq;
              const isEquipped = equippedHat === h.name;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (isUnlocked) {
                      setEquippedHat(h.name);
                      addToast?.(`👑 Đã trang bị ${h.name} cho ${chosenMascot.mascotName}!`, 'success');
                    } else {
                      addToast?.(`🔒 Cần đạt ${h.xpReq} XP để mở khóa!`, 'warning');
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 transition text-center space-y-1 cursor-pointer ${
                    isEquipped
                      ? 'border-yellow-400 bg-amber-950 text-white font-black scale-[1.02]'
                      : isUnlocked
                        ? 'border-purple-500/50 bg-slate-900 text-slate-200'
                        : 'border-slate-800 bg-slate-950 text-slate-500 opacity-60'
                  }`}
                >
                  <div className="text-3xl">{h.icon}</div>
                  <div className="text-xs font-bold">{h.name}</div>
                  <div className="text-[10px] text-amber-300 font-mono-code">
                    {isUnlocked ? (isEquipped ? '✅ Đang Đeo' : 'Mở Khóa') : `🔒 ${h.xpReq} XP`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
