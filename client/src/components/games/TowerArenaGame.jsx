import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Swords, Shield, Zap, Heart, Crown, ScrollText, Sparkles, Flame } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, SegmentedBar, KawaiiPetAvatar, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { TowerGuardianArt } from './GameArtworkKit.jsx';
import {
  TOWER_GUARDIANS,
  getNextUniqueExerciseBatch,
  getPetEvolution
} from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playCritHitSound,
  playShieldBlockSound,
  playUltimateFanfareSound
} from '../../utils/gameAudio.js';

const towerLevelEngine = getGameLevelEngine('tower');

const MAX_HERO_HP = 4;

const INTENT_META = {
  strike: { icon: '⚔️', label: 'Đánh Thường (-1❤️)', dmg: 1, cls: 'bg-rose-500/20 text-rose-200 border-rose-400/45' },
  heavy: { icon: '🔥', label: 'Trọng Kích (-2❤️)', dmg: 2, cls: 'bg-orange-500/30 text-orange-100 border-orange-400/70' },
  guard: { icon: '🛡️', label: 'Giáp Cổ (Chặn 1 thường)', dmg: 1, cls: 'bg-sky-500/25 text-sky-100 border-sky-400/55' },
  drain: { icon: '⚡', label: 'Hút Nộ (-1❤️ & -25% Nộ)', dmg: 1, cls: 'bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/55' }
};

const TOWER_RULES = [
  { title: 'Công thức Sát Thương & Khắc Hệ', detail: 'Mỗi câu đúng gây 1 HP + 35% Nộ. Chuỗi ≥3 gây CHÍ MẠNG ×2! Trúng Khắc Hệ Vệ Thần cộng thêm +1 DMG & +15 🪙.' },
  { title: 'Ý Đồ Vệ Thần (Telegraph)', detail: 'Xem trước ý đồ địch: 🔥 Trọng Kích (-2❤️ — nên bật [W] Khiên!) • 🛡️ Giáp Cổ (nên đánh Chí Mạng/Siêu Chiêu xuyên giáp!).' },
  { title: '4 Kỹ Năng Chiến Thuật', detail: '[Q] Máu (+1❤️) • [W] Khiên (chặn 100% sát thương) • [E] Tia Sét (-1 HP) • [R] 🌟 Siêu Chiêu (đủ 100% Nộ: gây 3 DMG xuyên giáp + hồi 1❤️!).' }
];

