import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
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
  AlertTriangle
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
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
  hasMonopolyDistrict,
  computeMonopolyRent,
  computeMonopolyNetWorth,
  getNextMonopolyExercise,
  getPetEvolution
} from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playEmotePopSound
} from '../../utils/gameAudio.js';

const START_CASH = 1500;
const BOARD_LEN = MONOPOLY_BOARD_TILES.length; // 28
const LEVEL_LABELS = ['Đất trống', '🏠 Nhà Cute', '🏨 Biệt Thự', '🏰 Kỳ Quan 3D'];
const LEVEL_ICONS = ['', '🏠', '🏨', '🏰'];

const MODE_LABELS = {
  mcq: '🎯 Trắc Nghiệm',
  scramble: '🧩 Sắp Xếp Câu',
  translate: '🌐 Dịch Câu',
  write_hanzi: '✍️ Viết 米字格',
  vi_to_build: '⚡ Việt → Anh/Trung',
  image_guess: '🖼️ Đoán Hình 3D'
};

const MONOPOLY_RULES = [
  {
    title: 'Kho 3,000 bài tập không trùng',
    detail: 'Mỗi ô đất, chướng ngại, cổng dịch chuyển & đảo đọc sách rút 1 câu riêng biệt từ kho 3,000 bài song ngữ (500 câu × 6 dạng).'
  },
  {
    title: '4 Chướng ngại & 2 bộ thẻ',
    detail: '🌩️ Bão Sấm (ô 4), 🕸️ Đầm Lầy (ô 11), 🐉 Rồng Gác (ô 18), ☄️ Thiên Thạch (ô 25). Giải đúng nhận thưởng lớn; sai nộp phạt vào Quỹ Jackpot 🎡!'
  },
  {
    title: 'Điều kiện chiến thắng',
    detail: 'Đạt mục tiêu Tổng Tài Sản, sở hữu 2 Quận Độc Quyền (đủ 2 ô cùng màu ×2 tiền thuê), xây 3 🏰 Kỳ Quan Lv3, làm đối thủ phá sản hoặc giàu nhất khi hết lượt!'
  }
];

function countDistricts(ownership, ownerId) {
  return Object.keys(MONOPOLY_DISTRICTS).filter((dId) => hasMonopolyDistrict(ownership, ownerId, dId)).length;
}

function countLandmarks(ownership, ownerId) {
  return Object.values(ownership).filter((o) => o?.owner === ownerId && (o.level || 0) >= 3).length;
}

function countOwnedProps(ownership, ownerId) {
  return Object.values(ownership).filter((o) => o?.owner === ownerId).length;
}

