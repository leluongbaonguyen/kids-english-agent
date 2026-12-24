import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Swords, Shield, Zap, Heart, Crown, ScrollText } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, SegmentedBar, KawaiiPetAvatar, CelebrationBurst } from './GameStudioHud.jsx';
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
  playHintSound
} from '../../utils/gameAudio.js';

const towerLevelEngine = getGameLevelEngine('tower');

const MAX_HERO_HP = 4;

const TOWER_RULES = [
  { title: 'Công thức sát thương', detail: 'Mỗi câu đúng gây 1 HP. Nạp đủ chuỗi 2 (2/2), đòn đúng thứ 3 trở đi trở thành CHÍ MẠNG ×2 DMG!' },
  { title: '10 Vệ Thần & Rương Mốc', detail: 'Tầng 1–4: 1 HP • Tầng 5–9: 2 HP • Boss Tầng 10: 3 HP. Hạ Tầng 3 nhận +1 Bình Máu, hạ Tầng 6 nhận +1 Khiên & +1 Tia Sét.' },
  { title: 'Kỹ năng chiến thuật', detail: '[Q] Bình Máu (+1❤️) • [W] Khiên (chặn 1 đòn phản công khi trả lời sai) • [E] Tia Sét (gây thẳng 1 HP không cần giải).' }
];

