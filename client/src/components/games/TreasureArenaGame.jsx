import React, { useState, useMemo, useEffect } from 'react';
import { Radar, Pickaxe, KeyRound, Crown, Flag, ScanLine } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { TreasureTileArt } from './GameArtworkKit.jsx';
import {
  generateTreasureIsland,
  getNextUniqueExerciseBatch
} from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playSonarPingSound
} from '../../utils/gameAudio.js';

const treasureLevelEngine = getGameLevelEngine('treasure');

const TREASURE_RULES = [
  { title: 'Thuật toán Radar Hot/Cold', detail: 'Đào ô trống trả về khoảng cách Manhattan |Δx|+|Δy| và mũi tên tới Chìa Khóa / Rương Thần gần nhất (🔥1 • 🟠2 • 🟡3 • ❄️≥4).' },
  { title: 'Máy Dò Hàng/Cột & Radar 3×3', detail: '🧲 Dò Hàng/Cột (×2) đếm chính xác số Chìa + Rương + Bẫy trên cả Hàng và Cột đi qua ô chọn! 📡 Radar 3×3 làm sáng mục tiêu trong vùng 9 ô.' },
  { title: 'Chuỗi Săn Báu (×1.0 → ×2.5)', detail: 'Đào liên tiếp không dính bẫy sẽ nhân tiền thưởng Xu & Ngọc Trai tối đa ×2.5! Thu đủ 3 🔑 để mở 👑 Rương Thần.' }
];

function coordOf(cell) {
  return `${String.fromCharCode(65 + cell.c)}${cell.r + 1}`;
}

function getRadarSignal(cell, cells, revealed) {
  const targets = cells.filter((c) => (c.kind === 'key' || c.kind === 'mythic') && !revealed.has(c.index));
  if (!targets.length) return { icon: '✓', text: 'ĐÃ LỘ HẾT', cls: 'text-emerald-300', dist: 0 };
  let best = targets[0];
  let minDist = Infinity;
  for (const t of targets) {
    const d = Math.abs(t.r - cell.r) + Math.abs(t.c - cell.c);
    if (d < minDist) { minDist = d; best = t; }
  }
  const arrow = best.r < cell.r ? '↑' : best.r > cell.r ? '↓' : best.c < cell.c ? '←' : '→';
  if (minDist === 1) return { icon: '🔥', text: `NÓNG ${arrow}1`, cls: 'text-rose-300', dist: 1 };
  if (minDist === 2) return { icon: '🟠', text: `ẤM ${arrow}2`, cls: 'text-amber-300', dist: 2 };
  if (minDist === 3) return { icon: '🟡', text: `NHẸ ${arrow}3`, cls: 'text-yellow-200', dist: 3 };
  return { icon: '❄️', text: `XA ${arrow}${minDist}`, cls: 'text-cyan-300', dist: minDist };
}

