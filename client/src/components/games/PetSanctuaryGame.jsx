import React, { useState, useMemo } from 'react';
import { Volume2, Sparkles, GraduationCap, Utensils, Crown } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, RadialGauge, KawaiiPetAvatar, CelebrationBurst } from './GameStudioHud.jsx';
import {
  PET_EVOLUTIONS,
  PET_ACCESSORIES,
  PET_FOODS,
  PET_HABITATS,
  PET_SPEECH_LINES,
  getPetEvolution,
  getNextUniqueExerciseBatch
} from '../../services/superArenaEngine.js';
import {
  recordArenaSessionResult,
  renameArenaPet,
  buyOrEquipPetAccessory,
  feedPetSpecialFood,
  interactArenaPet,
  setPetHabitat
} from '../../services/superArenaStorage.js';
import { speakWord, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import { playClickSound, playMatchSound, playEmotePopSound } from '../../utils/gameAudio.js';

const petLevelEngine = getGameLevelEngine('pet');

const PET_RULES = [
  { title: '5 Mốc Tiến Hóa XP', detail: 'C1 Trứng (0) → C2 Gà Bông (150) → C3 Cáo Thông Thái (500) → C4 Kỳ Lân (1,200) → C5 Rồng Thần (2,500 XP).' },
  { title: 'Bonus Phụ Kiện Thật', detail: '🎀 Nơ Hồng (+14% vui khi vuốt) • 🕶️ Kính (+2 IQ/câu) • 🎓 Mũ (+4 IQ/câu) • 🎩 Phù Thủy (+15% XP món ăn).' },
  { title: 'Tích Xu & Chăm Sóc', detail: 'Mọi bài tập & game trong Đấu Trường đều thưởng 🪙 Xu. Dùng Xu mua 6 món ăn đặc sản & 6 phụ kiện.' }
];

export default function PetSanctuaryGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => petLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => petLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effPetTier = Math.max(tier, levelCfg.academicTier);
  const pet = arenaState?.pet || {
    name: 'Bông Sao', xp: 0, happiness: 85, hunger: 85, energy: 90, intellect: 10, feeds: 0,
    equippedAccessory: 'none', unlockedAccessories: ['none']
  };
  const coins = arenaState?.coins || 0;
  const evo = getPetEvolution(pet.xp);
  const nextEvo = PET_EVOLUTIONS.find((e) => e.stage === evo.stage + 1) || null;
  const equippedObj = PET_ACCESSORIES.find((a) => a.id === pet.equippedAccessory) || PET_ACCESSORIES[0];

  const [petTab, setPetTab] = useState('train');
  const [nameInput, setNameInput] = useState(pet.name || 'Bông Sao');
  const [speechIdx, setSpeechIdx] = useState(0);
  const [toast, setToast] = useState('');
  const [drill, setDrill] = useState(null);
  const [reactFx, setReactFx] = useState({ id: 0, icon: '💖', mood: 'happy' });
  const [burstKey, setBurstKey] = useState(0);

  const habitat = PET_HABITATS.find((h) => h.id === pet.habitat) || PET_HABITATS[0];
  const line = PET_SPEECH_LINES[speechIdx % PET_SPEECH_LINES.length];
  const mood =
    pet.hunger < 40 ? 'Đói bụng' :
    pet.energy < 35 ? 'Cần nghỉ' :
    pet.happiness >= 90 ? 'Hạnh phúc' : 'Sẵn sàng học';
  const avatarMood =
    reactFx.id > 0 ? reactFx.mood :
    pet.energy < 35 ? 'sleepy' :
    pet.happiness >= 90 ? 'excited' : 'happy';

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleRename = (e) => {
    e.preventDefault();
    const updated = renameArenaPet(nameInput);
    playMatchSound();
    onStateUpdated?.({ state: updated });
    notify(`✓ Đã đổi tên thành "${updated.pet.name}".`);
  };

  const handleInteract = (action) => {
    playEmotePopSound();
    setSpeechIdx((i) => i + 1);
    setReactFx({ id: Date.now(), icon: action === 'rest' ? '💤' : '💖', mood: action === 'rest' ? 'sleepy' : 'excited' });
    const updated = interactArenaPet(action);
    onStateUpdated?.({ state: updated });
    notify(action === 'rest' ? '💤 Nghỉ ngơi hồi +25⚡ Năng lượng.' : '🫧 Vuốt ve thành công (+💖 Hạnh phúc & +8 XP).');
  };

  const handleFeed = (food) => {
    const res = feedPetSpecialFood(food.id);
    if (!res.ok) { notify(`⚠️ ${res.error}`); return; }
    playMatchSound();
    setSpeechIdx((i) => i + 1);
    setReactFx({ id: Date.now(), icon: food.emoji, mood: 'excited' });
    setBurstKey((k) => k + 1);
    onStateUpdated?.({ state: res.state });
    notify(`${food.emoji} ${pet.name} thưởng thức ${food.name}: +${food.xp} XP, +${food.hunger}🍖.`);
  };

  const handleAccessory = (acc) => {
    const res = buyOrEquipPetAccessory(acc.id);
    if (!res.ok) { notify(`⚠️ ${res.error}`); return; }
    playMatchSound();
    setReactFx({ id: Date.now(), icon: '✨', mood: 'proud' });
    if (res.action === 'bought') setBurstKey((k) => k + 1);
    onStateUpdated?.({ state: res.state });
    notify(res.action === 'bought' ? `🎉 Đã mở khóa & đeo ${acc.emoji} ${acc.name}.` : `✓ Đã trang bị ${acc.emoji} ${acc.name}.`);
  };

  const startTrain = (modeId, label) => {
    playClickSound();
    const batch = getNextUniqueExerciseBatch({
      mode: modeId, langFilter, tier: effPetTier, count: levelCfg.questionsPerDrill || 3,
      seenIds: arenaState?.seenByMode?.[modeId] || [], sessionSalt: Date.now() + gameLevel * 19
    });
    setDrill({ mode: modeId, label, exercises: batch });
  };

  if (drill) {
    return (
      <SuperExerciseRunner
        exercises={drill.exercises}
        title={`${evo.emoji} ${drill.label} • Cấp ${gameLevel}/100`}
        subtitle={`Hoàn thành ${drill.exercises.length} câu (${levelCfg.realm.emoji} ${levelCfg.realm.name}) để tăng XP & IQ`}
        tier={effPetTier}
        secondsPerQuestion={levelCfg.questionTimerSec}
        onComplete={(res) => {
          if (res.solved > 0 && res.correct / res.solved >= 0.65) {
            const nextProg = petLevelEngine.completeLevel(gameLevel, res.correct === res.solved ? 3 : 2, res.correct * 50);
            setGameLevel(nextProg.currentLevel);
          }
          const saved = recordArenaSessionResult({
            mode: drill.mode, gameId: 'pet', tier: effPetTier,
            solved: res.solved, correct: res.correct,
            sessionBestStreak: res.bestStreak, exerciseIds: res.exerciseIds,
            bonusCoins: Math.round(res.correct * 8 * levelCfg.xpBonusMult)
          });
          onStateUpdated?.(saved);
        }}
        onCancel={() => setDrill(null)}
      />
    );
  }

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge={`MÔ PHỎNG NUÔI DƯỠNG • CẤP ${evo.stage}/5`}
        badgeCls="bg-pink-500/20 text-pink-200 border-pink-400/40"
        title={`Đền Thú Cưng: ${pet.name}`}
        subtitle={`Hình thái: ${evo.name} • Trạng thái: ${mood} • Đã chăm sóc: ${pet.feeds || 0} lần`}
        objective={nextEvo ? `Mục tiêu tiến hóa: Còn ${Math.max(0, nextEvo.minXp - pet.xp)} XP để tiến hóa lên ${nextEvo.emoji} ${nextEvo.name}` : '👑 Đã đạt hình thái Huyền Thoại Cấp 5 Tối Thượng!'}
        accentGrad="from-pink-950 via-purple-950 to-slate-900"
        stats={[
          { label: 'XP Thú', value: `${pet.xp}`, tone: 'border-pink-400/40 text-pink-200' },
          { label: 'Trí Tuệ', value: `${pet.intellect || 10} IQ`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Tâm Trạng', value: mood, tone: 'border-emerald-400/40 text-emerald-200' },
          { label: 'Ngân Quỹ', value: `${coins.toLocaleString()} 🪙`, tone: 'border-amber-400/40 text-amber-300' }
        ]}
        rules={PET_RULES}
        level100={{
          gameId: 'pet',
          level: gameLevel,
          onSelectLevel: (lv) => setGameLevel(lv)
        }}
        onClose={onClose}
      />

      {toast && (
        <div className="arena-pop-once px-4 py-2 rounded-2xl bg-pink-500/20 border border-pink-400/45 text-xs font-bold text-pink-100">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: Sanctuary Stage + 4 Radial SVG Gauges */}
        <div className={`relative lg:col-span-5 arena-reticle rounded-3xl border ${habitat.ringCls} bg-gradient-to-br ${habitat.bgCls} p-4 sm:p-5 text-center space-y-4 overflow-hidden shadow-2xl`}>
          <CelebrationBurst burstKey={burstKey} />
          {/* 4-Habitat Backdrop Picker */}
          <div className="grid grid-cols-4 gap-1.5">
            {PET_HABITATS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  onStateUpdated?.({ state: setPetHabitat(h.id) });
                }}
                className={`py-1 px-1.5 rounded-xl border text-[10px] font-black cursor-pointer truncate ${
                  habitat.id === h.id ? 'bg-white/20 border-white text-white' : 'bg-slate-950/60 border-white/10 text-slate-300'
                }`}
              >
                {h.emoji} {h.name}
              </button>
            ))}
          </div>

          {/* Bilingual Dialogue Box */}
          <div className="rounded-2xl bg-slate-950/85 border border-pink-300/30 p-3 text-left text-xs space-y-1">
            <div className="font-bold text-cyan-200 flex items-center justify-between gap-2">
              <span>🇬🇧 {line.en}</span>
              <button type="button" onClick={() => speakWord(line.en, { rate: 0.95 })} className="p-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 cursor-pointer" title="Nghe Tiếng Anh">
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="font-bold text-rose-200 flex items-center justify-between gap-2">
              <span>🇨🇳 {line.zh}</span>
              <button type="button" onClick={() => speakChineseWord(line.zh.split('(')[0], '', { rate: 0.95 })} className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 cursor-pointer" title="Nghe Tiếng Trung">
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[11px] text-amber-200/90 italic">→ {line.vi}</div>
          </div>

          {/* Pedestal Avatar (Illustrated Kawaii SVG Mascot!) */}
          <div className="relative py-2 flex flex-col items-center">
            {reactFx.id > 0 && (
              <span key={reactFx.id} aria-hidden="true" className="arena-float-once text-2xl z-20">
                {reactFx.icon}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleInteract('play')}
              title="Bấm để vuốt ve thú cưng"
              className={`relative w-40 h-40 rounded-full bg-gradient-to-br ${evo.aura} p-[2.5px] shadow-2xl cursor-pointer hover:scale-105 active:scale-95 transition-transform touch-manipulation`}
            >
              <div className="w-full h-full rounded-full bg-[#120d26]/95 flex items-center justify-center">
                <KawaiiPetAvatar
                  stage={evo.stage}
                  accessory={equippedObj.id}
                  mood={avatarMood}
                  size={122}
                  reactKey={reactFx.id}
                />
              </div>
            </button>
            <div className={`arena-pedestal-3d w-36 h-3.5 border -mt-1.5 ${habitat.pedestalCls}`} aria-hidden="true" />
            <div className="mt-2.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-amber-200">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">Bonus: {equippedObj.emoji} {equippedObj.bonus}</span>
            </div>
          </div>

          {/* 4 SVG Radial Gauges (2×2 on tiny phones, 4×1 on sm+) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2 pt-1">
            <RadialGauge value={pet.hunger ?? 85} max={100} size={62} stroke={5.5} color="#fb923c" centerText={`${pet.hunger ?? 85}%`} subText="No Bụng" />
            <RadialGauge value={pet.happiness ?? 85} max={100} size={62} stroke={5.5} color="#f472b6" centerText={`${pet.happiness ?? 85}%`} subText="Hạnh Phúc" />
            <RadialGauge value={pet.energy ?? 90} max={100} size={62} stroke={5.5} color="#38bdf8" centerText={`${pet.energy ?? 90}%`} subText="Năng Lượng" />
            <RadialGauge value={evo.pct} max={100} size={62} stroke={5.5} color="#a78bfa" centerText={`${evo.pct}%`} subText="Tiến Hóa" />
          </div>

          {/* 5-Stage Connected Evolution Track */}
          <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-3">
            <div className="grid grid-cols-5 gap-1">
              {PET_EVOLUTIONS.map((e) => {
                const reached = evo.stage >= e.stage;
                return (
                  <div key={e.stage} className={`rounded-xl py-1.5 px-1 border text-center ${reached ? 'bg-pink-500/20 border-pink-400/50 text-white' : 'bg-white/5 border-white/10 text-slate-500'}`}>
                    <div className="text-lg">{e.emoji}</div>
                    <div className="text-[9.5px] font-black">C{e.stage}</div>
                    <div className="text-[8.5px] opacity-80">{e.minXp}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button type="button" data-sparkle-click="true" onClick={() => handleInteract('play')} className="arena-tactile-btn arena-btn-3d flex-1 py-2 rounded-xl bg-pink-600/30 border border-pink-400/45 text-xs font-black cursor-pointer">🫧 Vuốt Ve</button>
            <button type="button" data-sparkle-click="true" onClick={() => handleInteract('rest')} className="arena-tactile-btn arena-btn-3d flex-1 py-2 rounded-xl bg-indigo-600/30 border border-indigo-400/45 text-xs font-black cursor-pointer">💤 Nghỉ Ngơi</button>
          </div>
          <form onSubmit={handleRename} className="flex gap-2">
            <input type="text" value={nameInput} maxLength={24} onChange={(e) => setNameInput(e.target.value)} className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/20 text-xs font-bold text-white" />
            <button type="submit" data-sparkle-click="true" className="arena-tactile-btn arena-btn-3d px-3.5 py-1.5 rounded-xl bg-pink-500 text-xs font-black cursor-pointer">Đổi tên</button>
          </form>
        </div>

        {/* RIGHT: 3 Studio Tabs */}
        <div className="lg:col-span-7 arena-panel rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 pb-3 border-b border-white/10">
            {[
              { id: 'train', icon: GraduationCap, label: 'Huấn Luyện (XP & Xu)', short: 'Huấn Luyện' },
              { id: 'food', icon: Utensils, label: 'Quầy Ăn Đặc Sản (6)', short: 'Quầy Ăn' },
              { id: 'wardrobe', icon: Crown, label: 'Tủ Phụ Kiện (6)', short: 'Phụ Kiện' }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPetTab(t.id)}
                  className={`arena-tactile-btn inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[38px] px-2 sm:px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer ${
                    petTab === t.id ? 'bg-gradient-to-r from-pink-500 to-purple-600 border-pink-300 text-white' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden truncate">{t.short}</span>
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          {petTab === 'train' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { mode: 'mcq', emoji: '🎯', title: 'Trắc Nghiệm Phản Xạ', meta: '3 câu • +XP & +Xu', desc: 'Rèn tốc độ chọn nghĩa & điền khuyết câu', grad: 'from-cyan-500 to-blue-600' },
                { mode: 'scramble', emoji: '🧩', title: 'Xưởng Ghép Câu Chuẩn', meta: '3 câu • +Trí Tuệ IQ', desc: 'Lắp ráp cụm từ Anh–Trung đúng ngữ pháp', grad: 'from-fuchsia-500 to-purple-600' },
                {
                  mode: 'write_hanzi',
                  emoji: '✍️',
                  title: langFilter === 'en' ? 'Lớp Đánh Vần Từ EN' : langFilter === 'zh' ? 'Lớp Thư Pháp 米字格' : 'Lớp Viết & Đánh Vần',
                  meta: '3 câu • Thưởng cao',
                  desc: langFilter === 'en' ? 'Luyện viết tay & đánh vần Tiếng Anh chuẩn IPA' : 'Luyện viết Hán tự & đánh vần Tiếng Anh',
                  grad: 'from-amber-500 to-rose-600'
                },
                { mode: 'image_guess', emoji: '🖼️', title: 'Đoán Hình 3D Siêu Cute', meta: '3 câu • +Hạnh Phúc', desc: 'Quan sát hình minh họa 3D đoán đúng từ', grad: 'from-pink-500 to-amber-500' }
              ].map((c) => (
                <button
                  key={c.mode}
                  type="button"
                  data-3d-tilt="true"
                  onClick={() => startTrain(c.mode, c.title)}
                  className="arena-tactile-btn arena-card-3d rounded-2xl border border-white/15 bg-slate-950/75 hover:border-pink-300/60 p-4 text-left space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.grad} flex items-center justify-center text-2xl shadow`}>{c.emoji}</span>
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black text-amber-200">{c.meta}</span>
                  </div>
                  <div className="font-black text-sm text-white">{c.title}</div>
                  <div className="text-[11px] text-slate-300">{c.desc}</div>
                </button>
              ))}
            </div>
          )}

          {petTab === 'food' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PET_FOODS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  data-3d-tilt="true"
                  onClick={() => handleFeed(f)}
                  className="arena-tactile-btn arena-card-3d rounded-2xl border border-white/15 bg-slate-950/80 hover:border-amber-400/60 p-3.5 text-center space-y-1.5 cursor-pointer"
                >
                  <div className="text-4xl">{f.emoji}</div>
                  <div className="font-black text-xs text-white">{f.name}</div>
                  <div className="text-[10px] text-emerald-300 font-bold">+{f.xp} XP • +{f.hunger}🍖 • +{f.happy}💖</div>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-black">🪙 {f.price} xu</div>
                </button>
              ))}
            </div>
          )}

          {petTab === 'wardrobe' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PET_ACCESSORIES.map((acc) => {
                const owned = (pet.unlockedAccessories || ['none']).includes(acc.id);
                const equipped = pet.equippedAccessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    data-3d-tilt="true"
                    onClick={() => handleAccessory(acc)}
                    className={`arena-tactile-btn arena-card-3d rounded-2xl border-2 p-3.5 text-center space-y-1.5 cursor-pointer ${
                      equipped ? 'bg-pink-500/25 border-pink-300 text-white' : owned ? 'bg-slate-950/80 border-emerald-400/45' : 'bg-slate-950/80 border-white/15 hover:border-amber-400/55'
                    }`}
                  >
                    <div className="text-4xl">{acc.emoji}</div>
                    <div className="font-black text-xs">{acc.name}</div>
                    <div className="text-[10px] text-cyan-200">{acc.bonus}</div>
                    <div className="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-white/15">
                      {equipped ? '✓ Đang đeo' : owned ? 'Đeo ngay' : `🪙 ${acc.price} xu`}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
