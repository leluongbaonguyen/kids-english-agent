import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Compass, Flame, KeyRound, Eye, EyeOff, Radio } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, CompassDialSvg, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { MazeTileArt } from './GameArtworkKit.jsx';
import {
  generatePlayableMaze,
  findShortestMazePath,
  getNextUniqueExerciseBatch,
  getPetEvolution
} from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import {
  playClickSound,
  playMatchSound,
  playVictorySound,
  playHintSound,
  playWarpSound,
  playSonarPingSound
} from '../../utils/gameAudio.js';

const mazeLevelEngine = getGameLevelEngine('maze');

const MAZE_RULES = [
  { title: 'Mê Cung BFS & Cổng Warp 🌀', detail: 'Thuật toán BFS bảo đảm 100% có đường tới 🏁. Trên mê cung 7×7 trở lên xuất hiện cặp Cổng Lượng Tử 🌀 giúp dịch chuyển tắt vượt kỷ lục BFS!' },
  { title: 'Combo Thám Hiểm & 3 Sao', detail: 'Đi liên tiếp qua ô mới tích Chuỗi Thám Hiểm (×1.0 → ×2.5 thưởng Đá Quý 💎). Đạt ⭐⭐⭐ khi bước ≤ BFS + 3!' },
  { title: '4 Thiết Bị Hỗ Trợ', detail: '[1] Soi sáng toàn bản đồ (4.5s) • [2] Đường ngắn nhất BFS (4 ô) • [3] Xung Sonar dò 💎/🔒 (hồi miễn phí sau 6 bước) • 🗝️ Chìa mở ngay cổng khóa.' }
];

