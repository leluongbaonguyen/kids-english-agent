import { useState, useEffect, useRef, memo } from 'react';
import {
  registerSubsystem,
  getEcoMode,
  subscribeLifecycle
} from '../services/resourceLifecycleManager.js';
import {
  getDevicePerfSnapshot,
  subscribeDevicePerf
} from '../services/devicePerformanceEngine.js';
import { getSavedUiTheme, subscribeUiTheme } from '../services/themeEngine.js';

// 3D Geometry Primitives (Unit Vertices + Faces + Edges)
const OCTAHEDRON_VERTS = [
  [0, 1.35, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.35, 0]
];
const OCTAHEDRON_FACES = [
  [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
  [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
];

const CUBE_VERTS = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
];
const CUBE_FACES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
  [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]
];

// Offscreen sprite factory (pre-renders radial gradients ONCE -> 5x faster GPU drawImage)
function createNebulaSprite(innerColor, midColor) {
  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;
  const half = size / 2;
  const g = octx.createRadialGradient(half, half, 4, half, half, half);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.55, midColor);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  octx.fillStyle = g;
  octx.fillRect(0, 0, size, size);
  return off;
}

function createPlanetSphereSprite(radius, colors) {
  const pad = 4;
  const size = Math.ceil((radius + pad) * 2);
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;
  const c = size / 2;
  const grad = octx.createRadialGradient(
    c - radius * 0.35, c - radius * 0.35, radius * 0.1,
    c, c, radius
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, colors.light);
  grad.addColorStop(0.75, colors.mid);
  grad.addColorStop(1, colors.dark);
  octx.beginPath();
  octx.arc(c, c, radius, 0, Math.PI * 2);
  octx.fillStyle = grad;
  octx.fill();
  octx.beginPath();
  octx.ellipse(c - radius * 0.32, c - radius * 0.34, radius * 0.24, radius * 0.14, -0.5, 0, Math.PI * 2);
  octx.fillStyle = 'rgba(255,255,255,0.65)';
  octx.fill();
  return off;
}

function createBubbleSprite(tint, rim) {
  const size = 96;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;
  const c = size / 2;
  const r = c - 2;
  const grad = octx.createRadialGradient(c - r * 0.3, c - r * 0.3, r * 0.08, c, c, r);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(0.55, tint);
  grad.addColorStop(0.86, rim);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.65)');
  octx.beginPath();
  octx.arc(c, c, r, 0, Math.PI * 2);
  octx.fillStyle = grad;
  octx.fill();
  octx.beginPath();
  octx.ellipse(c - r * 0.36, c - r * 0.36, r * 0.24, r * 0.12, -0.65, 0, Math.PI * 2);
  octx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  octx.fill();
  return off;
}

function drawFourPointStar(ctx, x, y, r, alpha, color) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

function draw3DKawaiiPlanet(ctx, px, py, radius, tiltAngle, colors, alpha, sphereSprite) {
  ctx.save();
  ctx.translate(px, py);
  ctx.globalAlpha = alpha;

  // Back half of Saturn ring
  ctx.save();
  ctx.rotate(tiltAngle);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.95, radius * 0.48, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = colors.ring;
  ctx.lineWidth = Math.max(1.5, radius * 0.16);
  ctx.stroke();
  ctx.restore();

  // Pre-rendered 3D Shaded Planet Sphere (zero per-frame gradient allocation!)
  if (sphereSprite) {
    const half = sphereSprite.width / 2;
    ctx.drawImage(sphereSprite, -half, -half);
  }

  // Front half of Saturn ring
  ctx.save();
  ctx.rotate(tiltAngle);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.95, radius * 0.48, 0, 0, Math.PI);
  ctx.strokeStyle = colors.ringFront;
  ctx.lineWidth = Math.max(1.8, radius * 0.18);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// Reusable scratch buffers so draw3DPolyhedron allocates zero objects/arrays per frame
const POLY_VERTS_SCRATCH = Array.from({ length: 8 }, () => ({
  wx: 0,
  wy: 0,
  wz: 0,
  sx: 0,
  sy: 0
}));
const POLY_FACES_SCRATCH = Array.from({ length: 8 }, () => ({
  f: null,
  avgZ: 0,
  lightDot: 0
}));

function draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY, yOffset = 0) {
  const verts = obj.shape === 'cube' ? CUBE_VERTS : OCTAHEDRON_VERTS;
  const faces = obj.shape === 'cube' ? CUBE_FACES : OCTAHEDRON_FACES;
  const vCount = verts.length;
  const fCount = faces.length;
  const baseY = obj.y + yOffset;
  const cosX = Math.cos(obj.rx);
  const sinX = Math.sin(obj.rx);
  const cosY = Math.cos(obj.ry);
  const sinY = Math.sin(obj.ry);
  const cosZ = Math.cos(obj.rz);
  const sinZ = Math.sin(obj.rz);
  const sz = obj.size;
  const offX = obj.x - camX * obj.parallax;
  const offY = baseY - camY * obj.parallax;
  const offZ = obj.z;

  for (let i = 0; i < vCount; i++) {
    const v = verts[i];
    const x = v[0] * sz;
    const y = v[1] * sz;
    const z = v[2] * sz;
    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosY + z1 * sinY;
    const z2 = -x * sinY + z1 * cosY;
    const x3 = x2 * cosZ - y1 * sinZ;
    const y3 = x2 * sinZ + y1 * cosZ;
    const wx = x3 + offX;
    const wy = y3 + offY;
    const wz = z2 + offZ;
    const s = focal / Math.max(80, focal + wz);
    const out = POLY_VERTS_SCRATCH[i];
    out.wx = wx;
    out.wy = wy;
    out.wz = wz;
    out.sx = cx + wx * s;
    out.sy = cy + wy * s;
  }

  // Painter's algorithm: compute face Z + lighting into scratch buffer, then insertion-sort
  for (let i = 0; i < fCount; i++) {
    const f = faces[i];
    let zSum = 0;
    for (let j = 0; j < f.length; j++) zSum += POLY_VERTS_SCRATCH[f[j]].wz;
    const p0 = POLY_VERTS_SCRATCH[f[0]];
    const p1 = POLY_VERTS_SCRATCH[f[1]];
    const p2 = POLY_VERTS_SCRATCH[f[2]];
    const ux = p1.wx - p0.wx;
    const uy = p1.wy - p0.wy;
    const uz = p1.wz - p0.wz;
    const vx = p2.wx - p0.wx;
    const vy = p2.wy - p0.wy;
    const vz = p2.wz - p0.wz;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    const slot = POLY_FACES_SCRATCH[i];
    slot.f = f;
    slot.avgZ = zSum / f.length;
    slot.lightDot = Math.abs((nx * -0.4 + ny * -0.6 + nz * -0.7) / nLen);
  }

  for (let i = 1; i < fCount; i++) {
    const key = POLY_FACES_SCRATCH[i];
    const keyZ = key.avgZ;
    let j = i - 1;
    while (j >= 0 && POLY_FACES_SCRATCH[j].avgZ < keyZ) {
      POLY_FACES_SCRATCH[j + 1] = POLY_FACES_SCRATCH[j];
      j -= 1;
    }
    POLY_FACES_SCRATCH[j + 1] = key;
  }

  ctx.lineWidth = 1.15;
  for (let i = 0; i < fCount; i++) {
    const { f, lightDot } = POLY_FACES_SCRATCH[i];
    ctx.beginPath();
    for (let j = 0; j < f.length; j++) {
      const pt = POLY_VERTS_SCRATCH[f[j]];
      if (j === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.closePath();

    const fillAlpha = Math.min(0.42, (0.08 + lightDot * 0.28) * obj.alpha);
    ctx.fillStyle = `${obj.fillPrefix}${fillAlpha.toFixed(3)})`;
    ctx.fill();

    ctx.strokeStyle = `${obj.strokePrefix}${(0.28 + lightDot * 0.45).toFixed(3)})`;
    ctx.stroke();
  }
}

function draw3DSoapBubble(ctx, b, cx, cy, focal, camX, camY, time) {
  const wx = b.x + Math.sin(time * 0.0012 + b.phase) * 28 - camX * b.parallax;
  const wy = b.y - camY * b.parallax;
  const s = focal / Math.max(90, focal + b.z);
  const px = cx + wx * s;
  const py = cy + wy * s;
  const r = Math.max(4, b.radius * s);

  if (b.sprite) {
    ctx.globalAlpha = b.alpha;
    ctx.drawImage(b.sprite, px - r, py - r, r * 2, r * 2);
  }
}

export const Dynamic3DBackground = memo(function Dynamic3DBackground({ activeTab, customBgConfig, motion3dMode = 'ultra' }) {
  const canvasRef = useRef(null);
  const isIntro = activeTab === 'intro';
  const idleRef = useRef(false);
  const [ecoMode, setEcoMode] = useState(() => getEcoMode());
  const [perfSnap, setPerfSnap] = useState(() => getDevicePerfSnapshot());
  const [uiTheme, setUiTheme] = useState(() => getSavedUiTheme());

  useEffect(() => {
    const unsubEco = subscribeLifecycle((snap) => {
      idleRef.current = snap.globalActivityState !== 'active';
      setEcoMode((prev) => (prev === snap.ecoMode ? prev : snap.ecoMode));
    });
    const unsubPerf = subscribeDevicePerf((pSnap) => {
      setPerfSnap((prev) =>
        prev.effectiveTier === pSnap.effectiveTier &&
        prev.canvasScale === pSnap.canvasScale &&
        prev.canvasFpsTarget === pSnap.canvasFpsTarget &&
        prev.prefersReducedMotion === pSnap.prefersReducedMotion &&
        prev.disableCanvasBackdrop === pSnap.disableCanvasBackdrop
          ? prev
          : pSnap
      );
    });
    const unsubTheme = subscribeUiTheme((t) => setUiTheme((prev) => (prev === t ? prev : t)));
    return () => {
      unsubEco();
      unsubPerf();
      unsubTheme();
    };
  }, []);

  const config = customBgConfig || {
    theme: 'galaxy3d',
    customUrl: '',
    customType: 'image',
    opacity: 0.85,
    blur: 0,
    speed: 1.0
  };

  const effectiveTheme =
    config.theme === 'auto'
      ? activeTab === 'chinese_dict' || activeTab === 'chinese_theory'
        ? 'aurora3d'
        : activeTab === 'memory_game' || activeTab === 'zh_flip_game'
          ? 'crystals3d'
          : activeTab === 'home'
            ? 'kawaii_candy3d'
            : activeTab === 'admin'
              ? 'cybergrid'
              : 'galaxy3d'
      : config.theme || 'galaxy3d';

  const isDaylight = uiTheme === 'daylight';
  const isEcoReduced =
    ecoMode === 'eco' ||
    motion3dMode === 'eco' ||
    perfSnap.disableCanvasBackdrop ||
    perfSnap.prefersReducedMotion;
  const isStaticBackdrop = isEcoReduced || activeTab === 'admin' || isDaylight;

  useEffect(() => {
    if (isStaticBackdrop) {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      const unsubEco = registerSubsystem({
        id: 'bg_canvas_3d',
        name: 'Đồ Họa Nền 3D Ultra Studio Canvas',
        category: 'render',
        estMemoryMB: 12.0,
        canHibernate: true,
        initialState: 'sleeping'
      });
      return () => unsubEco();
    }

    if (config.theme === 'custom_image' && config.customUrl) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let animationFrameId = null;
    let frameTimerId = null;
    let isSleeping = document.hidden;
    let isScrollPaused = false;
    let isModalPaused = false;
    let hasRenderedInitialFrame = false;
    let scrollResumeTimer = null;
    let resizeDebounceTimer = null;
    const isMobile = window.innerWidth < 768;
    const isLiteTier = perfSnap.effectiveTier === 'lite';
    const isBalancedTier = perfSnap.effectiveTier === 'balanced';
    // Adaptive canvas scale & FPS: avoids full-viewport fill-rate collision with backdrop-blur layers
    const DPR = perfSnap.canvasScale || (isLiteTier ? 0.55 : isBalancedTier ? 0.72 : 0.85);
    const tierFps = perfSnap.canvasFpsTarget || (isLiteTier ? 12 : isBalancedTier ? 20 : 26);
    const TARGET_FPS = isLiteTier
      ? Math.min(tierFps, 12)
      : isMobile || motion3dMode === 'balanced' || isBalancedTier
        ? Math.min(tierFps, 20)
        : Math.min(tierFps, 26);
    // Keep the visible welcome scene moving while someone is reading it.
    const frameInterval = () => 1000 / (isIntro && idleRef.current ? 8 : TARGET_FPS);

    let width = Math.max(320, window.innerWidth);
    let height = Math.max(240, window.innerHeight);

    const resizeCanvas = () => {
      if (!canvas || isSleeping) return;
      width = Math.max(320, window.innerWidth);
      height = Math.max(240, window.innerHeight);
      canvas.width = Math.floor(width * DPR);
      canvas.height = Math.floor(height * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    const handleDebouncedResize = () => {
      if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = setTimeout(resizeCanvas, 150);
    };
    resizeCanvas();

    // Pre-rendered offscreen nebula sprites (0 per-frame radial gradient allocations!)
    const neb1Sprite = createNebulaSprite('rgba(244, 114, 182, 0.16)', 'rgba(168, 85, 247, 0.08)');
    const neb2Sprite = createNebulaSprite('rgba(56, 189, 248, 0.14)', 'rgba(99, 102, 241, 0.07)');

    // Smooth 3D Camera Parallax State
    let targetCamX = 0;
    let targetCamY = 0;
    let camX = 0;
    let camY = 0;

    let lastPointerAt = 0;
    const handlePointerMove = (e) => {
      if (isScrollPaused || isModalPaused || isSleeping) return;
      const now = performance.now();
      if (now - lastPointerAt < 32) return;
      lastPointerAt = now;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetCamX = nx * 24;
      targetCamY = ny * 16;
    };

    // 1. 3D Starfield + Kawaii Twinkle Stars (Adaptive density by hardware tier)
    const starCount = isLiteTier ? 24 : isMobile ? 42 : isBalancedTier ? 64 : 88;
    const starPalette = ['#f9a8d4', '#c4b5fd', '#7dd3fc', '#fde047', '#ffffff', '#6ee7b7'];
    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1200,
      z: Math.random() * 1100 + 80,
      r: Math.random() * 1.9 + 0.8,
      color: starPalette[i % starPalette.length],
      twinkle: Math.random() * Math.PI * 2,
      sparkle: i % 5 === 0
    }));

    // 2. True 3D Rotating Polyhedra (Crystals & Cubes)
    const polyPalette = [
      { fill: 'rgba(244, 114, 182, ', stroke: 'rgba(251, 207, 232, ' },
      { fill: 'rgba(56, 189, 248, ', stroke: 'rgba(186, 230, 253, ' },
      { fill: 'rgba(168, 85, 247, ', stroke: 'rgba(233, 213, 255, ' },
      { fill: 'rgba(251, 191, 36, ', stroke: 'rgba(254, 240, 138, ' },
      { fill: 'rgba(52, 211, 153, ', stroke: 'rgba(167, 243, 208, ' }
    ];
    const polyCount = isLiteTier ? 3 : isMobile ? 5 : isBalancedTier ? 7 : 9;
    const polyhedra = Array.from({ length: polyCount }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const pal = polyPalette[i % polyPalette.length];
      return {
        shape: i % 3 === 0 ? 'cube' : 'octahedron',
        x: side * (220 + Math.random() * (width * 0.42)),
        y: (Math.random() - 0.5) * height * 0.9,
        z: 160 + Math.random() * 480,
        size: (isMobile ? 22 : 30) + Math.random() * 24,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() * 0.008 + 0.003) * (i % 2 ? 1 : -1),
        vry: (Math.random() * 0.011 + 0.004) * (i % 2 ? -1 : 1),
        vrz: (Math.random() * 0.006 + 0.002),
        bobPhase: Math.random() * Math.PI * 2,
        parallax: 0.45 + Math.random() * 0.65,
        alpha: 0.85,
        fillPrefix: pal.fill,
        strokePrefix: pal.stroke
      };
    });

    // 3. Cute 3D Orbiting Pastel Planets with Saturn Rings (Pre-rendered sphere sprites!)
    const planets = [
      {
        orbitX: -0.34, orbitY: -0.24, radius: isMobile ? 18 : 28, tilt: -0.32, parallax: 0.55,
        colors: { light: '#fbcfe8', mid: '#ec4899', dark: '#500724', ring: 'rgba(253,224,71,0.35)', ringFront: 'rgba(253,224,71,0.78)' }
      },
      {
        orbitX: 0.36, orbitY: 0.22, radius: isMobile ? 16 : 24, tilt: 0.28, parallax: 0.72,
        colors: { light: '#bae6fd', mid: '#38bdf8', dark: '#082f49', ring: 'rgba(244,114,182,0.35)', ringFront: 'rgba(244,114,182,0.75)' }
      },
      {
        orbitX: 0.32, orbitY: -0.32, radius: isMobile ? 12 : 18, tilt: -0.18, parallax: 0.4,
        colors: { light: '#ddd6fe', mid: '#a855f7', dark: '#2e1065', ring: 'rgba(110,231,183,0.32)', ringFront: 'rgba(110,231,183,0.72)' }
      }
    ].map((pl) => ({ ...pl, sprite: createPlanetSphereSprite(pl.radius, pl.colors) }));

    // 4. Iridescent 3D Soap Bubbles (Pre-rendered bubble sprites!)
    const bubbleCount = isLiteTier ? 7 : isMobile ? 12 : isBalancedTier ? 18 : 26;
    const bubbleTints = [
      { tint: 'rgba(244,114,182,0.16)', rim: 'rgba(244,114,182,0.45)' },
      { tint: 'rgba(56,189,248,0.16)', rim: 'rgba(56,189,248,0.45)' },
      { tint: 'rgba(192,132,252,0.16)', rim: 'rgba(192,132,252,0.45)' },
      { tint: 'rgba(253,224,71,0.14)', rim: 'rgba(253,224,71,0.42)' }
    ].map((t) => ({ ...t, sprite: createBubbleSprite(t.tint, t.rim) }));
    const bubbles = Array.from({ length: bubbleCount }, (_, i) => {
      const t = bubbleTints[i % bubbleTints.length];
      return {
        x: (Math.random() - 0.5) * width * 1.15,
        y: (Math.random() - 0.5) * height * 1.2,
        z: 80 + Math.random() * 520,
        radius: (isMobile ? 16 : 22) + Math.random() * 28,
        vy: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        parallax: 0.4 + Math.random() * 0.8,
        alpha: 0.55 + Math.random() * 0.35,
        sprite: t.sprite
      };
    });

    // 5. Calm Shooting Comets
    const comets = [
      { x: -200, y: 120, vx: 3.6, vy: 1.5, life: 0, cooldown: 180 },
      { x: width + 180, y: 80, vx: -3.2, vy: 1.3, life: 0, cooldown: 340 }
    ];

    let waveTime = 0;
    let lastFrameTime = 0;
    const speedMult = Number(config.speed) || 1.0;

    const stopLoop = () => {
      if (frameTimerId !== null) {
        clearTimeout(frameTimerId);
        frameTimerId = null;
      }
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const scheduleNext = () => {
      if (!isSleeping && !isScrollPaused && !isModalPaused && !document.hidden && animationFrameId === null && frameTimerId === null) {
        const interval = frameInterval();
        const elapsed = lastFrameTime ? Math.max(0, performance.now() - lastFrameTime) : interval;
        const delay = Math.max(8, Math.round(interval - elapsed));
        if (delay <= 10 || !lastFrameTime) {
          animationFrameId = requestAnimationFrame(render);
        } else {
          frameTimerId = setTimeout(() => {
            frameTimerId = null;
            if (!isSleeping && !isScrollPaused && !isModalPaused && !document.hidden && animationFrameId === null) {
              animationFrameId = requestAnimationFrame(render);
            }
          }, delay);
        }
      }
    };

    const syncModalPauseState = () => {
      const locked = Boolean(document.body && document.body.style.overflow === 'hidden');
      if (locked === isModalPaused) return;
      isModalPaused = locked;
      if (locked) {
        if (hasRenderedInitialFrame) stopLoop();
      } else {
        lastFrameTime = 0;
        scheduleNext();
      }
    };

    const releaseCanvasMemory = () => {
      isSleeping = true;
      stopLoop();
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    };

    const restoreCanvasAndWake = () => {
      if (!isSleeping || !canvas || document.hidden) return;
      isSleeping = false;
      resizeCanvas();
      lastFrameTime = 0;
      scheduleNext();
    };

    const render = (timestamp) => {
      animationFrameId = null;
      if (isSleeping || document.hidden || isScrollPaused) return;
      if (isModalPaused && hasRenderedInitialFrame) return;
      if (timestamp - lastFrameTime < frameInterval()) {
        scheduleNext();
        return;
      }
      hasRenderedInitialFrame = true;
      lastFrameTime = timestamp;
      waveTime += 0.024 * speedMult;

      // Smooth calm orbital drift + gentle pointer parallax blend
      const autoX = Math.sin(waveTime * 0.38) * 10;
      const autoY = Math.cos(waveTime * 0.32) * 6;
      camX += (targetCamX + autoX - camX) * 0.04;
      camY += (targetCamY + autoY - camY) * 0.04;

      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const focal = isMobile ? 420 : 560;

      // Ambient 3D Nebula Depth Orbs (Fast GPU drawImage from pre-rendered sprites!)
      const neb1R = Math.min(width, height) * 0.55;
      const neb1X = cx - width * 0.28 - camX * 0.35;
      const neb1Y = cy - height * 0.22 - camY * 0.35;
      ctx.drawImage(neb1Sprite, neb1X - neb1R, neb1Y - neb1R, neb1R * 2, neb1R * 2);

      const neb2R = Math.min(width, height) * 0.52;
      const neb2X = cx + width * 0.3 + camX * 0.3;
      const neb2Y = cy + height * 0.25 + camY * 0.3;
      ctx.drawImage(neb2Sprite, neb2X - neb2R, neb2Y - neb2R, neb2R * 2, neb2R * 2);

      // 3D Ambient Gyro-Ring Constellation in Center-Depth (Subtle, Futuristic 3D Depth Cue)
      ctx.save();
      ctx.translate(cx - camX * 0.25, cy - camY * 0.25);
      const ringR = Math.min(width, height) * (isMobile ? 0.36 : 0.42);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.12)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, ringR, ringR * 0.34, Math.sin(waveTime * 0.25) * 0.16 - 0.22, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.beginPath();
      ctx.ellipse(0, 0, ringR * 0.82, ringR * 0.28, Math.cos(waveTime * 0.22) * 0.18 + 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (effectiveTheme === 'galaxy3d' || effectiveTheme === 'nature') {
        // 3D Starfield + Twinkling 4-point Kawaii Stars (Calm, Steady Depth)
        for (const st of stars) {
          st.z -= 0.65 * speedMult;
          if (st.z <= 40) {
            st.z = 1150;
            st.x = (Math.random() - 0.5) * 1800;
            st.y = (Math.random() - 0.5) * 1200;
          }
          const k = focal / st.z;
          const sx = cx + (st.x - camX * 1.4) * k;
          const sy = cy + (st.y - camY * 1.4) * k;
          if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

          const depthNorm = Math.max(0, Math.min(1, 1 - st.z / 1150));
          const tw = 0.58 + 0.42 * Math.sin(waveTime * 2.2 + st.twinkle);
          const alpha = depthNorm * tw * 0.85;
          const sz = Math.max(0.7, depthNorm * st.r * 2.2);

          if (st.sparkle && depthNorm > 0.35) {
            drawFourPointStar(ctx, sx, sy, sz * 2.4, alpha, st.color);
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, sz, 0, Math.PI * 2);
            ctx.fillStyle = st.color;
            ctx.globalAlpha = alpha;
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // 3D Orbiting Pastel Planets with Rings
        planets.forEach((pl, idx) => {
          const px = cx + width * pl.orbitX - camX * pl.parallax + Math.cos(waveTime * 0.4 + idx * 2) * 8;
          const py = cy + height * pl.orbitY - camY * pl.parallax + Math.sin(waveTime * 0.5 + idx * 2) * 7;
          draw3DKawaiiPlanet(ctx, px, py, pl.radius, pl.tilt + Math.sin(waveTime * 0.4 + idx) * 0.05, pl.colors, 0.72, pl.sprite);
        });

        // 3D Rotating Floating Polyhedra
        for (const obj of polyhedra) {
          obj.rx += obj.vrx * 0.65 * speedMult;
          obj.ry += obj.vry * 0.65 * speedMult;
          obj.rz += obj.vrz * 0.65 * speedMult;
          draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY, Math.sin(waveTime * 0.7 + obj.bobPhase) * 8);
        }

        // Shooting Kawaii Pastel Comets
        for (const c of comets) {
          if (c.cooldown > 0) {
            c.cooldown -= 1;
            continue;
          }
          if (c.life <= 0) {
            c.x = c.vx > 0 ? -40 : width + 40;
            c.y = Math.random() * height * 0.45 + 20;
            c.life = 75;
          }
          c.x += c.vx * speedMult;
          c.y += c.vy * speedMult;
          c.life -= 1;
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.42)';
          ctx.beginPath();
          ctx.moveTo(c.x - c.vx * 6, c.y - c.vy * 6);
          ctx.lineTo(c.x - c.vx * 14, c.y - c.vy * 14);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(c.x - c.vx * 6, c.y - c.vy * 6);
          ctx.stroke();
          drawFourPointStar(ctx, c.x, c.y, 5.5, 0.95, '#fef08a');
          if (c.life <= 0) c.cooldown = 160 + Math.floor(Math.random() * 180);
        }
      } else if (effectiveTheme === 'kawaii_candy3d') {
        // Twinkling pastel starlight
        const candyStarLen = Math.min(stars.length, isMobile ? 30 : 54);
        for (let i = 0; i < candyStarLen; i++) {
          const st = stars[i];
          const k = focal / st.z;
          const sx = cx + (st.x - camX * 1.5) * k;
          const sy = cy + (st.y - camY * 1.5) * k;
          const tw = 0.45 + 0.55 * Math.sin(waveTime * 3 + st.twinkle);
          drawFourPointStar(ctx, sx, sy, 3.2 + st.r * 1.5, tw * 0.72, st.color);
        }
        // Floating 3D Iridescent Soap Bubbles
        for (const b of bubbles) {
          b.y -= b.vy * speedMult;
          if (b.y < -height * 0.65) {
            b.y = height * 0.65;
            b.x = (Math.random() - 0.5) * width * 1.15;
          }
          draw3DSoapBubble(ctx, b, cx, cy, focal, camX, camY, timestamp);
        }
        ctx.globalAlpha = 1;
        // Soft Floating 3D Pastel Gems
        const candyPolyLen = Math.min(polyhedra.length, isMobile ? 4 : 6);
        for (let i = 0; i < candyPolyLen; i++) {
          const obj = polyhedra[i];
          obj.rx += obj.vrx * 0.85 * speedMult;
          obj.ry += obj.vry * 0.85 * speedMult;
          draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY, Math.sin(waveTime + obj.bobPhase) * 22);
        }
      } else if (effectiveTheme === 'crystals3d') {
        for (const obj of polyhedra) {
          obj.rx += obj.vrx * 1.25 * speedMult;
          obj.ry += obj.vry * 1.25 * speedMult;
          obj.rz += obj.vrz * 1.25 * speedMult;
          obj.y -= 0.45 * speedMult;
          if (obj.y < -height * 0.65) obj.y = height * 0.65;
          draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY);
        }
        const crystalStarLen = Math.min(stars.length, 42);
        for (let i = 0; i < crystalStarLen; i++) {
          const st = stars[i];
          const k = focal / st.z;
          const sx = cx + (st.x - camX * 1.4) * k;
          const sy = cy + (st.y - camY * 1.4) * k;
          drawFourPointStar(ctx, sx, sy, 4, 0.55, st.color);
        }
      } else if (effectiveTheme === 'neonwaves') {
        // True 3D Perspective Undulating Hologram Mesh
        const cols = isMobile ? 12 : 20;
        const rows = isMobile ? 10 : 14;
        const spacingX = 115;
        const spacingZ = 85;
        ctx.lineWidth = 1.1;

        for (let r = 0; r < rows; r++) {
          ctx.beginPath();
          const z = 180 + r * spacingZ;
          const depthAlpha = Math.max(0.06, (1 - r / rows) * 0.42);
          ctx.strokeStyle = r % 2 === 0 ? `rgba(244,114,182,${depthAlpha})` : `rgba(56,189,248,${depthAlpha})`;

          for (let c = 0; c <= cols; c++) {
            const wx = (c - cols / 2) * spacingX - camX * 1.6;
            const waveH =
              Math.sin(c * 0.55 + waveTime * 1.8) * 32 +
              Math.cos(r * 0.6 + waveTime * 1.3) * 26;
            const wy = 190 + waveH - camY * 0.8;
            const s = focal / (focal + z);
            const sx = cx + wx * s;
            const sy = cy + wy * s;
            if (c === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
        const neonPolyLen = Math.min(polyhedra.length, 4);
        for (let i = 0; i < neonPolyLen; i++) {
          const obj = polyhedra[i];
          obj.rx += obj.vrx * speedMult;
          obj.ry += obj.vry * speedMult;
          draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY);
        }
      } else if (effectiveTheme === 'aurora3d') {
        // Flowing 3D Pastel Aurora Ribbons
        const ribbonColors = [
          'rgba(244, 114, 182, 0.16)',
          'rgba(168, 85, 247, 0.14)',
          'rgba(56, 189, 248, 0.15)',
          'rgba(251, 191, 36, 0.11)'
        ];
        ribbonColors.forEach((col, rIdx) => {
          ctx.beginPath();
          const baseY = height * (0.24 + rIdx * 0.15) - camY * 0.35;
          ctx.moveTo(0, height);
          for (let x = 0; x <= width + 40; x += 48) {
            const y =
              baseY +
              Math.sin(x * 0.0045 + waveTime * (0.9 + rIdx * 0.2) + rIdx) * 52 +
              Math.cos(x * 0.009 - waveTime * 0.7) * 24;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = col;
          ctx.fill();
        });
        const auroraStarLen = Math.min(stars.length, 45);
        for (let i = 0; i < auroraStarLen; i++) {
          const st = stars[i];
          const k = focal / st.z;
          const sx = cx + (st.x - camX * 1.2) * k;
          const sy = cy + (st.y - camY * 1.2) * k;
          drawFourPointStar(ctx, sx, sy, 3.6, 0.65, st.color);
        }
      } else {
        // cybergrid / cyberpunk: True 3D Infinite Perspective Floor + Floating Cubes
        const horizonY = cy + height * 0.06 - camY * 0.45;
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 1;
        // Converging longitudinal rays
        for (let i = -10; i <= 10; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * 28 - camX * 0.3, horizonY);
          ctx.lineTo(cx + i * 260 - camX * 1.8, height + 60);
          ctx.stroke();
        }
        // Advancing horizontal depth slices
        const scrollOffset = (waveTime * 48) % 60;
        for (let d = 0; d < 12; d++) {
          const t = (d * 60 + scrollOffset) / 720;
          const y = horizonY + Math.pow(t, 2.2) * (height - horizonY + 80);
          ctx.strokeStyle = `rgba(244, 114, 182, ${(0.08 + t * 0.28).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        ctx.restore();

        const cyberPolyLen = Math.min(polyhedra.length, 6);
        for (let i = 0; i < cyberPolyLen; i++) {
          const obj = polyhedra[i];
          obj.shape = 'cube';
          obj.rx += obj.vrx * speedMult;
          obj.ry += obj.vry * speedMult;
          draw3DPolyhedron(ctx, obj, cx, cy, focal, camX, camY);
        }
      }

      scheduleNext();
    };

    const onVisChange = () => {
      if (document.hidden) {
        releaseCanvasMemory();
      } else {
        restoreCanvasAndWake();
      }
    };

    const unregister = registerSubsystem({
      id: 'bg_canvas_3d',
      name: 'Đồ Họa Nền 3D Ultra Studio Canvas',
      category: 'render',
      estMemoryMB: 12.0,
      // Intro uses the idle frame cap above. Hidden tabs still release the canvas.
      canHibernate: !isIntro,
      initialState: isSleeping ? 'sleeping' : 'active',
      onIdle: () => {
        isSleeping = true;
        stopLoop();
      },
      onSleep: releaseCanvasMemory,
      onWake: restoreCanvasAndWake
    });

    const onScrollPause = () => {
      if (!isScrollPaused) {
        isScrollPaused = true;
        stopLoop();
      }
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(() => {
        scrollResumeTimer = null;
        isScrollPaused = false;
        scheduleNext();
      }, 180);
    };

    isModalPaused = Boolean(document.body && document.body.style.overflow === 'hidden');
    let bodyStyleObserver = null;
    if (typeof MutationObserver !== 'undefined' && document.body) {
      bodyStyleObserver = new MutationObserver(syncModalPauseState);
      bodyStyleObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    }

    window.addEventListener('resize', handleDebouncedResize, { passive: true });
    window.addEventListener('scroll', onScrollPause, { passive: true, capture: true });
    if (!isMobile && !isLiteTier) window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisChange);
    if (!isSleeping && !document.hidden) {
      if (isModalPaused) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        scheduleNext();
      }
    }

    return () => {
      unregister();
      if (bodyStyleObserver) bodyStyleObserver.disconnect();
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
      window.removeEventListener('resize', handleDebouncedResize);
      window.removeEventListener('scroll', onScrollPause, { capture: true });
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', onVisChange);
      stopLoop();
    };
  }, [isIntro, effectiveTheme, config.speed, config.theme, config.customUrl, isStaticBackdrop, motion3dMode, perfSnap.effectiveTier]);

  // Calm low-distraction backdrop for Admin operational workspace, Eco mode, or Daylight reading theme
  const safeCustomUrl = (() => {
    const raw = String(config.customUrl || '').trim();
    if (!raw) return '';
    if (/^(https?:|blob:|data:image\/)/i.test(raw)) {
      return raw.replace(/["'()\\]/g, '');
    }
    return '';
  })();

  if (isStaticBackdrop) {
    return (
      <div
        className={`no-print pointer-events-none fixed inset-0 z-0 ${
          isDaylight
            ? 'bg-gradient-to-b from-[#faf8ff] via-[#f4f1ff] to-[#eef6ff]'
            : activeTab === 'admin'
            ? 'bg-gradient-to-br from-[#070b16] via-[#0c1224] to-[#080d1a]'
            : 'bg-gradient-to-b from-[#0b081b] via-[#10102a] to-[#070a16]'
        }`}
        style={{ contain: 'strict' }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        contain: 'strict',
        opacity: config.opacity !== undefined ? config.opacity : 0.88,
        filter: config.blur ? `blur(${config.blur}px)` : 'none'
      }}
      aria-hidden="true"
    >
      {config.theme === 'custom_image' && safeCustomUrl ? (
        config.customType === 'video' ? (
          <video
            src={safeCustomUrl}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative h-full w-full overflow-hidden">
            <div
              className="absolute inset-0 h-full w-full"
              style={{
                backgroundImage: `url("${safeCustomUrl}")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                backgroundSize: 'cover'
              }}
            />
          </div>
        )
      ) : (
        <canvas ref={canvasRef} className="h-full w-full block" />
      )}
    </div>
  );
});
