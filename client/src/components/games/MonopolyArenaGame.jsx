import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Dices,
  Shield,
  Ticket,
  Sparkles,
  Crown,
  Box,
  MapPin,
  ScrollText,
  Trophy,
  Building2,
  AlertTriangle,
  Zap,
  FastForward,
  Layers,
  Maximize2,
  Minimize2,
  Volume2,
  X
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import { useActiveGameFullscreen } from '../../utils/gameFullscreen.js';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';

const monopolyLevelEngine = getGameLevelEngine('monopoly');
import {
  GameTopBar,
  KawaiiPetAvatar,
  DiceCube3D,
  CelebrationBurst
} from './GameStudioHud.jsx';
import {
  BANK_TARGET_PER_MODE,
  MONOPOLY_BOARD_TILES,
  MONOPOLY_DISTRICTS,
  MONOPOLY_CARDS,
  MONOPOLY_RIVALS,
  computeMonopolyRent,
  getNextMonopolyExercise,
  getPetEvolution
} from '../../services/superArenaEngine.js';
import {
  REALM_SIZE,
  MONOPOLY_GRAND_REALMS,
  MONOPOLY_GRAND_DISTRICTS,
  MONOPOLY_GRAND_300_TILES,
  MONOPOLY_GRAND_RIVALS,
  MONOPOLY_GRAND_CARDS,
  hasBoardDistrictMonopoly,
  computeBoardNetWorth
} from '../../constants/monopolyGrand300Board.js';
import {
  MONOPOLY_WORLD_ROWS,
  MONOPOLY_WORLD_120_DISTRICTS,
  MONOPOLY_WORLD_120_TILES,
  MONOPOLY_WORLD_120_RIVALS
} from '../../constants/monopolyWorld120Board.js';
import MonopolyGrandAtlasView from './MonopolyGrandAtlasView.jsx';
import CountryMiniFlag from './CountryMiniFlag.jsx';
import { speakEnglishInstant, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playEmotePopSound,
  playUltimateFanfareSound
} from '../../utils/gameAudio.js';

const START_CASH = 1500;
const LEVEL_LABELS = ['Đất trống', '🏠 Nhà Cute', '🏨 Biệt Thự', '🏰 Kỳ Quan 3D'];
const LEVEL_ICONS = ['', '🏠', '🏨', '🏰'];

const MODE_LABELS = {
  mcq: '🎯 Trắc Nghiệm',
  scramble: '🧩 Sắp Xếp Câu',
  translate: '🌐 Dịch Câu',
  write_hanzi: '✍️ Viết & Đánh Vần',
  vi_to_build: '⚡ Việt → Anh/Trung',
  image_guess: '🖼️ Đoán Hình 3D'
};

function getMonopolyModeLabels(langFilter = 'both') {
  return {
    ...MODE_LABELS,
    write_hanzi: langFilter === 'en' ? '✍️ Đánh Vần EN' : langFilter === 'zh' ? '✍️ Viết 米字格' : '✍️ Viết & Đánh Vần'
  };
}

const MONOPOLY_RULES = [
  {
    title: 'Kho 3,000 bài tập không trùng',
    detail: 'Mỗi ô đất, chướng ngại, cổng dịch chuyển & đảo đọc sách rút 1 câu riêng biệt từ kho 3,000 bài song ngữ (500 câu × 6 dạng).'
  },
  {
    title: 'Mua ưu đãi -10% & 4 Chướng ngại',
    detail: 'Giải đúng 1 câu khi mua đất trống được giảm ngay 10% (hoặc chọn Mua nhanh nguyên giá). 🌩️ Bão Sấm, 🕸️ Đầm Lầy, 🐉 Rồng Gác, ☄️ Thiên Thạch: đúng nhận thưởng lớn, sai nộp phạt vào Quỹ Jackpot 🎡!'
  },
  {
    title: 'Điều kiện chiến thắng',
    detail: 'Chạm mốc Tổng Tài Sản, gom đủ 2 Quận Độc Quyền (đủ 2 ô cùng màu ×2 tiền thuê), xây 3 🏰 Kỳ Quan Lv3, làm đối thủ phá sản hoặc giàu nhất khi hết lượt!'
  }
];

function safeSfx(fn) {
  try {
    fn?.();
  } catch {
    // Ignore blocked WebAudio contexts so gameplay can never stall
  }
}

function countDistricts(ownership, ownerId, districtsMap = MONOPOLY_DISTRICTS) {
  return Object.keys(districtsMap).filter((dId) => hasBoardDistrictMonopoly(ownership, ownerId, dId, districtsMap)).length;
}

function countLandmarks(ownership, ownerId) {
  return Object.values(ownership).filter((o) => o?.owner === ownerId && (o.level || 0) >= 3).length;
}

function countOwnedProps(ownership, ownerId) {
  return Object.values(ownership).filter((o) => o?.owner === ownerId).length;
}

function getCornerBadge(tile, jackpotPool) {
  if (tile.type === 'go') return { top: '→', sub: '+$200', cls: 'from-emerald-900 via-teal-950 to-slate-950 border-emerald-300/75 text-emerald-200' };
  if (tile.type === 'gate') return { top: '→', sub: '+$180', cls: 'from-teal-900 via-indigo-950 to-slate-950 border-teal-300/75 text-teal-200' };
  if (tile.type === 'island') return { top: '↓', sub: 'Đảo Đọc', cls: 'from-sky-900 via-indigo-950 to-slate-950 border-sky-300/70 text-sky-200' };
  if (tile.type === 'park') return { top: '←', sub: `$${jackpotPool}`, cls: 'from-amber-800 via-pink-950 to-slate-950 border-amber-300/80 text-amber-200' };
  if (tile.type === 'portal') return { top: '↑', sub: 'Dịch Chuyển', cls: 'from-violet-900 via-fuchsia-950 to-slate-950 border-fuchsia-300/75 text-fuchsia-200' };
  return null;
}

function getChallengeStakes(challenge, rivalName) {
  if (!challenge || !challenge.tile) return '';
  const { kind, tile, meta } = challenge;
  if (kind === 'buy') {
    const disc = tile.price - Math.round(tile.price * 0.1);
    return `Đúng: Mua ${tile.name} giá ưu đãi $${disc} (-10%) • Sai: Chưa mua được (giữ nguyên tiền)`;
  }
  if (kind === 'upgrade') {
    return `Đúng: Xây lên cấp mới (-$${tile.buildCost}) • Sai: Chưa nâng cấp (giữ nguyên tiền)`;
  }
  if (kind === 'takeover') {
    return `Đúng: Thâu tóm ${tile.name} từ ${rivalName} (-$${meta?.takeoverPrice || tile.price}) • Sai: Trả thuê -$${meta?.rent || tile.baseRent}`;
  }
  if (kind === 'island_escape') {
    return 'Đúng: Thoát Đảo Đọc Sách miễn phí & được tung ngay • Sai: Thử lại ở lượt sau';
  }
  if (kind === 'portal') {
    return 'Đúng: +$120 & bay thẳng tới Công Viên Báu Vật (ô 14) • Sai: Bị hút về Đảo Đọc Sách (ô 7)';
  }
  return tile.desc || 'Trả lời đúng để vượt chướng ngại và nhận thưởng!';
}

