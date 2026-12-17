import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  RotateCcw,
  Shield,
  Zap,
  Magnet,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Trophy,
  Coins,
  Wrench,
  BookOpen
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, KawaiiPetAvatar } from './GameStudioHud.jsx';
import { getNextUniqueExerciseBatch, getPetEvolution } from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playEmotePopSound
} from '../../utils/gameAudio.js';

const DINO_UPGRADE_STORAGE_KEY = 'kids_dino_runner_upgrades_v1';

const DINO_SPECIES = [
  { level: 1, name: 'Bé T-Rex Lá Mạ', emoji: '🦖', body: '#10b981', belly: '#a7f3d0', crest: '#34d399', mult: 1.0, badge: 'Tân Binh' },
  { level: 2, name: 'Cyber Dino Xanh', emoji: '🦕', body: '#06b6d4', belly: '#bae6fd', crest: '#38bdf8', mult: 1.25, badge: '×1.25 Điểm' },
  { level: 3, name: 'Mecha Raptor Lửa', emoji: '🔥', body: '#f97316', belly: '#fde68a', crest: '#fb7185', mult: 1.6, badge: '×1.6 Điểm' },
  { level: 4, name: 'Rồng Khủng Long Vũ Trụ', emoji: '🐉', body: '#a855f7', belly: '#f5d0fe', crest: '#facc15', mult: 2.2, badge: '×2.2 Điểm' }
];

const UPGRADE_TRACKS = [
  { key: 'evoLv', name: 'Tiến Hóa Khủng Long', icon: '🦖', desc: 'Tăng cấp ngoại hình & hệ số nhân điểm (×1.0 → ×2.2)', costs: [0, 30, 75, 160] },
  { key: 'jumpLv', name: 'Đôi Chân Lò Xo', icon: '🦘', desc: 'Bật nhảy cao hơn & thêm độ lơ lửng khi nhảy đôi', costs: [0, 25, 65, 140] },
  { key: 'shieldLv', name: 'Giáp Năng Lượng', icon: '🛡️', desc: 'Bắt đầu đường chạy với 1–3 Khiên chống va chạm', costs: [0, 30, 80, 170] },
  { key: 'magnetLv', name: 'Nam Châm Hút Sao', icon: '🧲', desc: 'Tự động hút Xu Khủng Long & Ngôi Sao từ xa', costs: [0, 25, 60, 130] }
];

const DINO_RULES = [
  {
    title: 'Điều khiển siêu mượt (Web & Mobile)',
    detail: 'Nhấn Space / ↑ / W hoặc chạm màn hình để Nhảy (bấm lần 2 trên không để Nhảy Đôi!). Nhấn ↓ / S hoặc giữ nút Cúi để né chim bay.'
  },
  {
    title: 'Cổng Tri Thức (Mỗi 200m) & Hồi Sinh',
    detail: 'Mỗi 200m gặp Cổng Năng Lượng — trả lời đúng 1 câu song ngữ Anh–Trung nhận +20 Xu Khủng Long, +150 điểm & Siêu Xung Kích bất tử 4.5s! Nếu va chướng ngại, giải 1 câu để HỒI SINH ngay lập tức.'
  },
  {
    title: 'Xưởng Nâng Cấp Khủng Long',
    detail: 'Dùng Xu 🪙 nhặt trên đường chạy và thưởng giải bài tập để tiến hóa 4 cấp Khủng Long, nâng Lò xo nhảy, Giáp khiên & Nam châm hút xu!'
  }
];

function safeSfx(fn) {
  try {
    fn?.();
  } catch {}
}

