import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, ShoppingBag, CloudSun, Droplets } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, SegmentedBar, CelebrationBurst } from './GameStudioHud.jsx';
import {
  GARDEN_SPECIES,
  GARDEN_WEATHERS,
  getNextUniqueExerciseBatch
} from '../../services/superArenaEngine.js';
import {
  plantGardenSeed,
  plantAllEmptyGardenPlots,
  harvestGardenPlot,
  harvestAllReadyGardenPlots,
  useGardenFertilizer,
  useGardenWaterDrop,
  buyGardenFertilizer,
  recordArenaSessionResult
} from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import { playClickSound, playMatchSound, playVictorySound } from '../../utils/gameAudio.js';

const gardenLevelEngine = getGameLevelEngine('garden');

const GARDEN_RULES = [
  { title: 'Chu kỳ sinh trưởng 4 đốt', detail: 'Gieo hạt (1/4) → Giải 3 câu đạt ≥70% (2/3 đúng) để tưới lên 2/4, 3/4, 4/4 → Chín rộ bấm thu hoạch nhận XP + ⭐ + 🪙!' },
  { title: 'Hệ số Thời Tiết Động', detail: 'Thời tiết luân phiên mỗi 30 phút: ☀️ Nắng (XP ×1.2) • 🌧️ Mưa (XP ×1.1, Sao ×1.1) • 🌈 Cầu Vồng (XP ×1.15, Sao ×1.5).' },
  { title: 'Sâu Lười & Phân Bón', detail: 'Bấm ô có 🐛 giải 1 câu nhanh để đuổi sâu nhận thưởng. Dùng ✨ Phân Bón Ánh Sao tăng vọt +2 đốt ngay lập tức!' }
];

function plotCode(idx) {
  const row = String.fromCharCode(65 + Math.floor(idx / 4));
  const col = (idx % 4) + 1;
  return `${row}${col}`;
}