export default function MonopolyArenaGame({
  tier = 1,
  langFilter = 'both',
  arenaState,
  defaultEdition = 'world4x30',
  onClose,
  onStateUpdated
}) {
  const pet = arenaState?.pet || { name: 'Bông Sao', xp: 0, equippedAccessory: 'none' };
  const petEvo = getPetEvolution(pet.xp || 0);
  const { portalTarget } = useActiveGameFullscreen();
  const coStudyRoom = useCoStudyRoom();
  const onlineOpponent = coStudyRoom?.isConnected && coStudyRoom.peers?.length > 0 ? coStudyRoom.peers[0] : null;
  const [onlinePvpMode, setOnlinePvpMode] = useState(true);
  const [onlineBanner, setOnlineBanner] = useState('');
  const isOnlinePvp = Boolean(onlineOpponent && onlinePvpMode);
  const isRoomHost = coStudyRoom?.roomState?.role === 'host';
  const [gameLevel, setGameLevel] = useState(() => monopolyLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => monopolyLevelEngine.getConfig(gameLevel), [gameLevel]);
  const effMonopolyTier = Math.max(tier, levelCfg.academicTier);
  const modeLabelsForLang = useMemo(() => getMonopolyModeLabels(langFilter), [langFilter]);
  const persistedSeen = useMemo(() => arenaState?.seenByMode?.monopoly || [], [arenaState?.seenByMode?.monopoly]);

  const initialEdition = ['world4x30', 'grand300', 'classic28'].includes(defaultEdition) ? defaultEdition : 'world4x30';
  const [boardEdition, setBoardEdition] = useState(initialEdition); // 'world4x30' | 'grand300' | 'classic28'
  const isWorld120 = boardEdition === 'world4x30';
  const isGrand300 = boardEdition === 'grand300';
  const isSegmented30 = isWorld120 || isGrand300;
  const boardTiles = isWorld120
    ? MONOPOLY_WORLD_120_TILES
    : isGrand300
      ? MONOPOLY_GRAND_300_TILES
      : MONOPOLY_BOARD_TILES;
  const boardDistricts = isWorld120
    ? MONOPOLY_WORLD_120_DISTRICTS
    : isGrand300
      ? MONOPOLY_GRAND_DISTRICTS
      : MONOPOLY_DISTRICTS;
  const boardCards = isSegmented30 ? MONOPOLY_GRAND_CARDS : MONOPOLY_CARDS;
  const boardRivals = isWorld120
    ? MONOPOLY_WORLD_120_RIVALS
    : isGrand300
      ? MONOPOLY_GRAND_RIVALS
      : MONOPOLY_RIVALS;
  const boardLen = boardTiles.length;
  const sectorList = isWorld120 ? MONOPOLY_WORLD_ROWS : MONOPOLY_GRAND_REALMS;

  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing' | 'finished'
  const [rival, setRival] = useState(() =>
    initialEdition === 'world4x30'
      ? MONOPOLY_WORLD_120_RIVALS[0]
      : initialEdition === 'grand300'
        ? MONOPOLY_GRAND_RIVALS[0]
        : MONOPOLY_RIVALS[0]
  );
  const [viewTab, setViewTab] = useState(() => (initialEdition === 'world4x30' ? 'matrix' : 'board')); // 'matrix' | 'board' | 'atlas' | 'list'
  const [activeRealmIdx, setActiveRealmIdx] = useState(0);
  const [is3DBoard, setIs3DBoard] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true));
  const [focusBoardMode, setFocusBoardMode] = useState(false);
  const [boardZoomPct, setBoardZoomPct] = useState(100); // 100 | 135 | 170
  const [fastMode, setFastMode] = useState(false);

  const [turnOwner, setTurnOwner] = useState('player'); // 'player' | 'ai'
  const [turnNum, setTurnNum] = useState(1);
  const [doublesChain, setDoublesChain] = useState(0);

  const [playerPos, setPlayerPos] = useState(0);
  const [aiPos, setAiPos] = useState(0);
  const [playerHopKey, setPlayerHopKey] = useState(0);
  const [aiHopKey, setAiHopKey] = useState(0);

  const [playerCash, setPlayerCash] = useState(START_CASH);
  const [aiCash, setAiCash] = useState(START_CASH);
  const [playerDelta, setPlayerDelta] = useState(null); // { key, amount }
  const [aiDelta, setAiDelta] = useState(null); // { key, amount }
  const [playerLaps, setPlayerLaps] = useState(0);
  const [playerSkip, setPlayerSkip] = useState(0);
  const [playerInIsland, setPlayerInIsland] = useState(false);
  const [aiSkip, setAiSkip] = useState(0);

  const [items, setItems] = useState({ shield: 1, magicDice: 1, freePass: 1 });
  const [magicDiceOpen, setMagicDiceOpen] = useState(false);
  const [hoverMagicStep, setHoverMagicStep] = useState(null);
  const [ownership, setOwnership] = useState({}); // { [tileId]: { owner: 'player'|'ai', level: 0..3 } }
  const [jackpotPool, setJackpotPool] = useState(250);

  const [dice, setDice] = useState([3, 5]);
  const [diceRollKey, setDiceRollKey] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [lastRollMeta, setLastRollMeta] = useState(null); // { who, d1, d2, wasDouble, magic }

  const [selectedTileId, setSelectedTileId] = useState(1);
  const [deckPreview, setDeckPreview] = useState(null); // null | 'chance' | 'chest'

  const [activeChallenge, setActiveChallenge] = useState(null); // { token, kind, tile, exercise, wasDouble, meta }
  const [decision, setDecision] = useState(null); // { kind, tile, ... }
  const [drawnCard, setDrawnCard] = useState(null); // { card, forWho, wasDouble }

  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [scholarStreak, setScholarStreak] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [petMood, setPetMood] = useState('happy');
  const [winInfo, setWinInfo] = useState(null);
  const [reported, setReported] = useState(false);
  const [logs, setLogs] = useState([]);

  // Synchronous phase lock & timers so clicks/Space/AI turns can never overlap or stall
  const turnPhaseRef = useRef('setup'); // 'setup' | 'idle' | 'rolling' | 'moving' | 'modal' | 'ai' | 'finished'
  const aiTurnActiveRef = useRef(false);
  const aiTurnTokenRef = useRef(0);
  const challengeTokenRef = useRef(0);
  const resolvedChallengeTokenRef = useRef(0);
  const activeChallengeRef = useRef(null);
  const hoverTileTimerRef = useRef(null);
  const drawnCardRef = useRef(null);
  const decisionRef = useRef(null);
  const sessionSeenRef = useRef([]);
  const saltRef = useRef(Date.now());
  const deltaSeqRef = useRef(0);
  const timersRef = useRef(new Set());

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current.clear();
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  const consumeDecision = useCallback(() => {
    const d = decisionRef.current;
    if (!d) return null;
    decisionRef.current = null;
    setDecision(null);
    return d;
  }, []);

  // Lock body scroll cleanly while any portaled event modal is active
  const hasOpenModal = Boolean(activeChallenge || drawnCard || decision);
  useEffect(() => {
    if (!hasOpenModal || typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    const prevCount = Number(window.__kidsViewportModalCount || 0);
    window.__kidsViewportModalCount = prevCount + 1;
    if (prevCount === 0) {
      window.__kidsPrevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      const next = Math.max(0, Number(window.__kidsViewportModalCount || 1) - 1);
      window.__kidsViewportModalCount = next;
      if (next === 0) {
        document.body.style.overflow = window.__kidsPrevBodyOverflow || '';
      }
    };
  }, [hasOpenModal]);

  // Synchronous ref snapshot always updated via commitPatch + render
  const stateRef = useRef({});
  stateRef.current = {
    boardEdition, isWorld120, isGrand300, isSegmented30, boardTiles, boardDistricts, boardCards, boardLen,
    phase, rival, fastMode, turnOwner, turnNum, doublesChain,
    playerPos, aiPos, playerCash, aiCash, playerLaps,
    playerSkip, playerInIsland, aiSkip, items, ownership,
    jackpotPool, sessionSeenIds, solvedCount, correctCount, scholarStreak, rentMult: levelCfg.rentMult || 1, reported,
    isOnlinePvp, onlineOpponent, dice, logs
  };

  // Keep opponent display synchronized with the REAL connected player in the Online Room (replaces AI Bot!)
  useEffect(() => {
    if (!isOnlinePvp || !onlineOpponent) return;
    setRival((prev) => {
      if (prev.id === `pvp_${onlineOpponent.id}` && prev.name === onlineOpponent.name) return prev;
      return {
        ...prev,
        id: `pvp_${onlineOpponent.id}`,
        name: onlineOpponent.name || 'Bạn Cùng Phòng',
        emoji: onlineOpponent.avatar || '🐼',
        title: '🌐 Người Chơi Trực Tuyến • Theo Lượt Thật'
      };
    });
  }, [isOnlinePvp, onlineOpponent]);

  const broadcastMonopolyState = useCallback(
    ({ nextTurnForReceiver = false, override = null, lastLogText = '', lastLogTone = 'info' } = {}) => {
      if (!coStudyRoom?.isInRoom) return;
      const s = stateRef.current;
      const pCash = override?.playerCash ?? s.playerCash;
      const aCash = override?.aiCash ?? s.aiCash;
      const own = override?.ownership ?? s.ownership;
      const pPos = override?.playerPos ?? s.playerPos;
      const aPos = override?.aiPos ?? s.aiPos;
      const tNum = override?.turnNum ?? s.turnNum;
      const pool = override?.jackpotPool ?? s.jackpotPool;
      const ed = override?.boardEdition ?? s.boardEdition;
      const pWealth = computeBoardNetWorth(pCash, own, 'player', s.boardTiles);

      coStudyRoom.publishCoPlayTelemetry(
        {
          kind: 'game',
          gameId: 'monopoly',
          activityTitle: `🎲 Cờ Tỉ Phú 3D (${isOnlinePvp ? 'PvP Online' : 'Solo'})`,
          score: pWealth,
          wealth: pWealth,
          level: gameLevel,
          streak: s.scholarStreak || 0,
          status: s.phase === 'finished' ? 'finished' : 'active'
        },
        { force: true }
      );

      if (!isOnlinePvp) return;
      coStudyRoom.sendCoPlayGameState('monopoly', {
        boardEdition: ed,
        phase: override?.phase ?? s.phase,
        senderPos: pPos,
        otherPos: aPos,
        senderCash: pCash,
        otherCash: aCash,
        senderSkip: s.playerSkip || 0,
        otherSkip: s.aiSkip || 0,
        ownership: own,
        jackpotPool: pool,
        dice: override?.dice ?? s.dice,
        turnNum: tNum,
        nextTurnForReceiver: Boolean(nextTurnForReceiver),
        lastLogText: lastLogText || s.logs?.[0]?.text || '',
        lastLogTone
      });
    },
    [coStudyRoom, isOnlinePvp, gameLevel]
  );

  const triggerCashDelta = useCallback((who, amount) => {
    const delta = Math.round(Number(amount) || 0);
    if (!delta) return;
    deltaSeqRef.current += 1;
    const payload = { key: deltaSeqRef.current, amount: delta };
    if (who === 'player') setPlayerDelta(payload);
    else setAiDelta(payload);
  }, []);

  const commitCash = useCallback(
    (nextPCash, nextACash) => {
      const prevP = stateRef.current.playerCash;
      const prevA = stateRef.current.aiCash;
      if (typeof nextPCash === 'number' && nextPCash !== prevP) {
        stateRef.current.playerCash = nextPCash;
        setPlayerCash(nextPCash);
        triggerCashDelta('player', nextPCash - prevP);
      }
      if (typeof nextACash === 'number' && nextACash !== prevA) {
        stateRef.current.aiCash = nextACash;
        setAiCash(nextACash);
        triggerCashDelta('ai', nextACash - prevA);
      }
    },
    [triggerCashDelta]
  );

  const pushLog = useCallback((text, tone = 'info') => {
    const tNum = stateRef.current.turnNum || 1;
    setLogs((prev) => [{ id: `${Date.now()}_${Math.random()}`, turn: tNum, text, tone }, ...prev].slice(0, 18));
  }, []);

  const playerWealth = useMemo(() => computeBoardNetWorth(playerCash, ownership, 'player', boardTiles), [playerCash, ownership, boardTiles]);
  const aiWealth = useMemo(() => computeBoardNetWorth(aiCash, ownership, 'ai', boardTiles), [aiCash, ownership, boardTiles]);
  const playerDistricts = useMemo(() => countDistricts(ownership, 'player', boardDistricts), [ownership, boardDistricts]);
  const aiDistricts = useMemo(() => countDistricts(ownership, 'ai', boardDistricts), [ownership, boardDistricts]);
  const playerLandmarks = useMemo(() => countLandmarks(ownership, 'player'), [ownership]);
  const totalUniqueSeen = useMemo(
    () => new Set([...persistedSeen, ...sessionSeenIds]).size,
    [persistedSeen, sessionSeenIds]
  );

  // Memoize single-exercise array so parent re-renders NEVER reset SuperExerciseRunner state/timer
  const activeExercises = useMemo(
    () => (activeChallenge?.exercise ? [activeChallenge.exercise] : []),
    [activeChallenge]
  );

  const drawExerciseForTile = useCallback(
    (preferredMode, extraTier = 0) => {
      try {
        const effTier = Math.min(8, Math.max(1, effMonopolyTier + extraTier));
        const nextSalt = saltRef.current + 43;
        saltRef.current = nextSalt;
        const ex = getNextMonopolyExercise({
          preferredMode: preferredMode || 'mcq',
          langFilter,
          tier: effTier,
          seenIds: [...persistedSeen, ...sessionSeenRef.current],
          sessionSalt: nextSalt,
          sourceBucket: 'game_monopoly'
        });
        if (!ex || !ex.exerciseId) return null;
        if (!sessionSeenRef.current.includes(ex.exerciseId)) {
          sessionSeenRef.current = [...sessionSeenRef.current, ex.exerciseId];
          setSessionSeenIds(sessionSeenRef.current);
        }
        return ex;
      } catch (err) {
        console.warn('Monopoly exercise draw failed:', err);
        return null;
      }
    },
    [tier, langFilter, persistedSeen]
  );

  const finalizeMatch = useCallback(
    (won, reason, overridePlayerCash, overrideAiCash, overrideOwn) => {
      const s = stateRef.current;
      if (s.reported || s.phase === 'finished' || turnPhaseRef.current === 'finished') return;
      turnPhaseRef.current = 'finished';
      aiTurnActiveRef.current = false;
      aiTurnTokenRef.current += 1;
      clearAllTimers();

      stateRef.current.reported = true;
      stateRef.current.phase = 'finished';
      setReported(true);
      setIsRolling(false);
      setIsMoving(false);
      setMagicDiceOpen(false);
      setHoverMagicStep(null);
      activeChallengeRef.current = null;
      drawnCardRef.current = null;
      decisionRef.current = null;
      setActiveChallenge(null);
      setDecision(null);
      setDrawnCard(null);
      setPhase('finished');

      const finalPCash = overridePlayerCash ?? s.playerCash;
      const finalACash = overrideAiCash ?? s.aiCash;
      const finalOwn = overrideOwn ?? s.ownership;
      const pW = computeBoardNetWorth(finalPCash, finalOwn, 'player', s.boardTiles);
      const aW = computeBoardNetWorth(finalACash, finalOwn, 'ai', s.boardTiles);
      const pLm = countLandmarks(finalOwn, 'player');
      const rivalBonus = s.rival.id === 'dragon' ? 140 : s.rival.id === 'fox' ? 95 : 65;
      const bonusCoins = Math.round(Math.max(0, pW) / 45) + (won ? rivalBonus : 25);

      if (won) {
        safeSfx(playVictorySound);
        setBurstKey((k) => k + 1);
        setPetMood('proud');
      } else {
        safeSfx(playMismatchSound);
        setPetMood('thinking');
      }

      let saved = null;
      try {
        saved = recordArenaSessionResult({
          mode: 'monopoly',
          gameId: 'monopoly',
          tier,
          solved: s.solvedCount,
          correct: s.correctCount,
          sessionBestStreak: Math.min(s.correctCount, 12),
          exerciseIds: sessionSeenRef.current,
          bonusCoins,
          monopolyWon: won,
          monopolyWealth: pW,
          monopolyLaps: s.playerLaps,
          monopolyLandmarks: pLm
        });
        onStateUpdated?.(saved);
      } catch (err) {
        console.warn('Monopoly result save error:', err);
      }
      setWinInfo({ won, reason, pW, aW, pLm, saved, bonusCoins });
    },
    [clearAllTimers, tier, onStateUpdated]
  );

  const checkWinOrBankrupt = useCallback(
    (pCash, aCash, own, nextTurnNum) => {
      const s = stateRef.current;
      const pW = computeBoardNetWorth(pCash, own, 'player', s.boardTiles);
      const aW = computeBoardNetWorth(aCash, own, 'ai', s.boardTiles);
      if (aCash < 0) { finalizeMatch(true, `${s.rival.name} đã phá sản!`, pCash, aCash, own); return true; }
      if (pCash < 0) { finalizeMatch(false, 'Bạn đã cạn tiền mặt!', pCash, aCash, own); return true; }
      if (pW >= s.rival.targetWealth) { finalizeMatch(true, `Bạn chạm mốc tài sản $${s.rival.targetWealth.toLocaleString()}!`, pCash, aCash, own); return true; }
      if (aW >= s.rival.targetWealth) { finalizeMatch(false, `${s.rival.name} chạm mốc $${s.rival.targetWealth.toLocaleString()} trước!`, pCash, aCash, own); return true; }
      if (countDistricts(own, 'player', s.boardDistricts) >= 2) { finalizeMatch(true, 'Bạn hoàn thành 2 Quận Độc Quyền màu!', pCash, aCash, own); return true; }
      if (countDistricts(own, 'ai', s.boardDistricts) >= 2) { finalizeMatch(false, `${s.rival.name} hoàn thành 2 Quận Độc Quyền!`, pCash, aCash, own); return true; }
      if (countLandmarks(own, 'player') >= 3) { finalizeMatch(true, 'Bạn xây dựng đủ 3 🏰 Kỳ Quan 3D!', pCash, aCash, own); return true; }
      if (nextTurnNum && nextTurnNum > s.rival.maxTurns) {
        const won = pW >= aW;
        finalizeMatch(won, `Hết ${s.rival.maxTurns} lượt — ${won ? 'Bạn giàu hơn!' : `${s.rival.name} giàu hơn!`}`, pCash, aCash, own);
        return true;
      }
      return false;
    },
    [finalizeMatch]
  );

  const endCurrentTurn = useCallback(
    (grantExtraPlayerTurn = false, snap = null) => {
      const s = stateRef.current;
      if (s.phase !== 'playing' || turnPhaseRef.current === 'finished') return;
      const pCash = snap?.playerCash ?? s.playerCash;
      const aCash = snap?.aiCash ?? s.aiCash;
      const own = snap?.ownership ?? s.ownership;
      if (checkWinOrBankrupt(pCash, aCash, own)) return;

      aiTurnActiveRef.current = false;
      setIsRolling(false);
      setIsMoving(false);

      if (s.turnOwner === 'player' && grantExtraPlayerTurn && s.doublesChain < 2) {
        const nextChain = s.doublesChain + 1;
        stateRef.current.doublesChain = nextChain;
        setDoublesChain(nextChain);
        turnPhaseRef.current = 'idle';
        stateRef.current.turnOwner = 'player';
        setTurnOwner('player');
        pushLog('⚡ Tung đôi! Bạn được thưởng thêm 1 lượt tung!', 'gold');
        return;
      }

      if (s.turnOwner === 'player') {
        stateRef.current.doublesChain = 0;
        setDoublesChain(0);
        turnPhaseRef.current = 'ai';
        stateRef.current.turnOwner = 'ai';
        setTurnOwner('ai');
        if (s.isOnlinePvp) {
          const nextT = s.turnNum + 1;
          stateRef.current.turnNum = nextT;
          setTurnNum(nextT);
          broadcastMonopolyState({
            nextTurnForReceiver: true,
            override: { playerCash: pCash, aiCash: aCash, ownership: own, turnNum: nextT },
            lastLogText: s.logs?.[0]?.text || `Đã kết thúc lượt #${s.turnNum} — mời bạn tung xúc xắc!`
          });
        } else {
          broadcastMonopolyState({ nextTurnForReceiver: false, override: { playerCash: pCash, aiCash: aCash, ownership: own } });
        }
      } else {
        const nextT = s.turnNum + 1;
        if (checkWinOrBankrupt(pCash, aCash, own, nextT)) return;
        stateRef.current.turnNum = nextT;
        setTurnNum(nextT);
        if (s.playerSkip > 0) {
          const nextSkip = Math.max(0, s.playerSkip - 1);
          stateRef.current.playerSkip = nextSkip;
          setPlayerSkip(nextSkip);
          turnPhaseRef.current = 'moving';
          stateRef.current.turnOwner = 'player';
          setTurnOwner('player');
          pushLog('🕸️ Bạn đang gỡ bẫy Đầm Lầy — bỏ qua lượt này!', 'dmg');
          schedule(() => {
            if (stateRef.current.phase !== 'playing') return;
            turnPhaseRef.current = 'ai';
            stateRef.current.turnOwner = 'ai';
            setTurnOwner('ai');
          }, s.fastMode ? 450 : 800);
        } else {
          turnPhaseRef.current = 'idle';
          stateRef.current.turnOwner = 'player';
          setTurnOwner('player');
        }
      }
    },
    [checkWinOrBankrupt, pushLog, schedule, broadcastMonopolyState]
  );

  const animateSteps = useCallback(
    (who, fromPos, stepCount, onArrived) => {
      turnPhaseRef.current = who === 'player' ? 'moving' : 'ai';
      setIsMoving(true);
      const dir = stepCount >= 0 ? 1 : -1;
      const total = Math.abs(stepCount);
      if (total === 0) {
        setIsMoving(false);
        onArrived(fromPos, false);
        return;
      }
      const stepMs = stateRef.current.fastMode ? 55 : 95;
      const bLen = stateRef.current.boardLen || 28;
      let cur = fromPos;
      let crossedGo = false;
      for (let i = 1; i <= total; i += 1) {
        schedule(() => {
          if (stateRef.current.phase !== 'playing') return;
          cur = (cur + dir + bLen) % bLen;
          if (dir > 0 && cur === 0) crossedGo = true;
          safeSfx(playClickSound);
          if (who === 'player') {
            stateRef.current.playerPos = cur;
            setPlayerPos(cur);
            setPlayerHopKey((k) => k + 1);
            setSelectedTileId(cur);
            setDeckPreview(null);
            if (stateRef.current.isSegmented30) {
              setActiveRealmIdx(Math.floor(cur / REALM_SIZE));
            }
          } else {
            stateRef.current.aiPos = cur;
            setAiPos(cur);
            setAiHopKey((k) => k + 1);
          }
          if (i === total) {
            setIsMoving(false);
            onArrived(cur, crossedGo);
          }
        }, i * stepMs);
      }
    },
    [schedule]
  );

  const openChallenge = useCallback(
    ({ kind, tile, preferredMode, extraTier = 0, wasDouble = false, meta = null, onUnavailable }) => {
      const ex = drawExerciseForTile(preferredMode || tile?.mode || 'mcq', extraTier);
      if (!ex) {
        pushLog('⚠️ Không nạp được câu hỏi lúc này — tự động bỏ qua để không gián đoạn ván!', 'dmg');
        onUnavailable?.();
        return false;
      }
      challengeTokenRef.current += 1;
      turnPhaseRef.current = 'modal';
      const nextChallenge = {
        token: challengeTokenRef.current,
        kind,
        tile,
        exercise: ex,
        wasDouble,
        meta
      };
      activeChallengeRef.current = nextChallenge;
      setActiveChallenge(nextChallenge);
      return true;
    },
    [drawExerciseForTile, pushLog]
  );

  const applyCardEffect = useCallback(
    (card, forWho, wasDouble) => {
      const s = stateRef.current;
      if (s.phase !== 'playing' || !card) return;
      if (forWho === 'player') {
        if (!drawnCardRef.current) return;
        drawnCardRef.current = null;
      }
      let pCash = s.playerCash;
      let aCash = s.aiCash;
      const own = { ...s.ownership };
      let pool = s.jackpotPool;
      const isP = forWho === 'player';
      const actorName = isP ? 'Bạn' : s.rival.name;

      if (card.effect === 'cash') {
        if (isP) pCash += card.cash; else aCash += card.cash;
      } else if (card.effect === 'cash_and_dice') {
        if (isP) { pCash += card.cash; setItems((it) => ({ ...it, magicDice: it.magicDice + 1 })); }
        else aCash += card.cash;
      } else if (card.effect === 'tax') {
        const amt = Math.abs(card.cash);
        if (isP) pCash -= amt; else aCash -= amt;
        pool += amt;
      } else if (card.effect === 'goto_go') {
        if (isP) {
          stateRef.current.playerPos = 0;
          setPlayerPos(0);
          setSelectedTileId(0);
          stateRef.current.playerLaps += 1;
          setPlayerLaps((l) => l + 1);
          pCash += card.cash;
        } else {
          stateRef.current.aiPos = 0;
          setAiPos(0);
          aCash += card.cash;
        }
      } else if (card.effect === 'shield') {
        if (isP) { pCash += card.cash; setItems((it) => ({ ...it, shield: it.shield + 1 })); }
        else aCash += card.cash;
      } else if (card.effect === 'pass') {
        if (isP) { pCash += card.cash; setItems((it) => ({ ...it, freePass: it.freePass + 1 })); }
        else aCash += card.cash;
      } else if (card.effect === 'push_rival') {
        const bLen = s.boardLen || 28;
        const back = card.steps || 3;
        if (isP) {
          pCash += card.cash;
          const nextAi = (s.aiPos - back + bLen) % bLen;
          stateRef.current.aiPos = nextAi;
          setAiPos(nextAi);
        } else {
          aCash += card.cash;
          const nextP = (s.playerPos - back + bLen) % bLen;
          stateRef.current.playerPos = nextP;
          setPlayerPos(nextP);
          if (s.isSegmented30) setActiveRealmIdx(Math.floor(nextP / REALM_SIZE));
        }
      } else if (card.effect === 'warp_forward') {
        const bLen = s.boardLen || 28;
        const fwd = card.steps || 10;
        const goBonusAmt = s.isGrand300 ? 500 : s.isWorld120 ? 350 : 200;
        if (isP) {
          const crossed = s.playerPos + fwd >= bLen;
          pCash += card.cash + (crossed ? goBonusAmt : 0);
          if (crossed) {
            stateRef.current.playerLaps += 1;
            setPlayerLaps((l) => l + 1);
          }
          const nextP = (s.playerPos + fwd) % bLen;
          stateRef.current.playerPos = nextP;
          setPlayerPos(nextP);
          setSelectedTileId(nextP);
          if (s.isSegmented30) setActiveRealmIdx(Math.floor(nextP / REALM_SIZE));
        } else {
          const crossed = s.aiPos + fwd >= bLen;
          aCash += card.cash + (crossed ? goBonusAmt : 0);
          const nextA = (s.aiPos + fwd) % bLen;
          stateRef.current.aiPos = nextA;
          setAiPos(nextA);
        }
      } else if (card.effect === 'goto_next_realm') {
        const bLen = s.boardLen || 28;
        const goBonusAmt = s.isGrand300 ? 500 : s.isWorld120 ? 350 : 200;
        if (isP) {
          const nextRaw = s.isSegmented30 ? (Math.floor(s.playerPos / REALM_SIZE) + 1) * REALM_SIZE : bLen;
          const crossed = nextRaw >= bLen;
          pCash += card.cash + (crossed ? goBonusAmt : 0);
          if (crossed) {
            stateRef.current.playerLaps += 1;
            setPlayerLaps((l) => l + 1);
          }
          const nextGate = nextRaw % bLen;
          stateRef.current.playerPos = nextGate;
          setPlayerPos(nextGate);
          setSelectedTileId(nextGate);
          if (s.isSegmented30) setActiveRealmIdx(Math.floor(nextGate / REALM_SIZE));
        } else {
          const nextRaw = s.isSegmented30 ? (Math.floor(s.aiPos / REALM_SIZE) + 1) * REALM_SIZE : bLen;
          const crossed = nextRaw >= bLen;
          aCash += card.cash + (crossed ? goBonusAmt : 0);
          const nextGate = nextRaw % bLen;
          stateRef.current.aiPos = nextGate;
          setAiPos(nextGate);
        }
      } else if (card.effect === 'steal') {
        if (isP) { pCash += card.cash; aCash -= card.cash; }
        else { aCash += card.cash; pCash -= card.cash; }
      } else if (card.effect === 'per_property') {
        const cnt = countOwnedProps(own, isP ? 'player' : 'ai');
        const gain = cnt * card.cash;
        if (isP) pCash += gain; else aCash += gain;
        pushLog(`🎉 ${actorName} nhận +$${gain} từ ${cnt} ô đất!`, 'gold');
      } else if (card.effect === 'free_upgrade') {
        const targetId = Object.keys(own).find((id) => own[id]?.owner === (isP ? 'player' : 'ai') && (own[id].level || 0) < 3);
        if (targetId) {
          own[targetId] = { ...own[targetId], level: (own[targetId].level || 0) + 1 };
          pushLog(`🏗️ ${actorName} nâng miễn phí ${s.boardTiles[targetId]?.name}!`, 'gold');
        } else if (isP) {
          pCash += card.cash;
        } else {
          aCash += card.cash;
        }
      } else if (card.effect === 'repair') {
        const levels = Object.values(own)
          .filter((o) => o?.owner === (isP ? 'player' : 'ai'))
          .reduce((sum, o) => sum + (o.level || 0), 0);
        const cost = levels * Math.abs(card.cash);
        if (isP) pCash -= cost; else aCash -= cost;
        pool += cost;
      }

      commitCash(pCash, aCash);
      stateRef.current.ownership = own;
      setOwnership(own);
      stateRef.current.jackpotPool = pool;
      setJackpotPool(pool);
      setDrawnCard(null);
      turnPhaseRef.current = isP ? 'moving' : 'ai';

      if (isP && (card.cash || 0) >= 100) {
        safeSfx(playMatchSound);
        setBurstKey((k) => k + 1);
      } else if (isP && (card.cash || 0) < 0) {
        safeSfx(playMismatchSound);
      } else {
        safeSfx(playClickSound);
      }

      pushLog(`${card.emoji} ${actorName} rút "${card.title}": ${card.text}`, (card.cash || 0) < 0 ? 'dmg' : 'gold');
      if (!checkWinOrBankrupt(pCash, aCash, own)) {
        schedule(() => endCurrentTurn(Boolean(isP && wasDouble), { playerCash: pCash, aiCash: aCash, ownership: own }), 220);
      }
    },
    [checkWinOrBankrupt, commitCash, endCurrentTurn, pushLog, schedule]
  );

  const resolvePlayerLanding = useCallback(
    (tileId, crossedGo, wasDouble) => {
      const s = stateRef.current;
      const tile = s.boardTiles[tileId];
      if (!tile || s.phase !== 'playing') {
        endCurrentTurn(false);
        return;
      }

      let pCash = s.playerCash;
      if (crossedGo) {
        const goBonus = s.isGrand300 ? 500 : s.isWorld120 ? 350 : 200;
        pCash += goBonus;
        commitCash(pCash, s.aiCash);
        stateRef.current.playerLaps += 1;
        setPlayerLaps((l) => l + 1);
        safeSfx(playMatchSound);
        setBurstKey((k) => k + 1);
        pushLog(`🏁 Bạn đi qua Xuất Phát (GO): +$${goBonus}!`, 'gold');
      }

      if (tile.type === 'go' || tile.type === 'gate') {
        const bonus = tile.type === 'go' ? (s.isGrand300 ? 300 : s.isWorld120 ? 250 : 100) : 260;
        const nextCash = pCash + bonus;
        commitCash(nextCash, s.aiCash);
        setItems((it) => ({ ...it, shield: it.shield + 1 }));
        safeSfx(playVictorySound);
        setBurstKey((k) => k + 1);
        setPetMood('excited');
        pushLog(`${tile.emoji} Dừng tại ${tile.name}! Thưởng +$${bonus} & +1 🛡️ Khiên!`, 'gold');
        schedule(() => endCurrentTurn(wasDouble, { playerCash: nextCash }), 320);
        return;
      }

      if (tile.type === 'shrine') {
        safeSfx(playHintSound);
        turnPhaseRef.current = 'modal';
        const nextDec = { kind: 'shrine', tile, wasDouble };
        decisionRef.current = nextDec;
        setDecision(nextDec);
        return;
      }

      if (tile.type === 'station') {
        const crossed = tile.id + REALM_SIZE >= s.boardLen;
        const dest = (tile.id + REALM_SIZE) % s.boardLen;
        const destTile = s.boardTiles[dest];
        stateRef.current.playerPos = dest;
        setPlayerPos(dest);
        setSelectedTileId(dest);
        if (s.isSegmented30) setActiveRealmIdx(Math.floor(dest / REALM_SIZE));
        if (crossed) {
          stateRef.current.playerLaps += 1;
          setPlayerLaps((l) => l + 1);
        }
        const goExtra = crossed ? (s.isGrand300 ? 500 : s.isWorld120 ? 350 : 200) : 0;
        const nextCash = pCash + 100 + goExtra;
        commitCash(nextCash, s.aiCash);
        safeSfx(playMatchSound);
        setBurstKey((k) => k + 1);
        pushLog(`🚄 ${tile.name}: Bay thẳng +30 ô tới ${destTile?.name || `#${dest}`} & +$${100 + goExtra}!`, 'gold');
        schedule(() => endCurrentTurn(wasDouble, { playerCash: nextCash }), 360);
        return;
      }

      if (tile.type === 'island') {
        pushLog('🌀 Bạn ghé thăm Đảo Đọc Sách miễn phí!', 'info');
        schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash }), 280);
        return;
      }

      if (tile.type === 'park') {
        const winAmt = Math.max(150, s.jackpotPool);
        const nextCash = pCash + winAmt;
        commitCash(nextCash, s.aiCash);
        stateRef.current.jackpotPool = 200;
        setJackpotPool(200);
        safeSfx(playVictorySound);
        setBurstKey((k) => k + 1);
        setPetMood('excited');
        pushLog(`🎡 JACKPOT! Bạn ôm trọn Quỹ Kho Báu +$${winAmt.toLocaleString()}!`, 'gold');
        schedule(() => endCurrentTurn(wasDouble, { playerCash: nextCash }), 360);
        return;
      }

      if (tile.type === 'chance' || tile.type === 'chest') {
        const deckCards = s.boardCards.filter((c) => c.deck === tile.type);
        const card = deckCards[Math.floor(Math.random() * deckCards.length)];
        safeSfx(playHintSound);
        turnPhaseRef.current = 'modal';
        const nextCard = { card, forWho: 'player', wasDouble };
        drawnCardRef.current = nextCard;
        setDrawnCard(nextCard);
        return;
      }

      if (tile.type === 'obstacle' || tile.type === 'portal') {
        safeSfx(playHintSound);
        openChallenge({
          kind: tile.type,
          tile,
          preferredMode: tile.mode,
          extraTier: tile.type === 'portal' ? 1 : 0,
          wasDouble,
          onUnavailable: () => schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash }), 200)
        });
        return;
      }

      if (tile.type === 'property') {
        const own = s.ownership[tile.id];
        if (!own) {
          const discountedPrice = tile.price - Math.round(tile.price * 0.1);
          turnPhaseRef.current = 'modal';
          const nextDec = {
            kind: 'buy',
            tile,
            price: tile.price,
            discountedPrice,
            canAffordFull: pCash >= tile.price,
            canAffordDiscount: pCash >= discountedPrice,
            wasDouble
          };
          decisionRef.current = nextDec;
          setDecision(nextDec);
        } else if (own.owner === 'player') {
          if ((own.level || 0) < 3) {
            turnPhaseRef.current = 'modal';
            const nextDec = {
              kind: 'upgrade',
              tile,
              level: own.level || 0,
              cost: tile.buildCost,
              canAfford: pCash >= tile.buildCost,
              isMono: hasBoardDistrictMonopoly(s.ownership, 'player', tile.district, s.boardDistricts),
              wasDouble
            };
            decisionRef.current = nextDec;
            setDecision(nextDec);
          } else {
            const nextCash = pCash + 40;
            commitCash(nextCash, s.aiCash);
            pushLog(`🏰 Nghỉ dưỡng tại Kỳ Quan 3D ${tile.name} của bạn (+$40)!`, 'gold');
            schedule(() => endCurrentTurn(wasDouble, { playerCash: nextCash }), 280);
          }
        } else {
          const isMono = hasBoardDistrictMonopoly(s.ownership, 'ai', tile.district, s.boardDistricts);
          const rawRent = Math.round(computeMonopolyRent(tile, own.level || 0, isMono) * (s.rentMult || 1));
          const rent = (s.scholarStreak || 0) >= 3 ? Math.max(10, Math.round(rawRent * 0.85)) : rawRent;
          const takeoverPrice = Math.round((tile.price + (own.level || 0) * tile.buildCost) * 1.45);
          turnPhaseRef.current = 'modal';
          const nextDec = {
            kind: 'rent',
            tile,
            level: own.level || 0,
            rent,
            isMono,
            takeoverPrice,
            canTakeover: (own.level || 0) < 3 && pCash >= takeoverPrice,
            wasDouble
          };
          decisionRef.current = nextDec;
          setDecision(nextDec);
        }
        return;
      }

      schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash }), 200);
    },
    [commitCash, endCurrentTurn, openChallenge, pushLog, schedule]
  );

  const handleRollDice = useCallback(
    (forcedTotal = null) => {
      const s = stateRef.current;
      if (
        s.phase !== 'playing' ||
        s.turnOwner !== 'player' ||
        turnPhaseRef.current !== 'idle' ||
        isRolling ||
        isMoving ||
        activeChallenge ||
        decision ||
        drawnCard
      ) {
        return;
      }

      if (s.playerInIsland) {
        safeSfx(playHintSound);
        turnPhaseRef.current = 'modal';
        setMagicDiceOpen(false);
        setHoverMagicStep(null);
        const islandTile = (s.isSegmented30
          ? s.boardTiles[Math.floor(s.playerPos / REALM_SIZE) * REALM_SIZE + 8]
          : s.boardTiles[7]) || s.boardTiles[0];
        const nextDec = { kind: 'island_escape', tile: islandTile };
        decisionRef.current = nextDec;
        setDecision(nextDec);
        return;
      }

      let d1;
      let d2;
      const isMagic = forcedTotal !== null;
      if (isMagic) {
        if (s.items.magicDice <= 0) return;
        const clamped = Math.max(2, Math.min(12, forcedTotal));
        d1 = Math.min(6, Math.max(1, Math.floor(clamped / 2)));
        d2 = clamped - d1;
        setItems((it) => ({ ...it, magicDice: Math.max(0, it.magicDice - 1) }));
        setMagicDiceOpen(false);
        setHoverMagicStep(null);
      } else {
        d1 = 1 + Math.floor(Math.random() * 6);
        d2 = 1 + Math.floor(Math.random() * 6);
      }

      // Lock immediately BEFORE dice tumble so double-click / held Space can never overlap
      turnPhaseRef.current = 'rolling';
      setIsRolling(true);
      setMagicDiceOpen(false);
      setHoverMagicStep(null);
      setDeckPreview(null);

      safeSfx(isMagic ? playHintSound : playEmotePopSound);

      const wasDouble = !isMagic && d1 === d2;
      const startPos = s.playerPos;
      setDice([d1, d2]);
      setDiceRollKey((k) => k + 1);
      setLastRollMeta({ who: 'player', d1, d2, wasDouble, magic: isMagic });
      setPetMood('happy');
      pushLog(
        `🎲 Bạn ${isMagic ? 'dùng Ma Thuật chọn' : 'tung được'} ${d1} + ${d2} = ${d1 + d2}${wasDouble ? ' (ĐÔI!)' : ''}!`,
        wasDouble ? 'gold' : 'info'
      );

      schedule(() => {
        if (stateRef.current.phase !== 'playing') return;
        setIsRolling(false);
        animateSteps('player', startPos, d1 + d2, (dest, crossedGo) => {
          resolvePlayerLanding(dest, crossedGo, wasDouble);
        });
      }, s.fastMode ? 320 : 540);
    },
    [isRolling, isMoving, activeChallenge, decision, drawnCard, pushLog, schedule, animateSteps, resolvePlayerLanding]
  );

  // Keyboard shortcuts: Space (roll), Enter/Space (apply card), 3 (toggle 3D/2D), Esc (close picker)
  useEffect(() => {
    const onKey = (e) => {
      if (phase !== 'playing') return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;

      if (e.key === 'Escape') {
        if (magicDiceOpen) {
          setMagicDiceOpen(false);
          setHoverMagicStep(null);
        }
        if (deckPreview) setDeckPreview(null);
        return;
      }
      if (e.key === '3' && !activeChallenge) {
        setIs3DBoard((v) => !v);
        return;
      }
      if (drawnCard && !activeChallenge && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        applyCardEffect(drawnCard.card, 'player', drawnCard.wasDouble);
        return;
      }
      if (e.key === ' ' && !activeChallenge && !decision && !drawnCard) {
        e.preventDefault();
        handleRollDice(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, magicDiceOpen, deckPreview, activeChallenge, decision, drawnCard, applyCardEffect, handleRollDice]);

  // AI Rival Turn Controller (PAUSED automatically during REAL Online PvP so real friends take turns!)
  useEffect(() => {
    if (isOnlinePvp) return undefined;
    if (phase !== 'playing' || turnOwner !== 'ai') return undefined;
    if (aiTurnActiveRef.current) return undefined;

    aiTurnActiveRef.current = true;
    turnPhaseRef.current = 'ai';
    const token = ++aiTurnTokenRef.current;
    const s = stateRef.current;
    const thinkMs = s.fastMode ? 220 : 440;
    const tumbleMs = s.fastMode ? 300 : 520;

    // Watchdog guarantees AI can never hang even under aggressive browser tab throttling
    schedule(() => {
      if (aiTurnTokenRef.current === token && stateRef.current.phase === 'playing' && stateRef.current.turnOwner === 'ai') {
        aiTurnActiveRef.current = false;
        pushLog(`⏱️ ${stateRef.current.rival.name} hết thời gian suy nghĩ — chuyển lượt cho bạn!`, 'info');
        endCurrentTurn(false);
      }
    }, 12000);

    if (s.aiSkip > 0) {
      const nextAiSkip = Math.max(0, s.aiSkip - 1);
      stateRef.current.aiSkip = nextAiSkip;
      setAiSkip(nextAiSkip);
      pushLog(`🕸️ ${s.rival.name} đang nghỉ 1 lượt!`, 'info');
      schedule(() => {
        if (aiTurnTokenRef.current !== token) return;
        endCurrentTurn(false);
      }, s.fastMode ? 360 : 680);
      return undefined;
    }

    schedule(() => {
      const cur = stateRef.current;
      if (aiTurnTokenRef.current !== token || cur.phase !== 'playing' || cur.turnOwner !== 'ai') return;
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      setIsRolling(true);
      setDice([d1, d2]);
      setDiceRollKey((k) => k + 1);
      setLastRollMeta({ who: 'ai', d1, d2, wasDouble: false, magic: false });
      pushLog(`${cur.rival.emoji} ${cur.rival.name} tung ${d1} + ${d2} = ${d1 + d2}.`, 'ai');

      schedule(() => {
        if (aiTurnTokenRef.current !== token || stateRef.current.phase !== 'playing') return;
        setIsRolling(false);
        animateSteps('ai', stateRef.current.aiPos, d1 + d2, (dest, crossedGo) => {
          if (aiTurnTokenRef.current !== token || stateRef.current.phase !== 'playing') return;
          const st = stateRef.current;
          const tile = st.boardTiles[dest];
          const goBonusAi = st.isGrand300 ? 500 : st.isWorld120 ? 350 : 200;
          let aCash = st.aiCash + (crossedGo ? goBonusAi : 0);
          let pCash = st.playerCash;
          const own = { ...st.ownership };
          let pool = st.jackpotPool;
          if (crossedGo) pushLog(`${st.rival.emoji} ${st.rival.name} qua GO (+$${goBonusAi}).`, 'ai');

          if (tile?.type === 'park') {
            aCash += pool;
            pushLog(`🎡 ${st.rival.name} nhặt Quỹ Kho Báu +$${pool}!`, 'dmg');
            pool = 200;
          } else if (tile?.type === 'shrine') {
            aCash += 160;
            pushLog(`💎 ${st.rival.name} ghé ${tile.name} (+$160).`, 'ai');
          } else if (tile?.type === 'station') {
            const nextA = (tile.id + REALM_SIZE) % st.boardLen;
            stateRef.current.aiPos = nextA;
            setAiPos(nextA);
            aCash += 90;
            pushLog(`🚄 ${st.rival.name} đi ${tile.name} bay +30 ô (+$90)!`, 'ai');
          } else if (tile?.type === 'obstacle') {
            const ok = Math.random() < st.rival.solveChance;
            if (ok) {
              aCash += tile.reward;
              pushLog(`${tile.emoji} ${st.rival.name} vượt qua ${tile.name} (+$${tile.reward}).`, 'ai');
            } else {
              aCash -= tile.penalty;
              pool += tile.penalty;
              if (tile.skipOnLose) {
                stateRef.current.aiSkip = 1;
                setAiSkip(1);
              }
              pushLog(`${tile.emoji} ${st.rival.name} trượt ${tile.name} (-$${tile.penalty} vào Quỹ)!`, 'gold');
            }
          } else if (tile?.type === 'portal') {
            const realmStart = st.isSegmented30 ? Math.floor(tile.id / REALM_SIZE) * REALM_SIZE : 0;
            if (Math.random() < st.rival.solveChance) {
              const target = st.isSegmented30 ? (realmStart + REALM_SIZE + 15) % st.boardLen : 14;
              stateRef.current.aiPos = target;
              setAiPos(target);
              aCash += 120;
              pushLog(`🚀 ${st.rival.name} qua ${tile.name} (+$120).`, 'ai');
            } else {
              const jail = st.isSegmented30 ? realmStart + 8 : 7;
              stateRef.current.aiPos = jail;
              setAiPos(jail);
              stateRef.current.aiSkip = 1;
              setAiSkip(1);
              pushLog(`🌀 ${st.rival.name} bị đưa về Đảo Đọc Sách!`, 'gold');
            }
          } else if (tile?.type === 'chance' || tile?.type === 'chest') {
            const deck = st.boardCards.filter((c) => c.deck === tile.type);
            const card = deck[Math.floor(Math.random() * deck.length)];
            commitCash(pCash, aCash);
            schedule(() => {
              if (aiTurnTokenRef.current !== token) return;
              applyCardEffect(card, 'ai', false);
            }, 240);
            return;
          } else if (tile?.type === 'property') {
            const o = own[tile.id];
            if (!o && aCash >= tile.price && Math.random() < st.rival.buyChance) {
              aCash -= tile.price;
              own[tile.id] = { owner: 'ai', level: 0 };
              pushLog(`${st.rival.emoji} ${st.rival.name} mua ${tile.name} (-$${tile.price}).`, 'ai');
            } else if (
              o?.owner === 'ai' &&
              (o.level || 0) < 3 &&
              aCash >= tile.buildCost + 180 &&
              Math.random() < st.rival.upgradeChance
            ) {
              aCash -= tile.buildCost;
              own[tile.id] = { owner: 'ai', level: (o.level || 0) + 1 };
              pushLog(`${st.rival.emoji} ${st.rival.name} nâng cấp ${tile.name} → Lv${own[tile.id].level}!`, 'ai');
            } else if (o?.owner === 'player') {
              const isMono = hasBoardDistrictMonopoly(own, 'player', tile.district, st.boardDistricts);
              const rawRent = Math.round(computeMonopolyRent(tile, o.level || 0, isMono) * (st.rentMult || 1));
              const rent = (st.scholarStreak || 0) >= 3 ? Math.round(rawRent * 1.15) : rawRent;
              aCash -= rent;
              pCash += rent;
              safeSfx(playMatchSound);
              setBurstKey((k) => k + 1);
              pushLog(
                `💰 ${st.rival.name} trả bạn +$${rent} tiền thuê tại ${tile.name}${isMono ? ' (ĐỘC QUYỀN ×2!)' : ''}${(st.scholarStreak || 0) >= 3 ? ' (🎓 HỌC BÁ +15%!)' : ''}!`,
                'gold'
              );
            }
          }

          commitCash(pCash, aCash);
          stateRef.current.ownership = own;
          setOwnership(own);
          stateRef.current.jackpotPool = pool;
          setJackpotPool(pool);
          if (!checkWinOrBankrupt(pCash, aCash, own)) {
            schedule(() => {
              if (aiTurnTokenRef.current !== token) return;
              endCurrentTurn(false, { playerCash: pCash, aiCash: aCash, ownership: own });
            }, st.fastMode ? 240 : 440);
          }
        });
      }, tumbleMs);
    }, thinkMs);

    return undefined;
  }, [phase, turnOwner, isOnlinePvp, pushLog, schedule, animateSteps, applyCardEffect, checkWinOrBankrupt, commitCash, endCurrentTurn]);

  // REAL-TIME ONLINE PVP RECEIVER (Perspective-Swapped Board, Dice, Cash, Ownership & Turn Handoff!)
  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (!ev) return;
      if (ev.type === 'COPLAY_JOIN_ACK' && ev.gameId === 'monopoly') {
        setOnlineBanner(`🤝 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} đã vào bàn Cờ Tỉ Phú Online cùng bạn!`);
        if (stateRef.current.phase === 'playing') {
          broadcastMonopolyState({ nextTurnForReceiver: stateRef.current.turnOwner === 'ai' });
        }
        return;
      }
      if (ev.type === 'COPLAY_GAME_ACTION' && ev.gameId === 'monopoly') {
        if (ev.actionKind === 'sync_request' && stateRef.current.phase === 'playing') {
          broadcastMonopolyState({ nextTurnForReceiver: stateRef.current.turnOwner === 'ai' });
        } else if (ev.actionKind === 'gift_cash') {
          const gift = Number(ev.payload?.amount) || 100;
          const nextP = (stateRef.current.playerCash || START_CASH) + gift;
          commitCash(nextP, stateRef.current.aiCash);
          safeSfx(playMatchSound);
          setBurstKey((k) => k + 1);
          pushLog(`🎁 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} tặng bạn +$${gift} cổ vũ!`, 'gold');
          setOnlineBanner(`🎁 ${ev.senderName || 'Bạn'} vừa gửi quà +$${gift} cho bạn!`);
        }
        return;
      }
      if (ev.type === 'COPLAY_GAME_STATE' && ev.gameId === 'monopoly' && ev.state) {
        if (!onlinePvpMode) return;
        const remote = ev.state;
        // Flip ownership perspective: sender's 'player' becomes our 'ai' (opponent), sender's 'ai' becomes our 'player'!
        const flippedOwn = {};
        if (remote.ownership && typeof remote.ownership === 'object') {
          for (const [tid, val] of Object.entries(remote.ownership)) {
            if (!val) continue;
            flippedOwn[tid] = {
              ...val,
              owner: val.owner === 'player' ? 'ai' : val.owner === 'ai' ? 'player' : val.owner
            };
          }
        }
        if (remote.boardEdition && ['world4x30', 'grand300', 'classic28'].includes(remote.boardEdition) && remote.boardEdition !== stateRef.current.boardEdition) {
          setBoardEdition(remote.boardEdition);
        }
        const nextMyPos = Number(remote.otherPos) || 0;
        const nextOppPos = Number(remote.senderPos) || 0;
        const nextMyCash = typeof remote.otherCash === 'number' ? remote.otherCash : stateRef.current.playerCash;
        const nextOppCash = typeof remote.senderCash === 'number' ? remote.senderCash : stateRef.current.aiCash;
        const nextPool = typeof remote.jackpotPool === 'number' ? remote.jackpotPool : stateRef.current.jackpotPool;
        const nextTurn = Number(remote.turnNum) || stateRef.current.turnNum;
        const myTurnNow = Boolean(remote.nextTurnForReceiver);

        stateRef.current.phase = 'playing';
        stateRef.current.playerPos = nextMyPos;
        stateRef.current.aiPos = nextOppPos;
        stateRef.current.ownership = flippedOwn;
        stateRef.current.jackpotPool = nextPool;
        stateRef.current.turnNum = nextTurn;
        stateRef.current.turnOwner = myTurnNow ? 'player' : 'ai';
        turnPhaseRef.current = myTurnNow ? 'idle' : 'ai';

        setPhase('playing');
        setPlayerPos(nextMyPos);
        setAiPos(nextOppPos);
        setAiHopKey((k) => k + 1);
        commitCash(nextMyCash, nextOppCash);
        setOwnership(flippedOwn);
        setJackpotPool(nextPool);
        setTurnNum(nextTurn);
        if (Array.isArray(remote.dice) && remote.dice.length === 2) {
          setDice(remote.dice);
          setDiceRollKey((k) => k + 1);
        }
        setTurnOwner(myTurnNow ? 'player' : 'ai');
        setIsRolling(false);
        setIsMoving(false);

        if (remote.lastLogText) {
          pushLog(`🌐 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'}: ${remote.lastLogText}`, remote.lastLogTone || 'ai');
        }
        if (myTurnNow) {
          safeSfx(playHintSound);
          setOnlineBanner(`🎲 ĐẾN LƯỢT BẠN! ${ev.senderName || 'Bạn cùng phòng'} vừa đi xong — bấm Tung Xúc Xắc ngay!`);
        } else {
          setOnlineBanner(`⏳ Đang đồng bộ nước đi của ${ev.senderName || 'Bạn cùng phòng'}...`);
        }
        checkWinOrBankrupt(nextMyCash, nextOppCash, flippedOwn, nextTurn);
      }
    });
  }, [coStudyRoom, onlinePvpMode, broadcastMonopolyState, commitCash, pushLog, checkWinOrBankrupt]);

  const handleChallengeComplete = useCallback(
    (res) => {
      const current = activeChallengeRef.current;
      if (!current) return;
      if (resolvedChallengeTokenRef.current === current.token) return;
      resolvedChallengeTokenRef.current = current.token;
      activeChallengeRef.current = null;
      setActiveChallenge(null);

      const { kind, tile, wasDouble, meta } = current;
      const ok = (res?.correct || 0) > 0;
      stateRef.current.solvedCount += 1;
      setSolvedCount(stateRef.current.solvedCount);
      if (ok) {
        stateRef.current.correctCount += 1;
        setCorrectCount(stateRef.current.correctCount);
        const nextScholar = (stateRef.current.scholarStreak || 0) + 1;
        stateRef.current.scholarStreak = nextScholar;
        setScholarStreak(nextScholar);
        if (nextScholar >= 3) {
          stateRef.current.playerCash += 45;
          commitCash(stateRef.current.playerCash, stateRef.current.aiCash);
          safeSfx(playUltimateFanfareSound);
          pushLog(`🎓 CHUỖI HỌC BÁ ×${nextScholar}! Thưởng nóng +$45 & kích hoạt Giảm 15% tiền thuê / +15% thu thuế!`, 'gold');
        }
        setPetMood('excited');
        setBurstKey((k) => k + 1);
      } else {
        stateRef.current.scholarStreak = 0;
        setScholarStreak(0);
        setPetMood('oops');
      }

      const s = stateRef.current;
      let pCash = s.playerCash;
      let aCash = s.aiCash;
      const own = { ...s.ownership };
      let pool = s.jackpotPool;
      turnPhaseRef.current = 'moving';

      if (kind === 'buy') {
        const paid = tile.price - Math.round(tile.price * 0.1);
        if (ok && pCash >= paid) {
          pCash -= paid;
          own[tile.id] = { owner: 'player', level: 0 };
          commitCash(pCash, aCash);
          stateRef.current.ownership = own;
          setOwnership(own);
          safeSfx(playMatchSound);
          pushLog(`🎉 Đúng! Mua ${tile.name} giá ưu đãi -$${paid} (giảm 10%)!`, 'gold');
        } else {
          pushLog(`💡 Chưa mua được ${tile.name} — hẹn lượt sau!`, 'dmg');
        }
        schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash, ownership: own }), 260);
        return;
      }

      if (kind === 'upgrade') {
        if (ok && pCash >= tile.buildCost) {
          const curLv = own[tile.id]?.level || 0;
          const nextLv = Math.min(3, curLv + 1);
          pCash -= tile.buildCost;
          own[tile.id] = { owner: 'player', level: nextLv };
          commitCash(pCash, aCash);
          stateRef.current.ownership = own;
          setOwnership(own);
          safeSfx(nextLv === 3 ? playVictorySound : playMatchSound);
          pushLog(`🏗️ Nâng cấp ${tile.name} lên ${LEVEL_LABELS[nextLv]} (-$${tile.buildCost})!`, 'gold');
        } else {
          pushLog(`💡 Chưa hoàn thành nâng cấp ${tile.name}.`, 'dmg');
        }
        schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash, ownership: own }), 260);
        return;
      }

      if (kind === 'takeover') {
        const price = meta?.takeoverPrice || tile.price;
        const rent = meta?.rent || tile.baseRent;
        if (ok && pCash >= price) {
          pCash -= price;
          aCash += price;
          own[tile.id] = { owner: 'player', level: own[tile.id]?.level || 0 };
          commitCash(pCash, aCash);
          stateRef.current.ownership = own;
          setOwnership(own);
          safeSfx(playVictorySound);
          pushLog(`⚔️ THÂU TÓM! Bạn mua lại ${tile.name} từ ${s.rival.name} (-$${price})!`, 'gold');
        } else {
          pCash -= rent;
          aCash += rent;
          commitCash(pCash, aCash);
          safeSfx(playMismatchSound);
          pushLog(`💸 Thách đấu chưa thành — trả thuê -$${rent} tại ${tile.name}.`, 'dmg');
        }
        schedule(() => endCurrentTurn(wasDouble, { playerCash: pCash, aiCash: aCash, ownership: own }), 260);
        return;
      }

      if (kind === 'island_escape') {
        if (ok) {
          stateRef.current.playerInIsland = false;
          setPlayerInIsland(false);
          turnPhaseRef.current = 'idle';
          safeSfx(playMatchSound);
          pushLog('🌀 Giải đúng! Bạn thoát Đảo Đọc Sách miễn phí — tung xúc xắc ngay!', 'gold');
        } else {
          pushLog('🌀 Chưa thoát được — thử lại ở lượt sau hoặc dùng 🎫 / $100!', 'dmg');
          schedule(() => endCurrentTurn(false), 260);
        }
        return;
      }

      if (kind === 'portal') {
        const realmStart = s.isSegmented30 ? Math.floor((tile?.id || 0) / REALM_SIZE) * REALM_SIZE : 0;
        if (ok) {
          const target = s.isSegmented30 ? (realmStart + REALM_SIZE + 15) % s.boardLen : 14;
          pCash += 140;
          commitCash(pCash, aCash);
          stateRef.current.playerPos = target;
          setPlayerPos(target);
          setSelectedTileId(target);
          if (s.isSegmented30) setActiveRealmIdx(Math.floor(target / REALM_SIZE));
          safeSfx(playVictorySound);
          pushLog(`🚀 Vượt ${tile?.name || 'Cổng Sao'}! +$140 & dịch chuyển tới ${s.boardTiles[target]?.name || 'Công Viên Báu Vật'}!`, 'gold');
        } else {
          const jail = s.isSegmented30 ? realmStart + 8 : 7;
          stateRef.current.playerPos = jail;
          setPlayerPos(jail);
          setSelectedTileId(jail);
          if (s.isSegmented30) setActiveRealmIdx(Math.floor(jail / REALM_SIZE));
          stateRef.current.playerInIsland = true;
          setPlayerInIsland(true);
          safeSfx(playMismatchSound);
          pushLog('🌀 Bị hút về Đảo Đọc Sách! Giải 1 câu đúng để thoát ở lượt sau.', 'dmg');
        }
        schedule(() => endCurrentTurn(false, { playerCash: pCash }), 320);
        return;
      }

      if (kind === 'obstacle') {
        if (ok) {
          pCash += tile.reward;
          if (tile.shieldOnWin) setItems((it) => ({ ...it, shield: it.shield + 1 }));
          if (tile.freeUpgradeOnWin) {
            const targetId = Object.keys(own).find((id) => own[id]?.owner === 'player' && (own[id].level || 0) < 3);
            if (targetId) {
              own[targetId] = { owner: 'player', level: (own[targetId].level || 0) + 1 };
              stateRef.current.ownership = own;
              setOwnership(own);
              pushLog(`🐉 Rồng Gác tặng nâng cấp miễn phí ${s.boardTiles[targetId]?.name || `#${targetId}`}!`, 'gold');
            }
          }
          commitCash(pCash, aCash);
          safeSfx(playMatchSound);
          pushLog(`${tile.emoji} Vượt chướng ngại ${tile.name}! +$${tile.reward}${tile.shieldOnWin ? ' & +1 🛡️' : ''}!`, 'gold');
          if (tile.moveWin) {
            schedule(() => {
              animateSteps('player', tile.id, tile.moveWin, (dest) => {
                pushLog(`⚡ Gió thuận đẩy bạn tới ô #${dest} (${s.boardTiles[dest]?.short || ''})!`, 'gold');
                endCurrentTurn(wasDouble, { playerCash: pCash, ownership: own });
              });
            }, 160);
            return;
          }
        } else if (s.items.shield > 0) {
          setItems((it) => ({ ...it, shield: Math.max(0, it.shield - 1) }));
          safeSfx(playMatchSound);
          pushLog(`🛡️ Khiên tự động đỡ đòn chướng ngại ${tile.name}! (0 phạt)`, 'info');
        } else {
          pCash -= tile.penalty;
          pool += tile.penalty;
          commitCash(pCash, aCash);
          stateRef.current.jackpotPool = pool;
          setJackpotPool(pool);
          safeSfx(playMismatchSound);
          if (tile.skipOnLose) {
            stateRef.current.playerSkip = 1;
            setPlayerSkip(1);
          }
          pushLog(
            `${tile.emoji} Dính ${tile.name}: -$${tile.penalty} (vào Quỹ Jackpot)${tile.skipOnLose ? ' & kẹt 1 lượt' : ''}!`,
            'dmg'
          );
          if (tile.moveLose) {
            schedule(() => {
              animateSteps('player', tile.id, tile.moveLose, (dest) => {
                pushLog(`🌩️ Bão thổi lùi bạn về ô #${dest}!`, 'dmg');
                endCurrentTurn(false, { playerCash: pCash, ownership: own });
              });
            }, 160);
            return;
          }
        }
        schedule(() => endCurrentTurn(ok && wasDouble, { playerCash: pCash, ownership: own }), 260);
      }
    },
    [animateSteps, commitCash, endCurrentTurn, pushLog, schedule]
  );

  const startNewGame = (chosenRival = rival) => {
    clearAllTimers();
    safeSfx(playClickSound);
    turnPhaseRef.current = 'idle';
    aiTurnActiveRef.current = false;
    aiTurnTokenRef.current += 1;
    resolvedChallengeTokenRef.current = 0;
    activeChallengeRef.current = null;
    drawnCardRef.current = null;
    decisionRef.current = null;
    sessionSeenRef.current = [];
    saltRef.current = Date.now();

    stateRef.current = {
      boardEdition,
      isWorld120,
      isGrand300,
      isSegmented30,
      boardTiles,
      boardDistricts,
      boardCards,
      boardLen,
      phase: 'playing',
      rival: chosenRival,
      fastMode,
      turnOwner: 'player',
      turnNum: 1,
      doublesChain: 0,
      playerPos: 0,
      aiPos: 0,
      playerCash: START_CASH,
      aiCash: START_CASH,
      playerLaps: 0,
      playerSkip: 0,
      playerInIsland: false,
      aiSkip: 0,
      items: { shield: 1, magicDice: 1, freePass: 1 },
      ownership: {},
      jackpotPool: 250,
      sessionSeenIds: [],
      solvedCount: 0,
      correctCount: 0,
      reported: false
    };

    const effectiveRival = isOnlinePvp && onlineOpponent
      ? {
          ...chosenRival,
          id: `pvp_${onlineOpponent.id}`,
          name: onlineOpponent.name || 'Bạn Cùng Phòng',
          emoji: onlineOpponent.avatar || '🐼',
          title: '🌐 Người Chơi Trực Tuyến • Theo Lượt Thật'
        }
      : chosenRival;
    const iGoFirst = !isOnlinePvp || isRoomHost;
    turnPhaseRef.current = iGoFirst ? 'idle' : 'ai';

    setRival(effectiveRival);
    setPhase('playing');
    setViewTab(isWorld120 ? 'matrix' : 'board');
    setActiveRealmIdx(0);
    setTurnOwner(iGoFirst ? 'player' : 'ai');
    stateRef.current.turnOwner = iGoFirst ? 'player' : 'ai';
    stateRef.current.rival = effectiveRival;
    setTurnNum(1);
    setDoublesChain(0);
    setPlayerPos(0);
    setAiPos(0);
    setPlayerHopKey(0);
    setAiHopKey(0);
    setPlayerCash(START_CASH);
    setAiCash(START_CASH);
    setPlayerDelta(null);
    setAiDelta(null);
    setPlayerLaps(0);
    setPlayerSkip(0);
    setPlayerInIsland(false);
    setAiSkip(0);
    setItems({ shield: 1, magicDice: 1, freePass: 1 });
    setMagicDiceOpen(false);
    setHoverMagicStep(null);
    setOwnership({});
    setJackpotPool(250);
    setDice([3, 5]);
    setDiceRollKey(0);
    setIsRolling(false);
    setIsMoving(false);
    setLastRollMeta(null);
    setSelectedTileId(1);
    setDeckPreview(null);
    setActiveChallenge(null);
    setDecision(null);
    setDrawnCard(null);
    setSolvedCount(0);
    setCorrectCount(0);
    setSessionSeenIds([]);
    setWinInfo(null);
    setReported(false);
    setPetMood('happy');
    setLogs([
      {
        id: 'init_1',
        turn: 1,
        tone: 'gold',
        text: isOnlinePvp
          ? `🌐 Khai cuộc Cờ Tỉ Phú PvP Online cùng ${effectiveRival.emoji} ${effectiveRival.name}! ${iGoFirst ? 'Bạn tung xúc xắc trước!' : `Đang chờ ${effectiveRival.name} tung lượt đầu!`}`
          : `🎲 Khai cuộc gặp ${chosenRival.emoji} ${chosenRival.name}! Mục tiêu: $${chosenRival.targetWealth.toLocaleString()} hoặc 2 Quận Độc Quyền.`
      }
    ]);
    if (isOnlinePvp) {
      broadcastMonopolyState({
        nextTurnForReceiver: !iGoFirst,
        override: {
          phase: 'playing',
          boardEdition,
          playerPos: 0,
          aiPos: 0,
          playerCash: START_CASH,
          aiCash: START_CASH,
          ownership: {},
          jackpotPool: 250,
          turnNum: 1,
          dice: [3, 5]
        },
        lastLogText: `đã khai cuộc ván Cờ Tỉ Phú PvP mới (${boardEdition})!`
      });
    }
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleSafeExit = () => {
    clearAllTimers();
    aiTurnActiveRef.current = false;
    aiTurnTokenRef.current += 1;
    const s = stateRef.current;
    if (!s.reported && sessionSeenRef.current.length > 0 && s.solvedCount > 0) {
      try {
        const saved = recordArenaSessionResult({
          mode: 'monopoly',
          gameId: 'monopoly',
          tier,
          solved: s.solvedCount,
          correct: s.correctCount,
          exerciseIds: sessionSeenRef.current,
          monopolyWealth: computeBoardNetWorth(s.playerCash, s.ownership, 'player', s.boardTiles),
          monopolyLaps: s.playerLaps,
          monopolyLandmarks: countLandmarks(s.ownership, 'player')
        });
        onStateUpdated?.(saved);
      } catch {}
    }
    onClose?.();
  };

  const inspectedTile = boardTiles[selectedTileId] || boardTiles[0];
  const inspectedOwn = ownership[inspectedTile.id];
  const inspectedDist = inspectedTile.district ? boardDistricts[inspectedTile.district] : null;
  const inspectedIsMono = Boolean(inspectedOwn && inspectedTile.district && hasBoardDistrictMonopoly(ownership, inspectedOwn.owner, inspectedTile.district, boardDistricts));
  const upcomingTiles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ offset: i, tile: boardTiles[(playerPos + i) % boardLen] })),
    [playerPos, boardTiles, boardLen]
  );
  const currentRealm = isSegmented30 ? (sectorList[activeRealmIdx] || sectorList[0]) : null;
  const visibleBoardTiles = useMemo(
    () => (isSegmented30 ? boardTiles.slice(activeRealmIdx * REALM_SIZE, activeRealmIdx * REALM_SIZE + REALM_SIZE) : boardTiles),
    [isSegmented30, boardTiles, activeRealmIdx]
  );
  const visibleDistrictList = useMemo(
    () => {
      if (isWorld120) return Object.values(boardDistricts).filter((d) => d.rowIdx === activeRealmIdx);
      if (isGrand300 && currentRealm?.districtIds) return currentRealm.districtIds.map((id) => boardDistricts[id]).filter(Boolean);
      return Object.values(boardDistricts);
    },
    [isWorld120, isGrand300, currentRealm, boardDistricts, activeRealmIdx]
  );

  // ============================================================================
  // SETUP SCREEN — CHOOSE AI RIVAL TYCOON
  // ============================================================================
  if (phase === 'setup') {
    return (
      <div className="arena-shell arena-stage-3d-enter space-y-3 text-white">
        <GameTopBar
          compact
          badge={
            isWorld120
              ? 'CỜ TỈ PHÚ THẾ GIỚI 4×30 Ô • 120 QUỐC GIA'
              : isGrand300
                ? 'CỜ TỈ PHÚ 300 Ô • 10 VÙNG • 3,000 BÀI'
                : 'CỜ TỈ PHÚ 3D • 28 Ô • 3,000 BÀI'
          }
          badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/45"
          title={
            isWorld120
              ? 'Cờ Tỉ Phú Thế Giới 4 Hàng × 30 Ô (120 Quốc Gia)'
              : isGrand300
                ? 'Đại Hành Trình Cờ Tỉ Phú 300 Ô 3D'
                : 'Cờ Tỉ Phú Vũ Trụ Song Ngữ 3D'
          }
          subtitle={`Thắng: ${arenaState?.games?.monopolyWins || 0} ván • Kỷ lục: $${(arenaState?.games?.monopolyBestWealth || 0).toLocaleString()} • Kho đã mở: ${totalUniqueSeen.toLocaleString()}/3,000`}
          objective="Chọn chế độ bàn cờ & đối thủ AI! Khám phá quốc kỳ, thủ đô, ngôn ngữ, đặc trưng 120 quốc gia, giải kho 3,000 bài tập Anh–Trung."
          accentGrad="from-amber-950 via-pink-950 to-indigo-950"
          stats={[
            { label: 'Bàn cờ', value: isWorld120 ? '4 Hàng × 30 Ô' : isGrand300 ? '300 Ô • 10 Vùng' : '28 Ô • 3D', tone: 'border-amber-400/40 text-amber-200' },
            { label: 'Kho bài', value: `${totalUniqueSeen}/3,000`, tone: 'border-cyan-400/40 text-cyan-200' },
            { label: 'Thử thách', value: isWorld120 ? '120 QG + 24 Thẻ' : isGrand300 ? '40 Ải + 24 Thẻ' : '4 Ải + 12 Thẻ', tone: 'border-rose-400/40 text-rose-200' },
            { label: 'Thắng', value: `${arenaState?.games?.monopolyWins || 0} 🏆`, tone: 'border-emerald-400/40 text-emerald-200' }
          ]}
          rules={MONOPOLY_RULES}
          level100={{
            gameId: 'monopoly',
            level: gameLevel,
            onSelectLevel: (lv) => setGameLevel(lv)
          }}
          onClose={onClose}
        />

        <div className="arena-panel-accent arena-grid-bg arena-reticle rounded-3xl p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
            <div className="relative flex flex-col items-center">
              <KawaiiPetAvatar stage={petEvo.stage} accessory={pet.equippedAccessory} mood="excited" size={92} reactKey={1} />
              <div className="arena-pedestal-3d w-24 h-4 bg-gradient-to-r from-amber-400/45 via-pink-400/50 to-cyan-400/45 -mt-2" />
            </div>
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[11px] font-black text-amber-200">
                <Sparkles className="w-3.5 h-3.5" /> Khởi đầu: $1,500 • 🛡️ ×1 • 🎲 Ma Thuật ×1 • 🎫 Thoát Đảo ×1
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">Chọn Bàn Cờ &amp; Đối Thủ Tỉ Phú AI</h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Giải đúng 1 câu khi mua đất được <strong className="text-emerald-300">giảm ngay 10% giá mua</strong> (hoặc mua nhanh nguyên giá). Gom đủ 2 ô cùng màu mở <strong className="text-amber-300">Độc Quyền ×2 tiền thuê</strong>!
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3 pl-2 monopoly-dice-tray rounded-2xl px-4 py-3">
              <DiceCube3D value={6} rollKey={1} size={46} />
              <DiceCube3D value={5} rollKey={2} size={46} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setBoardEdition('world4x30'); setRival(MONOPOLY_WORLD_120_RIVALS[0]); }}
              className={`rounded-2xl border-2 p-3.5 text-left cursor-pointer transition-colors ${
                isWorld120 ? 'bg-gradient-to-r from-emerald-500/25 via-amber-500/20 to-cyan-500/20 border-emerald-300' : 'bg-slate-950/75 border-white/15 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-white">🌏 Thế Giới 4×30 Ô</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black">120 QUỐC GIA</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">4 hàng × 30 ô/hàng khám phá 120 quốc gia: Quốc kỳ, Thủ đô, Ngôn ngữ &amp; Đặc điểm văn hóa đặc sắc!</p>
            </button>
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setBoardEdition('grand300'); setRival(MONOPOLY_GRAND_RIVALS[0]); }}
              className={`rounded-2xl border-2 p-3.5 text-left cursor-pointer transition-colors ${
                isGrand300 ? 'bg-gradient-to-r from-amber-500/25 via-pink-500/20 to-cyan-500/20 border-amber-300' : 'bg-slate-950/75 border-white/15 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-white">🚀 Hành Trình 300 Ô</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">10 VÙNG × 30 Ô</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">160 kỳ quan Anh–Trung, 80 quận độc quyền, 40 chướng ngại, 10 Ga Siêu Tốc &amp; Atlas 300 ô!</p>
            </button>
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setBoardEdition('classic28'); setRival(MONOPOLY_RIVALS[0]); }}
              className={`rounded-2xl border-2 p-3.5 text-left cursor-pointer transition-colors ${
                !isSegmented30 ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 border-cyan-300' : 'bg-slate-950/75 border-white/15 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-white">🎲 Cổ Điển 28 Ô</span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black">NHANH GỌN</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">16 ô đất, 8 quận độc quyền, 4 chướng ngại &amp; nhịp ván đấu nhanh trong 1 bàn 8×8.</p>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {boardRivals.map((rv) => {
              const active = rival.id === rv.id;
              return (
                <button
                  key={rv.id}
                  type="button"
                  data-3d-tilt
                  onClick={() => { safeSfx(playClickSound); setRival(rv); }}
                  className={`arena-card-3d rounded-3xl border-2 p-4 sm:p-5 text-left flex flex-col justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-br from-amber-500/25 via-pink-950/75 to-indigo-950/95 border-amber-300'
                      : 'bg-slate-950/85 border-white/15'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${rv.grad} flex items-center justify-center text-3xl shadow-lg border border-white/25`}>
                      {rv.emoji}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${active ? 'bg-amber-400 text-slate-950 border-white' : 'bg-white/10 text-slate-200 border-white/15'}`}>
                      {rv.level}
                    </span>
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-black text-white">{rv.name}</div>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{rv.desc}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                    <div className="rounded-xl bg-black/40 px-2.5 py-1.5 text-amber-200 border border-amber-400/20">🎯 ${rv.targetWealth.toLocaleString()}</div>
                    <div className="rounded-xl bg-black/40 px-2.5 py-1.5 text-cyan-200 border border-cyan-400/20">⏱ {rv.maxTurns} lượt</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-2xl bg-slate-950/80 border border-white/15 p-1">
              <button
                type="button"
                onClick={() => { safeSfx(playClickSound); setIs3DBoard(true); }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${is3DBoard ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
              >
                🎲 Bàn 3D Nghiêng
              </button>
              <button
                type="button"
                onClick={() => { safeSfx(playClickSound); setIs3DBoard(false); }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${!is3DBoard ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
              >
                🗺️ Bàn 2D Phẳng
              </button>
            </div>
            <button
              type="button"
              data-sparkle-click
              onClick={() => startNewGame(rival)}
              className="monopoly-roll-btn inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-indigo-500 text-white font-black text-sm sm:text-base cursor-pointer"
            >
              <Dices className="w-5 h-5" />
              <span>BẮT ĐẦU VÁN CỜ TỈ PHÚ 3D!</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // FINISHED SCREEN
  // ============================================================================
  if (phase === 'finished' && winInfo) {
    return (
      <div className="relative arena-shell arena-panel-accent arena-grid-bg arena-stage-3d-enter rounded-3xl p-5 sm:p-8 text-white text-center space-y-5 overflow-hidden">
        {winInfo.won && <CelebrationBurst burstKey={burstKey + 500} />}
        <div className="flex flex-col items-center relative z-10">
          <KawaiiPetAvatar stage={petEvo.stage} accessory={pet.equippedAccessory} mood={winInfo.won ? 'proud' : 'thinking'} size={108} reactKey={2} />
          <div className="arena-pedestal-3d w-28 h-4 bg-gradient-to-r from-amber-400/45 via-pink-400/50 to-cyan-400/45 -mt-2" />
        </div>
        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300 text-xs font-black text-amber-200">
            <Trophy className="w-3.5 h-3.5" /> {winInfo.reason}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
            {winInfo.won ? 'CHÚC MỪNG TỈ PHÚ VŨ TRỤ!' : 'TRẬN ĐẤU RẤT KỊCH TÍNH!'}
          </h2>
          {winInfo.saved && (
            <p className="text-xs sm:text-sm text-emerald-200 font-bold">
              🎁 Đã cộng: +{winInfo.saved.xpGain} XP • +{winInfo.saved.starsGain} ⭐ • +{winInfo.saved.coinsGain} 🪙 Xu Đấu Trường!
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
          <div className="rounded-2xl bg-white/10 border border-cyan-400/35 p-3">
            <div className="text-[11px] text-slate-300">Tài sản bạn</div>
            <div className="text-lg font-black text-cyan-300">${winInfo.pW.toLocaleString()}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-rose-400/35 p-3">
            <div className="text-[11px] text-slate-300">{rival.name}</div>
            <div className="text-lg font-black text-rose-300">${winInfo.aW.toLocaleString()}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-amber-400/35 p-3">
            <div className="text-[11px] text-slate-300">Bài tập đúng</div>
            <div className="text-lg font-black text-amber-300">{correctCount}/{solvedCount}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-emerald-400/35 p-3">
            <div className="text-[11px] text-slate-300">Vòng / Kỳ quan</div>
            <div className="text-lg font-black text-emerald-300">{playerLaps}v • {winInfo.pLm}🏰</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button type="button" data-sparkle-click onClick={() => startNewGame(rival)} className="monopoly-roll-btn px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-black text-sm cursor-pointer">
            🎲 Chơi Ván Mới (Đề Khác)
          </button>
          <button type="button" onClick={() => { turnPhaseRef.current = 'setup'; setPhase('setup'); }} className="arena-btn-3d px-5 py-2.5 rounded-2xl bg-indigo-600/85 text-white font-black text-sm cursor-pointer">
            Đổi Đối Thủ
          </button>
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
            Quay Về Sảnh
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // PLAYING SCREEN — VIEWPORT-FITTED DELUXE 3D BOARD + FLAT 2D DUEL CONSOLE
  // ============================================================================
  const canRoll = turnOwner === 'player' && !isRolling && !isMoving && !activeChallenge && !decision && !drawnCard && playerSkip <= 0;
  const rollLabel = isRolling
    ? 'Đang tung...'
    : isMoving
      ? 'Đang di chuyển...'
      : hasOpenModal
        ? 'Đang mở sự kiện...'
        : playerInIsland
          ? 'Thoát Đảo Đọc Sách!'
          : turnOwner === 'ai'
            ? `${rival.emoji} ${rival.name}...`
            : playerSkip > 0
              ? 'Đang gỡ bẫy...'
              : 'TUNG XÚC XẮC';

  const magicTargetTileId = magicDiceOpen && hoverMagicStep ? (playerPos + hoverMagicStep) % boardLen : null;
  const magicTargetTile = magicTargetTileId !== null ? boardTiles[magicTargetTileId] : null;
  const latestLog = logs[0]?.text || '';
  const deckCards = deckPreview ? boardCards.filter((c) => c.deck === deckPreview) : [];

  // Portaled overlay rendered directly into document.body (z-[99980]: above Header, below GlobalAiCopilotDrawer z-[99995])
  const eventPortal =
    hasOpenModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Sự kiện Cờ Tỉ Phú Vũ Trụ"
            className="quiz-fit-backdrop fixed inset-0 z-[99980] bg-slate-950/85 text-white"
          >
            {/* 1. ACTIVE EXERCISE CHALLENGE */}
            {activeChallenge && (
              <div className="quiz-fit-modal-frame uni-ornate-frame arena-pop-once w-full max-w-3xl rounded-3xl bg-[#110c2a] border-2 border-amber-300/75 shadow-2xl p-2 sm:p-3.5 space-y-2 my-auto">
                <div className="rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-950 to-pink-950 border border-white/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl sm:text-3xl shrink-0">{activeChallenge.tile?.emoji || '🎯'}</span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                        Cờ Tỉ Phú • Câu #{(activeChallenge.exercise?.bankIdx || 0) + 1} / 3,000
                      </div>
                      <div className="text-xs sm:text-sm font-black text-white leading-snug">
                        {getChallengeStakes(activeChallenge, rival.name)}
                      </div>
                    </div>
                  </div>
                </div>

                <SuperExerciseRunner
                  key={`${activeChallenge.token}_${activeChallenge.exercise.exerciseId}`}
                  exercises={activeExercises}
                  title={
                    activeChallenge.kind === 'buy' ? `🏡 Mua ${activeChallenge.tile.name} (Giảm 10% nếu đúng!)` :
                    activeChallenge.kind === 'upgrade' ? `🏗️ Nâng Cấp ${activeChallenge.tile.name}` :
                    activeChallenge.kind === 'takeover' ? `⚔️ Thách Đấu Thâu Tóm ${activeChallenge.tile.name}` :
                    activeChallenge.kind === 'island_escape' ? '🌀 Giải Đố Thoát Đảo Đọc Sách' :
                    activeChallenge.kind === 'portal' ? '🚀 Boss Cổng Thiên Thạch' :
                    `${activeChallenge.tile.emoji} Vượt Chướng Ngại: ${activeChallenge.tile.name}`
                  }
                  subtitle={`${modeLabelsForLang[activeChallenge.exercise?.mode || activeChallenge.tile?.mode] || 'Bài tập song ngữ'} • ${activeChallenge.tile?.desc || 'Trả lời đúng để giành lợi thế!'}`}
                  tier={effMonopolyTier}
                  secondsPerQuestion={levelCfg.questionTimerSec}
                  singleQuestionMode
                  petStage={petEvo.stage}
                  petAccessory={pet.equippedAccessory}
                  petName={pet.name}
                  onComplete={handleChallengeComplete}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5 text-[11px] text-slate-300">
                  <span>💡 Mẹo: Bấm nút <strong className="text-fuchsia-300">🤖 Hỏi AI</strong> ngay trên bài tập để được Gia Sư AI gợi ý!</span>
                  <button
                    type="button"
                    onClick={() => handleChallengeComplete({ solved: 1, correct: 0 })}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer"
                  >
                    Bỏ qua câu này (tính sai)
                  </button>
                </div>
              </div>
            )}

            {/* 2. DRAWN CHANCE / CHEST 3D CARD */}
            {drawnCard?.card && !activeChallenge && (
              <div className={`arena-flip-reveal-once w-full max-w-md rounded-3xl p-5 sm:p-6 text-center space-y-4 border-2 shadow-2xl ${
                drawnCard.card?.deck === 'chance'
                  ? 'bg-gradient-to-b from-fuchsia-950 via-[#1a103b] to-slate-950 border-fuchsia-300'
                  : 'bg-gradient-to-b from-amber-950 via-[#211428] to-slate-950 border-amber-300'
              }`}>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border ${
                  drawnCard.card?.deck === 'chance'
                    ? 'bg-fuchsia-500/25 border-fuchsia-300/60 text-fuchsia-200'
                    : 'bg-amber-500/25 border-amber-300/60 text-amber-200'
                }`}>
                  {drawnCard.card?.deck === 'chance' ? '🃏 THẺ CƠ HỘI PHÉP THUẬT' : '🎁 RƯƠNG KHÍ VẬN BÁU VẬT'}
                </div>

                <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 via-pink-500 to-indigo-500 flex items-center justify-center text-5xl shadow-xl border-2 border-white/40">
                  {drawnCard.card?.emoji || '✨'}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-black text-white">{drawnCard.card?.title || 'Thẻ Đặc Biệt'}</h3>
                  <p className="text-sm text-slate-200 leading-relaxed">{drawnCard.card?.text || ''}</p>
                </div>

                <button
                  type="button"
                  autoFocus
                  data-sparkle-click
                  onClick={() => applyCardEffect(drawnCard.card, 'player', drawnCard.wasDouble)}
                  className="monopoly-roll-btn w-full min-h-[46px] px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-slate-950 font-black text-sm sm:text-base cursor-pointer"
                >
                  ✨ Áp Dụng Ngay (Enter)
                </button>
              </div>
            )}

            {/* 3. PROPERTY / UPGRADE / RENT / ISLAND / SHRINE DECISION */}
            {decision && !activeChallenge && !drawnCard && (() => {
              const dTile = decision.tile;
              if (!dTile) return null;
              const dDist = dTile.district ? boardDistricts[dTile.district] : null;
              const partnerId = dDist ? dDist.tiles.find((id) => id !== dTile.id) : null;
              const completesMono = Boolean(
                decision.kind === 'buy' && partnerId !== undefined && ownership[partnerId]?.owner === 'player'
              );
              const rivalOwnsPartner = Boolean(
                decision.kind === 'buy' && partnerId !== undefined && ownership[partnerId]?.owner === 'ai'
              );

              return (
                <div className="arena-flip-reveal-once w-full max-w-lg rounded-3xl overflow-hidden bg-[#120d2e] border-2 border-cyan-300 shadow-2xl">
                  {dDist ? (
                    <div className={`h-3 w-full bg-gradient-to-r ${dDist.bar}`} />
                  ) : (
                    <div className="arena-kawaii-topstripe" />
                  )}

                  <div className="p-4 sm:p-6 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <span className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl shrink-0">
                        {dTile.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-cyan-300">
                          <span>
                            {decision.kind === 'buy' ? '🏡 ĐẤT TRỐNG — CƠ HỘI ĐẦU TƯ' :
                             decision.kind === 'upgrade' ? `🏗️ NÂNG CẤP — ${LEVEL_LABELS[decision.level]}` :
                             decision.kind === 'rent' ? `💰 ĐẤT CỦA ${(rival?.name || 'AI').toUpperCase()}` :
                             decision.kind === 'shrine' ? '💎 HIỆU BẢO BỐI VŨ TRỤ' :
                             '🌀 ĐANG Ở ĐẢO ĐỌC SÁCH'}
                          </span>
                          {dDist && <span className={`px-1.5 py-0.5 rounded bg-white/10 ${dDist.text}`}>Quận {dDist.name}</span>}
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                          {dTile.name} {dTile.city ? <span className="text-xs font-bold text-slate-400">• {dTile.city}</span> : null}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">
                          Tiền mặt hiện tại: <strong className="text-emerald-300">${playerCash.toLocaleString()}</strong>
                        </p>
                      </div>
                    </div>

                    {completesMono && (
                      <div className="rounded-xl bg-amber-400/20 border border-amber-300/70 px-3 py-2 text-xs font-black text-amber-200">
                        👑 Chỉ cần mua ô này là bạn hoàn thành ĐỘC QUYỀN Quận {dDist?.name} (×2 tiền thuê)!
                      </div>
                    )}
                    {rivalOwnsPartner && (
                      <div className="rounded-xl bg-rose-500/20 border border-rose-300/55 px-3 py-2 text-xs font-bold text-rose-200">
                        🛡️ {rival.name} đang giữ ô kia của Quận {dDist?.name} — mua ngay để chặn độc quyền!
                      </div>
                    )}

                    {dTile.type === 'property' && (
                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                        {[0, 1, 2, 3].map((lv) => {
                          const highlight =
                            (decision.kind === 'upgrade' && lv === decision.level + 1) ||
                            (decision.kind === 'rent' && lv === decision.level) ||
                            (decision.kind === 'buy' && lv === 0);
                          return (
                            <div
                              key={lv}
                              className={`rounded-xl py-1.5 px-1 border ${
                                highlight ? 'bg-amber-400/25 border-amber-300 text-amber-100 font-black' : 'bg-white/5 border-white/10 text-slate-300'
                              }`}
                            >
                              <div>{lv === 0 ? 'Đất' : LEVEL_ICONS[lv]}</div>
                              <div className="text-xs font-black mt-0.5">
                                ${computeMonopolyRent(dTile, lv, Boolean(decision.isMono))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {decision.kind === 'buy' && (
                        <>Giải đúng 1 câu <strong className="text-cyan-200">{modeLabelsForLang[dTile.mode]}</strong> để mua ưu đãi chỉ <strong className="text-emerald-300">${decision.discountedPrice} (-10%)</strong>, hoặc mua nhanh nguyên giá <strong className="text-amber-300">${decision.price}</strong>.</>
                      )}
                      {decision.kind === 'upgrade' && (
                        <>Giải đúng 1 câu để xây lên <strong className="text-amber-300">{LEVEL_LABELS[decision.level + 1]}</strong> (phí <strong className="text-white">${decision.cost}</strong>), tăng tiền thuê từ <strong className="text-slate-300">${computeMonopolyRent(dTile, decision.level, decision.isMono)}</strong> → <strong className="text-emerald-300">${computeMonopolyRent(dTile, decision.level + 1, decision.isMono)}</strong>!</>
                      )}
                      {decision.kind === 'rent' && (
                        <>Bạn phải trả <strong className="text-rose-300">${decision.rent}</strong> tiền thuê{decision.isMono ? ' (×2 ĐỘC QUYỀN!)' : ''}. Có thể bật <strong className="text-cyan-300">🛡️ Khiên</strong> miễn phí hoặc thách đấu mua lại!</>
                      )}
                      {decision.kind === 'island_escape' && 'Chọn 1 trong 3 cách dưới đây để rời Đảo Đọc Sách và tiếp tục cuộc đua tỉ phú!'}
                    </p>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                      {decision.kind === 'buy' && (
                        <>
                          <button
                            type="button"
                            disabled={!decision.canAffordDiscount}
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              openChallenge({
                                kind: 'buy',
                                tile: d.tile,
                                preferredMode: d.tile.mode,
                                wasDouble: d.wasDouble,
                                onUnavailable: () => endCurrentTurn(d.wasDouble)
                              });
                            }}
                            className="monopoly-roll-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer disabled:opacity-35"
                          >
                            ✅ Giải 1 Câu & Mua (-${decision.discountedPrice})
                          </button>
                          <button
                            type="button"
                            disabled={!decision.canAffordFull}
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              const nextCash = stateRef.current.playerCash - d.price;
                              const nextOwn = { ...stateRef.current.ownership, [d.tile.id]: { owner: 'player', level: 0 } };
                              commitCash(nextCash, stateRef.current.aiCash);
                              stateRef.current.ownership = nextOwn;
                              setOwnership(nextOwn);
                              safeSfx(playMatchSound);
                              setBurstKey((k) => k + 1);
                              pushLog(`⚡ Mua nhanh ${d.tile.name} nguyên giá (-$${d.price})!`, 'gold');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble, { playerCash: nextCash, ownership: nextOwn }), 220);
                            }}
                            className="arena-btn-3d min-h-[44px] px-4 py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer disabled:opacity-35"
                          >
                            ⚡ Mua Nhanh (-${decision.price})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              turnPhaseRef.current = 'moving';
                              endCurrentTurn(d.wasDouble);
                            }}
                            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold cursor-pointer"
                          >
                            Bỏ qua
                          </button>
                        </>
                      )}

                      {decision.kind === 'upgrade' && (
                        <>
                          <button
                            type="button"
                            disabled={!decision.canAfford}
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              openChallenge({
                                kind: 'upgrade',
                                tile: d.tile,
                                preferredMode: d.tile.mode,
                                wasDouble: d.wasDouble,
                                onUnavailable: () => endCurrentTurn(d.wasDouble)
                              });
                            }}
                            className="monopoly-roll-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer disabled:opacity-35"
                          >
                            🏗️ Giải 1 Câu & Nâng Cấp (-${decision.cost})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              turnPhaseRef.current = 'moving';
                              endCurrentTurn(d.wasDouble);
                            }}
                            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold cursor-pointer"
                          >
                            Để sau
                          </button>
                        </>
                      )}

                      {decision.kind === 'rent' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              const nextP = stateRef.current.playerCash - d.rent;
                              const nextA = stateRef.current.aiCash + d.rent;
                              commitCash(nextP, nextA);
                              safeSfx(playMismatchSound);
                              pushLog(`💸 Trả tiền thuê -$${d.rent} cho ${rival.name} tại ${d.tile.name}.`, 'dmg');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble, { playerCash: nextP, aiCash: nextA }), 220);
                            }}
                            className="arena-btn-3d flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-xs sm:text-sm cursor-pointer"
                          >
                            💸 Trả thuê (-${decision.rent})
                          </button>
                          {items.shield > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const d = consumeDecision();
                                if (!d) return;
                                setItems((it) => ({ ...it, shield: Math.max(0, it.shield - 1) }));
                                safeSfx(playMatchSound);
                                setBurstKey((k) => k + 1);
                                pushLog(`🛡️ Dùng Khiên chặn 100% tiền thuê $${d.rent}!`, 'gold');
                                turnPhaseRef.current = 'moving';
                                schedule(() => endCurrentTurn(d.wasDouble), 220);
                              }}
                              className="arena-btn-3d min-h-[44px] px-4 py-2.5 rounded-2xl bg-cyan-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                            >
                              🛡️ Dùng Khiên (×{items.shield})
                            </button>
                          )}
                          {decision.canTakeover && (
                            <button
                              type="button"
                              onClick={() => {
                                const d = consumeDecision();
                                if (!d) return;
                                openChallenge({
                                  kind: 'takeover',
                                  tile: d.tile,
                                  preferredMode: d.tile.mode,
                                  extraTier: 1,
                                  wasDouble: d.wasDouble,
                                  meta: { takeoverPrice: d.takeoverPrice, rent: d.rent },
                                  onUnavailable: () => endCurrentTurn(d.wasDouble)
                                });
                              }}
                              className="arena-btn-3d min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                            >
                              ⚔️ Thâu Tóm (-${decision.takeoverPrice})
                            </button>
                          )}
                        </>
                      )}

                      {decision.kind === 'shrine' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              const nextP = stateRef.current.playerCash + 180;
                              commitCash(nextP, stateRef.current.aiCash);
                              safeSfx(playMatchSound);
                              setBurstKey((k) => k + 1);
                              pushLog(`💎 ${d.tile.name}: Nhận +$180 tiền mặt!`, 'gold');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble, { playerCash: nextP }), 200);
                            }}
                            className="monopoly-roll-btn flex-1 min-h-[44px] px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-300 to-orange-500 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            💰 Nhận +$180
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              setItems((it) => ({ ...it, magicDice: it.magicDice + 1 }));
                              safeSfx(playMatchSound);
                              pushLog(`💎 ${d.tile.name}: Nhận +1 ⚡ Xúc Xắc Ma Thuật!`, 'gold');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble), 200);
                            }}
                            className="arena-btn-3d flex-1 min-h-[44px] px-3 py-2 rounded-2xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            ⚡ +1 Ma Thuật
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              setItems((it) => ({ ...it, shield: it.shield + 1 }));
                              safeSfx(playMatchSound);
                              pushLog(`💎 ${d.tile.name}: Nhận +1 🛡️ Khiên!`, 'gold');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble), 200);
                            }}
                            className="arena-btn-3d min-h-[44px] px-3 py-2 rounded-2xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            🛡️ +1 Khiên
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              setItems((it) => ({ ...it, freePass: it.freePass + 1 }));
                              safeSfx(playMatchSound);
                              pushLog(`💎 ${d.tile.name}: Nhận +1 🎫 Thẻ VIP!`, 'gold');
                              turnPhaseRef.current = 'moving';
                              schedule(() => endCurrentTurn(d.wasDouble), 200);
                            }}
                            className="arena-btn-3d min-h-[44px] px-3 py-2 rounded-2xl bg-fuchsia-400 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            🎫 +1 VIP
                          </button>
                        </>
                      )}

                      {decision.kind === 'island_escape' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const d = consumeDecision();
                              if (!d) return;
                              openChallenge({
                                kind: 'island_escape',
                                tile: d.tile,
                                preferredMode: 'write_hanzi',
                                onUnavailable: () => {
                                  stateRef.current.playerInIsland = false;
                                  setPlayerInIsland(false);
                                  turnPhaseRef.current = 'idle';
                                }
                              });
                            }}
                            className="monopoly-roll-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                          >
                            ✍️ Giải 1 Câu (Miễn Phí)
                          </button>
                          {items.freePass > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!consumeDecision()) return;
                                setItems((it) => ({ ...it, freePass: Math.max(0, it.freePass - 1) }));
                                stateRef.current.playerInIsland = false;
                                setPlayerInIsland(false);
                                turnPhaseRef.current = 'idle';
                                safeSfx(playMatchSound);
                                pushLog('🎫 Dùng Thẻ VIP thoát Đảo Đọc Sách — tung ngay!', 'gold');
                              }}
                              className="arena-btn-3d min-h-[44px] px-4 py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                            >
                              🎫 Dùng Thẻ VIP (×{items.freePass})
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={playerCash < 100}
                            onClick={() => {
                              if (!consumeDecision()) return;
                              const nextP = stateRef.current.playerCash - 100;
                              const nextPool = stateRef.current.jackpotPool + 100;
                              commitCash(nextP, stateRef.current.aiCash);
                              stateRef.current.jackpotPool = nextPool;
                              setJackpotPool(nextPool);
                              stateRef.current.playerInIsland = false;
                              setPlayerInIsland(false);
                              turnPhaseRef.current = 'idle';
                              safeSfx(playClickSound);
                              pushLog('💸 Trả $100 rời Đảo Đọc Sách — tung ngay!', 'info');
                            }}
                            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-35"
                          >
                            Trả $100
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>,
          portalTarget || document.body
        )
      : null;

  return (
    <div className="arena-shell space-y-2.5 text-white">
      {eventPortal}

      <GameTopBar
        compact
        badge={
          isWorld120
            ? `4×30 Ô (120 QG) • ${currentRealm?.code || 'H1'} ${currentRealm?.short || ''} • VS ${rival.name}`
            : isGrand300
              ? `300 Ô • ${currentRealm?.code || 'V1'} ${currentRealm?.short || ''} • VS ${rival.name}`
              : `CỜ TỈ PHÚ 3D • VS ${rival.name}`
        }
        badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/45"
        title={
          isWorld120
            ? 'Cờ Tỉ Phú Thế Giới 4 Hàng × 30 Ô (120 Quốc Gia)'
            : isGrand300
              ? 'Đại Hành Trình Cờ Tỉ Phú 300 Ô 3D'
              : 'Cờ Tỉ Phú Vũ Trụ Song Ngữ'
        }
        subtitle={`Vị trí #${playerPos}/${boardLen - 1} • Mục tiêu: $${rival.targetWealth.toLocaleString()} • 2 Quận Độc Quyền • Kho: ${totalUniqueSeen.toLocaleString()}/${BANK_TARGET_PER_MODE.toLocaleString()}`}
        objective={
          turnOwner === 'player'
            ? playerInIsland
              ? '🌀 Bạn đang ở Đảo Đọc Sách — bấm nút Tung để giải thoát!'
              : latestLog || 'Lượt của BẠN! Bấm TUNG XÚC XẮC hoặc nhấn Space.'
            : `${rival.emoji} ${rival.name} đang đi lượt...`
        }
        accentGrad="from-amber-950 via-pink-950 to-indigo-950"
        stats={[
          { label: 'Lượt', value: `${turnNum}/${rival.maxTurns}`, tone: 'border-indigo-400/40 text-indigo-200' },
          { label: 'Bạn', value: `$${playerWealth.toLocaleString()}`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: rival.name, value: `$${aiWealth.toLocaleString()}`, tone: 'border-rose-400/40 text-rose-200' },
          { label: 'Jackpot', value: `$${jackpotPool.toLocaleString()}`, tone: 'border-amber-400/40 text-amber-300' }
        ]}
        rules={MONOPOLY_RULES}
        level100={{
          gameId: 'monopoly',
          level: gameLevel,
          onSelectLevel: (lv) => setGameLevel(lv)
        }}
        shortcuts={[
          { key: 'Space', label: 'Tung' },
          { key: '3', label: '3D/2D' }
        ]}
        onClose={handleSafeExit}
        rightExtra={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setFastMode((v) => !v); }}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer ${
                fastMode ? 'bg-amber-400 text-slate-950 border-white' : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
              title="Bật/tắt tốc độ đi nhanh ×2"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{fastMode ? '×2' : '×1'}</span>
            </button>
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setFocusBoardMode((v) => !v); }}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer ${
                focusBoardMode ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
              title="Thu gọn bảng phụ để chỉ xem Bàn Cờ siêu to chi tiết"
            >
              {focusBoardMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{focusBoardMode ? 'Hiện Bảng Phụ' : 'Phóng To Bàn Cờ'}</span>
            </button>
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setIs3DBoard((v) => !v); }}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer ${
                is3DBoard ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>{is3DBoard ? '3D' : '2D'}</span>
            </button>
          </div>
        }
      />

      {/* REAL-TIME ONLINE PVP TURN, BOARD SYNC & INTERACTIVE CHOICE BAR */}
      <CoPlayLiveActionBar
        gameId="monopoly"
        modeBadge={isOnlinePvp ? '⚔️ PVP ONLINE THEO LƯỢT THẬT' : '🤖 ĐANG ĐẤU VỚI BOT'}
        statusText={
          isOnlinePvp
            ? turnOwner === 'player'
              ? `🟢 ĐẾN LƯỢT BẠN TUNG XÚC XẮC! Đối thủ: ${onlineOpponent?.avatar || '🐼'} ${onlineOpponent?.name}`
              : `⏳ ĐANG CHỜ ${onlineOpponent?.avatar || '🐼'} ${onlineOpponent?.name} tung xúc xắc & ra quyết định...`
            : onlineOpponent
              ? `Có ${onlineOpponent.name} trong phòng — bấm bật PvP Online để đấu trực tiếp!`
              : 'Mời bạn vào phòng để biến Cờ Tỉ Phú thành đấu PvP theo lượt thật!'
        }
        liveBanner={onlineBanner}
        quickActions={[
          ...(onlineOpponent
            ? [
                {
                  id: 'toggle_pvp',
                  emoji: isOnlinePvp ? '🌐' : '🤖',
                  label: isOnlinePvp ? `Đang Đấu Với ${onlineOpponent.name}` : `Bật Đấu Với ${onlineOpponent.name}`,
                  tone: isOnlinePvp
                    ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                    : 'bg-amber-400 text-slate-950 border-amber-200',
                  onClick: () => setOnlinePvpMode((v) => !v)
                },
                {
                  id: 'sync_board',
                  emoji: '🔄',
                  label: 'Đồng Bộ Bàn Cờ',
                  onClick: () => {
                    broadcastMonopolyState({ nextTurnForReceiver: turnOwner === 'ai' });
                    coStudyRoom?.sendCoPlayGameAction('monopoly', 'sync_request', {}, { summary: 'đồng bộ lại trạng thái bàn cờ Cờ Tỉ Phú', emoji: '🔄' });
                    setOnlineBanner('🔄 Đã đồng bộ bàn cờ, tiền mặt & ô đất giữa 2 máy!');
                  }
                },
                {
                  id: 'gift_cash',
                  emoji: '🎁',
                  label: 'Tặng +$100',
                  tone: 'bg-pink-500/25 hover:bg-pink-500/40 border-pink-300/50 text-pink-100',
                  onClick: () => {
                    if (playerCash < 100) return;
                    const nextP = playerCash - 100;
                    const nextA = aiCash + 100;
                    commitCash(nextP, nextA);
                    coStudyRoom?.sendCoPlayGameAction('monopoly', 'gift_cash', { amount: 100 }, { summary: 'tặng $100 cổ vũ!', emoji: '🎁' });
                    pushLog(`🎁 Bạn vừa tặng +$100 cho ${rival.name}!`, 'gold');
                  }
                }
              ]
            : [])
        ]}
        choiceProposal={{
          title: 'Lựa chọn Cờ Tỉ Phú 3D cùng nhau:',
          subtitle: 'Chọn bản đồ hoặc ván mới để cả 2 máy đồng bộ ngay!',
          options: [
            { id: 'world4x30', emoji: '🌍', label: 'Chơi 4×30 Thế Giới (120 QG)', action: { kind: 'launch_game', gameId: 'monopoly' } },
            { id: 'rematch', emoji: '🎲', label: 'Khai Cuộc Ván Mới Ngay', action: { kind: 'launch_game', gameId: 'monopoly' } },
            { id: 'dino', emoji: '🦖', label: 'Đổi Sang Đua Khủng Long', action: { kind: 'launch_game', gameId: 'dino_runner' } },
            { id: 'tower', emoji: '🏰', label: 'Đổi Sang Phá Tháp Co-op', action: { kind: 'launch_game', gameId: 'tower' } }
          ]
        }}
      />

      {/* Mobile-only Upcoming 6-Tile Glance Ribbon */}
      <div className="md:hidden mobile-scroll-strip gap-1.5 pb-0.5">
        {upcomingTiles.map(({ offset, tile }) => {
          const own = ownership[tile.id];
          const isObs = tile.type === 'obstacle' || tile.type === 'portal';
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => { setSelectedTileId(tile.id); setDeckPreview(null); }}
              className={`shrink-0 w-[90px] rounded-2xl border p-1.5 text-left cursor-pointer ${
                offset === 0 ? 'bg-cyan-500/25 border-cyan-300' :
                isObs ? 'bg-rose-950/80 border-rose-400/55' :
                own?.owner === 'player' ? 'bg-emerald-950/75 border-emerald-400/55' :
                own?.owner === 'ai' ? 'bg-pink-950/75 border-pink-400/55' :
                'bg-slate-900/95 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between text-[9px] font-black">
                <span className={offset === 0 ? 'text-cyan-200' : 'text-slate-400'}>{offset === 0 ? 'ĐANG ĐỨNG' : `+${offset} ô`}</span>
                {tile.country ? <CountryMiniFlag country={tile.country} className="w-4 h-2.5 rounded-[2px]" /> : <span>{tile.emoji}</span>}
              </div>
              <div className="text-[10.5px] font-black text-white truncate mt-0.5">{tile.short}</div>
              <div className="text-[9px] text-amber-200 truncate">
                {tile.type === 'property' ? (own ? `${own.owner === 'player' ? 'Bạn' : rival.emoji} Lv${own.level}` : `$${tile.price}`) : isObs ? 'Chướng ngại' : 'Đặc biệt'}
              </div>
            </button>
          );
        })}
      </div>

      {/* 4x30 / 300-Tile Sector Navigator & Atlas View Switcher */}
      {isSegmented30 && (
        <div className="arena-panel rounded-2xl px-2.5 py-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {[
              ...(isWorld120 ? [{ id: 'matrix', label: '⬜ Bàn Cờ Vuông 120 Ô' }] : []),
              { id: 'board', label: isWorld120 ? '🎲 Phóng To Hàng 3D' : '🎲 Bàn Vùng 3D' },
              { id: 'atlas', label: isWorld120 ? '🗺️ Atlas 120 QG' : '🗺️ Atlas 300 Ô' },
              { id: 'list', label: isWorld120 ? '📖 120 Quốc Gia' : '📖 Danh Mục 300 Ô' }
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => { safeSfx(playClickSound); setViewTab(tb.id); }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                  viewTab === tb.id
                    ? 'bg-gradient-to-r from-amber-300 to-pink-500 text-slate-950 border-white'
                    : 'bg-slate-950/75 text-slate-200 border-white/15 hover:bg-white/10'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {sectorList.map((rm) => {
              const isViewing = activeRealmIdx === rm.index && (viewTab === 'board' || viewTab === 'matrix');
              const hasP = Math.floor(playerPos / REALM_SIZE) === rm.index;
              const hasA = Math.floor(aiPos / REALM_SIZE) === rm.index;
              return (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => {
                    safeSfx(playClickSound);
                    setActiveRealmIdx(rm.index);
                    setSelectedTileId(rm.startId);
                    if (!isWorld120 || viewTab === 'atlas' || viewTab === 'list') setViewTab('board');
                  }}
                  title={`${rm.code}: ${rm.name} (#${rm.startId}–#${rm.endId})`}
                  className={`relative shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-xl border text-[10px] font-black cursor-pointer ${
                    isViewing
                      ? `bg-gradient-to-r ${rm.grad} text-slate-950 border-white`
                      : hasP
                        ? 'bg-cyan-950/85 border-cyan-300/65 text-cyan-100 hover:bg-white/10'
                        : 'bg-slate-950/80 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span>{rm.emoji}</span>
                  <span>{rm.code}</span>
                  <span className="hidden 2xl:inline">{rm.short}</span>
                  {(hasP || hasA) && (
                    <span className="inline-flex items-center gap-0.5">
                      {hasP && <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 border border-slate-950" />}
                      {hasA && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 border border-slate-950" />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Focus-Mode Ultra-Compact Floating Status Ribbon when Side Console is collapsed */}
      {focusBoardMode && (
        <div className="arena-panel-accent rounded-2xl px-3 py-2 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-black">
            <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 border border-cyan-300/45 text-cyan-200">
              {petEvo.emoji} Bạn: ${playerWealth.toLocaleString()} <span className="text-[10px] opacity-80">({playerDistricts}/2 Q)</span>
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-300/45 text-rose-200">
              {rival.emoji} AI: ${aiWealth.toLocaleString()}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-amber-200">
              <span>🛡️×{items.shield}</span>
              <span>⚡×{items.magicDice}</span>
              <span>🎫×{items.freePass}</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {isWorld120 && viewTab === 'matrix' && [100, 135, 170].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => { safeSfx(playClickSound); setBoardZoomPct(pct); }}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer ${
                  boardZoomPct === pct ? 'bg-amber-400 text-slate-950 border-white' : 'bg-slate-950 text-slate-300 border-white/15'
                }`}
              >
                {pct}%
              </button>
            ))}
            <button
              type="button"
              onClick={() => { safeSfx(playClickSound); setFocusBoardMode(false); setBoardZoomPct(100); }}
              className="px-2.5 py-1 rounded-xl bg-emerald-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Mở Bảng Phụ
            </button>
          </div>
        </div>
      )}

      {/* Main Split Arena: Closed Square 31x31 World Board / 3D Tabletop / Atlas (left) + Collapsible 2D Console (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3.5 items-start">
        {/* LEFT COLUMN */}
        {isWorld120 && viewTab === 'matrix' ? (
          <div className={`${focusBoardMode ? 'lg:col-span-12' : 'lg:col-span-9 xl:col-span-9'} space-y-2 w-full`}>
            <div className={`monopoly-board-scene flex flex-col items-center ${is3DBoard ? 'pt-0.5 pb-2 sm:pb-3' : 'py-0.5'}`}>
              {/* Quick 4-Edge Header + Zoom + Collapse Controls */}
              <div className="w-full max-w-[min(1080px,calc(100vw-32px))] mb-1.5 px-1 flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-black">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-amber-200 inline-flex items-center gap-1">
                    ⬜ Bàn Cờ Vuông 4×30 (120 QG)
                  </span>
                  {!focusBoardMode && [100, 135, 170].map((pct) => (
                    <button
                      key={`z_${pct}`}
                      type="button"
                      onClick={() => { safeSfx(playClickSound); setBoardZoomPct(pct); }}
                      className={`px-1.5 py-0.5 rounded-md border cursor-pointer ${
                        boardZoomPct === pct ? 'bg-amber-400 text-slate-950 border-white' : 'bg-slate-950/80 text-slate-300 border-white/15'
                      }`}
                    >
                      🔍 {pct}%
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 flex-wrap">
                  {[
                    { code: '⬆️ H1 Á', idx: 0, start: 0 },
                    { code: '➡️ H2 Âu', idx: 1, start: 30 },
                    { code: '⬇️ H3 Mỹ–Úc', idx: 2, start: 60 },
                    { code: '⬅️ H4 Phi', idx: 3, start: 90 }
                  ].map((e) => (
                    <button
                      key={e.code}
                      type="button"
                      onClick={() => { safeSfx(playClickSound); setActiveRealmIdx(e.idx); setSelectedTileId(e.start); setDeckPreview(null); }}
                      className={`px-2 py-0.5 rounded-lg border cursor-pointer ${
                        activeRealmIdx === e.idx ? 'bg-amber-400 text-slate-950 border-white' : 'bg-slate-950/80 text-slate-300 border-white/15 hover:text-white'
                      }`}
                    >
                      {e.code}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => { safeSfx(playClickSound); setFocusBoardMode((v) => !v); }}
                    className={`px-2 py-0.5 rounded-lg border cursor-pointer ${
                      focusBoardMode ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-400 hover:text-slate-950'
                    }`}
                  >
                    {focusBoardMode ? '◧ Thu Bảng Phụ' : '⛶ Toàn Màn Hình'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { safeSfx(playClickSound); setViewTab('board'); }}
                    className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 cursor-pointer"
                  >
                    🎲 Zoom Hàng #{activeRealmIdx + 1}
                  </button>
                </div>
              </div>

              {/* Zoomable Scroll Wrapper around Closed 31x31 Square Board */}
              <div className="w-full flex justify-center overflow-auto pb-1">
                <div
                  style={{
                    ...(currentRealm ? { borderColor: currentRealm.frameBorder } : {}),
                    width:
                      boardZoomPct === 170
                        ? '1480px'
                        : boardZoomPct === 135
                          ? '1160px'
                          : focusBoardMode
                            ? 'min(1040px, calc(100vw - 36px))'
                            : 'min(960px, calc(100dvh - 135px))'
                  }}
                  className={`relative monopoly-board-frame monopoly-grid-31x31 rounded-[18px] sm:rounded-[26px] p-1 sm:p-1.5 gap-[1.5px] sm:gap-[2.5px] shrink-0 min-w-[325px] ${
                    is3DBoard && boardZoomPct === 100 ? 'monopoly-board-tilted' : ''
                  }`}
                >
                <CelebrationBurst burstKey={burstKey} />

                {/* 120 PERIMETER TILES ARRANGED AS A CLOSED SQUARE */}
                {boardTiles.map((tile) => {
                  const own = ownership[tile.id];
                  const dist = tile.district ? boardDistricts[tile.district] : null;
                  const isCornerCorner = tile.id % 30 === 0;
                  const isObs = tile.type === 'obstacle';
                  const isSel = selectedTileId === tile.id && !deckPreview;
                  const isMagicTarget = magicTargetTileId === tile.id;
                  const hasP = playerPos === tile.id;
                  const hasA = aiPos === tile.id;

                  let tileBg = 'bg-slate-900/95 border-indigo-200/25';
                  if (isCornerCorner) tileBg = 'bg-gradient-to-br from-amber-700 via-pink-900 to-indigo-950 border-amber-300/85';
                  else if (isObs) tileBg = 'bg-gradient-to-br from-rose-950 to-red-900 border-rose-400/75';
                  else if (tile.type === 'station') tileBg = 'bg-sky-950 border-sky-300/70';
                  else if (tile.type === 'shrine') tileBg = 'bg-emerald-950 border-emerald-300/70';
                  else if (tile.type === 'chance') tileBg = 'bg-fuchsia-950 border-fuchsia-400/70';
                  else if (tile.type === 'chest') tileBg = 'bg-amber-950 border-amber-400/70';
                  else if (tile.type === 'park') tileBg = 'bg-gradient-to-br from-amber-800 to-pink-900 border-amber-300/80';
                  else if (tile.type === 'portal') tileBg = 'bg-violet-950 border-fuchsia-300/75';
                  else if (tile.type === 'island') tileBg = 'bg-sky-900 border-cyan-300/75';
                  else if (own?.owner === 'player') tileBg = 'bg-cyan-900/95 border-cyan-300 ring-1 ring-cyan-300/70';
                  else if (own?.owner === 'ai') tileBg = 'bg-rose-900/95 border-rose-400 ring-1 ring-rose-400/70';

                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onMouseEnter={() => {
                        if (hoverTileTimerRef.current) clearTimeout(hoverTileTimerRef.current);
                        hoverTileTimerRef.current = setTimeout(() => {
                          setSelectedTileId(tile.id);
                        }, 45);
                      }}
                      onClick={() => {
                        if (hoverTileTimerRef.current) clearTimeout(hoverTileTimerRef.current);
                        setSelectedTileId(tile.id);
                        setDeckPreview(null);
                        setActiveRealmIdx(tile.rowIdx);
                      }}
                      style={{ gridRow: tile.sqR + 1, gridColumn: tile.sqC + 1, contain: 'layout style' }}
                      title={`#${tile.id} ${tile.country} (${tile.capital}) — ${tile.specialty}`}
                      className={`monopoly-tile relative rounded-[3px] sm:rounded-[5px] border overflow-visible flex flex-col items-center justify-center p-[1px] cursor-pointer ${tileBg} ${
                        isMagicTarget
                          ? 'ring-2 ring-cyan-300 border-white z-20'
                          : isSel
                            ? 'ring-2 ring-amber-300 border-amber-200 z-20 scale-110'
                            : ''
                      }`}
                    >
                      {/* District ribbon at top edge */}
                      {dist && (
                        <span className={`w-full h-[2px] sm:h-[3px] rounded-xs bg-gradient-to-r ${dist.bar} mb-[1px] shrink-0`} />
                      )}

                      {/* Flag for property nations; crisp symbol for corners/events */}
                      {isCornerCorner ? (
                        <span className="text-[9px] sm:text-[13px] leading-none">{tile.id === 0 ? '🏁' : tile.rowIdx === 1 ? '🏰' : tile.rowIdx === 2 ? '🗽' : '🦁'}</span>
                      ) : tile.type === 'property' ? (
                        <CountryMiniFlag country={tile.country} className="w-[88%] h-[56%] rounded-[1.5px]" />
                      ) : (
                        <span className="text-[8px] sm:text-[11px] leading-none">{tile.emoji}</span>
                      )}

                      {/* Extra micro label revealed cleanly when enlarged / zoomed */}
                      {boardZoomPct >= 135 && (
                        <span className="text-[6.5px] font-black text-white/95 truncate w-full leading-none mt-[1px]">
                          {tile.short}
                        </span>
                      )}

                      {/* House level micro pip */}
                      {own?.level > 0 && (
                        <span className="pointer-events-none absolute -bottom-1 right-0 text-[6px] sm:text-[8px] leading-none font-black bg-amber-400 text-slate-950 rounded px-0.5 border border-white">
                          {own.level}
                        </span>
                      )}

                      {/* Live Player & AI Tokens */}
                      {(hasP || hasA) && (
                        <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 flex items-center z-30">
                          {hasP && (
                            <span
                              key={`sq_p_${playerHopKey}`}
                              className="monopoly-pawn-token monopoly-pawn-hop w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-cyan-400 to-sky-200 border border-white flex items-center justify-center text-[8px] sm:text-[10px] shadow"
                            >
                              {petEvo.emoji}
                            </span>
                          )}
                          {hasA && (
                            <span
                              key={`sq_a_${aiHopKey}`}
                              className={`monopoly-pawn-token monopoly-pawn-hop w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-rose-500 to-amber-300 border border-white flex items-center justify-center text-[8px] sm:text-[10px] shadow ${hasP ? '-ml-1.5' : ''}`}
                            >
                              {rival.emoji}
                            </span>
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* CENTER 29x29 HOLLOW COURTYARD INSIDE THE CLOSED SQUARE */}
                <div
                  style={{ gridRow: '2 / 31', gridColumn: '2 / 31' }}
                  className="monopoly-courtyard m-1 sm:m-2 rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 flex flex-col justify-between gap-1.5 relative overflow-y-auto"
                >
                  {/* Courtyard Top Row: Round Info & Jackpot */}
                  <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-[9px] sm:text-[10.5px] font-black text-amber-200">
                      <span>🎡 Jackpot: ${jackpotPool}</span>
                      <span className="hidden sm:inline text-slate-300">• Vòng {playerLaps + 1}</span>
                    </div>
                    <div className={`px-2 py-0.5 rounded-full border text-[9px] sm:text-[10.5px] font-black ${
                      turnOwner === 'player'
                        ? 'bg-cyan-500/20 border-cyan-300/55 text-cyan-100'
                        : 'bg-rose-500/20 border-rose-300/55 text-rose-100'
                    }`}>
                      {turnOwner === 'player' ? `✨ Lượt ${pet.name} (Ô #${playerPos})` : `${rival.emoji} Lượt ${rival.name} (Ô #${aiPos})`}
                    </div>
                  </div>

                  {/* Courtyard Centerpiece: 3D Dice Tray (left) + Selected Country Spotlight (right) */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center my-auto">
                    {/* Dice Tray & Roll */}
                    <div className="sm:col-span-5 flex flex-col items-center justify-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canRoll}
                        onClick={() => handleRollDice(null)}
                        className="monopoly-dice-tray monopoly-dice-tray-interactive rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col items-center gap-1 cursor-pointer disabled:cursor-default w-full max-w-[195px]"
                      >
                        <div className="flex items-center justify-center gap-2.5 pointer-events-none">
                          <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={32} className="sm:hidden" />
                          <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={32} className="sm:hidden" />
                          <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={44} className="hidden sm:inline-block" />
                          <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={44} className="hidden sm:inline-block" />
                        </div>
                        <div className="text-[9px] sm:text-[10px] font-black text-amber-200 pointer-events-none truncate max-w-full">
                          {isRolling
                            ? '✨ Đang lắc...'
                            : lastRollMeta
                              ? `${lastRollMeta.who === 'player' ? 'Bạn' : rival.emoji}: ${lastRollMeta.d1}+${lastRollMeta.d2}=${lastRollMeta.d1 + lastRollMeta.d2}`
                              : 'Bấm tung xúc xắc!'}
                        </div>
                      </button>

                      <button
                        type="button"
                        data-sparkle-click
                        disabled={!canRoll}
                        onClick={() => handleRollDice(null)}
                        className="monopoly-roll-btn w-full max-w-[195px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-amber-300 via-pink-500 to-cyan-400 text-slate-950 font-black text-[10.5px] sm:text-xs cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <Dices className="w-3.5 h-3.5 shrink-0" />
                        <span>{rollLabel}</span>
                      </button>

                      <div className="hidden sm:flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => { safeSfx(playClickSound); setDeckPreview((p) => (p === 'chance' ? null : 'chance')); }}
                          className="px-2 py-0.5 rounded-lg bg-fuchsia-500/20 border border-fuchsia-300/45 text-[9.5px] font-black text-fuchsia-200 cursor-pointer hover:bg-fuchsia-500/35"
                        >
                          🃏 12 Cơ Hội
                        </button>
                        <button
                          type="button"
                          onClick={() => { safeSfx(playClickSound); setDeckPreview((p) => (p === 'chest' ? null : 'chest')); }}
                          className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-300/45 text-[9.5px] font-black text-amber-200 cursor-pointer hover:bg-amber-500/35"
                        >
                          🎁 12 Khí Vận
                        </button>
                      </div>
                    </div>

                    {/* Live Inspected Nation Dossier inside Courtyard */}
                    <div className="hidden sm:flex sm:col-span-7 flex-col justify-between rounded-2xl bg-slate-950/85 border border-emerald-400/35 p-2.5 space-y-1.5 text-left">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CountryMiniFlag country={inspectedTile.country} className="w-10 h-6.5 rounded-md" />
                          <div className="min-w-0">
                            <div className="text-[9px] font-black text-emerald-300 truncate">
                              Ô #{inspectedTile.id}/119 • {inspectedTile.continent}
                            </div>
                            <h4 className="text-sm font-black text-white truncate">
                              {inspectedTile.country || inspectedTile.name}
                            </h4>
                            <div className="text-[10px] font-bold text-amber-200 truncate">
                              🏛️ {inspectedTile.capital} • 🗣️ {inspectedTile.language}
                            </div>
                          </div>
                        </div>
                        {inspectedTile.type === 'property' && (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200 shrink-0">
                            ${inspectedTile.price}
                          </span>
                        )}
                      </div>

                      <p className="text-[10.5px] text-slate-200 leading-snug line-clamp-2">
                        ✨ {inspectedTile.specialty || inspectedTile.desc}
                      </p>

                      {inspectedTile.en && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[9.5px]">
                          <button
                            type="button"
                            onClick={() => safeSfx(() => speakEnglishInstant(inspectedTile.en))}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold cursor-pointer hover:bg-sky-500/35"
                          >
                            <Volume2 className="w-3 h-3" /> {inspectedTile.en}
                          </button>
                          {inspectedTile.zh && (
                            <button
                              type="button"
                              onClick={() => safeSfx(() => speakChineseWord(inspectedTile.zh))}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold cursor-pointer hover:bg-rose-500/35"
                            >
                              <Volume2 className="w-3 h-3" /> {inspectedTile.zh} ({inspectedTile.pinyin})
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Courtyard Bottom Strip: Enlarged Magnifier for Current & Next 5 Countries */}
                  <div className="hidden md:grid grid-cols-6 gap-1 pt-1 border-t border-white/10 shrink-0">
                    {upcomingTiles.map(({ offset, tile }) => {
                      const own = ownership[tile.id];
                      const isSel = selectedTileId === tile.id;
                      return (
                        <button
                          key={`loupe_${tile.id}`}
                          type="button"
                          onClick={() => { setSelectedTileId(tile.id); setDeckPreview(null); setActiveRealmIdx(tile.rowIdx); }}
                          className={`rounded-lg border p-1 text-left cursor-pointer transition bg-slate-950/80 hover:bg-white/10 ${
                            offset === 0
                              ? 'border-cyan-300 ring-1 ring-cyan-300/60'
                              : isSel
                                ? 'border-amber-300'
                                : 'border-white/12'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[8px] font-black">
                            <span className={offset === 0 ? 'text-cyan-300' : 'text-slate-400'}>
                              {offset === 0 ? '📍 ĐỨNG' : `+${offset}`}
                            </span>
                            <CountryMiniFlag country={tile.country} className="w-4 h-2.5 rounded-[2px]" />
                          </div>
                          <div className="text-[9px] font-black text-white truncate mt-0.5">
                            {tile.country || tile.short}
                          </div>
                          <div className="text-[7.5px] font-bold text-amber-200 truncate">
                            {tile.type === 'property' ? (own ? `Lv${own.level}` : `$${tile.price}`) : `#${tile.id}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                </div>
              </div>
            </div>
          </div>
        ) : isSegmented30 && viewTab !== 'board' ? (
          <div className="lg:col-span-7 xl:col-span-7 2xl:col-span-8">
            <MonopolyGrandAtlasView
              viewMode={viewTab}
              tiles={boardTiles}
              realms={sectorList}
              districts={boardDistricts}
              ownership={ownership}
              playerPos={playerPos}
              aiPos={aiPos}
              selectedTileId={selectedTileId}
              petEmoji={petEvo.emoji}
              rival={rival}
              modeLabels={modeLabelsForLang}
              onSelectTile={(id) => {
                setSelectedTileId(id);
                setDeckPreview(null);
              }}
              onJumpToRealm={(idx) => {
                setActiveRealmIdx(idx);
                setViewTab('board');
              }}
            />
          </div>
        ) : (
        <div className={`lg:col-span-7 xl:col-span-7 2xl:col-span-8 monopoly-board-scene flex justify-center ${is3DBoard ? 'pt-0.5 pb-4 sm:pb-5' : 'py-0.5'}`}>
          <div
            style={currentRealm ? { borderColor: currentRealm.frameBorder } : undefined}
            className={`relative monopoly-board-frame rounded-[22px] sm:rounded-[28px] p-1 sm:p-2 ${isSegmented30 ? 'monopoly-grid-9x8 max-w-[min(635px,calc((100dvh-250px)*1.125))]' : 'monopoly-grid-8x8 max-w-[min(575px,calc(100dvh-215px))]'} gap-[2px] sm:gap-[4px] w-full sm:min-w-[340px] ${
              is3DBoard ? 'monopoly-board-tilted' : ''
            }`}
          >
            <CelebrationBurst burstKey={burstKey} />

            {/* Perimeter Tiles (30 for active World/300 sector OR 28 for Classic) */}
            {visibleBoardTiles.map((tile) => {
              const own = ownership[tile.id];
              const dist = tile.district ? boardDistricts[tile.district] : null;
              const isCorner = isSegmented30
                ? [0, 8, 15, 23].includes(tile.localIdx)
                : tile.id % 7 === 0;
              const cornerMeta = isCorner ? getCornerBadge(tile, jackpotPool) : null;
              const isObs = tile.type === 'obstacle';
              const isSelected = selectedTileId === tile.id && !deckPreview;
              const isMagicTarget = magicTargetTileId === tile.id;
              const isMono = Boolean(own && tile.district && hasBoardDistrictMonopoly(ownership, own.owner, tile.district, boardDistricts));
              const hasP = playerPos === tile.id;
              const hasA = aiPos === tile.id;

              let tileBg = 'bg-slate-900/95 border-indigo-200/20';
              if (cornerMeta) tileBg = `bg-gradient-to-br ${cornerMeta.cls} monopoly-tile-corner`;
              else if (isObs) tileBg = 'bg-gradient-to-br from-rose-950 via-red-950/90 to-orange-950 border-rose-400/65';
              else if (tile.type === 'station') tileBg = 'bg-gradient-to-br from-sky-900 via-blue-950 to-slate-900 border-sky-300/65';
              else if (tile.type === 'shrine') tileBg = 'bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-900 border-emerald-300/65';
              else if (tile.type === 'chance') tileBg = 'bg-gradient-to-br from-fuchsia-950 via-purple-950 to-slate-900 border-fuchsia-400/60';
              else if (tile.type === 'chest') tileBg = 'bg-gradient-to-br from-amber-950 via-orange-950 to-slate-900 border-amber-400/60';
              else if (own?.owner === 'player') tileBg = 'bg-gradient-to-b from-cyan-900/95 to-slate-950 border-cyan-300';
              else if (own?.owner === 'ai') tileBg = 'bg-gradient-to-b from-rose-900/95 to-slate-950 border-rose-400';

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => { setSelectedTileId(tile.id); setDeckPreview(null); }}
                  style={{ gridRow: tile.r + 1, gridColumn: tile.c + 1 }}
                  className={`monopoly-tile relative rounded-lg sm:rounded-xl border overflow-visible flex flex-col items-center justify-between p-[2px] sm:p-[3px] text-center cursor-pointer ${tileBg} ${
                    isMagicTarget
                      ? 'ring-2 ring-cyan-300 border-white z-20'
                      : isSelected
                        ? 'ring-2 ring-amber-300 z-10'
                        : ''
                  }`}
                  title={`#${tile.id} ${tile.name}${tile.en ? ` • ${tile.en} / ${tile.zh}` : ''}`}
                >
                  {/* District color header ribbon */}
                  {dist && (
                    <div className={`w-full h-[4px] sm:h-[6px] rounded-[3px] bg-gradient-to-r ${dist.bar} shrink-0 relative`}>
                      {own && (
                        <span
                          className={`absolute -top-[1px] right-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full border border-white ${
                            own.owner === 'player' ? 'bg-cyan-300' : 'bg-rose-400'
                          }`}
                        />
                      )}
                    </div>
                  )}

                  {/* Corner directional arrow */}
                  {cornerMeta && (
                    <span className="hidden sm:block absolute top-0.5 right-1 text-[8px] font-black opacity-75 leading-none pointer-events-none">
                      {cornerMeta.top}
                    </span>
                  )}

                  {/* Monopoly ×2 crown micro-badge */}
                  {isMono && (
                    <span className="pointer-events-none absolute -top-1.5 -left-1 px-1 rounded bg-amber-400 text-slate-950 text-[6.5px] sm:text-[7.5px] font-black leading-tight border border-white shadow">
                      ×2
                    </span>
                  )}

                  {/* Magic dice target pin */}
                  {isMagicTarget && (
                    <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 px-1 rounded-full bg-cyan-300 text-slate-950 text-[8px] font-black border border-white shadow z-30">
                      +{hoverMagicStep}
                    </span>
                  )}

                  <span className={`${isCorner ? 'text-xs sm:text-lg' : 'text-[11px] sm:text-[15px]'} leading-none mt-auto select-none`}>
                    {tile.emoji}
                  </span>

                  <span className="hidden sm:block text-[7.5px] xl:text-[8px] font-black text-white leading-tight truncate w-full px-0.5">
                    {isCorner ? tile.name.split(' ')[0] : tile.short}
                  </span>

                  <span className="text-[6px] sm:text-[7.5px] font-extrabold leading-none text-amber-200 mb-auto truncate max-w-full">
                    {cornerMeta
                      ? cornerMeta.sub
                      : tile.type === 'property'
                        ? own?.level > 0
                          ? LEVEL_ICONS[own.level]
                          : own
                            ? own.owner === 'player' ? '★ Bạn' : rival.emoji
                            : `$${tile.price}`
                        : isObs
                          ? '⚠️ ẢI'
                          : tile.type === 'station'
                            ? '+30 ô'
                            : tile.type === 'shrine'
                              ? 'Quà VIP'
                              : tile.type === 'chance'
                                ? 'Cơ Hội'
                                : 'Khí Vận'}
                  </span>

                  {/* 3D Upright Pawn Tokens (overflow-visible so tokens pop cleanly above the tile) */}
                  {(hasP || hasA) && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-0.5 z-20">
                      {hasP && (
                        <span
                          key={`p_${playerHopKey}`}
                          className={`monopoly-pawn-token ${playerHopKey > 0 ? 'monopoly-pawn-hop' : ''} w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-600 border-2 border-white flex items-center justify-center text-[9px] sm:text-xs ${
                            hasA ? '-translate-x-0.5 -translate-y-0.5' : ''
                          }`}
                        >
                          {petEvo.emoji}
                        </span>
                      )}
                      {hasA && (
                        <span
                          key={`a_${aiHopKey}`}
                          className={`monopoly-pawn-token ${aiHopKey > 0 ? 'monopoly-pawn-hop' : ''} w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-rose-300 via-pink-500 to-amber-500 border-2 border-white flex items-center justify-center text-[9px] sm:text-xs ${
                            hasP ? 'translate-x-0.5 translate-y-0.5' : ''
                          }`}
                        >
                          {rival.emoji}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}

            {/* DELUXE INNER COURTYARD (7×6 for 300-tile realms, 6×6 for Classic 28) */}
            <div
              style={{ gridRow: '2 / 8', gridColumn: isSegmented30 ? '2 / 9' : '2 / 8' }}
              className="monopoly-courtyard relative rounded-2xl sm:rounded-3xl p-1.5 sm:p-3 flex flex-col items-center justify-between text-center overflow-hidden"
            >
              {/* Decorative inline SVG cosmic compass rose & orbital rings */}
              <svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
              >
                <circle cx="120" cy="120" r="98" fill="none" stroke="#f9a8d4" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="120" cy="120" r="72" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 5" />
                <circle cx="120" cy="120" r="46" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
                <polygon points="120,18 126,114 222,120 126,126 120,222 114,126 18,120 114,114" fill="none" stroke="#fde68a" strokeWidth="0.8" />
                <text x="120" y="13" textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="900">✦</text>
                <text x="228" y="123" textAnchor="middle" fill="#f9a8d4" fontSize="9" fontWeight="900">✦</text>
                <text x="120" y="235" textAnchor="middle" fill="#fde047" fontSize="9" fontWeight="900">✦</text>
                <text x="12" y="123" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="900">✦</text>
              </svg>

              {/* Top Row: Angled Chance Deck Stack + Golden Jackpot Vault + Goal Chip */}
              <div className="relative z-10 w-full flex items-start justify-between gap-1 px-0.5 sm:px-1">
                <button
                  type="button"
                  onClick={() => { safeSfx(playClickSound); setDeckPreview((p) => (p === 'chance' ? null : 'chance')); }}
                  className="monopoly-deck-chance hidden sm:flex flex-col items-center justify-center w-14 h-16 rounded-xl px-1 cursor-pointer shrink-0"
                  title="Xem 6 lá bài Cơ Hội"
                >
                  <span className="text-lg leading-none">🃏</span>
                  <span className="text-[7px] font-black text-amber-200 uppercase tracking-wider mt-0.5 leading-none">Cơ Hội</span>
                  <span className="text-[6.5px] font-bold text-white/80">{isSegmented30 ? '12 lá' : '6 lá'}</span>
                </button>

                <div className="mx-auto flex flex-col items-center gap-0.5">
                  <div className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-amber-500/30 via-yellow-400/25 to-pink-500/30 border border-amber-300/65 text-[8.5px] sm:text-[11px] font-black text-amber-200 shadow">
                    <Crown className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-300" />
                    <span>QUỸ: ${jackpotPool.toLocaleString()}</span>
                  </div>
                  <div className="hidden sm:block text-[10px] font-black bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent tracking-wide">
                    {currentRealm ? `${currentRealm.code} ${currentRealm.emoji} ${currentRealm.name.toUpperCase()}` : 'CỜ TỈ PHÚ VŨ TRỤ 3D'}
                  </div>
                </div>

                <div className="hidden sm:flex flex-col items-end text-[8.5px] font-black text-slate-300 leading-tight w-14 shrink-0">
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/75 border border-cyan-400/30 text-cyan-200">
                    Vòng {playerLaps + 1}
                  </span>
                  <span className="mt-1 text-[8px] text-amber-200/90">
                    {correctCount}/{solvedCount} ✓
                  </span>
                </div>
              </div>

              {/* Centerpiece: Cushioned Velvet 3D Dice Tray + Lifted Roll Button */}
              <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 sm:gap-2 my-auto">
                <button
                  type="button"
                  disabled={!canRoll}
                  onClick={() => handleRollDice(null)}
                  className="monopoly-dice-tray monopoly-dice-tray-interactive rounded-2xl sm:rounded-3xl px-3.5 py-2 sm:px-6 sm:py-3.5 flex flex-col items-center gap-1 cursor-pointer disabled:cursor-default"
                  aria-label="Bấm vào khay xúc xắc để tung"
                >
                  <div className="flex items-center justify-center gap-2.5 sm:gap-5 pointer-events-none">
                    <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={36} className="sm:hidden" />
                    <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={36} className="sm:hidden" />
                    <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={52} className="hidden sm:inline-block" />
                    <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={52} className="hidden sm:inline-block" />
                  </div>
                  <div className="text-[8.5px] sm:text-[10.5px] font-black text-amber-200/95 tracking-wide pointer-events-none">
                    {isRolling
                      ? '✨ Đang lắc xúc xắc...'
                      : lastRollMeta
                        ? `${lastRollMeta.who === 'player' ? 'Bạn' : rival.emoji}: ${lastRollMeta.d1} + ${lastRollMeta.d2} = ${lastRollMeta.d1 + lastRollMeta.d2}${lastRollMeta.wasDouble ? ' ⚡ĐÔI!' : ''}`
                        : `Tổng mẫu: ${dice[0] + dice[1]} • Bấm tung!`}
                  </div>
                </button>

                <button
                  type="button"
                  data-sparkle-click
                  disabled={!canRoll}
                  onClick={() => handleRollDice(null)}
                  className="monopoly-roll-btn inline-flex items-center justify-center gap-1.5 px-3 sm:px-6 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-300 via-pink-500 to-cyan-400 text-slate-950 font-black text-[10px] sm:text-xs xl:text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Dices className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>{rollLabel}</span>
                </button>
              </div>

              {/* Bottom Row: Turn Pill + Angled Chest Deck Stack */}
              <div className="relative z-10 w-full flex items-end justify-between gap-1 px-0.5 sm:px-1">
                <div className="hidden sm:flex flex-col items-start text-[8px] font-bold text-slate-300 w-16 shrink-0 leading-tight">
                  <span className="text-emerald-300 font-black">{currentRealm ? `#${currentRealm.startId}–#${currentRealm.endId}` : 'GO →'}</span>
                  <span className="text-slate-400">{isWorld120 ? '120 QG (4×30)' : isGrand300 ? '300 ô tròn' : '28 ô tròn'}</span>
                </div>

                <div className={`mx-auto px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border text-[8px] sm:text-[10px] font-black truncate max-w-[85%] sm:max-w-[64%] ${
                  turnOwner === 'player'
                    ? 'bg-cyan-500/20 border-cyan-300/55 text-cyan-100'
                    : 'bg-rose-500/20 border-rose-300/55 text-rose-100'
                }`}>
                  {turnOwner === 'player' ? `✨ Lượt ${pet.name} (Ô #${playerPos})` : `${rival.emoji} Lượt ${rival.name} (Ô #${aiPos})`}
                </div>

                <button
                  type="button"
                  onClick={() => { safeSfx(playClickSound); setDeckPreview((p) => (p === 'chest' ? null : 'chest')); }}
                  className="monopoly-deck-chest hidden sm:flex flex-col items-center justify-center w-14 h-16 rounded-xl px-1 cursor-pointer shrink-0"
                  title="Xem bộ Rương Khí Vận"
                >
                  <span className="text-lg leading-none">🎁</span>
                  <span className="text-[7px] font-black text-slate-950 uppercase tracking-wider mt-0.5 leading-none">Khí Vận</span>
                  <span className="text-[6.5px] font-black text-slate-900/80">{isSegmented30 ? '12 rương' : '6 rương'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* RIGHT: ROCK-SOLID FLAT 2D CONTROL CONSOLE (hidden when Focus Board Mode is active!) */}
        {!focusBoardMode && (
        <div className={`${isWorld120 && viewTab === 'matrix' ? 'lg:col-span-3 xl:col-span-3' : 'lg:col-span-5 xl:col-span-5 2xl:col-span-4'} space-y-2.5`}>
          {/* 1. Side-by-Side Player & AI Wealth Duel Cards */}
          <div className="grid grid-cols-2 gap-2">
            <div className={`relative arena-panel rounded-2xl p-2.5 border ${
              turnOwner === 'player' ? 'border-cyan-300 ring-1 ring-cyan-300/65' : 'border-cyan-400/25'
            } space-y-1.5`}>
              {playerDelta && (
                <span
                  key={playerDelta.key}
                  className={`monopoly-delta-pop pointer-events-none absolute -top-2.5 right-2 px-2 py-0.5 rounded-full text-[10px] font-black border shadow z-20 ${
                    playerDelta.amount >= 0
                      ? 'bg-emerald-400 text-slate-950 border-white'
                      : 'bg-rose-500 text-white border-rose-200'
                  }`}
                >
                  {playerDelta.amount >= 0 ? `+$${playerDelta.amount}` : `-$${Math.abs(playerDelta.amount)}`}
                </span>
              )}
              <div className="flex items-center gap-2 min-w-0">
                <KawaiiPetAvatar stage={petEvo.stage} accessory={pet.equippedAccessory} mood={petMood} size={34} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-black text-white truncate">{pet.name}</span>
                    {turnOwner === 'player' && <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 shrink-0" />}
                  </div>
                  <div className="text-[10px] text-emerald-300 font-bold truncate">Mặt: ${playerCash.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-sm font-black text-cyan-300">${playerWealth.toLocaleString()}</span>
                <span className="text-[9px] text-slate-400 font-bold">{playerDistricts}/2 quận • {playerLandmarks}/3🏰</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, Math.max(2, Math.round((playerWealth / rival.targetWealth) * 100)))}%` }}
                />
              </div>
            </div>

            <div className={`relative arena-panel rounded-2xl p-2.5 border ${
              turnOwner === 'ai' ? 'border-rose-300 ring-1 ring-rose-300/65' : 'border-rose-400/25'
            } space-y-1.5`}>
              {aiDelta && (
                <span
                  key={aiDelta.key}
                  className={`monopoly-delta-pop pointer-events-none absolute -top-2.5 right-2 px-2 py-0.5 rounded-full text-[10px] font-black border shadow z-20 ${
                    aiDelta.amount >= 0
                      ? 'bg-emerald-400 text-slate-950 border-white'
                      : 'bg-rose-500 text-white border-rose-200'
                  }`}
                >
                  {aiDelta.amount >= 0 ? `+$${aiDelta.amount}` : `-$${Math.abs(aiDelta.amount)}`}
                </span>
              )}
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-8 h-8 rounded-xl bg-gradient-to-br ${rival.grad} flex items-center justify-center text-lg shrink-0 border border-white/25`}>
                  {rival.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-black text-white truncate">{rival.name}</span>
                    {turnOwner === 'ai' && <span className="w-1.5 h-1.5 rounded-full bg-rose-300 shrink-0" />}
                  </div>
                  <div className="text-[10px] text-amber-200 font-bold truncate">Mặt: ${aiCash.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-sm font-black text-rose-300">${aiWealth.toLocaleString()}</span>
                <span className="text-[9px] text-slate-400 font-bold">{aiDistricts}/2 quận • {countOwnedProps(ownership, 'ai')} ô</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400 transition-all"
                  style={{ width: `${Math.min(100, Math.max(2, Math.round((aiWealth / rival.targetWealth) * 100)))}%` }}
                />
              </div>
            </div>
          </div>

          {/* 2. Primary Flat-2D Action & Tactical Item Deck (ALWAYS clickable!) */}
          <div className="arena-panel-accent rounded-2xl p-2.5 sm:p-3 space-y-2">
            <button
              type="button"
              data-sparkle-click
              disabled={!canRoll}
              onClick={() => handleRollDice(null)}
              className="monopoly-roll-btn w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-300 via-pink-500 to-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Dices className="w-5 h-5 shrink-0" />
              <span>{rollLabel}</span>
              {canRoll && <kbd className="hidden sm:inline-flex arena-kbd ml-1">Space</kbd>}
            </button>

            <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-black">
              <button
                type="button"
                disabled={!canRoll || items.magicDice <= 0 || playerInIsland}
                onClick={() => {
                  safeSfx(playClickSound);
                  setMagicDiceOpen((v) => !v);
                  setHoverMagicStep(null);
                }}
                className={`px-2 py-1.5 rounded-xl border flex items-center justify-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  magicDiceOpen
                    ? 'bg-cyan-400 text-slate-950 border-white'
                    : 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/45 text-cyan-100'
                }`}
                title="Chọn chính xác 2–12 bước đi"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Ma Thuật ×{items.magicDice}</span>
              </button>
              <div
                className="px-2 py-1.5 rounded-xl border bg-emerald-500/15 border-emerald-400/40 text-emerald-200 flex items-center justify-center gap-1"
                title="Khiên: tự đỡ phạt chướng ngại hoặc bấm chặn 100% tiền thuê"
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Khiên ×{items.shield}</span>
              </div>
              <div
                className="px-2 py-1.5 rounded-xl border bg-amber-500/15 border-amber-400/40 text-amber-200 flex items-center justify-center gap-1"
                title="Thẻ VIP: thoát Đảo Đọc Sách miễn phí"
              >
                <Ticket className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">VIP ×{items.freePass}</span>
              </div>
            </div>

            {/* Flat-2D Magic Dice Exact-Step Picker with Live Board Preview */}
            {magicDiceOpen && canRoll && !playerInIsland && (
              <div className="arena-pop-once rounded-xl bg-slate-950/90 border border-cyan-300/60 p-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-black text-cyan-200">
                  <span>🎯 Chọn chính xác số bước (2–12):</span>
                  <button
                    type="button"
                    onClick={() => { setMagicDiceOpen(false); setHoverMagicStep(null); }}
                    className="text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Đóng chọn bước"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-6 gap-1">
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onMouseEnter={() => setHoverMagicStep(n)}
                      onFocus={() => setHoverMagicStep(n)}
                      onMouseLeave={() => setHoverMagicStep(null)}
                      onClick={() => handleRollDice(n)}
                      className="min-h-[30px] rounded-lg bg-cyan-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      +{n}
                    </button>
                  ))}
                </div>
                {magicTargetTile && (
                  <div className="text-[10.5px] font-bold text-amber-200 bg-white/5 rounded-lg px-2 py-1 truncate">
                    Đích đến: {magicTargetTile.emoji} <strong className="text-white">{magicTargetTile.name}</strong> (Ô #{magicTargetTile.id})
                    {magicTargetTile.type === 'property' ? ` • $${magicTargetTile.price}` : ''}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. District Monopoly Mini-Map Tracker */}
          <div className="arena-panel rounded-2xl p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-300">
              <span>{currentRealm ? `8 Quận ${currentRealm.code} (${currentRealm.short})` : 'Bản Đồ 8 Quận Độc Quyền (×2)'}</span>
              <span className="text-[9.5px] text-cyan-300">● Bạn &nbsp; <span className="text-rose-400">● {rival.name.split(' ')[0]}</span></span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {visibleDistrictList.map((dist) => {
                const pMono = hasBoardDistrictMonopoly(ownership, 'player', dist.id, boardDistricts);
                const aMono = hasBoardDistrictMonopoly(ownership, 'ai', dist.id, boardDistricts);
                return (
                  <button
                    key={dist.id}
                    type="button"
                    onClick={() => { setSelectedTileId(dist.tiles[0]); setDeckPreview(null); }}
                    className={`rounded-xl border overflow-hidden text-left p-1.5 bg-slate-950/80 hover:bg-white/10 cursor-pointer ${
                      pMono ? 'border-cyan-300' : aMono ? 'border-rose-400' : 'border-white/10'
                    }`}
                    title={`Quận ${dist.name}: ${dist.tiles.map((id) => boardTiles[id]?.name).join(' + ')}`}
                  >
                    <div className={`h-1.5 w-full rounded-sm bg-gradient-to-r ${dist.bar}`} />
                    <div className="flex items-center justify-between gap-1 mt-1">
                      <span className="text-[8.5px] font-black text-slate-200 truncate">{dist.name}</span>
                      {(pMono || aMono) && <span className="text-[7.5px] font-black text-amber-300 shrink-0">×2</span>}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {dist.tiles.map((tId) => {
                        const o = ownership[tId];
                        return (
                          <span
                            key={tId}
                            className={`w-2.5 h-2.5 rounded-full border ${
                              o?.owner === 'player'
                                ? 'bg-cyan-300 border-white'
                                : o?.owner === 'ai'
                                  ? 'bg-rose-400 border-white'
                                  : 'bg-white/10 border-white/25'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Tile Inspector OR Card Deck Preview */}
          <div className="arena-panel rounded-2xl overflow-hidden border border-white/15">
            {deckPreview ? (
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{deckPreview === 'chance' ? `🃏 ${deckCards.length} Lá Thẻ Cơ Hội` : `🎁 ${deckCards.length} Rương Khí Vận`}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeckPreview(null)}
                    className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1 max-h-[125px] overflow-y-auto pr-1 text-[10.5px]">
                  {deckCards.map((c) => (
                    <div key={c.id} className="rounded-lg bg-white/5 border border-white/10 px-2 py-1 flex items-start gap-1.5">
                      <span className="shrink-0">{c.emoji}</span>
                      <div className="min-w-0">
                        <span className="font-black text-white">{c.title}: </span>
                        <span className="text-slate-300">{c.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {inspectedDist && <div className={`h-1.5 w-full bg-gradient-to-r ${inspectedDist.bar}`} />}
                <div className="p-2.5 sm:p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {inspectedTile.country ? (
                        <CountryMiniFlag country={inspectedTile.country} className="w-8 h-5 rounded-sm" />
                      ) : (
                        <span className="text-xl shrink-0">{inspectedTile.emoji}</span>
                      )}
                      <div className="min-w-0">
                        <div className="text-[9.5px] font-black text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> Ô #{inspectedTile.id} {inspectedDist ? `• Quận ${inspectedDist.name}` : ''}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-white truncate">
                          {inspectedTile.name}
                          {inspectedTile.city ? <span className="text-[10px] font-bold text-slate-400"> • {inspectedTile.city}</span> : null}
                        </div>
                        {inspectedTile.en && (
                          <div className="text-[10px] text-cyan-200 font-bold truncate">
                            🇬🇧 {inspectedTile.en} {inspectedTile.zh ? `• 🇨🇳 ${inspectedTile.zh} (${inspectedTile.pinyin})` : ''}
                          </div>
                        )}
                      </div>
                    </div>
                    {inspectedTile.mode && (
                      <span className="px-2 py-0.5 rounded-md bg-white/10 text-[9px] font-black text-cyan-200 shrink-0">
                        {modeLabelsForLang[inspectedTile.mode]}
                      </span>
                    )}
                  </div>

                  {inspectedTile.country && (
                    <div className="rounded-xl bg-slate-950/75 border border-emerald-400/25 p-2 space-y-1 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-bold text-emerald-200">
                        <span className="inline-flex items-center gap-1.5">
                          <CountryMiniFlag country={inspectedTile.country} className="w-4 h-3 rounded-[2px]" />
                          {inspectedTile.country}
                        </span>
                        {inspectedTile.capital && <span className="text-amber-200">🏛️ Thủ đô: {inspectedTile.capital}</span>}
                        {inspectedTile.language && <span className="text-cyan-200">🗣️ {inspectedTile.language}</span>}
                      </div>
                      {inspectedTile.specialty && (
                        <p className="text-slate-200 leading-snug">✨ {inspectedTile.specialty}</p>
                      )}
                    </div>
                  )}

                  {inspectedTile.type === 'property' ? (
                    <div className="space-y-1.5 text-[10.5px]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300 inline-flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> Giá: <strong className="text-amber-300">${inspectedTile.price}</strong>
                          <span className="text-slate-400">• Xây: ${inspectedTile.buildCost}</span>
                        </span>
                        <span className={`font-black ${inspectedOwn?.owner === 'ai' ? 'text-rose-300' : 'text-cyan-200'}`}>
                          {inspectedOwn
                            ? `${inspectedOwn.owner === 'player' ? 'Bạn' : rival.emoji} • Lv${inspectedOwn.level}${inspectedIsMono ? ' ×2' : ''}`
                            : 'Chưa có chủ'}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 text-center text-[9.5px]">
                        {[0, 1, 2, 3].map((lv) => (
                          <div
                            key={lv}
                            className={`rounded-lg py-1 border ${
                              inspectedOwn?.level === lv
                                ? 'bg-amber-400/25 border-amber-300 text-amber-100 font-black'
                                : 'bg-white/5 border-white/10 text-slate-300'
                            }`}
                          >
                            <div>{lv === 0 ? 'Đất' : LEVEL_ICONS[lv]}</div>
                            <div className="font-black">${computeMonopolyRent(inspectedTile, lv, inspectedIsMono)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10.5px] text-slate-200 leading-relaxed flex items-start gap-1.5">
                      {inspectedTile.type === 'obstacle' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />}
                      <span>{inspectedTile.desc}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* 5. Compact Live Chronicle Log */}
          <div className="arena-panel rounded-2xl p-2.5 sm:p-3 space-y-1.5">
            <div className="text-[10px] font-black tracking-wider text-amber-300 uppercase flex items-center justify-between pb-1 border-b border-white/10">
              <span className="inline-flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5" />
                Nhật Ký Tỉ Phú ({correctCount}/{solvedCount} đúng)
              </span>
              <span className="text-[9px] text-slate-400">Vòng {playerLaps + 1}</span>
            </div>
            <div className="space-y-1 max-h-[115px] overflow-y-auto pr-1 text-[10.5px]">
              {logs.map((l) => {
                const cls =
                  l.tone === 'gold' ? 'bg-amber-500/15 border-amber-400/35 text-amber-100' :
                  l.tone === 'dmg' ? 'bg-rose-500/15 border-rose-400/35 text-rose-100' :
                  l.tone === 'ai' ? 'bg-fuchsia-500/10 border-fuchsia-400/30 text-fuchsia-100' :
                  'bg-white/5 border-white/10 text-slate-200';
                return (
                  <div key={l.id} className={`rounded-lg border px-2 py-1 leading-snug ${cls}`}>
                    <span className="text-[9px] font-black opacity-65 mr-1">L{l.turn}</span>
                    {l.text}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Mobile Sticky 1-Thumb Roll Bar */}
      <div className="lg:hidden sticky bottom-2 z-30 space-y-1.5">
        {magicDiceOpen && canRoll && !playerInIsland && (
          <div className="arena-pop-once arena-panel-accent rounded-2xl p-2 border border-cyan-300/70 shadow-2xl space-y-1">
            <div className="text-[10px] font-black text-cyan-200 px-0.5">🎯 Chọn chính xác 2–12 bước:</div>
            <div className="grid grid-cols-6 gap-1">
              {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleRollDice(n)}
                  className="min-h-[30px] rounded-lg bg-cyan-400 active:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  +{n}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="arena-panel-accent rounded-2xl p-2 flex items-center gap-2 border border-amber-300/60 shadow-2xl">
          <button
            type="button"
            disabled={!canRoll || items.magicDice <= 0 || playerInIsland}
            onClick={() => {
              safeSfx(playClickSound);
              setMagicDiceOpen((v) => !v);
            }}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-black cursor-pointer disabled:opacity-35 shrink-0 ${
              magicDiceOpen ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100'
            }`}
          >
            ⚡ ×{items.magicDice}
          </button>
          <button
            type="button"
            data-sparkle-click
            disabled={!canRoll}
            onClick={() => handleRollDice(null)}
            className="monopoly-roll-btn flex-1 min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-amber-300 via-pink-500 to-cyan-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <Dices className="w-4 h-4 shrink-0" />
            <span>{rollLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
