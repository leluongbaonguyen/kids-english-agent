import React, { useState, useMemo } from 'react';
import { Radar, Pickaxe, KeyRound, Crown, Flag } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, CelebrationBurst } from './GameStudioHud.jsx';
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
  playHintSound
} from '../../utils/gameAudio.js';

const treasureLevelEngine = getGameLevelEngine('treasure');

const TREASURE_RULES = [
  { title: 'Thuật toán Radar Hot/Cold', detail: 'Đào ô trống trả về khoảng cách Manhattan |Δx|+|Δy| và mũi tên tới Chìa Khóa / Rương Thần gần nhất (🔥1 • 🟠2 • 🟡3 • ❄️≥4).' },
  { title: 'Điều kiện mở Rương Thần', detail: 'Thu đủ 3 Chìa Khóa Vàng 🔑 (giải đúng 1 câu/chìa) sau đó bấm Rương Thần 👑 và vượt câu Boss cuối cùng.' },
  { title: 'Quét Radar 3×3 & Bẫy Cát Lún', detail: 'Radar 3×3 làm lộ vị trí chìa/rương trong vùng 9 ô. Dính bẫy 🕸️: giải đúng 1 câu để thoát miễn phí, sai mất 2 lượt đào!' }
];

function coordOf(cell) {
  return `${String.fromCharCode(65 + cell.c)}${cell.r + 1}`;
}

function getRadarSignal(cell, cells, revealed) {
  const targets = cells.filter((c) => (c.kind === 'key' || c.kind === 'mythic') && !revealed.has(c.index));
  if (!targets.length) return { icon: '✓', text: 'ĐÃ LỘ HẾT', cls: 'text-emerald-300' };
  let best = targets[0];
  let minDist = Infinity;
  for (const t of targets) {
    const d = Math.abs(t.r - cell.r) + Math.abs(t.c - cell.c);
    if (d < minDist) { minDist = d; best = t; }
  }
  const arrow = best.r < cell.r ? '↑' : best.r > cell.r ? '↓' : best.c < cell.c ? '←' : '→';
  if (minDist === 1) return { icon: '🔥', text: `NÓNG ${arrow}1`, cls: 'text-rose-300' };
  if (minDist === 2) return { icon: '🟠', text: `ẤM ${arrow}2`, cls: 'text-amber-300' };
  if (minDist === 3) return { icon: '🟡', text: `NHẸ ${arrow}3`, cls: 'text-yellow-200' };
  return { icon: '❄️', text: `XA ${arrow}${minDist}`, cls: 'text-cyan-300' };
}