export default function KnowledgeGardenGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => gardenLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => gardenLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effGardenTier = Math.max(tier, levelCfg.academicTier);
  const plots = arenaState?.garden?.plots || [];
  const harvestBySpecies = arenaState?.garden?.harvestBySpecies || {};
  const fertilizers = arenaState?.garden?.fertilizers || 0;
  const waterDrops = arenaState?.garden?.waterDrops || 0;
  const coins = arenaState?.coins || 0;

  const [nowMinuteTick, setNowMinuteTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMinuteTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const cycleMs = 1000 * 60 * 30;
  const weather = useMemo(() => {
    const idx = Math.floor(nowMinuteTick / cycleMs) % GARDEN_WEATHERS.length;
    return GARDEN_WEATHERS[idx];
  }, [nowMinuteTick, cycleMs]);
  const minsLeftWeather = Math.max(1, Math.ceil((cycleMs - (nowMinuteTick % cycleMs)) / 60000));

  const [selectedSeed, setSelectedSeed] = useState('mcq');
  const [fertMode, setFertMode] = useState(false);
  const [waterMode, setWaterMode] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [bugPlotIdx, setBugPlotIdx] = useState(() => plots.findIndex((p) => p.growth >= 1 && p.growth <= 3));
  const [activeDrill, setActiveDrill] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handlePlotClick = (plot, idx) => {
    playClickSound();
    if (bugPlotIdx === idx && plot.growth > 0 && plot.growth < 4) {
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq', langFilter, tier, count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [], sessionSalt: Date.now() + idx * 17
      });
      setActiveDrill({ plotIndex: idx, mode: 'mcq', isBug: true, exercises: batch });
      return;
    }

    if (waterMode && plot.growth > 0 && plot.growth < 4) {
      const res = useGardenWaterDrop(idx);
      setWaterMode(false);
      if (res.ok) { playMatchSound(); setBurstKey((k) => k + 1); onStateUpdated?.({ state: res.state }); notify(`💧 Tưới Giọt Sương vào ô ${plotCode(idx)}! Cây lớn ngay +1 đốt!`); }
      else notify(`⚠️ ${res.error}`);
      return;
    }

    if (fertMode && plot.growth > 0 && plot.growth < 4) {
      const res = useGardenFertilizer(idx);
      setFertMode(false);
      if (res.ok) { playMatchSound(); setBurstKey((k) => k + 1); onStateUpdated?.({ state: res.state }); notify(`✨ Rắc Phân Bón vào ô ${plotCode(idx)}! Cây tăng vọt +2 đốt!`); }
      else notify(`⚠️ ${res.error}`);
      return;
    }

    if (plot.growth === 0) {
      const sp = GARDEN_SPECIES[selectedSeed] || GARDEN_SPECIES.mcq;
      onStateUpdated?.({ state: plantGardenSeed(idx, sp.id, sp.shortName) });
      notify(`🌱 Đã gieo ${sp.name} (${sp.rarity}) tại ô ${plotCode(idx)}.`);
      return;
    }

    if (plot.growth >= 4) {
      playVictorySound();
      const res = harvestGardenPlot(idx, { xpMult: weather.xpMult, starMult: weather.starMult });
      if (res.harvested) {
        setBurstKey((k) => k + 1);
        onStateUpdated?.({ state: res.state });
        notify(`🎉 Thu hoạch ${res.species.name} (${plotCode(idx)}): +${res.bonusXp} XP, +${res.bonusStars} ⭐, +${res.bonusCoins} 🪙!`);
      }
      return;
    }

    const modeId = plot.seedType && GARDEN_SPECIES[plot.seedType] ? plot.seedType : 'mcq';
    const batch = getNextUniqueExerciseBatch({
      mode: modeId, langFilter, tier: effGardenTier, count: levelCfg.questionsPerWater || 3,
      seenIds: arenaState?.seenByMode?.[modeId] || [], sessionSalt: Date.now() + idx * 59 + gameLevel * 11
    });
    setActiveDrill({ plotIndex: idx, mode: modeId, isBug: false, exercises: batch });
  };

  if (activeDrill) {
    return (
      <SuperExerciseRunner
        exercises={activeDrill.exercises}
        title={activeDrill.isBug ? `🐛 Bắt Sâu Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100` : `💧 Tưới Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100`}
        subtitle={activeDrill.isBug ? 'Giải đúng 1 câu để đuổi sâu & nhận thưởng' : `Đạt ≥ 70% (${levelCfg.realm.emoji} ${levelCfg.realm.name}) để cây lớn +1 đốt`}
        tier={effGardenTier}
        secondsPerQuestion={levelCfg.questionTimerSec}
        singleQuestionMode={activeDrill.isBug}
        onComplete={(res) => {
          const squashedBug = activeDrill.isBug && res.correct > 0;
          if (squashedBug) { setBugPlotIdx(-1); setBurstKey((k) => k + 1); notify('✓ Đã đuổi sạch Sâu Lười! (+25 🪙 thưởng)'); }
          if (res.solved > 0 && res.correct / res.solved >= 0.65) {
            const nextProg = gardenLevelEngine.completeLevel(gameLevel, res.correct === res.solved ? 3 : 2, res.correct * 40);
            setGameLevel(nextProg.currentLevel);
          }
          const saved = recordArenaSessionResult({
            mode: activeDrill.mode, gameId: 'garden', tier: effGardenTier,
            solved: res.solved, correct: res.correct, sessionBestStreak: res.bestStreak,
            exerciseIds: res.exerciseIds, gardenPlotIndex: activeDrill.isBug ? null : activeDrill.plotIndex,
            bonusCoins: Math.round((squashedBug ? 25 : 8) * levelCfg.harvestMult)
          });
          onStateUpdated?.(saved);
          if (activeDrill.isBug) setActiveDrill(null);
        }}
        onCancel={() => setActiveDrill(null)}
      />
    );
  }

  const speciesList = Object.values(GARDEN_SPECIES);
  const discoveredCount = speciesList.filter((s) => (harvestBySpecies[s.id] || 0) > 0).length;
  const activeSeedObj = GARDEN_SPECIES[selectedSeed] || GARDEN_SPECIES.mcq;
  const readyCount = plots.filter((p) => p.growth >= 4).length;
  const emptyCount = plots.filter((p) => p.growth === 0).length;
  const skyGrad =
    weather.id === 'rainbow' ? 'from-pink-950/60 via-indigo-950/75 to-emerald-950/80' :
      weather.id === 'rain' ? 'from-sky-950/75 via-slate-900/90 to-teal-950/80' :
        'from-amber-950/50 via-emerald-950/75 to-slate-950/90';

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="QUẢN LÝ NÔNG TRẠI • 12 LUỐNG"
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
        title="Trạm Sinh Học: Trồng Cây Kiến Thức"
        subtitle={`Thời tiết: ${weather.emoji} ${weather.label} (${weather.bonusText}) • Sẵn sàng thu hoạch: ${readyCount} ô`}
        objective={`Hạt đang chọn: ${activeSeedObj.name} → Dự kiến thu hoạch lúc này: +${Math.round(activeSeedObj.xpReward * weather.xpMult)} XP • +${Math.round(activeSeedObj.starReward * weather.starMult)} ⭐ • +${activeSeedObj.coinReward} 🪙`}
        accentGrad="from-emerald-950 via-teal-950 to-slate-900"
        stats={[
          { label: 'Đã thu hoạch', value: `${arenaState?.garden?.harvestedTrees || 0} cây`, tone: 'border-emerald-400/40 text-emerald-200' },
          { label: 'Sổ thực vật', value: `${discoveredCount} / 6`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Phân bón', value: `✨ ×${fertilizers}`, tone: 'border-amber-400/40 text-amber-200' },
          { label: 'Xu', value: `${coins} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' }
        ]}
        rules={GARDEN_RULES}
        level100={{
          gameId: 'garden',
          level: gameLevel,
          onSelectLevel: (lv) => setGameLevel(lv)
        }}
        onClose={onClose}
      />

      {/* Weather Telemetry + Fertilizer Toolbar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 arena-panel rounded-2xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black text-emerald-300 inline-flex items-center gap-1 mr-1">
            <CloudSun className="w-4 h-4" /> THỜI TIẾT (đổi sau ~{minsLeftWeather}p):
          </span>
          {GARDEN_WEATHERS.map((w) => (
            <div
              key={w.id}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold ${w.id === weather.id
                ? 'bg-emerald-500/25 border-emerald-300 text-white'
                : 'bg-slate-950/60 border-white/10 text-slate-400 opacity-65'
                }`}
            >
              {w.emoji} {w.label} <span className="text-[10px] text-amber-200">(XP×{w.xpMult} ⭐×{w.starMult})</span>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 arena-panel rounded-2xl p-3 grid grid-cols-2 sm:flex sm:flex-wrap items-center sm:justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={waterDrops <= 0}
            data-sparkle-click="true"
            onClick={() => { setWaterMode((m) => !m); setFertMode(false); }}
            className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer disabled:opacity-35 ${
              waterMode ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/25 border-cyan-400/45 text-cyan-100'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>{waterMode ? 'Chọn cây tưới...' : `Sương +1 (×${waterDrops})`}</span>
          </button>
          <button
            type="button"
            disabled={fertilizers <= 0}
            data-sparkle-click="true"
            onClick={() => { setFertMode((m) => !m); setWaterMode(false); }}
            className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer disabled:opacity-35 ${
              fertMode ? 'bg-amber-400 text-slate-950 border-white' : 'bg-amber-500/25 border-amber-400/45 text-amber-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{fertMode ? 'Chọn cây bón...' : `Phân Bón +2 (×${fertilizers})`}</span>
          </button>
          <button
            type="button"
            data-sparkle-click="true"
            onClick={() => {
              const r = buyGardenFertilizer();
              if (r.ok) { playMatchSound(); onStateUpdated?.({ state: r.state }); notify('✨ Đã mua +1 Phân Bón Ánh Sao!'); }
              else notify(`⚠️ ${r.error}`);
            }}
            className="arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] sm:text-xs font-black cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> +1 Phân (60🪙)
          </button>
          {emptyCount > 0 && (
            <button
              type="button"
              data-sparkle-click="true"
              onClick={() => {
                playMatchSound();
                const r = plantAllEmptyGardenPlots(activeSeedObj.id, activeSeedObj.shortName);
                if (r.planted > 0) { onStateUpdated?.({ state: r.state }); notify(`🌱 Đã gieo nhanh ${r.planted} ô ${activeSeedObj.name}!`); }
              }}
              className="arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 text-[11px] sm:text-xs font-black cursor-pointer"
            >
              🌱 Gieo {emptyCount} Ô
            </button>
          )}
          {readyCount >= 2 && (
            <button
              type="button"
              data-sparkle-click="true"
              onClick={() => {
                playVictorySound();
                const r = harvestAllReadyGardenPlots({ xpMult: weather.xpMult, starMult: weather.starMult });
                if (r.count > 0) {
                  setBurstKey((k) => k + 1);
                  onStateUpdated?.({ state: r.state });
                  notify(`🎉 Thu hoạch nhanh ${r.count} cây: +${r.bonusXp} XP • +${r.bonusStars} ⭐ • +${r.bonusCoins} 🪙!`);
                }
              }}
              className="col-span-2 sm:col-span-1 arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 text-[11px] sm:text-xs font-black cursor-pointer"
            >
              ✨ Thu Hoạch Tất Cả ({readyCount})
            </button>
          )}
        </div>
      </div>

      {/* 6 Species Seed Selector */}
      <div className="arena-panel rounded-3xl p-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {speciesList.map((sp) => (
          <button
            key={sp.id}
            type="button"
            data-3d-tilt="true"
            onClick={() => setSelectedSeed(sp.id)}
            className={`arena-tactile-btn arena-card-3d rounded-xl border p-2.5 text-left cursor-pointer ${
              selectedSeed === sp.id ? 'bg-emerald-500/25 border-emerald-300 text-white' : 'bg-slate-950/70 border-white/10 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xl">{sp.stages[3]}</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-black border ${sp.rarityCls}`}>{sp.rarity}</span>
            </div>
            <div className="font-black text-[11px] mt-1 truncate">{sp.shortName}</div>
            <div className="text-[10px] text-amber-300">+{sp.xpReward} XP • +{sp.coinReward}🪙</div>
          </button>
        ))}
      </div>

      {toast && (
        <div className="arena-pop-once px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/45 text-xs font-bold text-emerald-100">
          {toast}
        </div>
      )}

      {/* 12 Garden Plots Grid with Dynamic Weather Sky */}
      <div className={`relative arena-reticle rounded-3xl border border-emerald-400/30 bg-gradient-to-br ${skyGrad} p-3.5 sm:p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 overflow-hidden`}>
        <CelebrationBurst burstKey={burstKey} />
        {plots.map((plot, idx) => {
          const sp = GARDEN_SPECIES[plot.seedType] || null;
          const hasBug = bugPlotIdx === idx && plot.growth > 0 && plot.growth < 4;
          const isReady = plot.growth >= 4;
          const icon = plot.growth === 0 ? '🟫' : (sp?.stages[Math.min(3, plot.growth - 1)] || '🌱');

          return (
            <button
              key={plot.id || idx}
              type="button"
              onClick={() => handlePlotClick(plot, idx)}
              className={`relative arena-tactile-btn arena-tile-3d arena-tile-soil-3d rounded-2xl border-2 p-3.5 flex flex-col items-center justify-between gap-2 cursor-pointer ${
                hasBug ? 'bg-rose-950/75 border-rose-400 text-white' :
                isReady ? 'bg-gradient-to-br from-amber-500/30 to-emerald-500/30 border-amber-300 text-white' :
                  plot.growth > 0 ? 'bg-emerald-950/65 border-emerald-400/40 text-white' :
                    'bg-slate-900/80 border-white/15 text-slate-300'
                }`}
            >
              <div className="w-full flex items-center justify-between text-[10px] font-black">
                <span className="text-slate-400">LUỐNG {plotCode(idx)}</span>
                {hasBug ? <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white">🐛 SÂU!</span> :
                  isReady ? <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">CHÍN RỘ</span> :
                    <span className="text-emerald-300">{plot.growth}/4</span>}
              </div>

              <span className="text-4xl py-0.5">{icon}</span>

              <div className="text-xs font-black truncate w-full text-center">
                {plot.growth === 0 ? 'Đất Trống — Bấm Gieo' : sp?.shortName || 'Cây Tri Thức'}
              </div>

              {plot.growth > 0 && (
                <SegmentedBar
                  value={plot.growth}
                  max={4}
                  heightCls="h-1.5"
                  activeCls={isReady ? 'bg-amber-400 border-yellow-200' : 'bg-emerald-400 border-emerald-200'}
                />
              )}

              {isReady && sp && (
                <span className="text-[10px] font-black text-amber-200">
                  +{Math.round(sp.xpReward * weather.xpMult)} XP • +{sp.coinReward}🪙
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Botanical Dex */}
      <div className="arena-panel rounded-2xl p-4">
        <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase mb-2.5">
          📖 Sổ Tay Thực Vật Tri Thức ({discoveredCount}/{speciesList.length} loài đã mở khóa)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          {speciesList.map((sp) => {
            const count = harvestBySpecies[sp.id] || 0;
            return (
              <div key={sp.id} data-3d-tilt="true" className={`arena-card-3d rounded-xl border p-2.5 text-center ${count > 0 ? 'bg-emerald-500/15 border-emerald-400/40' : 'bg-slate-950/70 border-white/10 opacity-50'}`}>
                <div className="text-2xl">{count > 0 ? sp.stages[3] : '❓'}</div>
                <div className="font-black text-[11px] truncate mt-0.5">{count > 0 ? sp.shortName : 'Chưa thu hoạch'}</div>
                <div className="text-[10px] text-amber-300 font-bold">×{count} cây</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
