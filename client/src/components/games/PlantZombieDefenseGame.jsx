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
  Volume2
} from 'lucide-react';
import { GameTopBar } from './GameStudioHud.jsx';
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
  getGameHellState,
  GAME_HELL_TIERS,
  setGameHellTier,
  subscribeGameHellUpdates
} from '../../services/gameHellModeEngine.js';
import { getNextUniqueExerciseBatch } from '../../services/superArenaEngine.js';
import { awardLearningStars } from '../../services/learningProgressHub.js';
import { speakWord, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import { playClickSound, playMatchSound, playVictorySound, playMismatchSound } from '../../utils/gameAudio.js';

const CANVAS_W = 990;
const CANVAS_H = 520;
const LAWN_X = 76;
const LAWN_Y = 34;
const CELL_W = 96;
const CELL_H = 90;

const PVZ_RULES = [
  { title: 'Trả Lời Câu Hỏi Để Trồng Cây', detail: 'Chọn 1 trong 36 loài cây rồi bấm vào ô cỏ 5×9. Trả lời ĐÚNG câu hỏi Anh/Trung → giảm ngay -25 Nắng & cây được cường hóa (+35% Máu, +25% Sát thương)!' },
  { title: '36 Loài Cây Đủ 8 Hệ Chiến Thuật', detail: 'Đủ mọi vai trò: Nắng, Xạ Thủ (Đậu Đôi / Ba Làn / Máy 6 Nòng), Băng Tuyết (Dưa Hấu Băng), Giáp (Óc Chó Khổng Lồ), Nổ (Bom Anh Đào / Ớt / Nấm Hạt Nhân), Xuyên Thấu, Hỗ Trợ & Huyền Thoại!' },
  { title: '12 Chủng Zombie & Máy Cắt Cỏ', detail: 'Zombie Thường, Đội Nón, Đội Xô, Chạy Nhanh, Khiên Sắt, Khổng Lồ, Thủ Lĩnh Huyết Nguyệt... Mỗi làn có 1 máy cắt cỏ cứu nguy cuối cùng!' },
  { title: 'Chế Độ Địa Ngục Liên Kết Hệ Thống', detail: 'Chỉnh cấp độ Tiêu Chuẩn → Tận Thế Địa Ngục để tăng tốc wave & nhận thưởng Sao/XP khổng lồ!' }
];

function drawPlantVector(ctx, spec, x, y, r, tick, boosted) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(tick * 5 + x * 0.03) * 2.2;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.72, r * 0.65, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boosted golden aura ring when planted via correct quiz!
  if (boosted) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.68, r * 0.78, r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(0, bob);

  if (spec.role === 'sun') {
    // Leaf stem
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-3, 6, 6, r * 0.62);
    // Spinning sun petals
    const petals = spec.id === 'twin_sun' ? 12 : 10;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2 + tick * 0.8;
      ctx.fillStyle = i % 2 === 0 ? spec.color : spec.accent;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * (r * 0.42), Math.sin(a) * (r * 0.42) - 4, 7, 11, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(0, -4, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    // Cute eyes + smile
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-4, -6, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -3, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (spec.role === 'wall') {
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.56, spec.id === 'tall_nut' ? r * 0.78 : r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -6, 3.2, 0, Math.PI * 2);
    ctx.arc(6, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-5, -6, 1.5, 0, Math.PI * 2);
    ctx.arc(7, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.role === 'explosive') {
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Spark fuse
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.5);
    ctx.quadraticCurveTo(8, -r * 0.85, 14, -r * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(14, -r * 0.7, 4 + Math.sin(tick * 18) * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-9, -6, 6, 4);
    ctx.fillRect(3, -6, 6, 4);
  } else if (spec.role === 'mythic') {
    // Glowing halo behind mythic plant
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -2, r * 0.68 + Math.sin(tick * 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(0, -2, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Crown turret barrel
    ctx.fillStyle = spec.accent;
    ctx.fillRect(4, -9, r * 0.52, 13);
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-4, -26);
    ctx.lineTo(0, -16);
    ctx.lineTo(4, -26);
    ctx.lineTo(10, -14);
    ctx.closePath();
    ctx.fill();
  } else {
    // Shooter / Freeze / Piercing / Support plant turret!
    ctx.fillStyle = '#14532d';
    ctx.fillRect(-3, 8, 6, r * 0.58);
    // Leaves base
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-10, r * 0.55, 11, 5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(10, r * 0.55, 11, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(-2, -4, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Turret muzzle barrel(s)
    ctx.fillStyle = spec.accent;
    ctx.fillRect(8, -11, spec.id === 'gatling_pea' ? 22 : 16, 12);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(spec.id === 'gatling_pea' ? 30 : 24, -5, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Expressive eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(3, -11, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(4, -11, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawZombieVector(ctx, spec, z, x, y, tick) {
  ctx.save();
  ctx.translate(x, y);
  const wobble = Math.sin(tick * 6 + x * 0.08) * 3;
  const isSlow = z.slowSec > 0;
  const isBig = spec.id === 'z_garg' || spec.id === 'z_blood_boss';
  const sc = isBig ? 1.28 : spec.id === 'z_imp' ? 0.8 : 1;
  ctx.scale(sc, sc);

  // Drop shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, wobble);

  // Legs
  const stride = Math.sin(tick * 7 + x * 0.1) * 6;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-7 + stride, 8, 6, 18);
  ctx.fillRect(2 - stride, 8, 6, 18);

  // Coat torso
  ctx.fillStyle = isSlow ? '#0ea5e9' : spec.color;
  ctx.fillRect(-11, -12, 22, 22);
  ctx.strokeStyle = isSlow ? '#bae6fd' : '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-11, -12, 22, 22);

  // Outstretched zombie arm
  ctx.fillStyle = isSlow ? '#7dd3fc' : '#84cc16';
  ctx.fillRect(-20, -8, 12, 6);

  // Head
  ctx.fillStyle = isSlow ? '#7dd3fc' : '#94b86a';
  ctx.beginPath();
  ctx.arc(0, -21, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Glowing angry eyes
  ctx.fillStyle = spec.id === 'z_blood_boss' ? '#ef4444' : '#fef08a';
  ctx.beginPath();
  ctx.arc(-5, -22, 2.8, 0, Math.PI * 2);
  ctx.arc(2, -22, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Distinctive headgear
  if (spec.id === 'z_cone') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(0, -45);
    ctx.lineTo(10, -28);
    ctx.closePath();
    ctx.fill();
  } else if (spec.id === 'z_bucket') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-10, -40, 20, 14);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(-10, -40, 20, 14);
  } else if (spec.id === 'z_blood_boss') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-11, -30);
    ctx.lineTo(-6, -44);
    ctx.lineTo(0, -34);
    ctx.lineTo(6, -44);
    ctx.lineTo(11, -30);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp HP bar above zombie
  const ratio = Math.max(0, Math.min(1, z.hp / Math.max(1, z.maxHp)));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(-16, -49, 32, 4.5);
  ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
  ctx.fillRect(-15, -48, 30 * ratio, 2.5);

  ctx.restore();
}

export default function PlantZombieDefenseGame({
  tier = 1,
  langFilter = 'both',
  arenaState,
  onClose,
  onStateUpdated
}) {
  const [hellState, setHellState] = useState(() => getGameHellState('pvz_defense'));
  useEffect(() => subscribeGameHellUpdates(() => setHellState(getGameHellState('pvz_defense'))), []);

  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedPlantId, setSelectedPlantId] = useState('pea_scout');
  const [shovelMode, setShovelMode] = useState(false);
  const [quizEnabled, setQuizEnabled] = useState(true);
  const [autoSun, setAutoSun] = useState(true);
  const [paused, setPaused] = useState(false);
  const [speedMult, setSpeedMult] = useState(1);
  const [pendingQuiz, setPendingQuiz] = useState(null); // { row, col, plant, ex }
  const [toast, setToast] = useState('');

  const simRef = useRef(createInitialPvzState({ level: Math.max(1, tier * 8), hellState }));
  const canvasRef = useRef(null);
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

  // 60FPS Simulation & Crisp HiDPI Canvas Renderer
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;
    let tick = 0;

    const frame = (ts) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const st = simRef.current;

      if (!paused && !pendingQuiz && st.status === 'playing') {
        const dt = rawDt * speedMult;
        stepPlantZombieSimulation(st, dt);
        tick += dt;
        if (autoSun && st.sunOrbs.length > 0) {
          for (const orb of st.sunOrbs) st.sun += orb.val;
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

      // Draw crisp HiDPI canvas
      const cv = canvasRef.current;
      if (cv) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cv.width !== CANVAS_W * dpr || cv.height !== CANVAS_H * dpr) {
          cv.width = CANVAS_W * dpr;
          cv.height = CANVAS_H * dpr;
        }
        const ctx = cv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const isHell = hellState.isHellActive;

        // Background porch & outer rim
        ctx.fillStyle = isHell ? '#1a0a16' : '#3b2416';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Top garden sky/fence header band
        const topGrad = ctx.createLinearGradient(0, 0, 0, LAWN_Y);
        if (isHell) {
          topGrad.addColorStop(0, '#450a0a');
          topGrad.addColorStop(1, '#1e0b1a');
        } else {
          topGrad.addColorStop(0, '#1e3a8a');
          topGrad.addColorStop(1, '#065f46');
        }
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, CANVAS_W, LAWN_Y);

        // Checkerboard 5×9 lush grass lawn!
        for (let r = 0; r < PVZ_ROWS; r += 1) {
          for (let c = 0; c < PVZ_COLS; c += 1) {
            const even = (r + c) % 2 === 0;
            if (isHell) {
              ctx.fillStyle = even ? '#2b1829' : '#231320';
            } else {
              ctx.fillStyle = even ? '#166534' : '#15803d';
            }
            ctx.fillRect(LAWN_X + c * CELL_W, LAWN_Y + r * CELL_H, CELL_W, CELL_H);
            ctx.strokeStyle = isHell ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            ctx.strokeRect(LAWN_X + c * CELL_W, LAWN_Y + r * CELL_H, CELL_W, CELL_H);
          }
        }

        // Cobblestone left house safe porch
        ctx.fillStyle = isHell ? '#2d0f1e' : '#57534e';
        ctx.fillRect(0, LAWN_Y, LAWN_X, PVZ_ROWS * CELL_H);

        // Lane lawnmowers
        for (const m of st.mowers) {
          if (!m.active && !m.running) continue;
          const mx = LAWN_X + m.x * CELL_W + 26;
          const my = LAWN_Y + m.row * CELL_H + CELL_H * 0.52;
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(mx - 18, my - 12, 34, 22);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(mx + 6, my - 8, 12, 14);
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(mx - 10, my + 12, 6, 0, Math.PI * 2);
          ctx.arc(mx + 10, my + 12, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Plants
        for (const pl of st.plants) {
          const spec = getPvzPlantById(pl.plantId);
          const px = LAWN_X + (pl.col + 0.5) * CELL_W;
          const py = LAWN_Y + (pl.row + 0.54) * CELL_H;
          drawPlantVector(ctx, spec, px, py, 29, tick, pl.boosted);
          // Wall crack/HP bar when damaged
          if (pl.hp < pl.maxHp) {
            const ratio = Math.max(0, pl.hp / pl.maxHp);
            ctx.fillStyle = 'rgba(2,6,23,0.75)';
            ctx.fillRect(px - 20, py + 24, 40, 4);
            ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
            ctx.fillRect(px - 19, py + 25, 38 * ratio, 2);
          }
        }

        // Projectiles
        for (const pr of st.projectiles) {
          const px = LAWN_X + pr.x * CELL_W;
          const py = LAWN_Y + (pr.row + 0.42) * CELL_H;
          if (pr.kind === 'ice' || pr.kind === 'ice_splash') {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(px, py, pr.splash ? 10 : 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath();
            ctx.arc(px - 2, py - 2, 3, 0, Math.PI * 2);
            ctx.fill();
          } else if (pr.kind === 'fire') {
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(px, py, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (pr.kind === 'pierce') {
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(px - 12, py - 3, 24, 6);
          } else {
            ctx.fillStyle = pr.kind === 'butter' ? '#facc15' : '#4ade80';
            ctx.beginPath();
            ctx.arc(px, py, 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        // Zombies
        for (const z of st.zombies) {
          const zSpec = PVZ_ZOMBIES.find((s) => s.id === z.zId) || PVZ_ZOMBIES[0];
          const zx = LAWN_X + z.x * CELL_W;
          const zy = LAWN_Y + (z.row + 0.56) * CELL_H;
          drawZombieVector(ctx, zSpec, z, zx, zy, tick);
        }

        // Clickable ambient Sun orbs (if auto-collect is off)
        for (const orb of st.sunOrbs) {
          const ox = LAWN_X + orb.x * CELL_W;
          const oy = LAWN_Y + orb.y * CELL_H;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(ox, oy, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = '#451a03';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`+${orb.val}`, ox, oy + 4);
        }

        // Right edge danger line
        ctx.fillStyle = isHell ? 'rgba(225,29,72,0.22)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(LAWN_X + PVZ_COLS * CELL_W, LAWN_Y, CANVAS_W - (LAWN_X + PVZ_COLS * CELL_W), PVZ_ROWS * CELL_H);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [paused, pendingQuiz, speedMult, autoSun, hellState, arenaState, onStateUpdated]);

  const handleCanvasClick = (ev) => {
    const cv = canvasRef.current;
    const st = simRef.current;
    if (!cv || st.status !== 'playing') return;
    const rect = cv.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_H;

    // Collect sun orb first if clicked directly
    const orbIdx = st.sunOrbs.findIndex((o) => {
      const ox = LAWN_X + o.x * CELL_W;
      const oy = LAWN_Y + o.y * CELL_H;
      return Math.hypot(x - ox, y - oy) <= 26;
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
      const batch = getNextUniqueExerciseBatch({
        mode: 'mcq',
        langFilter,
        tier: Math.max(1, tier),
        count: 1,
        seenIds: arenaState?.seenByMode?.mcq || [],
        sessionSalt: Date.now() + row * 19 + col * 31,
        sourceBucket: 'game_garden'
      });
      const ex = batch?.[0];
      if (ex && Array.isArray(ex.options) && ex.options.length >= 2) {
        playClickSound();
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
    if (!pendingQuiz) return;
    const { row, col, plant, ex } = pendingQuiz;
    const st = simRef.current;
    const isCorrect = typeof opt === 'object' && opt !== null && 'isCorrect' in opt
      ? Boolean(opt.isCorrect)
      : String(opt?.value ?? opt?.label ?? opt) === String(ex.answer ?? ex.correctAnswer ?? ex.correctOption);
    setPendingQuiz(null);
    if (isCorrect) {
      const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 25, boosted: true });
      playMatchSound();
      if (res.ok) {
        notify(`✅ CHÍNH XÁC! Trồng ${plant.name} GIẢM -25☀️ + CƯỜNG HÓA (+35% HP, +25% Sát thương)!`);
      } else {
        notify(`☀️ Đúng rồi nhưng vẫn thiếu Nắng (${Math.max(0, plant.cost - 25)}☀️).`);
      }
    } else {
      const res = placePlantOnGrid(st, plant.id, row, col, { freeDiscount: 0, boosted: false });
      playMismatchSound();
      if (res.ok) {
        notify(`❌ Chưa đúng! Vẫn trồng ${plant.name} giá đầy đủ ${plant.cost}☀️ (không cường hóa).`);
      } else {
        notify(`❌ Chưa đúng & không đủ ${plant.cost}☀️ để trồng ${plant.name}!`);
      }
    }
  };

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-3 text-white" data-pvz-game="true">
      <GameTopBar
        badge="BẢO VỆ KHU VƯỜN • 36 CÂY × 12 ZOMBIE"
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/45"
        title="Bảo Vệ Khu Vườn (Plant vs Zombie)"
        subtitle={`Đợt ${hud.wave}/${hud.totalWaves} • Đã hạ: ${hud.killed} zombie • ${hellState.tier.emoji} ${hellState.tier.name} (×${hellState.rewardMult})`}
        objective="Trả lời đúng câu hỏi Anh/Trung để giảm -25 Nắng & cường hóa 36 loài cây chặn 12 chủng zombie!"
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

      {/* Quick Control Bar + Hell Tier Switch */}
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

      {/* Role Filter + 36-Plant Deck Selector */}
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
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5 max-h-40 overflow-y-auto pr-1">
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
                    ? 'bg-emerald-500/30 border-amber-300 text-white'
                    : afford
                      ? 'bg-slate-950/90 border-white/15 text-slate-200 hover:border-emerald-400/50'
                      : 'bg-slate-950/55 border-white/10 text-slate-500'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full border border-white/50"
                  style={{ background: `radial-gradient(circle at 35% 35%, ${p.accent}, ${p.color})` }}
                />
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

      {/* 60FPS HiDPI Canvas Lawn Arena */}
      <div className="relative rounded-2xl border-2 border-emerald-400/40 bg-slate-950 overflow-hidden">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-auto block cursor-crosshair select-none touch-manipulation"
        />

        {/* Quiz-to-Plant Overlay */}
        {pendingQuiz && (
          <div
            data-pvz-quiz-modal="true"
            className="absolute inset-0 bg-slate-950/88 flex items-center justify-center p-3"
          >
            <div className="w-full max-w-md rounded-2xl border-2 border-amber-300/75 bg-[#121633] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="text-xs font-black text-amber-200 truncate">
                    Trả lời để trồng: {pendingQuiz.plant.name} (-25☀️ nếu đúng!)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const ex = pendingQuiz.ex;
                    if (ex.lang === 'zh') speakChineseWord(ex.term || ex.prompt || '', '');
                    else speakWord(ex.term || ex.prompt || '', { lang: 'en', instant: true });
                  }}
                  className="p-1.5 rounded-lg bg-cyan-500/25 border border-cyan-300/40 text-cyan-100 cursor-pointer"
                  aria-label="Nghe câu hỏi"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm font-black text-white leading-snug">
                {pendingQuiz.ex.prompt || pendingQuiz.ex.question || pendingQuiz.ex.term}
              </div>
              {pendingQuiz.ex.promptSub && (
                <div className="text-[11px] text-cyan-200/90 -mt-1.5">
                  {pendingQuiz.ex.promptSub}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pendingQuiz.ex.options.slice(0, 4).map((opt, idx) => {
                  const label = typeof opt === 'string' ? opt : opt?.label || opt?.text || String(opt);
                  const sub = typeof opt === 'object' && opt?.sub ? opt.sub : '';
                  return (
                    <button
                      key={`${label}_${idx}`}
                      type="button"
                      onClick={() => handleAnswerQuiz(opt)}
                      className="py-2 px-3 rounded-xl border border-white/20 bg-slate-900 hover:bg-emerald-600/35 hover:border-emerald-300 text-xs font-bold text-left text-white cursor-pointer transition"
                    >
                      <div>{String.fromCharCode(65 + idx)}. {label}</div>
                      {sub && <div className="text-[10px] font-normal text-amber-200/80 mt-0.5">{sub}</div>}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setPendingQuiz(null)}
                className="w-full py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-slate-300 cursor-pointer"
              >
                Hủy trồng
              </button>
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