export default function TreasureArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => treasureLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => treasureLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effTreasureTier = Math.max(tier, levelCfg.academicTier);
  const [salt, setSalt] = useState(() => Date.now());
  const island = useMemo(() => generateTreasureIsland(tier, salt), [tier, salt]);
  const [revealed, setRevealed] = useState(() => new Set());
  const [scanned, setScanned] = useState(() => new Set());
  const [flagged, setFlagged] = useState(() => new Set());
  const [flagMode, setFlagMode] = useState(false);
  const [is3DIsland, setIs3DIsland] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 900 : true));
  const [burstKey, setBurstKey] = useState(0);
  const [shovels, setShovels] = useState(18);
  const [radars, setRadars] = useState(2);
  const [radarMode, setRadarMode] = useState(false);
  const [keysFound, setKeysFound] = useState(0);
  const [lootCoins, setLootCoins] = useState(0);
  const [activeEvent, setActiveEvent] = useState(null);
  const [radarMap, setRadarMap] = useState({});
  const [status, setStatus] = useState('playing');
  const [sonarLog, setSonarLog] = useState(['Đã cập bến đảo kho báu 6×5. Chọn 1 tọa độ để bắt đầu dò Sonar!']);

  const pushSonar = (msg) => setSonarLog((prev) => [msg, ...prev].slice(0, 8));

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
    setSalt(Date.now()); setRevealed(new Set()); setScanned(new Set()); setFlagged(new Set()); setFlagMode(false); setBurstKey(0);
    setShovels(18); setRadars(2); setRadarMode(false); setKeysFound(0);
    setLootCoins(0); setActiveEvent(null); setRadarMap({}); setStatus('playing');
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
        mode: 'vi_to_build', langFilter, tier: Math.min(8, tier + 1), count: 1,
        seenIds: arenaState?.seenByMode?.vi_to_build || [], sessionSalt: Date.now() + 999
      });
      setActiveEvent({ index: cell.index, coord, type: 'mythic', exercises: batch });
      return;
    }

    if (cell.kind === 'key') {
      const batch = getNextUniqueExerciseBatch({
        mode: 'mixed', langFilter, tier, count: 1,
        seenIds: arenaState?.seenByMode?.mixed || [], sessionSalt: Date.now() + cell.index * 67
      });
      setActiveEvent({ index: cell.index, coord, type: 'key', exercises: batch });
      return;
    }

    if (cell.kind === 'trap') {
      setRevealed((prev) => new Set([...prev, cell.index]));
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq', langFilter, tier, count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [], sessionSalt: Date.now() + cell.index * 41
      });
      pushSonar(`[${coord}] 🕸️ Dính Bẫy Cát Lún! Giải đúng để thoát miễn phí.`);
      setActiveEvent({ index: cell.index, coord, type: 'trap', exercises: batch });
      return;
    }

    const nextRev = new Set([...revealed, cell.index]);
    setRevealed(nextRev);
    if (cell.kind === 'coin') {
      playMatchSound(); setLootCoins((c) => c + 15); pushSonar(`[${coord}] 🪙 Túi xu hải tặc (+15 xu).`); spendShovel(1);
    } else if (cell.kind === 'pearl') {
      playMatchSound(); setLootCoins((c) => c + 35); pushSonar(`[${coord}] 🫧 Ngọc trai đại dương (+35 xu).`); spendShovel(1);
    } else if (cell.kind === 'shovel') {
      playMatchSound(); setShovels((s) => s + 4); pushSonar(`[${coord}] ⛏️ Rương tiếp sức (+4 lượt đào).`);
    } else {
      const sig = getRadarSignal(cell, island.cells, nextRev);
      setRadarMap((prev) => ({ ...prev, [cell.index]: sig }));
      pushSonar(`[${coord}] Radar: ${sig.icon} ${sig.text}`);
      spendShovel(1);
    }
  };

  const handleEventComplete = (res) => {
    if (!activeEvent) return;
    const ok = res.correct > 0;
    if (activeEvent.type === 'trap') {
      if (ok) pushSonar(`[${activeEvent.coord}] ✓ Thoát bẫy thành công! (0 lượt mất)`);
      else { playMismatchSound(); pushSonar(`[${activeEvent.coord}] ✕ Trượt bẫy (-2 lượt đào).`); spendShovel(2); }
    } else if (activeEvent.type === 'key') {
      if (ok) {
        setRevealed((prev) => new Set([...prev, activeEvent.index]));
        setKeysFound((k) => k + 1);
        setBurstKey((k) => k + 1);
        pushSonar(`[${activeEvent.coord}] 🔑 Thu phục Chìa Khóa Vàng ${keysFound + 1}/3!`);
      } else {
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
        sessionBestStreak: 4, exerciseIds: res.exerciseIds || [], treasureFound: true,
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
        title="Săn Tìm Kho Báu Vũ Trụ"
        subtitle={`Đã mở khóa: ${arenaState?.games?.treasuresFound || 0} Rương Thần • Ô chưa đào: ${remaining.hiddenTotal}/30`}
        objective={radarMode ? 'CHẾ ĐỘ RADAR 3×3: Bấm vào bất kỳ ô nào trên hải đồ để quét vùng 9 ô!' : 'Kết hợp Radar Hot/Cold & Bảng Kiểm Kê để tìm đủ 3 🔑 → Mở 👑 Rương Thần'}
        accentGrad="from-amber-950 via-orange-950 to-slate-900"
        stats={[
          { label: 'Chìa khóa', value: `${keysFound} / 3 🔑`, tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Lượt đào', value: `${shovels} ⛏️`, tone: shovels <= 4 ? 'border-rose-400 text-rose-200' : 'border-cyan-400/40 text-cyan-200' },
          { label: 'Radar 3×3', value: `×${radars} 📡`, tone: 'border-sky-400/40 text-sky-200' },
          { label: 'Xu nhặt', value: `${lootCoins} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' }
        ]}
        rules={TREASURE_RULES}
        level100={{
          gameId: 'treasure',
          level: gameLevel,
          onSelectLevel: (lv) => {
            setGameLevel(lv);
            setSalt(Date.now());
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

      {activeEvent ? (
        <SuperExerciseRunner
          exercises={activeEvent.exercises}
          title={
            activeEvent.type === 'mythic' ? `👑 BOSS RƯƠNG THẦN [${activeEvent.coord}]` :
            activeEvent.type === 'trap' ? `🕸️ THOÁT BẪY CÁT LÚN [${activeEvent.coord}]` :
            `🔑 MỞ RƯƠNG CHÌA KHÓA [${activeEvent.coord}]`
          }
          subtitle="Giải đúng để thu phục báu vật hoặc thoát bẫy miễn phí"
          tier={tier}
          singleQuestionMode
          onComplete={handleEventComplete}
          onCancel={() => setActiveEvent(null)}
        />
      ) : status !== 'playing' ? (
        <div className="arena-panel-accent rounded-3xl p-8 text-center space-y-4">
          <div className="text-6xl">{status === 'won' ? '👑💎' : '⛏️🏝️'}</div>
          <h3 className="text-2xl font-black text-amber-300">
            {status === 'won' ? 'Mở Khóa Kho Báu Thần Thoại Thành Công!' : 'Hết Lượt Đào Trên Hải Đồ!'}
          </h3>
          <p className="text-sm text-slate-300">Chìa khóa: <strong>{keysFound}/3</strong> • Chiến lợi phẩm: <strong>{lootCoins} xu</strong></p>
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
          {/* LEFT: 6x5 Nautical Coordinate Grid */}
          <div className="relative lg:col-span-8 arena-panel arena-grid-bg arena-reticle rounded-3xl p-3 sm:p-5 space-y-2.5 sm:space-y-3 overflow-hidden">
            <CelebrationBurst burstKey={burstKey} />
            {/* Key Vault Progress Bar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 pb-2 border-b border-white/10">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 flex-wrap">
                {[1, 2, 3].map((k) => (
                  <div key={k} className={`px-2 sm:px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-black flex items-center gap-1 ${
                    keysFound >= k ? 'bg-amber-400 text-slate-950 border-yellow-200' : 'bg-slate-950/80 text-slate-500 border-white/10'
                  }`}>
                    <KeyRound className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> #{k}
                  </div>
                ))}
                <span className="text-slate-500 font-black">→</span>
                <div className={`px-2 sm:px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-black flex items-center gap-1 ${
                  keysFound >= 3 ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-white' : 'bg-slate-950/80 text-slate-500 border-white/10'
                }`}>
                  <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {keysFound >= 3 ? 'MỞ NGAY!' : 'KHÓA'}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => { setFlagMode((f) => !f); setRadarMode(false); }}
                  className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer ${
                    flagMode ? 'bg-rose-400 text-slate-950 border-white' : 'bg-rose-500/20 border-rose-400/40 text-rose-100'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{flagMode ? 'Đang cắm cờ' : `Cắm cờ (${flagged.size})`}</span>
                </button>
                <button
                  type="button"
                  disabled={radars <= 0}
                  onClick={() => { setRadarMode((m) => !m); setFlagMode(false); }}
                  className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer disabled:opacity-35 ${
                    radarMode ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                  }`}
                >
                  <Radar className="w-3.5 h-3.5" />
                  <span>{radarMode ? 'Chọn tâm...' : `Radar 3×3 (×${radars})`}</span>
                </button>
              </div>
            </div>

            {/* Column Headers A-F */}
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
                      const sig = radarMap[cell.index];
                      let face = isFlagged ? '🚩' : isPinged ? '📡' : cell.terrain.emoji;
                      let label = isFlagged ? 'Đánh dấu' : isPinged ? 'MỤC TIÊU!' : cell.terrain.label;
                      let cls = isFlagged
                        ? 'bg-rose-500/25 border-rose-300 text-rose-100'
                        : isPinged
                          ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100 ring-1 ring-cyan-300'
                          : 'bg-slate-800/90 hover:bg-amber-900/45 border-white/15 text-slate-200';

                      if (isOpen) {
                        if (cell.kind === 'key') { face = '🔑'; label = 'Đã lấy'; cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200'; }
                        else if (cell.kind === 'mythic') {
                          face = '👑'; label = keysFound >= 3 ? 'MỞ NGAY!' : `Thiếu ${3 - keysFound}🔑`;
                          cls = keysFound >= 3 ? 'bg-gradient-to-br from-amber-400 to-pink-500 border-white text-slate-950' : 'bg-purple-500/25 border-purple-400 text-purple-100';
                        } else if (cell.kind === 'coin') { face = '🪙'; label = '+15 xu'; cls = 'bg-amber-500/20 border-amber-400/45 text-amber-200'; }
                        else if (cell.kind === 'pearl') { face = '🫧'; label = '+35 xu'; cls = 'bg-pink-500/20 border-pink-400/45 text-pink-200'; }
                        else if (cell.kind === 'shovel') { face = '⛏️'; label = '+4 lượt'; cls = 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'; }
                        else if (cell.kind === 'trap') { face = '🕸️'; label = 'Cát lún'; cls = 'bg-rose-500/15 border-rose-400/40 text-rose-200'; }
                        else {
                          face = sig?.icon || '·'; label = sig?.text || 'Trống';
                          const heatBg = sig?.icon === '🔥' ? 'bg-rose-950/75 border-rose-400/40' : sig?.icon === '🟠' ? 'bg-amber-950/70 border-amber-400/35' : sig?.icon === '🟡' ? 'bg-yellow-950/60 border-yellow-400/30' : 'bg-slate-950/85 border-white/10';
                          cls = `${heatBg} ${sig?.cls || 'text-slate-400'}`;
                        }
                      }

                      return (
                        <button
                          key={isOpen ? `open_${cell.index}` : `closed_${cell.index}`}
                          type="button"
                          onClick={() => handleCellClick(cell)}
                          onContextMenu={(e) => toggleFlagCell(cell, e)}
                          className={`relative min-h-[54px] sm:min-h-[68px] rounded-xl border px-0.5 py-1.5 sm:p-2.5 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer touch-manipulation ${isOpen ? 'arena-flip-reveal-once' : 'arena-tile-3d'} ${cls}`}
                        >
                          <span className="hidden sm:inline absolute top-0.5 left-1 text-[8px] font-bold opacity-45">{coordOf(cell)}</span>
                          <span className="arena-pawn-3d inline-block text-base sm:text-2xl leading-none">{face}</span>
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
                <span className="text-[10px] font-black text-cyan-300 inline-flex items-center gap-1"><Pickaxe className="w-3 h-3" /> Tỷ lệ trúng: {keyChancePct}%</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { icon: '🔑', label: 'Chìa Khóa', val: remaining.key, max: 3, cls: 'text-amber-300' },
                  { icon: '👑', label: 'Rương Thần', val: remaining.mythic, max: 1, cls: 'text-pink-300' },
                  { icon: '🕸️', label: 'Bẫy Cát Lún', val: remaining.trap, max: 3, cls: 'text-rose-300' },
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
