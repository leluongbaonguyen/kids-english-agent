import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, ShoppingBag, CloudSun, Droplets, Leaf } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, SegmentedBar, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { GardenPlantArt, GardenWeatherSceneSvg } from './GameArtworkKit.jsx';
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
import {
  playClickSound,
  playMatchSound,
  playVictorySound,
  playHarvestChimeSound
} from '../../utils/gameAudio.js';

const gardenLevelEngine = getGameLevelEngine('garden');

const GARDEN_RULES = [
  { title: 'Cộng Hưởng Đa Dạng (+15% → +45%)', detail: 'Trồng các LOÀI CÂY KHÁC NHAU ở 4 ô kề cạnh (trên/dưới/trái/phải) giúp cây nhận Cộng Hưởng Sinh Học +15%/loài khác cạnh!' },
  { title: 'Chuỗi Thu Hoạch Vàng & Thời Tiết', detail: 'Thu hoạch liên tiếp tích Chuỗi Vàng (×1.0 → ×1.6)! Thời tiết xoay vòng 30p: ☀️ Nắng (XP×1.2) • 🌧️ Mưa (XP×1.1, ⭐×1.1) • 🌈 Cầu Vồng (⭐×1.5).' },
  { title: 'Sự Kiện Sinh Học Động', detail: '🦋 Bướm Thụ Phấn đậu trên cây non (bấm giải 1 câu siêu dễ nhận lớn nhanh + 30🪙!) • 🐛 Sâu Lười (bắt sâu thưởng +25🪙!).' }
];

function plotCode(idx) {
  const row = String.fromCharCode(65 + Math.floor(idx / 4));
  const col = (idx % 4) + 1;
  return `${row}${col}`;
}

/**
 * Pure 4x3 orthogonal biodiversity synergy calculator:
 * Each unique different plant species adjacent to plot `idx` grants +15% harvest XP & Coins (max +45%).
 */
export function computePlotBiodiversityBonus(plots = [], idx = 0) {
  const current = plots[idx];
  if (!current || !current.growth || !current.seedType) return { pct: 0, mult: 1 };
  const r = Math.floor(idx / 4);
  const c = idx % 4;
  const neighborCoords = [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1]
  ];
  const uniqueNeighbors = new Set();
  for (const [nr, nc] of neighborCoords) {
    if (nr < 0 || nr >= 3 || nc < 0 || nc >= 4) continue;
    const nPlot = plots[nr * 4 + nc];
    if (nPlot && nPlot.growth > 0 && nPlot.seedType && nPlot.seedType !== current.seedType) {
      uniqueNeighbors.add(nPlot.seedType);
    }
  }
  const pct = Math.min(45, uniqueNeighbors.size * 15);
  return { pct, mult: Number((1 + pct / 100).toFixed(2)) };
}