function loadDinoSave() {
  const def = { coins: 40, bestDist: 0, bestScore: 0, evoLv: 1, jumpLv: 1, shieldLv: 1, magnetLv: 1 };
  if (typeof window === 'undefined' || !window.localStorage) return def;
  try {
    const raw = JSON.parse(window.localStorage.getItem(DINO_UPGRADE_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return def;
    return {
      coins: Math.max(0, Number(raw.coins) || 0),
      bestDist: Math.max(0, Number(raw.bestDist) || 0),
      bestScore: Math.max(0, Number(raw.bestScore) || 0),
      evoLv: Math.max(1, Math.min(4, Number(raw.evoLv) || 1)),
      jumpLv: Math.max(1, Math.min(4, Number(raw.jumpLv) || 1)),
      shieldLv: Math.max(1, Math.min(4, Number(raw.shieldLv) || 1)),
      magnetLv: Math.max(1, Math.min(4, Number(raw.magnetLv) || 1))
    };
  } catch {
    return def;
  }
}

function persistDinoSave(save) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DINO_UPGRADE_STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

const CANVAS_W = 840;
const CANVAS_H = 300;
const GROUND_Y = 248;

export default function DinoRunnerArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const pet = arenaState?.pet || { name: 'Bông Sao', xp: 0, equippedAccessory: 'none' };
  const petEvo = getPetEvolution(pet.xp || 0);
  const persistedSeen = useMemo(() => arenaState?.seenByMode?.mixed || [], [arenaState?.seenByMode?.mixed]);

  const [dinoSave, setDinoSave] = useState(() => loadDinoSave());
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'gate' | 'crashed'
  const [distance, setDistance] = useState(0);
  const [score, setScore] = useState(0);
  const [runCoins, setRunCoins] = useState(0);
  const [shields, setShields] = useState(() => Math.max(0, dinoSave.shieldLv - 1));
  const [turboLeft, setTurboLeft] = useState(0);
  const [reviveUsed, setReviveUsed] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [activeChallenge, setActiveChallenge] = useState(null); // { kind: 'gate' | 'revive', exercise }
  const [showWorkshop, setShowWorkshop] = useState(false);
  const [bannerTip, setBannerTip] = useState('');

  const canvasRef = useRef(null);
  const saveRef = useRef(dinoSave);
  saveRef.current = dinoSave;

  const engineRef = useRef({
    y: GROUND_Y,
    vy: 0,
    jumpsUsed: 0,
    ducking: false,
    dist: 0,
    score: 0,
    coins: 0,
    shields: 0,
    turboSec: 0,
    speed: 340,
    nextGateDist: 200,
    spawnCooldown: 0.9,
    collectCooldown: 0.65,
    obstacles: [], // { x, w, h, type: 'cactus'|'rock'|'bird', yOffset }
    collectibles: [], // { x, y, kind: 'coin'|'star'|'shield', taken }
    particles: [],
    frameTick: 0
  });

  const runStatusRef = useRef(runStatus);
  runStatusRef.current = runStatus;
  const sessionSeenRef = useRef(sessionSeenIds);
  sessionSeenRef.current = sessionSeenIds;
  const saltRef = useRef(Date.now());

  const activeSpecies = useMemo(
    () => DINO_SPECIES.find((s) => s.level === dinoSave.evoLv) || DINO_SPECIES[0],
    [dinoSave.evoLv]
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

  const drawExerciseForDino = useCallback(
    (kind = 'gate') => {
      saltRef.current += 29;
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

  const resetRunState = useCallback(
    (autoStart = true) => {
      safeSfx(playClickSound);
      const startShields = Math.max(0, saveRef.current.shieldLv - 1);
      engineRef.current = {
        y: GROUND_Y,
        vy: 0,
        jumpsUsed: 0,
        ducking: false,
        dist: 0,
        score: 0,
        coins: 0,
        shields: startShields,
        turboSec: 0,
        speed: 350,
        nextGateDist: 200,
        spawnCooldown: 0.9,
        collectCooldown: 0.55,
        obstacles: [],
        collectibles: [],
        particles: [],
        frameTick: 0
      };
      setDistance(0);
      setScore(0);
      setRunCoins(0);
      setShields(startShields);
      setTurboLeft(0);
      setReviveUsed(0);
      setActiveChallenge(null);
      setShowWorkshop(false);
      setRunStatus(autoStart ? 'running' : 'idle');
    },
    []
  );

  const triggerJump = useCallback(() => {
    const st = runStatusRef.current;
    if (st === 'idle') {
      resetRunState(true);
      return;
    }
    if (st !== 'running') return;
    const eng = engineRef.current;
    const maxJumps = 2;
    if (eng.jumpsUsed < maxJumps) {
      const bonus = (saveRef.current.jumpLv - 1) * 35;
      eng.vy = -(590 + bonus);
      eng.jumpsUsed += 1;
      eng.ducking = false;
      for (let i = 0; i < 6; i += 1) {
        eng.particles.push({ x: 96, y: eng.y - 4, vx: -90 - Math.random() * 80, vy: -30 - Math.random() * 60, life: 0.4 });
      }
      safeSfx(playClickSound);
    }
  }, [resetRunState]);

  const setDucking = useCallback((down) => {
    const eng = engineRef.current;
    eng.ducking = Boolean(down);
    if (down && eng.y < GROUND_Y) {
      eng.vy = Math.max(eng.vy, 420);
    }
  }, []);

  // Keyboard controls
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
  }, [activeChallenge, triggerJump, setDucking]);

  // Main 60FPS Game Loop + Crisp Canvas Renderer
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawScene = (ctx, eng, nowSec) => {
      const species = DINO_SPECIES.find((s) => s.level === saveRef.current.evoLv) || DINO_SPECIES[0];
      const dist = eng.dist;

      // Sky gradient shifts smoothly with distance
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      if (dist < 300) {
        skyGrad.addColorStop(0, '#0f172a');
        skyGrad.addColorStop(0.65, '#1e1b4b');
        skyGrad.addColorStop(1, '#312e81');
      } else if (dist < 700) {
        skyGrad.addColorStop(0, '#1e1b4b');
        skyGrad.addColorStop(0.65, '#581c87');
        skyGrad.addColorStop(1, '#9d174d');
      } else {
        skyGrad.addColorStop(0, '#020617');
        skyGrad.addColorStop(0.65, '#0f172a');
        skyGrad.addColorStop(1, '#064e3b');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Parallax stars & hills
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 24; i += 1) {
        const sx = ((i * 97 - dist * (1.2 + (i % 3) * 0.4)) % CANVAS_W + CANVAS_W) % CANVAS_W;
        const sy = 22 + ((i * 37) % 130);
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }

      // Ground strip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
      ctx.strokeStyle = eng.turboSec > 0 ? '#facc15' : '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(CANVAS_W, GROUND_Y);
      ctx.stroke();

      // Ground speed dashes
      ctx.fillStyle = 'rgba(34,211,238,0.28)';
      for (let i = 0; i < 14; i += 1) {
        const gx = ((i * 75 - dist * 14) % CANVAS_W + CANVAS_W) % CANVAS_W;
        ctx.fillRect(gx, GROUND_Y + 14 + (i % 2) * 12, 26, 3);
      }

      // Collectibles (coins, stars, shields)
      for (const c of eng.collectibles) {
        if (c.taken) continue;
        ctx.save();
        ctx.translate(c.x, c.y);
        if (c.kind === 'coin') {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (c.kind === 'shield') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🛡️', 0, 1);
        } else {
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', 0, 1);
        }
        ctx.restore();
      }

      // Obstacles
      for (const ob of eng.obstacles) {
        ctx.save();
        if (ob.type === 'bird') {
          const by = GROUND_Y - ob.yOffset;
          const flap = Math.sin(nowSec * 14) * 6;
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(ob.x, by - ob.h, ob.w, ob.h * 0.65);
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.moveTo(ob.x + 8, by - ob.h * 0.7);
          ctx.lineTo(ob.x + 22, by - ob.h - flap);
          ctx.lineTo(ob.x + 28, by - ob.h * 0.7);
          ctx.fill();
        } else if (ob.type === 'rock') {
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(ob.x, GROUND_Y);
          ctx.lineTo(ob.x + ob.w * 0.45, GROUND_Y - ob.h);
          ctx.lineTo(ob.x + ob.w, GROUND_Y);
          ctx.closePath();
          ctx.fill();
        } else {
          // Cute neon cactus
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(ob.x + ob.w * 0.3, GROUND_Y - ob.h, ob.w * 0.4, ob.h);
          ctx.fillRect(ob.x, GROUND_Y - ob.h * 0.68, ob.w * 0.35, 8);
          ctx.fillRect(ob.x, GROUND_Y - ob.h * 0.85, 7, ob.h * 0.22);
          ctx.fillRect(ob.x + ob.w * 0.65, GROUND_Y - ob.h * 0.56, ob.w * 0.35, 8);
          ctx.fillRect(ob.x + ob.w - 7, GROUND_Y - ob.h * 0.76, 7, ob.h * 0.24);
        }
        ctx.restore();
      }

      // Dust / turbo particles
      for (const p of eng.particles) {
        ctx.fillStyle = eng.turboSec > 0 ? `rgba(250,204,21,${Math.max(0, p.life * 2)})` : `rgba(148,163,184,${Math.max(0, p.life * 2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // DINO CHARACTER (multi-tier evolution visual!)
      const dinoW = eng.ducking ? 54 : 42;
      const dinoH = eng.ducking ? 28 : 48;
      const dinoX = 84;
      const dinoTop = eng.y - dinoH;

      ctx.save();
      // Turbo flame or shield ring
      if (eng.turboSec > 0) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(dinoX + dinoW / 2, dinoTop + dinoH / 2, 34, 0, Math.PI * 2);
        ctx.stroke();
      } else if (eng.shields > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(dinoX + dinoW / 2, dinoTop + dinoH / 2, 31, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Tail
      ctx.fillStyle = species.body;
      ctx.beginPath();
      ctx.moveTo(dinoX, dinoTop + dinoH * 0.55);
      ctx.lineTo(dinoX - 16, dinoTop + dinoH * 0.35);
      ctx.lineTo(dinoX + 6, dinoTop + dinoH * 0.8);
      ctx.closePath();
      ctx.fill();

      // Torso & Head
      ctx.fillStyle = species.body;
      ctx.fillRect(dinoX, dinoTop + 10, dinoW - 8, dinoH - 16);
      ctx.fillRect(dinoX + 12, dinoTop, dinoW - 10, 22);

      // Cute belly & crest spikes
      ctx.fillStyle = species.belly;
      ctx.fillRect(dinoX + 14, dinoTop + 18, 12, dinoH - 28);
      ctx.fillStyle = species.crest;
      ctx.fillRect(dinoX + 4, dinoTop + 5, 7, 7);
      ctx.fillRect(dinoX - 2, dinoTop + 15, 6, 7);

      // Eye & smile
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dinoX + dinoW - 13, dinoTop + 4, 6, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dinoX + dinoW - 10, dinoTop + 5, 3, 4);

      // Articulated running legs
      const stride = Math.sin(nowSec * 18) * 5;
      ctx.fillStyle = species.body;
      if (eng.y >= GROUND_Y - 1) {
        ctx.fillRect(dinoX + 8, dinoTop + dinoH - 10, 8, 10 + (stride > 0 ? 0 : -4));
        ctx.fillRect(dinoX + 22, dinoTop + dinoH - 10, 8, 10 + (stride > 0 ? -4 : 0));
      } else {
        ctx.fillRect(dinoX + 9, dinoTop + dinoH - 12, 8, 9);
        ctx.fillRect(dinoX + 21, dinoTop + dinoH - 12, 8, 9);
      }
      ctx.restore();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const eng = engineRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas ? canvas.getContext('2d') : null;

      if (runStatusRef.current === 'running') {
        const speedBoost = eng.turboSec > 0 ? 1.45 : 1;
        eng.speed = Math.min(620, (350 + eng.dist * 0.25) * speedBoost);
        const stepDx = eng.speed * dt;
        eng.dist += stepDx * 0.045;
        const mult = (DINO_SPECIES.find((s) => s.level === saveRef.current.evoLv) || DINO_SPECIES[0]).mult;
        eng.score += stepDx * 0.05 * mult;

        if (eng.turboSec > 0) {
          eng.turboSec = Math.max(0, eng.turboSec - dt);
        }

        // Jump physics (higher jump upgrades give gentler hang gravity!)
        const gravity = Math.max(1380, 1780 - (saveRef.current.jumpLv - 1) * 120);
        eng.vy += gravity * dt;
        eng.y += eng.vy * dt;
        if (eng.y >= GROUND_Y) {
          eng.y = GROUND_Y;
          eng.vy = 0;
          eng.jumpsUsed = 0;
        }

        // Spawn obstacles
        eng.spawnCooldown -= dt;
        if (eng.spawnCooldown <= 0) {
          const r = Math.random();
          if (r < 0.28 && eng.dist > 50) {
            eng.obstacles.push({ x: CANVAS_W + 20, w: 38, h: 24, type: 'bird', yOffset: 38 + (Math.random() < 0.5 ? 24 : 0) });
          } else if (r < 0.52) {
            eng.obstacles.push({ x: CANVAS_W + 20, w: 32, h: 32, type: 'rock', yOffset: 0 });
          } else {
            eng.obstacles.push({ x: CANVAS_W + 20, w: 28 + Math.random() * 14, h: 36 + Math.random() * 16, type: 'cactus', yOffset: 0 });
          }
          eng.spawnCooldown = Math.max(0.72, 1.45 - Math.min(0.65, eng.dist * 0.0008)) + Math.random() * 0.45;
        }

        // Spawn collectibles
        eng.collectCooldown -= dt;
        if (eng.collectCooldown <= 0) {
          const kindRoll = Math.random();
          const kind = kindRoll < 0.08 ? 'shield' : kindRoll < 0.45 ? 'star' : 'coin';
          eng.collectibles.push({
            x: CANVAS_W + 30,
            y: GROUND_Y - 26 - Math.random() * 88,
            kind,
            taken: false
          });
          eng.collectCooldown = 0.55 + Math.random() * 0.5;
        }

        // Dino hitbox
        const dinoW = eng.ducking ? 50 : 34;
        const dinoH = eng.ducking ? 26 : 44;
        const dLeft = 86;
        const dRight = dLeft + dinoW;
        const dBottom = eng.y;
        const dTop = dBottom - dinoH;
        const magnetRad = (saveRef.current.magnetLv - 1) * 38;

        // Move & check collectibles
        for (const c of eng.collectibles) {
          c.x -= stepDx;
          if (!c.taken) {
            const dx = (dLeft + dinoW / 2) - c.x;
            const dy = (dTop + dinoH / 2) - c.y;
            const distPx = Math.hypot(dx, dy);
            if (magnetRad > 0 && distPx < magnetRad + 28) {
              c.x += dx * 0.22;
              c.y += dy * 0.22;
            }
            if (distPx < 28) {
              c.taken = true;
              if (c.kind === 'coin') {
                eng.coins += 2;
                commitSave((p) => ({ ...p, coins: p.coins + 2 }));
              } else if (c.kind === 'shield') {
                eng.shields = Math.min(3, eng.shields + 1);
                setShields(eng.shields);
              } else {
                eng.score += 30;
              }
              safeSfx(playEmotePopSound);
            }
          }
        }
        eng.collectibles = eng.collectibles.filter((c) => c.x > -40 && !c.taken);

        // Update particles
        for (const p of eng.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
        }
        eng.particles = eng.particles.filter((p) => p.life > 0);

        // Move & check obstacle collisions
        let crashed = false;
        for (const ob of eng.obstacles) {
          ob.x -= stepDx;
          const oLeft = ob.x + 4;
          const oRight = ob.x + ob.w - 4;
          const oBottom = ob.type === 'bird' ? GROUND_Y - ob.yOffset : GROUND_Y;
          const oTop = oBottom - ob.h + 4;

          const hit = dRight > oLeft && dLeft < oRight && dBottom > oTop && dTop < oBottom;
          if (hit) {
            if (eng.turboSec > 0) {
              ob.x = -999; // Smash right through during Turbo!
              eng.score += 40;
              safeSfx(playMatchSound);
            } else if (eng.shields > 0) {
              eng.shields -= 1;
              setShields(eng.shields);
              ob.x = -999;
              safeSfx(playHintSound);
              setBannerTip('🛡️ Giáp Khiên đã đỡ 1 va chạm!');
            } else {
              crashed = true;
              break;
            }
          }
        }
        eng.obstacles = eng.obstacles.filter((ob) => ob.x > -80);

        // Check Knowledge Gate every 200m
        if (!crashed && eng.dist >= eng.nextGateDist) {
          eng.nextGateDist += 200;
          const chal = drawExerciseForDino('gate');
          if (chal) {
            setRunStatus('gate');
            setActiveChallenge(chal);
            safeSfx(playHintSound);
          }
        }

        if (crashed) {
          safeSfx(playMismatchSound);
          commitSave((p) => ({
            ...p,
            bestDist: Math.max(p.bestDist, Math.floor(eng.dist)),
            bestScore: Math.max(p.bestScore, Math.floor(eng.score))
          }));
          setRunStatus('crashed');
        }

        eng.frameTick += 1;
        if (eng.frameTick % 4 === 0 || crashed) {
          setDistance(Math.floor(eng.dist));
          setScore(Math.floor(eng.score));
          setRunCoins(eng.coins);
          setTurboLeft(Number(eng.turboSec.toFixed(1)));
        }
      }

      if (ctx) {
        drawScene(ctx, eng, now / 1000);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [commitSave, drawExerciseForDino]);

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
        engineRef.current.obstacles = [];
        engineRef.current.turboSec = 4.5;
        engineRef.current.score += 150;
        engineRef.current.coins += 20;
        setTurboLeft(4.5);
        setScore(Math.floor(engineRef.current.score));
        setRunCoins(engineRef.current.coins);
        commitSave((p) => ({ ...p, coins: p.coins + 20 }));

        if (kind === 'revive') {
          setReviveUsed((r) => r + 1);
          setBannerTip('🎉 Hồi sinh thành công! +20 🪙 Xu & Siêu Xung Kích 4.5s!');
        } else {
          setBannerTip('⚡ Vượt Cổng Tri Thức! +150 điểm, +20 🪙 Xu & Siêu Xung Kích 4.5s!');
        }
        setRunStatus('running');
      } else {
        safeSfx(playMismatchSound);
        if (kind === 'revive') {
          setBannerTip('Chưa chính xác — hãy thu thập xu nâng cấp Khủng Long và chạy lại nhé!');
          setRunStatus('crashed');
        } else {
          engineRef.current.obstacles = [];
          setBannerTip('Chưa qua cổng thưởng — tiếp tục chạy thận trọng nhé!');
          setRunStatus('running');
        }
      }
    },
    [activeChallenge, solvedCount, correctCount, tier, onStateUpdated, commitSave]
  );

  const handleBuyUpgrade = (track) => {
    const curLv = dinoSave[track.key] || 1;
    if (curLv >= 4) return;
    const cost = track.costs[curLv] || 50;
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
    setBannerTip(`✨ Đã nâng ${track.name} lên Cấp ${curLv + 1}!`);
  };

  const challengePortal =
    activeChallenge?.exercise && typeof document !== 'undefined'
      ? createPortal(
          <div className="fixed inset-0 z-[99980] bg-slate-950/90 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
            <div className="w-full max-w-2xl arena-pop-once space-y-2.5 my-auto">
              <div className="rounded-2xl bg-gradient-to-r from-emerald-950/95 via-slate-900 to-cyan-950/95 border border-emerald-400/50 p-3 flex items-center justify-between gap-2 text-xs text-white">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">{activeSpecies.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-black text-emerald-300">
                      {activeChallenge.kind === 'revive'
                        ? '❤️‍🔥 Giải 1 Câu Đúng Để HỒI SINH Khủng Long!'
                        : '⚡ Cổng Tri Thức — Giải Đúng Nhận +20 🪙 Xu & Turbo!'}
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      Quãng đường hiện tại: {distance}m • Điểm: {score.toLocaleString()}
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
                title={activeChallenge?.kind === 'revive' ? '❤️‍🔥 Giải Cứu Khủng Long' : '⚡ Nạp Năng Lượng Tri Thức'}
                subtitle="Trả lời đúng để kích hoạt Siêu Xung Kích bất tử 4.5s & nhận +20 Xu nâng cấp!"
                tier={tier}
                stage={null}
                maxHearts={0}
                secondsPerQuestion={25}
                singleQuestionMode
                petStage={petEvo.stage}
                petAccessory={pet.equippedAccessory}
                petName={pet.name}
                onComplete={handleExerciseComplete}
                onCancel={() => {
                  const prevKind = activeChallenge?.kind;
                  setActiveChallenge(null);
                  setRunStatus(prevKind === 'revive' ? 'crashed' : 'running');
                }}
              />
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-3 text-white">
      {challengePortal}

      <GameTopBar
        compact
        badge={`DINO RUNNER 3D • ${activeSpecies.badge}`}
        badgeCls="bg-emerald-500/20 text-emerald-200 border-emerald-400/45"
        title="🦖 Siêu Khủng Long Chạy & Giải Bài Tập Nâng Cấp"
        subtitle={`Kỷ lục: ${dinoSave.bestDist}m • Tiến hóa Lv${dinoSave.evoLv}/4 (${activeSpecies.name}) • Đã giải ${correctCount}/${solvedCount} câu`}
        objective="Chạm màn hình / bấm Space để Nhảy vượt chướng ngại! Trả lời câu hỏi ở Cổng Tri Thức mỗi 200m để nâng cấp Khủng Long."
        accentGrad="from-emerald-950 via-teal-950 to-slate-950"
        stats={[
          { label: 'Quãng đường', value: `${distance}m`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Điểm', value: score.toLocaleString(), tone: 'border-amber-400/40 text-amber-200' },
          { label: 'Xu Khủng Long', value: `${dinoSave.coins} 🪙`, tone: 'border-yellow-400/40 text-yellow-200' },
          { label: 'Khiên', value: `🛡️ ×${shields}`, tone: 'border-sky-400/40 text-sky-200' }
        ]}
        rules={DINO_RULES}
        shortcuts={[
          { key: 'Space / ↑', label: 'Nhảy ×2' },
          { key: '↓', label: 'Cúi né' },
          { key: 'P', label: 'Tạm dừng' }
        ]}
        onClose={onClose}
        rightExtra={
          <button
            type="button"
            onClick={() => {
              safeSfx(playClickSound);
              if (runStatus === 'running') setRunStatus('paused');
              setShowWorkshop((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Xưởng Nâng Cấp ({dinoSave.coins}🪙)</span>
          </button>
        }
      />

      {bannerTip && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2 text-xs font-bold text-emerald-200 flex items-center justify-between gap-2">
          <span>{bannerTip}</span>
          <button type="button" onClick={() => setBannerTip('')} className="text-slate-300 hover:text-white cursor-pointer">✕</button>
        </div>
      )}

      {/* MAIN GAME CANVAS STAGE */}
      <div className="arena-panel-accent rounded-3xl p-2.5 sm:p-4 space-y-3 border border-emerald-400/35 relative overflow-hidden">
        {/* Live Telemetry Pill Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-white/15 text-emerald-300">
              {activeSpecies.emoji} {activeSpecies.name} ({activeSpecies.badge})
            </span>
            {turboLeft > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950">
                ⚡ SIÊU XUNG KÍCH {turboLeft}s
              </span>
            )}
            <span className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-cyan-400/30 text-cyan-200">
              🚧 Cổng kế tiếp: {engineRef.current.nextGateDist}m
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {runStatus === 'running' ? (
              <button
                type="button"
                onClick={() => setRunStatus('paused')}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" /> Tạm dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (runStatus === 'paused' ? setRunStatus('running') : resetRunState(true))}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> {runStatus === 'paused' ? 'Tiếp tục' : 'Chạy Ngay'}
              </button>
            )}
            <button
              type="button"
              onClick={() => resetRunState(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black cursor-pointer"
              title="Chơi lại từ 0m"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Canvas Track Wrapper */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-400/35 bg-slate-950">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={triggerJump}
            className="w-full h-auto block cursor-pointer select-none touch-manipulation"
          />

          {runStatus === 'idle' && (
            <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-4 text-center space-y-3">
              <div className="text-4xl">{activeSpecies.emoji}</div>
              <h3 className="text-lg sm:text-xl font-black text-white">Sẵn Sàng Xuất Phát Cùng {activeSpecies.name}?</h3>
              <p className="text-xs text-slate-300 max-w-md">
                Nhảy qua xương rồng 🌵, cúi né chim 🦅, thu thập Xu 🪙 &amp; chinh phục Cổng Tri Thức mỗi 200m để tiến hóa Khủng Long lên Cấp 4!
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => resetRunState(true)}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
                >
                  🚀 Bắt Đầu Chạy Ngay
                </button>
                <button
                  type="button"
                  onClick={() => setShowWorkshop(true)}
                  className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-amber-300/40 text-amber-200 font-black text-xs cursor-pointer"
                >
                  🔧 Xưởng Nâng Cấp ({dinoSave.coins}🪙)
                </button>
              </div>
            </div>
          )}

          {runStatus === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-3">
              <div className="text-lg font-black text-amber-200">⏸️ Đang Tạm Dừng ({distance}m)</div>
              <button
                type="button"
                onClick={() => setRunStatus('running')}
                className="px-5 py-2 rounded-2xl bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                ▶ Tiếp Tục Chạy
              </button>
            </div>
          )}

          {runStatus === 'crashed' && (
            <div className="absolute inset-0 bg-slate-950/88 flex flex-col items-center justify-center p-4 text-center space-y-2.5">
              <div className="text-2xl sm:text-3xl">💥 Chạm Chướng Ngại tại {distance}m!</div>
              <p className="text-xs text-slate-300">
                Điểm chặng: <strong className="text-amber-300">{score.toLocaleString()}</strong> • Xu nhận thêm: <strong className="text-yellow-300">+{runCoins}🪙</strong> (Hồi sinh trong chặng: {reviveUsed})
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleOpenReviveExercise}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg"
                >
                  🧠 Giải 1 Câu Song Ngữ Để HỒI SINH NGAY!
                </button>
                <button
                  type="button"
                  onClick={() => resetRunState(true)}
                  className="px-4 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-200 font-black text-xs cursor-pointer"
                >
                  🔄 Chạy Lượt Mới
                </button>
                <button
                  type="button"
                  onClick={() => setShowWorkshop(true)}
                  className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-black text-xs cursor-pointer"
                >
                  🔧 Nâng Cấp ({dinoSave.coins}🪙)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Ergonomic Touch & Arcade Control Strip */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onPointerDown={triggerJump}
            className="col-span-2 min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition"
          >
            <ArrowUp className="w-5 h-5" />
            <span>NHẢY / NHẢY ĐÔI (Space)</span>
          </button>
          <button
            type="button"
            onPointerDown={() => setDucking(true)}
            onPointerUp={() => setDucking(false)}
            onPointerLeave={() => setDucking(false)}
            className="min-h-[48px] rounded-2xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-100 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
          >
            <ArrowDown className="w-4 h-4" />
            <span>CÚI NÉ (↓)</span>
          </button>
        </div>
      </div>

      {/* UPGRADE WORKSHOP HANGAR */}
      {(showWorkshop || runStatus === 'idle' || runStatus === 'crashed') && (
        <section className="arena-panel rounded-3xl p-4 border border-amber-400/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-300" />
              <h3 className="text-sm font-black text-white">
                🔧 Xưởng Tiến Hóa &amp; Nâng Cấp Khủng Long
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-black">
              <span className="px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200">
                🪙 Số dư: {dinoSave.coins} Xu
              </span>
              <button
                type="button"
                onClick={() => {
                  const chal = drawExerciseForDino('gate');
                  if (chal) {
                    setRunStatus('paused');
                    setActiveChallenge(chal);
                  }
                }}
                className="px-3 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 cursor-pointer flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" /> Giải 1 Câu (+20 🪙 Xu)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {UPGRADE_TRACKS.map((tr) => {
              const lv = dinoSave[tr.key] || 1;
              const isMax = lv >= 4;
              const nextCost = tr.costs[lv] || 0;
              return (
                <div key={tr.key} className="rounded-2xl bg-slate-950/80 border border-white/15 p-3 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{tr.icon}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-200">
                        Lv {lv}/4
                      </span>
                    </div>
                    <div className="text-xs font-black text-white">{tr.name}</div>
                    <p className="text-[10.5px] text-slate-400 leading-snug">{tr.desc}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full ${step <= lv ? 'bg-amber-400' : 'bg-white/15'}`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={isMax}
                      onClick={() => handleBuyUpgrade(tr)}
                      className={`w-full py-1.5 rounded-xl text-[11px] font-black cursor-pointer disabled:cursor-default ${
                        isMax
                          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                          : dinoSave.coins >= nextCost
                            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110'
                            : 'bg-white/10 text-slate-400 border border-white/10'
                      }`}
                    >
                      {isMax ? '✅ Đạt Tối Đa Lv4' : `⬆️ Nâng Lv${lv + 1} (${nextCost} 🪙)`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
