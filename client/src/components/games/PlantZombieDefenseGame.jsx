import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  RotateCcw,
  Sun,
  Zap,
  Shovel,
  Flame,
  Volume2,
  Moon,
  BookOpen,
  SlidersHorizontal,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useActiveGameFullscreen } from '../../utils/gameFullscreen.js';
import PvzPlantCardThumb from './PvzPlantCardThumb.jsx';
import {
  drawPvzLawnAndEnvironment,
  drawPvzLawnmower,
  drawPvzPlant,
  drawPvzZombie,
  drawPvzProjectile,
  drawPvzSunOrb,
  drawPvzVfxList
} from './pvzArtworkRenderer.js';
import {
  PVZ_ROWS,
  PVZ_COLS,
  PVZ_PLANT_ROLES,
  PVZ_PLANTS,
  PVZ_ZOMBIES,
  getPvzPlantById,
  createInitialPvzState,
  placePlantOnGrid,
  stepPlantZombieSimulation,
  triggerPlantFoodUlt
} from '../../services/plantZombieEngine.js';
import { PVZ_QUIZ_SOURCES, drawPvzRichQuestion } from '../../services/pvzQuestionBankAdapter.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  getGameHellState,
  GAME_HELL_TIERS,
  setGameHellTier,
  subscribeGameHellUpdates
} from '../../services/gameHellModeEngine.js';
import { awardLearningStars } from '../../services/learningProgressHub.js';
import { speakWord, speakChineseWord, stopSpeaking } from '../../services/nativeSpeechEngine.js';
import { playClickSound, playMatchSound, playVictorySound, playMismatchSound } from '../../utils/gameAudio.js';

// Wider 16:9 panoramic canvas engineered for the EXTENDED 12-COLUMN × 5-ROW (60-tile!) battlefield!
const CANVAS_W = 1200;
const CANVAS_H = 540;
const LAWN_X = 148;
const LAWN_Y = 120;
const CELL_W = 75;
const CELL_H = 74;

function compactPvzInPlace(arr, keepFn) {
  let write = 0;
  for (let read = 0; read < arr.length; read += 1) {
    const item = arr[read];
    if (keepFn(item)) {
      if (write !== read) arr[write] = item;
      write += 1;
    }
  }
  arr.length = write;
}