export default function KnowledgeGardenGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => gardenLevelEngine.getProgress().currentLevel);
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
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
  const [harvestChain, setHarvestChain] = useState(0);
  const [farmEvent, setFarmEvent] = useState(() => {
    const idx = plots.findIndex((p) => p.growth >= 1 && p.growth <= 3);
    return idx >= 0 ? { idx, kind: 'bug' } : null;
  });
  const [activeDrill, setActiveDrill] = useState(null);
  const [toast, setToast] = useState('');

  const chainMult = Number(Math.min(1.6, 1 + harvestChain * 0.15).toFixed(2));

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'garden') return;
      if (ev.actionKind === 'peer_water') {
        playHarvestChimeSound(2);
        setBurstKey((k) => k + 1);
        setHarvestChain((c) => Math.min(6, c + 1));
        setCoopBanner(`💧 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa tưới nước tiếp sức nông trại (+1 Chuỗi Vàng)!`);
      }
    });
  }, [coStudyRoom]);

  const spawnNextFarmEvent = (nextPlots, excludeIdx = -1) => {
    const candidates = nextPlots
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => i !== excludeIdx && p.growth >= 1 && p.growth <= 3);
    if (!candidates.length) {
      setFarmEvent(null);
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setFarmEvent({ idx: pick.i, kind: Math.random() < 0.55 ? 'butterfly' : 'bug' });
  };

  const handlePlotClick = (plot, idx) => {
    playClickSound();
    const isEventHere = farmEvent && farmEvent.idx === idx && plot.growth > 0 && plot.growth < 4;
    if (isEventHere) {
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq', langFilter, tier: effGardenTier, count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [], sessionSalt: Date.now() + idx * 17,
        sourceBucket: 'game_garden'
      });
      setActiveDrill({ plotIndex: idx, mode: 'mcq', eventKind: farmEvent.kind, exercises: batch });
      return;
    }

    if (waterMode && plot.growth > 0 && plot.growth < 4) {
      const res = useGardenWaterDrop(idx);
      setWaterMode(false);
      if (res.ok) { playHarvestChimeSound(1); setBurstKey((k) => k + 1); onStateUpdated?.({ state: res.state }); notify(`💧 Tưới Giọt Sương vào ô ${plotCode(idx)}! Cây lớn ngay +1 đốt!`); }
      else notify(`⚠️ ${res.error}`);
      return;
    }

    if (fertMode && plot.growth > 0 && plot.growth < 4) {
      const res = useGardenFertilizer(idx);
      setFertMode(false);
      if (res.ok) { playHarvestChimeSound(2); setBurstKey((k) => k + 1); onStateUpdated?.({ state: res.state }); notify(`✨ Rắc Phân Bón vào ô ${plotCode(idx)}! Cây tăng vọt +2 đốt!`); }
      else notify(`⚠️ ${res.error}`);
      return;
    }

    if (plot.growth === 0) {
      const sp = GARDEN_SPECIES[selectedSeed] || GARDEN_SPECIES.mcq;
      const nextState = plantGardenSeed(idx, sp.id, sp.shortName);
      onStateUpdated?.({ state: nextState });
      if (!farmEvent) spawnNextFarmEvent(nextState.garden?.plots || [], -1);
      const bio = computePlotBiodiversityBonus(nextState.garden?.plots || [], idx);
      notify(
        bio.pct > 0
          ? `🌱 Đã gieo ${sp.name} tại ${plotCode(idx)} • 🌿 Cộng hưởng đa dạng +${bio.pct}%!`
          : `🌱 Đã gieo ${sp.name} (${sp.rarity}) tại ô ${plotCode(idx)}.`
      );
      return;
    }

    if (plot.growth >= 4) {
      const nextChain = harvestChain + 1;
      const nextChainMult = Number(Math.min(1.6, 1 + nextChain * 0.15).toFixed(2));
      const bio = computePlotBiodiversityBonus(plots, idx);
      playHarvestChimeSound(nextChain);
      const res = harvestGardenPlot(idx, {
        xpMult: Number((weather.xpMult * bio.mult * nextChainMult).toFixed(2)),
        starMult: weather.starMult
      });
      if (res.harvested) {
        setHarvestChain(nextChain);
        setBurstKey((k) => k + 1);
        onStateUpdated?.({ state: res.state });
        spawnNextFarmEvent(res.state?.garden?.plots || [], idx);
        notify(
          `🎉 Thu hoạch ${res.species.name} (${plotCode(idx)})${bio.pct > 0 ? ` [🌿+${bio.pct}%]` : ''} [Chuỗi ×${nextChainMult}]: +${res.bonusXp} XP, +${res.bonusStars} ⭐, +${res.bonusCoins} 🪙!`
        );
      }
      return;
    }

    const modeId = plot.seedType && GARDEN_SPECIES[plot.seedType] ? plot.seedType : 'mcq';
    const batch = getNextUniqueExerciseBatch({
      mode: modeId, langFilter, tier: effGardenTier, count: levelCfg.questionsPerWater || 3,
      seenIds: arenaState?.seenByMode?.[modeId] || [], sessionSalt: Date.now() + idx * 59 + gameLevel * 11,
      sourceBucket: 'game_garden'
    });
    setActiveDrill({ plotIndex: idx, mode: modeId, eventKind: null, exercises: batch });
  };

  if (activeDrill) {
    const isButterfly = activeDrill.eventKind === 'butterfly';
    const isBug = activeDrill.eventKind === 'bug';
    const isEvent = isButterfly || isBug;
    return (
      <SuperExerciseRunner
        exercises={activeDrill.exercises}
        title={
          isButterfly
            ? `🦋 Bướm Thụ Phấn Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100`
            : isBug
            ? `🐛 Bắt Sâu Lười Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100`
            : `💧 Tưới Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100`
        }
        subtitle={
          isButterfly
            ? 'Giải đúng 1 câu để Bướm thụ phấn giúp cây lớn ngay +1 đốt & +30🪙!'
            : isBug
            ? 'Giải đúng 1 câu để đuổi sâu & nhận thưởng +25🪙!'
            : `Đạt ≥ 70% (${levelCfg.realm.emoji} ${levelCfg.realm.name}) để cây lớn +1 đốt`
        }
        tier={effGardenTier}
        secondsPerQuestion={levelCfg.questionTimerSec}
        singleQuestionMode={isEvent}
        onComplete={(res) => {
          const solvedEvent = isEvent && res.correct > 0;
          if (solvedEvent) {
            setBurstKey((k) => k + 1);
            notify(
              isButterfly
                ? '🦋 Thụ phấn thần kỳ! Cây lớn nhanh +1 đốt & +30 🪙 thưởng!'
                : '✓ Đã đuổi sạch Sâu Lười! (+25 🪙 thưởng)'
            );
          }
          if (res.solved > 0 && res.correct / res.solved >= 0.65) {
            const nextProg = gardenLevelEngine.completeLevel(gameLevel, res.correct === res.solved ? 3 : 2, res.correct * 40);
            setGameLevel(nextProg.currentLevel);
          }
          const saved = recordArenaSessionResult({
            mode: activeDrill.mode, gameId: 'garden', tier: effGardenTier,
            solved: res.solved, correct: res.correct, sessionBestStreak: res.bestStreak,
            exerciseIds: res.exerciseIds,
            gardenPlotIndex: isBug ? null : activeDrill.plotIndex,
            bonusCoins: Math.round((isButterfly && solvedEvent ? 30 : isBug && solvedEvent ? 25 : 8) * levelCfg.harvestMult)
          });
          onStateUpdated?.(saved);
          if (isEvent) {
            spawnNextFarmEvent(saved?.state?.garden?.plots || plots, activeDrill.plotIndex);
            setActiveDrill(null);
          }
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
        badge="NÔNG TRẠI SINH HỌC • 12 LUỐNG"
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
        title="Trạm Sinh Học: Trồng Cây Kiến Thức"
        subtitle={`Thời tiết: ${weather.emoji} ${weather.label} • Chuỗi Thu Hoạch: ×${chainMult} • Chín rộ: ${readyCount} ô`}
        objective={`Trồng xen kẽ các loài khác nhau cạnh nhau để kích hoạt 🌿 Cộng Hưởng Sinh Học +15%→+45% XP!`}
        accentGrad="from-emerald-950 via-teal-950 to-slate-900"
        stats={[
          { label: 'Đã thu hoạch', value: `${arenaState?.garden?.harvestedTrees || 0} cây`, tone: 'border-emerald-400/40 text-emerald-200' },
          { label: 'Chuỗi Vàng', value: `×${chainMult} 🌟`, tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Sổ thực vật', value: `${discoveredCount}/6`, tone: 'border-cyan-400/40 text-cyan-200' },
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

      <CoPlayLiveActionBar
        gameId="garden"
        modeBadge="🌱 CO-OP NÔNG TRẠI TRI THỨC"
        statusText={`Chuỗi Vàng chung ×${chainMult} • Tưới nước tiếp sức & chọn giống cây cùng nhau!`}
        liveBanner={coopBanner}
        quickActions={[
          {
            id: 'coop_water',
            emoji: '💧',
            label: 'Tưới Tiếp Sức (+Chuỗi)',
            tone: 'bg-emerald-400 text-slate-950 border-emerald-200',
            onClick: () => {
              playHarvestChimeSound(1);
              setHarvestChain((c) => Math.min(6, c + 1));
              coStudyRoom?.sendCoPlayGameAction('garden', 'peer_water', {}, { summary: 'tưới nước tiếp sức nông trại chung!', emoji: '💧' });
              setCoopBanner('💧 Đã gửi cơn mưa tưới tiếp sức cho vườn bạn!');
            }
          }
        ]}
        choiceProposal={{
          title: 'Cùng chọn hoạt động Nông Trại Tri Thức:',
          subtitle: 'Chọn giống cây trồng xen kẽ để đạt +45% Cộng Hưởng!',
          options: [
            { id: 'plant_mix', emoji: '🌻', label: 'Trồng xen kẽ đa loài (+45%)' },
            { id: 'harvest', emoji: '🌾', label: 'Thu hoạch đồng loạt' },
            { id: 'pet', emoji: '🐾', label: 'Ghé Đền Thú Cưng', action: { kind: 'launch_game', gameId: 'pet' } },
            { id: 'monopoly', emoji: '🎲', label: 'Đấu Cờ Tỉ Phú PvP', action: { kind: 'launch_game', gameId: 'monopoly' } }
          ]
        }}
      />

      {/* Weather Telemetry + Tools Toolbar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 arena-panel rounded-2xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black text-emerald-300 inline-flex items-center gap-1 mr-1">
            <CloudSun className="w-4 h-4" /> THỜI TIẾT (~{minsLeftWeather}p):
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
                const nextChain = harvestChain + readyCount;
                playVictorySound();
                const r = harvestAllReadyGardenPlots({ xpMult: Number((weather.xpMult * chainMult).toFixed(2)), starMult: weather.starMult });
                if (r.count > 0) {
                  setHarvestChain(nextChain);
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
      <div data-even-grid="true" className="arena-panel rounded-3xl p-3.5 grid grid-cols-2 lg:grid-cols-6 gap-2">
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
              <GardenPlantArt speciesId={sp.id} growth={4} size={30} />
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

      {/* 12 Garden Plots Grid with Dynamic SVG Weather Sky + Illustrated Botanical Art */}
      <div className={`relative arena-reticle rounded-3xl border border-emerald-400/30 bg-gradient-to-br ${skyGrad} p-3.5 sm:p-5 overflow-hidden space-y-3`}>
        <div className="absolute inset-x-0 top-0 h-24 overflow-hidden pointer-events-none">
          <GardenWeatherSceneSvg weatherId={weather.id} />
        </div>
        <CelebrationBurst burstKey={burstKey} />

        <div data-even-grid="true" className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {plots.map((plot, idx) => {
            const sp = GARDEN_SPECIES[plot.seedType] || null;
            const hasBug = farmEvent?.idx === idx && farmEvent.kind === 'bug' && plot.growth > 0 && plot.growth < 4;
            const hasButterfly = farmEvent?.idx === idx && farmEvent.kind === 'butterfly' && plot.growth > 0 && plot.growth < 4;
            const isReady = plot.growth >= 4;
            const bio = computePlotBiodiversityBonus(plots, idx);

            return (
              <button
                key={plot.id || idx}
                type="button"
                onClick={() => handlePlotClick(plot, idx)}
                className={`relative arena-tactile-btn arena-tile-3d arena-tile-soil-3d rounded-2xl border-2 p-3 flex flex-col items-center justify-between gap-1.5 cursor-pointer ${
                  hasBug ? 'bg-rose-950/80 border-rose-400 text-white' :
                  hasButterfly ? 'bg-fuchsia-950/75 border-fuchsia-300 text-white' :
                  isReady ? 'bg-gradient-to-br from-amber-500/30 to-emerald-500/30 border-amber-300 text-white' :
                    plot.growth > 0 ? 'bg-emerald-950/75 border-emerald-400/40 text-white' :
                      'bg-slate-900/85 border-white/15 text-slate-300'
                  }`}
              >
                <div className="w-full flex items-center justify-between text-[10px] font-black gap-1">
                  <span className="text-slate-400">LUỐNG {plotCode(idx)}</span>
                  {hasBug ? <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white">🐛 SÂU!</span> :
                    hasButterfly ? <span className="px-1.5 py-0.5 rounded bg-fuchsia-400 text-slate-950">🦋 THỤ PHẤN!</span> :
                    isReady ? <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">CHÍN RỘ</span> :
                      <span className="text-emerald-300">{plot.growth}/4</span>}
                </div>

                <GardenPlantArt speciesId={plot.seedType || selectedSeed} growth={plot.growth} size={58} />

                <div className="text-xs font-black truncate w-full text-center">
                  {plot.growth === 0 ? 'Đất Trống — Bấm Gieo' : sp?.shortName || 'Cây Tri Thức'}
                </div>

                {bio.pct > 0 && plot.growth > 0 && (
                  <span data-garden-synergy="true" className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/45 text-[9.5px] font-black text-emerald-200">
                    <Leaf className="w-2.5 h-2.5" /> Cộng hưởng +{bio.pct}%
                  </span>
                )}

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
                    +{Math.round(sp.xpReward * weather.xpMult * bio.mult * chainMult)} XP • +{sp.coinReward}🪙
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Botanical Dex */}
      <div className="arena-panel rounded-2xl p-4">
        <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase mb-2.5">
          📖 Sổ Tay Thực Vật Tri Thức ({discoveredCount}/{speciesList.length} loài đã mở khóa)
        </div>
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2 text-xs">
          {speciesList.map((sp) => {
            const count = harvestBySpecies[sp.id] || 0;
            return (
              <div key={sp.id} data-3d-tilt="true" className={`arena-card-3d rounded-xl border p-2.5 text-center ${count > 0 ? 'bg-emerald-500/15 border-emerald-400/40' : 'bg-slate-950/70 border-white/10 opacity-50'}`}>
                <div className="flex justify-center">
                  {count > 0 ? <GardenPlantArt speciesId={sp.id} growth={4} size={36} /> : <span className="text-2xl">❓</span>}
                </div>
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