export default function TreasureArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => treasureLevelEngine.getProgress().currentLevel);
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
  const levelCfg = useMemo(() => treasureLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effTreasureTier = Math.max(tier, levelCfg.academicTier);
  const extraTraps = Math.min(3, Math.floor((levelCfg.extraTraps || 0) / 2));

  const [salt, setSalt] = useState(() => Number(coStudyRoom?.coPlaySession?.seed) || Date.now());
  const island = useMemo(() => generateTreasureIsland(effTreasureTier, salt, extraTraps), [effTreasureTier, salt, extraTraps]);
  const [revealed, setRevealed] = useState(() => new Set());
  const [scanned, setScanned] = useState(() => new Set());
  const [flagged, setFlagged] = useState(() => new Set());
  const [flagMode, setFlagMode] = useState(false);
  const [is3DIsland, setIs3DIsland] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 900 : true));
  const [burstKey, setBurstKey] = useState(0);
  const [shovels, setShovels] = useState(18);
  const [radars, setRadars] = useState(2);
  const [radarMode, setRadarMode] = useState(false);
  const [lineScans, setLineScans] = useState(2);
  const [lineScanMode, setLineScanMode] = useState(false);
  const [lineHighlight, setLineHighlight] = useState(null); // { r, c }
  const [digStreak, setDigStreak] = useState(0);
  const [keysFound, setKeysFound] = useState(0);
  const [lootCoins, setLootCoins] = useState(0);
  const [activeEvent, setActiveEvent] = useState(null);
  const [radarMap, setRadarMap] = useState({});
  const [status, setStatus] = useState('playing');
  const [sonarLog, setSonarLog] = useState(['Đã cập bến đảo kho báu 6×5. Dùng Sonar, Radar 3×3 & Máy Dò Hàng/Cột để truy tìm 3 Chìa Khóa!']);

  const streakMult = Number(Math.min(2.5, 1 + Math.floor(digStreak / 2) * 0.25).toFixed(2));
  const pushSonar = (msg) => setSonarLog((prev) => [msg, ...prev].slice(0, 10));

  // Sync identical 6x5 island & apply live teammate digs & shovel gifts!
  useEffect(() => {
    const sharedSeed = Number(coStudyRoom?.coPlaySession?.seed);
    if (coStudyRoom?.coPlaySession?.gameId === 'treasure' && sharedSeed && sharedSeed !== salt) {
      setSalt(sharedSeed);
    }
  }, [coStudyRoom?.coPlaySession?.seed, coStudyRoom?.coPlaySession?.gameId, salt]);

  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'treasure') return;
      if (ev.actionKind === 'peer_dig' && typeof ev.payload?.index === 'number') {
        const { index, coord, kind } = ev.payload;
        setRevealed((prev) => new Set([...prev, index]));
        if (kind === 'key') {
          setKeysFound((k) => Math.min(3, k + 1));
          setBurstKey((b) => b + 1);
          playMatchSound();
        }
        const msg = `⛏️ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} đào ô [${coord}]${kind === 'key' ? ' tìm thấy 🔑 CHÌA KHÓA!' : ' — đã mở chung trên đảo!'}`;
        setCoopBanner(msg);
        pushSonar(msg);
      } else if (ev.actionKind === 'gift_shovels') {
        setShovels((s) => s + 2);
        playMatchSound();
        setCoopBanner(`⛏️ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa tiếp sức +2 Lượt Đào!`);
      }
    });
  }, [coStudyRoom]);

  const remaining = useMemo(() => {
    const counts = { key: 0, mythic: 0, trap: 0, shovel: 0, pearl: 0, coin: 0, hiddenTotal: 0 };
    for (const c of island.cells) {
      if (!revealed.has(c.index)) {
        counts.hiddenTotal += 1;
        if (Object.prototype.hasOwnProperty.call(counts, c.kind)) counts[c.kind] += 1;
      }
    }
    return counts;
  }, [island.cells, revealed]);

  const keyChancePct = remaining.hiddenTotal > 0
    ? Math.round(((remaining.key + remaining.mythic) / remaining.hiddenTotal) * 100)
    : 0;

  const resetIsland = () => {
    setSalt(Date.now()); setRevealed(new Set()); setScanned(new Set()); setFlagged(new Set());
    setFlagMode(false); setBurstKey(0); setShovels(18); setRadars(2); setRadarMode(false);
    setLineScans(2); setLineScanMode(false); setLineHighlight(null); setDigStreak(0);
    setKeysFound(0); setLootCoins(0); setActiveEvent(null); setRadarMap({}); setStatus('playing');
    setSonarLog(['Đã chuyển sang hải đồ đảo kho báu mới 6×5!']);
  };

  const toggleFlagCell = (cell, e) => {
    if (e) e.preventDefault();
    if (status !== 'playing' || revealed.has(cell.index)) return;
    playClickSound();
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(cell.index)) next.delete(cell.index);
      else next.add(cell.index);
      return next;
    });
  };

  const spendShovel = (amount = 1) => {
    setShovels((prev) => {
      const next = Math.max(0, prev - amount);
      if (next <= 0) setStatus('out_of_shovels');
      return next;
    });
  };

  const handleCellClick = (cell) => {
    if (status !== 'playing' || activeEvent) return;
    const coord = coordOf(cell);

    // 1. Line Scan (Row + Column Deduction!)
    if (lineScanMode && lineScans > 0) {
      const rowCells = island.cells.filter((c) => c.r === cell.r && !revealed.has(c.index));
      const colCells = island.cells.filter((c) => c.c === cell.c && !revealed.has(c.index));
      const rowTargets = rowCells.filter((c) => c.kind === 'key' || c.kind === 'mythic').length;
      const colTargets = colCells.filter((c) => c.kind === 'key' || c.kind === 'mythic').length;
      const rowTraps = rowCells.filter((c) => c.kind === 'trap').length;
      const colTraps = colCells.filter((c) => c.kind === 'trap').length;
      playSonarPingSound(rowTargets + colTargets > 0 ? 1 : 4);
      setLineScans((n) => n - 1);
      setLineScanMode(false);
      setLineHighlight({ r: cell.r, c: cell.c });
      setTimeout(() => setLineHighlight(null), 2400);
      pushSonar(
        `🧲 Dò [${coord}]: Hàng ${cell.r + 1} (${rowTargets} 🔑👑, ${rowTraps} 🕸️) • Cột ${String.fromCharCode(65 + cell.c)} (${colTargets} 🔑👑, ${colTraps} 🕸️)`
      );
      return;
    }

    // 2. Radar 3x3 Area Scan
    if (radarMode && radars > 0) {
      playHintSound();
      const area = island.cells.filter((c) => Math.abs(c.r - cell.r) <= 1 && Math.abs(c.c - cell.c) <= 1);
      const hits = area.filter((c) => (c.kind === 'key' || c.kind === 'mythic') && !revealed.has(c.index));
      setScanned((prev) => new Set([...prev, ...hits.map((h) => h.index)]));
      setRadars((r) => r - 1);
      setRadarMode(false);
      pushSonar(`[${coord}] Quét Radar 3×3: Phát hiện ${hits.length} mục tiêu phát sáng!`);
      return;
    }

    if (flagMode && !revealed.has(cell.index)) {
      toggleFlagCell(cell);
      return;
    }
    if (flagged.has(cell.index) && !revealed.has(cell.index)) {
      pushSonar(`[${coord}] Đang cắm cờ 🚩 bảo vệ — tắt cờ trước khi đào!`);
      return;
    }

    if (revealed.has(cell.index) && cell.kind !== 'mythic') return;
    playClickSound();

    if (cell.kind === 'mythic') {
      setRevealed((prev) => new Set([...prev, cell.index]));
      if (keysFound < 3) {
        pushSonar(`[${coord}] Tìm thấy Rương Thần 👑! Còn thiếu ${3 - keysFound} Chìa Khóa 🔑.`);
        return;
      }
      const batch = getNextUniqueExerciseBatch({
        mode: 'vi_to_build', langFilter, tier: Math.min(8, effTreasureTier + 1), count: 1,
        seenIds: arenaState?.seenByMode?.vi_to_build || [], sessionSalt: Date.now() + 999,
        sourceBucket: 'game_treasure'
      });
      setActiveEvent({ index: cell.index, coord, type: 'mythic', exercises: batch });
      return;
    }

    if (cell.kind === 'key') {
      const batch = getNextUniqueExerciseBatch({
        mode: 'mixed', langFilter, tier: effTreasureTier, count: 1,
        seenIds: arenaState?.seenByMode?.mixed || [], sessionSalt: Date.now() + cell.index * 67,
        sourceBucket: 'game_treasure'
      });
      setActiveEvent({ index: cell.index, coord, type: 'key', exercises: batch });
      return;
    }

    if (cell.kind === 'trap') {
      setRevealed((prev) => new Set([...prev, cell.index]));
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq', langFilter, tier: effTreasureTier, count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [], sessionSalt: Date.now() + cell.index * 41,
        sourceBucket: 'game_treasure'
      });
      pushSonar(`[${coord}] 🕸️ Dính Bẫy Cát Lún! Giải đúng để thoát miễn phí & giữ chuỗi.`);
      setActiveEvent({ index: cell.index, coord, type: 'trap', exercises: batch });
      return;
    }

    const nextRev = new Set([...revealed, cell.index]);
    setRevealed(nextRev);
    if (coStudyRoom?.isInRoom) {
      coStudyRoom.sendCoPlayGameAction('treasure', 'peer_dig', { index: cell.index, coord, kind: cell.kind }, { summary: `đào ô [${coord}] trên đảo kho báu`, emoji: '⛏️' });
      coStudyRoom.publishCoPlayTelemetry({ kind: 'game', gameId: 'treasure', activityTitle: '🏝️ Săn Kho Báu Chung 6×5', score: lootCoins + keysFound * 150, level: gameLevel, status: 'active' });
    }
    const nextStreak = digStreak + 1;
    setDigStreak(nextStreak);
    const nextMult = Number(Math.min(2.5, 1 + Math.floor(nextStreak / 2) * 0.25).toFixed(2));

    if (cell.kind === 'coin') {
      const amt = Math.round(15 * nextMult);
      playMatchSound(); setLootCoins((c) => c + amt); pushSonar(`[${coord}] 🪙 Túi xu hải tặc (+${amt} xu • ×${nextMult})!`); spendShovel(1);
    } else if (cell.kind === 'pearl') {
      const amt = Math.round(35 * nextMult);
      playMatchSound(); setBurstKey((k) => k + 1); setLootCoins((c) => c + amt); pushSonar(`[${coord}] 🫧 Ngọc trai đại dương (+${amt} xu • ×${nextMult})!`); spendShovel(1);
    } else if (cell.kind === 'shovel') {
      playMatchSound(); setShovels((s) => s + 4); pushSonar(`[${coord}] ⛏️ Rương tiếp sức (+4 lượt đào)!`);
    } else {
      const sig = getRadarSignal(cell, island.cells, nextRev);
      playSonarPingSound(sig.dist);
      setRadarMap((prev) => ({ ...prev, [cell.index]: sig }));
      pushSonar(`[${coord}] Radar: ${sig.icon} ${sig.text}`);
      spendShovel(1);
    }
  };

  const handleEventComplete = (res) => {
    if (!activeEvent) return;
    const ok = res.correct > 0;
    if (activeEvent.type === 'trap') {
      if (ok) {
        pushSonar(`[${activeEvent.coord}] ✓ Thoát bẫy ngoạn mục! (0 lượt mất, giữ nguyên Chuỗi ×${streakMult})`);
      } else {
        playMismatchSound();
        setDigStreak(0);
        pushSonar(`[${activeEvent.coord}] ✕ Trượt bẫy (-2 lượt đào, đứt Chuỗi).`);
        spendShovel(2);
      }
    } else if (activeEvent.type === 'key') {
      if (ok) {
        setRevealed((prev) => new Set([...prev, activeEvent.index]));
        setKeysFound((k) => k + 1);
        setDigStreak((s) => s + 2);
        setBurstKey((k) => k + 1);
        pushSonar(`[${activeEvent.coord}] 🔑 Thu phục Chìa Khóa Vàng ${keysFound + 1}/3 (+2 Chuỗi)!`);
      } else {
        setDigStreak(0);
        pushSonar(`[${activeEvent.coord}] 🔒 Chưa mở được chìa (-1 lượt đào).`);
        spendShovel(1);
      }
    } else if (activeEvent.type === 'mythic' && ok) {
      setStatus('won');
      setBurstKey((k) => k + 1);
      playVictorySound();
      const bonus = Math.round(lootCoins * levelCfg.rewardMult);
      const nextProg = treasureLevelEngine.completeLevel(gameLevel, shovels >= 6 ? 3 : 2, bonus);
      setGameLevel(nextProg.currentLevel);
      const saved = recordArenaSessionResult({
        mode: 'mixed', gameId: 'treasure', tier: effTreasureTier, solved: 4, correct: 4,
        sessionBestStreak: Math.max(4, digStreak), exerciseIds: res.exerciseIds || [], treasureFound: true,
        bonusCoins: bonus
      });
      onStateUpdated?.(saved);
    }
    setActiveEvent(null);
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="SUY LUẬN RADAR • HẢI ĐỒ 6×5"
        badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/40"
        title="Săn Tìm Kho Báu Đại Dương"
        subtitle={`Rương Thần đã mở: ${arenaState?.games?.treasuresFound || 0} • Bẫy trên đảo: ${island.trapTotal || 3}`}
        objective={
          lineScanMode
            ? '🧲 DÒ HÀNG & CỘT: Bấm vào bất kỳ ô nào để đếm Chìa/Rương & Bẫy dọc cả Hàng + Cột!'
            : radarMode
            ? '📡 RADAR 3×3: Bấm vào 1 ô để quét vùng 9 ô xung quanh!'
            : `Kết hợp Sonar Hot/Cold, Radar & Máy Dò Hàng/Cột — Chuỗi săn báu hiện tại: ×${streakMult}`
        }
        accentGrad="from-amber-950 via-orange-950 to-slate-900"
        stats={[
          { label: 'Chìa khóa', value: `${keysFound}/3 🔑`, tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Lượt đào', value: `${shovels} ⛏️`, tone: shovels <= 4 ? 'border-rose-400 text-rose-200' : 'border-cyan-400/40 text-cyan-200' },
          { label: 'Chuỗi săn', value: `×${streakMult} 🔥`, tone: 'border-fuchsia-400/40 text-fuchsia-200' },
          { label: 'Xu nhặt', value: `${lootCoins} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' }
        ]}
        rules={TREASURE_RULES}
        level100={{
          gameId: 'treasure',
          level: gameLevel,
          onSelectLevel: (lv) => {
            setGameLevel(lv);
            resetIsland();
          }
        }}
        onClose={onClose}
        rightExtra={
          <button
            type="button"
            onClick={() => { playClickSound(); setIs3DIsland((v) => !v); }}
            className={`arena-tactile-btn arena-btn-3d inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-black border cursor-pointer ${
              is3DIsland ? 'bg-amber-500/30 border-amber-300 text-amber-100' : 'bg-white/10 border-white/15 text-slate-300'
            }`}
            title="Chuyển góc nhìn hải đồ 3D nghiêng / 2D phẳng"
          >
            <span>{is3DIsland ? '🧊 3D' : '🗺️ 2D'}</span>
          </button>
        }
      />

      <CoPlayLiveActionBar
        gameId="treasure"
        modeBadge="🏝️ CO-OP ĐÀO CHUNG ĐẢO 6×5"
        statusText={`Chìa khóa chung: ${keysFound}/3 🔑 • Ô bạn đào sẽ mở trực tiếp trên hải đồ của cả phòng!`}
        liveBanner={coopBanner}
        quickActions={[
          {
            id: 'gift_shovels',
            emoji: '⛏️',
            label: 'Tiếp Sức +2 Xẻng',
            tone: 'bg-amber-400 text-slate-950 border-amber-200',
            onClick: () => {
              coStudyRoom?.sendCoPlayGameAction('treasure', 'gift_shovels', {}, { summary: 'tiếp sức +2 Lượt Đào cho cả đội!', emoji: '⛏️' });
              setCoopBanner('⛏️ Đã gửi +2 Lượt Đào hỗ trợ bạn cùng phòng!');
            }
          }
        ]}
        choiceProposal={{
          title: 'Cùng chọn khu vực đào Kho Báu 6×5:',
          subtitle: 'Thống nhất vùng đảo để tìm đủ 3 Chìa Khóa nhanh nhất!',
          options: [
            { id: 'top_left', emoji: '↖️', label: 'Đào góc trên trái (A1–C2)' },
            { id: 'center', emoji: '🎯', label: 'Đào trung tâm đảo (C2–D4)' },
            { id: 'radar', emoji: '📡', label: 'Dùng Radar 3×3 quét trước' },
            { id: 'bottom', emoji: '↘️', label: 'Đào góc dưới phải (D4–F5)' }
          ]
        }}
      />

      {activeEvent ? (
        <SuperExerciseRunner
          exercises={activeEvent.exercises}
          title={
            activeEvent.type === 'mythic' ? `👑 BOSS RƯƠNG THẦN [${activeEvent.coord}]` :
            activeEvent.type === 'trap' ? `🕸️ THOÁT BẪY CÁT LÚN [${activeEvent.coord}]` :
            `🔑 MỞ RƯƠNG CHÌA KHÓA [${activeEvent.coord}]`
          }
          subtitle="Giải đúng để thu phục báu vật hoặc thoát bẫy giữ chuỗi"
          tier={effTreasureTier}
          secondsPerQuestion={levelCfg.questionTimerSec}
          singleQuestionMode
          onComplete={handleEventComplete}
          onCancel={() => setActiveEvent(null)}
        />
      ) : status !== 'playing' ? (
        <div className="arena-panel-accent rounded-3xl p-8 text-center space-y-4">
          <div className="flex justify-center">
            <TreasureTileArt kind={status === 'won' ? 'mythic' : 'shovel'} size={68} />
          </div>
          <h3 className="text-2xl font-black text-amber-300">
            {status === 'won' ? 'Mở Khóa Kho Báu Thần Thoại Thành Công!' : 'Hết Lượt Đào Trên Hải Đồ!'}
          </h3>
          <p className="text-sm text-slate-300">Chìa khóa: <strong>{keysFound}/3</strong> • Chuỗi săn: <strong>×{streakMult}</strong> • Chiến lợi phẩm: <strong>{lootCoins} xu</strong></p>
          <div className="flex justify-center gap-3 pt-2">
            <button type="button" data-sparkle-click="true" onClick={resetIsland} className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-sm cursor-pointer">
              ▶ Ra Khơi Hải Đồ Mới
            </button>
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
              Quay Về Sảnh
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: 6x5 Nautical Coordinate Grid with Bespoke SVG Tiles */}
          <div className="relative lg:col-span-8 arena-panel arena-grid-bg arena-reticle rounded-3xl p-3 sm:p-5 space-y-2.5 sm:space-y-3 overflow-hidden">
            <CelebrationBurst burstKey={burstKey} />
            {/* Key Vault Progress + 4 Balanced Toolbar Actions */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 pb-2 border-b border-white/10">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                {[1, 2, 3].map((k) => (
                  <div key={k} className={`px-2 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1 ${
                    keysFound >= k ? 'bg-amber-400 text-slate-950 border-yellow-200' : 'bg-slate-950/80 text-slate-500 border-white/10'
                  }`}>
                    <KeyRound className="w-3 h-3" /> #{k}
                  </div>
                ))}
                <span className="text-slate-500 font-black">→</span>
                <div className={`px-2 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1 ${
                  keysFound >= 3 ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-white' : 'bg-slate-950/80 text-slate-500 border-white/10'
                }`}>
                  <Crown className="w-3 h-3" /> {keysFound >= 3 ? 'MỞ NGAY!' : 'KHÓA'}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => { setFlagMode((f) => !f); setRadarMode(false); setLineScanMode(false); }}
                  className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                    flagMode ? 'bg-rose-400 text-slate-950 border-white' : 'bg-rose-500/20 border-rose-400/40 text-rose-100'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Cờ ({flagged.size})</span>
                </button>
                <button
                  type="button"
                  disabled={radars <= 0}
                  onClick={() => { setRadarMode((m) => !m); setFlagMode(false); setLineScanMode(false); }}
                  className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer disabled:opacity-35 ${
                    radarMode ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                  }`}
                >
                  <Radar className="w-3.5 h-3.5" />
                  <span>3×3 (×{radars})</span>
                </button>
                <button
                  type="button"
                  data-treasure-linescan-btn="true"
                  disabled={lineScans <= 0}
                  onClick={() => { setLineScanMode((m) => !m); setFlagMode(false); setRadarMode(false); }}
                  className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer disabled:opacity-35 ${
                    lineScanMode ? 'bg-fuchsia-400 text-slate-950 border-white' : 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-100'
                  }`}
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Dò H/C (×{lineScans})</span>
                </button>
              </div>
            </div>

            <div className={`arena-board-3d-scene ${is3DIsland ? 'pt-1 pb-6 sm:pb-9 px-1' : ''}`}>
              <div className={`arena-board-3d-plane space-y-1.5 sm:space-y-2 rounded-2xl ${is3DIsland ? 'arena-board-3d-tilted p-2 sm:p-2.5 bg-slate-950/55 border border-amber-400/20' : ''}`}>
                <div className="grid grid-cols-6 gap-1 sm:gap-2 pl-4 sm:pl-6">
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((col) => (
                    <div key={col} className="arena-map-coord text-center">{col}</div>
                  ))}
                </div>

                <div className="space-y-1 sm:space-y-2">
                  {[0, 1, 2, 3, 4].map((r) => (
                    <div key={r} className="flex items-center gap-1 sm:gap-2">
                      <div className="arena-map-coord w-3 sm:w-4 text-right shrink-0">{r + 1}</div>
                      <div className="flex-1 grid grid-cols-6 gap-1 sm:gap-2">
                        {island.cells.slice(r * 6, r * 6 + 6).map((cell) => {
                          const isOpen = revealed.has(cell.index);
                          const isPinged = scanned.has(cell.index) && !isOpen;
                          const isFlagged = flagged.has(cell.index) && !isOpen;
                          const isCrosshair = lineHighlight && (lineHighlight.r === cell.r || lineHighlight.c === cell.c);
                          const sig = radarMap[cell.index];

                          let artNode = <TreasureTileArt kind="terrain" terrainId={cell.terrain.id} size={28} />;
                          let label = cell.terrain.label;
                          let cls = 'bg-slate-800/90 hover:bg-amber-900/45 border-white/15 text-slate-200';

                          if (isFlagged) {
                            artNode = <span className="text-lg sm:text-2xl leading-none">🚩</span>;
                            label = 'Đánh dấu';
                            cls = 'bg-rose-500/25 border-rose-300 text-rose-100';
                          } else if (isPinged) {
                            artNode = <span className="text-lg sm:text-2xl leading-none">📡</span>;
                            label = 'MỤC TIÊU!';
                            cls = 'bg-cyan-500/25 border-cyan-300 text-cyan-100 ring-1 ring-cyan-300';
                          }

                          if (isOpen) {
                            if (cell.kind === 'key') { artNode = <TreasureTileArt kind="key" size={28} />; label = 'Đã lấy'; cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200'; }
                            else if (cell.kind === 'mythic') {
                              artNode = <TreasureTileArt kind="mythic" size={28} />;
                              label = keysFound >= 3 ? 'MỞ NGAY!' : `Thiếu ${3 - keysFound}🔑`;
                              cls = keysFound >= 3 ? 'bg-gradient-to-br from-amber-400 to-pink-500 border-white text-slate-950' : 'bg-purple-500/25 border-purple-400 text-purple-100';
                            } else if (cell.kind === 'coin') { artNode = <TreasureTileArt kind="coin" size={26} />; label = '+Xu'; cls = 'bg-amber-500/20 border-amber-400/45 text-amber-200'; }
                            else if (cell.kind === 'pearl') { artNode = <TreasureTileArt kind="pearl" size={26} />; label = '+Ngọc'; cls = 'bg-pink-500/20 border-pink-400/45 text-pink-200'; }
                            else if (cell.kind === 'shovel') { artNode = <TreasureTileArt kind="shovel" size={26} />; label = '+4 lượt'; cls = 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'; }
                            else if (cell.kind === 'trap') { artNode = <TreasureTileArt kind="trap" size={26} />; label = 'Cát lún'; cls = 'bg-rose-500/15 border-rose-400/40 text-rose-200'; }
                            else {
                              artNode = <span className="text-base sm:text-xl leading-none">{sig?.icon || '·'}</span>;
                              label = sig?.text || 'Trống';
                              const heatBg = sig?.icon === '🔥' ? 'bg-rose-950/75 border-rose-400/55' : sig?.icon === '🟠' ? 'bg-amber-950/70 border-amber-400/45' : sig?.icon === '🟡' ? 'bg-yellow-950/60 border-yellow-400/35' : 'bg-slate-950/85 border-white/10';
                              cls = `${heatBg} ${sig?.cls || 'text-slate-400'}`;
                            }
                          }

                          return (
                            <button
                              key={isOpen ? `open_${cell.index}` : `closed_${cell.index}`}
                              type="button"
                              onClick={() => handleCellClick(cell)}
                              onContextMenu={(e) => toggleFlagCell(cell, e)}
                              className={`relative min-h-[56px] sm:min-h-[70px] rounded-xl border px-0.5 py-1.5 sm:p-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer touch-manipulation ${isOpen ? 'arena-flip-reveal-once' : 'arena-tile-3d'} ${isCrosshair ? 'ring-2 ring-fuchsia-400' : ''} ${cls}`}
                            >
                              <span className="hidden sm:inline absolute top-0.5 left-1 text-[8px] font-bold opacity-45">{coordOf(cell)}</span>
                              <div className="arena-pawn-3d flex items-center justify-center">{artNode}</div>
                              <span className="text-[7.5px] sm:text-[10px] font-black text-center leading-tight truncate max-w-full px-0.5">{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Sonar Intelligence & Remaining Manifest */}
          <div className="lg:col-span-4 space-y-4">
            <div className="arena-panel rounded-3xl p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                <span className="text-[11px] font-black tracking-wider text-amber-300 uppercase">Bảng Kiểm Kê Còn Ẩn</span>
                <span className="text-[10px] font-black text-cyan-300 inline-flex items-center gap-1"><Pickaxe className="w-3 h-3" /> Trúng: {keyChancePct}%</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { icon: '🔑', label: 'Chìa Khóa', val: remaining.key, max: 3, cls: 'text-amber-300' },
                  { icon: '👑', label: 'Rương Thần', val: remaining.mythic, max: 1, cls: 'text-pink-300' },
                  { icon: '🕸️', label: 'Bẫy Cát Lún', val: remaining.trap, max: island.trapTotal || 3, cls: 'text-rose-300' },
                  { icon: '⛏️', label: 'Cuốc +4', val: remaining.shovel, max: 1, cls: 'text-cyan-300' },
                  { icon: '🫧', label: 'Ngọc Trai', val: remaining.pearl, max: 2, cls: 'text-fuchsia-300' },
                  { icon: '🪙', label: 'Túi Xu', val: remaining.coin, max: 5, cls: 'text-yellow-300' }
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-slate-950/75 border border-white/10 px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-300">{m.icon} {m.label}</span>
                    <span className={`font-black text-xs ${m.cls}`}>{m.val}/{m.max}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-1.5 flex flex-wrap justify-between text-[10px] font-bold">
                <span className="text-rose-300">🔥 1 ô</span>
                <span className="text-amber-300">🟠 2 ô</span>
                <span className="text-yellow-200">🟡 3 ô</span>
                <span className="text-cyan-300">❄️ ≥4 ô</span>
              </div>
            </div>

            <div className="arena-panel rounded-3xl p-4 space-y-2">
              <div className="text-[11px] font-black tracking-wider text-cyan-300 uppercase pb-1 border-b border-white/10">
                Nhật Ký Tín Hiệu Sonar
              </div>
              <div className="space-y-1.5 max-h-[210px] overflow-y-auto text-[11px]">
                {sonarLog.map((line, i) => (
                  <div key={i} className={`rounded-lg px-2.5 py-1.5 border ${i === 0 ? 'bg-amber-500/15 border-amber-400/40 text-amber-100 font-bold' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
