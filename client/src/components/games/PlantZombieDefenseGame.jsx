import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sun,
  Zap,
  Shield,
  Shovel,
  Flame,
  Volume2,
  Moon,
  BookOpen
} from 'lucide-react';
import { GameTopBar } from './GameStudioHud.jsx';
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
  stepPlantZombieSimulation
} from '../../services/plantZombieEngine.js';
import {
  PVZ_QUIZ_SOURCES,
  drawPvzRichQuestion
} from '../../services/pvzQuestionBankAdapter.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  getGameHellState,
  GAME_HELL_TIERS,
  setGameHellTier,
  subscribeGameHellUpdates
} from '../../services/gameHellModeEngine.js';
import { awardLearningStars } from '../../services/learningProgressHub.js';
import { speakWord, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import { playClickSound, playMatchSound, playVictorySound, playMismatchSound } from '../../utils/gameAudio.js';

const CANVAS_W = 1020;
const CANVAS_H = 540;
// Precisely calibrated to the hand-painted 5×9 checkerboard in `/games/pvz/lawn-night.jpg`!
const LAWN_X = 164;
const LAWN_Y = 124;
const CELL_W = 76;
const CELL_H = 73;

const PVZ_RULES = [
  { title: 'Trả Lời Câu Hỏi Để Trồng Cây', detail: 'Chọn 1 trong 36 loài cây rồi bấm vào ô cỏ 5×9. Trả lời ĐÚNG câu hỏi Anh/Trung → giảm ngay -25 Nắng & cây được cường hóa (+35% Máu, +25% Sát thương)!' },
  { title: '36 Loài Cây Đủ 8 Hệ Chiến Thuật', detail: 'Đủ mọi vai trò: Nắng, Xạ Thủ (Đậu Đôi / Ba Làn / Máy 6 Nòng), Băng Tuyết (Dưa Hấu Băng), Giáp (Óc Chó Khổng Lồ), Nổ (Bom Anh Đào / Ớt / Nấm Hạt Nhân), Xuyên Thấu, Hỗ Trợ & Huyền Thoại!' },
  { title: '12 Chủng Zombie & Máy Cắt Cỏ', detail: 'Zombie Thường, Cầm Cờ, Đội Nón, Đội Xô, Chạy Nhanh, Khiên Sắt, Khổng Lồ, Thủ Lĩnh Huyết Nguyệt... Mỗi làn có 1 máy cắt cỏ thép cứu nguy!' },
  { title: 'Đổi Sân Ngày / Đêm / Huyết Nguyệt', detail: 'Tự chọn sân cỏ ban ngày tươi sáng, đêm trăng xanh mát, hoặc sân Huyết Nguyệt Địa Ngục bất cứ lúc nào!' }
];

export default function PlantZombieDefenseGame({
  tier = 1,
  langFilter = 'both',
  arenaState,
  onClose,
  onStateUpdated
}) {
  const [hellState, setHellState] = useState(() => getGameHellState('pvz_defense'));
  useEffect(() => subscribeGameHellUpdates(() => setHellState(getGameHellState('pvz_defense'))), []);

  // Default to crisp hand-painted moonlight board (`night` matches authentic artwork natively; user can switch day/blood!)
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
  const [pendingQuiz, setPendingQuiz] = useState(null);
  const [quizFeedback, setQuizFeedback] = useState(null); // { ok, answerDisplay, explanationVi }
  const qIndexRef = useRef(0);
  const [toast, setToast] = useState('');

  const readQuestionAloud = (ex, rate = 0.95) => {
    if (!ex) return;
    const text = String(ex.audioText || ex.term || ex.prompt || '').trim();
    if (!text) return;
    try {
      if (ex.lang === 'zh' || /[\u4e00-\u9fff]/.test(text)) {
        speakChineseWord(text, '');
      } else {
        speakWord(text, { lang: 'en', instant: true, rate });
      }
    } catch {}
  };

  // Auto-read aloud immediately whenever a new question pops up!
  useEffect(() => {
    if (!pendingQuiz?.ex || !autoRead) return undefined;
    const timer = setTimeout(() => {
      readQuestionAloud(pendingQuiz.ex, 0.95);
    }, 90);
    return () => clearTimeout(timer);
  }, [pendingQuiz?.ex?.id, autoRead]);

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
    status: simRef.current.status,
    plantCount: simRef.current.plants.length
  }));
  const rewardGrantedRef = useRef(false);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const resetMatch = (nextHell = hellState) => {
    simRef.current = createInitialPvzState({ level: Math.max(1, tier * 8), hellState: nextHell });
    vfxRef.current = { particles: [], shockwaves: [], floatTexts: [], shakeSec: 0, shakeMag: 0 };
    rewardGrantedRef.current = false;
    setPaused(false);
    setPendingQuiz(null);
    setHud({
      sun: simRef.current.sun,
      score: 0,
      killed: 0,
      wave: 1,
      totalWaves: simRef.current.totalWaves,
      status: 'playing',
      plantCount: 0
    });
  };

  const filteredPlants = useMemo(
    () => (roleFilter === 'all' ? PVZ_PLANTS : PVZ_PLANTS.filter((p) => p.role === roleFilter)),
    [roleFilter]
  );

  // 60FPS Simulation, VFX Particle Consumer & Crisp HiDPI Renderer
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;
    let tick = 0;

    const pushParticles = (x, y, color, count, speed = 110, life = 0.45, size = 4.5) => {
      const arr = vfxRef.current.particles;
      for (let i = 0; i < count; i += 1) {
        if (arr.length > 240) break;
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

        // Consume combat VFX events from pure engine
        if (Array.isArray(st.fxEvents) && st.fxEvents.length > 0) {
          for (const ev of st.fxEvents) {
            if (ev.type === 'muzzle') {
              const mx = LAWN_X + (ev.col + 0.85) * CELL_W;
              const my = LAWN_Y + (ev.row + 0.44) * CELL_H;
              pushParticles(mx, my, ev.color || '#fef08a', 4, 70, 0.2, 4);
            } else if (ev.type === 'hit') {
              const hx = LAWN_X + ev.x * CELL_W;
              const hy = LAWN_Y + (ev.row + 0.44) * CELL_H;
              pushParticles(hx, hy, ev.color || '#4ade80', 6, 95, 0.28, 4);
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
              pushParticles(bx, by, '#fef08a', 14, 160, 0.45, 5);
              vfx.floatTexts.push({ x: bx, y: by - 16, text: ev.label || 'BOOM!', color: '#fef08a', size: 22, life: 0.85, maxLife: 0.85 });
              vfx.shakeSec = 0.16;
              vfx.shakeMag = 7;
            } else if (ev.type === 'fire_lane') {
              const ly = LAWN_Y + (ev.row + 0.5) * CELL_H;
              for (let cx = 0; cx < PVZ_COLS; cx += 1) {
                pushParticles(LAWN_X + (cx + 0.5) * CELL_W, ly, '#f97316', 5, 130, 0.45, 6);
              }
              vfx.floatTexts.push({ x: CANVAS_W * 0.5, y: ly, text: ev.label || 'HỎA NGỤC!', color: '#fde047', size: 20, life: 0.9, maxLife: 0.9 });
              vfx.shakeSec = 0.18;
              vfx.shakeMag = 6;
            } else if (ev.type === 'freeze_all') {
              vfx.shockwaves.push({ x: CANVAS_W * 0.5, y: CANVAS_H * 0.5, r: 420, life: 0.65, maxLife: 0.65, color: '#7dd3fc' });
              pushParticles(CANVAS_W * 0.5, CANVAS_H * 0.5, '#e0f2fe', 26, 260, 0.65, 5);
              vfx.floatTexts.push({ x: CANVAS_W * 0.5, y: 120, text: 'ĐÓNG BĂNG!', color: '#7dd3fc', size: 22, life: 0.95, maxLife: 0.95 });
            } else if (ev.type === 'plant') {
              const px = LAWN_X + (ev.col + 0.5) * CELL_W;
              const py = LAWN_Y + (ev.row + 0.72) * CELL_H;
              pushParticles(px, py, '#86efac', 9, 95, 0.36, 4.5);
              if (ev.label) {
                vfx.floatTexts.push({ x: px, y: py - 42, text: ev.label, color: '#fde047', size: 15, life: 0.9, maxLife: 0.9 });
              }
            } else if (ev.type === 'sun') {
              const sx = LAWN_X + (ev.col + 0.5) * CELL_W;
              const sy = LAWN_Y + (ev.row + 0.25) * CELL_H;
              pushParticles(sx, sy, '#fde047', 6, 70, 0.4, 4);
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
            vfx.floatTexts.push({
              x: LAWN_X + orb.x * CELL_W,
              y: LAWN_Y + orb.y * CELL_H,
              text: `+${orb.val}☀️`,
              color: '#fde047',
              size: 14,
              life: 0.8,
              maxLife: 0.8
            });
          }
          st.sunOrbs = [];
        }

        if (st.status !== 'playing' && !rewardGrantedRef.current) {
          rewardGrantedRef.current = true;
          const stars = st.status === 'won' ? Math.max(5, Math.round(8 * hellState.rewardMult)) : Math.max(1, Math.floor(st.killed / 4));
          try { awardLearningStars(stars, 'pvz_defense_match', `Bảo Vệ Khu Vườn: ${st.killed} zombie`); } catch {}
          onStateUpdated?.({ state: arenaState });
          if (st.status === 'won') playVictorySound();
          else playMismatchSound();
        }
      }

      // Advance VFX particles & shake smoothly even during brief pauses
      if (vfx.shakeSec > 0) vfx.shakeSec = Math.max(0, vfx.shakeSec - rawDt);
      for (const p of vfx.particles) {
        p.life -= rawDt;
        p.x += p.vx * rawDt;
        p.y += p.vy * rawDt;
        p.vy += 180 * rawDt;
      }
      vfx.particles = vfx.particles.filter((p) => p.life > 0);
      for (const sw of vfx.shockwaves) sw.life -= rawDt;
      vfx.shockwaves = vfx.shockwaves.filter((s) => s.life > 0);
      for (const ft of vfx.floatTexts) {
        ft.life -= rawDt;
        ft.y -= 28 * rawDt;
      }
      vfx.floatTexts = vfx.floatTexts.filter((f) => f.life > 0);

      hudTimer += rawDt;
      if (hudTimer >= 0.14) {
        hudTimer = 0;
        setHud({
          sun: st.sun,
          score: st.score,
          killed: st.killed,
          wave: Math.min(st.totalWaves, st.wave),
          totalWaves: st.totalWaves,
          status: st.status,
          plantCount: st.plants.length
        });
      }

      // Draw ultra-crisp HiDPI Canvas scene
      const cv = canvasRef.current;
      if (cv) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cv.width !== CANVAS_W * dpr || cv.height !== CANVAS_H * dpr) {
          cv.width = CANVAS_W * dpr;
          cv.height = CANVAS_H * dpr;
        }
        const ctx = cv.getContext('2d');
        const sx = vfx.shakeSec > 0 ? (Math.random() - 0.5) * vfx.shakeMag * 2 : 0;
        const sy = vfx.shakeSec > 0 ? (Math.random() - 0.5) * vfx.shakeMag * 2 : 0;
        ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const hTile = hoverRef.current;
        const hoverState = hTile
          ? {
            ...hTile,
            occupied: st.plants.some((p) => p.row === hTile.row && p.col === hTile.col)
          }
          : null;

        // 1. Lush storybook backyard lawn, picket fence, string lights, porch & cobblestone curb
        drawPvzLawnAndEnvironment(ctx, CANVAS_W, CANVAS_H, LAWN_X, LAWN_Y, CELL_W, CELL_H, themeRef.current, tick, hoverState);

        // 2. Ghost preview of selected plant on hovered empty tile!
        if (hoverState && !hoverState.occupied && !shovelMode && st.status === 'playing') {
          const previewSpec = getPvzPlantById(selPlantRef.current);
          drawPvzPlant(
            ctx,
            previewSpec,
            LAWN_X + (hoverState.col + 0.5) * CELL_W,
            LAWN_Y + (hoverState.row + 0.54) * CELL_H,
            1.02,
            tick,
            { alpha: 0.48, hpRatio: 1 }
          );
        }

        // 3. Detailed steel rotary lawnmowers parked cleanly on the left stone curb edge!
        for (const m of st.mowers) {
          if (!m.active && !m.running) continue;
          const mx = LAWN_X + m.x * CELL_W + 4;
          const my = LAWN_Y + m.row * CELL_H + CELL_H * 0.54;
          drawPvzLawnmower(ctx, m, mx, my, tick);
        }

        // 4. All 36 sculpted illustrated plants with recoil, boost rings & damage cracks
        for (const pl of st.plants) {
          const spec = getPvzPlantById(pl.plantId);
          const px = LAWN_X + (pl.col + 0.5) * CELL_W;
          const py = LAWN_Y + (pl.row + 0.54) * CELL_H;
          drawPvzPlant(ctx, spec, px, py, 0.94, tick, {
            boosted: pl.boosted,
            recoil: pl.recoil || 0,
            hpRatio: pl.hp / Math.max(1, pl.maxHp)
          });
          if (pl.hp < pl.maxHp) {
            const ratio = Math.max(0, pl.hp / pl.maxHp);
            ctx.fillStyle = 'rgba(2,6,23,0.82)';
            ctx.fillRect(px - 22, py + 26, 44, 5);
            ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
            ctx.fillRect(px - 21, py + 27, 42 * ratio, 3);
          }
        }

        // 5. Glowing projectiles with motion trails
        for (const pr of st.projectiles) {
          const px = LAWN_X + pr.x * CELL_W;
          const py = LAWN_Y + (pr.row + 0.44) * CELL_H;
          drawPvzProjectile(ctx, pr, px, py, tick);
        }

        // 6. All 12 articulated illustrated cartoon zombies (sorted Y-depth cleanly by row)
        const sortedZ = [...st.zombies].sort((a, b) => a.row - b.row);
        for (const z of sortedZ) {
          const zSpec = PVZ_ZOMBIES.find((s) => s.id === z.zId) || PVZ_ZOMBIES[0];
          const zx = LAWN_X + z.x * CELL_W;
          const zy = LAWN_Y + (z.row + 0.54) * CELL_H;
          drawPvzZombie(ctx, zSpec, z, zx, zy, tick);
        }

        // 7. Ambient falling glowing Sun orbs
        for (const orb of st.sunOrbs) {
          drawPvzSunOrb(ctx, LAWN_X + orb.x * CELL_W, LAWN_Y + orb.y * CELL_H, orb.val, tick);
        }

        // 8. Juice particles, shockwaves & floating callouts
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

  const handleCanvasMove = (ev) => {
    const hit = mapPointerToGrid(ev);
    hoverRef.current = hit ? { row: hit.row, col: hit.col } : null;
  };

  const handleCanvasClick = (ev) => {
    const st = simRef.current;
    if (st.status !== 'playing') return;
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_H;

    // Collect sun orb first if clicked directly
    const orbIdx = st.sunOrbs.findIndex((o) => {
      const ox = LAWN_X + o.x * CELL_W;
      const oy = LAWN_Y + o.y * CELL_H;
      return Math.hypot(x - ox, y - oy) <= 28;
    });
    if (orbIdx >= 0) {
      const orb = st.sunOrbs[orbIdx];
      st.sun += orb.val;
      st.sunOrbs.splice(orbIdx, 1);
      playMatchSound();
      return;
    }

    const col = Math.floor((x - LAWN_X) / CELL_W);
    const row = Math.floor((y - LAWN_Y) / CELL_H);
    if (row < 0 || row >= PVZ_ROWS || col < 0 || col >= PVZ_COLS) return;

    if (shovelMode) {
      const prevLen = st.plants.length;
      st.plants = st.plants.filter((p) => !(p.row === row && p.col === col));
      if (st.plants.length < prevLen) {
        playClickSound();
        notify(`🪓 Đã đào cây ở ô (${row + 1},${col + 1}).`);
      }
      setShovelMode(false);
      return;
    }

    const plant = getPvzPlantById(selectedPlantId);
    if (!plant.instant && st.plants.some((p) => p.row === row && p.col === col)) {
      notify('⚠️ Ô cỏ này đã có cây rồi! Chọn ô trống hoặc dùng Xẻng.');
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
      notify(`☀️ Thiếu Nắng! Cần ${plant.cost} ☀️ (hiện có ${st.sun} ☀️).`);
    }
  };

  const handleAnswerQuiz = (opt) => {
    if (!pendingQuiz || quizFeedback) return;
    const { row, col, plant, ex } = pendingQuiz;
    const st = simRef.current;
    const isCorrect = typeof opt === 'object' && opt !== null && 'isCorrect' in opt
      ? Boolean(opt.isCorrect)
      : String(opt?.value ?? opt?.label ?? opt) === String(ex.answerDisplay || '');

    // Record answer straight into global Arena XP / Stars / Wrong Book!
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
      const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 25, boosted: true });
      playMatchSound();
      if (res.ok) notify(`✅ CHÍNH XÁC! Trồng ${plant.name} GIẢM -25☀️ + CƯỜNG HÓA!`);
    } else {
      const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 0, boosted: false });
      playMismatchSound();
      if (res.ok) notify(`❌ Chưa đúng! Trồng ${plant.name} giá đầy đủ ${plant.cost}☀️.`);
      else notify(`❌ Chưa đúng & thiếu ${plant.cost}☀️ để trồng ${plant.name}!`);
    }

    setQuizFeedback({
      ok: isCorrect,
      answerDisplay: ex.answerDisplay,
      explanationVi: ex.explanationVi
    });
    setTimeout(() => {
      setQuizFeedback(null);
      setPendingQuiz(null);
    }, isCorrect ? 1150 : 1850);
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-3 text-white" data-pvz-game="true">
      <GameTopBar
        badge="BẢO VỆ KHU VƯỜN • 36 CÂY × 12 ZOMBIE"
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/45"
        title="Bảo Vệ Khu Vườn (Plant vs Zombie)"
        subtitle={`Đợt ${hud.wave}/${hud.totalWaves} • Đã hạ: ${hud.killed} zombie • ${hellState.tier.emoji} ${hellState.tier.name} (×${hellState.rewardMult})`}
        objective="Trả lời đúng câu hỏi Anh/Trung để giảm -25 Nắng & cường hóa 36 loài cây vẽ tay sắc nét chặn 12 chủng zombie!"
        accentGrad="from-emerald-950 via-slate-950 to-rose-950"
        stats={[
          { label: 'Nắng', value: `${hud.sun} ☀️`, tone: 'border-amber-400/50 text-amber-200' },
          { label: 'Đợt Sóng', value: `${hud.wave}/${hud.totalWaves}`, tone: 'border-cyan-400/45 text-cyan-200' },
          { label: 'Đã Hạ', value: `${hud.killed} 🧟`, tone: 'border-rose-400/45 text-rose-200' },
          { label: 'Điểm', value: `${hud.score}`, tone: 'border-emerald-400/45 text-emerald-200' }
        ]}
        rules={PVZ_RULES}
        onClose={onClose}
      />

      {/* Quick Control Bar + Lawn Theme Switch + Hell Tier */}
      <div className="arena-panel rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 font-black cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5 text-emerald-300" /> : <Pause className="w-3.5 h-3.5 text-amber-300" />}
            {paused ? 'Tiếp Tục' : 'Tạm Dừng'}
          </button>
          <button
            type="button"
            onClick={() => resetMatch(hellState)}
            className="arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 font-black cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Chơi Lại
          </button>
          <button
            type="button"
            onClick={() => setSpeedMult((s) => (s === 1 ? 2 : 1))}
            className={`arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-black cursor-pointer ${
              speedMult === 2 ? 'bg-amber-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> {speedMult}×
          </button>
          <button
            type="button"
            onClick={() => setQuizEnabled((q) => !q)}
            className={`arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-black cursor-pointer ${
              quizEnabled ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'
            }`}
          >
            🧠 {quizEnabled ? 'Hỏi Đáp Bật' : 'Trồng Nhanh'}
          </button>
          <button
            type="button"
            data-pvz-autoread-btn="true"
            onClick={() => setAutoRead((a) => !a)}
            className={`arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-black cursor-pointer ${
              autoRead ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" /> {autoRead ? 'Tự Đọc: Bật' : 'Tự Đọc: Tắt'}
          </button>
          <button
            type="button"
            onClick={() => setAutoSun((a) => !a)}
            className={`arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-black cursor-pointer ${
              autoSun ? 'bg-yellow-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5" /> {autoSun ? 'Tự Nhặt' : 'Tự Bấm'}
          </button>
          <button
            type="button"
            onClick={() => setShovelMode((s) => !s)}
            className={`arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-black cursor-pointer ${
              shovelMode ? 'bg-rose-500 text-white border-white' : 'bg-slate-950 border-white/15'
            }`}
          >
            <Shovel className="w-3.5 h-3.5" /> Xẻng
          </button>
          {/* Lawn Theme Picker */}
          <div className="inline-flex items-center rounded-xl border border-white/15 bg-slate-950 p-0.5 gap-0.5">
            {[
              { id: 'day', icon: <Sun className="w-3 h-3" />, label: 'Ngày' },
              { id: 'night', icon: <Moon className="w-3 h-3" />, label: 'Đêm' },
              { id: 'blood', icon: <Flame className="w-3 h-3" />, label: 'Máu' }
            ].map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setThemeMode(th.id)}
                className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                  themeMode === th.id ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                {th.icon} {th.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          {GAME_HELL_TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                const next = setGameHellTier(t.id, 'pvz_defense');
                setHellState(next);
                if (next.isHellActive) setThemeMode('blood');
                else setThemeMode('day');
                resetMatch(next);
              }}
              className={`px-2 py-1 rounded-lg border text-[10px] font-black whitespace-nowrap cursor-pointer ${
                hellState.tierId === t.id ? t.badgeCls : 'bg-slate-950 border-white/10 text-slate-400'
              }`}
            >
              {t.emoji} {t.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* All-System Question Bank Selector Strip (22,000+ Questions!) */}
      <div className="arena-panel rounded-2xl px-2.5 py-2 flex items-center gap-1.5 overflow-x-auto" data-pvz-quiz-sources="true">
        <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-cyan-200 whitespace-nowrap mr-1 shrink-0">
          <BookOpen className="w-3.5 h-3.5" /> Kho câu hỏi:
        </span>
        {PVZ_QUIZ_SOURCES.map((src) => (
          <button
            key={src.id}
            type="button"
            title={src.desc}
            onClick={() => {
              playClickSound();
              setQuizSourceId(src.id);
              setQuizEnabled(true);
            }}
            className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-black whitespace-nowrap cursor-pointer ${
              quizSourceId === src.id ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'
            }`}
          >
            {src.label}
          </button>
        ))}
      </div>

      {/* Role Filter + 36 Illustrated Live-Portrait Plant Cards */}
      <div className="arena-panel rounded-2xl p-2.5 space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PVZ_PLANT_ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoleFilter(r.id)}
              className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-black whitespace-nowrap cursor-pointer ${
                roleFilter === r.id ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-slate-950 border-white/15 text-slate-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5 max-h-48 overflow-y-auto pr-1">
          {filteredPlants.map((p) => {
            const active = selectedPlantId === p.id && !shovelMode;
            const afford = hud.sun >= Math.max(0, p.cost - (quizEnabled ? 25 : 0));
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setSelectedPlantId(p.id);
                  setShovelMode(false);
                }}
                title={p.desc}
                className={`rounded-xl border p-1.5 text-center cursor-pointer transition flex flex-col items-center gap-0.5 ${
                  active
                    ? 'bg-gradient-to-b from-emerald-500/35 to-amber-500/20 border-amber-300 text-white ring-1 ring-amber-300/60'
                    : afford
                      ? 'bg-gradient-to-b from-slate-900 to-slate-950 border-white/15 text-slate-100 hover:border-emerald-400/60'
                      : 'bg-slate-950/65 border-white/10 text-slate-500 opacity-75'
                }`}
              >
                <PvzPlantCardThumb spec={p} size={44} />
                <span className="text-[9.5px] font-black truncate w-full">{p.name}</span>
                <span className="text-[9px] font-bold text-amber-300">{p.cost}☀️</span>
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="arena-pop-once px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-xs font-bold text-emerald-100">
          {toast}
        </div>
      )}

      {/* 60FPS HiDPI Illustrated Backyard Lawn Arena */}
      <div className="relative rounded-2xl border-2 border-emerald-400/50 bg-slate-950 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onPointerMove={handleCanvasMove}
          onPointerLeave={() => { hoverRef.current = null; }}
          className="w-full h-auto block cursor-crosshair select-none touch-manipulation"
        />

        {/* Super-Detailed Auto-Reading Quiz-to-Plant Overlay */}
        {pendingQuiz && (
          <div
            data-pvz-quiz-modal="true"
            className="absolute inset-0 bg-slate-950/88 flex items-center justify-center p-3"
          >
            <div className="w-full max-w-lg rounded-2xl border-2 border-amber-300/80 bg-[#121633] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <PvzPlantCardThumb spec={pendingQuiz.plant} size={38} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-cyan-300 truncate">{pendingQuiz.ex.sourceLabel || pendingQuiz.ex.badge}</div>
                    <div className="text-xs font-black text-amber-200 truncate">
                      Trồng {pendingQuiz.plant.name} (-25☀️ &amp; +35% HP nếu đúng!)
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => readQuestionAloud(pendingQuiz.ex, 0.72)}
                    className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-300/40 text-amber-200 text-[10px] font-black cursor-pointer"
                    title="Đọc chậm"
                  >
                    🐢 0.75×
                  </button>
                  <button
                    type="button"
                    onClick={() => readQuestionAloud(pendingQuiz.ex, 0.95)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/25 border border-cyan-300/50 text-cyan-100 text-[10px] font-black cursor-pointer"
                    aria-label="Đọc lại câu hỏi"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Đọc
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/75 border border-white/15 p-3 space-y-1">
                {pendingQuiz.ex.visualEmoji && (
                  <div className="text-3xl text-center mb-1">{pendingQuiz.ex.visualEmoji}</div>
                )}
                <div className="text-sm sm:text-base font-black text-white leading-snug">
                  {pendingQuiz.ex.prompt}
                </div>
                {pendingQuiz.ex.promptSub && (
                  <div className="text-[11px] text-cyan-200/90">
                    {pendingQuiz.ex.promptSub}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pendingQuiz.ex.options.slice(0, 4).map((opt, idx) => {
                  const isRight = Boolean(opt.isCorrect);
                  const cls = quizFeedback
                    ? isRight
                      ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100'
                      : 'border-white/10 bg-slate-950/60 text-slate-400'
                    : 'border-white/20 bg-slate-900 hover:bg-emerald-600/35 hover:border-emerald-300 text-white';
                  return (
                    <button
                      key={`${opt.id}_${idx}`}
                      type="button"
                      disabled={Boolean(quizFeedback)}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold text-left cursor-pointer transition ${cls}`}
                    >
                      <div>{String.fromCharCode(65 + idx)}. {opt.label}</div>
                      {opt.sub && <div className="text-[10px] font-normal text-amber-200/85 mt-0.5">{opt.sub}</div>}
                    </button>
                  );
                })}
              </div>

              {quizFeedback && (
                <div className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  quizFeedback.ok
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                    : 'bg-rose-950/90 border-rose-400 text-rose-100'
                }`}>
                  <div>{quizFeedback.ok ? '✅ CHÍNH XÁC! Cây được giảm -25☀️ & CƯỜNG HÓA!' : `❌ Đáp án đúng: ${quizFeedback.answerDisplay}`}</div>
                  {quizFeedback.explanationVi && (
                    <div className="text-[11px] font-normal opacity-90 mt-0.5">{quizFeedback.explanationVi}</div>
                  )}
                </div>
              )}

              {!quizFeedback && (
                <button
                  type="button"
                  onClick={() => setPendingQuiz(null)}
                  className="w-full py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-slate-300 cursor-pointer"
                >
                  Hủy trồng
                </button>
              )}
            </div>
          </div>
        )}

        {/* Victory / Defeat Overlay */}
        {hud.status !== 'playing' && (
          <div className="absolute inset-0 bg-slate-950/88 flex items-center justify-center p-4">
            <div className="rounded-2xl border-2 border-amber-300 bg-[#121633] p-5 text-center space-y-3 max-w-sm">
              <div className="text-4xl">{hud.status === 'won' ? '🏆' : '💀'}</div>
              <h3 className="text-lg font-black text-white">
                {hud.status === 'won' ? 'Chiến Thắng Toàn Bộ Đợt Sóng!' : 'Khu Vườn Đã Thất Thủ!'}
              </h3>
              <p className="text-xs text-amber-200 font-bold">
                Đã hạ {hud.killed} zombie • Điểm: {hud.score} • Mức: {hellState.tier.name} (×{hellState.rewardMult})
              </p>
              <button
                type="button"
                onClick={() => resetMatch(hellState)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                🔄 Chơi Lại Ngay
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