export default function TowerArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => towerLevelEngine.getProgress().currentLevel);
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
  const levelCfg = useMemo(() => towerLevelEngine.getConfig(gameLevel), [gameLevel]);
  const maxHeroHp = levelCfg.playerStartHp || MAX_HERO_HP;

  const [floor, setFloor] = useState(1);
  const [heroHp, setHeroHp] = useState(() => towerLevelEngine.getConfig(towerLevelEngine.getProgress().currentLevel).playerStartHp || MAX_HERO_HP);
  const [enemyHp, setEnemyHp] = useState(() => TOWER_GUARDIANS[0].hp + (towerLevelEngine.getConfig(towerLevelEngine.getProgress().currentLevel).hpBonus || 0));
  const [shieldActive, setShieldActive] = useState(false);
  const [ultCharge, setUltCharge] = useState(0); // 0..100
  const [items, setItems] = useState({ potion: 1, shield: 1, lightning: 1 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalSolved, setTotalSolved] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [coinsLooted, setCoinsLooted] = useState(0);
  const [sessionIds, setSessionIds] = useState([]);
  const [salt, setSalt] = useState(() => Date.now());
  const [status, setStatus] = useState('playing');
  const [turnNum, setTurnNum] = useState(1);
  const [lastFx, setLastFx] = useState(null); // { id, text, cls, target }
  const [burstKey, setBurstKey] = useState(0);
  const [heroMood, setHeroMood] = useState('happy');
  const [heroReactKey, setHeroReactKey] = useState(0);
  const [battleLog, setBattleLog] = useState([
    { turn: 0, tone: 'info', text: 'Tiến vào Tháp Trí Tuệ. Quan sát Ý Đồ Vệ Thần, tận dụng Khắc Hệ & tích Nộ tung Siêu Chiêu [R]!' }
  ]);

  const guardian = TOWER_GUARDIANS[floor - 1] || TOWER_GUARDIANS[0];
  const guardianMaxHp = guardian.hp + (levelCfg.hpBonus || 0);
  const petEvo = getPetEvolution(arenaState?.pet?.xp || 0);

  const intentList = guardian.intentCycle || ['strike'];
  const currentIntentId = intentList[(turnNum - 1) % intentList.length] || 'strike';
  const currentIntent = INTENT_META[currentIntentId] || INTENT_META.strike;

  const currentModeId = useMemo(() => {
    const modeCycle = ['mcq', 'scramble', 'translate', 'image_guess', 'write_hanzi', 'vi_to_build'];
    if (guardian.isBoss) {
      return enemyHp === 1 ? 'vi_to_build' : enemyHp === 2 ? 'write_hanzi' : 'translate';
    }
    // Every even turn on multi-HP floors or floor start offers Guardian's weak mode for tactical reward
    if (turnNum % 2 === 1 && guardian.weakMode) return guardian.weakMode;
    return modeCycle[(floor + enemyHp) % modeCycle.length];
  }, [guardian.isBoss, guardian.weakMode, floor, enemyHp, turnNum]);

  const isWeakPointTurn = Boolean(guardian.weakMode && currentModeId === guardian.weakMode);
  const isCritReady = streak >= 2;
  const rawNextDmg = (isCritReady ? 2 : 1) + (isWeakPointTurn ? 1 : 0);
  const guardedReduction = currentIntentId === 'guard' && !isCritReady && !isWeakPointTurn ? 0 : 0; // guard halves 1-DMG normal strikes unless Crit/WeakPoint!
  const effectiveNextDamage = currentIntentId === 'guard' && !isCritReady && !isWeakPointTurn ? 1 : Math.max(1, rawNextDmg - guardedReduction);
  const comboCharge = Math.min(2, streak);

  const modeLabelMap = {
    mcq: '🎯 Trắc Nghiệm',
    scramble: '🧩 Sắp Xếp Câu',
    translate: '🌐 Dịch Câu',
    image_guess: '🖼️ Đoán Hình 3D',
    write_hanzi: langFilter === 'en' ? '✍️ Đánh Vần EN' : langFilter === 'zh' ? '✍️ Viết 米字格' : '✍️ Viết / Đánh Vần',
    vi_to_build: '⚡ Việt → Anh/Trung'
  };

  const pushLog = useCallback((text, tone = 'info', fxText = null, fxCls = '', target = 'none') => {
    setTurnNum((n) => {
      setBattleLog((prev) => [{ turn: n, tone, text }, ...prev].slice(0, 14));
      return n + 1;
    });
    if (fxText) {
      setLastFx({ id: Date.now() + Math.random(), text: fxText, cls: fxCls, target });
    }
  }, []);

  const questionBatch = useMemo(() => {
    const effTier = Math.min(8, Math.max(tier, levelCfg.academicTier) + (floor >= 8 ? 1 : 0));
    return getNextUniqueExerciseBatch({
      mode: currentModeId,
      langFilter,
      tier: effTier,
      count: 1,
      seenIds: [...(arenaState?.seenByMode?.[currentModeId] || []), ...sessionIds],
      sessionSalt: salt + floor * 911 + enemyHp * 73 + gameLevel * 17 + turnNum * 13,
      sourceBucket: 'game_tower'
    });
  }, [currentModeId, floor, enemyHp, tier, levelCfg.academicTier, gameLevel, langFilter, arenaState, sessionIds, salt, turnNum]);

  const finishTower = useCallback(
    (reachedFloor, solved, correct, maxStrk, ids, won, totalLoot = coinsLooted) => {
      setStatus(won ? 'won' : 'lost');
      setHeroMood(won ? 'proud' : 'oops');
      setHeroReactKey((k) => k + 1);
      if (won) {
        playVictorySound();
        setBurstKey((k) => k + 1);
        const nextProg = towerLevelEngine.completeLevel(gameLevel, heroHp >= 3 ? 3 : 2, Math.round(totalLoot * levelCfg.rewardMult));
        setGameLevel(nextProg.currentLevel);
      }
      const saved = recordArenaSessionResult({
        mode: 'mixed',
        gameId: 'tower',
        tier: Math.max(tier, levelCfg.academicTier),
        solved,
        correct,
        sessionBestStreak: maxStrk,
        exerciseIds: ids,
        towerFloor: reachedFloor,
        bonusCoins: Math.round(totalLoot * levelCfg.rewardMult)
      });
      onStateUpdated?.(saved);
    },
    [tier, levelCfg, gameLevel, heroHp, onStateUpdated, coinsLooted]
  );

  const advanceFloor = useCallback(
    (solved, correct, maxStrk, ids, bonusExtraCoins = 0) => {
      const nextLoot = coinsLooted + guardian.rewardCoins + bonusExtraCoins;
      setCoinsLooted(nextLoot);
      setBurstKey((k) => k + 1);
      if (floor === 3) {
        setItems((it) => ({ ...it, potion: it.potion + 1 }));
        pushLog('Mở Rương Tầng 3: +1 Bình Hồi Máu!', 'gold', '🎁 +1 BÌNH MÁU', 'bg-amber-500 text-slate-950');
      } else if (floor === 6) {
        setItems((it) => ({ ...it, shield: it.shield + 1, lightning: it.lightning + 1 }));
        pushLog('Mở Rương Hoàng Kim Tầng 6: +1 Khiên & +1 Tia Sét!', 'gold', '🎁 +1 KHIÊN & SÉT', 'bg-amber-400 text-slate-950');
      }
      if (floor >= TOWER_GUARDIANS.length) {
        pushLog(`ĐẠI THẮNG! Hạ gục ${guardian.name} — Chinh phục đỉnh tháp!`, 'gold');
        finishTower(10, solved, correct, maxStrk, ids, true, nextLoot);
      } else {
        const nextFloor = floor + 1;
        const nextG = TOWER_GUARDIANS[nextFloor - 1];
        const nextScaledHp = nextG.hp + (levelCfg.hpBonus || 0);
        setFloor(nextFloor);
        setEnemyHp(nextScaledHp);
        setSalt((s) => s + 29);
        pushLog(`Lên Tầng ${nextFloor}: Đối đầu ${nextG.name} (${nextScaledHp} HP • Hệ ${nextG.elementLabel}).`, 'info');
      }
    },
    [floor, guardian, levelCfg.hpBonus, finishTower, pushLog, coinsLooted]
  );

  const handleUsePotion = useCallback(() => {
    if (status !== 'playing' || items.potion <= 0 || heroHp >= maxHeroHp) return;
    playMatchSound();
    setItems((it) => ({ ...it, potion: it.potion - 1 }));
    setHeroHp((hp) => Math.min(maxHeroHp, hp + 1));
    pushLog('Dùng Bình Hồi Máu: +1 ❤️ sinh mệnh.', 'heal', '🧪 +1 HP', 'bg-emerald-500 text-slate-950');
  }, [status, items.potion, heroHp, maxHeroHp, pushLog]);

  const handleUseShield = useCallback(() => {
    if (status !== 'playing' || items.shield <= 0 || shieldActive) return;
    playHintSound();
    setItems((it) => ({ ...it, shield: it.shield - 1 }));
    setShieldActive(true);
    pushLog('Kích hoạt Khiên Tri Thức: Chặn 100% đòn phản công (kể cả Trọng Kích -2❤️!).', 'info', '🛡️ SHIELD ON', 'bg-cyan-400 text-slate-950');
  }, [status, items.shield, shieldActive, pushLog]);

  // Real-time Co-Op Tower Raid: receive teammate Boss damage, Team Heal & Shared Shield live!
  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'tower' || status !== 'playing') return;
      if (ev.actionKind === 'boss_strike') {
        const dmg = Math.max(1, Number(ev.payload?.dmg) || 1);
        playCritHitSound();
        setBurstKey((k) => k + 1);
        setCoopBanner(`⚡ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa đánh phụ -${dmg} HP lên ${guardian.name}!`);
        pushLog(`⚡ Đồng đội ${ev.senderName || 'Bạn'} tung đòn phối hợp gây -${dmg} HP lên ${guardian.name}!`, 'gold', `🤝 -${dmg} HP`, 'bg-amber-400 text-slate-950', 'enemy');
        setEnemyHp((prev) => {
          const next = prev - dmg;
          if (next <= 0) {
            setTimeout(() => advanceFloor(totalSolved + 1, totalCorrect + 1, bestStreak, sessionIds, 15), 120);
            return 0;
          }
          return next;
        });
      } else if (ev.actionKind === 'team_heal') {
        playMatchSound();
        setHeroHp((hp) => Math.min(maxHeroHp, hp + 1));
        setCoopBanner(`❤️ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa hồi +1 ❤️ sinh mệnh cho bạn!`);
        pushLog(`❤️ Đồng đội ${ev.senderName || 'Bạn'} hồi +1 ❤️ cho cả đội!`, 'heal', '❤️ +1 CO-OP', 'bg-emerald-400 text-slate-950');
      } else if (ev.actionKind === 'team_shield') {
        playHintSound();
        setShieldActive(true);
        setCoopBanner(`🛡️ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa bật Khiên Tri Thức bảo vệ cả đội!`);
        pushLog(`🛡️ Đồng đội ${ev.senderName || 'Bạn'} kích hoạt Khiên chung!`, 'info', '🛡️ CO-OP', 'bg-cyan-400 text-slate-950');
      }
    });
  }, [coStudyRoom, status, guardian.name, maxHeroHp, advanceFloor, totalSolved, totalCorrect, bestStreak, sessionIds, pushLog]);

  const handleUseLightning = useCallback(() => {
    if (status !== 'playing' || items.lightning <= 0) return;
    playCritHitSound();
    setItems((it) => ({ ...it, lightning: it.lightning - 1 }));
    const nextEnemyHp = enemyHp - 1;
    pushLog(`Tia Sét Xuyên Giáp gây -1 HP lên ${guardian.name}!`, 'gold', '⚡ -1 HP', 'bg-amber-400 text-slate-950', 'enemy');
    if (coStudyRoom?.isInRoom) {
      coStudyRoom.sendCoPlayGameAction('tower', 'boss_strike', { dmg: 1, floor }, { summary: `tung Tia Sét -1 HP Boss Tầng ${floor}`, emoji: '⚡' });
    }
    if (nextEnemyHp <= 0) {
      advanceFloor(totalSolved + 1, totalCorrect + 1, Math.max(bestStreak, streak + 1), sessionIds);
    } else {
      setEnemyHp(nextEnemyHp);
      setSalt((s) => s + 13);
    }
  }, [status, items.lightning, enemyHp, guardian.name, advanceFloor, totalSolved, totalCorrect, bestStreak, streak, sessionIds, pushLog]);

  const handleUseUltimate = useCallback(() => {
    if (status !== 'playing' || ultCharge < 100) return;
    playUltimateFanfareSound();
    setUltCharge(0);
    setBurstKey((k) => k + 1);
    setHeroMood('excited');
    setHeroReactKey((k) => k + 1);
    setHeroHp((hp) => Math.min(maxHeroHp, hp + 1));
    const nextEnemyHp = enemyHp - 3;
    pushLog(
      `🌟 THIÊN THẠCH TRI THỨC! Gây -3 HP xuyên giáp lên ${guardian.name} & hồi +1 ❤️!`,
      'gold',
      '🌟 -3 ULTIMATE!',
      'bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-slate-950',
      'enemy'
    );
    if (nextEnemyHp <= 0) {
      advanceFloor(totalSolved + 1, totalCorrect + 1, Math.max(bestStreak, streak + 1), sessionIds, 25);
    } else {
      setEnemyHp(nextEnemyHp);
      setSalt((s) => s + 37);
    }
  }, [status, ultCharge, maxHeroHp, enemyHp, guardian.name, advanceFloor, totalSolved, totalCorrect, bestStreak, streak, sessionIds, pushLog]);

  // Tactical keyboard shortcuts Q/W/E/R
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || status !== 'playing') return;
      const k = e.key.toLowerCase();
      if (k === 'q') handleUsePotion();
      if (k === 'w') handleUseShield();
      if (k === 'e') handleUseLightning();
      if (k === 'r') handleUseUltimate();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, handleUsePotion, handleUseShield, handleUseLightning, handleUseUltimate]);

  const handleAnswer = (res) => {
    const isCorrect = res.correct > 0;
    const nextSolved = totalSolved + 1;
    const nextCorrect = totalCorrect + (isCorrect ? 1 : 0);
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const nextIds = [...sessionIds, ...(res.exerciseIds || [])];
    setTotalSolved(nextSolved);
    setTotalCorrect(nextCorrect);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setSessionIds(nextIds);

    if (isCorrect) {
      const crit = nextStreak >= 3;
      const weakBonus = isWeakPointTurn ? 1 : 0;
      const baseDmg = (crit ? 2 : 1) + weakBonus;
      const dmg = currentIntentId === 'guard' && !crit && !isWeakPointTurn ? 1 : baseDmg;
      const extraWeakCoins = isWeakPointTurn ? 15 : 0;
      const nextEnemyHp = enemyHp - dmg;

      setUltCharge((u) => Math.min(100, u + (isWeakPointTurn ? 45 : 35)));
      if (extraWeakCoins > 0) setCoinsLooted((c) => c + extraWeakCoins);

      setHeroMood(dmg >= 2 ? 'excited' : 'happy');
      setHeroReactKey((k) => k + 1);
      if (dmg >= 2) {
        playCritHitSound();
        setBurstKey((k) => k + 1);
      } else {
        playMatchSound();
      }
      pushLog(
        dmg >= 3
          ? `SIÊU CHÍ MẠNG + KHẮC HỆ! -${dmg} HP vào ${guardian.name} (+15🪙)!`
          : crit
          ? `CHÍ MẠNG ×2 (Combo ${nextStreak})! -${dmg} HP vào ${guardian.name}!`
          : isWeakPointTurn
          ? `🎯 ĐÒN KHẮC HỆ (${guardian.elementLabel})! -${dmg} HP & +15🪙!`
          : `Đòn chuẩn xác! -1 HP vào ${guardian.name}.`,
        dmg >= 2 ? 'gold' : 'hit',
        dmg >= 3 ? `💥 -${dmg} MEGA CRIT!` : dmg === 2 ? '💥 -2 CRIT!' : '⚔️ -1 HP',
        dmg >= 2 ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950' : 'bg-emerald-400 text-slate-950',
        'enemy'
      );
      if (nextEnemyHp <= 0) {
        advanceFloor(nextSolved, nextCorrect, nextBest, nextIds);
      } else {
        setEnemyHp(nextEnemyHp);
        setSalt((s) => s + 19);
      }
    } else if (shieldActive) {
      playShieldBlockSound();
      setShieldActive(false);
      setHeroMood('happy');
      setHeroReactKey((k) => k + 1);
      pushLog(`🛡️ Khiên Tri Thức chặn đứng hoàn toàn ${currentIntent.label} của ${guardian.name}!`, 'info', '🛡️ BLOCKED!', 'bg-cyan-400 text-slate-950', 'hero');
      setSalt((s) => s + 23);
    } else {
      playMismatchSound();
      const incomingDmg = currentIntent.dmg || 1;
      const nextHeroHp = Math.max(0, heroHp - incomingDmg);
      setHeroHp(nextHeroHp);
      if (currentIntentId === 'drain') {
        setUltCharge((u) => Math.max(0, u - 25));
      }
      setHeroMood('oops');
      setHeroReactKey((k) => k + 1);
      pushLog(
        `${guardian.name} tung ${currentIntent.label}! Bạn mất -${incomingDmg} ❤️.`,
        'dmg',
        incomingDmg >= 2 ? '🔥 -2 TRỌNG KÍCH!' : '💔 -1 HP',
        'bg-rose-500 text-white',
        'hero'
      );
      if (nextHeroHp <= 0) {
        finishTower(Math.max(1, floor - 1), nextSolved, nextCorrect, nextBest, nextIds, false, coinsLooted);
      } else {
        setSalt((s) => s + 23);
      }
    }
  };

  const restartTower = useCallback(
    (overrideCfg = levelCfg) => {
      const startHp = overrideCfg.playerStartHp || MAX_HERO_HP;
      const startEnemyHp = TOWER_GUARDIANS[0].hp + (overrideCfg.hpBonus || 0);
      setFloor(1);
      setHeroHp(startHp);
      setEnemyHp(startEnemyHp);
      setShieldActive(false);
      setUltCharge(0);
      setItems({ potion: 1, shield: 1, lightning: 1 });
      setStreak(0);
      setBestStreak(0);
      setTotalSolved(0);
      setTotalCorrect(0);
      setCoinsLooted(0);
      setStatus('playing');
      setSalt(Date.now());
      setTurnNum(1);
      setLastFx(null);
      setHeroMood('happy');
      setHeroReactKey(0);
      setBurstKey(0);
      setBattleLog([{ turn: 0, tone: 'info', text: `Khởi hành leo tháp Cấp ${overrideCfg.level}/100 (${overrideCfg.realm.name}) với 100% đề mới!` }]);
    },
    [levelCfg]
  );

  const guardianVisualState =
    lastFx?.target === 'enemy' ? 'hurt' : currentIntentId === 'heavy' || guardian.isBoss ? 'rage' : 'idle';

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="RPG CHIẾN THUẬT • 10 VỆ THẦN"
        badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/40"
        title="Chinh Phục Tháp Trí Tuệ"
        subtitle={`Kỷ lục: Tầng ${arenaState?.games?.towerBestFloor || 0}/10 • Chinh phục: ${arenaState?.games?.towerClears || 0} lần`}
        objective={`Tầng ${floor}: ${guardian.name} (${enemyHp}/${guardianMaxHp} HP) • Ý đồ: ${currentIntent.label}`}
        accentGrad="from-indigo-950 via-purple-950 to-rose-950"
        stats={[
          { label: 'Độ cao', value: `T${floor} / 10`, tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Sinh mệnh', value: `${heroHp}/${maxHeroHp} ❤️`, tone: 'border-rose-400/40 text-rose-200' },
          { label: 'Nộ Siêu Chiêu', value: `${ultCharge}% 🌟`, tone: ultCharge >= 100 ? 'border-yellow-300 text-yellow-200' : 'border-cyan-400/40 text-cyan-200' },
          { label: 'Chiến lợi phẩm', value: `+${coinsLooted} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' }
        ]}
        rules={TOWER_RULES}
        level100={{
          gameId: 'tower',
          level: gameLevel,
          onSelectLevel: (lv, cfg) => {
            setGameLevel(lv);
            restartTower(cfg);
          }
        }}
        shortcuts={[
          { key: 'Q', label: 'Hồi máu' },
          { key: 'W', label: 'Khiên' },
          { key: 'E', label: 'Tia sét' },
          { key: 'R', label: 'Siêu Chiêu' }
        ]}
        onClose={onClose}
      />

      <CoPlayLiveActionBar
        gameId="tower"
        modeBadge="⚔️ CO-OP PHÁ THÁP CHUNG BOSS"
        statusText={`Tầng ${floor}/10 • ${guardian.name} (${enemyHp}/${guardianMaxHp} HP) — Đánh phụ & hồi máu trực tiếp cho nhau!`}
        liveBanner={coopBanner}
        quickActions={[
          {
            id: 'coop_strike',
            emoji: '⚡',
            label: 'Đánh Phụ Boss (-1 HP)',
            tone: 'bg-amber-400 text-slate-950 border-amber-200',
            onClick: () => {
              coStudyRoom?.sendCoPlayGameAction('tower', 'boss_strike', { dmg: 1, floor }, { summary: `đánh phụ -1 HP Boss Tầng ${floor}!`, emoji: '⚡' });
              setCoopBanner('⚡ Đã gửi Tia Sét hỗ trợ -1 HP lên Boss máy đồng đội!');
            }
          },
          {
            id: 'coop_heal',
            emoji: '❤️',
            label: 'Hồi +1❤️ Cho Bạn',
            tone: 'bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-300/50 text-emerald-100',
            onClick: () => {
              coStudyRoom?.sendCoPlayGameAction('tower', 'team_heal', {}, { summary: 'hồi +1 ❤️ cho đồng đội!', emoji: '❤️' });
              setCoopBanner('❤️ Đã gửi +1 ❤️ sinh mệnh tiếp sức cho đồng đội!');
            }
          },
          {
            id: 'coop_shield',
            emoji: '🛡️',
            label: 'Bật Khiên Chung',
            onClick: () => {
              setShieldActive(true);
              coStudyRoom?.sendCoPlayGameAction('tower', 'team_shield', {}, { summary: 'bật Khiên bảo vệ cả đội!', emoji: '🛡️' });
              setCoopBanner('🛡️ Đã bật Khiên chung cho cả đội!');
            }
          }
        ]}
        choiceProposal={{
          title: `Chiến thuật Tầng ${floor} (${guardian.name}):`,
          subtitle: 'Chọn hướng đánh cùng đồng đội!',
          options: [
            { id: 'all_in', emoji: '⚔️', label: 'Tổng lực tung Siêu Chiêu!' },
            { id: 'defend', emoji: '🛡️', label: 'Bật Khiên thủ Trọng Kích!' },
            { id: 'switch_mono', emoji: '🎲', label: 'Đổi sang Cờ Tỉ Phú PvP', action: { kind: 'launch_game', gameId: 'monopoly' } },
            { id: 'switch_dino', emoji: '🦖', label: 'Đổi sang Đua Khủng Long', action: { kind: 'launch_game', gameId: 'dino_runner' } }
          ]
        }}
      />

      {/* Mobile-only Compact 10-Floor Horizontal Ribbon */}
      <div className="lg:hidden arena-panel rounded-2xl px-3 py-2.5">
        <div className="flex items-center justify-between text-[10px] font-black mb-1.5">
          <span className="text-amber-300 uppercase">Lộ Trình Tháp ({floor}/10)</span>
          <span className="text-cyan-300">{isWeakPointTurn ? '🎯 KHẮC HỆ +1 DMG!' : modeLabelMap[currentModeId]}</span>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {TOWER_GUARDIANS.map((g) => {
            const cleared = g.floor < floor || status === 'won';
            const active = g.floor === floor && status === 'playing';
            return (
              <div
                key={g.floor}
                className={`h-7 rounded-lg border flex items-center justify-center text-[10px] font-black ${
                  cleared ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100' :
                  active ? `arena-tile-3d bg-gradient-to-br ${g.color} border-white text-white shadow` :
                  'bg-slate-950/70 border-white/10 text-slate-500'
                }`}
              >
                {cleared ? '✓' : g.isBoss ? '👑' : g.floor}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
        {/* LEFT: Vertical Connected Tower Stepper */}
        <div className="order-3 lg:order-2 lg:col-span-4 xl:col-span-3 2xl:order-1 2xl:col-span-3 arena-panel rounded-3xl p-3 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-[11px] font-black tracking-wider text-amber-300 uppercase">Lộ Trình 10 Tầng</span>
            <span className="text-[10px] font-bold text-cyan-300">{Math.round(((floor - 1 + (status === 'won' ? 1 : 0)) / 10) * 100)}%</span>
          </div>
          <div className="relative space-y-1.5">
            {[...TOWER_GUARDIANS].reverse().map((g) => {
              const cleared = g.floor < floor || status === 'won';
              const active = g.floor === floor && status === 'playing';
              const gHp = g.hp + (levelCfg.hpBonus || 0);
              return (
                <div
                  key={g.floor}
                  className={`rounded-xl px-2.5 py-1.5 border flex items-center justify-between text-xs transition-all ${
                    cleared
                      ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                      : active
                      ? `bg-gradient-to-r ${g.color} border-white text-white font-black shadow-lg`
                      : 'bg-slate-950/70 border-white/10 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 text-center text-[10px] font-black opacity-85">F{g.floor}</span>
                    <span className="text-base">{g.emoji}</span>
                    <div className="truncate">
                      <div className="font-bold truncate text-[11px]">{g.name}</div>
                      {g.chest && <div className="text-[9.5px] opacity-90">{g.chest}</div>}
                    </div>
                  </div>
                  <span className="text-[10px] font-black shrink-0 ml-1">
                    {cleared ? '✓' : active ? '⚔️' : `${gHp}HP`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: AAA Illustrated RPG Stage + Exercise */}
        <div className="order-1 lg:order-1 lg:col-span-8 xl:col-span-9 2xl:order-2 2xl:col-span-6 space-y-3 sm:space-y-4">
          {status === 'playing' ? (
            <>
              <div className="relative arena-panel-accent arena-grid-bg arena-reticle rounded-3xl p-3.5 sm:p-5 space-y-3 sm:space-y-4 overflow-hidden">
                <CelebrationBurst burstKey={burstKey} />
                {/* Tactical Combat Telemetry Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-black">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-cyan-200">
                      Chiêu: {modeLabelMap[currentModeId]}
                    </span>
                    {isWeakPointTurn && (
                      <span data-tower-weakpoint="true" className="px-2 py-0.5 rounded-md bg-amber-400/25 border border-amber-300 text-amber-200">
                        🎯 KHẮC HỆ {guardian.elementLabel} (+1 DMG • +15🪙)
                      </span>
                    )}
                  </div>
                  <span data-tower-intent="true" className={`px-2 py-0.5 rounded-md border ${currentIntent.cls}`}>
                    Ý đồ địch: {currentIntent.icon} {currentIntent.label}
                  </span>
                </div>

                {lastFx && (
                  <div key={lastFx.id} className="flex justify-center">
                    <span className={`arena-pop-once px-3.5 py-1 rounded-full text-xs font-black shadow-lg ${lastFx.cls}`}>
                      {lastFx.text}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-11 gap-2.5 sm:gap-3 items-stretch">
                  {/* HERO */}
                  <div
                    key={lastFx?.target === 'hero' ? `h_${lastFx.id}` : 'hero_idle'}
                    className={`sm:col-span-5 arena-card-3d rounded-2xl bg-slate-950/85 border border-cyan-400/40 p-3 sm:p-3.5 flex flex-col justify-between gap-2 ${lastFx?.target === 'hero' ? 'arena-shake-once' : ''}`}
                  >
                    <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] font-black gap-1">
                      <span className="text-cyan-300 uppercase truncate">CHIẾN BINH</span>
                      {shieldActive && <span className="px-1.5 py-0.5 rounded bg-cyan-500/30 text-cyan-100 shrink-0">🛡️ KHIÊN</span>}
                    </div>
                    <div className="flex flex-col items-center py-0.5">
                      <KawaiiPetAvatar
                        stage={petEvo.stage}
                        accessory={arenaState?.pet?.equippedAccessory || 'none'}
                        mood={heroMood}
                        size={72}
                        reactKey={heroReactKey}
                      />
                      <div className="arena-pedestal-3d w-20 h-3 bg-gradient-to-r from-cyan-400/75 via-sky-300/80 to-indigo-400/75 -mt-1 mb-0.5" aria-hidden="true" />
                      <div className="text-xs sm:text-sm font-black text-white mt-0.5 truncate max-w-full">{arenaState?.pet?.name || 'Bông Sao'}</div>
                    </div>
                    <SegmentedBar
                      label="Sinh mệnh"
                      value={heroHp}
                      max={maxHeroHp}
                      heightCls="h-2.5"
                      activeCls="bg-gradient-to-r from-emerald-400 to-cyan-400 border-emerald-200/70"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <SegmentedBar
                        label={isCritReady ? '💥 CRIT ×2!' : `Crit ${comboCharge}/2`}
                        value={comboCharge}
                        max={2}
                        heightCls="h-1.5"
                        activeCls="bg-gradient-to-r from-amber-400 to-rose-500 border-amber-200"
                      />
                      <SegmentedBar
                        label={ultCharge >= 100 ? '🌟 ĐỦ NỘ!' : `Nộ ${ultCharge}%`}
                        value={Math.floor(ultCharge / 33)}
                        max={3}
                        heightCls="h-1.5"
                        activeCls="bg-gradient-to-r from-fuchsia-400 to-amber-300 border-yellow-200"
                      />
                    </div>
                  </div>

                  {/* VS DIVIDER (desktop) */}
                  <div className="hidden sm:flex sm:col-span-1 flex-col items-center justify-center gap-1 py-1">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-lg">
                      <Swords className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-black text-amber-300">{effectiveNextDamage} DMG</span>
                  </div>

                  {/* GUARDIAN (Bespoke Illustrated SVG Artwork!) */}
                  <div
                    key={lastFx?.target === 'enemy' ? `e_${lastFx.id}` : 'enemy_idle'}
                    className={`sm:col-span-5 arena-card-3d rounded-2xl bg-gradient-to-br ${guardian.color} p-[1.5px] shadow-xl ${lastFx?.target === 'enemy' ? 'arena-shake-once' : ''}`}
                  >
                    <div className="h-full rounded-[15px] bg-slate-950/92 p-3 sm:p-3.5 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] font-black gap-1">
                        <span className="text-rose-300 uppercase truncate">
                          {guardian.isBoss ? '👑 ĐẠI BOSS' : `VỆ THẦN T${floor} • ${guardian.elementLabel}`}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 shrink-0">
                          {currentIntent.icon} -{currentIntent.dmg}❤️
                        </span>
                      </div>
                      <div className="text-center py-0.5">
                        <TowerGuardianArt floor={guardian.floor} state={guardianVisualState} size={78} />
                        <div className="arena-pedestal-3d w-20 h-3 bg-gradient-to-r from-rose-500/75 via-amber-400/80 to-pink-500/75 mx-auto -mt-1 mb-0.5" aria-hidden="true" />
                        <div className="text-xs sm:text-sm font-black text-white mt-0.5 truncate">{guardian.name}</div>
                        <p className="text-[10px] italic text-amber-200/85 mt-0.5 line-clamp-1 hidden sm:block">“{guardian.quote}”</p>
                      </div>
                      <SegmentedBar
                        label={`HP ${enemyHp}/${guardianMaxHp}`}
                        value={enemyHp}
                        max={guardianMaxHp}
                        heightCls="h-2.5"
                        activeCls="bg-gradient-to-r from-rose-500 to-amber-400 border-rose-200/70"
                      />
                      <div className="text-[9.5px] sm:text-[10px] text-center font-bold text-amber-300">
                        +{guardian.rewardCoins} 🪙 • Đòn kế: {effectiveNextDamage} DMG
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile-only Even 2×2 Skill Deck */}
              <div className="lg:hidden grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={items.potion <= 0 || heroHp >= maxHeroHp}
                  onClick={handleUsePotion}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2.5 py-2 border border-emerald-400/45 bg-emerald-950/65 flex items-center justify-between disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-emerald-100">🧪 Máu ×{items.potion}</span>
                  <span className="text-[9.5px] text-emerald-300">+1 ❤️</span>
                </button>
                <button
                  type="button"
                  disabled={items.shield <= 0 || shieldActive}
                  onClick={handleUseShield}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2.5 py-2 border border-cyan-400/45 bg-cyan-950/65 flex items-center justify-between disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-cyan-100">🛡️ Khiên ×{items.shield}</span>
                  <span className="text-[9.5px] text-cyan-300">{shieldActive ? 'Đang bật' : 'Chặn 100%'}</span>
                </button>
                <button
                  type="button"
                  disabled={items.lightning <= 0}
                  onClick={handleUseLightning}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2.5 py-2 border border-amber-400/45 bg-amber-950/65 flex items-center justify-between disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-amber-100">⚡ Sét ×{items.lightning}</span>
                  <span className="text-[9.5px] text-amber-300">-1 HP</span>
                </button>
                <button
                  type="button"
                  disabled={ultCharge < 100}
                  onClick={handleUseUltimate}
                  className={`arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2.5 py-2 border flex items-center justify-between disabled:opacity-35 cursor-pointer ${
                    ultCharge >= 100
                      ? 'bg-gradient-to-r from-amber-400 to-pink-500 border-white text-slate-950'
                      : 'bg-fuchsia-950/65 border-fuchsia-400/40 text-fuchsia-100'
                  }`}
                >
                  <span className="text-xs font-black">🌟 Siêu Chiêu</span>
                  <span className="text-[9.5px] font-black">{ultCharge >= 100 ? '-3 HP!' : `${ultCharge}%`}</span>
                </button>
              </div>

              <SuperExerciseRunner
                key={`tower_v4_${floor}_${enemyHp}_${salt}`}
                exercises={questionBatch}
                title={`Lượt #${turnNum} — Tấn Công ${guardian.name}`}
                subtitle={`Đúng gây ${effectiveNextDamage} HP${isWeakPointTurn ? ' (KHẮC HỆ!)' : ''} • Sai mất ${shieldActive ? '0 HP (Khiên chặn!)' : `${currentIntent.dmg} HP`}`}
                tier={Math.max(tier, levelCfg.academicTier)}
                secondsPerQuestion={levelCfg.questionTimerSec}
                singleQuestionMode
                onComplete={handleAnswer}
                onCancel={onClose}
              />
            </>
          ) : (
            <div className="arena-panel-accent rounded-3xl p-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-2xl">
                <Crown className="w-10 h-10" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-amber-300">
                {status === 'won' ? 'CHINH PHỤC ĐỈNH THÁP 10 TẦNG!' : `Dừng Chân Tại Tầng ${floor}`}
              </h3>
              <div className="grid grid-cols-4 gap-2.5 max-w-lg mx-auto">
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Đòn đúng</div><div className="text-base font-black text-emerald-300">{totalCorrect}/{totalSolved}</div></div>
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Combo Max</div><div className="text-base font-black text-amber-300">🔥 {bestStreak}</div></div>
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Xu nhặt</div><div className="text-base font-black text-yellow-300">+{coinsLooted}</div></div>
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Cấp độ</div><div className="text-base font-black text-cyan-300">Lv{gameLevel}</div></div>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button type="button" data-sparkle-click="true" onClick={() => restartTower(levelCfg)} className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 font-black text-sm cursor-pointer">
                  ▶ Leo Tháp Mới (Đề Khác)
                </button>
                <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
                  Quay Về Sảnh
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Even 4-Skill Action Deck + Combat Log */}
        <div className="order-2 lg:order-3 lg:col-span-12 2xl:col-span-3 grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-1 gap-3 sm:gap-4">
          <div className="hidden lg:block arena-panel rounded-3xl p-4 space-y-2.5">
            <div className="text-[11px] font-black tracking-wider text-cyan-300 uppercase pb-1.5 border-b border-white/10 flex items-center justify-between">
              <span>4 Kỹ Năng Chiến Thuật</span>
              <span className="text-amber-300">Q • W • E • R</span>
            </div>
            <button
              type="button"
              disabled={status !== 'playing' || items.potion <= 0 || heroHp >= maxHeroHp}
              data-sparkle-click="true"
              onClick={handleUsePotion}
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-2.5 border border-emerald-400/40 bg-emerald-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-emerald-300" />
                <div>
                  <div className="text-xs font-black text-emerald-100">Bình Hồi Máu</div>
                  <div className="text-[10px] text-emerald-300/80">Hồi +1 ❤️ sinh mệnh</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5"><kbd className="arena-kbd">Q</kbd><span className="text-xs font-black">×{items.potion}</span></div>
            </button>

            <button
              type="button"
              disabled={status !== 'playing' || items.shield <= 0 || shieldActive}
              data-sparkle-click="true"
              onClick={handleUseShield}
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-2.5 border border-cyan-400/40 bg-cyan-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-cyan-300" />
                <div>
                  <div className="text-xs font-black text-cyan-100">Khiên Tri Thức</div>
                  <div className="text-[10px] text-cyan-300/80">Chặn 100% sát thương địch</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5"><kbd className="arena-kbd">W</kbd><span className="text-xs font-black">×{items.shield}</span></div>
            </button>

            <button
              type="button"
              disabled={status !== 'playing' || items.lightning <= 0}
              data-sparkle-click="true"
              onClick={handleUseLightning}
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-2.5 border border-amber-400/40 bg-amber-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-300" />
                <div>
                  <div className="text-xs font-black text-amber-100">Tia Sét Xuyên Giáp</div>
                  <div className="text-[10px] text-amber-300/80">Trừ thẳng 1 HP quái</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5"><kbd className="arena-kbd">E</kbd><span className="text-xs font-black">×{items.lightning}</span></div>
            </button>

            <button
              type="button"
              data-tower-ultimate-btn="true"
              disabled={status !== 'playing' || ultCharge < 100}
              data-sparkle-click="true"
              onClick={handleUseUltimate}
              className={`arena-tactile-btn arena-btn-3d w-full rounded-2xl p-2.5 border text-left flex items-center justify-between disabled:opacity-40 cursor-pointer ${
                ultCharge >= 100
                  ? 'bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 border-white text-slate-950 shadow-lg'
                  : 'bg-fuchsia-950/50 border-fuchsia-400/40 text-fuchsia-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {ultCharge >= 100 ? <Flame className="w-4 h-4 text-slate-950" /> : <Sparkles className="w-4 h-4 text-fuchsia-300" />}
                <div>
                  <div className="text-xs font-black">Thiên Thạch Tri Thức</div>
                  <div className={`text-[10px] ${ultCharge >= 100 ? 'text-slate-900 font-bold' : 'text-fuchsia-300/80'}`}>
                    Gây -3 HP xuyên giáp + hồi 1❤️
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="arena-kbd">R</kbd>
                <span className="text-xs font-black">{ultCharge}%</span>
              </div>
            </button>
          </div>

          <div className="arena-panel rounded-3xl p-4 space-y-2">
            <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase flex items-center gap-1.5 pb-1.5 border-b border-white/10">
              <ScrollText className="w-3.5 h-3.5" />
              <span>Nhật Ký Chiến Đấu</span>
            </div>
            <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1 text-[11px]">
              {battleLog.map((b, i) => {
                const toneCls =
                  b.tone === 'hit' ? 'text-emerald-200 border-emerald-400/30 bg-emerald-500/10' :
                  b.tone === 'gold' ? 'text-amber-200 border-amber-400/35 bg-amber-500/10' :
                  b.tone === 'dmg' ? 'text-rose-200 border-rose-400/35 bg-rose-500/10' :
                  b.tone === 'heal' ? 'text-cyan-200 border-cyan-400/30 bg-cyan-500/10' :
                  'text-slate-300 border-white/10 bg-white/5';
                return (
                  <div key={i} className={`rounded-lg border px-2.5 py-1.5 ${toneCls}`}>
                    <span className="font-black opacity-70 mr-1.5">#{b.turn}</span>
                    <span>{b.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