export default function TowerArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => towerLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => towerLevelEngine.getConfig(gameLevel), [gameLevel]);
  const [floor, setFloor] = useState(1);
  const [heroHp, setHeroHp] = useState(() => towerLevelEngine.getConfig(towerLevelEngine.getProgress().currentLevel).playerStartHp || MAX_HERO_HP);
  const [enemyHp, setEnemyHp] = useState(() => TOWER_GUARDIANS[0].hp + (towerLevelEngine.getConfig(towerLevelEngine.getProgress().currentLevel).hpBonus || 0));
  const [shieldActive, setShieldActive] = useState(false);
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
    { turn: 0, tone: 'info', text: 'Tiến vào Tháp Trí Tuệ. Hạ 10 Vệ Thần để chinh phục đỉnh tháp!' }
  ]);

  const guardian = TOWER_GUARDIANS[floor - 1] || TOWER_GUARDIANS[0];
  const petEvo = getPetEvolution(arenaState?.pet?.xp || 0);
  const nextDamage = streak >= 2 ? 2 : 1;
  const comboCharge = Math.min(2, streak);
  const currentModeId = guardian.isBoss
    ? (enemyHp === 1 ? 'vi_to_build' : enemyHp === 2 ? 'write_hanzi' : 'translate')
    : ['mcq', 'scramble', 'translate', 'image_guess', 'write_hanzi', 'vi_to_build'][(floor + enemyHp) % 6];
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
      setBattleLog((prev) => [{ turn: n, tone, text }, ...prev].slice(0, 12));
      return n + 1;
    });
    if (fxText) {
      setLastFx({ id: Date.now() + Math.random(), text: fxText, cls: fxCls, target });
    }
  }, []);

  const questionBatch = useMemo(() => {
    const modeCycle = ['mcq', 'scramble', 'translate', 'image_guess', 'write_hanzi', 'vi_to_build'];
    const modeId = guardian.isBoss
      ? (enemyHp === 1 ? 'vi_to_build' : enemyHp === 2 ? 'write_hanzi' : 'translate')
      : modeCycle[(floor + enemyHp) % modeCycle.length];
    const effTier = Math.min(8, Math.max(tier, levelCfg.academicTier) + (floor >= 8 ? 1 : 0));
    return getNextUniqueExerciseBatch({
      mode: modeId,
      langFilter,
      tier: effTier,
      count: 1,
      seenIds: [...(arenaState?.seenByMode?.[modeId] || []), ...sessionIds],
      sessionSalt: salt + floor * 911 + enemyHp * 73 + gameLevel * 17
    });
  }, [floor, enemyHp, guardian.isBoss, tier, levelCfg.academicTier, gameLevel, langFilter, arenaState, sessionIds, salt]);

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
    (solved, correct, maxStrk, ids) => {
      const nextLoot = coinsLooted + guardian.rewardCoins;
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
        setFloor(nextFloor);
        setEnemyHp(nextG.hp);
        setSalt((s) => s + 29);
        pushLog(`Lên Tầng ${nextFloor}: Đối đầu ${nextG.name} (${nextG.hp} HP).`, 'info');
      }
    },
    [floor, guardian, finishTower, pushLog, coinsLooted]
  );

  const handleUsePotion = useCallback(() => {
    if (status !== 'playing' || items.potion <= 0 || heroHp >= MAX_HERO_HP) return;
    playMatchSound();
    setItems((it) => ({ ...it, potion: it.potion - 1 }));
    setHeroHp((hp) => Math.min(MAX_HERO_HP, hp + 1));
    pushLog('Dùng Bình Hồi Máu: +1 HP sinh mệnh.', 'heal', '🧪 +1 HP', 'bg-emerald-500 text-slate-950');
  }, [status, items.potion, heroHp, pushLog]);

  const handleUseShield = useCallback(() => {
    if (status !== 'playing' || items.shield <= 0 || shieldActive) return;
    playHintSound();
    setItems((it) => ({ ...it, shield: it.shield - 1 }));
    setShieldActive(true);
    pushLog('Kích hoạt Khiên Tri Thức: Chặn 1 đòn sai kế tiếp.', 'info', '🛡️ SHIELD ON', 'bg-cyan-400 text-slate-950');
  }, [status, items.shield, shieldActive, pushLog]);

  const handleUseLightning = useCallback(() => {
    if (status !== 'playing' || items.lightning <= 0) return;
    playClickSound();
    setItems((it) => ({ ...it, lightning: it.lightning - 1 }));
    const nextEnemyHp = enemyHp - 1;
    pushLog(`Tia Sét Chí Mạng gây -1 HP lên ${guardian.name}!`, 'gold', '⚡ -1 HP', 'bg-amber-400 text-slate-950');
    if (nextEnemyHp <= 0) {
      advanceFloor(totalSolved + 1, totalCorrect + 1, Math.max(bestStreak, streak + 1), sessionIds);
    } else {
      setEnemyHp(nextEnemyHp);
      setSalt((s) => s + 13);
    }
  }, [status, items.lightning, enemyHp, guardian.name, advanceFloor, totalSolved, totalCorrect, bestStreak, streak, sessionIds, pushLog]);

  // Tactical keyboard shortcuts Q/W/E
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || status !== 'playing') return;
      if (e.key === 'q' || e.key === 'Q') handleUsePotion();
      if (e.key === 'w' || e.key === 'W') handleUseShield();
      if (e.key === 'e' || e.key === 'E') handleUseLightning();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, handleUsePotion, handleUseShield, handleUseLightning]);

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
      const dmg = nextStreak >= 3 ? 2 : 1;
      const nextEnemyHp = enemyHp - dmg;
      setHeroMood(dmg >= 2 ? 'excited' : 'happy');
      setHeroReactKey((k) => k + 1);
      if (dmg >= 2) setBurstKey((k) => k + 1);
      pushLog(
        dmg >= 2
          ? `CHÍ MẠNG ×2 (Combo ${nextStreak})! -${dmg} HP vào ${guardian.name}!`
          : `Đòn chuẩn xác! -1 HP vào ${guardian.name}.`,
        dmg >= 2 ? 'gold' : 'hit',
        dmg >= 2 ? '💥 -2 CRIT!' : '⚔️ -1 HP',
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
      setShieldActive(false);
      setHeroMood('happy');
      setHeroReactKey((k) => k + 1);
      pushLog(`Khiên Tri Thức chặn đứng đòn phản công của ${guardian.name}!`, 'info', '🛡️ BLOCKED!', 'bg-cyan-400 text-slate-950', 'hero');
      setSalt((s) => s + 23);
    } else {
      playMismatchSound();
      const nextHeroHp = heroHp - 1;
      setHeroHp(nextHeroHp);
      setHeroMood('oops');
      setHeroReactKey((k) => k + 1);
      pushLog(`${guardian.name} phản công! Bạn mất -1 HP.`, 'dmg', '💔 -1 HP', 'bg-rose-500 text-white', 'hero');
      if (nextHeroHp <= 0) {
        finishTower(Math.max(1, floor - 1), nextSolved, nextCorrect, nextBest, nextIds, false, coinsLooted);
      } else {
        setSalt((s) => s + 23);
      }
    }
  };

  const restartTower = () => {
    setFloor(1); setHeroHp(MAX_HERO_HP); setEnemyHp(TOWER_GUARDIANS[0].hp);
    setShieldActive(false); setItems({ potion: 1, shield: 1, lightning: 1 });
    setStreak(0); setBestStreak(0); setTotalSolved(0); setTotalCorrect(0);
    setCoinsLooted(0); setStatus('playing'); setSalt(Date.now()); setTurnNum(1);
    setLastFx(null); setHeroMood('happy'); setHeroReactKey(0); setBurstKey(0);
    setBattleLog([{ turn: 0, tone: 'info', text: 'Khởi hành leo tháp mới với 100% câu hỏi mới!' }]);
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="RPG CHIẾN THUẬT • 10 TẦNG"
        badgeCls="bg-amber-500/20 text-amber-200 border-amber-400/40"
        title="Chinh Phục Tháp Trí Tuệ"
        subtitle={`Kỷ lục cá nhân: Tầng ${arenaState?.games?.towerBestFloor || 0}/10 • Thắng đỉnh tháp: ${arenaState?.games?.towerClears || 0} lần`}
        objective={`Mục tiêu Tầng ${floor}: Hạ ${guardian.name} (${enemyHp}/${guardian.hp} HP) • Đòn kế tiếp nếu đúng: ${nextDamage} DMG`}
        accentGrad="from-indigo-950 via-purple-950 to-rose-950"
        stats={[
          { label: 'Độ cao', value: `T${floor} / 10`, tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Sinh mệnh', value: `${heroHp} / ${MAX_HERO_HP} ❤️`, tone: 'border-rose-400/40 text-rose-200' },
          { label: 'Combo', value: `🔥 ${streak}`, tone: 'border-orange-400/40 text-orange-200' },
          { label: 'Chiến lợi phẩm', value: `+${coinsLooted} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' }
        ]}
        rules={TOWER_RULES}
        level100={{
          gameId: 'tower',
          level: gameLevel,
          onSelectLevel: (lv, cfg) => {
            setGameLevel(lv);
            setFloor(1);
            setHeroHp(cfg.playerStartHp || MAX_HERO_HP);
            setEnemyHp(TOWER_GUARDIANS[0].hp + (cfg.hpBonus || 0));
            setStatus('playing');
            setSalt(Date.now());
          }
        }}
        shortcuts={[
          { key: 'Q', label: 'Hồi máu' },
          { key: 'W', label: 'Khiên' },
          { key: 'E', label: 'Tia sét' }
        ]}
        onClose={onClose}
      />

      {/* Mobile-only Compact 10-Floor Horizontal Ribbon (so battle stage appears FIRST on phones!) */}
      <div className="lg:hidden arena-panel rounded-2xl px-3 py-2.5">
        <div className="flex items-center justify-between text-[10px] font-black mb-1.5">
          <span className="text-amber-300 uppercase">Lộ Trình Tháp ({floor}/10)</span>
          <span className="text-cyan-300">Chiêu kế: {modeLabelMap[currentModeId]}</span>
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
        {/* LEFT (2XL) / Stacked inside Side Rail (<2XL): Vertical Connected Tower Stepper */}
        <div className="order-3 lg:order-2 lg:col-span-4 xl:col-span-3 2xl:order-1 2xl:col-span-3 arena-panel rounded-3xl p-3 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-[11px] font-black tracking-wider text-amber-300 uppercase">Lộ Trình Tháp</span>
            <span className="text-[10px] font-bold text-cyan-300">{Math.round(((floor - 1 + (status === 'won' ? 1 : 0)) / 10) * 100)}%</span>
          </div>
          <div className="relative space-y-1.5">
            {[...TOWER_GUARDIANS].reverse().map((g) => {
              const cleared = g.floor < floor || status === 'won';
              const active = g.floor === floor && status === 'playing';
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
                    {cleared ? '✓' : active ? '⚔️' : `${g.hp}HP`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER (Desktop) / FIRST (Mobile): Wide Tactical RPG Stage + Exercise (plenty of room on 1280px laptops!) */}
        <div className="order-1 lg:order-1 lg:col-span-8 xl:col-span-9 2xl:order-2 2xl:col-span-6 space-y-3 sm:space-y-4">
          {status === 'playing' ? (
            <>
              <div className="relative arena-panel-accent arena-grid-bg arena-reticle rounded-3xl p-3.5 sm:p-5 space-y-3 sm:space-y-4 overflow-hidden">
                <CelebrationBurst burstKey={burstKey} />
                <div className="flex items-center justify-between gap-2 text-[10px] font-black">
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-cyan-200">
                    Đòn sắp ra: {modeLabelMap[currentModeId]}
                  </span>
                  {guardian.isBoss && (
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/30 border border-rose-300 text-rose-100">
                      🔥 BOSS PHASE {4 - enemyHp}/3
                    </span>
                  )}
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
                      {shieldActive && <span className="px-1.5 py-0.5 rounded bg-cyan-500/30 text-cyan-100 shrink-0">🛡️</span>}
                    </div>
                    <div className="flex flex-col items-center py-0.5">
                      <KawaiiPetAvatar
                        stage={petEvo.stage}
                        accessory={arenaState?.pet?.equippedAccessory || 'none'}
                        mood={heroMood}
                        size={64}
                        reactKey={heroReactKey}
                      />
                      <div className="arena-pedestal-3d w-16 h-3 bg-gradient-to-r from-cyan-400/75 via-sky-300/80 to-indigo-400/75 -mt-1 mb-0.5" aria-hidden="true" />
                      <div className="text-xs sm:text-sm font-black text-white mt-0.5 truncate max-w-full">{arenaState?.pet?.name || 'Bông Sao'}</div>
                    </div>
                    <SegmentedBar
                      label="HP"
                      value={heroHp}
                      max={MAX_HERO_HP}
                      heightCls="h-2.5"
                      activeCls="bg-gradient-to-r from-emerald-400 to-cyan-400 border-emerald-200/70"
                    />
                    <SegmentedBar
                      label={streak >= 2 ? '💥 Sẵn ×2 CRIT!' : 'Nạp ×2 CRIT'}
                      value={comboCharge}
                      max={2}
                      heightCls="h-2"
                      activeCls="bg-gradient-to-r from-amber-400 to-rose-500 border-amber-200"
                    />
                  </div>

                  {/* VS DIVIDER (desktop) */}
                  <div className="hidden sm:flex sm:col-span-1 flex-col items-center justify-center gap-1 py-1">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-lg">
                      <Swords className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-black text-amber-300">{nextDamage} DMG</span>
                  </div>

                  {/* GUARDIAN */}
                  <div
                    key={lastFx?.target === 'enemy' ? `e_${lastFx.id}` : 'enemy_idle'}
                    className={`sm:col-span-5 arena-card-3d rounded-2xl bg-gradient-to-br ${guardian.color} p-[1.5px] shadow-xl ${lastFx?.target === 'enemy' ? 'arena-shake-once' : ''}`}
                  >
                    <div className="h-full rounded-[15px] bg-slate-950/92 p-3 sm:p-3.5 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] font-black gap-1">
                        <span className="text-rose-300 uppercase truncate">{guardian.isBoss ? '👑 BOSS' : `VỆ THẦN T${floor}`}</span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 shrink-0">-1❤️</span>
                      </div>
                      <div className="text-center py-0.5">
                        <div className="text-4xl sm:text-5xl select-none">{guardian.emoji}</div>
                        <div className="arena-pedestal-3d w-16 h-3 bg-gradient-to-r from-rose-500/75 via-amber-400/80 to-pink-500/75 mx-auto mt-0.5 mb-0.5" aria-hidden="true" />
                        <div className="text-xs sm:text-sm font-black text-white mt-1 truncate">{guardian.name}</div>
                        <p className="text-[10px] italic text-amber-200/85 mt-0.5 line-clamp-2 hidden sm:block">“{guardian.quote}”</p>
                      </div>
                      <SegmentedBar
                        label="HP Quái"
                        value={enemyHp}
                        max={guardian.hp}
                        heightCls="h-2.5"
                        activeCls="bg-gradient-to-r from-rose-500 to-amber-400 border-rose-200/70"
                      />
                      <div className="text-[9.5px] sm:text-[10px] text-center font-bold text-amber-300">
                        +{guardian.rewardCoins} 🪙 • Đòn: {nextDamage} DMG
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile-only 1-Thumb Inline 3-Skill Deck */}
              <div className="lg:hidden grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={items.potion <= 0 || heroHp >= MAX_HERO_HP}
                  onClick={handleUsePotion}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2 py-2 border border-emerald-400/45 bg-emerald-950/65 flex flex-col items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-emerald-100">🧪 Máu ×{items.potion}</span>
                  <span className="text-[9px] text-emerald-300">+1 ❤️</span>
                </button>
                <button
                  type="button"
                  disabled={items.shield <= 0 || shieldActive}
                  onClick={handleUseShield}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2 py-2 border border-cyan-400/45 bg-cyan-950/65 flex flex-col items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-cyan-100">🛡️ Khiên ×{items.shield}</span>
                  <span className="text-[9px] text-cyan-300">{shieldActive ? 'Đang bật!' : 'Chặn 1 sai'}</span>
                </button>
                <button
                  type="button"
                  disabled={items.lightning <= 0}
                  onClick={handleUseLightning}
                  className="arena-tactile-btn arena-tile-3d min-h-[44px] rounded-2xl px-2 py-2 border border-amber-400/45 bg-amber-950/65 flex flex-col items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <span className="text-xs font-black text-amber-100">⚡ Sét ×{items.lightning}</span>
                  <span className="text-[9px] text-amber-300">-1 HP quái</span>
                </button>
              </div>

              <SuperExerciseRunner
                key={`tower_v3_${floor}_${enemyHp}_${salt}`}
                exercises={questionBatch}
                title={`Lượt #${turnNum} — Tấn Công ${guardian.name}`}
                subtitle={`Trả lời đúng gây ${nextDamage} HP • Trả lời sai mất ${shieldActive ? '0 HP (Khiên chặn!)' : '1 HP'}`}
                tier={tier}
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
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Đòn đúng</div><div className="text-base font-black text-emerald-300">{totalCorrect}/{totalSolved}</div></div>
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Combo Max</div><div className="text-base font-black text-amber-300">🔥 {bestStreak}</div></div>
                <div className="rounded-xl bg-white/10 p-2.5"><div className="text-[10px] text-slate-300">Xu nhặt</div><div className="text-base font-black text-yellow-300">+{coinsLooted}</div></div>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button type="button" data-sparkle-click="true" onClick={restartTower} className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 font-black text-sm cursor-pointer">
                  ▶ Leo Tháp Mới (Đề Khác)
                </button>
                <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
                  Quay Về Sảnh
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT (2XL) / Side Action Deck & Log (lg/xl compact) */}
        <div className="order-2 lg:order-3 lg:col-span-12 2xl:col-span-3 grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-1 gap-3 sm:gap-4">
          <div className="hidden lg:block arena-panel rounded-3xl p-4 space-y-2.5">
            <div className="text-[11px] font-black tracking-wider text-cyan-300 uppercase pb-1.5 border-b border-white/10">
              Bảng Kỹ Năng (Action Deck)
            </div>
            <button
              type="button"
              disabled={status !== 'playing' || items.potion <= 0 || heroHp >= MAX_HERO_HP}
              data-sparkle-click="true"
              onClick={handleUsePotion}
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-3 border border-emerald-400/40 bg-emerald-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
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
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-3 border border-cyan-400/40 bg-cyan-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-cyan-300" />
                <div>
                  <div className="text-xs font-black text-cyan-100">Khiên Tri Thức</div>
                  <div className="text-[10px] text-cyan-300/80">Chặn 1 đòn sai kế tiếp</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5"><kbd className="arena-kbd">W</kbd><span className="text-xs font-black">×{items.shield}</span></div>
            </button>

            <button
              type="button"
              disabled={status !== 'playing' || items.lightning <= 0}
              data-sparkle-click="true"
              onClick={handleUseLightning}
              className="arena-tactile-btn arena-btn-3d w-full rounded-2xl p-3 border border-amber-400/40 bg-amber-950/50 text-left flex items-center justify-between disabled:opacity-35 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-300" />
                <div>
                  <div className="text-xs font-black text-amber-100">Tia Sét Chí Mạng</div>
                  <div className="text-[10px] text-amber-300/80">Trừ thẳng 1 HP quái</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5"><kbd className="arena-kbd">E</kbd><span className="text-xs font-black">×{items.lightning}</span></div>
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