export default function MonopolyArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const pet = arenaState?.pet || { name: 'Bông Sao', xp: 0, equippedAccessory: 'none' };
  const petEvo = getPetEvolution(pet.xp || 0);
  const persistedSeen = arenaState?.seenByMode?.monopoly || [];

  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing' | 'finished'
  const [rival, setRival] = useState(MONOPOLY_RIVALS[0]);
  const [is3DBoard, setIs3DBoard] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 900 : true));
  const [turnOwner, setTurnOwner] = useState('player'); // 'player' | 'ai'
  const [turnNum, setTurnNum] = useState(1);
  const [doublesChain, setDoublesChain] = useState(0);

  const [playerPos, setPlayerPos] = useState(0);
  const [aiPos, setAiPos] = useState(0);
  const [playerCash, setPlayerCash] = useState(START_CASH);
  const [aiCash, setAiCash] = useState(START_CASH);
  const [playerLaps, setPlayerLaps] = useState(0);
  const [playerSkip, setPlayerSkip] = useState(0); // 0=normal, >0 jailed/stuck
  const [playerInIsland, setPlayerInIsland] = useState(false);
  const [aiSkip, setAiSkip] = useState(0);

  const [items, setItems] = useState({ shield: 1, magicDice: 1, freePass: 1 });
  const [magicDiceOpen, setMagicDiceOpen] = useState(false);
  const [ownership, setOwnership] = useState({}); // { [tileId]: { owner: 'player'|'ai', level: 0..3 } }
  const [jackpotPool, setJackpotPool] = useState(250);

  const [dice, setDice] = useState([3, 5]);
  const [diceRollKey, setDiceRollKey] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [selectedTileId, setSelectedTileId] = useState(1);

  const [activeChallenge, setActiveChallenge] = useState(null); // { kind, tile, exercise, meta }
  const [decision, setDecision] = useState(null); // { kind, tile, rent, price, canAfford, ... }
  const [drawnCard, setDrawnCard] = useState(null); // { card, forWho }

  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [salt, setSalt] = useState(() => Date.now());
  const [burstKey, setBurstKey] = useState(0);
  const [petMood, setPetMood] = useState('happy');
  const [winInfo, setWinInfo] = useState(null);
  const [reported, setReported] = useState(false);
  const [logs, setLogs] = useState([]);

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

  // Refs for fresh values inside async AI / hop callbacks
  const stateRef = useRef({});
  stateRef.current = {
    phase, rival, turnOwner, turnNum, doublesChain,
    playerPos, aiPos, playerCash, aiCash, playerLaps,
    playerSkip, playerInIsland, aiSkip, items, ownership,
    jackpotPool, sessionSeenIds, solvedCount, correctCount, salt, reported
  };

  const pushLog = useCallback((text, tone = 'info') => {
    setLogs((prev) => [{ id: Date.now() + Math.random(), text, tone }, ...prev].slice(0, 12));
  }, []);

  const playerWealth = useMemo(() => computeMonopolyNetWorth(playerCash, ownership, 'player'), [playerCash, ownership]);
  const aiWealth = useMemo(() => computeMonopolyNetWorth(aiCash, ownership, 'ai'), [aiCash, ownership]);
  const playerDistricts = useMemo(() => countDistricts(ownership, 'player'), [ownership]);
  const aiDistricts = useMemo(() => countDistricts(ownership, 'ai'), [ownership]);
  const playerLandmarks = useMemo(() => countLandmarks(ownership, 'player'), [ownership]);
  const totalUniqueSeen = useMemo(
    () => new Set([...persistedSeen, ...sessionSeenIds]).size,
    [persistedSeen, sessionSeenIds]
  );

  const drawExerciseForTile = useCallback(
    (preferredMode, extraTier = 0) => {
      const s = stateRef.current;
      const effTier = Math.min(8, Math.max(1, tier + extraTier));
      const nextSalt = s.salt + 43;
      setSalt(nextSalt);
      const ex = getNextMonopolyExercise({
        preferredMode: preferredMode || 'mcq',
        langFilter,
        tier: effTier,
        seenIds: [...persistedSeen, ...s.sessionSeenIds],
        sessionSalt: nextSalt
      });
      setSessionSeenIds((prev) => (prev.includes(ex.exerciseId) ? prev : [...prev, ex.exerciseId]));
      return ex;
    },
    [tier, langFilter, persistedSeen]
  );

  const finalizeMatch = useCallback(
    (won, reason, overridePlayerCash, overrideAiCash, overrideOwn) => {
      const s = stateRef.current;
      if (s.reported || s.phase === 'finished') return;
      clearAllTimers();
      setReported(true);
      setIsMoving(false);
      setActiveChallenge(null);
      setDecision(null);
      setDrawnCard(null);
      setPhase('finished');

      const finalPCash = overridePlayerCash ?? s.playerCash;
      const finalACash = overrideAiCash ?? s.aiCash;
      const finalOwn = overrideOwn ?? s.ownership;
      const pW = computeMonopolyNetWorth(finalPCash, finalOwn, 'player');
      const aW = computeMonopolyNetWorth(finalACash, finalOwn, 'ai');
      const pLm = countLandmarks(finalOwn, 'player');
      const rivalBonus = s.rival.id === 'dragon' ? 140 : s.rival.id === 'fox' ? 95 : 65;
      const bonusCoins = Math.round(Math.max(0, pW) / 45) + (won ? rivalBonus : 25);

      if (won) {
        playVictorySound();
        setBurstKey((k) => k + 1);
        setPetMood('proud');
      } else {
        playMismatchSound();
        setPetMood('thinking');
      }

      const saved = recordArenaSessionResult({
        mode: 'monopoly',
        gameId: 'monopoly',
        tier,
        solved: s.solvedCount,
        correct: s.correctCount,
        sessionBestStreak: Math.min(s.correctCount, 12),
        exerciseIds: s.sessionSeenIds,
        bonusCoins,
        monopolyWon: won,
        monopolyWealth: pW,
        monopolyLaps: s.playerLaps,
        monopolyLandmarks: pLm
      });
      onStateUpdated?.(saved);
      setWinInfo({ won, reason, pW, aW, pLm, saved, bonusCoins });
    },
    [clearAllTimers, tier, onStateUpdated]
  );

  const checkWinOrBankrupt = useCallback(
    (pCash, aCash, own, nextTurnNum) => {
      const s = stateRef.current;
      const pW = computeMonopolyNetWorth(pCash, own, 'player');
      const aW = computeMonopolyNetWorth(aCash, own, 'ai');
      if (aCash < 0) { finalizeMatch(true, `${s.rival.name} đã phá sản!`, pCash, aCash, own); return true; }
      if (pCash < 0) { finalizeMatch(false, 'Bạn đã cạn tiền mặt!', pCash, aCash, own); return true; }
      if (pW >= s.rival.targetWealth) { finalizeMatch(true, `Bạn chạm mốc tài sản $${s.rival.targetWealth.toLocaleString()}!`, pCash, aCash, own); return true; }
      if (aW >= s.rival.targetWealth) { finalizeMatch(false, `${s.rival.name} chạm mốc $${s.rival.targetWealth.toLocaleString()} trước!`, pCash, aCash, own); return true; }
      if (countDistricts(own, 'player') >= 2) { finalizeMatch(true, 'Bạn hoàn thành 2 Quận Độc Quyền màu!', pCash, aCash, own); return true; }
      if (countDistricts(own, 'ai') >= 2) { finalizeMatch(false, `${s.rival.name} hoàn thành 2 Quận Độc Quyền!`, pCash, aCash, own); return true; }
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
    (grantExtraPlayerTurn = false) => {
      const s = stateRef.current;
      if (s.phase !== 'playing') return;
      if (checkWinOrBankrupt(s.playerCash, s.aiCash, s.ownership)) return;

      if (s.turnOwner === 'player' && grantExtraPlayerTurn && s.doublesChain < 2) {
        setDoublesChain((c) => c + 1);
        pushLog('⚡ Tung đôi! Bạn được thưởng thêm 1 lượt tung!', 'gold');
        setTurnOwner('player');
        return;
      }

      if (s.turnOwner === 'player') {
        setDoublesChain(0);
        setTurnOwner('ai');
      } else {
        const nextT = s.turnNum + 1;
        if (checkWinOrBankrupt(s.playerCash, s.aiCash, s.ownership, nextT)) return;
        setTurnNum(nextT);
        setTurnOwner('player');
        if (s.playerSkip > 0) {
          setPlayerSkip((k) => Math.max(0, k - 1));
          pushLog('🕸️ Bạn đang gỡ bẫy Đầm Lầy — bỏ qua lượt này!', 'dmg');
          schedule(() => setTurnOwner('ai'), 900);
        }
      }
    },
    [checkWinOrBankrupt, pushLog, schedule]
  );

  const animateSteps = useCallback(
    (who, fromPos, stepCount, onArrived) => {
      setIsMoving(true);
      const dir = stepCount >= 0 ? 1 : -1;
      const total = Math.abs(stepCount);
      if (total === 0) {
        setIsMoving(false);
        onArrived(fromPos, false);
        return;
      }
      let cur = fromPos;
      let crossedGo = false;
      for (let i = 1; i <= total; i += 1) {
        schedule(() => {
          cur = (cur + dir + BOARD_LEN) % BOARD_LEN;
          if (dir > 0 && cur === 0) crossedGo = true;
          playClickSound();
          if (who === 'player') {
            setPlayerPos(cur);
            setSelectedTileId(cur);
          } else {
            setAiPos(cur);
          }
          if (i === total) {
            setIsMoving(false);
            onArrived(cur, crossedGo);
          }
        }, i * 125);
      }
    },
    [schedule]
  );

  const applyCardEffect = useCallback(
    (card, forWho, wasDouble) => {
      const s = stateRef.current;
      let pCash = s.playerCash;
      let aCash = s.aiCash;
      let own = { ...s.ownership };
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
        if (isP) { setPlayerPos(0); setPlayerLaps((l) => l + 1); pCash += card.cash; }
        else { setAiPos(0); aCash += card.cash; }
      } else if (card.effect === 'shield') {
        if (isP) { pCash += card.cash; setItems((it) => ({ ...it, shield: it.shield + 1 })); }
        else aCash += card.cash;
      } else if (card.effect === 'pass') {
        if (isP) { pCash += card.cash; setItems((it) => ({ ...it, freePass: it.freePass + 1 })); }
        else aCash += card.cash;
      } else if (card.effect === 'push_rival') {
        if (isP) {
          pCash += card.cash;
          setAiPos((p) => (p - 3 + BOARD_LEN) % BOARD_LEN);
        } else {
          aCash += card.cash;
          setPlayerPos((p) => (p - 3 + BOARD_LEN) % BOARD_LEN);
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
          pushLog(`🏗️ ${actorName} nâng miễn phí ${MONOPOLY_BOARD_TILES[targetId]?.name}!`, 'gold');
        } else {
          if (isP) pCash += card.cash; else aCash += card.cash;
        }
      } else if (card.effect === 'repair') {
        const levels = Object.values(own).filter((o) => o?.owner === (isP ? 'player' : 'ai')).reduce((sum, o) => sum + (o.level || 0), 0);
        const cost = levels * Math.abs(card.cash);
        if (isP) pCash -= cost; else aCash -= cost;
        pool += cost;
      }

      setPlayerCash(pCash);
      setAiCash(aCash);
      setOwnership(own);
      setJackpotPool(pool);
      setDrawnCard(null);
      if (isP && (card.cash || 0) >= 120) {
        playMatchSound();
        setBurstKey((k) => k + 1);
      }
      pushLog(`${card.emoji} ${actorName} rút "${card.title}": ${card.text}`, (card.cash || 0) < 0 ? 'dmg' : 'gold');
      if (!checkWinOrBankrupt(pCash, aCash, own)) {
        schedule(() => endCurrentTurn(Boolean(isP && wasDouble)), 250);
      }
    },
    [checkWinOrBankrupt, endCurrentTurn, pushLog, schedule]
  );

  const resolvePlayerLanding = useCallback(
    (tileId, crossedGo, wasDouble) => {
      const s = stateRef.current;
      const tile = MONOPOLY_BOARD_TILES[tileId];
      if (!tile) return;

      let pCash = s.playerCash;
      if (crossedGo) {
        pCash += 200;
        setPlayerCash(pCash);
        setPlayerLaps((l) => l + 1);
        playMatchSound();
        setBurstKey((k) => k + 1);
        pushLog('🏁 Bạn đi qua Xuất Phát (GO): +$200!', 'gold');
      }

      if (tile.type === 'go') {
        const nextCash = pCash + 100;
        setPlayerCash(nextCash);
        setItems((it) => ({ ...it, shield: it.shield + 1 }));
        playVictorySound();
        setBurstKey((k) => k + 1);
        setPetMood('excited');
        pushLog('🏁 Dừng chính xác tại GO! Thưởng thêm +$100 & +1 🛡️ Khiên!', 'gold');
        schedule(() => endCurrentTurn(wasDouble), 400);
        return;
      }

      if (tile.type === 'island') {
        pushLog('🌀 Bạn ghé thăm Đảo Đọc Sách miễn phí!', 'info');
        schedule(() => endCurrentTurn(wasDouble), 350);
        return;
      }

      if (tile.type === 'park') {
        const winAmt = Math.max(150, s.jackpotPool);
        setPlayerCash(pCash + winAmt);
        setJackpotPool(200);
        playVictorySound();
        setBurstKey((k) => k + 1);
        setPetMood('excited');
        pushLog(`🎡 JACKPOT! Bạn ôm trọn Quỹ Kho Báu +$${winAmt.toLocaleString()}!`, 'gold');
        schedule(() => endCurrentTurn(wasDouble), 450);
        return;
      }

      if (tile.type === 'chance' || tile.type === 'chest') {
        const deckCards = MONOPOLY_CARDS.filter((c) => c.deck === tile.type);
        const card = deckCards[Math.floor(Math.random() * deckCards.length)];
        playHintSound();
        setDrawnCard({ card, forWho: 'player', wasDouble });
        return;
      }

      if (tile.type === 'obstacle' || tile.type === 'portal') {
        playHintSound();
        const ex = drawExerciseForTile(tile.mode, tile.type === 'portal' ? 1 : 0);
        setActiveChallenge({ kind: tile.type, tile, exercise: ex, wasDouble });
        return;
      }

      if (tile.type === 'property') {
        const own = s.ownership[tile.id];
        if (!own) {
          setDecision({
            kind: 'buy',
            tile,
            price: tile.price,
            canAfford: pCash >= tile.price,
            wasDouble
          });
        } else if (own.owner === 'player') {
          if ((own.level || 0) < 3) {
            setDecision({
              kind: 'upgrade',
              tile,
              level: own.level || 0,
              cost: tile.buildCost,
              canAfford: pCash >= tile.buildCost,
              wasDouble
            });
          } else {
            pushLog(`🏰 Nghỉ dưỡng tại Kỳ Quan 3D ${tile.name} của bạn (+$40)!`, 'gold');
            setPlayerCash(pCash + 40);
            schedule(() => endCurrentTurn(wasDouble), 350);
          }
        } else {
          const isMono = hasMonopolyDistrict(s.ownership, 'ai', tile.district);
          const rent = computeMonopolyRent(tile, own.level || 0, isMono);
          const takeoverPrice = Math.round((tile.price + (own.level || 0) * tile.buildCost) * 1.45);
          setDecision({
            kind: 'rent',
            tile,
            level: own.level || 0,
            rent,
            isMono,
            takeoverPrice,
            canTakeover: (own.level || 0) < 3 && pCash >= takeoverPrice,
            wasDouble
          });
        }
      }
    },
    [drawExerciseForTile, endCurrentTurn, pushLog, schedule]
  );

  const handleRollDice = useCallback(
    (forcedTotal = null) => {
      const s = stateRef.current;
      if (s.phase !== 'playing' || s.turnOwner !== 'player' || isMoving || activeChallenge || decision || drawnCard) return;

      if (s.playerInIsland) {
        setDecision({ kind: 'island_escape', tile: MONOPOLY_BOARD_TILES[7] });
        return;
      }

      let d1;
      let d2;
      if (forcedTotal !== null) {
        if (s.items.magicDice <= 0) return;
        const clamped = Math.max(2, Math.min(12, forcedTotal));
        d1 = Math.min(6, Math.max(1, Math.floor(clamped / 2)));
        d2 = clamped - d1;
        setItems((it) => ({ ...it, magicDice: it.magicDice - 1 }));
        setMagicDiceOpen(false);
        playHintSound();
      } else {
        d1 = 1 + Math.floor(Math.random() * 6);
        d2 = 1 + Math.floor(Math.random() * 6);
        playEmotePopSound();
      }

      const wasDouble = forcedTotal === null && d1 === d2;
      setDice([d1, d2]);
      setDiceRollKey((k) => k + 1);
      setPetMood('happy');
      pushLog(`🎲 Bạn tung được ${d1} + ${d2} = ${d1 + d2}${wasDouble ? ' (ĐÔI!)' : ''}!`, 'info');

      schedule(() => {
        animateSteps('player', s.playerPos, d1 + d2, (dest, crossedGo) => {
          resolvePlayerLanding(dest, crossedGo, wasDouble);
        });
      }, 640);
    },
    [isMoving, activeChallenge, decision, drawnCard, pushLog, schedule, animateSteps, resolvePlayerLanding]
  );

  // Spacebar shortcut to roll, '3' to toggle 3D camera
  useEffect(() => {
    const onKey = (e) => {
      if (phase !== 'playing') return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === '3') setIs3DBoard((v) => !v);
      if (e.key === ' ' && turnOwner === 'player' && !activeChallenge && !decision && !drawnCard && !isMoving) {
        e.preventDefault();
        handleRollDice(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, turnOwner, activeChallenge, decision, drawnCard, isMoving, handleRollDice]);

  // AI Rival Turn Controller
  useEffect(() => {
    if (phase !== 'playing' || turnOwner !== 'ai') return undefined;
    const s = stateRef.current;
    if (s.aiSkip > 0) {
      setAiSkip((k) => Math.max(0, k - 1));
      pushLog(`🕸️ ${s.rival.name} đang nghỉ 1 lượt!`, 'info');
      schedule(() => endCurrentTurn(false), 850);
      return undefined;
    }

    schedule(() => {
      const cur = stateRef.current;
      if (cur.phase !== 'playing' || cur.turnOwner !== 'ai') return;
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      setDice([d1, d2]);
      setDiceRollKey((k) => k + 1);
      pushLog(`${cur.rival.emoji} ${cur.rival.name} tung ${d1} + ${d2} = ${d1 + d2}.`, 'ai');

      schedule(() => {
        animateSteps('ai', cur.aiPos, d1 + d2, (dest, crossedGo) => {
          const st = stateRef.current;
          const tile = MONOPOLY_BOARD_TILES[dest];
          let aCash = st.aiCash + (crossedGo ? 200 : 0);
          let pCash = st.playerCash;
          let own = { ...st.ownership };
          let pool = st.jackpotPool;
          if (crossedGo) pushLog(`${st.rival.emoji} ${st.rival.name} qua GO (+$200).`, 'ai');

          if (tile.type === 'park') {
            aCash += pool;
            pushLog(`🎡 ${st.rival.name} nhặt Quỹ Kho Báu +$${pool}!`, 'dmg');
            pool = 200;
          } else if (tile.type === 'obstacle') {
            const ok = Math.random() < st.rival.solveChance;
            if (ok) {
              aCash += tile.reward;
              pushLog(`${tile.emoji} ${st.rival.name} vượt qua ${tile.name} (+$${tile.reward}).`, 'ai');
            } else {
              aCash -= tile.penalty;
              pool += tile.penalty;
              if (tile.skipOnLose) setAiSkip(1);
              pushLog(`${tile.emoji} ${st.rival.name} trượt ${tile.name} (-$${tile.penalty} vào Quỹ)!`, 'gold');
            }
          } else if (tile.type === 'portal') {
            if (Math.random() < st.rival.solveChance) {
              setAiPos(14);
              aCash += 100;
              pushLog(`🚀 ${st.rival.name} qua Cổng Thiên Thạch (+$100).`, 'ai');
            } else {
              setAiPos(7);
              setAiSkip(1);
              pushLog(`🌀 ${st.rival.name} bị đưa về Đảo Đọc Sách!`, 'gold');
            }
          } else if (tile.type === 'chance' || tile.type === 'chest') {
            const deck = MONOPOLY_CARDS.filter((c) => c.deck === tile.type);
            const card = deck[Math.floor(Math.random() * deck.length)];
            setAiCash(aCash);
            schedule(() => applyCardEffect(card, 'ai', false), 320);
            return;
          } else if (tile.type === 'property') {
            const o = own[tile.id];
            if (!o && aCash >= tile.price && Math.random() < st.rival.buyChance) {
              aCash -= tile.price;
              own[tile.id] = { owner: 'ai', level: 0 };
              pushLog(`${st.rival.emoji} ${st.rival.name} mua ${tile.name} (-$${tile.price}).`, 'ai');
            } else if (o?.owner === 'ai' && (o.level || 0) < 3 && aCash >= tile.buildCost + 180 && Math.random() < st.rival.upgradeChance) {
              aCash -= tile.buildCost;
              own[tile.id] = { owner: 'ai', level: (o.level || 0) + 1 };
              pushLog(`${st.rival.emoji} ${st.rival.name} nâng cấp ${tile.name} → Lv${own[tile.id].level}!`, 'ai');
            } else if (o?.owner === 'player') {
              const isMono = hasMonopolyDistrict(own, 'player', tile.district);
              const rent = computeMonopolyRent(tile, o.level || 0, isMono);
              aCash -= rent;
              pCash += rent;
              playMatchSound();
              setBurstKey((k) => k + 1);
              pushLog(`💰 ${st.rival.name} trả bạn +$${rent} tiền thuê tại ${tile.name}${isMono ? ' (ĐỘC QUYỀN ×2!)' : ''}!`, 'gold');
            }
          }

          setPlayerCash(pCash);
          setAiCash(aCash);
          setOwnership(own);
          setJackpotPool(pool);
          if (!checkWinOrBankrupt(pCash, aCash, own)) {
            schedule(() => endCurrentTurn(false), 550);
          }
        });
      }, 640);
    }, 550);

    return undefined;
  }, [phase, turnOwner, pushLog, schedule, animateSteps, applyCardEffect, checkWinOrBankrupt, endCurrentTurn]);

  const handleChallengeComplete = (res) => {
    if (!activeChallenge) return;
    const { kind, tile, wasDouble, meta } = activeChallenge;
    const ok = res.correct > 0;
    setSolvedCount((n) => n + 1);
    if (ok) {
      setCorrectCount((n) => n + 1);
      setPetMood('excited');
      setBurstKey((k) => k + 1);
    } else {
      setPetMood('oops');
    }

    const s = stateRef.current;
    let pCash = s.playerCash;
    let aCash = s.aiCash;
    let own = { ...s.ownership };
    let pool = s.jackpotPool;
    setActiveChallenge(null);

    if (kind === 'buy') {
      if (ok && pCash >= tile.price) {
        const discount = Math.round(tile.price * 0.1);
        const paid = tile.price - discount;
        pCash -= paid;
        own[tile.id] = { owner: 'player', level: 0 };
        setPlayerCash(pCash);
        setOwnership(own);
        playMatchSound();
        pushLog(`🎉 Đúng! Mua ${tile.name} giá ưu đãi -$${paid} (giảm 10%)!`, 'gold');
      } else {
        pushLog(`💡 Chưa mua được ${tile.name} — hẹn lượt sau!`, 'dmg');
      }
      schedule(() => endCurrentTurn(wasDouble), 350);
      return;
    }

    if (kind === 'upgrade') {
      if (ok && pCash >= tile.buildCost) {
        const curLv = own[tile.id]?.level || 0;
        const nextLv = Math.min(3, curLv + 1);
        pCash -= tile.buildCost;
        own[tile.id] = { owner: 'player', level: nextLv };
        setPlayerCash(pCash);
        setOwnership(own);
        if (nextLv === 3) playVictorySound();
        else playMatchSound();
        pushLog(`🏗️ Nâng cấp ${tile.name} lên ${LEVEL_LABELS[nextLv]} (-$${tile.buildCost})!`, 'gold');
      } else {
        pushLog(`💡 Chưa hoàn thành nâng cấp ${tile.name}.`, 'dmg');
      }
      schedule(() => endCurrentTurn(wasDouble), 350);
      return;
    }

    if (kind === 'takeover') {
      const price = meta?.takeoverPrice || tile.price;
      const rent = meta?.rent || tile.baseRent;
      if (ok && pCash >= price) {
        pCash -= price;
        aCash += price;
        own[tile.id] = { owner: 'player', level: own[tile.id]?.level || 0 };
        setPlayerCash(pCash);
        setAiCash(aCash);
        setOwnership(own);
        playVictorySound();
        pushLog(`⚔️ THÂU TÓM! Bạn mua lại ${tile.name} từ ${s.rival.name} (-$${price})!`, 'gold');
      } else {
        pCash -= rent;
        aCash += rent;
        setPlayerCash(pCash);
        setAiCash(aCash);
        pushLog(`💸 Thách đấu chưa thành — trả thuê -$${rent} tại ${tile.name}.`, 'dmg');
      }
      schedule(() => endCurrentTurn(wasDouble), 350);
      return;
    }

    if (kind === 'island_escape') {
      if (ok) {
        setPlayerInIsland(false);
        pushLog('🌀 Giải đúng! Bạn thoát Đảo Đọc Sách miễn phí!', 'gold');
      } else {
        pushLog('🌀 Chưa thoát được — thử lại ở lượt sau hoặc dùng 🎫 / $100!', 'dmg');
        schedule(() => endCurrentTurn(false), 350);
      }
      return;
    }

    if (kind === 'portal') {
      if (ok) {
        pCash += 120;
        setPlayerCash(pCash);
        setPlayerPos(14);
        setSelectedTileId(14);
        pushLog('🚀 Vượt Cổng Thiên Thạch! +$120 & dịch chuyển tới Công Viên Báu Vật!', 'gold');
      } else {
        setPlayerPos(7);
        setSelectedTileId(7);
        setPlayerInIsland(true);
        pushLog('🌀 Bị hút về Đảo Đọc Sách! Giải 1 câu đúng để thoát ở lượt sau.', 'dmg');
      }
      schedule(() => endCurrentTurn(false), 450);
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
            setOwnership(own);
            pushLog(`🐉 Rồng Gác tặng nâng cấp miễn phí ${MONOPOLY_BOARD_TILES[targetId]?.name}!`, 'gold');
          }
        }
        setPlayerCash(pCash);
        pushLog(`${tile.emoji} Vượt chướng ngại ${tile.name}! +$${tile.reward}${tile.shieldOnWin ? ' & +1 🛡️' : ''}!`, 'gold');
        if (tile.moveWin) {
          animateSteps('player', tile.id, tile.moveWin, () => endCurrentTurn(wasDouble));
          return;
        }
      } else if (s.items.shield > 0) {
        setItems((it) => ({ ...it, shield: it.shield - 1 }));
        pushLog(`🛡️ Khiên tự động đỡ đòn chướng ngại ${tile.name}! (0 phạt)`, 'info');
      } else {
        pCash -= tile.penalty;
        pool += tile.penalty;
        setPlayerCash(pCash);
        setJackpotPool(pool);
        if (tile.skipOnLose) setPlayerSkip(1);
        pushLog(`${tile.emoji} Dính ${tile.name}: -$${tile.penalty} (vào Quỹ Jackpot)${tile.skipOnLose ? ' & kẹt 1 lượt' : ''}!`, 'dmg');
        if (tile.moveLose) {
          animateSteps('player', tile.id, tile.moveLose, () => endCurrentTurn(false));
          return;
        }
      }
      schedule(() => endCurrentTurn(ok && wasDouble), 350);
    }
  };

  const startNewGame = (chosenRival = rival) => {
    clearAllTimers();
    playClickSound();
    setRival(chosenRival);
    setPhase('playing');
    setTurnOwner('player');
    setTurnNum(1);
    setDoublesChain(0);
    setPlayerPos(0);
    setAiPos(0);
    setPlayerCash(START_CASH);
    setAiCash(START_CASH);
    setPlayerLaps(0);
    setPlayerSkip(0);
    setPlayerInIsland(false);
    setAiSkip(0);
    setItems({ shield: 1, magicDice: 1, freePass: 1 });
    setMagicDiceOpen(false);
    setOwnership({});
    setJackpotPool(250);
    setDice([3, 5]);
    setDiceRollKey(0);
    setIsMoving(false);
    setSelectedTileId(1);
    setActiveChallenge(null);
    setDecision(null);
    setDrawnCard(null);
    setSolvedCount(0);
    setCorrectCount(0);
    setSessionSeenIds([]);
    setWinInfo(null);
    setReported(false);
    setPetMood('happy');
    setSalt(Date.now());
    setLogs([
      { id: 1, tone: 'gold', text: `🎲 Khai cuộc gặp ${chosenRival.emoji} ${chosenRival.name}! Mục tiêu: $${chosenRival.targetWealth.toLocaleString()} hoặc 2 Quận Độc Quyền.` }
    ]);
  };

  const handleSafeExit = () => {
    clearAllTimers();
    const s = stateRef.current;
    if (!s.reported && s.sessionSeenIds.length > 0 && s.solvedCount > 0) {
      const saved = recordArenaSessionResult({
        mode: 'monopoly',
        gameId: 'monopoly',
        tier,
        solved: s.solvedCount,
        correct: s.correctCount,
        exerciseIds: s.sessionSeenIds,
        monopolyWealth: computeMonopolyNetWorth(s.playerCash, s.ownership, 'player'),
        monopolyLaps: s.playerLaps,
        monopolyLandmarks: countLandmarks(s.ownership, 'player')
      });
      onStateUpdated?.(saved);
    }
    onClose?.();
  };

  const inspectedTile = MONOPOLY_BOARD_TILES[selectedTileId] || MONOPOLY_BOARD_TILES[0];
  const inspectedOwn = ownership[inspectedTile.id];
  const inspectedDist = inspectedTile.district ? MONOPOLY_DISTRICTS[inspectedTile.district] : null;
  const upcomingTiles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ offset: i, tile: MONOPOLY_BOARD_TILES[(playerPos + i) % BOARD_LEN] })),
    [playerPos]
  );

  // ============================================================================
  // SETUP SCREEN — CHOOSE AI RIVAL TYCOON
  // ============================================================================
  if (phase === 'setup') {
    return (
      <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
        <GameTopBar
          badge="CỜ TỈ PHÚ 3D • 28 Ô • 3,000 BÀI"
          badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/45"
          title="Cờ Tỉ Phú Vũ Trụ Song Ngữ 3D"
          subtitle={`Thắng: ${arenaState?.games?.monopolyWins || 0} ván • Kỷ lục: $${(arenaState?.games?.monopolyBestWealth || 0).toLocaleString()} • Kho đã mở: ${totalUniqueSeen.toLocaleString()}/3,000`}
          objective="Chọn đối thủ AI để khai cuộc! Tung 2 xúc xắc 3D, mua 8 quận kỳ quan, vượt 4 chướng ngại & giải kho 3,000 bài tập không trùng lặp."
          accentGrad="from-amber-950 via-pink-950 to-indigo-950"
          stats={[
            { label: 'Bàn cờ', value: '28 Ô • 3D', tone: 'border-amber-400/40 text-amber-200' },
            { label: 'Kho bài', value: `${totalUniqueSeen}/3,000`, tone: 'border-cyan-400/40 text-cyan-200' },
            { label: 'Chướng ngại', value: '4 Ải + 12 Thẻ', tone: 'border-rose-400/40 text-rose-200' },
            { label: 'Thắng', value: `${arenaState?.games?.monopolyWins || 0} 🏆`, tone: 'border-emerald-400/40 text-emerald-200' }
          ]}
          rules={MONOPOLY_RULES}
          onClose={onClose}
        />

        <div className="arena-panel-accent arena-grid-bg arena-reticle rounded-3xl p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
            <div className="relative flex flex-col items-center">
              <KawaiiPetAvatar stage={petEvo.stage} accessory={pet.equippedAccessory} mood="excited" size={96} reactKey={1} />
              <div className="arena-pedestal-3d w-24 h-4 bg-gradient-to-r from-amber-400/40 via-pink-400/45 to-cyan-400/40 -mt-2" />
            </div>
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[11px] font-black text-amber-200">
                <Sparkles className="w-3.5 h-3.5" /> Tặng sẵn khởi đầu: $1,500 • 🛡️ ×1 • 🎲 Ma Thuật ×1 • 🎫 Thoát Đảo ×1
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Chọn Đối Thủ Tỉ Phú AI
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Giải đúng câu hỏi tại ô đất được <strong className="text-emerald-300">giảm ngay 10% giá mua</strong>. Gom đủ 2 ô cùng màu để mở <strong className="text-amber-300">Độc Quyền ×2 tiền thuê</strong>!
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3 pl-2">
              <DiceCube3D value={6} rollKey={1} size={46} />
              <DiceCube3D value={5} rollKey={2} size={46} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {MONOPOLY_RIVALS.map((rv) => {
              const active = rival.id === rv.id;
              return (
                <button
                  key={rv.id}
                  type="button"
                  data-3d-tilt
                  onClick={() => { playClickSound(); setRival(rv); }}
                  className={`arena-card-3d rounded-3xl border-2 p-4 sm:p-5 text-left flex flex-col justify-between gap-3 cursor-pointer ${
                    active ? 'bg-gradient-to-br from-amber-500/25 via-pink-950/70 to-indigo-950/90 border-amber-300' : 'bg-slate-950/80 border-white/15'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${rv.grad} flex items-center justify-center text-3xl shadow-lg`}>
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
                    <div className="rounded-xl bg-black/35 px-2.5 py-1.5 text-amber-200">🎯 ${rv.targetWealth.toLocaleString()}</div>
                    <div className="rounded-xl bg-black/35 px-2.5 py-1.5 text-cyan-200">⏱ {rv.maxTurns} lượt</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              data-sparkle-click
              onClick={() => startNewGame(rival)}
              className="arena-btn-3d inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-indigo-500 text-white font-black text-sm sm:text-base cursor-pointer"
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
          <button type="button" data-sparkle-click onClick={() => startNewGame(rival)} className="arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-black text-sm cursor-pointer">
            🎲 Chơi Ván Mới (Đề Khác)
          </button>
          <button type="button" onClick={() => setPhase('setup')} className="arena-btn-3d px-5 py-2.5 rounded-2xl bg-indigo-600/80 text-white font-black text-sm cursor-pointer">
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
  // PLAYING SCREEN — 3D 28-TILE BOARD + DUEL CONSOLE
  // ============================================================================
  const canRoll = turnOwner === 'player' && !isMoving && !activeChallenge && !decision && !drawnCard;

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-3.5 sm:space-y-4 text-white">
      <GameTopBar
        badge={`CỜ TỈ PHÚ 3D • VS ${rival.name}`}
        badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/45"
        title="Cờ Tỉ Phú Vũ Trụ Song Ngữ"
        subtitle={`Mục tiêu: $${rival.targetWealth.toLocaleString()} hoặc 2 Quận Độc Quyền • Kho: ${totalUniqueSeen.toLocaleString()}/${BANK_TARGET_PER_MODE.toLocaleString()}`}
        objective={turnOwner === 'player' ? (playerInIsland ? '🌀 Bạn đang ở Đảo Đọc Sách — bấm nút Tung để giải thoát!' : 'Lượt của BẠN! Tung 2 xúc xắc 3D hoặc dùng 🎲 Ma Thuật.') : `${rival.emoji} ${rival.name} đang suy nghĩ lượt đi...`}
        accentGrad="from-amber-950 via-pink-950 to-indigo-950"
        stats={[
          { label: 'Lượt', value: `${turnNum}/${rival.maxTurns}`, tone: 'border-indigo-400/40 text-indigo-200' },
          { label: 'Tài sản bạn', value: `$${playerWealth.toLocaleString()}`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: rival.name, value: `$${aiWealth.toLocaleString()}`, tone: 'border-rose-400/40 text-rose-200' },
          { label: 'Jackpot 🎡', value: `$${jackpotPool.toLocaleString()}`, tone: 'border-amber-400/40 text-amber-300' }
        ]}
        rules={MONOPOLY_RULES}
        shortcuts={[
          { key: 'Space', label: 'Tung xúc xắc' },
          { key: '3', label: 'Góc 3D / 2D' }
        ]}
        onClose={handleSafeExit}
        rightExtra={
          <button
            type="button"
            onClick={() => { playClickSound(); setIs3DBoard((v) => !v); }}
            className={`arena-btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
              is3DBoard ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-white/10 text-slate-200 border-white/15'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{is3DBoard ? 'Góc 3D: BẬT' : 'Góc 2D: PHẲNG'}</span>
          </button>
        }
      />

      {/* ACTIVE EXERCISE CHALLENGE (FROM 3,000 BANK) */}
      {activeChallenge && (
        <div className="space-y-2 arena-stage-3d-enter">
          <SuperExerciseRunner
            key={activeChallenge.exercise.exerciseId}
            exercises={[activeChallenge.exercise]}
            title={
              activeChallenge.kind === 'buy' ? `🏡 Mua ${activeChallenge.tile.name} (Giảm 10% nếu đúng!)` :
              activeChallenge.kind === 'upgrade' ? `🏗️ Nâng Cấp ${activeChallenge.tile.name}` :
              activeChallenge.kind === 'takeover' ? `⚔️ Thách Đấu Thâu Tóm ${activeChallenge.tile.name}` :
              activeChallenge.kind === 'island_escape' ? '🌀 Giải Đố Thoát Đảo Đọc Sách' :
              activeChallenge.kind === 'portal' ? '🚀 Boss Cổng Thiên Thạch' :
              `${activeChallenge.tile.emoji} Vượt Chướng Ngại: ${activeChallenge.tile.name}`
            }
            subtitle={`Câu #${(activeChallenge.exercise.bankIdx || 0) + 1} / 3,000 kho Cờ Tỉ Phú • ${activeChallenge.tile.desc || 'Trả lời đúng để giành lợi thế!'}`}
            tier={tier}
            singleQuestionMode
            petStage={petEvo.stage}
            petAccessory={pet.equippedAccessory}
            petName={pet.name}
            onComplete={handleChallengeComplete}
          />
        </div>
      )}

      {/* DRAWN CHANCE / CHEST 3D CARD MODAL STRIP */}
      {drawnCard && !activeChallenge && (
        <div className="arena-flip-reveal-once arena-panel-accent rounded-3xl p-4 sm:p-5 border-2 border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-pink-500 flex items-center justify-center text-3xl shadow-xl shrink-0">
              {drawnCard.card.emoji}
            </span>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                {drawnCard.card.deck === 'chance' ? '🃏 THẺ CƠ HỘI' : '🎁 RƯƠNG KHÍ VẬN'}
              </span>
              <h3 className="text-base sm:text-lg font-black text-white">{drawnCard.card.title}</h3>
              <p className="text-xs sm:text-sm text-slate-200">{drawnCard.card.text}</p>
            </div>
          </div>
          <button
            type="button"
            data-sparkle-click
            onClick={() => applyCardEffect(drawnCard.card, 'player', drawnCard.wasDouble)}
            className="arena-btn-3d w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shrink-0"
          >
            ✨ Áp Dụng Ngay
          </button>
        </div>
      )}

      {/* INTERACTIVE PROPERTY / RENT / ISLAND DECISION STRIP */}
      {decision && !activeChallenge && (
        <div className="arena-flip-reveal-once arena-panel-accent rounded-3xl p-4 sm:p-5 border-2 border-cyan-300 space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-3xl shrink-0">{decision.tile.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black uppercase text-cyan-300">
                {decision.kind === 'buy' ? '🏡 ĐẤT TRỐNG — QUYẾT ĐỊNH MUA' :
                 decision.kind === 'upgrade' ? `🏗️ ĐẤT CỦA BẠN — ${LEVEL_LABELS[decision.level]}` :
                 decision.kind === 'rent' ? `💰 ĐẤT CỦA ${rival.name.toUpperCase()}` :
                 '🌀 ĐANG Ở ĐẢO ĐỌC SÁCH'}
              </div>
              <h3 className="text-base sm:text-lg font-black text-white">{decision.tile.name}</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {decision.kind === 'buy' && `Giá gốc: $${decision.price} • Giải đúng 1 câu ${MODE_LABELS[decision.tile.mode]} để mua chỉ $${decision.price - Math.round(decision.price * 0.1)} (-10%)!`}
                {decision.kind === 'upgrade' && `Phí xây lên ${LEVEL_LABELS[decision.level + 1]}: $${decision.cost} • Giải đúng 1 câu để xây & tăng tiền thuê!`}
                {decision.kind === 'rent' && `Tiền thuê: $${decision.rent}${decision.isMono ? ' (×2 ĐỘC QUYỀN!)' : ''}. Bạn có thể trả thuê, bật 🛡️ Khiên miễn phí hoặc thách đấu mua lại!`}
                {decision.kind === 'island_escape' && 'Chọn 1 trong 3 cách để rời Đảo Đọc Sách và tiếp tục hành trình!'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {decision.kind === 'buy' && (
              <>
                <button
                  type="button"
                  disabled={!decision.canAfford}
                  onClick={() => {
                    const ex = drawExerciseForTile(decision.tile.mode);
                    setActiveChallenge({ kind: 'buy', tile: decision.tile, exercise: ex, wasDouble: decision.wasDouble });
                    setDecision(null);
                  }}
                  className="arena-btn-3d px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-35"
                >
                  ✅ Giải 1 Câu & Mua (-${decision.price - Math.round(decision.price * 0.1)})
                </button>
                <button
                  type="button"
                  onClick={() => { setDecision(null); endCurrentTurn(decision.wasDouble); }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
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
                    const ex = drawExerciseForTile(decision.tile.mode);
                    setActiveChallenge({ kind: 'upgrade', tile: decision.tile, exercise: ex, wasDouble: decision.wasDouble });
                    setDecision(null);
                  }}
                  className="arena-btn-3d px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-35"
                >
                  🏗️ Giải 1 Câu & Nâng Cấp (-${decision.cost})
                </button>
                <button
                  type="button"
                  onClick={() => { setDecision(null); endCurrentTurn(decision.wasDouble); }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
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
                    const d = decision;
                    setDecision(null);
                    setPlayerCash((c) => c - d.rent);
                    setAiCash((c) => c + d.rent);
                    playMismatchSound();
                    pushLog(`💸 Trả tiền thuê -$${d.rent} cho ${rival.name} tại ${d.tile.name}.`, 'dmg');
                    schedule(() => endCurrentTurn(d.wasDouble), 250);
                  }}
                  className="arena-btn-3d px-4 py-2 rounded-xl bg-rose-500 text-white font-black text-xs cursor-pointer"
                >
                  💸 Trả thuê (-${decision.rent})
                </button>
                {items.shield > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const d = decision;
                      setDecision(null);
                      setItems((it) => ({ ...it, shield: it.shield - 1 }));
                      playMatchSound();
                      pushLog(`🛡️ Dùng Khiên chặn 100% tiền thuê $${d.rent}!`, 'gold');
                      schedule(() => endCurrentTurn(d.wasDouble), 250);
                    }}
                    className="arena-btn-3d px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    🛡️ Dùng Khiên Miễn Phí (×{items.shield})
                  </button>
                )}
                {decision.canTakeover && (
                  <button
                    type="button"
                    onClick={() => {
                      const d = decision;
                      const ex = drawExerciseForTile(d.tile.mode, 1);
                      setDecision(null);
                      setActiveChallenge({ kind: 'takeover', tile: d.tile, exercise: ex, wasDouble: d.wasDouble, meta: { takeoverPrice: d.takeoverPrice, rent: d.rent } });
                    }}
                    className="arena-btn-3d px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    ⚔️ Thâu Tóm (-${decision.takeoverPrice})
                  </button>
                )}
              </>
            )}

            {decision.kind === 'island_escape' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const ex = drawExerciseForTile('write_hanzi');
                    setDecision(null);
                    setActiveChallenge({ kind: 'island_escape', tile: MONOPOLY_BOARD_TILES[7], exercise: ex });
                  }}
                  className="arena-btn-3d px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  ✍️ Giải 1 Câu (Miễn Phí)
                </button>
                {items.freePass > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setItems((it) => ({ ...it, freePass: it.freePass - 1 }));
                      setPlayerInIsland(false);
                      setDecision(null);
                      playMatchSound();
                      pushLog('🎫 Dùng Thẻ VIP thoát Đảo Đọc Sách!', 'gold');
                    }}
                    className="arena-btn-3d px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    🎫 Dùng Thẻ VIP (×{items.freePass})
                  </button>
                )}
                <button
                  type="button"
                  disabled={playerCash < 100}
                  onClick={() => {
                    setPlayerCash((c) => c - 100);
                    setJackpotPool((p) => p + 100);
                    setPlayerInIsland(false);
                    setDecision(null);
                    pushLog('💸 Trả $100 rời Đảo Đọc Sách.', 'info');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer disabled:opacity-35"
                >
                  Trả $100
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mobile-only Upcoming 6-Tile Glance Ribbon */}
      <div className="md:hidden mobile-scroll-strip gap-1.5 pb-1">
        {upcomingTiles.map(({ offset, tile }) => {
          const own = ownership[tile.id];
          const isObs = tile.type === 'obstacle' || tile.type === 'portal';
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => setSelectedTileId(tile.id)}
              className={`shrink-0 w-[92px] rounded-2xl border p-2 text-left cursor-pointer ${
                offset === 0 ? 'bg-cyan-500/25 border-cyan-300' :
                isObs ? 'bg-rose-950/75 border-rose-400/50' :
                own?.owner === 'player' ? 'bg-emerald-950/70 border-emerald-400/50' :
                own?.owner === 'ai' ? 'bg-pink-950/70 border-pink-400/50' :
                'bg-slate-900/90 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between text-[9px] font-black">
                <span className={offset === 0 ? 'text-cyan-200' : 'text-slate-400'}>{offset === 0 ? 'ĐANG ĐỨNG' : `+${offset} ô`}</span>
                <span>{tile.emoji}</span>
              </div>
              <div className="text-[10.5px] font-black text-white truncate mt-0.5">{tile.short}</div>
              <div className="text-[9px] text-amber-200 truncate">
                {tile.type === 'property' ? (own ? `${own.owner === 'player' ? 'Bạn' : rival.emoji} Lv${own.level}` : `$${tile.price}`) : isObs ? 'Chướng ngại' : 'Đặc biệt'}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* 3D 28-TILE MONOPOLY BOARD */}
        <div className="lg:col-span-8 arena-board-3d-scene py-1 sm:py-3">
          <div
            className={`relative arena-board-3d-plane arena-panel-accent arena-grid-bg rounded-3xl p-1.5 sm:p-2.5 grid grid-cols-8 grid-rows-8 gap-[2px] sm:gap-1 aspect-square w-full max-w-[680px] mx-auto ${
              is3DBoard ? 'arena-board-3d-tilted' : ''
            }`}
          >
            <CelebrationBurst burstKey={burstKey} />

            {/* 28 Perimeter Tiles */}
            {MONOPOLY_BOARD_TILES.map((tile) => {
              const own = ownership[tile.id];
              const dist = tile.district ? MONOPOLY_DISTRICTS[tile.district] : null;
              const isCorner = tile.id % 7 === 0;
              const isObs = tile.type === 'obstacle';
              const isSelected = selectedTileId === tile.id;
              const hasP = playerPos === tile.id;
              const hasA = aiPos === tile.id;

              let tileBg = 'bg-slate-900/95 border-white/15';
              if (isCorner) tileBg = 'bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 border-amber-300/55';
              else if (isObs) tileBg = 'bg-gradient-to-br from-rose-950/95 to-orange-950/95 border-rose-400/55';
              else if (tile.type === 'chance') tileBg = 'bg-gradient-to-br from-fuchsia-950/90 to-slate-900 border-fuchsia-400/45';
              else if (tile.type === 'chest') tileBg = 'bg-gradient-to-br from-amber-950/90 to-slate-900 border-amber-400/45';
              else if (own?.owner === 'player') tileBg = 'bg-cyan-950/90 border-cyan-300 ring-1 ring-cyan-300/70';
              else if (own?.owner === 'ai') tileBg = 'bg-rose-950/90 border-rose-400 ring-1 ring-rose-400/70';

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setSelectedTileId(tile.id)}
                  style={{ gridRow: tile.r + 1, gridColumn: tile.c + 1 }}
                  className={`relative rounded-lg sm:rounded-xl border overflow-hidden flex flex-col items-center justify-between p-[2px] sm:p-1 text-center cursor-pointer transition-colors touch-manipulation ${tileBg} ${
                    isSelected ? 'ring-2 ring-amber-300 z-10' : ''
                  }`}
                  title={`${tile.name} (Ô #${tile.id})`}
                >
                  {dist && <div className={`w-full h-[3px] sm:h-1.5 rounded-sm bg-gradient-to-r ${dist.bar} shrink-0`} />}
                  <span className="text-[11px] sm:text-base leading-none mt-auto">{tile.emoji}</span>
                  <span className="hidden sm:block text-[8px] font-black text-white/95 leading-none truncate w-full px-0.5">
                    {tile.short}
                  </span>
                  <span className="text-[6.5px] sm:text-[7.5px] font-extrabold leading-none text-amber-200 mb-auto">
                    {tile.type === 'property' ? (own?.level > 0 ? LEVEL_ICONS[own.level] : `$${tile.price}`) : isObs ? '⚠️' : ''}
                  </span>

                  {/* 3D Upright Pawn Tokens */}
                  {(hasP || hasA) && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-0.5 z-20">
                      {hasP && (
                        <span className="arena-pawn-3d w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-cyan-300 to-indigo-600 border-2 border-white shadow-lg flex items-center justify-center text-[9px] sm:text-xs">
                          {petEvo.emoji}
                        </span>
                      )}
                      {hasA && (
                        <span className="arena-pawn-3d w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-rose-400 to-amber-500 border-2 border-white shadow-lg flex items-center justify-center text-[9px] sm:text-xs">
                          {rival.emoji}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}

            {/* Spacious 6×6 Inner Courtyard — Dual 3D Dice & Action Hub */}
            <div
              style={{ gridRow: '2 / 8', gridColumn: '2 / 8' }}
              className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#171133]/95 via-[#0e0b22]/98 to-[#121936]/95 border border-pink-300/25 p-2 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 text-center overflow-hidden"
            >
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/45 text-[9px] sm:text-[11px] font-black text-amber-200">
                <Crown className="w-3 h-3" /> JACKPOT: ${jackpotPool.toLocaleString()}
              </div>

              <div className="hidden sm:block">
                <div className="text-lg font-black bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
                  Cờ Tỉ Phú Vũ Trụ 3D
                </div>
                <div className="text-[10.5px] text-slate-300">
                  {turnOwner === 'player' ? '✨ Lượt của BẠN' : `${rival.emoji} Lượt ${rival.name}`} • Vòng {playerLaps + 1}
                </div>
              </div>

              {/* Dual True 6-Faced 3D Dice */}
              <div className="flex items-center justify-center gap-3 sm:gap-5 py-1 sm:py-2">
                <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={42} className="sm:hidden" />
                <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={42} className="sm:hidden" />
                <DiceCube3D value={dice[0]} rollKey={diceRollKey} size={56} className="hidden sm:inline-block" />
                <DiceCube3D value={dice[1]} rollKey={diceRollKey > 0 ? diceRollKey + 100 : 0} size={56} className="hidden sm:inline-block" />
              </div>

              <button
                type="button"
                data-sparkle-click
                disabled={!canRoll}
                onClick={() => handleRollDice(null)}
                className="arena-btn-3d inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-slate-950 font-black text-[11px] sm:text-sm cursor-pointer disabled:opacity-40"
              >
                <Dices className="w-4 h-4" />
                <span>{isMoving ? 'Đang đi...' : playerInIsland ? 'Thoát Đảo!' : turnOwner === 'ai' ? `${rival.name}...` : 'TUNG XÚC XẮC'}</span>
              </button>

              {/* Magic Dice Exact-Step Picker */}
              {magicDiceOpen && canRoll && !playerInIsland && (
                <div className="arena-pop-once flex flex-wrap items-center justify-center gap-1 max-w-[260px]">
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleRollDice(n)}
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-cyan-400 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Quick 3-Item Bag Strip */}
              <div className="flex items-center justify-center gap-1 sm:gap-2 text-[9px] sm:text-[10.5px] font-black">
                <button
                  type="button"
                  disabled={!canRoll || items.magicDice <= 0 || playerInIsland}
                  onClick={() => setMagicDiceOpen((v) => !v)}
                  className={`px-2 py-1 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-35 ${
                    magicDiceOpen ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                  }`}
                  title="Chọn chính xác 2–12 bước"
                >
                  <Dices className="w-3 h-3" /> ×{items.magicDice}
                </button>
                <span className="px-2 py-1 rounded-lg border bg-emerald-500/20 border-emerald-400/40 text-emerald-200 inline-flex items-center gap-1" title="Khiên chặn tiền thuê / chướng ngại">
                  <Shield className="w-3 h-3" /> ×{items.shield}
                </span>
                <span className="px-2 py-1 rounded-lg border bg-amber-500/20 border-amber-400/40 text-amber-200 inline-flex items-center gap-1" title="Thẻ thoát Đảo Đọc Sách">
                  <Ticket className="w-3 h-3" /> ×{items.freePass}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT CONSOLE — WEALTH CARDS, TILE INSPECTOR & LOG */}
        <div className="lg:col-span-4 space-y-3.5">
          {/* Player vs AI Wealth Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
            <div className={`arena-panel rounded-2xl p-3 border ${turnOwner === 'player' ? 'border-cyan-300 ring-1 ring-cyan-300/60' : 'border-cyan-400/25'} space-y-2`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <KawaiiPetAvatar stage={petEvo.stage} accessory={pet.equippedAccessory} mood={petMood} size={36} className="shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">{pet.name} (Bạn)</div>
                    <div className="text-[10px] text-emerald-300 font-bold">Tiền mặt: ${playerCash.toLocaleString()}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-black text-cyan-300">${playerWealth.toLocaleString()}</div>
                  <div className="text-[9px] text-slate-400">{playerDistricts}/2 quận • {playerLandmarks}/3🏰</div>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all" style={{ width: `${Math.min(100, Math.round((playerWealth / rival.targetWealth) * 100))}%` }} />
              </div>
            </div>

            <div className={`arena-panel rounded-2xl p-3 border ${turnOwner === 'ai' ? 'border-rose-300 ring-1 ring-rose-300/60' : 'border-rose-400/25'} space-y-2`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-9 h-9 rounded-xl bg-gradient-to-br ${rival.grad} flex items-center justify-center text-xl shrink-0`}>{rival.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">{rival.name}</div>
                    <div className="text-[10px] text-amber-200 font-bold">Tiền mặt: ${aiCash.toLocaleString()}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-black text-rose-300">${aiWealth.toLocaleString()}</div>
                  <div className="text-[9px] text-slate-400">{aiDistricts}/2 quận • {countOwnedProps(ownership, 'ai')} ô</div>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400 transition-all" style={{ width: `${Math.min(100, Math.round((aiWealth / rival.targetWealth) * 100))}%` }} />
              </div>
            </div>
          </div>

          {/* Clickable 3D Tile Inspector */}
          <div className="arena-panel rounded-2xl overflow-hidden border border-white/15">
            {inspectedDist && <div className={`h-2 w-full bg-gradient-to-r ${inspectedDist.bar}`} />}
            <div className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl shrink-0">{inspectedTile.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Ô #{inspectedTile.id} {inspectedDist ? `• Quận ${inspectedDist.name}` : ''}
                    </div>
                    <div className="text-sm font-black text-white truncate">{inspectedTile.name}</div>
                  </div>
                </div>
                {inspectedTile.mode && (
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[9.5px] font-black text-cyan-200 shrink-0">
                    {MODE_LABELS[inspectedTile.mode]}
                  </span>
                )}
              </div>

              {inspectedTile.type === 'property' ? (
                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> Giá mua: <strong className="text-amber-300">${inspectedTile.price}</strong></span>
                    <span className="font-black text-cyan-200">
                      {inspectedOwn ? (inspectedOwn.owner === 'player' ? `Bạn • Lv${inspectedOwn.level}` : `${rival.emoji} • Lv${inspectedOwn.level}`) : 'Chưa có chủ'}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center text-[9.5px]">
                    {[0, 1, 2, 3].map((lv) => (
                      <div key={lv} className={`rounded-lg py-1 border ${inspectedOwn?.level === lv ? 'bg-amber-400/25 border-amber-300 text-amber-100 font-black' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                        <div>{lv === 0 ? 'Đất' : LEVEL_ICONS[lv]}</div>
                        <div className="font-black">${computeMonopolyRent(inspectedTile, lv, false)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Xây dựng: <strong className="text-white">${inspectedTile.buildCost}/cấp</strong> • Đủ quận 2 ô: <strong className="text-amber-300">×2 tiền thuê</strong>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-slate-200 leading-relaxed flex items-start gap-1.5">
                  {inspectedTile.type === 'obstacle' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />}
                  <span>{inspectedTile.desc}</span>
                </div>
              )}
            </div>
          </div>

          {/* Match Chronicle Log */}
          <div className="arena-panel rounded-2xl p-3.5 space-y-2">
            <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase flex items-center gap-1.5 pb-1.5 border-b border-white/10">
              <ScrollText className="w-3.5 h-3.5" />
              <span>Nhật Ký Tỉ Phú ({correctCount}/{solvedCount} đúng)</span>
            </div>
            <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1 text-[11px]">
              {logs.map((l) => {
                const cls =
                  l.tone === 'gold' ? 'bg-amber-500/15 border-amber-400/35 text-amber-100' :
                  l.tone === 'dmg' ? 'bg-rose-500/15 border-rose-400/35 text-rose-100' :
                  l.tone === 'ai' ? 'bg-fuchsia-500/10 border-fuchsia-400/30 text-fuchsia-100' :
                  'bg-white/5 border-white/10 text-slate-200';
                return <div key={l.id} className={`rounded-lg border px-2.5 py-1.5 leading-snug ${cls}`}>{l.text}</div>;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