export default function PlantZombieDefenseGame({
  tier = 1,
  langFilter = 'both',
  arenaState,
  onClose,
  onStateUpdated
}) {
  const { isFullscreen, toggleFullscreen } = useActiveGameFullscreen();
  const [hellState, setHellState] = useState(() => getGameHellState('pvz_defense'));

  // Release voice immediately when leaving PvZ defense
  useEffect(() => {
    return () => {
      try { stopSpeaking(); } catch {}
    };
  }, []);
  useEffect(() => subscribeGameHellUpdates(() => setHellState(getGameHellState('pvz_defense'))), []);

  const [themeMode, setThemeMode] = useState('night'); // 'day' | 'night' | 'blood'
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedPlantId, setSelectedPlantId] = useState('pea_scout');
  const [shovelMode, setShovelMode] = useState(false);
  const [quizEnabled, setQuizEnabled] = useState(true);
  const [quizSourceId, setQuizSourceId] = useState('all');
  const [autoRead, setAutoRead] = useState(true);
  const [autoSun, setAutoSun] = useState(true);
  const [paused, setPaused] = useState(false);
  const [speedMult, setSpeedMult] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingQuiz, setPendingQuiz] = useState(null);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [toast, setToast] = useState('');
  const qIndexRef = useRef(0);

  const simRef = useRef(createInitialPvzState({ level: Math.max(1, tier * 8), hellState }));
  const vfxRef = useRef({ particles: [], shockwaves: [], floatTexts: [], shakeSec: 0, shakeMag: 0 });
  const hoverRef = useRef(null);
  const canvasRef = useRef(null);
  const themeRef = useRef(themeMode);
  themeRef.current = themeMode;
  const selPlantRef = useRef(selectedPlantId);
  selPlantRef.current = selectedPlantId;

  const [hud, setHud] = useState(() => ({
    sun: simRef.current.sun,
    score: simRef.current.score,
    killed: simRef.current.killed,
    wave: simRef.current.wave,
    totalWaves: simRef.current.totalWaves,
    plantFood: simRef.current.plantFood,
    status: simRef.current.status
  }));
  const rewardGrantedRef = useRef(false);
  const lastHudRef = useRef({
    sun: -1,
    score: -1,
    killed: -1,
    wave: -1,
    totalWaves: -1,
    plantFood: -1,
    status: ''
  });
  const ctxRef = useRef(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const readQuestionAloud = (ex, rate = 0.95) => {
    if (!ex) return;
    const text = String(ex.audioText || ex.term || ex.prompt || '').trim();
    if (!text) return;
    try {
      if (ex.lang === 'zh' || /[\u4e00-\u9fff]/.test(text)) speakChineseWord(text, '');
      else speakWord(text, { lang: 'en', instant: true, rate });
    } catch {}
  };

  useEffect(() => {
    if (!pendingQuiz?.ex || !autoRead) return undefined;
    const t = setTimeout(() => readQuestionAloud(pendingQuiz.ex, 0.95), 90);
    return () => clearTimeout(t);
  }, [pendingQuiz?.ex?.id, autoRead]);

  const resetMatch = (nextHell = hellState) => {
    simRef.current = createInitialPvzState({ level: Math.max(1, tier * 8), hellState: nextHell });
    vfxRef.current = { particles: [], shockwaves: [], floatTexts: [], shakeSec: 0, shakeMag: 0 };
    rewardGrantedRef.current = false;
    setPaused(false);
    setPendingQuiz(null);
    setQuizFeedback(null);
    setHud({
      sun: simRef.current.sun,
      score: 0,
      killed: 0,
      wave: 1,
      totalWaves: simRef.current.totalWaves,
      plantFood: simRef.current.plantFood,
      status: 'playing'
    });
  };

  const filteredPlants = useMemo(
    () => (roleFilter === 'all' ? PVZ_PLANTS : PVZ_PLANTS.filter((p) => p.role === roleFilter)),
    [roleFilter]
  );

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;
    let tick = 0;

    const pushParticles = (x, y, color, count, speed = 110, life = 0.45, size = 4.5) => {
      const arr = vfxRef.current.particles;
      for (let i = 0; i < count; i += 1) {
        if (arr.length > 260) break;
        const ang = Math.random() * Math.PI * 2;
        const sp = speed * (0.45 + Math.random() * 0.75);
        arr.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 24, life, maxLife: life, color, size });
      }
    };

    const frame = (ts) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const st = simRef.current;
      const vfx = vfxRef.current;

      if (!paused && !pendingQuiz && st.status === 'playing') {
        const dt = rawDt * speedMult;
        stepPlantZombieSimulation(st, dt);
        tick += dt;

        if (Array.isArray(st.fxEvents) && st.fxEvents.length > 0) {
          for (const ev of st.fxEvents) {
            if (ev.type === 'muzzle') {
              pushParticles(LAWN_X + (ev.col + 0.85) * CELL_W, LAWN_Y + (ev.row + 0.44) * CELL_H, ev.color || '#fef08a', 4, 70, 0.2, 4);
            } else if (ev.type === 'hit') {
              pushParticles(LAWN_X + ev.x * CELL_W, LAWN_Y + (ev.row + 0.44) * CELL_H, ev.color || '#4ade80', 6, 95, 0.28, 4);
            } else if (ev.type === 'splash') {
              const sx = LAWN_X + ev.x * CELL_W;
              const sy = LAWN_Y + (ev.row + 0.5) * CELL_H;
              vfx.shockwaves.push({ x: sx, y: sy, r: 78, life: 0.36, maxLife: 0.36, color: ev.color });
              pushParticles(sx, sy, ev.color, 10, 150, 0.38, 5);
            } else if (ev.type === 'boom') {
              const bx = LAWN_X + (ev.col + 0.5) * CELL_W;
              const by = LAWN_Y + (ev.row + 0.5) * CELL_H;
              vfx.shockwaves.push({ x: bx, y: by, r: 145, life: 0.52, maxLife: 0.52, color: ev.color });
              pushParticles(bx, by, ev.color, 22, 220, 0.58, 6.5);
              vfx.floatTexts.push({ x: bx, y: by - 16, text: ev.label || 'BOOM!', color: '#fef08a', size: 22, life: 0.85, maxLife: 0.85 });
              vfx.shakeSec = 0.16;
              vfx.shakeMag = 7;
            } else if (ev.type === 'fire_lane') {
              const ly = LAWN_Y + (ev.row + 0.5) * CELL_H;
              for (let cx = 0; cx < PVZ_COLS; cx += 1) {
                pushParticles(LAWN_X + (cx + 0.5) * CELL_W, ly, '#f97316', 4, 130, 0.45, 6);
              }
              vfx.floatTexts.push({ x: CANVAS_W * 0.5, y: ly, text: ev.label || 'HỎA NGỤC!', color: '#fde047', size: 20, life: 0.9, maxLife: 0.9 });
              vfx.shakeSec = 0.18;
              vfx.shakeMag = 6;
            } else if (ev.type === 'freeze_all') {
              vfx.shockwaves.push({ x: CANVAS_W * 0.5, y: CANVAS_H * 0.5, r: 480, life: 0.65, maxLife: 0.65, color: ev.color || '#7dd3fc' });
              pushParticles(CANVAS_W * 0.5, CANVAS_H * 0.5, ev.color || '#e0f2fe', 26, 260, 0.65, 5);
              vfx.floatTexts.push({ x: CANVAS_W * 0.5, y: 120, text: ev.label || 'ĐÓNG BĂNG!', color: '#fde047', size: 22, life: 0.95, maxLife: 0.95 });
            } else if (ev.type === 'plant') {
              const px = LAWN_X + (ev.col + 0.5) * CELL_W;
              const py = LAWN_Y + (ev.row + 0.72) * CELL_H;
              pushParticles(px, py, '#86efac', 9, 95, 0.36, 4.5);
              if (ev.label) vfx.floatTexts.push({ x: px, y: py - 42, text: ev.label, color: '#fde047', size: 15, life: 0.9, maxLife: 0.9 });
            } else if (ev.type === 'sun') {
              const sx = LAWN_X + (ev.col + 0.5) * CELL_W;
              const sy = LAWN_Y + (ev.row + 0.25) * CELL_H;
              vfx.floatTexts.push({ x: sx, y: sy, text: `+${ev.val}☀️`, color: '#fde047', size: 14, life: 0.85, maxLife: 0.85 });
            } else if (ev.type === 'ko') {
              const kx = LAWN_X + ev.x * CELL_W;
              const ky = LAWN_Y + (ev.row + 0.48) * CELL_H;
              pushParticles(kx, ky, ev.color, 12, 130, 0.48, 5);
              vfx.floatTexts.push({ x: kx, y: ky - 22, text: `+${ev.reward}`, color: '#4ade80', size: 13, life: 0.75, maxLife: 0.75 });
            }
          }
          st.fxEvents.length = 0;
        }

        if (autoSun && st.sunOrbs.length > 0) {
          for (const orb of st.sunOrbs) {
            st.sun += orb.val;
            vfx.floatTexts.push({ x: LAWN_X + orb.x * CELL_W, y: LAWN_Y + orb.y * CELL_H, text: `+${orb.val}☀️`, color: '#fde047', size: 14, life: 0.8, maxLife: 0.8 });
          }
          st.sunOrbs = [];
        }

        if (st.status !== 'playing' && !rewardGrantedRef.current) {
          rewardGrantedRef.current = true;
          const stars = st.status === 'won' ? Math.max(6, Math.round(10 * hellState.rewardMult)) : Math.max(1, Math.floor(st.killed / 4));
          try { awardLearningStars(stars, 'pvz_defense_match', `Bảo Vệ Khu Vườn: ${st.killed} zombie`); } catch {}
          onStateUpdated?.({ state: arenaState });
          if (st.status === 'won') playVictorySound();
          else playMismatchSound();
        }
      }

      if (vfx.shakeSec > 0) vfx.shakeSec = Math.max(0, vfx.shakeSec - rawDt);
      for (const p of vfx.particles) { p.life -= rawDt; p.x += p.vx * rawDt; p.y += p.vy * rawDt; p.vy += 180 * rawDt; }
      compactPvzInPlace(vfx.particles, (p) => p.life > 0);
      for (const sw of vfx.shockwaves) sw.life -= rawDt;
      compactPvzInPlace(vfx.shockwaves, (s) => s.life > 0);
      for (const ft of vfx.floatTexts) { ft.life -= rawDt; ft.y -= 28 * rawDt; }
      compactPvzInPlace(vfx.floatTexts, (f) => f.life > 0);

      hudTimer += rawDt;
      if (hudTimer >= 0.16) {
        hudTimer = 0;
        const clampedWave = Math.min(st.totalWaves, st.wave);
        const pf = st.plantFood || 0;
        const prev = lastHudRef.current;
        if (
          prev.sun !== st.sun ||
          prev.score !== st.score ||
          prev.killed !== st.killed ||
          prev.wave !== clampedWave ||
          prev.totalWaves !== st.totalWaves ||
          prev.plantFood !== pf ||
          prev.status !== st.status
        ) {
          lastHudRef.current = { sun: st.sun, score: st.score, killed: st.killed, wave: clampedWave, totalWaves: st.totalWaves, plantFood: pf, status: st.status };
          setHud(lastHudRef.current);
        }
      }

      if (typeof document !== 'undefined' && (document.hidden || ((paused || pendingQuiz) && tick > 0.1))) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const cv = canvasRef.current;
      if (cv) {
        // Smart capped DPR (max 1.35x -> >55% fewer GPU backing pixels than 2.0x while staying crisp HD at locked 60 FPS!)
        const dpr = Math.min(1.35, Math.max(1, window.devicePixelRatio || 1));
        const targetW = Math.round(CANVAS_W * dpr);
        const targetH = Math.round(CANVAS_H * dpr);
        if (cv.width !== targetW || cv.height !== targetH) {
          cv.width = targetW;
          cv.height = targetH;
          ctxRef.current = null;
        }
        const ctx = ctxRef.current || (ctxRef.current = cv.getContext('2d', { alpha: false, desynchronized: true }) || cv.getContext('2d', { alpha: false }));
        const sx = vfx.shakeSec > 0 ? (Math.random() - 0.5) * vfx.shakeMag * 2 : 0;
        const sy = vfx.shakeSec > 0 ? (Math.random() - 0.5) * vfx.shakeMag * 2 : 0;
        ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';

        const hTile = hoverRef.current;
        const hoverState = hTile
          ? { ...hTile, occupied: st.plants.some((p) => p.row === hTile.row && p.col === hTile.col) }
          : null;

        drawPvzLawnAndEnvironment(ctx, CANVAS_W, CANVAS_H, LAWN_X, LAWN_Y, CELL_W, CELL_H, themeRef.current, tick, hoverState);

        if (hoverState && !hoverState.occupied && !shovelMode && st.status === 'playing') {
          drawPvzPlant(ctx, getPvzPlantById(selPlantRef.current), LAWN_X + (hoverState.col + 0.5) * CELL_W, LAWN_Y + (hoverState.row + 0.54) * CELL_H, 0.92, tick, { alpha: 0.45 });
        }

        for (const m of st.mowers) {
          if (!m.active && !m.running) continue;
          drawPvzLawnmower(ctx, m, LAWN_X + m.x * CELL_W + 4, LAWN_Y + m.row * CELL_H + CELL_H * 0.54, tick);
        }

        for (const pl of st.plants) {
          const px = LAWN_X + (pl.col + 0.5) * CELL_W;
          const py = LAWN_Y + (pl.row + 0.54) * CELL_H;
          drawPvzPlant(ctx, getPvzPlantById(pl.plantId), px, py, 0.92, tick, {
            boosted: pl.boosted,
            recoil: pl.recoil || 0,
            hpRatio: pl.hp / Math.max(1, pl.maxHp)
          });
          if (pl.hp < pl.maxHp) {
            const ratio = Math.max(0, pl.hp / pl.maxHp);
            ctx.fillStyle = 'rgba(2,6,23,0.82)';
            ctx.fillRect(px - 22, py + 25, 44, 5);
            ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
            ctx.fillRect(px - 21, py + 26, 42 * ratio, 3);
          }
        }

        for (const pr of st.projectiles) {
          drawPvzProjectile(ctx, pr, LAWN_X + pr.x * CELL_W, LAWN_Y + (pr.row + 0.44) * CELL_H, tick);
        }

        const sortedZ = st.zombies.length > 1 ? [...st.zombies].sort((a, b) => a.row - b.row) : st.zombies;
        for (const z of sortedZ) {
          const zSpec = PVZ_ZOMBIES.find((s) => s.id === z.zId) || PVZ_ZOMBIES[0];
          drawPvzZombie(ctx, zSpec, z, LAWN_X + z.x * CELL_W, LAWN_Y + (z.row + 0.54) * CELL_H, tick);
        }

        for (const orb of st.sunOrbs) {
          drawPvzSunOrb(ctx, LAWN_X + orb.x * CELL_W, LAWN_Y + orb.y * CELL_H, orb.val, tick);
        }

        // Authentic bottom-right Wave Progress Flag Meter!
        const barW = 190;
        const bx = CANVAS_W - barW - 22;
        const by = CANVAS_H - 22;
        const pct = Math.max(0, Math.min(1, (st.wave - 1) / Math.max(1, st.totalWaves)));
        ctx.fillStyle = 'rgba(2,6,23,0.78)';
        ctx.fillRect(bx, by, barW, 12);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(bx + 2, by + 2, (barW - 4) * pct, 8);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, barW, 12);
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Đợt ${Math.min(st.totalWaves, st.wave)}/${st.totalWaves}`, bx - 8, by + 10);

        drawPvzVfxList(ctx, vfx.particles, vfx.shockwaves, vfx.floatTexts);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [paused, pendingQuiz, speedMult, autoSun, shovelMode, hellState, arenaState, onStateUpdated]);

  const mapPointerToGrid = (ev) => {
    const cv = canvasRef.current;
    if (!cv) return null;
    const rect = cv.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_H;
    const col = Math.floor((x - LAWN_X) / CELL_W);
    const row = Math.floor((y - LAWN_Y) / CELL_H);
    if (row < 0 || row >= PVZ_ROWS || col < 0 || col >= PVZ_COLS) return null;
    return { x, y, row, col };
  };

  const handleCanvasClick = (ev) => {
    const st = simRef.current;
    if (st.status !== 'playing') return;
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_H;

    const orbIdx = st.sunOrbs.findIndex((o) => Math.hypot(x - (LAWN_X + o.x * CELL_W), y - (LAWN_Y + o.y * CELL_H)) <= 30);
    if (orbIdx >= 0) {
      st.sun += st.sunOrbs[orbIdx].val;
      st.sunOrbs.splice(orbIdx, 1);
      playMatchSound();
      return;
    }

    const col = Math.floor((x - LAWN_X) / CELL_W);
    const row = Math.floor((y - LAWN_Y) / CELL_H);
    if (row < 0 || row >= PVZ_ROWS || col < 0 || col >= PVZ_COLS) return;

    if (shovelMode) {
      const target = st.plants.find((p) => p.row === row && p.col === col);
      if (target) {
        const refund = Math.floor(getPvzPlantById(target.plantId).cost * 0.5);
        st.sun += refund;
        st.plants = st.plants.filter((p) => p !== target);
        playClickSound();
        notify(`🪓 Đã đào cây (hoàn +${refund}☀️).`);
      }
      setShovelMode(false);
      return;
    }

    const plant = getPvzPlantById(selectedPlantId);
    if (!plant.instant && st.plants.some((p) => p.row === row && p.col === col)) {
      notify('⚠️ Ô cỏ này đã có cây! Chọn ô trống hoặc dùng Xẻng (+50%☀️).');
      return;
    }

    if (quizEnabled) {
      qIndexRef.current += 1;
      const ex = drawPvzRichQuestion({
        sourceId: quizSourceId,
        langFilter,
        tier: Math.max(1, tier),
        arenaState,
        questionIndex: qIndexRef.current,
        sessionSalt: Date.now() + row * 19 + col * 31
      });
      if (ex && Array.isArray(ex.options) && ex.options.length >= 2) {
        playClickSound();
        setQuizFeedback(null);
        setPendingQuiz({ row, col, plant, ex });
        return;
      }
    }

    const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 0, boosted: false });
    if (res.ok) {
      playMatchSound();
      notify(`🌱 Đã trồng ${plant.name}!`);
    } else if (res.reason === 'no_sun') {
      playMismatchSound();
      notify(`☀️ Thiếu Nắng! Cần ${plant.cost}☀️.`);
    }
  };

  const handleAnswerQuiz = (opt) => {
    if (!pendingQuiz || quizFeedback) return;
    const { row, col, plant, ex } = pendingQuiz;
    const st = simRef.current;
    const isCorrect = typeof opt === 'object' && opt !== null && 'isCorrect' in opt
      ? Boolean(opt.isCorrect)
      : String(opt?.value ?? opt?.label ?? opt) === String(ex.answerDisplay || '');

    try {
      const saved = recordArenaSessionResult({
        mode: ex.mode || 'mcq',
        gameId: 'garden',
        tier: Math.max(1, tier),
        solved: 1,
        correct: isCorrect ? 1 : 0,
        sessionBestStreak: isCorrect ? 1 : 0,
        exerciseIds: ex.uid ? [ex.uid] : []
      });
      if (saved?.state) onStateUpdated?.(saved);
    } catch {}

    if (isCorrect) {
      placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 25, boosted: true });
      playMatchSound();
      notify(`✅ CHÍNH XÁC! Trồng ${plant.name} (-25☀️ & +35% HP)!`);
    } else {
      const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 0, boosted: false });
      playMismatchSound();
      notify(res.ok ? `❌ Chưa đúng! Trồng ${plant.name} giá đầy đủ ${plant.cost}☀️.` : `❌ Thiếu ${plant.cost}☀️!`);
    }

    setQuizFeedback({ ok: isCorrect, answerDisplay: ex.answerDisplay, explanationVi: ex.explanationVi });
    setTimeout(() => {
      setQuizFeedback(null);
      setPendingQuiz(null);
    }, isCorrect ? 950 : 1600);
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-2 text-white" data-pvz-game="true">
      {/* 1. COMPACT SINGLE-ROW SEED BANK HUD (Always fits whole game on ONE screen!) */}
      <div className="rounded-2xl border-2 border-amber-400/55 bg-gradient-to-r from-[#2c1a0f] via-[#1c2820] to-[#1a1830] px-2 py-1.5 flex items-center gap-2 overflow-hidden shadow-lg">
        {/* Sun + Quick Exit + Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1.5 rounded-xl bg-slate-900/90 border border-white/15 text-[11px] font-black text-slate-200 cursor-pointer"
          >
            ←
          </button>
          <div className="px-2.5 py-1 rounded-xl bg-amber-500/25 border-2 border-amber-300 text-amber-100 font-black text-sm leading-none flex items-center gap-1">
            <Sun className="w-4 h-4 text-amber-300" />
            <span>{hud.sun}</span>
          </div>
          <button
            type="button"
            disabled={hud.plantFood <= 0}
            onClick={() => {
              const r = triggerPlantFoodUlt(simRef.current);
              if (r.ok) { playVictorySound(); notify('⚡ SIÊU NỘ THỰC VẬT: +100☀️ + Hồi Máu + Quét Đạn!'); }
            }}
            className="px-2 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-lime-400 text-slate-950 font-black text-[11px] disabled:opacity-35 cursor-pointer whitespace-nowrap"
            title="Siêu Nộ Thực Vật"
          >
            ⚡×{hud.plantFood}
          </button>
        </div>

        {/* Single Horizontal Scrollable Seed Packet Ribbon (Real Distinct Art, 0 Clipping!) */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 flex-1 min-w-0">
          {filteredPlants.map((p) => {
            const active = selectedPlantId === p.id && !shovelMode;
            const afford = hud.sun >= Math.max(0, p.cost - (quizEnabled ? 25 : 0));
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => { playClickSound(); setSelectedPlantId(p.id); setShovelMode(false); }}
                title={`${p.name} — ${p.desc}`}
                className={`shrink-0 w-[64px] rounded-xl border px-1 py-0.5 flex flex-col items-center cursor-pointer transition ${
                  active
                    ? 'bg-emerald-600/45 border-amber-300 ring-1 ring-amber-300'
                    : afford
                      ? 'bg-slate-950/90 border-white/20 hover:border-emerald-300'
                      : 'bg-slate-950/55 border-white/10 opacity-55'
                }`}
              >
                <PvzPlantCardThumb spec={p} size={38} />
                <span className="text-[8.5px] font-black truncate w-full text-center leading-tight">{p.name}</span>
                <span className="text-[8.5px] font-bold text-amber-300 leading-none">{p.cost}☀️</span>
              </button>
            );
          })}
        </div>

        {/* Compact Right Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShovelMode((s) => !s)}
            className={`p-1.5 rounded-xl border cursor-pointer ${shovelMode ? 'bg-rose-500 border-white text-white' : 'bg-slate-950 border-white/15 text-slate-200'}`}
            title="Xẻng (+50%☀️ hoàn)"
          >
            <Shovel className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="p-1.5 rounded-xl border border-white/15 bg-slate-950 cursor-pointer"
            title={paused ? 'Tiếp tục' : 'Tạm dừng'}
          >
            {paused ? <Play className="w-4 h-4 text-emerald-300" /> : <Pause className="w-4 h-4 text-amber-300" />}
          </button>
          <button
            type="button"
            onClick={() => setSpeedMult((s) => (s === 1 ? 2 : 1))}
            className={`px-2 py-1.5 rounded-xl border text-[10px] font-black cursor-pointer ${speedMult === 2 ? 'bg-amber-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15'}`}
          >
            {speedMult}×
          </button>
          <button
            type="button"
            data-pvz-autoread-btn="true"
            onClick={() => setAutoRead((a) => !a)}
            className={`p-1.5 rounded-xl border cursor-pointer ${autoRead ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'}`}
            title={autoRead ? 'Tự đọc câu hỏi: Bật' : 'Tự đọc câu hỏi: Tắt'}
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-pvz-fullscreen-btn="true"
            onClick={() => { playClickSound(); toggleFullscreen(); }}
            className={`p-1.5 rounded-xl border cursor-pointer ${isFullscreen ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-sky-200'}`}
            title={isFullscreen ? 'Thu nhỏ màn hình (Esc)' : 'Mở toàn màn hình PvZ'}
            aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Toàn màn hình'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={`p-1.5 rounded-xl border cursor-pointer ${settingsOpen ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-cyan-200'}`}
            title="Kho câu hỏi, lọc cây & Địa Ngục"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Compact Drawer (Keeps lawn 100% visible by default!) */}
      {settingsOpen && (
        <div className="rounded-2xl border border-cyan-400/35 bg-slate-950/95 p-2.5 space-y-2 text-[10.5px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => resetMatch(hellState)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 font-black cursor-pointer"><RotateCcw className="w-3 h-3" /> Chơi lại</button>
            <button type="button" onClick={() => setQuizEnabled((q) => !q)} className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${quizEnabled ? 'bg-cyan-400 text-slate-950 border-white' : 'border-white/15 text-slate-300'}`}>🧠 {quizEnabled ? 'Hỏi Đáp Bật' : 'Trồng Nhanh'}</button>
            <button type="button" onClick={() => setAutoSun((a) => !a)} className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${autoSun ? 'bg-yellow-400 text-slate-950 border-white' : 'border-white/15 text-slate-300'}`}>☀️ {autoSun ? 'Tự Nhặt' : 'Tự Bấm'}</button>
            {[{ id: 'day', label: 'Ngày', icon: <Sun className="w-3 h-3" /> }, { id: 'night', label: 'Đêm', icon: <Moon className="w-3 h-3" /> }, { id: 'blood', label: 'Máu', icon: <Flame className="w-3 h-3" /> }].map((th) => (
              <button key={th.id} type="button" onClick={() => setThemeMode(th.id)} className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-black cursor-pointer ${themeMode === th.id ? 'bg-emerald-400 text-slate-950 border-white' : 'border-white/15 text-slate-300'}`}>{th.icon} {th.label}</button>
            ))}
            {GAME_HELL_TIERS.map((t) => (
              <button key={t.id} type="button" onClick={() => { const next = setGameHellTier(t.id, 'pvz_defense'); setHellState(next); setThemeMode(next.isHellActive ? 'blood' : 'night'); resetMatch(next); }} className={`px-2 py-1 rounded-lg border font-black cursor-pointer ${hellState.tierId === t.id ? t.badgeCls : 'border-white/10 text-slate-400'}`}>{t.emoji} {t.shortName}</button>
            ))}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto" data-pvz-quiz-sources="true">
            <span className="inline-flex items-center gap-1 font-black text-cyan-200 whitespace-nowrap mr-1"><BookOpen className="w-3 h-3" /> Kho:</span>
            {PVZ_QUIZ_SOURCES.map((src) => (
              <button key={src.id} type="button" onClick={() => { setQuizSourceId(src.id); setQuizEnabled(true); }} className={`px-2 py-1 rounded-lg border font-black whitespace-nowrap cursor-pointer ${quizSourceId === src.id ? 'bg-cyan-400 text-slate-950 border-white' : 'border-white/15 text-slate-300'}`}>{src.label}</button>
            ))}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            {PVZ_PLANT_ROLES.map((r) => (
              <button key={r.id} type="button" onClick={() => setRoleFilter(r.id)} className={`px-2 py-1 rounded-lg border font-black whitespace-nowrap cursor-pointer ${roleFilter === r.id ? 'bg-emerald-400 text-slate-950 border-white' : 'border-white/15 text-slate-300'}`}>{r.label}</button>
            ))}
          </div>
        </div>
      )}

      {/* Keep hidden semantic marker so quiz-sources contract stays readable even when collapsed */}
      {!settingsOpen && <div className="sr-only" data-pvz-quiz-sources="true" />}

      {toast && (
        <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-[11px] font-bold text-emerald-100">
          {toast}
        </div>
      )}

      {/* 2. FULL-VIEWPORT 12×5 (60-TILE!) HAND-PAINTED BATTLEFIELD */}
      <div className="relative rounded-2xl border-2 border-emerald-400/50 bg-slate-950 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onPointerMove={(ev) => { const h = mapPointerToGrid(ev); hoverRef.current = h ? { row: h.row, col: h.col } : null; }}
          onPointerLeave={() => { hoverRef.current = null; }}
          className="w-full max-h-[calc(100vh-185px)] object-contain mx-auto block cursor-crosshair select-none touch-manipulation"
        />

        {/* Auto-Reading Single-Viewport Zero-Scroll Quiz Modal (Portaled to document.body — always viewport center!) */}
        {pendingQuiz && typeof document !== 'undefined' && createPortal(
          <div data-pvz-quiz-modal="true" className="uni-q-backdrop">
            <div
              className="uni-q-frame border border-amber-200/38 text-white"
              style={{
                background:
                  'radial-gradient(circle at 14% 0%, rgba(251,191,36,0.15), transparent 46%), linear-gradient(162deg, rgba(24,22,56,0.97) 0%, rgba(13,18,40,0.98) 100%)'
              }}
            >
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <PvzPlantCardThumb spec={pendingQuiz.plant} size={34} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-cyan-300 truncate">{pendingQuiz.ex.sourceLabel}</div>
                    <div className="text-xs font-black text-amber-200 truncate">Trồng {pendingQuiz.plant.name} (-25☀️ &amp; +35% HP!)</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => readQuestionAloud(pendingQuiz.ex, 0.72)} className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-300/40 text-amber-200 text-[10px] font-black cursor-pointer">🐢 0.75×</button>
                  <button type="button" onClick={() => readQuestionAloud(pendingQuiz.ex, 0.95)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/25 border border-cyan-300/50 text-cyan-100 text-[10px] font-black cursor-pointer"><Volume2 className="w-3.5 h-3.5" /> Đọc</button>
                </div>
              </div>
              <div className="uni-q-prompt-box rounded-2xl bg-slate-950/80 border border-white/15 space-y-1 shrink-0">
                {pendingQuiz.ex.visualEmoji && <div className="uni-q-emoji text-2xl text-center leading-none">{pendingQuiz.ex.visualEmoji}</div>}
                <div className="uni-q-prompt-text font-black text-white">{pendingQuiz.ex.prompt}</div>
                {pendingQuiz.ex.promptSub && <div className="text-[11px] text-cyan-200/90 leading-snug">{pendingQuiz.ex.promptSub}</div>}
              </div>
              <div className="uni-q-options shrink-0">
                {pendingQuiz.ex.options.slice(0, 4).map((opt, idx) => (
                  <button
                    key={`${opt.id}_${idx}`}
                    type="button"
                    disabled={Boolean(quizFeedback)}
                    onClick={() => handleAnswerQuiz(opt)}
                    className={`uni-q-btn rounded-xl border font-bold text-left cursor-pointer transition ${
                      quizFeedback ? (opt.isCorrect ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100' : 'border-white/10 bg-slate-950/60 text-slate-400') : 'border-white/20 bg-slate-900 hover:bg-emerald-600/35 hover:border-emerald-300 text-white'
                    }`}
                  >
                    <div>{String.fromCharCode(65 + idx)}. {opt.label}</div>
                    {opt.sub && <div className="text-[10px] font-normal text-amber-200/85 mt-0.5 truncate">{opt.sub}</div>}
                  </button>
                ))}
              </div>
              {quizFeedback && (
                <div className={`uni-q-feedback rounded-xl border font-bold shrink-0 ${quizFeedback.ok ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100' : 'bg-rose-950/90 border-rose-400 text-rose-100'}`}>
                  <div>{quizFeedback.ok ? '✅ CHÍNH XÁC! Cây được giảm -25☀️ & CƯỜNG HÓA!' : `❌ Đáp án đúng: ${quizFeedback.answerDisplay}`}</div>
                  {quizFeedback.explanationVi && <div className="text-[10.5px] font-normal opacity-90 mt-0.5 truncate">{quizFeedback.explanationVi}</div>}
                </div>
              )}
              {!quizFeedback && <button type="button" onClick={() => setPendingQuiz(null)} className="w-full py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-slate-300 cursor-pointer shrink-0">Hủy trồng</button>}
            </div>
          </div>,
          document.body
        )}

        {hud.status !== 'playing' && typeof document !== 'undefined' && createPortal(
          <div className="uni-q-backdrop">
            <div className="uni-q-frame max-w-sm rounded-2xl border-2 border-amber-300 bg-[#121633] text-center text-white">
              <div className="text-4xl">{hud.status === 'won' ? '🏆' : '💀'}</div>
              <h3 className="text-lg font-black text-white">{hud.status === 'won' ? 'Chiến Thắng Toàn Bộ Đợt Sóng!' : 'Khu Vườn Đã Thất Thủ!'}</h3>
              <p className="text-xs text-amber-200 font-bold">Đã hạ {hud.killed} zombie • Điểm: {hud.score} • {hellState.tier.name}</p>
              <button type="button" onClick={() => resetMatch(hellState)} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 text-slate-950 font-black text-sm cursor-pointer">🔄 Chơi Lại Ngay</button>
            </div>
          </div>,
          document.body
        )}
      </div>
    </div>
  );
}
