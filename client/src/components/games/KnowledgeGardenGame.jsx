import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import {
  Sparkles,
  CloudSun,
  Droplets,
  Leaf,
  Sprout,
  Scissors,
  Shield,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Plus
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, SegmentedBar, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { GardenPlantArt, GardenWeatherSceneSvg } from './GameArtworkKit.jsx';
import GardenPlot3DSvg from './GardenPlot3DSvg.jsx';
import {
  GARDEN_SPECIES,
  GARDEN_WEATHERS,
  getNextUniqueExerciseBatch
} from '../../services/superArenaEngine.js';
import {
  recordArenaSessionResult
} from '../../services/superArenaStorage.js';
import {
  GARDEN_500_PLANTS,
  GARDEN_500_MAP,
  GARDEN_ZONES_10,
  getGarden500State,
  subscribeGarden500,
  getGardenDailyAlertSnapshot,
  plant500SpeciesOnPlot,
  water500Plot,
  waterAll500Plots,
  fertilize500Plot,
  weed500Plot,
  weedAll500Plots,
  harvest500Plot,
  unlockExtraGardenPlot
} from '../../services/garden500Catalog.js';
import { awardLearningStars } from '../../services/learningProgressHub.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import '../../styles/gardenEstatePro.css';
import {
  playClickSound,
  playMatchSound,
  playVictorySound,
  playHarvestChimeSound
} from '../../utils/gameAudio.js';

const gardenLevelEngine = getGameLevelEngine('garden');
const DEX_PAGE_SIZE = 20;

const GARDEN_RULES = [
  { title: 'Vườn Thực Vật 3D — 500 Loài (10 Khu Vực)', detail: 'Thu thập & trồng đủ 500 loài từ Cỏ Hoa Dại → Thần Thoại Vũ Trụ. Mở rộng từ 12 lên tối đa 24 luống trồng 3D!' },
  { title: 'Luật Tưới Nước Bắt Buộc Hằng Ngày', detail: 'Mỗi ngày độ ẩm đất tự giảm & cỏ dại mọc lên. Cần tưới nước hằng ngày để cây không héo (<35% đất nứt nẻ) và giữ chuỗi phát triển.' },
  { title: 'Thao Tác Làm Vườn & Cộng Hưởng (+15% → +45%)', detail: 'Chọn dụng cụ: Gieo Hạt (500 loài), Tưới Nước, Bón Phân (×2 thu hoạch), Nhổ Cỏ (+15🪙), Ôn Câu Hỏi. Trồng xen kẽ loài khác cạnh nhau nhận +15%/ô!' },
  { title: 'Liên Kết Bảo Vệ Khu Vườn (PvZ)', detail: 'Thu hoạch & rèn luyện kiến thức mở khóa Sao/XP rồi bấm nút "Bảo Vệ Khu Vườn" để trả lời câu hỏi trồng 36 loài cây chặn 12 zombie!' }
];

const GARDEN_TOOLS = [
  { id: 'water', label: 'Tưới Nước', short: 'Tưới', emoji: '💧', activeCls: 'bg-cyan-400 text-slate-950 border-white', idleCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100' },
  { id: 'plant', label: 'Gieo Hạt', short: 'Trồng', emoji: '🌱', activeCls: 'bg-emerald-400 text-slate-950 border-white', idleCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100' },
  { id: 'fertilize', label: 'Bón Phân ×2', short: 'Bón', emoji: '🧪', activeCls: 'bg-amber-400 text-slate-950 border-white', idleCls: 'bg-amber-500/20 border-amber-400/45 text-amber-100' },
  { id: 'weed', label: 'Nhổ Cỏ (+15🪙)', short: 'Cỏ', emoji: '🌿', activeCls: 'bg-lime-400 text-slate-950 border-white', idleCls: 'bg-lime-500/20 border-lime-400/45 text-lime-100' },
  { id: 'quiz', label: 'Tưới Tri Thức', short: 'Học', emoji: '🧠', activeCls: 'bg-fuchsia-400 text-slate-950 border-white', idleCls: 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-100' },
  { id: 'harvest', label: 'Thu Hoạch', short: 'Hái', emoji: '🌾', activeCls: 'bg-yellow-400 text-slate-950 border-white', idleCls: 'bg-yellow-500/20 border-yellow-400/45 text-yellow-100' }
];

function plotCode(idx) {
  const row = String.fromCharCode(65 + Math.floor(idx / 4));
  const col = (idx % 4) + 1;
  return `${row}${col}`;
}

/**
 * Pure 4x3+ orthogonal biodiversity synergy calculator:
 * Each unique different plant species adjacent to plot `idx` grants +15% harvest XP & Coins (max +45%).
 */
export function computePlotBiodiversityBonus(plots = [], idx = 0) {
  const current = plots[idx];
  const curSpecies = current?.speciesId || current?.seedType;
  if (!current || !current.growth || !curSpecies) return { pct: 0, mult: 1 };
  const cols = 4;
  const rows = Math.max(3, Math.ceil(plots.length / cols));
  const r = Math.floor(idx / cols);
  const c = idx % cols;
  const neighborCoords = [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1]
  ];
  const uniqueNeighbors = new Set();
  for (const [nr, nc] of neighborCoords) {
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
    const nPlot = plots[nr * cols + nc];
    const nSpecies = nPlot?.speciesId || nPlot?.seedType;
    if (nPlot && nPlot.growth > 0 && nSpecies && nSpecies !== curSpecies) {
      uniqueNeighbors.add(nSpecies);
    }
  }
  const pct = Math.min(45, uniqueNeighbors.size * 15);
  return { pct, mult: Number((1 + pct / 100).toFixed(2)) };
}

export default function KnowledgeGardenGame({
  tier = 1,
  langFilter = 'both',
  arenaState,
  onClose,
  onStateUpdated,
  onLaunchPvz
}) {
  const [gameLevel, setGameLevel] = useState(() => gardenLevelEngine.getProgress().currentLevel);
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
  const levelCfg = useMemo(() => gardenLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effGardenTier = Math.max(tier, levelCfg.academicTier);

  // 500-Species Estate State (persisted per browser + synced via CustomEvent)
  const [estate, setEstate] = useState(() => getGarden500State());
  const plots = estate.plots || [];
  const dexCounts = estate.dexCounts || {};
  const dailyAlert = useMemo(() => getGardenDailyAlertSnapshot(estate), [estate]);

  useEffect(() => subscribeGarden500((next) => setEstate(next)), []);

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

  const [activeTool, setActiveTool] = useState('water');
  const [selectedSpeciesId, setSelectedSpeciesId] = useState('g500_001');
  const [activeZoneId, setActiveZoneId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [dexPage, setDexPage] = useState(1);

  const [burstKey, setBurstKey] = useState(0);
  const [harvestChain, setHarvestChain] = useState(0);
  const [farmEvent, setFarmEvent] = useState(() => {
    const idx = plots.findIndex((p) => p.growth >= 1 && p.growth <= 3);
    return idx >= 0 ? { idx, kind: 'butterfly' } : null;
  });
  const [activeDrill, setActiveDrill] = useState(null);
  const [toast, setToast] = useState('');
  const [actionFx, setActionFx] = useState(null); // { id, idx, kind, emoji, label }

  const triggerPlotFx = (idx, kind, emoji, label = '') => {
    const id = Date.now() + Math.random();
    setActionFx({ id, idx, kind, emoji, label });
    setTimeout(() => {
      setActionFx((cur) => (cur?.id === id ? null : cur));
    }, 1050);
  };

  const coins = arenaState?.coins || 0;
  const chainMult = Number(Math.min(1.6, 1 + harvestChain * 0.15).toFixed(2));
  const selectedSpecies = GARDEN_500_MAP[selectedSpeciesId] || GARDEN_500_PLANTS[0];

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4200);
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

  const syncStars = (stars, reason, note) => {
    try {
      if (stars > 0) awardLearningStars(stars, reason, note);
    } catch {}
    onStateUpdated?.({ state: arenaState });
  };

  const handleOpenPvz = () => {
    playClickSound();
    if (typeof onLaunchPvz === 'function') {
      onLaunchPvz();
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-launch-arena-game', { detail: { gameId: 'pvz_defense' } }));
    }
  };

  const handlePlotClick = (plot, idx) => {
    playClickSound();
    const isEventHere = farmEvent && farmEvent.idx === idx && plot.growth > 0 && plot.growth < 4;
    if (isEventHere && activeTool !== 'weed') {
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq',
        langFilter,
        tier: effGardenTier,
        count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [],
        sessionSalt: Date.now() + idx * 17,
        sourceBucket: 'game_garden'
      });
      setActiveDrill({ plotIndex: idx, mode: 'mcq', eventKind: farmEvent.kind, exercises: batch });
      return;
    }

    // Empty soil -> plant selected 500-catalog species immediately
    if (plot.growth === 0 || activeTool === 'plant') {
      const next = plant500SpeciesOnPlot(idx, selectedSpecies.id);
      setEstate(next);
      playMatchSound();
      triggerPlotFx(idx, 'plant', '🌱', `Gieo ${selectedSpecies.nameVi.split(' ')[0]}`);
      if (!farmEvent) spawnNextFarmEvent(next.plots, -1);
      const bio = computePlotBiodiversityBonus(next.plots, idx);
      notify(
        bio.pct > 0
          ? `🌱 Đã gieo ${selectedSpecies.nameVi} (${selectedSpecies.nameEn}) tại ${plotCode(idx)} • 🌿 Cộng hưởng +${bio.pct}%!`
          : `🌱 Đã gieo #${selectedSpecies.index} ${selectedSpecies.nameVi} (${selectedSpecies.zh}) tại ô ${plotCode(idx)}.`
      );
      return;
    }

    // Ripe stage 4 -> harvest immediately
    if (plot.growth >= 4 || (activeTool === 'harvest' && plot.growth >= 4)) {
      const res = harvest500Plot(idx);
      if (res.ok) {
        const nextChain = harvestChain + 1;
        const nextChainMult = Number(Math.min(1.6, 1 + nextChain * 0.15).toFixed(2));
        const bio = computePlotBiodiversityBonus(plots, idx);
        const finalXp = Math.round(res.xpEarned * weather.xpMult * bio.mult * nextChainMult);
        const finalStars = Math.max(1, Math.round((res.coinsEarned / 15) * weather.starMult));
        setEstate(res.state);
        setHarvestChain(nextChain);
        setBurstKey((k) => k + 1);
        playHarvestChimeSound(nextChain);
        triggerPlotFx(idx, 'harvest', '🌾', `+${finalXp} XP • +${finalStars}⭐`);
        syncStars(finalStars, 'garden_500_harvest', `Thu hoạch ${res.species.nameVi}`);
        spawnNextFarmEvent(res.state.plots, idx);
        notify(
          `🎉 Thu hoạch ${res.species.nameVi} (${plotCode(idx)})${bio.pct > 0 ? ` [🌿+${bio.pct}%]` : ''} [Chuỗi ×${nextChainMult}]: +${finalXp} XP • +${finalStars} ⭐!`
        );
      } else {
        notify(`🌾 Ô ${plotCode(idx)} chưa chín rộ (${plot.growth}/4). Hãy tưới nước hoặc bón phân!`);
      }
      return;
    }

    if (activeTool === 'weed') {
      const res = weed500Plot(idx);
      setEstate(res.state);
      if (res.removed) {
        playMatchSound();
        setBurstKey((k) => k + 1);
        triggerPlotFx(idx, 'weed', '✂️', `+${res.bonusCoins}🪙`);
        syncStars(2, 'garden_500_weed', `Nhổ cỏ ô ${plotCode(idx)}`);
        notify(`🌿 Đã nhổ sạch cỏ dại tại ô ${plotCode(idx)}! (+${res.bonusCoins}🪙 & +2⭐)`);
      } else {
        notify(`✨ Ô ${plotCode(idx)} không có cỏ dại!`);
      }
      return;
    }

    if (activeTool === 'fertilize') {
      const next = fertilize500Plot(idx);
      setEstate(next);
      playHarvestChimeSound(2);
      setBurstKey((k) => k + 1);
      triggerPlotFx(idx, 'fertilize', '🧪', '×2 Thu Hoạch!');
      notify(`🧪 Đã bón phân hữu cơ ô ${plotCode(idx)}! Đất giàu dinh dưỡng (+1 giai đoạn & ×2 thu hoạch)!`);
      return;
    }

    if (activeTool === 'quiz') {
      const modeList = Object.keys(GARDEN_SPECIES);
      const modeId = modeList[idx % modeList.length] || 'mcq';
      const batch = getNextUniqueExerciseBatch({
        mode: modeId,
        langFilter,
        tier: effGardenTier,
        count: levelCfg.questionsPerWater || 3,
        seenIds: arenaState?.seenByMode?.[modeId] || [],
        sessionSalt: Date.now() + idx * 59 + gameLevel * 11,
        sourceBucket: 'game_garden'
      });
      setActiveDrill({ plotIndex: idx, mode: modeId, eventKind: null, exercises: batch });
      return;
    }

    // Default tool: water!
    const next = water500Plot(idx);
    setEstate(next);
    playHarvestChimeSound(1);
    setBurstKey((k) => k + 1);
    triggerPlotFx(idx, 'water', '🚿', '💧 100%');
    syncStars(1, 'garden_500_water', `Tưới nước ô ${plotCode(idx)}`);
    notify(
      plot.hasWeed
        ? `💧 Đã tưới nước ô ${plotCode(idx)} (độ ẩm 100%)! Hãy nhổ cỏ dại để cây lớn nhanh!`
        : `💧 Đã tưới mát ô ${plotCode(idx)}! Độ ẩm 100% — cây vươn cao!`
    );
  };

  const handleWaterAll = () => {
    playHarvestChimeSound(3);
    const { state, count } = waterAll500Plots();
    setEstate(state);
    if (count > 0) {
      setBurstKey((k) => k + 1);
      syncStars(Math.min(10, count), 'garden_500_water_all', `Tưới toàn bộ ${count} luống`);
      notify(`💧 Tuyệt vời! Đã tưới mát toàn bộ ${count} luống cây hằng ngày (độ ẩm 100%)!`);
    } else {
      notify('✨ Toàn bộ luống cây đã đủ ẩm hôm nay!');
    }
  };

  const handleWeedAll = () => {
    playMatchSound();
    const { state, removed, bonusCoins } = weedAll500Plots();
    setEstate(state);
    if (removed > 0) {
      setBurstKey((k) => k + 1);
      syncStars(removed, 'garden_500_weed_all', `Nhổ cỏ ${removed} luống`);
      notify(`🌿 Đã nhổ sạch cỏ ở ${removed} luống! (+${bonusCoins}🪙)`);
    } else {
      notify('✨ Không còn cỏ dại trong vườn!');
    }
  };

  const handleUnlockPlot = () => {
    const res = unlockExtraGardenPlot(24);
    if (res.ok) {
      playVictorySound();
      setEstate(res.state);
      setBurstKey((k) => k + 1);
      notify(`🏡 Đã mở rộng khu vườn lên ${res.state.plots.length}/24 luống 3D!`);
    } else {
      notify('🏆 Khu vườn đã đạt tối đa 24 luống trồng!');
    }
  };

  // Search + Zone filter + Pagination (20 per page for instant zero-lag scrolling!)
  const filteredCatalog = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return GARDEN_500_PLANTS.filter((sp) => {
      if (activeZoneId !== 'all' && sp.zoneId !== activeZoneId) return false;
      if (!q) return true;
      return (
        sp.nameVi.toLowerCase().includes(q) ||
        sp.nameEn.toLowerCase().includes(q) ||
        sp.zh.includes(q) ||
        sp.py.toLowerCase().includes(q) ||
        sp.zoneName.toLowerCase().includes(q) ||
        String(sp.index).includes(q)
      );
    });
  }, [activeZoneId, deferredSearch]);

  const totalDexPages = Math.max(1, Math.ceil(filteredCatalog.length / DEX_PAGE_SIZE));
  const safeDexPage = Math.min(dexPage, totalDexPages);
  const pagePlants = useMemo(
    () => filteredCatalog.slice((safeDexPage - 1) * DEX_PAGE_SIZE, safeDexPage * DEX_PAGE_SIZE),
    [filteredCatalog, safeDexPage]
  );

  useEffect(() => {
    setDexPage(1);
  }, [activeZoneId, deferredSearch]);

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
            : `💧 Tưới Tri Thức Ô ${plotCode(activeDrill.plotIndex)} • Cấp ${gameLevel}/100`
        }
        subtitle={
          isButterfly
            ? 'Giải đúng 1 câu để Bướm thụ phấn giúp cây lớn ngay +1 đốt & +30🪙!'
            : isBug
            ? 'Giải đúng 1 câu để đuổi sâu & nhận thưởng +25🪙!'
            : `Đạt ≥ 70% (${levelCfg.realm.emoji} ${levelCfg.realm.name}) để cây lớn nhanh`
        }
        tier={effGardenTier}
        secondsPerQuestion={levelCfg.questionTimerSec}
        singleQuestionMode={isEvent}
        onComplete={(res) => {
          const solvedEvent = isEvent && res.correct > 0;
          if (solvedEvent) {
            setBurstKey((k) => k + 1);
            if (isButterfly) {
              setEstate(water500Plot(activeDrill.plotIndex));
            } else {
              setEstate(weed500Plot(activeDrill.plotIndex).state);
            }
            notify(
              isButterfly
                ? '🦋 Thụ phấn thần kỳ! Cây lớn nhanh +1 đốt & +30 🪙 thưởng!'
                : '✓ Đã đuổi sạch Sâu Lười! (+25 🪙 thưởng)'
            );
          } else if (res.solved > 0 && res.correct / res.solved >= 0.65) {
            setEstate(water500Plot(activeDrill.plotIndex));
          }
          if (res.solved > 0 && res.correct / res.solved >= 0.65) {
            const nextProg = gardenLevelEngine.completeLevel(gameLevel, res.correct === res.solved ? 3 : 2, res.correct * 40);
            setGameLevel(nextProg.currentLevel);
          }
          const saved = recordArenaSessionResult({
            mode: activeDrill.mode,
            gameId: 'garden',
            tier: effGardenTier,
            solved: res.solved,
            correct: res.correct,
            sessionBestStreak: res.bestStreak,
            exerciseIds: res.exerciseIds,
            gardenPlotIndex: isBug ? null : activeDrill.plotIndex % 12,
            bonusCoins: Math.round((isButterfly && solvedEvent ? 30 : isBug && solvedEvent ? 25 : 8) * levelCfg.harvestMult)
          });
          onStateUpdated?.(saved);
          if (isEvent) {
            spawnNextFarmEvent(plots, activeDrill.plotIndex);
            setActiveDrill(null);
          }
        }}
        onCancel={() => setActiveDrill(null)}
      />
    );
  }

  const skyGrad =
    weather.id === 'rainbow' ? 'from-pink-950/60 via-indigo-950/75 to-emerald-950/80' :
      weather.id === 'rain' ? 'from-sky-950/75 via-slate-900/90 to-teal-950/80' :
        'from-amber-950/50 via-emerald-950/75 to-slate-950/90';

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="KHU VƯỜN 3D • 500 LOÀI"
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
        title="Vườn Thực Vật 3D (500 Loài Cây)"
        subtitle={`${weather.emoji} ${weather.label} • Chuỗi ×${chainMult} • Mở ${plots.length}/24 luống • Chín rộ: ${dailyAlert.ripeCount}`}
        objective={`Trồng xen kẽ 500 loài từ 10 khu vực để nhận 🌿 Cộng Hưởng +15%→+45% & giữ ẩm hằng ngày!`}
        accentGrad="from-emerald-950 via-teal-950 to-slate-900"
        stats={[
          { label: 'Đã thu hoạch', value: `${estate.totalHarvested || 0} cây`, tone: 'border-emerald-400/40 text-emerald-200' },
          { label: 'Bộ sưu tập', value: `${dailyAlert.discoveredCount}/500`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Cần tưới', value: `${dailyAlert.needsWaterCount} ô`, tone: dailyAlert.isMandatoryAlert ? 'border-rose-400/60 text-rose-200' : 'border-emerald-400/40 text-emerald-200' },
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

      {/* MANDATORY DAILY WATERING ALERT BANNER */}
      <div
        data-garden-daily-alert="true"
        className={`rounded-2xl border-2 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
          dailyAlert.isMandatoryAlert
            ? 'bg-gradient-to-r from-rose-950 via-amber-950/90 to-slate-950 border-amber-400/75'
            : 'bg-gradient-to-r from-emerald-950/90 to-slate-950 border-emerald-400/45'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            dailyAlert.isMandatoryAlert ? 'bg-rose-500/25 border-rose-300/60 text-rose-200' : 'bg-emerald-500/20 border-emerald-300/50 text-emerald-200'
          }`}>
            {dailyAlert.isMandatoryAlert ? <AlertTriangle className="w-5 h-5" /> : <Droplets className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-white">
              {dailyAlert.isMandatoryAlert
                ? `🚨 BẮT BUỘC TƯỚI CÂY HẰNG NGÀY (${dailyAlert.needsWaterCount} luống thiếu ẩm${dailyAlert.wiltingCount > 0 ? ` • ${dailyAlert.wiltingCount} sắp héo` : ''})`
                : '✅ Khu vườn đã được tưới đủ nước hôm nay!'}
            </div>
            <div className="text-[11px] text-amber-100/85">
              Cỏ dại: <strong>{dailyAlert.weedCount}</strong> luống • Đã tưới hôm nay: <strong>{dailyAlert.wateredTodayCount}/{dailyAlert.totalPlots}</strong> • Ngày: {dailyAlert.todayKey}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleWaterAll}
            className="arena-tactile-btn inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 text-[11px] font-black cursor-pointer"
          >
            <Droplets className="w-3.5 h-3.5" /> Tưới Tất Cả
          </button>
          <button
            type="button"
            onClick={handleWeedAll}
            className="arena-tactile-btn inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-lime-400 text-slate-950 text-[11px] font-black cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5" /> Nhổ Cỏ Hết
          </button>
          {plots.length < 24 && (
            <button
              type="button"
              onClick={handleUnlockPlot}
              className="arena-tactile-btn inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-300/50 text-emerald-100 text-[11px] font-black cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Mở Luống ({plots.length}/24)
            </button>
          )}
          <button
            type="button"
            data-launch-pvz-btn="true"
            onClick={handleOpenPvz}
            className="arena-tactile-btn inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 text-[11px] font-black cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" /> Chơi PvZ
          </button>
        </div>
      </div>

      <CoPlayLiveActionBar
        gameId="garden"
        modeBadge="🌱 CO-OP NÔNG TRẠI 500 LOÀI"
        statusText={`Chuỗi Vàng ×${chainMult} • Đã mở khóa ${dailyAlert.discoveredCount}/500 loài thực vật 3D!`}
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
          title: 'Cùng chọn hoạt động Nông Trại 3D:',
          subtitle: 'Trồng xen kẽ 500 loài hoặc qua Bảo Vệ Khu Vườn (PvZ)!',
          options: [
            { id: 'plant_mix', emoji: '🌻', label: 'Trồng xen kẽ đa loài (+45%)' },
            { id: 'harvest', emoji: '🌾', label: 'Thu hoạch đồng loạt' },
            { id: 'pvz', emoji: '🛡️', label: 'Bảo Vệ Khu Vườn (PvZ)', action: { kind: 'launch_game', gameId: 'pvz_defense' } },
            { id: 'pet', emoji: '🐾', label: 'Ghé Đền Thú Cưng', action: { kind: 'launch_game', gameId: 'pet' } }
          ]
        }}
      />

      {/* Interactive Tool Belt + Weather Bar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        <div className="xl:col-span-8 arena-panel rounded-2xl p-2.5">
          <div data-even-grid="true" className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {GARDEN_TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={activeTool === t.id}
                onClick={() => { playClickSound(); setActiveTool(t.id); }}
                className={`arena-tactile-btn py-2 px-1.5 rounded-xl border text-[11px] font-black cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                  activeTool === t.id ? t.activeCls : t.idleCls
                }`}
              >
                <span>{t.emoji}</span>
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 arena-panel rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <CloudSun className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="font-black text-emerald-200 truncate">
              {weather.emoji} {weather.label} (~{minsLeftWeather}p)
            </span>
          </div>
          <span className="text-[10px] font-bold text-amber-200 shrink-0">
            XP×{weather.xpMult} • ⭐×{weather.starMult}
          </span>
        </div>
      </div>

      {/* Currently Selected Seed Strip */}
      <div className="rounded-2xl border border-emerald-400/35 bg-slate-950/85 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/25 border border-emerald-400/45 text-[10px] font-black text-emerald-200 shrink-0">
            <Sprout className="w-3 h-3 inline mr-0.5" /> GIỐNG ĐANG CHỌN
          </span>
          <span className="font-black text-white truncate">
            #{selectedSpecies.index} {selectedSpecies.nameVi} ({selectedSpecies.nameEn})
          </span>
          <span className="hidden sm:inline text-amber-200 font-bold">
            {selectedSpecies.zh} • {selectedSpecies.py}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold text-cyan-200">
          <span>{selectedSpecies.zoneEmoji} {selectedSpecies.zoneName}</span>
          <span className="text-amber-300">+{selectedSpecies.xpReward} XP • +{selectedSpecies.coinReward}🪙</span>
          {/* Legacy tiny art badge preserved cleanly for botanical preview parity */}
          <span className="hidden sm:inline-flex items-center">
            <GardenPlantArt speciesId={Object.keys(GARDEN_SPECIES)[selectedSpecies.index % 6]} growth={4} size={22} />
          </span>
        </div>
      </div>

      {toast && (
        <div className="arena-pop-once px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/45 text-xs font-bold text-emerald-100">
          {toast}
        </div>
      )}

      {/* 4-SIDED FENCED 3D BOTANICAL GARDEN COURTYARD (12 -> 24 Plots!) */}
      <div className="garden-estate-fence-outer mt-5" data-garden-fence="true">
        <div className="garden-picket-rail-top" aria-hidden="true" />
        <div className="garden-picket-rail-bottom" aria-hidden="true" />
        <div className="garden-picket-rail-left" aria-hidden="true" />
        <div className="garden-picket-rail-right" aria-hidden="true" />
        <span className="garden-corner-pillar -top-3 -left-3" aria-hidden="true">🏮</span>
        <span className="garden-corner-pillar -top-3 -right-3" aria-hidden="true">🏮</span>
        <span className="garden-corner-pillar -bottom-3 -left-3" aria-hidden="true">🌻</span>
        <span className="garden-corner-pillar -bottom-3 -right-3" aria-hidden="true">🌻</span>

        <div className="garden-gate-arch">
          <span>🌿</span>
          <span>KHU VƯỜN THỰC VẬT 3D • {plots.length}/24 LUỐNG • {dailyAlert.discoveredCount}/500 LOÀI</span>
          <span>{weather.emoji}</span>
        </div>

        <div className="relative rounded-2xl overflow-hidden space-y-3 pt-6 pb-1">
          <div className="absolute inset-x-0 top-0 h-24 overflow-hidden pointer-events-none opacity-85">
            <GardenWeatherSceneSvg weatherId={weather.id} />
          </div>
          <CelebrationBurst burstKey={burstKey} />

          <div data-even-grid="true" className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {plots.map((plot, idx) => {
              const sp = GARDEN_500_MAP[plot.speciesId] || GARDEN_500_PLANTS[idx % GARDEN_500_PLANTS.length];
              const hasBug = farmEvent?.idx === idx && farmEvent.kind === 'bug' && plot.growth > 0 && plot.growth < 4;
              const hasButterfly = farmEvent?.idx === idx && farmEvent.kind === 'butterfly' && plot.growth > 0 && plot.growth < 4;
              const isReady = plot.growth >= 4;
              const moisture = Number(plot.moisture) || 0;
              const isDry = moisture < 35 && plot.growth > 0;
              const bio = computePlotBiodiversityBonus(plots, idx);
              const fxHere = actionFx?.idx === idx ? actionFx : null;

              return (
                <button
                  key={plot.id || idx}
                  type="button"
                  onClick={() => handlePlotClick(plot, idx)}
                  className={`garden-plot-card arena-tactile-btn border-2 p-2.5 sm:p-3 flex flex-col items-center justify-between gap-1 cursor-pointer ${
                    hasBug ? 'border-rose-400 text-white' :
                    hasButterfly ? 'border-fuchsia-300 text-white' :
                    isReady ? 'garden-plot-card-ripe border-amber-300 text-white' :
                    isDry ? 'garden-plot-card-dry border-rose-400/80 text-white' :
                    plot.growth > 0 ? 'border-emerald-300/55 text-white hover:border-amber-200' :
                      'border-emerald-200/30 text-emerald-50 hover:border-emerald-200'
                  }`}
                >
                  {/* Animated One-Shot Gardening Tool Overlay */}
                  {fxHere && (
                    <div
                      key={fxHere.id}
                      data-garden-action-fx="true"
                      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                    >
                      <span
                        className={`gfx-ripple absolute top-[52%] left-1/2 w-24 h-24 rounded-full border-4 ${
                          fxHere.kind === 'water' ? 'border-cyan-300' :
                          fxHere.kind === 'harvest' ? 'border-amber-300' :
                          fxHere.kind === 'weed' ? 'border-lime-300' :
                          fxHere.kind === 'fertilize' ? 'border-yellow-300' :
                          'border-emerald-300'
                        }`}
                      />
                      <span className={`text-4xl drop-shadow ${
                        fxHere.kind === 'water' ? 'gfx-tool-water' :
                        fxHere.kind === 'weed' ? 'gfx-tool-weed' :
                        `gfx-tool-${fxHere.kind}`
                      }`}>
                        {fxHere.emoji}
                      </span>
                      {fxHere.label && (
                        <span className="gfx-float-label absolute top-1/3 left-1/2 px-2 py-0.5 rounded-full bg-slate-950/90 border border-amber-300 text-[10.5px] font-black text-amber-200 whitespace-nowrap">
                          {fxHere.label}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="w-full flex items-center justify-between text-[9.5px] font-black gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-black/35 text-amber-100">LUỐNG {plotCode(idx)}</span>
                    {hasBug ? <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white">🐛 SÂU!</span> :
                      hasButterfly ? <span className="px-1.5 py-0.5 rounded bg-fuchsia-400 text-slate-950">🦋 THỤ PHẤN!</span> :
                      isReady ? <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">CHÍN RỘ</span> :
                      isDry ? <span className="px-1.5 py-0.5 rounded bg-rose-500/90 text-white">KHÔ {moisture}%</span> :
                      <span className="px-1.5 py-0.5 rounded bg-emerald-950/75 text-emerald-200">{plot.growth}/4</span>}
                  </div>

                  <div className={fxHere ? 'gfx-bounce-once' : ''}>
                    <GardenPlot3DSvg
                      species={sp}
                      growth={plot.growth}
                      moisture={moisture}
                      hasWeed={Boolean(plot.hasWeed)}
                      fertilized={Boolean(plot.fertilized)}
                      size={134}
                    />
                  </div>

                  <div className="w-full text-center min-w-0">
                    <div className="text-[11px] sm:text-xs font-black truncate text-white drop-shadow">
                      {plot.growth === 0 ? 'Đất Trống — Gieo Hạt' : sp.nameVi}
                    </div>
                    <div className="text-[9.5px] text-amber-200/90 truncate">
                      {plot.growth === 0 ? `#${selectedSpecies.index} sẵn sàng` : `${sp.zoneEmoji} ${sp.zh} • ${sp.nameEn}`}
                    </div>
                  </div>

                  {/* Soil Moisture Bar + Status Badges */}
                  {plot.growth > 0 && (
                    <div className="w-full space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-bold">
                        <span className={isDry ? 'text-rose-200' : 'text-cyan-200'}>💧 {moisture}%</span>
                        <span className="flex items-center gap-1">
                          {plot.hasWeed && <span className="text-lime-200">🌿 Cỏ</span>}
                          {plot.fertilized && <span className="text-amber-200">🧪 ×2</span>}
                        </span>
                      </div>
                      <SegmentedBar
                        value={plot.growth}
                        max={4}
                        heightCls="h-1.5"
                        activeCls={isReady ? 'bg-amber-400 border-yellow-200' : 'bg-emerald-400 border-emerald-200'}
                      />
                    </div>
                  )}

                  {bio.pct > 0 && plot.growth > 0 && (
                    <span data-garden-synergy="true" className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-950/75 border border-emerald-300/60 text-[9px] font-black text-emerald-100">
                      <Leaf className="w-2.5 h-2.5" /> Cộng hưởng +{bio.pct}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 500-SPECIES SEARCHABLE & PAGINATED BOTANICAL CATALOG / DEX */}
      <div className="arena-panel rounded-2xl p-3.5 sm:p-4 space-y-3" data-garden-500-catalog="true">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Bách Khoa & Kho Giống 500 Loài Cây ({dailyAlert.discoveredCount}/500 đã thu hoạch)
            </div>
            <div className="text-[11px] text-slate-300">
              Chọn 1 loài rồi chuyển sang công cụ “Gieo Hạt” hoặc bấm vào luống đất trống để trồng ngay!
            </div>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên Việt, Anh, 汉字..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {/* 10 Botanical Zone Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveZoneId('all')}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-black whitespace-nowrap cursor-pointer ${
              activeZoneId === 'all' ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 text-slate-300 border-white/15'
            }`}
          >
            🌍 Tất cả (500)
          </button>
          {GARDEN_ZONES_10.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZoneId(z.id)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-black whitespace-nowrap cursor-pointer ${
                activeZoneId === z.id ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 text-slate-300 border-white/15'
              }`}
            >
              {z.emoji} {z.name} (50)
            </button>
          ))}
        </div>

        {/* Paginated Species Grid (20/page, strictly even 2/4/5 cols) */}
        <div data-even-grid="true" className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {pagePlants.map((sp) => {
            const count = Number(dexCounts[sp.id]) || 0;
            const isSelected = selectedSpeciesId === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setSelectedSpeciesId(sp.id);
                  setActiveTool('plant');
                  notify(`🌱 Đã chọn giống #${sp.index} ${sp.nameVi} — bấm vào luống đất để trồng!`);
                }}
                className={`rounded-xl border p-2 text-left cursor-pointer transition flex flex-col items-center gap-1 ${
                  isSelected
                    ? 'bg-emerald-500/25 border-emerald-300 text-white'
                    : count > 0
                      ? 'bg-slate-950/90 border-amber-400/40 text-white hover:border-emerald-300'
                      : 'bg-slate-950/75 border-white/10 text-slate-200 hover:border-emerald-400/50'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[9px] font-black">
                  <span className="text-slate-400">#{String(sp.index).padStart(3, '0')}</span>
                  <span className={count > 0 ? 'text-amber-300' : 'text-emerald-300'}>
                    {count > 0 ? `×${count}` : sp.rarity}
                  </span>
                </div>
                <GardenPlot3DSvg species={sp} growth={4} moisture={80} size={62} />
                <div className="w-full text-center min-w-0">
                  <div className="text-[10.5px] font-black truncate">{sp.nameVi}</div>
                  <div className="text-[9px] text-cyan-200/80 truncate">{sp.nameEn} • {sp.zh}</div>
                  <div className="text-[9px] text-amber-300 font-bold">+{sp.xpReward} XP • +{sp.coinReward}🪙</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
          <span className="text-slate-300 font-bold">
            Trang {safeDexPage}/{totalDexPages} ({filteredCatalog.length} loài)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeDexPage <= 1}
              onClick={() => setDexPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-950 border border-white/15 disabled:opacity-35 cursor-pointer"
              aria-label="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safeDexPage >= totalDexPages}
              onClick={() => setDexPage((p) => Math.min(totalDexPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-950 border border-white/15 disabled:opacity-35 cursor-pointer"
              aria-label="Trang sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