export default function MazeArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => mazeLevelEngine.getProgress().currentLevel);
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
  const [peerPos, setPeerPos] = useState(null);
  const levelCfg = useMemo(() => mazeLevelEngine.getConfig(gameLevel), [gameLevel]);
  const [salt, setSalt] = useState(() => Number(coStudyRoom?.coPlaySession?.seed) || Date.now());
  const effMazeTier = Math.max(tier, levelCfg.academicTier);
  const maze = useMemo(() => generatePlayableMaze(effMazeTier, Math.max(1, Math.ceil(gameLevel / 10)), salt), [effMazeTier, gameLevel, salt]);
  const [pos, setPos] = useState(() => ({ ...maze.start }));
  const [visited, setVisited] = useState(() => new Set([`${maze.start.r},${maze.start.c}`]));
  const [openedGates, setOpenedGates] = useState(() => new Set());
  const [collectedGems, setCollectedGems] = useState(() => new Set());
  const [fogEnabled, setFogEnabled] = useState(true);
  const [is3DMaze, setIs3DMaze] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 900 : true));
  const [flareActive, setFlareActive] = useState(false);
  const [hintOrderMap, setHintOrderMap] = useState({});
  const [items, setItems] = useState({ torch: 2, compass: 2, key: 1 });
  const [activeGate, setActiveGate] = useState(null);
  const [steps, setSteps] = useState(0);
  const [exploreStreak, setExploreStreak] = useState(0);
  const [sonarCooldown, setSonarCooldown] = useState(0);
  const [sonarMsg, setSonarMsg] = useState('');
  const [solved, setSolved] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [escaped, setEscaped] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const flareTimerRef = useRef(null);
  const touchStartRef = useRef(null);

  const petEvo = getPetEvolution(arenaState?.pet?.xp || 0);
  const optimalSteps = Math.max(1, maze.pathLength - 1);
  const fogRadius = levelCfg.fogRadius || 2;
  const exploreMult = Number(Math.min(2.5, 1 + Math.floor(exploreStreak / 3) * 0.25).toFixed(2));
  const liveStars = steps <= optimalSteps + 3 ? 3 : steps <= optimalSteps + 8 ? 2 : 1;
  const openTileCount = useMemo(
    () => maze.grid.flat().filter((c) => c !== 'W').length,
    [maze.grid]
  );
  const exploredPct = Math.min(100, Math.round((visited.size / Math.max(1, openTileCount)) * 100));
  const cellPxStyle = `clamp(25px, ${maze.size >= 9 ? '8.4vw' : maze.size >= 7 ? '10.6vw' : '13.5vw'}, 46px)`;

  useEffect(() => {
    setPos({ ...maze.start });
    setVisited(new Set([`${maze.start.r},${maze.start.c}`]));
    setOpenedGates(new Set());
    setCollectedGems(new Set());
    setHintOrderMap({});
    setFlareActive(false);
    setItems({ torch: 2, compass: 2, key: 1 });
    setActiveGate(null);
    setSteps(0);
    setExploreStreak(0);
    setSonarCooldown(0);
    setSonarMsg('');
    setEscaped(false);
    setBurstKey(0);
    if (flareTimerRef.current) {
      clearTimeout(flareTimerRef.current);
      flareTimerRef.current = null;
    }
  }, [maze]);

  useEffect(() => () => {
    if (flareTimerRef.current) clearTimeout(flareTimerRef.current);
  }, []);

  // Synchronize same seeded maze & receive live teammate position + fog reveal!
  useEffect(() => {
    const sharedSeed = Number(coStudyRoom?.coPlaySession?.seed);
    if (coStudyRoom?.coPlaySession?.gameId === 'maze' && sharedSeed && sharedSeed !== salt) {
      setSalt(sharedSeed);
    }
  }, [coStudyRoom?.coPlaySession?.seed, coStudyRoom?.coPlaySession?.gameId, salt]);

  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'maze') return;
      if (ev.actionKind === 'peer_move' && ev.payload) {
        const { r, c, coord } = ev.payload;
        if (typeof r === 'number' && typeof c === 'number') {
          setPeerPos({ r, c, name: ev.senderName || 'Bạn', avatar: ev.senderAvatar || '🐼' });
          setVisited((prev) => new Set([...prev, `${r},${c}`]));
          setCoopBanner(`🧭 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} đang khám phá ô [${coord || `${r},${c}`}] (đã mở sương mù chung!)`);
        }
      } else if (ev.actionKind === 'team_flare') {
        setFlareActive(true);
        playHintSound();
        setCoopBanner(`🔦 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa bắn Pháo Sáng soi cả mê cung!`);
        if (flareTimerRef.current) clearTimeout(flareTimerRef.current);
        flareTimerRef.current = setTimeout(() => setFlareActive(false), 4500);
      }
    });
  }, [coStudyRoom]);

  const useSonarPulse = useCallback(() => {
    if (escaped || activeGate || sonarCooldown > 0) return;
    const targets = [];
    for (let r = 0; r < maze.size; r += 1) {
      for (let c = 0; c < maze.size; c += 1) {
        const cell = maze.grid[r][c];
        const k = `${r},${c}`;
        if (cell === 'B' && !collectedGems.has(k)) {
          targets.push({ r, c, label: '💎 Đá Quý', d: Math.abs(pos.r - r) + Math.abs(pos.c - c) });
        } else if (cell === 'G' && !openedGates.has(k)) {
          targets.push({ r, c, label: '🔒 Cổng Khóa', d: Math.abs(pos.r - r) + Math.abs(pos.c - c) });
        } else if (cell === 'P') {
          targets.push({ r, c, label: '🌀 Cổng Warp', d: Math.abs(pos.r - r) + Math.abs(pos.c - c) });
        }
      }
    }
    targets.sort((a, b) => a.d - b.d);
    const nearest = targets[0];
    setSonarCooldown(6);
    if (!nearest) {
      playSonarPingSound(1);
      setSonarMsg('📡 Đã thu gọn mọi mục tiêu — tiến thẳng tới Cổng Thoát 🏁!');
      return;
    }
    playSonarPingSound(Math.min(4, Math.max(1, nearest.d)));
    const dir = nearest.r < pos.r ? 'Bắc ▲' : nearest.r > pos.r ? 'Nam ▼' : nearest.c < pos.c ? 'Tây ◀' : 'Đông ▶';
    const coord = `${String.fromCharCode(65 + nearest.c)}${nearest.r + 1}`;
    setSonarMsg(`📡 Radar: ${nearest.label} gần nhất tại [${coord}] — hướng ${dir} (cách ${nearest.d} ô)!`);
  }, [escaped, activeGate, sonarCooldown, maze.size, maze.grid, collectedGems, openedGates, pos]);

  const tryMove = useCallback(
    (dr, dc) => {
      if (escaped || activeGate) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= maze.size || nc < 0 || nc >= maze.size) return;
      const cell = maze.grid[nr][nc];
      if (cell === 'W') return;

      const key = `${nr},${nc}`;
      if (cell === 'G' && !openedGates.has(key)) {
        playClickSound();
        const batch = getNextUniqueExerciseBatch({
          mode: 'mixed',
          langFilter,
          tier: effMazeTier,
          count: 1,
          seenIds: arenaState?.seenByMode?.mixed || [],
          sessionSalt: Date.now() + nr * 97 + nc * 31 + gameLevel * 13,
          sourceBucket: 'game_maze'
        });
        setActiveGate({
          r: nr,
          c: nc,
          key,
          coord: `${String.fromCharCode(65 + nc)}${nr + 1}`,
          exercises: batch
        });
        return;
      }

      const isFreshTile = !visited.has(key);
      setExploreStreak((s) => (isFreshTile ? s + 1 : 0));
      setSonarCooldown((cd) => Math.max(0, cd - 1));

      // Quantum Warp Pad teleportation!
      if (cell === 'P' && Array.isArray(maze.warpPads) && maze.warpPads.length === 2) {
        const twin = maze.warpPads.find((wp) => wp.r !== nr || wp.c !== nc);
        if (twin) {
          playWarpSound();
          setBurstKey((k) => k + 1);
          setPos({ r: twin.r, c: twin.c });
          setVisited((prev) => new Set([...prev, key, twin.key]));
          setSteps((s) => s + 1);
          const twinCoord = `${String.fromCharCode(65 + twin.c)}${twin.r + 1}`;
          setSonarMsg(`🌀 DỊCH CHUYỂN LƯỢNG TỬ tức thì tới [${twinCoord}]!`);
          return;
        }
      }

      playClickSound();
      setPos({ r: nr, c: nc });
      setVisited((prev) => new Set([...prev, key]));
      setSteps((s) => s + 1);
      if (coStudyRoom?.isInRoom) {
        const coordStr = `${String.fromCharCode(65 + nc)}${nr + 1}`;
        coStudyRoom.sendCoPlayGameAction('maze', 'peer_move', { r: nr, c: nc, coord: coordStr }, { summary: `di chuyển tới ô [${coordStr}]`, emoji: '🧭' });
        coStudyRoom.publishCoPlayTelemetry({ kind: 'game', gameId: 'maze', activityTitle: '🧭 Mê Cung Chung Online', score: (steps + 1) * 10 + collectedGems.size * 50, level: gameLevel, status: 'active' });
      }
      setHintOrderMap((prev) => {
        if (!prev[key]) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });

      if (cell === 'B' && !collectedGems.has(key)) {
        playMatchSound();
        setBurstKey((k) => k + 1);
        setCollectedGems((prev) => new Set([...prev, key]));
        setSonarMsg(`💎 Nhặt Đá Quý Vũ Trụ! Hệ số thám hiểm ×${exploreMult}!`);
      }

      if (cell === 'E') {
        setEscaped(true);
        setBurstKey((k) => k + 1);
        playVictorySound();
        const gemCoins = Math.round(collectedGems.size * 22 * exploreMult * levelCfg.rewardMult);
        const nextProg = mazeLevelEngine.completeLevel(gameLevel, liveStars, gemCoins);
        setGameLevel(nextProg.currentLevel);
        const saved = recordArenaSessionResult({
          mode: 'mixed',
          gameId: 'maze',
          tier: effMazeTier,
          solved: Math.max(1, solved),
          correct: Math.max(1, correct + collectedGems.size),
          sessionBestStreak: Math.max(2, correct),
          mazeEscaped: true,
          bonusCoins: gemCoins
        });
        onStateUpdated?.(saved);
      }
    },
    [
      escaped,
      activeGate,
      pos,
      maze,
      openedGates,
      visited,
      collectedGems,
      langFilter,
      effMazeTier,
      arenaState,
      gameLevel,
      exploreMult,
      levelCfg.rewardMult,
      liveStars,
      solved,
      correct,
      onStateUpdated
    ]
  );

  const useTorchFlare = useCallback(() => {
    if (items.torch <= 0 || flareActive || !fogEnabled) return;
    playHintSound();
    setItems((it) => ({ ...it, torch: it.torch - 1 }));
    setFlareActive(true);
    if (flareTimerRef.current) clearTimeout(flareTimerRef.current);
    flareTimerRef.current = setTimeout(() => {
      setFlareActive(false);
      flareTimerRef.current = null;
    }, 4500);
  }, [items.torch, flareActive, fogEnabled]);

  const useCompassHint = useCallback(() => {
    if (items.compass <= 0) return;
    const path = findShortestMazePath(maze.grid, pos, maze.end);
    if (path.length <= 1) return;
    playHintSound();
    setItems((it) => ({ ...it, compass: it.compass - 1 }));
    const map = {};
    path.slice(1, 5).forEach((p, idx) => {
      map[`${p.r},${p.c}`] = idx + 1;
    });
    setHintOrderMap(map);
  }, [items.compass, maze.grid, maze.end, pos]);

  useEffect(() => {
    const onKey = (e) => {
      if (activeGate || escaped) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); tryMove(-1, 0); }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); tryMove(1, 0); }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); tryMove(0, -1); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); tryMove(0, 1); }
      if (e.key === '1') useTorchFlare();
      if (e.key === '2') useCompassHint();
      if (e.key === '3') useSonarPulse();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tryMove, useTorchFlare, useCompassHint, useSonarPulse, activeGate, escaped]);

  const useSkeletonKeyOnGate = () => {
    if (!activeGate || items.key <= 0) return;
    playMatchSound();
    setItems((it) => ({ ...it, key: it.key - 1 }));
    setOpenedGates((prev) => new Set([...prev, activeGate.key]));
    setPos({ r: activeGate.r, c: activeGate.c });
    setVisited((prev) => new Set([...prev, activeGate.key]));
    setSteps((s) => s + 1);
    setActiveGate(null);
  };

  const handleGateSolved = (res) => {
    setSolved((s) => s + 1);
    if (res.correct > 0 && activeGate) {
      setCorrect((c) => c + 1);
      setOpenedGates((prev) => new Set([...prev, activeGate.key]));
      setPos({ r: activeGate.r, c: activeGate.c });
      setVisited((prev) => new Set([...prev, activeGate.key]));
      setSteps((s) => s + 1);
      setExploreStreak((st) => st + 2);
      setBurstKey((k) => k + 1);
    }
    setActiveGate(null);
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge={`PHIÊU LƯU BFS • ${maze.size}×${maze.size}`}
        badgeCls="bg-cyan-500/20 text-cyan-200 border-cyan-400/40"
        title="Mê Cung Tinh Thể Song Ngữ"
        subtitle={`BFS tối ưu: ${optimalSteps} bước • Tầm nhìn: ${fogRadius} ô • Đã thoát: ${arenaState?.games?.mazesEscaped || 0} lần`}
        objective={`Điều hướng tới Cổng Thoát 🏁 (${String.fromCharCode(65 + maze.end.c)}${maze.end.r + 1}) • Tận dụng 🌀 Cổng Warp & Combo ×${exploreMult}`}
        accentGrad="from-cyan-950 via-teal-950 to-slate-900"
        stats={[
          { label: 'Bước / BFS', value: `${steps} / ${optimalSteps}`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Dự báo sao', value: '⭐'.repeat(liveStars), tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Combo khám phá', value: `×${exploreMult} 🔥`, tone: 'border-fuchsia-400/40 text-fuchsia-200' },
          { label: 'Đá quý', value: `💎 ${collectedGems.size}`, tone: 'border-sky-400/40 text-sky-200' }
        ]}
        rules={MAZE_RULES}
        level100={{
          gameId: 'maze',
          level: gameLevel,
          onSelectLevel: (lv) => {
            setGameLevel(lv);
            setSalt(Date.now());
          }
        }}
        shortcuts={[
          { key: 'WASD', label: 'Di chuyển' },
          { key: '1', label: 'Soi sáng' },
          { key: '2', label: 'La bàn BFS' },
          { key: '3', label: 'Xung Sonar' }
        ]}
        onClose={onClose}
        rightExtra={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => { playClickSound(); setIs3DMaze((v) => !v); }}
              className={`arena-tactile-btn arena-btn-3d inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                is3DMaze ? 'bg-cyan-500/30 border-cyan-300 text-cyan-100' : 'bg-white/10 border-white/15 text-slate-300'
              }`}
              title="Chuyển góc nhìn bàn mê cung 3D nghiêng / 2D phẳng"
            >
              <span>{is3DMaze ? '🧊 3D' : '🗺️ 2D'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFogEnabled((f) => !f)}
              className={`arena-tactile-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                fogEnabled ? 'bg-purple-600/30 border-purple-400 text-purple-100' : 'bg-white/10 border-white/15 text-slate-300'
              }`}
            >
              {fogEnabled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{fogEnabled ? `Sương R${fogRadius}` : 'Sáng hết'}</span>
            </button>
          </div>
        }
      />

      <CoPlayLiveActionBar
        gameId="maze"
        modeBadge="🧭 CO-OP MÊ CUNG CHUNG BẢN ĐỒ"
        statusText={peerPos ? `${peerPos.avatar} ${peerPos.name} đang ở [${String.fromCharCode(65 + peerPos.c)}${peerPos.r + 1}] — sương mù tự mở cho cả 2!` : 'Cùng khám phá chung 1 mê cung & chia sẻ tầm nhìn sương mù!'}
        liveBanner={coopBanner}
        quickActions={[
          {
            id: 'maze_flare',
            emoji: '🔦',
            label: 'Soi Sáng Cho Bạn',
            tone: 'bg-amber-400 text-slate-950 border-amber-200',
            onClick: () => {
              setFlareActive(true);
              if (flareTimerRef.current) clearTimeout(flareTimerRef.current);
              flareTimerRef.current = setTimeout(() => setFlareActive(false), 4500);
              coStudyRoom?.sendCoPlayGameAction('maze', 'team_flare', {}, { summary: 'bật Pháo Sáng soi cả mê cung!', emoji: '🔦' });
            }
          }
        ]}
        choiceProposal={{
          title: 'Cùng chọn hướng đi trong Mê Cung:',
          subtitle: 'Bấm 1 hướng để thống nhất lối thoát nhanh nhất!',
          options: [
            { id: 'up', emoji: '⬆️', label: 'Đi lên phía Bắc' },
            { id: 'right', emoji: '➡️', label: 'Rẽ sang phía Đông' },
            { id: 'down', emoji: '⬇️', label: 'Đi xuống phía Nam' },
            { id: 'left', emoji: '⬅️', label: 'Rẽ sang phía Tây' }
          ]
        }}
      />

      {sonarMsg && !activeGate && !escaped && (
        <div data-maze-sonar-msg="true" className="arena-pop-once rounded-2xl border border-cyan-400/45 bg-cyan-950/60 px-4 py-2 text-xs font-black text-cyan-100">
          {sonarMsg}
        </div>
      )}

      {activeGate ? (
        <div className="space-y-2.5">
          {items.key > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                data-sparkle-click="true"
                onClick={useSkeletonKeyOnGate}
                className="arena-tactile-btn arena-btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Dùng Chìa Vạn Năng mở Cổng {activeGate.coord} (×{items.key})</span>
              </button>
            </div>
          )}
          <SuperExerciseRunner
            exercises={activeGate.exercises}
            title={`🔒 Cổng Tinh Thể [${activeGate.coord}] — Xác Thực Trí Tuệ`}
            subtitle="Trả lời đúng để mở khóa cổng và tăng +2 Chuỗi Thám Hiểm"
            tier={effMazeTier}
            secondsPerQuestion={levelCfg.questionTimerSec}
            singleQuestionMode
            onComplete={handleGateSolved}
            onCancel={() => setActiveGate(null)}
          />
        </div>
      ) : escaped ? (
        <div className="arena-panel-accent rounded-3xl p-8 text-center space-y-4">
          <div className="text-5xl">{'⭐'.repeat(liveStars)}</div>
          <h3 className="text-2xl sm:text-3xl font-black text-emerald-300">🏁 Thoát Khỏi Mê Cung Thành Công!</h3>
          <div className="grid grid-cols-4 gap-2.5 max-w-lg mx-auto">
            <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Bước / BFS</div><div className="text-base font-black text-cyan-300">{steps}/{optimalSteps}</div></div>
            <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Cổng mở</div><div className="text-base font-black text-emerald-300">{openedGates.size}</div></div>
            <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Đá quý</div><div className="text-base font-black text-amber-300">💎 {collectedGems.size}</div></div>
            <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Hệ số</div><div className="text-base font-black text-fuchsia-300">×{exploreMult}</div></div>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button type="button" data-sparkle-click="true" onClick={() => setSalt(Date.now())} className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 font-black text-sm cursor-pointer">
              ▶ Sinh Mê Cung Mới
            </button>
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
              Quay Về Sảnh
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: Tactical Coordinate Grid with Bespoke SVG Tiles */}
          <div
            className="relative lg:col-span-8 arena-panel arena-grid-bg arena-reticle rounded-3xl p-3 sm:p-6 flex flex-col items-center justify-center overflow-hidden touch-pan-y"
            onTouchStart={(e) => {
              const t = e.touches?.[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              const t = e.changedTouches?.[0];
              if (!start || !t) return;
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
              if (Math.abs(dx) > Math.abs(dy)) tryMove(0, dx > 0 ? 1 : -1);
              else tryMove(dy > 0 ? 1 : -1, 0);
            }}
          >
            <CelebrationBurst burstKey={burstKey} />
            <div className="w-full flex items-center justify-between text-[10px] font-bold text-slate-300 mb-2.5 px-1">
              <span>🗺️ Khám phá: <strong className="text-cyan-300">{exploredPct}%</strong>{maze.warpPads?.length === 2 ? ' • 🌀 Có Cổng Warp!' : ''}</span>
              <span className="sm:hidden text-pink-200">👆 Chạm ô kề hoặc vuốt</span>
              <span className="hidden sm:inline text-slate-400">Chạm ô kề hoặc WASD / mũi tên</span>
            </div>
            <div className="max-w-full overflow-x-auto px-1">
              <div className={`arena-board-3d-scene inline-block ${is3DMaze ? 'pt-1 pb-6 sm:pb-9 px-2' : 'p-0.5'}`}>
                <div className={`arena-board-3d-plane rounded-2xl p-2 bg-slate-950/60 border border-cyan-400/20 ${is3DMaze ? 'arena-board-3d-tilted' : ''}`}>
                  <div className="grid gap-[3px] sm:gap-1 mb-1 pl-5 sm:pl-6" style={{ gridTemplateColumns: `repeat(${maze.size}, ${cellPxStyle})` }}>
                    {Array.from({ length: maze.size }, (_, c) => (
                      <div key={c} className="arena-map-coord text-center">
                        {String.fromCharCode(65 + c)}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col gap-[3px] sm:gap-1">
                    {maze.grid.map((row, r) => (
                      <div key={r} className="flex items-center gap-[3px] sm:gap-1">
                        <div className="arena-map-coord w-4 sm:w-5 text-right pr-1 shrink-0">{r + 1}</div>
                        {row.map((cell, c) => {
                          const key = `${r},${c}`;
                          const isPlayer = pos.r === r && pos.c === c;
                          const dist = Math.abs(pos.r - r) + Math.abs(pos.c - c);
                          const isVisible = !fogEnabled || flareActive || dist <= fogRadius || visited.has(key) || cell === 'E';
                          const isGateLocked = cell === 'G' && !openedGates.has(key);
                          const isGem = cell === 'B' && !collectedGems.has(key);
                          const isWarp = cell === 'P';
                          const hintStep = hintOrderMap[key];
                          const isAdjacent = dist === 1;

                          if (!isVisible) {
                            return (
                              <div key={key} style={{ width: cellPxStyle, height: cellPxStyle }} className="rounded-lg bg-[#05040d] border border-white/[0.04] flex items-center justify-center text-[10px] text-slate-800 shrink-0">
                                ·
                              </div>
                            );
                          }

                          let bg = visited.has(key) ? 'bg-cyan-500/15 border-cyan-400/30' : 'bg-slate-800/85 border-white/10';
                          let content = visited.has(key) && !isPlayer && cell === '.' ? <span className="w-2 h-2 rounded-full bg-cyan-300/70" /> : null;
                          if (cell === 'W') {
                            bg = 'arena-tile-3d border-indigo-400/35 p-0 overflow-hidden';
                            content = <MazeTileArt kind="wall" />;
                          } else if (isPlayer) {
                            bg = 'bg-gradient-to-br from-pink-500 to-cyan-500 border-white shadow-lg';
                            content = <span className="arena-pawn-3d inline-block text-sm sm:text-xl leading-none">{petEvo.emoji}</span>;
                          } else if (cell === 'E') {
                            bg = 'bg-emerald-950/80 border-emerald-300';
                            content = <MazeTileArt kind="exit" size={26} />;
                          } else if (isGateLocked) {
                            bg = 'bg-amber-950/75 border-amber-400';
                            content = <MazeTileArt kind="gate" size={24} />;
                          } else if (isGem) {
                            bg = 'bg-sky-950/75 border-sky-300';
                            content = <MazeTileArt kind="gem" size={24} />;
                          } else if (isWarp) {
                            bg = 'bg-fuchsia-950/80 border-fuchsia-400';
                            content = <MazeTileArt kind="warp" size={24} />;
                          } else if (hintStep) {
                            bg = 'bg-yellow-400/30 border-yellow-300';
                            content = <span className="text-[11px] sm:text-xs font-black text-yellow-100">{hintStep}</span>;
                          }

                          return (
                            <button
                              key={key}
                              type="button"
                              style={{ width: cellPxStyle, height: cellPxStyle }}
                              onClick={() => isAdjacent && tryMove(r - pos.r, c - pos.c)}
                              className={`rounded-lg border flex items-center justify-center transition-colors shrink-0 touch-manipulation ${bg} ${
                                isAdjacent && cell !== 'W' ? 'arena-tile-3d cursor-pointer ring-1 ring-cyan-300/80 hover:brightness-125' : 'cursor-default'
                              }`}
                            >
                              {content}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Navigation Console + Even 4 Explorer Tools + D-Pad */}
          <div className="lg:col-span-4 space-y-4">
            <div className="arena-panel rounded-3xl p-4 flex flex-col items-center gap-3">
              <div className="w-full text-[11px] font-black tracking-wider text-cyan-300 uppercase pb-1.5 border-b border-white/10 text-center">
                La Bàn Định Hướng Thực
              </div>
              <CompassDialSvg from={pos} to={maze.end} />
              <div className="w-full grid grid-cols-3 gap-1.5 text-center text-[10px]">
                <div className={`rounded-lg py-1 border ${liveStars === 3 ? 'bg-amber-500/25 border-amber-300 text-amber-200 font-black' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                  ⭐⭐⭐ ≤{optimalSteps + 3}
                </div>
                <div className={`rounded-lg py-1 border ${liveStars === 2 ? 'bg-amber-500/25 border-amber-300 text-amber-200 font-black' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                  ⭐⭐ ≤{optimalSteps + 8}
                </div>
                <div className={`rounded-lg py-1 border ${liveStars === 1 ? 'bg-amber-500/25 border-amber-300 text-amber-200 font-black' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                  ⭐ &gt;{optimalSteps + 8}
                </div>
              </div>
            </div>

            <div className="arena-panel rounded-3xl p-4 space-y-2">
              <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase pb-1 border-b border-white/10">
                4 Thiết Bị Thám Hiểm
              </div>
              <button
                type="button"
                disabled={items.torch <= 0 || flareActive || !fogEnabled}
                onClick={useTorchFlare}
                className="arena-tactile-btn arena-btn-3d w-full py-2 px-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-xs font-black text-amber-100 flex items-center justify-between disabled:opacity-35 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5"><Flame className="w-3.5 h-3.5" /> Soi Sáng (4.5s)</span>
                <span className="inline-flex items-center gap-1.5"><kbd className="arena-kbd">1</kbd>×{items.torch}</span>
              </button>
              <button
                type="button"
                disabled={items.compass <= 0}
                onClick={useCompassHint}
                className="arena-tactile-btn arena-btn-3d w-full py-2 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-xs font-black text-cyan-100 flex items-center justify-between disabled:opacity-35 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" /> Đường BFS (4 ô)</span>
                <span className="inline-flex items-center gap-1.5"><kbd className="arena-kbd">2</kbd>×{items.compass}</span>
              </button>
              <button
                type="button"
                data-maze-sonar-btn="true"
                disabled={sonarCooldown > 0}
                onClick={useSonarPulse}
                className="arena-tactile-btn arena-btn-3d w-full py-2 px-3 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/45 text-xs font-black text-fuchsia-100 flex items-center justify-between disabled:opacity-40 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5"><Radio className="w-3.5 h-3.5" /> Xung Sonar 💎/🔒</span>
                <span className="inline-flex items-center gap-1.5"><kbd className="arena-kbd">3</kbd>{sonarCooldown > 0 ? `Hồi ${sonarCooldown}` : 'Sẵn!'}</span>
              </button>
              <div className="rounded-xl bg-slate-950/70 border border-white/10 px-3 py-1.5 text-[11px] text-slate-300 flex items-center justify-between">
                <span>🗝️ Chìa Vạn Năng</span>
                <strong className="text-amber-300">×{items.key}</strong>
              </div>
            </div>

            <div className="arena-panel rounded-3xl p-4 flex flex-col items-center gap-2">
              <div className="grid grid-cols-3 gap-2">
                <div />
                <button type="button" onClick={() => tryMove(-1, 0)} className="arena-tactile-btn arena-btn-3d w-12 h-12 rounded-2xl bg-indigo-600 border border-indigo-300/40 font-black text-lg cursor-pointer">▲</button>
                <div />
                <button type="button" onClick={() => tryMove(0, -1)} className="arena-tactile-btn arena-btn-3d w-12 h-12 rounded-2xl bg-indigo-600 border border-indigo-300/40 font-black text-lg cursor-pointer">◀</button>
                <button type="button" onClick={() => tryMove(1, 0)} className="arena-tactile-btn arena-btn-3d w-12 h-12 rounded-2xl bg-indigo-600 border border-indigo-300/40 font-black text-lg cursor-pointer">▼</button>
                <button type="button" onClick={() => tryMove(0, 1)} className="arena-tactile-btn arena-btn-3d w-12 h-12 rounded-2xl bg-indigo-600 border border-indigo-300/40 font-black text-lg cursor-pointer">▶</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
