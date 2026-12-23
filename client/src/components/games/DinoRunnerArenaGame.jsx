import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Zap,
  Wrench,
  Sparkles,
  Crown,
  Gift
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import FoldableSection from '../FoldableSection.jsx';
import { GameTopBar } from './GameStudioHud.jsx';
import { getNextUniqueExerciseBatch, getPetEvolution } from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  DINO_UPGRADE_STORAGE_KEY,
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  GATE_INTERVAL_M,
  BOSS_WAVE_INTERVAL_M,
  DINO_BIOMES,
  DINO_OBSTACLES,
  DINO_UPGRADE_TRACKS,
  DINO_ACCESSORIES,
  DINO_MILESTONES,
  getEffectiveSpecies,
  getInfiniteBiomeAtDistance,
  getUpgradeCost,
  loadDinoSave,
  persistDinoSave,
  computeInfiniteSpeed,
  computeDashCooldownSec,
  computeFeverDurationSec,
  computeCoinMultiplier,
  computeMaxJumps,
  pickNextObstacleWave,
  buildBossMiniWave
} from '../../services/dinoRunnerEngine.js';
import { renderDinoFrame } from './dinoCanvasRenderer.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound
} from '../../utils/gameAudio.js';

const DINO_RULES = [
  {
    title: 'Chạy Vô Cực ∞ — 8 Vùng Đất & 12 Chướng Ngại',
    detail:
      'Đường chạy không điểm cuối (0m → ∞), luân chuyển 8 vùng đất tuyệt đẹp mỗi 350m theo Vòng Vô Cực (∞1, ∞2, ∞3...). Tốc độ tăng mượt mà theo đường cong giới hạn để luôn né được công bằng dù ở 10,000m+!'
  },
  {
    title: 'Điều Khiển Nhảy ×2/×3, Cúi Né & ⚡ Lướt Xung Kích',
    detail:
      'Space / ↑ / W (hoặc chạm màn hình) để Nhảy Đôi (lên Lò Xo Lv4 mở NHẢY 3 BẬC!). ↓ / S (hoặc vuốt xuống) để Cúi chui dưới tia Laser. Shift / E để ⚡ Lướt Xung Kích xuyên phá chướng ngại! Đạp lên Nấm 🍄 để bật siêu cao ăn Ngọc!'
  },
  {
    title: '🌈 Siêu Fever Cầu Vồng ×3, Cổng Tri Thức & Nâng Cấp Vô Cực ∞',
    detail:
      'Ăn Sao ⭐, Ngọc 💎 và né đỉnh để đầy thanh Fever → tự kích hoạt Bất Tử Cầu Vồng ×3 điểm! Mỗi 250m qua Cổng Tri Thức giải 1 câu song ngữ nhận Xu & Turbo; va chạm có thể giải 1 câu để HỒI SINH VÔ HẠN!'
  }
];

function safeSfx(fn) {
  try {
    fn?.();
  } catch {}
}

function createInitialEngine(save) {
  const startShields = Math.min(6, Math.max(0, (save?.shieldLv || 1) - 1));
  return {
    y: GROUND_Y,
    vy: 0,
    jumpsUsed: 0,
    coyoteSec: 0,
    jumpBufferSec: 0,
    ducking: false,
    dist: 0,
    scrollPx: 0,
    score: 0,
    coins: 0,
    shields: startShields,
    turboSec: 0,
    feverPct: 0,
    feverSec: 0,
    magnetSec: 0,
    dashSec: 0,
    dashCd: 0,
    happySec: 0,
    shakeSec: 0,
    combo: 0,
    maxCombo: 0,
    dodgedCount: 0,
    speed: 335,
    nextGateDist: GATE_INTERVAL_M,
    nextBossDist: BOSS_WAVE_INTERVAL_M,
    nextChestDist: 500,
    bossWaveIdx: 0,
    lastBiomeIdx: 0,
    spawnCooldown: 0.85,
    obstacles: [],
    collectibles: [],
    particles: [],
    popups: [],
    frameTick: 0
  };
}

export default function DinoRunnerArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const pet = arenaState?.pet || { name: 'Bông Sao', xp: 0, equippedAccessory: 'none' };
  const petEvo = getPetEvolution(pet.xp || 0);
  const persistedSeen = useMemo(() => arenaState?.seenByMode?.mixed || [], [arenaState?.seenByMode?.mixed]);

  const [dinoSave, setDinoSave] = useState(() => loadDinoSave());
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'gate' | 'crashed'
  const [distance, setDistance] = useState(0);
  const [score, setScore] = useState(0);
  const [runCoins, setRunCoins] = useState(0);
  const [shields, setShields] = useState(() => Math.min(6, Math.max(0, dinoSave.shieldLv - 1)));
  const [feverPct, setFeverPct] = useState(0);
  const [feverLeft, setFeverLeft] = useState(0);
  const [turboLeft, setTurboLeft] = useState(0);
  const [magnetLeft, setMagnetLeft] = useState(0);
  const [dashCdLeft, setDashCdLeft] = useState(0);
  const [combo, setCombo] = useState(0);
  const [dodgedRun, setDodgedRun] = useState(0);
  const [reviveUsed, setReviveUsed] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [activeChallenge, setActiveChallenge] = useState(null); // { kind: 'gate' | 'revive', exercise }
  const [workshopTab, setWorkshopTab] = useState('upgrades'); // 'upgrades' | 'wardrobe'
  const [bossAlert, setBossAlert] = useState(null); // { title, subtitle }
  const [bannerTip, setBannerTip] = useState('');

  const canvasRef = useRef(null);
  const workshopAnchorRef = useRef(null);
  const touchStartYRef = useRef(null);
  const saveRef = useRef(dinoSave);
  saveRef.current = dinoSave;

  const engineRef = useRef(createInitialEngine(dinoSave));
  const runStatusRef = useRef(runStatus);
  runStatusRef.current = runStatus;
  const sessionSeenRef = useRef(sessionSeenIds);
  sessionSeenRef.current = sessionSeenIds;
  const saltRef = useRef(Date.now());

  const activeSpecies = useMemo(() => getEffectiveSpecies(dinoSave.evoLv), [dinoSave.evoLv]);
  const activeBiomeInfo = useMemo(() => getInfiniteBiomeAtDistance(distance), [distance]);
  const maxJumps = useMemo(() => computeMaxJumps(dinoSave.jumpLv), [dinoSave.jumpLv]);
  const activeAccessoryObj = useMemo(
    () => DINO_ACCESSORIES.find((a) => a.id === dinoSave.accessoryId) || DINO_ACCESSORIES[0],
    [dinoSave.accessoryId]
  );

  const activeExercises = useMemo(
    () => (activeChallenge?.exercise ? [activeChallenge.exercise] : []),
    [activeChallenge]
  );

  const commitSave = useCallback((updater) => {
    setDinoSave((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistDinoSave(next);
      return next;
    });
  }, []);

  const spawnBurst = useCallback((eng, x, y, color, count = 10, spread = 140) => {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 55 + Math.random() * spread;
      eng.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        color,
        size: 2.6 + Math.random() * 2.8,
        life: 0.45 + Math.random() * 0.3
      });
    }
  }, []);

  const addPopup = useCallback((eng, x, y, text, color = '#fde047') => {
    eng.popups.push({ x, y, text, color, vy: -52, life: 0.95 });
    if (eng.popups.length > 10) eng.popups.shift();
  }, []);

  const drawExerciseForDino = useCallback(
    (kind = 'gate') => {
      saltRef.current += 31;
      const seenPool = Array.from(new Set([...persistedSeen, ...sessionSeenRef.current]));
      const batch = getNextUniqueExerciseBatch({
        mode: 'mixed',
        langFilter,
        tier: Math.min(8, Math.max(1, tier)),
        count: 1,
        seenIds: seenPool,
        sessionSalt: saltRef.current
      });
      const ex = batch?.[0];
      if (!ex) return null;
      setSessionSeenIds((prev) => [...prev, ex.exerciseId]);
      return { kind, exercise: ex };
    },
    [langFilter, tier, persistedSeen]
  );

  const resetRunState = useCallback((autoStart = true) => {
    safeSfx(playClickSound);
    const fresh = createInitialEngine(saveRef.current);
    engineRef.current = fresh;
    setDistance(0);
    setScore(0);
    setRunCoins(0);
    setShields(fresh.shields);
    setFeverPct(0);
    setFeverLeft(0);
    setTurboLeft(0);
    setMagnetLeft(0);
    setDashCdLeft(0);
    setCombo(0);
    setDodgedRun(0);
    setReviveUsed(0);
    setBossAlert(null);
    setActiveChallenge(null);
    setRunStatus(autoStart ? 'running' : 'idle');
  }, []);

  const executeJumpNow = useCallback(
    (eng) => {
      const curSave = saveRef.current;
      const allowed = computeMaxJumps(curSave.jumpLv);
      const canCoyote = eng.jumpsUsed === 0 && eng.coyoteSec > 0;
      if (!canCoyote && eng.jumpsUsed >= allowed) return false;

      const bonus = Math.min(180, (curSave.jumpLv - 1) * 20);
      const mult = eng.jumpsUsed === 0 ? 1 : eng.jumpsUsed === 1 ? 0.94 : 0.9;
      eng.vy = -(615 + bonus) * mult;
      eng.jumpsUsed = canCoyote ? 1 : eng.jumpsUsed + 1;
      eng.coyoteSec = 0;
      eng.jumpBufferSec = 0;
      eng.ducking = false;
      spawnBurst(eng, DINO_X + 20, eng.y - 4, eng.jumpsUsed >= 3 ? '#e879f9' : '#67e8f9', 8, 95);
      if (eng.jumpsUsed === 3) {
        addPopup(eng, DINO_X + 32, eng.y - 54, '✨ NHẢY 3 BẬC!', '#e879f9');
      }
      safeSfx(playClickSound);
      return true;
    },
    [spawnBurst, addPopup]
  );

  const triggerJump = useCallback(() => {
    const st = runStatusRef.current;
    if (st === 'idle') {
      resetRunState(true);
      return;
    }
    if (st !== 'running') return;
    const eng = engineRef.current;
    if (!executeJumpNow(eng)) {
      // Queue short jump buffer so pressing right before landing feels ultra-crisp!
      eng.jumpBufferSec = 0.12;
    }
  }, [resetRunState, executeJumpNow]);

  const setDucking = useCallback((down) => {
    const eng = engineRef.current;
    eng.ducking = Boolean(down);
    if (down && eng.y < GROUND_Y - 2) {
      eng.vy = Math.max(eng.vy, 520);
    }
  }, []);

  const triggerAirDash = useCallback(() => {
    const st = runStatusRef.current;
    if (st === 'idle') {
      resetRunState(true);
      return;
    }
    if (st !== 'running') return;
    const eng = engineRef.current;
    if (eng.dashCd > 0 || eng.dashSec > 0) return;

    const cd = computeDashCooldownSec(saveRef.current.dashLv);
    eng.dashSec = 0.62;
    eng.dashCd = cd;
    eng.vy = Math.min(0, eng.vy * 0.2);
    eng.ducking = false;
    eng.happySec = 0.65;
    spawnBurst(eng, DINO_X + 18, eng.y - 26, '#22d3ee', 14, 175);
    addPopup(eng, DINO_X + 46, eng.y - 62, '⚡ LƯỚT XUNG KÍCH!', '#22d3ee');
    setDashCdLeft(cd);
    safeSfx(playMatchSound);
  }, [resetRunState, spawnBurst, addPopup]);

  const jumpToWorkshop = useCallback(() => {
    safeSfx(playClickSound);
    if (runStatusRef.current === 'running') {
      setRunStatus('paused');
    }
    workshopAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Keyboard controls (Space/Up/W Jump, Down/S Duck, Shift/E Air Dash, P Pause)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeChallenge) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        triggerJump();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setDucking(true);
      } else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        triggerAirDash();
      } else if (e.key === 'p' || e.key === 'P') {
        setRunStatus((prev) => (prev === 'running' ? 'paused' : prev === 'paused' ? 'running' : prev));
      }
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setDucking(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeChallenge, triggerJump, setDucking, triggerAirDash]);

  // Main 60FPS Infinite Physics Loop & Smart Battery-Aware HiDPI Kawaii Canvas Renderer
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastIdlePaint = 0;
    let lastStaticSignature = '';

    const tick = (now) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const eng = engineRef.current;
      const curSave = saveRef.current;
      const species = getEffectiveSpecies(curSave.evoLv);
      const statusNow = runStatusRef.current;
      const running = statusNow === 'running';
      let shouldRender = running;

      // In idle mode, gently animate clouds/Dino at ~24 FPS to save phone battery.
      // In paused/crashed/gate mode, paint once (or when species/accessory changes) -> 0% idle GPU load!
      if (statusNow === 'idle') {
        if (now - lastIdlePaint >= 42) {
          lastIdlePaint = now;
          eng.frameTick += 1;
          eng.scrollPx += 1.6;
          shouldRender = true;
        }
      } else if (!running) {
        const sig = `${statusNow}_${curSave.evoLv}_${curSave.accessoryId}_${Math.floor(eng.dist)}_${eng.shields}`;
        if (sig !== lastStaticSignature) {
          lastStaticSignature = sig;
          shouldRender = true;
        }
      } else {
        lastStaticSignature = '';
      }

      if (running) {
        // 1. Update timers
        eng.turboSec = Math.max(0, eng.turboSec - dt);
        eng.feverSec = Math.max(0, eng.feverSec - dt);
        eng.magnetSec = Math.max(0, eng.magnetSec - dt);
        eng.dashSec = Math.max(0, eng.dashSec - dt);
        eng.dashCd = Math.max(0, eng.dashCd - dt);
        eng.happySec = Math.max(0, eng.happySec - dt);
        eng.shakeSec = Math.max(0, eng.shakeSec - dt);
        eng.coyoteSec = Math.max(0, eng.coyoteSec - dt);
        eng.jumpBufferSec = Math.max(0, eng.jumpBufferSec - dt);

        // 2. Smooth Infinite Speed & Distance
        eng.speed = computeInfiniteSpeed(eng.dist, {
          turbo: eng.turboSec > 0,
          fever: eng.feverSec > 0,
          dash: eng.dashSec > 0
        });
        const dx = eng.speed * dt;
        eng.scrollPx += dx;
        eng.dist += dx / 18; // ~18px per meter -> crisp readable progression to infinity!

        const feverMult = eng.feverSec > 0 ? 3.0 : 1.0;
        const comboMult = 1 + Math.min(2.0, eng.combo * 0.1);
        eng.score += (dx / 10) * species.mult * feverMult * comboMult;

        // Biome transition celebration popup!
        const biomeNow = getInfiniteBiomeAtDistance(eng.dist);
        if (biomeNow.biomeIdx !== eng.lastBiomeIdx) {
          eng.lastBiomeIdx = biomeNow.biomeIdx;
          addPopup(
            eng,
            CANVAS_W / 2,
            104,
            `${biomeNow.biome.emoji} ${biomeNow.biome.name.toUpperCase()} • VÒNG ∞${biomeNow.loopCount}!`,
            biomeNow.biome.accent
          );
          safeSfx(playHintSound);
        }

        // Auto-repeating Endless 500m Coin Chest!
        if (eng.dist >= eng.nextChestDist) {
          const coinBonus = Math.round(30 * computeCoinMultiplier(curSave.greedLv));
          eng.nextChestDist += 500;
          eng.coins += coinBonus;
          eng.score += 200;
          eng.happySec = 1.2;
          commitSave((p) => ({ ...p, coins: p.coins + coinBonus }));
          addPopup(eng, DINO_X + 60, eng.y - 76, `🎁 RƯƠNG ${Math.floor(eng.dist)}m +${coinBonus}🪙!`, '#fde047');
          spawnBurst(eng, DINO_X + 24, eng.y - 36, '#fde047', 16, 170);
          safeSfx(playVictorySound);
        }

        // 3. Dino Vertical Physics (low-gravity suspension during Air Dash!)
        const wasOnGround = eng.y >= GROUND_Y - 1;
        const gravity = eng.dashSec > 0 ? 320 : eng.ducking ? 2650 : 1720;
        eng.vy += gravity * dt;
        eng.y += eng.vy * dt;

        if (eng.y >= GROUND_Y) {
          eng.y = GROUND_Y;
          eng.vy = 0;
          eng.jumpsUsed = 0;
          eng.coyoteSec = 0.095;
          if (!wasOnGround) {
            spawnBurst(eng, DINO_X + 18, GROUND_Y - 2, biomeNow.biome.railColor, 5, 70);
          }
          if (eng.jumpBufferSec > 0) {
            executeJumpNow(eng);
          }
        } else if (wasOnGround && eng.jumpsUsed === 0) {
          eng.coyoteSec = 0.095;
        }

        // 4. Spawn Boss Mini-Waves every 600m OR Procedural Fair Obstacle Waves
        if (eng.dist >= eng.nextBossDist) {
          eng.nextBossDist += BOSS_WAVE_INTERVAL_M;
          eng.bossWaveIdx += 1;
          const bossWave = buildBossMiniWave(eng.bossWaveIdx);
          eng.obstacles.push(...bossWave.obstacles);
          eng.collectibles.push(...bossWave.collectibles);
          eng.spawnCooldown = bossWave.cooldownSec;
          setBossAlert({ title: bossWave.title, subtitle: bossWave.subtitle });
          setTimeout(() => setBossAlert(null), 4200);
          safeSfx(playHintSound);
        } else {
          eng.spawnCooldown -= dt;
          if (eng.spawnCooldown <= 0) {
            const wave = pickNextObstacleWave(eng.dist, eng.speed, curSave.luckLv);
            eng.obstacles.push(...wave.obstacles);
            eng.collectibles.push(...wave.collectibles);
            eng.spawnCooldown = wave.cooldownSec;
          }
        }

        // 5. Move & Collect Loot (Magnet Pull + Fever Gauge Charge!)
        const baseMagnetR = 95 + (curSave.magnetLv - 1) * 48;
        const activeMagnetR = eng.magnetSec > 0 || eng.feverSec > 0 ? 520 : baseMagnetR;
        const dinoCx = DINO_X + 24;
        const dinoCy = eng.y - (eng.ducking ? 18 : 30);
        const coinMult = computeCoinMultiplier(curSave.greedLv);
        const feverChargeBoost = 1 + (curSave.feverLv - 1) * 0.14;
        const maxShieldsCap = Math.min(8, 3 + curSave.shieldLv);

        for (const c of eng.collectibles) {
          if (c.taken) continue;
          c.x -= dx;
          const distToDino = Math.hypot(c.x - dinoCx, c.y - dinoCy);
          if (distToDino < activeMagnetR) {
            const pull = eng.magnetSec > 0 || eng.feverSec > 0 ? 640 : 380;
            c.x += ((dinoCx - c.x) / Math.max(12, distToDino)) * pull * dt;
            c.y += ((dinoCy - c.y) / Math.max(12, distToDino)) * pull * dt;
          }

          if (Math.hypot(c.x - dinoCx, c.y - dinoCy) < 34) {
            c.taken = true;
            if (c.kind === 'coin') {
              const gain = Math.max(1, Math.round(2 * coinMult));
              eng.coins += gain;
              eng.score += 18 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 4 * feverChargeBoost);
              commitSave((p) => ({ ...p, coins: p.coins + gain }));
              spawnBurst(eng, c.x, c.y, '#fbbf24', 6, 95);
              safeSfx(playMatchSound);
            } else if (c.kind === 'gem') {
              const gain = Math.max(3, Math.round(6 * coinMult));
              eng.coins += gain;
              eng.score += 70 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 11 * feverChargeBoost);
              eng.happySec = 0.7;
              commitSave((p) => ({ ...p, coins: p.coins + gain }));
              addPopup(eng, c.x, c.y - 12, `💎 +${gain}🪙`, '#38bdf8');
              spawnBurst(eng, c.x, c.y, '#38bdf8', 12, 135);
              safeSfx(playVictorySound);
            } else if (c.kind === 'star') {
              const gain = Math.max(2, Math.round(3 * coinMult));
              eng.coins += gain;
              eng.score += 48 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 18 * feverChargeBoost);
              commitSave((p) => ({ ...p, coins: p.coins + gain }));
              addPopup(eng, c.x, c.y - 12, '⭐ +FEVER!', '#fde047');
              spawnBurst(eng, c.x, c.y, '#fde047', 10, 120);
              safeSfx(playMatchSound);
            } else if (c.kind === 'shield') {
              eng.shields = Math.min(maxShieldsCap, eng.shields + 1);
              eng.score += 35;
              setShields(eng.shields);
              addPopup(eng, c.x, c.y - 14, `🛡️ KHIÊN ×${eng.shields}`, '#34d399');
              spawnBurst(eng, c.x, c.y, '#34d399', 12, 130);
              safeSfx(playHintSound);
            } else if (c.kind === 'magnet') {
              eng.magnetSec = Math.max(eng.magnetSec, 8.0);
              addPopup(eng, c.x, c.y - 14, '🧲 SIÊU NAM CHÂM 8s!', '#fb7185');
              spawnBurst(eng, c.x, c.y, '#fb7185', 12, 130);
              safeSfx(playHintSound);
            } else if (c.kind === 'wing_boost') {
              eng.turboSec = Math.max(eng.turboSec, 5.5);
              eng.feverPct = Math.min(100, eng.feverPct + 24 * feverChargeBoost);
              eng.happySec = 2.0;
              addPopup(eng, c.x, c.y - 16, '🪽 CÁNH THIÊN THẦN 5.5s!', '#e879f9');
              spawnBurst(eng, c.x, c.y, '#e879f9', 16, 165);
              safeSfx(playVictorySound);
            }

            // Trigger Rainbow Fever Overdrive at 100%!
            if (eng.feverPct >= 100 && eng.feverSec <= 0) {
              eng.feverPct = 0;
              eng.feverSec = computeFeverDurationSec(curSave.feverLv);
              eng.happySec = eng.feverSec;
              addPopup(eng, DINO_X + 70, eng.y - 84, `🌈 SIÊU FEVER ×3 (${eng.feverSec.toFixed(1)}s)!`, '#fde047');
              spawnBurst(eng, dinoCx, dinoCy, '#f472b6', 20, 210);
              safeSfx(playVictorySound);
            }
          }
        }
        eng.collectibles = eng.collectibles.filter((c) => !c.taken && c.x > -60);

        // 6. Move Obstacles & Fair Hitbox Collision + Mushroom Trampoline + Near-Miss Combo!
        const dLeft = DINO_X + 10;
        const dRight = DINO_X + (eng.ducking ? 50 : 38);
        const dBottom = eng.y - 4;
        const dTop = eng.y - (eng.ducking ? 30 : 50);
        const invincible = eng.feverSec > 0 || eng.turboSec > 0 || eng.dashSec > 0;
        let crashed = false;

        for (const ob of eng.obstacles) {
          ob.x -= dx * (ob.speedFactor || 1.0);
          if (ob.bounceAnim > 0) ob.bounceAnim = Math.max(0, ob.bounceAnim - dt * 3);

          if (ob.kind === 'air_sine') {
            ob.yOffset = (ob.baseYOffset || 72) + Math.sin(eng.frameTick * 0.08 + (ob.phase || 0)) * (ob.amp || 22);
          } else if (ob.kind === 'meteor') {
            ob.yOffset = Math.max(0, (ob.yOffset || 0) - (ob.vy || 200) * dt);
          }

          const oLeft = ob.x + 6;
          const oRight = ob.x + ob.w - 6;
          const oBottom = GROUND_Y - (ob.yOffset || 0) - 3;
          const oTop = GROUND_Y - (ob.yOffset || 0) - ob.h + 6;

          const hit = dRight > oLeft && dLeft < oRight && dBottom > oTop && dTop < oBottom;

          if (hit) {
            // Forgiving Bouncy Mushroom Trampoline: landing on top launches Dino sky-high!
            if (ob.isTrampoline && (eng.vy >= -40 || dBottom <= oTop + 20)) {
              eng.vy = -790;
              eng.jumpsUsed = 1;
              eng.happySec = 1.1;
              ob.bounceAnim = 1;
              eng.score += 55 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 10 * feverChargeBoost);
              addPopup(eng, ob.x + ob.w / 2, oTop - 16, '🍄 BẬT SIÊU CAO +55!', '#fb7185');
              spawnBurst(eng, ob.x + ob.w / 2, oTop, '#fb7185', 14, 150);
              safeSfx(playVictorySound);
              continue;
            }

            if (invincible) {
              const smashBonus = (50 + (curSave.dashLv - 1) * 15) * (eng.feverSec > 0 ? 2 : 1);
              eng.score += smashBonus;
              eng.combo += 1;
              eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
              eng.dodgedCount += 1;
              eng.shakeSec = 0.14;
              addPopup(eng, ob.x + ob.w / 2, oTop - 10, `💥 PHÁ +${smashBonus}!`, '#fde047');
              spawnBurst(eng, ob.x + ob.w / 2, (oTop + oBottom) / 2, '#f472b6', 14, 185);
              ob.x = -999;
              safeSfx(playMatchSound);
            } else if (eng.shields > 0) {
              eng.shields -= 1;
              eng.shakeSec = 0.22;
              setShields(eng.shields);
              addPopup(eng, DINO_X + 36, eng.y - 68, '🛡️ KHIÊN ĐỠ!', '#67e8f9');
              spawnBurst(eng, ob.x + ob.w / 2, (oTop + oBottom) / 2, '#67e8f9', 16, 175);
              ob.x = -999;
              safeSfx(playHintSound);
              setBannerTip(`🛡️ Giáp Bong Bóng đã đỡ 1 va chạm! Còn ${eng.shields} khiên.`);
            } else {
              crashed = true;
              break;
            }
          } else if (!ob.passed && oRight < dLeft) {
            ob.passed = true;
            eng.dodgedCount += 1;
            eng.combo += 1;
            eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
            eng.feverPct = Math.min(100, eng.feverPct + 4 * feverChargeBoost);

            // Detect Close-Call Perfect Dodge!
            const nearVertical = Math.abs(dBottom - oTop) < 38 || Math.abs(dTop - oBottom) < 28;
            if (nearVertical && !ob.isTrampoline) {
              eng.score += 35 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 6 * feverChargeBoost);
              addPopup(eng, DINO_X + 42, eng.y - 64, '✨ NÉ ĐỈNH +35!', '#34d399');
            }
            if (eng.feverPct >= 100 && eng.feverSec <= 0) {
              eng.feverPct = 0;
              eng.feverSec = computeFeverDurationSec(curSave.feverLv);
              eng.happySec = eng.feverSec;
              addPopup(eng, DINO_X + 70, eng.y - 84, `🌈 SIÊU FEVER ×3!`, '#fde047');
              safeSfx(playVictorySound);
            }
          }
        }
        eng.obstacles = eng.obstacles.filter((ob) => ob.x > -110);

        // 7. Update Particles & Floating Score Popups
        for (const p of eng.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 320 * dt;
          p.life -= dt;
        }
        eng.particles = eng.particles.filter((p) => p.life > 0);

        for (const pop of eng.popups) {
          pop.y += pop.vy * dt;
          pop.life -= dt;
        }
        eng.popups = eng.popups.filter((pop) => pop.life > 0);

        // 8. Check Infinite Knowledge Gate every 250m
        if (!crashed && eng.dist >= eng.nextGateDist) {
          eng.nextGateDist += GATE_INTERVAL_M;
          const chal = drawExerciseForDino('gate');
          if (chal) {
            setRunStatus('gate');
            setActiveChallenge(chal);
            safeSfx(playHintSound);
          }
        }

        if (crashed) {
          safeSfx(playMismatchSound);
          const finalLoop = getInfiniteBiomeAtDistance(eng.dist).loopCount;
          commitSave((p) => ({
            ...p,
            bestDist: Math.max(p.bestDist, Math.floor(eng.dist)),
            bestScore: Math.max(p.bestScore, Math.floor(eng.score)),
            maxCombo: Math.max(p.maxCombo || 0, eng.maxCombo),
            bestLoop: Math.max(p.bestLoop || 1, finalLoop),
            totalObstaclesDodged: (p.totalObstaclesDodged || 0) + eng.dodgedCount
          }));
          setRunStatus('crashed');
        }

        eng.frameTick += 1;
        if (eng.frameTick % 4 === 0 || crashed) {
          setDistance(Math.floor(eng.dist));
          setScore(Math.floor(eng.score));
          setRunCoins(eng.coins);
          setFeverPct(Math.round(eng.feverPct));
          setFeverLeft(Number(eng.feverSec.toFixed(1)));
          setTurboLeft(Number(eng.turboSec.toFixed(1)));
          setMagnetLeft(Number(eng.magnetSec.toFixed(1)));
          setDashCdLeft(Number(eng.dashCd.toFixed(1)));
          setCombo(eng.combo);
          setDodgedRun(eng.dodgedCount);
        }
      }

      if (shouldRender && canvasRef.current) {
        renderDinoFrame(canvasRef.current, eng, species, curSave.accessoryId);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [commitSave, drawExerciseForDino, executeJumpNow, spawnBurst, addPopup]);

  const handleOpenReviveExercise = () => {
    const chal = drawExerciseForDino('revive');
    if (chal) {
      safeSfx(playClickSound);
      setActiveChallenge(chal);
    }
  };

  const handleExerciseComplete = useCallback(
    (result) => {
      const ok = (result?.correct || 0) >= 1;
      const kind = activeChallenge?.kind || 'gate';
      const exId = activeChallenge?.exercise?.exerciseId;
      const nextSolved = solvedCount + 1;
      const nextCorrect = correctCount + (ok ? 1 : 0);

      setSolvedCount(nextSolved);
      setCorrectCount(nextCorrect);
      setActiveChallenge(null);

      try {
        const res = recordArenaSessionResult({
          mode: 'mixed',
          gameId: 'dino_runner',
          tier,
          solved: 1,
          correct: ok ? 1 : 0,
          sessionBestStreak: ok ? 1 : 0,
          exerciseIds: exId ? [exId] : []
        });
        if (res?.state) onStateUpdated?.(res);
      } catch {}

      if (ok) {
        safeSfx(playVictorySound);
        const curSave = saveRef.current;
        const coinBonus = Math.round(25 * computeCoinMultiplier(curSave.greedLv));
        const maxShieldsCap = Math.min(8, 3 + curSave.shieldLv);
        const eng = engineRef.current;
        eng.obstacles = [];
        eng.turboSec = Math.max(eng.turboSec, 4.8);
        eng.feverPct = Math.min(100, eng.feverPct + 35);
        eng.score += 180;
        eng.coins += coinBonus;
        eng.happySec = 2.0;
        if (curSave.shieldLv >= 3 && eng.shields < maxShieldsCap) {
          eng.shields += 1;
          setShields(eng.shields);
        }
        setTurboLeft(Number(eng.turboSec.toFixed(1)));
        setFeverPct(Math.round(eng.feverPct));
        setScore(Math.floor(eng.score));
        setRunCoins(eng.coins);
        commitSave((p) => ({ ...p, coins: p.coins + coinBonus }));

        if (kind === 'revive') {
          setReviveUsed((r) => r + 1);
          setBannerTip(`🎉 Hồi sinh Vô Cực thành công! +${coinBonus} 🪙 Xu & Siêu Xung Kích 4.8s!`);
        } else {
          setBannerTip(`⛩️ Vượt Cổng Tri Thức! +180 điểm, +${coinBonus} 🪙 Xu, +35% Fever & Turbo 4.8s!`);
        }
        setRunStatus('running');
      } else {
        safeSfx(playMismatchSound);
        if (kind === 'revive') {
          setBannerTip('Chưa chính xác — hãy thử lại hoặc vào Xưởng Vô Cực ∞ nâng cấp Khủng Long nhé!');
          setRunStatus('crashed');
        } else {
          engineRef.current.obstacles = [];
          setBannerTip('Chưa mở rương cổng — tiếp tục chạy thận trọng nhé!');
          setRunStatus('running');
        }
      }
    },
    [activeChallenge, solvedCount, correctCount, tier, onStateUpdated, commitSave]
  );

  const handleBuyUpgrade = (track) => {
    const curLv = dinoSave[track.key] || 1;
    const cost = getUpgradeCost(track, curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      setBannerTip(`Cần ${cost} 🪙 Xu Khủng Long để nâng ${track.name} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      [track.key]: curLv + 1
    }));
    setBannerTip(`✨ Đã nâng ${track.name} lên Lv${curLv + 1} ∞!`);
  };

  const handleSelectOrBuyAccessory = (acc) => {
    const owned = (dinoSave.ownedAccessories || ['none']).includes(acc.id);
    if (owned) {
      safeSfx(playClickSound);
      commitSave((prev) => ({ ...prev, accessoryId: acc.id }));
      setBannerTip(`🎀 Đã trang bị ${acc.icon} ${acc.name} cho Khủng Long!`);
      return;
    }
    if (dinoSave.coins < acc.cost) {
      safeSfx(playMismatchSound);
      setBannerTip(`Cần ${acc.cost} 🪙 Xu Khủng Long để mở khóa ${acc.icon} ${acc.name}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - acc.cost,
      ownedAccessories: Array.from(new Set([...(prev.ownedAccessories || ['none']), acc.id])),
      accessoryId: acc.id
    }));
    setBannerTip(`👑 Đã mở khóa & đeo ngay ${acc.icon} ${acc.name}!`);
  };

  const handleClaimMilestone = (ms) => {
    const already = (dinoSave.claimedMilestones || []).includes(ms.id);
    if (already || Math.max(dinoSave.bestDist, distance) < ms.dist) return;
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins + ms.rewardCoins,
      claimedMilestones: Array.from(new Set([...(prev.claimedMilestones || []), ms.id]))
    }));
    setBannerTip(`🎁 Nhận thưởng mốc ${ms.title}: +${ms.rewardCoins} 🪙 Xu Khủng Long!`);
  };

  const handleCanvasTouchStart = (e) => {
    if (e.touches?.[0]) {
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleCanvasTouchMove = (e) => {
    if (touchStartYRef.current == null || !e.touches?.[0]) return;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    if (dy > 28) {
      setDucking(true);
    }
  };

  const handleCanvasTouchEnd = (e) => {
    if (touchStartYRef.current != null && e.changedTouches?.[0]) {
      const dy = e.changedTouches[0].clientY - touchStartYRef.current;
      if (dy > 28) {
        setDucking(false);
      } else {
        triggerJump();
      }
    }
    touchStartYRef.current = null;
  };

  const challengePortal =
    activeChallenge?.exercise && typeof document !== 'undefined'
      ? createPortal(
          <div className="fixed inset-0 z-[99980] bg-slate-950/92 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
            <div className="w-full max-w-2xl arena-pop-once space-y-2.5 my-auto">
              <div className="rounded-2xl bg-gradient-to-r from-emerald-950/95 via-slate-900 to-cyan-950/95 border border-emerald-400/50 p-3 flex items-center justify-between gap-2 text-xs text-white">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">{activeSpecies.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-black text-emerald-300">
                      {activeChallenge.kind === 'revive'
                        ? '❤️‍🔥 Giải 1 Câu Đúng Để HỒI SINH VÔ CỰC!'
                        : '⛩️ Cổng Tri Thức Vô Cực — Giải Đúng Nhận Xu, +35% Fever & Turbo!'}
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      Quãng đường: {distance}m • Vòng ∞{activeBiomeInfo.loopCount} • Điểm: {score.toLocaleString()}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 font-black shrink-0">
                  Cấp {tier}
                </span>
              </div>

              <SuperExerciseRunner
                key={activeChallenge?.exercise?.exerciseId || 'dino_ex'}
                exercises={activeExercises}
                title={activeChallenge?.kind === 'revive' ? '❤️‍🔥 Giải Cứu Khủng Long Vô Cực' : '⛩️ Cổng Tri Thức Vô Cực'}
                subtitle="Trả lời đúng để kích hoạt Siêu Xung Kích bất tử 4.8s, +35% Fever & nhận Xu nâng cấp!"
                tier={tier}
                stage={null}
                maxHearts={0}
                secondsPerQuestion={25}
                singleQuestionMode
                petStage={petEvo.stage}
                petAccessory={pet.equippedAccessory}
                onComplete={handleExerciseComplete}
                onClose={() => {
                  setActiveChallenge(null);
                  setRunStatus(activeChallenge?.kind === 'revive' ? 'crashed' : 'running');
                }}
              />
            </div>
          </div>,
          document.body
        )
      : null;

  const unlockedObstaclesCount = useMemo(
    () => DINO_OBSTACLES.filter((o) => Math.max(dinoSave.bestDist, distance) >= o.minDist).length,
    [dinoSave.bestDist, distance]
  );

  return (
    <div className="space-y-3.5" data-dino-storage-key={DINO_UPGRADE_STORAGE_KEY}>
      {challengePortal}

      {/* Unified Studio Top HUD Bar with 4 EVEN Telemetry Stats */}
      <GameTopBar
        badge={`DINO INFINITY ∞ • ${activeSpecies.badge.toUpperCase()}`}
        badgeCls="bg-emerald-500/25 text-emerald-200 border-emerald-400/45"
        title="🦖 Khủng Long Vô Cực ∞"
        subtitle={`Kỷ lục: ${dinoSave.bestDist.toLocaleString()}m (Vòng ∞${dinoSave.bestLoop || 1}) • ${activeSpecies.emoji} Lv${dinoSave.evoLv} ${activeSpecies.name} • Đã giải ${correctCount}/${solvedCount} câu`}
        objective="Chạy không điểm cuối qua 8 vùng đất vũ trụ, né 12 chướng ngại, đạp Nấm bật cao, kích hoạt Fever ×3 & Lướt Xung Kích ⚡!"
        accentGrad="from-emerald-950 via-slate-900 to-indigo-950"
        onClose={onClose}
        stats={[
          { label: `Quãng Đường (∞${activeBiomeInfo.loopCount})`, value: `${distance.toLocaleString()}m`, tone: 'border-cyan-400/35 text-cyan-200' },
          { label: 'Điểm Vô Cực', value: score.toLocaleString(), tone: 'border-fuchsia-400/35 text-fuchsia-200' },
          { label: 'Xu Khủng Long', value: `${dinoSave.coins.toLocaleString()} 🪙`, tone: 'border-amber-400/40 text-amber-200' },
          { label: 'Khiên • Combo', value: `🛡️×${shields} • 🔥${combo}`, tone: 'border-emerald-400/35 text-emerald-200' }
        ]}
        rules={DINO_RULES}
        shortcuts={[
          { key: 'Space / ↑', label: `Nhảy ×${maxJumps}` },
          { key: '↓ / S', label: 'Cúi né' },
          { key: 'Shift / E', label: '⚡ Lướt phá' },
          { key: 'P', label: 'Tạm dừng' }
        ]}
        rightExtra={
          <button
            type="button"
            onClick={jumpToWorkshop}
            className="arena-tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Xưởng Vô Cực ∞ ({dinoSave.coins} 🪙)</span>
          </button>
        }
      />

      {bannerTip && (
        <div className="rounded-2xl bg-emerald-950/85 border border-emerald-400/40 px-3.5 py-2 text-xs font-bold text-emerald-100 flex items-center justify-between gap-2">
          <span>{bannerTip}</span>
          <button
            type="button"
            onClick={() => setBannerTip('')}
            className="text-slate-300 hover:text-white text-xs font-black cursor-pointer px-1"
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}

      {/* Boss Mini-Wave Dynamic Alert Banner */}
      {bossAlert && (
        <div className="rounded-2xl bg-gradient-to-r from-fuchsia-950/95 via-rose-950/95 to-amber-950/95 border border-amber-300/60 px-4 py-2.5 flex items-center justify-between gap-2 animate-pulse">
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-200">{bossAlert.title}</div>
            <div className="text-[11px] text-rose-100 font-semibold">{bossAlert.subtitle}</div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
            SÓNG BOSS!
          </span>
        </div>
      )}

      {/* MAIN INFINITE KAWAII RUNNER STAGE */}
      <div className="arena-panel rounded-[26px] p-3 sm:p-4 space-y-3 border border-cyan-400/35 bg-[#0b1024]/92">
        {/* Live Biome + Fever Gauge + Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 font-black">
              {activeSpecies.emoji} Lv{dinoSave.evoLv} • {activeSpecies.name}
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-indigo-500/25 border border-indigo-300/40 text-indigo-100 font-bold">
              {activeBiomeInfo.biome.emoji} {activeBiomeInfo.biome.name} (∞{activeBiomeInfo.loopCount})
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold">
              ⛩️ Cổng kế: {engineRef.current.nextGateDist}m
            </span>
            {turboLeft > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-fuchsia-500/30 border border-fuchsia-300/60 text-fuchsia-100 font-black">
                🪽 Bất Tử {turboLeft}s
              </span>
            )}
            {magnetLeft > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-rose-500/25 border border-rose-300/50 text-rose-100 font-black">
                🧲 Nam Châm {magnetLeft}s
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Compact Rainbow Fever Gauge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-pink-400/35">
              <span className="text-[10.5px] font-black text-pink-200">
                {feverLeft > 0 ? `🌈 FEVER ${feverLeft}s` : `🌈 Fever ${feverPct}%`}
              </span>
              <div className="w-16 sm:w-20 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-300 transition-all duration-150"
                  style={{ width: `${feverLeft > 0 ? 100 : Math.max(4, feverPct)}%` }}
                />
              </div>
            </div>

            {runStatus === 'running' ? (
              <button
                type="button"
                onClick={() => setRunStatus('paused')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-white font-bold cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" /> Tạm dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (runStatus === 'paused' ? setRunStatus('running') : resetRunState(true))}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black cursor-pointer shadow"
              >
                <Play className="w-3.5 h-3.5" /> {runStatus === 'paused' ? 'Tiếp tục' : 'Chạy Vô Cực'}
              </button>
            )}
            <button
              type="button"
              onClick={() => resetRunState(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 font-bold cursor-pointer"
              title="Chạy lượt mới"
              aria-label="Chạy lượt mới"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* HiDPI Kawaii Interactive Canvas Stage */}
        <div
          className="relative rounded-[22px] overflow-hidden border-2 border-cyan-400/40 bg-slate-950 select-none shadow-2xl"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button === 0 && runStatus === 'running') {
              triggerJump();
            }
          }}
          onTouchStart={handleCanvasTouchStart}
          onTouchMove={handleCanvasTouchMove}
          onTouchEnd={handleCanvasTouchEnd}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-auto block cursor-pointer"
            style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
          />

          {/* Idle Start Overlay (Crisp solid rgba) */}
          {runStatus === 'idle' && (
            <div className="absolute inset-0 bg-slate-950/72 flex flex-col items-center justify-center p-2 sm:p-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-emerald-500/25 border border-emerald-300/45 text-[9.5px] sm:text-[11px] font-black text-emerald-100 mb-1 sm:mb-2">
                <span>{activeSpecies.emoji} {activeSpecies.name}</span>
                <span>•</span>
                <span>{activeAccessoryObj.icon} {activeAccessoryObj.name}</span>
              </div>
              <h3 className="text-xs sm:text-2xl font-black text-white drop-shadow leading-tight">
                Khủng Long Vô Cực ∞ — 8 Vùng Đất • 12 Chướng Ngại
              </h3>
              <p className="hidden sm:block text-xs sm:text-sm text-cyan-100 max-w-xl mt-1">
                Chạy mãi không điểm cuối! Đạp <strong>Nấm 🍄</strong> bật siêu cao, <strong>Cúi ↓</strong> chui Laser, bấm{' '}
                <strong>⚡ Lướt Xung Kích</strong> xuyên phá chướng ngại & gom <strong>🌈 Fever ×3</strong>!
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetRunState(true);
                }}
                className="arena-tactile-btn arena-btn-3d mt-2 sm:mt-4 px-4 sm:px-7 py-1.5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-400 text-slate-950 font-black text-xs sm:text-base shadow-xl cursor-pointer"
              >
                🚀 Bắt Đầu Chạy Vô Cực ∞
              </button>
            </div>
          )}

          {/* Paused Overlay */}
          {runStatus === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center p-2 sm:p-4 text-center gap-1.5 sm:gap-3">
              <div className="text-sm sm:text-2xl font-black text-white leading-tight">
                ⏸️ Tạm Dừng tại {distance}m
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setRunStatus('running')}
                  className="arena-tactile-btn px-3.5 sm:px-6 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                >
                  ▶️ Tiếp Tục Chạy
                </button>
                <button
                  type="button"
                  onClick={() => resetRunState(true)}
                  className="arena-tactile-btn px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-800 border border-white/20 text-white font-black text-xs sm:text-sm cursor-pointer"
                >
                  🔄 Chạy Lượt Mới
                </button>
              </div>
            </div>
          )}

          {/* Crashed Overlay -> Infinite Revive via Bilingual Question */}
          {runStatus === 'crashed' && !activeChallenge && (
            <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-2 sm:p-4 text-center gap-1.5 sm:gap-2.5">
              <div className="text-xs sm:text-2xl font-black text-rose-300 leading-tight">
                💥 Va Chạm tại {distance.toLocaleString()}m (∞{activeBiomeInfo.loopCount})!
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-[9.5px] sm:text-xs text-slate-200">
                <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-slate-900 border border-white/15">
                  Điểm: <strong className="text-cyan-300">{score.toLocaleString()}</strong>
                </span>
                <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-slate-900 border border-white/15">
                  Xu: <strong className="text-amber-300">+{runCoins} 🪙</strong>
                </span>
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-slate-900 border border-white/15">
                  Né được: <strong className="text-emerald-300">{dodgedRun}</strong> chướng ngại
                </span>
                <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-slate-900 border border-white/15">
                  Hồi sinh: <strong className="text-fuchsia-300">{reviveUsed}</strong>
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1">
                <button
                  type="button"
                  onClick={handleOpenReviveExercise}
                  className="arena-tactile-btn arena-btn-3d px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 text-slate-950 font-black text-[10.5px] sm:text-sm cursor-pointer shadow-lg"
                >
                  🧠 Giải 1 Câu HỒI SINH NGAY!
                </button>
                <button
                  type="button"
                  onClick={() => resetRunState(true)}
                  className="arena-tactile-btn px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-100 font-black text-[10.5px] sm:text-sm cursor-pointer"
                >
                  🔄 Chạy Mới
                </button>
                <button
                  type="button"
                  onClick={jumpToWorkshop}
                  className="hidden sm:inline-flex arena-tactile-btn px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/20 text-white font-black text-xs sm:text-sm cursor-pointer"
                >
                  🔧 Xưởng ∞ ({dinoSave.coins} 🪙)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4 EVEN Ergonomic Arcade Control Buttons (2×2 Mobile / 4×1 Desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerJump();
            }}
            className="arena-tactile-btn min-h-[48px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500/25 to-emerald-500/25 hover:from-cyan-500/35 hover:to-emerald-500/35 border border-cyan-400/45 text-cyan-100 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer select-none"
          >
            <ArrowUp className="w-4 h-4 shrink-0" />
            <span>Nhảy (×{maxJumps})</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setDucking(true);
            }}
            onPointerUp={() => setDucking(false)}
            onPointerLeave={() => setDucking(false)}
            onPointerCancel={() => setDucking(false)}
            className="arena-tactile-btn min-h-[48px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-500/25 to-purple-500/25 hover:from-fuchsia-500/35 hover:to-purple-500/35 border border-fuchsia-400/45 text-fuchsia-100 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer select-none"
          >
            <ArrowDown className="w-4 h-4 shrink-0" />
            <span>Cúi Né / Trượt</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerAirDash();
            }}
            disabled={runStatus === 'running' && dashCdLeft > 0}
            className={`arena-tactile-btn min-h-[48px] px-3 py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 border select-none ${
              dashCdLeft > 0
                ? 'bg-slate-900/90 border-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 border-amber-200/60 text-slate-950 cursor-pointer shadow'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>{dashCdLeft > 0 ? `Lướt (${dashCdLeft}s)` : 'Lướt Xung Kích ⚡'}</span>
          </button>

          <button
            type="button"
            onClick={jumpToWorkshop}
            className="arena-tactile-btn min-h-[48px] px-3 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>Xưởng ∞ ({dinoSave.coins} 🪙)</span>
          </button>
        </div>
      </div>

      {/* FOLDABLE SUPER INFINITE WORKSHOP & COSMIC CODEX */}
      <div ref={workshopAnchorRef}>
        <FoldableSection
          id="dino_infinite_workshop"
          scope="arena"
          accent="amber"
          defaultOpen={true}
          icon="🔧"
          title="Xưởng Tiến Hóa Vô Cực ∞ • Phụ Kiện Kawaii & Bách Khoa Chướng Ngại"
          subtitle="Nâng cấp không giới hạn cấp độ (Lv1 → ∞), đeo phụ kiện trực tiếp lên Khủng Long & nhận rương mốc vô cực"
          badge="8 NÂNG CẤP ∞ • 6 PHỤ KIỆN"
          summaryChips={[
            `${activeSpecies.emoji} Lv${dinoSave.evoLv} ${activeSpecies.name}`,
            `${dinoSave.coins.toLocaleString()} 🪙 Xu`,
            `${unlockedObstaclesCount}/${DINO_OBSTACLES.length} Chướng ngại`,
            `Kỷ lục ${dinoSave.bestDist.toLocaleString()}m`
          ]}
        >
          <div className="space-y-4">
            {/* 2 EVEN Workshop Sub-Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-dino-tab="upgrades"
                onClick={() => {
                  safeSfx(playClickSound);
                  setWorkshopTab('upgrades');
                }}
                className={`min-h-[42px] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  workshopTab === 'upgrades'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-200 shadow'
                    : 'bg-slate-900/80 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>8 Nâng Cấp Vô Cực ∞</span>
              </button>
              <button
                type="button"
                data-dino-tab="wardrobe"
                onClick={() => {
                  safeSfx(playClickSound);
                  setWorkshopTab('wardrobe');
                }}
                className={`min-h-[42px] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  workshopTab === 'wardrobe'
                    ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-slate-950 border-fuchsia-200 shadow'
                    : 'bg-slate-900/80 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <Crown className="w-4 h-4" />
                <span>6 Phụ Kiện • 8 Vùng Đất • 12 Chướng Ngại</span>
              </button>
            </div>

            {workshopTab === 'upgrades' ? (
              <div className="space-y-4">
                {/* 8 EVEN Infinite Upgrade Cards (2×4 Desktop / 4×2 Tablet) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {DINO_UPGRADE_TRACKS.map((tr) => {
                    const curLv = dinoSave[tr.key] || 1;
                    const cost = getUpgradeCost(tr, curLv);
                    const canAfford = dinoSave.coins >= cost;
                    return (
                      <div
                        key={tr.key}
                        className="rounded-2xl border border-white/15 bg-slate-950/78 p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xl">{tr.icon}</span>
                            <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200">
                              Lv{curLv} / ∞
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-black text-white">{tr.name}</div>
                          <p className="text-[11px] text-slate-300 mt-1 leading-snug">{tr.desc}</p>
                          <div className="mt-2 px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[10.5px] font-bold text-emerald-200">
                            Hiện tại: {tr.formatEffect(curLv)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBuyUpgrade(tr)}
                          className={`arena-tactile-btn w-full py-2 rounded-xl font-black text-xs transition ${
                            canAfford
                              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 cursor-pointer hover:brightness-110'
                              : 'bg-slate-900 border border-white/15 text-slate-400 cursor-pointer'
                          }`}
                        >
                          ⬆️ Nâng Lv{curLv + 1} ({cost.toLocaleString()} 🪙)
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* 4 EVEN Distance Milestone Chests */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-amber-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="w-4 h-4" /> 4 Rương Mốc Vô Cực (+ Tự động tặng Rương mỗi 500m khi chạy!)
                    </span>
                    <span className="text-slate-400">Kỷ lục: {Math.max(dinoSave.bestDist, distance).toLocaleString()}m</span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {DINO_MILESTONES.map((ms) => {
                      const reached = Math.max(dinoSave.bestDist, distance) >= ms.dist;
                      const claimed = (dinoSave.claimedMilestones || []).includes(ms.id);
                      return (
                        <div
                          key={ms.id}
                          className={`rounded-2xl border p-3 flex flex-col justify-between gap-2 ${
                            claimed
                              ? 'bg-emerald-950/45 border-emerald-400/35'
                              : reached
                                ? 'bg-amber-950/55 border-amber-300/60'
                                : 'bg-slate-950/70 border-white/10'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs font-black">
                              <span className="text-white">{ms.icon} {ms.title}</span>
                              <span className="text-amber-300">+{ms.rewardCoins}🪙</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!reached || claimed}
                            onClick={() => handleClaimMilestone(ms)}
                            className={`w-full py-1.5 rounded-xl text-[11px] font-black ${
                              claimed
                                ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                                : reached
                                  ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 cursor-pointer'
                                  : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {claimed ? '✅ Đã Nhận' : reached ? '🎁 Nhận Ngay' : `🔒 Đạt ${ms.dist.toLocaleString()}m`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* 6 EVEN Kawaii Accessories Wardrobe */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-pink-200">
                    🎀 6 Phụ Kiện Kawaii (Đeo trực tiếp lên Khủng Long trên đường chạy!)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {DINO_ACCESSORIES.map((acc) => {
                      const owned = (dinoSave.ownedAccessories || ['none']).includes(acc.id);
                      const equipped = dinoSave.accessoryId === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => handleSelectOrBuyAccessory(acc)}
                          className={`rounded-2xl border p-3 text-left flex flex-col justify-between gap-2 cursor-pointer transition ${
                            equipped
                              ? 'bg-fuchsia-950/65 border-fuchsia-300 shadow-lg'
                              : owned
                                ? 'bg-slate-950/75 border-cyan-400/30 hover:border-cyan-300'
                                : 'bg-slate-950/70 border-white/15 hover:border-amber-300/50'
                          }`}
                        >
                          <div>
                            <div className="text-2xl mb-1">{acc.icon}</div>
                            <div className="text-xs font-black text-white leading-tight">{acc.name}</div>
                            <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{acc.desc}</div>
                          </div>
                          <span
                            className={`inline-block text-center w-full py-1 rounded-lg text-[10.5px] font-black ${
                              equipped
                                ? 'bg-fuchsia-400 text-slate-950'
                                : owned
                                  ? 'bg-cyan-500/20 text-cyan-200'
                                  : 'bg-amber-500/20 text-amber-200'
                            }`}
                          >
                            {equipped ? '✨ Đang Đeo' : owned ? 'Đeo Ngay' : `Mở ${acc.cost} 🪙`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 8 EVEN Infinite Cosmic Biomes */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-cyan-200">
                    🌌 8 Vùng Đất Vô Cực (Luân chuyển mỗi 350m — lặp vô hạn Vòng ∞1, ∞2, ∞3...)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DINO_BIOMES.map((bm, idx) => {
                      const isActive = activeBiomeInfo.biomeIdx === idx;
                      return (
                        <div
                          key={bm.id}
                          className={`rounded-2xl border p-2.5 flex items-center gap-2 ${
                            isActive
                              ? 'bg-cyan-950/60 border-cyan-300/70'
                              : 'bg-slate-950/75 border-white/10'
                          }`}
                        >
                          <span
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0"
                            style={{ backgroundColor: bm.skyMid, border: `1px solid ${bm.accent}` }}
                          >
                            {bm.emoji}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-black text-white truncate">{bm.name}</div>
                            <div className="text-[10px] text-slate-400">{idx * 350}m – {(idx + 1) * 350}m</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 12 EVEN Obstacles Codex */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-rose-200">
                    ⚡ Bách Khoa 12 Chướng Ngại & Mẹo Phản Xạ ({unlockedObstaclesCount}/12 đã gặp)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {DINO_OBSTACLES.map((ob) => {
                      const seen = Math.max(dinoSave.bestDist, distance) >= ob.minDist;
                      return (
                        <div
                          key={ob.id}
                          className={`rounded-2xl border p-2.5 ${
                            seen ? 'bg-slate-950/80 border-white/15' : 'bg-slate-950/50 border-white/10 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-black text-white truncate">
                              {ob.icon} {ob.name}
                            </span>
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 shrink-0">
                              {ob.minDist}m+
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">{ob.hint}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </FoldableSection>
      </div>
    </div>
  );
}
