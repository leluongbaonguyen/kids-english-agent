import { CANVAS_W, CANVAS_H, GROUND_Y, DINO_X } from '../../services/dinoRunnerEngine.js';
import { INK, rRect, drawSparkle, drawGlowOrb, lerpHex, smoothstep } from '../../utils/canvasPrimitives.js';
import { registerSubsystem } from '../../services/resourceLifecycleManager.js';

/**
 * Offscreen-Cached Storybook 2D/3D Illustrated Scenery Renderer (60 FPS Locked):
 * 1) ALL 50 unique ultra-cute multi-layer parallax storybook scenes with smooth cross-fades
 * 2) Lush volumetric marshmallow clouds, organic sweeping Bezier Alps, illustrated trees & landmarks
 * 3) 100% SOLID, OPAQUE, 3D-beveled plush running track with sculpted masonry & underground crystals
 */
const skyCacheMap = new Map();
const sceneryGradCache = new Map();
const MAX_CACHE = 8;
const MAX_GRAD_CACHE = 24;
const SKY_CACHE_SCALE = 1.5; // 1.5x crisp HiDPI offscreen sky (1380 x 450) — 44% less GPU memory & faster blit!

function getCachedSceneryGrad(ctx, key, factory) {
  if (!ctx) return null;
  let map = ctx.__sceneryGradCache;
  if (!map) {
    map = new Map();
    ctx.__sceneryGradCache = map;
  }
  const hit = map.get(key);
  if (hit) return hit;
  if (map.size >= MAX_GRAD_CACHE) map.clear();
  const created = factory();
  map.set(key, created);
  return created;
}

registerSubsystem({
  id: 'dino_scenery_sky_cache',
  name: 'Bộ Đệm Cảnh 50 Biomes Khủng Long',
  category: 'data',
  routeScope: ['super_arena', 'games'],
  estMemoryMB: 4.5,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    skyCacheMap.clear();
    sceneryGradCache.clear();
  }
});

function drawStorybookSun(s, cx, cy) {
  // Warm radial atmospheric bloom
  const halo = s.createRadialGradient(cx, cy, 12, cx, cy, 86);
  halo.addColorStop(0, 'rgba(255, 250, 205, 0.58)');
  halo.addColorStop(0.55, 'rgba(254, 240, 138, 0.22)');
  halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
  s.fillStyle = halo;
  s.beginPath();
  s.arc(cx, cy, 86, 0, Math.PI * 2);
  s.fill();

  // 12 adorable rounded petal sunbeams
  s.save();
  s.translate(cx, cy);
  for (let i = 0; i < 12; i += 1) {
    s.save();
    s.rotate((i * Math.PI) / 6);
    s.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(253, 186, 116, 0.72)';
    rRect(s, -3.6, -42, 7.2, 11, 3.6);
    s.fill();
    s.restore();
  }
  s.restore();

  // Plump spherical golden sun body
  const bodyGrad = s.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, 30);
  bodyGrad.addColorStop(0, '#fffef0');
  bodyGrad.addColorStop(0.38, '#fde047');
  bodyGrad.addColorStop(1, '#f59e0b');
  s.fillStyle = bodyGrad;
  s.beginPath();
  s.arc(cx, cy, 28, 0, Math.PI * 2);
  s.fill();
  s.strokeStyle = 'rgba(255, 251, 235, 0.9)';
  s.lineWidth = 2.4;
  s.stroke();

  // Glossy top-left candy shine
  s.fillStyle = 'rgba(255, 255, 255, 0.52)';
  s.beginPath();
  s.ellipse(cx - 10, cy - 12, 8.5, 4.5, -0.55, 0, Math.PI * 2);
  s.fill();

  // Cute rosy pink blush cheeks
  s.fillStyle = 'rgba(251, 113, 133, 0.55)';
  s.beginPath();
  s.ellipse(cx - 13, cy + 3.5, 4.5, 2.7, 0, 0, Math.PI * 2);
  s.ellipse(cx + 13, cy + 3.5, 4.5, 2.7, 0, 0, Math.PI * 2);
  s.fill();

  // Sparkling kawaii eyes + happy smile
  s.fillStyle = '#5c2d0c';
  s.beginPath();
  s.arc(cx - 8.5, cy - 2, 2.9, 0, Math.PI * 2);
  s.arc(cx + 8.5, cy - 2, 2.9, 0, Math.PI * 2);
  s.fill();
  s.fillStyle = '#ffffff';
  s.beginPath();
  s.arc(cx - 9.4, cy - 3, 1.1, 0, Math.PI * 2);
  s.arc(cx + 7.6, cy - 3, 1.1, 0, Math.PI * 2);
  s.fill();
  s.strokeStyle = '#5c2d0c';
  s.lineWidth = 2;
  s.lineCap = 'round';
  s.beginPath();
  s.arc(cx, cy + 1.5, 5.2, 0.18 * Math.PI, 0.82 * Math.PI);
  s.stroke();
}

function drawSkyBackdropCached(scene, calmMode) {
  const key = `${scene.id}_${calmMode ? 'c' : 'r'}_hd`;
  const hit = skyCacheMap.get(key);
  if (hit) return hit;

  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = CANVAS_W * SKY_CACHE_SCALE;
  off.height = (GROUND_Y + 4) * SKY_CACHE_SCALE;
  const s = off.getContext('2d', { alpha: false });
  if (!s) return null;
  s.scale(SKY_CACHE_SCALE, SKY_CACHE_SCALE);

  // Rich high-contrast multi-stop sky (prevents milky washed-out pink/pastel soup on candy/sakura scenes!)
  const isCandyLike = scene.paletteKey === 'candy' || scene.paletteKey === 'sakura';
  const topCol = isCandyLike ? lerpHex(scene.skyTop, '#312e81', 0.42) : lerpHex(scene.skyTop, '#0f172a', 0.16);
  const midCol = isCandyLike ? lerpHex(scene.skyMid, '#701a75', 0.24) : lerpHex(scene.skyMid, '#1e1b4b', 0.08);
  const botCol = isCandyLike ? lerpHex(scene.skyBottom, '#4c1d95', 0.18) : scene.skyBottom;

  const grad = s.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, topCol);
  grad.addColorStop(0.52, midCol);
  grad.addColorStop(0.84, lerpHex(midCol, botCol, 0.72));
  grad.addColorStop(1, botCol);
  s.fillStyle = grad;
  s.fillRect(0, 0, CANVAS_W, GROUND_Y + 4);

  const isDarkSky = scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber' || isCandyLike;

  // Twinkling stars + luminous pastel nebula wisps for night/cyber scenes
  if (isDarkSky) {
    drawGlowOrb(s, CANVAS_W * 0.28, 72, 120, 'rgba(236, 72, 153, 0.14)');
    drawGlowOrb(s, CANVAS_W * 0.66, 98, 135, 'rgba(56, 189, 248, 0.14)');
    for (let i = 0; i < 32; i += 1) {
      const sx = (i * 119 + 37) % CANVAS_W;
      const sy = 14 + ((i * 53) % 136);
      if (i % 6 === 0) {
        s.globalAlpha = 0.85;
        drawSparkle(s, sx, sy, 4.2, i % 12 === 0 ? '#fef08a' : '#f9a8d4');
      } else {
        s.fillStyle = i % 3 === 0 ? '#fef08a' : '#ffffff';
        s.globalAlpha = 0.45 + (i % 4) * 0.14;
        s.beginPath();
        s.arc(sx, sy, i % 5 === 0 ? 1.9 : 1.1, 0, Math.PI * 2);
        s.fill();
      }
    }
    s.globalAlpha = 1;
  } else if (!calmMode && (scene.paletteKey === 'meadow' || scene.paletteKey === 'candy' || scene.paletteKey === 'sakura')) {
    // Dreamy delicate pastel rainbow arch whispering across the far sky
    const rCols = ['#fda4af', '#fcd34d', '#86efac', '#7dd3fc', '#d8b4fe'];
    s.save();
    s.globalAlpha = 0.17;
    rCols.forEach((col, idx) => {
      s.strokeStyle = col;
      s.lineWidth = 6.5;
      s.beginPath();
      s.arc(CANVAS_W * 0.42, GROUND_Y + 56, 290 - idx * 6.5, Math.PI * 1.13, Math.PI * 1.84);
      s.stroke();
    });
    s.restore();
  }

  // Serene Storybook Celestial Centerpiece in upper right
  const cx = CANVAS_W - 134;
  const cy = 68;
  if (scene.celestial === 'sun_smile') {
    drawStorybookSun(s, cx, cy);
  } else if (scene.celestial === 'twin_suns') {
    drawStorybookSun(s, cx, cy + 4);
    drawGlowOrb(s, cx - 54, cy - 12, 26, 'rgba(251, 113, 133, 0.34)');
    const g2 = s.createRadialGradient(cx - 58, cy - 16, 2, cx - 54, cy - 12, 15);
    g2.addColorStop(0, '#ffe4e6');
    g2.addColorStop(1, '#fb7185');
    s.fillStyle = g2;
    s.beginPath();
    s.arc(cx - 54, cy - 12, 14, 0, Math.PI * 2);
    s.fill();
  } else if (scene.celestial === 'moon_crescent' || scene.celestial === 'full_moon' || scene.celestial === 'moon_glow') {
    drawGlowOrb(s, cx, cy, 68, 'rgba(254, 249, 195, 0.34)');
    const mGrad = s.createRadialGradient(cx - 7, cy - 8, 3, cx, cy, 28);
    mGrad.addColorStop(0, '#fffef5');
    mGrad.addColorStop(0.65, '#fef08a');
    mGrad.addColorStop(1, '#facc15');
    s.fillStyle = mGrad;
    s.beginPath();
    s.arc(cx, cy, 27, 0, Math.PI * 2);
    s.fill();
    if (scene.celestial === 'moon_crescent') {
      s.fillStyle = scene.skyTop;
      s.beginPath();
      s.arc(cx + 11, cy - 6, 22, 0, Math.PI * 2);
      s.fill();
    } else {
      // Soft craters + peaceful sleeping kawaii moon face
      s.fillStyle = 'rgba(217, 119, 6, 0.16)';
      s.beginPath();
      s.arc(cx - 11, cy - 9, 5, 0, Math.PI * 2);
      s.arc(cx + 12, cy + 7, 4, 0, Math.PI * 2);
      s.fill();
      s.strokeStyle = '#78350f';
      s.lineWidth = 1.8;
      s.lineCap = 'round';
      s.beginPath();
      s.arc(cx - 8, cy - 1, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
      s.moveTo(cx + 5, cy - 1);
      s.arc(cx + 8, cy - 1, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
      s.stroke();
      s.fillStyle = 'rgba(251, 113, 133, 0.45)';
      s.beginPath();
      s.ellipse(cx - 12, cy + 4, 3.6, 2, 0, 0, Math.PI * 2);
      s.ellipse(cx + 12, cy + 4, 3.6, 2, 0, 0, Math.PI * 2);
      s.fill();
    }
    drawSparkle(s, cx - 36, cy - 16, 5.5, '#fef9c3');
    drawSparkle(s, cx + 34, cy + 16, 4.5, '#fbcfe8');
  } else if (scene.celestial === 'rainbow_arc' && !calmMode) {
    ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc'].forEach((col, idx) => {
      s.strokeStyle = col;
      s.globalAlpha = 0.34;
      s.lineWidth = 7.5;
      s.beginPath();
      s.arc(CANVAS_W * 0.5, GROUND_Y + 34, 248 - idx * 8.5, Math.PI * 1.14, Math.PI * 1.86);
      s.stroke();
    });
    s.globalAlpha = 1;
    drawStorybookSun(s, cx, cy);
  } else if (scene.celestial === 'aurora') {
    ['rgba(52,211,153,0.34)', 'rgba(56,189,248,0.28)', 'rgba(232,121,249,0.26)'].forEach((col, b) => {
      s.strokeStyle = col;
      s.lineWidth = 22;
      s.lineCap = 'round';
      s.beginPath();
      s.moveTo(0, 46 + b * 20);
      s.bezierCurveTo(280, 12 + b * 24, 620, 92 + b * 14, CANVAS_W, 42 + b * 18);
      s.stroke();
    });
    drawSparkle(s, cx, cy, 6.5, '#fef08a');
  } else if (scene.celestial === 'saturn') {
    drawGlowOrb(s, cx, cy, 56, 'rgba(232, 121, 249, 0.25)');
    s.save();
    s.translate(cx, cy);
    s.rotate(-0.24);
    s.strokeStyle = '#fde047';
    s.lineWidth = 5.5;
    s.beginPath();
    s.ellipse(0, 0, 48, 11.5, 0, Math.PI, Math.PI * 2);
    s.stroke();
    s.restore();
    const pGrad = s.createRadialGradient(cx - 7, cy - 8, 3, cx, cy, 24);
    pGrad.addColorStop(0, '#fdf4ff');
    pGrad.addColorStop(0.5, '#e879f9');
    pGrad.addColorStop(1, '#9333ea');
    s.fillStyle = pGrad;
    s.beginPath();
    s.arc(cx, cy, 24, 0, Math.PI * 2);
    s.fill();
    s.save();
    s.translate(cx, cy);
    s.rotate(-0.24);
    s.strokeStyle = '#67e8f9';
    s.lineWidth = 4.8;
    s.beginPath();
    s.ellipse(0, 0, 48, 11.5, 0, 0, Math.PI);
    s.stroke();
    s.restore();
    drawSparkle(s, cx - 38, cy - 22, 5, '#fef08a');
  } else {
    drawStorybookSun(s, cx, cy);
  }

  // Luminous horizon contour ribbon (kept crisp & subtle — zero milky fog blur!)
  const mist = s.createLinearGradient(0, GROUND_Y - 92, 0, GROUND_Y);
  mist.addColorStop(0, 'rgba(255,255,255,0)');
  mist.addColorStop(1, isDarkSky ? 'rgba(30,27,75,0.16)' : 'rgba(255,255,255,0.14)');
  s.fillStyle = mist;
  s.fillRect(0, GROUND_Y - 92, CANVAS_W, 92);

  skyCacheMap.set(key, off);
  if (skyCacheMap.size > MAX_CACHE) {
    const firstKey = skyCacheMap.keys().next().value;
    skyCacheMap.delete(firstKey);
  }
  return off;
}

/**
 * Draws an illustrated plush 3-tone storybook marshmallow cloud with optional subtle smiling face!
 */
function drawPlushCloud(ctx, x, y, scale, cloudCol, shadowCol, cuteFace = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft shaded bottom cushion
  ctx.fillStyle = shadowCol;
  rRect(ctx, -34, -2, 68, 16, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-18, -3, 14, 0, Math.PI * 2);
  ctx.arc(0, -10, 19, 0, Math.PI * 2);
  ctx.arc(19, -4, 14.5, 0, Math.PI * 2);
  ctx.fill();

  // Main creamy sunlit marshmallow body
  ctx.fillStyle = cloudCol;
  rRect(ctx, -33, -6, 66, 15, 7.5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-18, -6, 13.5, 0, Math.PI * 2);
  ctx.arc(-1, -13, 18.5, 0, Math.PI * 2);
  ctx.arc(18, -7, 14, 0, Math.PI * 2);
  ctx.fill();

  // Bright top sunlit crown puff highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-4, -22, 9.5, 4.2, -0.18, 0, Math.PI * 2);
  ctx.ellipse(16, -15, 5.5, 2.8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Adorable gentle smiling cloud face on hero clouds
  if (cuteFace) {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.58)';
    ctx.beginPath();
    ctx.arc(-7, -7, 1.8, 0, Math.PI * 2);
    ctx.arc(7, -7, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-11.5, -4, 3, 1.7, 0, 0, Math.PI * 2);
    ctx.ellipse(11.5, -4, 3, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.58)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a true multi-tiered illustrated cartoon storybook tree (curved woody trunk, shaded & sunlit canopy puffs, blossoms!)
 */
function drawStorybookTree(ctx, tx, baseY, scale, canopyBase, canopyLight, canopyDark, blossomCol) {
  ctx.save();
  ctx.translate(tx, baseY);
  ctx.scale(scale, scale);

  // Warm tapered wooden trunk with sunlit edge
  ctx.fillStyle = '#7c4a2d';
  ctx.beginPath();
  ctx.moveTo(-6.5, 2);
  ctx.quadraticCurveTo(-4.5, -18, -3.5, -34);
  ctx.lineTo(4.2, -34);
  ctx.quadraticCurveTo(5.2, -18, 7.5, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a86b43';
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(-2.5, -16, -2, -32);
  ctx.lineTo(0.8, -32);
  ctx.lineTo(-0.5, 0);
  ctx.closePath();
  ctx.fill();

  // Deep underside shadow foliage tier
  ctx.fillStyle = canopyDark;
  ctx.beginPath();
  ctx.arc(-14, -34, 14, 0, Math.PI * 2);
  ctx.arc(14, -33, 13.5, 0, Math.PI * 2);
  ctx.arc(0, -30, 16, 0, Math.PI * 2);
  ctx.fill();

  // Vibrant mid foliage puffs
  ctx.fillStyle = canopyBase;
  ctx.beginPath();
  ctx.arc(-13, -40, 14.5, 0, Math.PI * 2);
  ctx.arc(13, -39, 14, 0, Math.PI * 2);
  ctx.arc(0, -48, 17.5, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit bright crown highlights
  ctx.fillStyle = canopyLight;
  ctx.beginPath();
  ctx.arc(-8, -47, 9.5, 0, Math.PI * 2);
  ctx.arc(2, -54, 10.5, 0, Math.PI * 2);
  ctx.arc(10, -45, 7, 0, Math.PI * 2);
  ctx.fill();

  // Subtle glossy sparkle crescent
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-3, -58, 6.5, 2.8, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Cute blooming blossoms / tiny fruits
  ctx.fillStyle = blossomCol;
  [[-12, -38], [8, -49], [15, -36], [-3, -42]].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawCuteCottage(ctx, x, baseY, wallCol, roofCol, accentCol) {
  ctx.save();
  ctx.translate(x, baseY);

  // Cozy chimney + soft smoke puff
  ctx.fillStyle = lerpHex(roofCol, '#312e81', 0.25);
  rRect(ctx, 22, -58, 9, 18, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(27, -64, 4.5, 0, Math.PI * 2);
  ctx.arc(33, -71, 6, 0, Math.PI * 2);
  ctx.fill();

  // Rounded cream/pastel cottage wall with soft side shadow
  rRect(ctx, -26, -34, 52, 36, 7);
  ctx.fillStyle = wallCol;
  ctx.fill();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
  ctx.fillRect(14, -34, 12, 36);
  ctx.strokeStyle = 'rgba(30, 27, 75, 0.26)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Cute overhanging storybook pitched roof
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(-33, -31);
  ctx.quadraticCurveTo(0, -64, 33, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(-28, -33);
  ctx.quadraticCurveTo(-8, -56, 4, -46);
  ctx.lineTo(-14, -33);
  ctx.closePath();
  ctx.fill();

  // Warm arched wooden door
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(-7, -14, 7.5, Math.PI, 0);
  ctx.lineTo(0.5, 0);
  ctx.lineTo(-14.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-2.5, -7, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Glowing round storybook window with cross panes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(12, -17, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accentCol;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -24.5);
  ctx.lineTo(12, -9.5);
  ctx.moveTo(4.5, -17);
  ctx.lineTo(19.5, -17);
  ctx.stroke();

  ctx.restore();
}

function drawLandmarkUnit(ctx, landmark, bx, scene, tick) {
  const hillDark = lerpHex(scene.midHill, '#1e293b', 0.26);
  const hillLight = lerpHex(scene.turfTop, '#ffffff', 0.28);
  const colAlt = scene.accent;
  const blossomCol = scene.paletteKey === 'sakura' || scene.paletteKey === 'candy' ? '#fbcfe8' : '#fef08a';

  switch (landmark) {
    case 'castle':
    case 'ice_castle': {
      const wallCol = lerpHex(scene.farHill, '#ffffff', 0.45);
      const wallShade = lerpHex(scene.midHill, '#312e81', 0.18);
      // Shaded castle keep & side towers
      rRect(ctx, bx + 88, GROUND_Y - 92, 80, 94, 6);
      ctx.fillStyle = wallCol;
      ctx.fill();
      ctx.fillStyle = wallShade;
      ctx.fillRect(bx + 148, GROUND_Y - 92, 20, 94);

      [[76, 118, 24], [116, 138, 26], [158, 118, 24]].forEach(([dx, th, tw]) => {
        rRect(ctx, bx + dx, GROUND_Y - th, tw, th + 2, 5);
        ctx.fillStyle = wallCol;
        ctx.fill();
        ctx.fillStyle = wallShade;
        ctx.fillRect(bx + dx + tw - 7, GROUND_Y - th, 7, th + 2);
        // Fairytale pointed roof + fluttering pennant flag
        ctx.fillStyle = colAlt;
        ctx.beginPath();
        ctx.moveTo(bx + dx + tw / 2, GROUND_Y - th - 32);
        ctx.lineTo(bx + dx + tw + 6, GROUND_Y - th + 3);
        ctx.lineTo(bx + dx - 6, GROUND_Y - th + 3);
        ctx.closePath();
        ctx.fill();
        // Cute fluttering flag
        const wave = Math.sin(tick * 0.08 + dx) * 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(bx + dx + tw / 2, GROUND_Y - th - 32);
        ctx.lineTo(bx + dx + tw / 2 + 15, GROUND_Y - th - 27 + wave);
        ctx.lineTo(bx + dx + tw / 2, GROUND_Y - th - 22);
        ctx.closePath();
        ctx.fill();
      });

      // Glowing arched gate & windows
      ctx.fillStyle = '#fef08a';
      [[124, -108, 10, 15], [104, -68, 9, 13], [145, -68, 9, 13]].forEach(([wx, wy, ww, wh]) => {
        rRect(ctx, bx + wx, GROUND_Y + wy, ww, wh, 4);
        ctx.fill();
      });
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.arc(bx + 128, GROUND_Y - 22, 14, Math.PI, 0);
      ctx.lineTo(bx + 142, GROUND_Y);
      ctx.lineTo(bx + 114, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      drawStorybookTree(ctx, bx + 42, GROUND_Y, 0.85, scene.midHill, hillLight, hillDark, blossomCol);
      drawStorybookTree(ctx, bx + 225, GROUND_Y, 0.78, scene.midHill, hillLight, hillDark, blossomCol);
      break;
    }

    case 'windmill': {
      ctx.fillStyle = lerpHex(scene.farHill, '#fff7ed', 0.55);
      ctx.beginPath();
      ctx.moveTo(bx + 106, GROUND_Y - 104);
      ctx.lineTo(bx + 140, GROUND_Y - 104);
      ctx.lineTo(bx + 152, GROUND_Y);
      ctx.lineTo(bx + 94, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colAlt;
      ctx.beginPath();
      ctx.arc(bx + 123, GROUND_Y - 104, 19, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      rRect(ctx, bx + 116, GROUND_Y - 68, 14, 18, 6);
      ctx.fill();
      ctx.save();
      ctx.translate(bx + 123, GROUND_Y - 96);
      ctx.rotate(tick * 0.016);
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-1.5, 4, 3, 38);
        ctx.fillStyle = '#fffbeb';
        rRect(ctx, 2, 10, 10, 29, 3);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawStorybookTree(ctx, bx + 54, GROUND_Y, 0.75, scene.midHill, hillLight, hillDark, blossomCol);
      break;
    }

    case 'fuji_torii': {
      // Sweeping concave Fuji silhouette (graceful curves, not a rigid triangle!)
      const fGrad = ctx.createLinearGradient(0, GROUND_Y - 128, 0, GROUND_Y);
      fGrad.addColorStop(0, '#6366f1');
      fGrad.addColorStop(0.6, scene.midHill);
      fGrad.addColorStop(1, scene.farHill);
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(bx + 4, GROUND_Y);
      ctx.quadraticCurveTo(bx + 96, GROUND_Y - 52, bx + 118, GROUND_Y - 124);
      ctx.lineTo(bx + 142, GROUND_Y - 124);
      ctx.quadraticCurveTo(bx + 164, GROUND_Y - 52, bx + 256, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      // Scalloped snow cap
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx + 118, GROUND_Y - 124);
      ctx.lineTo(bx + 142, GROUND_Y - 124);
      ctx.lineTo(bx + 160, GROUND_Y - 84);
      ctx.quadraticCurveTo(bx + 146, GROUND_Y - 76, bx + 136, GROUND_Y - 86);
      ctx.quadraticCurveTo(bx + 126, GROUND_Y - 74, bx + 114, GROUND_Y - 86);
      ctx.quadraticCurveTo(bx + 104, GROUND_Y - 78, bx + 98, GROUND_Y - 84);
      ctx.closePath();
      ctx.fill();
      // Vermilion shaded Torii gate
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(bx + 216, GROUND_Y - 54, 7.5, 54);
      ctx.fillRect(bx + 254, GROUND_Y - 54, 7.5, 54);
      rRect(ctx, bx + 204, GROUND_Y - 59, 70, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + 211, GROUND_Y - 42, 56, 5.5);
      drawStorybookTree(ctx, bx + 48, GROUND_Y, 0.85, '#f472b6', '#fbcfe8', '#db2777', '#ffffff');
      break;
    }

    case 'pyramids': {
      // Two-tone sunlit vs shaded desert pyramids
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(bx + 22, GROUND_Y);
      ctx.lineTo(bx + 104, GROUND_Y - 98);
      ctx.lineTo(bx + 118, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(bx + 104, GROUND_Y - 98);
      ctx.lineTo(bx + 184, GROUND_Y);
      ctx.lineTo(bx + 118, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fcd34d';
      ctx.beginPath();
      ctx.moveTo(bx + 152, GROUND_Y);
      ctx.lineTo(bx + 222, GROUND_Y - 72);
      ctx.lineTo(bx + 232, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(bx + 222, GROUND_Y - 72);
      ctx.lineTo(bx + 292, GROUND_Y);
      ctx.lineTo(bx + 232, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'cyber_city':
    case 'book_towers':
    case 'space_dome': {
      [78, 118, 66, 134, 88].forEach((h, idx) => {
        const rx = bx + idx * 62 + 10;
        const tGrad = ctx.createLinearGradient(rx, GROUND_Y - h, rx, GROUND_Y);
        tGrad.addColorStop(0, idx % 2 === 0 ? scene.midHill : scene.farHill);
        tGrad.addColorStop(1, hillDark);
        ctx.fillStyle = tGrad;
        rRect(ctx, rx, GROUND_Y - h, 46, h + 2, 7);
        ctx.fill();
        ctx.fillStyle = idx % 2 === 0 ? '#67e8f9' : '#f472b6';
        ctx.fillRect(rx + 6, GROUND_Y - h + 4, 34, 3);
        ctx.fillStyle = '#fef08a';
        ctx.globalAlpha = 0.65;
        for (let wy = GROUND_Y - h + 16; wy < GROUND_Y - 14; wy += 16) {
          rRect(ctx, rx + 8, wy, 11, 7, 2);
          ctx.fill();
          rRect(ctx, rx + 26, wy, 11, 7, 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
      break;
    }

    case 'ferris_park': {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(bx + 140, GROUND_Y - 78, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = scene.midHill;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(bx + 112, GROUND_Y);
      ctx.lineTo(bx + 140, GROUND_Y - 78);
      ctx.lineTo(bx + 168, GROUND_Y);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = tick * 0.01 + (i * Math.PI) / 4;
        const gx = bx + 140 + Math.cos(a) * 52;
        const gy = GROUND_Y - 78 + Math.sin(a) * 52;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx + 140, GROUND_Y - 78);
        ctx.lineTo(gx, gy);
        ctx.stroke();
        ctx.fillStyle = ['#fb7185', '#fde047', '#38bdf8', '#c084fc'][i % 4];
        rRect(ctx, gx - 6.5, gy - 5, 13, 11, 4);
        ctx.fill();
      }
      break;
    }

    case 'hot_air_balloons': {
      [
        [bx + 92, 94, '#fb7185', '#fef08a'],
        [bx + 224, 72, '#38bdf8', '#f9a8d4']
      ].forEach(([hx, hy, col, stripe], i) => {
        const bob = Math.sin(tick * 0.032 + i * 2.1) * 5.5;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(hx, hy + bob, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = stripe;
        ctx.beginPath();
        ctx.ellipse(hx, hy + bob, 8.5, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.ellipse(hx - 7, hy - 8 + bob, 4.5, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(hx - 5, hy + 19 + bob);
        ctx.lineTo(hx - 4, hy + 25 + bob);
        ctx.moveTo(hx + 5, hy + 19 + bob);
        ctx.lineTo(hx + 4, hy + 25 + bob);
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        rRect(ctx, hx - 6, hy + 25 + bob, 12, 8, 2.5);
        ctx.fill();
      });
      drawStorybookTree(ctx, bx + 154, GROUND_Y, 0.85, scene.midHill, hillLight, hillDark, blossomCol);
      break;
    }

    case 'giant_mushrooms':
    case 'mushroom_houses': {
      [[bx + 86, 68, '#fb7185'], [bx + 218, 84, '#c084fc']].forEach(([mx, mh, col]) => {
        ctx.fillStyle = '#fffbeb';
        rRect(ctx, mx - 14, GROUND_Y - mh + 22, 28, mh - 20, 8);
        ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(mx, GROUND_Y - 12, 6, Math.PI, 0);
        ctx.lineTo(mx + 6, GROUND_Y);
        ctx.lineTo(mx - 6, GROUND_Y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, GROUND_Y - mh + 26, 38, 26, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(mx - 14, GROUND_Y - mh + 12, 5, 0, Math.PI * 2);
        ctx.arc(mx + 12, GROUND_Y - mh + 14, 5.5, 0, Math.PI * 2);
        ctx.arc(mx + 1, GROUND_Y - mh + 6, 3.8, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'lighthouse': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx + 122, GROUND_Y - 118);
      ctx.lineTo(bx + 146, GROUND_Y - 118);
      ctx.lineTo(bx + 158, GROUND_Y);
      ctx.lineTo(bx + 110, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + 116, GROUND_Y - 40, 36, 18);
      ctx.fillRect(bx + 120, GROUND_Y - 82, 28, 18);
      drawGlowOrb(ctx, bx + 134, GROUND_Y - 126, 32, 'rgba(254, 240, 138, 0.5)');
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(bx + 134, GROUND_Y - 126, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pine_ridge':
    case 'toy_village':
    case 'bamboo_forest':
    case 'great_tree': {
      drawStorybookTree(ctx, bx + 62, GROUND_Y, 0.92, scene.midHill, hillLight, hillDark, blossomCol);
      drawStorybookTree(ctx, bx + 148, GROUND_Y, 1.18, scene.farHill, hillLight, hillDark, '#ffffff');
      drawStorybookTree(ctx, bx + 242, GROUND_Y, 0.84, scene.midHill, hillLight, hillDark, blossomCol);
      break;
    }

    case 'bakery_houses':
    case 'ginger_houses':
    case 'lantern_town':
    case 'market_tents': {
      drawCuteCottage(ctx, bx + 86, GROUND_Y, '#fff7ed', '#f472b6', '#fb7185');
      drawStorybookTree(ctx, bx + 162, GROUND_Y, 0.9, scene.midHill, hillLight, hillDark, '#fbcfe8');
      drawCuteCottage(ctx, bx + 236, GROUND_Y, '#fef9c3', '#38bdf8', '#0284c7');
      break;
    }

    default: {
      // Sweeping illustrated storybook meadow hill + cozy fairy cottage + 3 lush shaded trees!
      const hGrad = ctx.createLinearGradient(0, GROUND_Y - 96, 0, GROUND_Y);
      hGrad.addColorStop(0, lerpHex(scene.farHill, '#ffffff', 0.14));
      hGrad.addColorStop(1, scene.midHill);
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 24, GROUND_Y);
      ctx.bezierCurveTo(bx + 42, GROUND_Y - 102, bx + 138, GROUND_Y - 96, bx + 198, GROUND_Y - 36);
      ctx.bezierCurveTo(bx + 248, GROUND_Y - 82, bx + 312, GROUND_Y - 66, bx + 356, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Sunlit grassy rim highlight cresting the hill
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx - 16, GROUND_Y - 4);
      ctx.bezierCurveTo(bx + 44, GROUND_Y - 100, bx + 138, GROUND_Y - 94, bx + 198, GROUND_Y - 35);
      ctx.stroke();

      // Cozy storybook cottage nestled on the meadow + lush multi-puff trees
      drawStorybookTree(ctx, bx + 54, GROUND_Y - 18, 0.88, scene.midHill, hillLight, hillDark, blossomCol);
      drawCuteCottage(ctx, bx + 148, GROUND_Y - 10, '#fffdf5', colAlt, '#f59e0b');
      drawStorybookTree(ctx, bx + 236, GROUND_Y - 12, 1.02, scene.farHill, hillLight, hillDark, '#fda4af');
      drawStorybookTree(ctx, bx + 292, GROUND_Y - 6, 0.72, scene.midHill, hillLight, hillDark, blossomCol);
    }
  }
}

function drawRoadsideProps(ctx, scene, scrollPx, viewW = CANVAS_W) {
  // Rich illustrated multi-petal flowers, spotted fairy mushrooms, lanterns & plush bushes behind track edge
  const step = 152;
  const off = (scrollPx * 0.85) % step;
  for (let x = -off - step; x < viewW + step; x += step) {
    const idx = Math.abs(Math.round((x + off) / step));

    // Plush rounded clover bush cushion with bright highlight
    ctx.fillStyle = scene.turfShade;
    ctx.beginPath();
    ctx.arc(x + 92, GROUND_Y - 2, 12, Math.PI, 0);
    ctx.arc(x + 106, GROUND_Y - 3, 15, Math.PI, 0);
    ctx.arc(x + 120, GROUND_Y - 2, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = scene.turfTop;
    ctx.beginPath();
    ctx.arc(x + 94, GROUND_Y - 5, 9, Math.PI, 0);
    ctx.arc(x + 106, GROUND_Y - 7, 11.5, Math.PI, 0);
    ctx.fill();

    if (scene.propType === 'lollipops') {
      ctx.fillStyle = '#ffffff';
      rRect(ctx, x + 28, GROUND_Y - 28, 4, 26, 2);
      ctx.fill();
      ctx.fillStyle = idx % 2 === 0 ? '#f472b6' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + 30, GROUND_Y - 30, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 30, GROUND_Y - 30, 5.2, 0, Math.PI * 1.4);
      ctx.stroke();
    } else if (scene.propType === 'lanterns' || scene.propType === 'lamps') {
      ctx.fillStyle = '#334155';
      rRect(ctx, x + 28, GROUND_Y - 32, 4, 30, 2);
      ctx.fill();
      drawGlowOrb(ctx, x + 30, GROUND_Y - 35, 16, 'rgba(254, 240, 138, 0.42)');
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + 30, GROUND_Y - 35, 6.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (idx % 3 === 1) {
      // Adorable spotted fairy mushroom!
      ctx.fillStyle = '#fffbeb';
      rRect(ctx, x + 26, GROUND_Y - 12, 9, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(x + 30.5, GROUND_Y - 11, 12, 8.5, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + 26, GROUND_Y - 15, 2.2, 0, Math.PI * 2);
      ctx.arc(x + 34, GROUND_Y - 14.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Blooming 5-petal illustrated daisy with 2 little leaves!
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + 30, GROUND_Y - 2);
      ctx.quadraticCurveTo(x + 27, GROUND_Y - 11, x + 30, GROUND_Y - 19);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(x + 25, GROUND_Y - 9, 5, 2.3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + 34, GROUND_Y - 10, 5, 2.3, 0.5, 0, Math.PI * 2);
      ctx.fill();

      const petalCol = idx % 2 === 0 ? '#fb7185' : '#f472b6';
      ctx.fillStyle = petalCol;
      for (let p = 0; p < 5; p += 1) {
        const ang = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(x + 30 + Math.cos(ang) * 4.5, GROUND_Y - 20 + Math.sin(ang) * 4.5, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + 30, GROUND_Y - 20, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Draws the 100% SOLID, OPAQUE, ULTRA-CUTE 3D-BEVELED Storybook Running Track!
 * Features sculpted 3D grass overhang with soft cast shadow, beveled rounded bricks,
 * twinkling underground crystals on tall screens, checkered racing curb, and candy 100m signposts!
 */
export function drawSolidCuteTrack(ctx, scene, scrollPx, dist, nextGateDist, tick, viewW = CANVAS_W, padBottom = 0) {
  const trackH = CANVAS_H - GROUND_Y;
  const totalTrackH = trackH + Math.max(0, padBottom);

  // Layer 1: 100% SOLID opaque rich gradient cliff & soil cutaway extending cleanly to bottom & right edges
  const earthGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + totalTrackH);
  earthGrad.addColorStop(0, scene.roadMain);
  earthGrad.addColorStop(0.45, scene.roadDeep);
  earthGrad.addColorStop(1, lerpHex(scene.roadDeep, '#140e29', 0.48));
  ctx.fillStyle = earthGrad;
  ctx.fillRect(0, GROUND_Y, viewW, totalTrackH);

  // Layer 2: Sculpted 3D Beveled Masonry / Candy Brick Tiles on Upper Road Deck
  const brickW = 64;
  const brickOff = scrollPx % brickW;
  for (let bx = -brickOff - brickW; bx < viewW + brickW; bx += brickW) {
    // Upper stone tile with warm sunlit top bevel & dark bottom crease
    rRect(ctx, bx + 4, GROUND_Y + 18, brickW - 8, 22, 7);
    ctx.fillStyle = lerpHex(scene.roadMain, '#ffffff', 0.08);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    rRect(ctx, bx + 8, GROUND_Y + 20, brickW - 16, 4, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 10, 30, 0.22)';
    rRect(ctx, bx + 6, GROUND_Y + 37, brickW - 12, 3, 1.5);
    ctx.fill();

    // Staggered lower stone block
    const lx = bx + brickW * 0.5;
    rRect(ctx, lx + 4, GROUND_Y + 44, brickW - 8, 16, 6);
    ctx.fillStyle = 'rgba(15, 10, 30, 0.16)';
    ctx.fill();
  }

  // Layer 2b: Super-Cute Illustrated Underground Cutaway (layered strata + sparkling pastel gems on fullscreen/mobile!)
  if (padBottom > 10) {
    // Soft wavy subterranean dividing ridge
    ctx.fillStyle = 'rgba(10, 6, 26, 0.24)';
    ctx.fillRect(0, CANVAS_H + 2, viewW, 6);
    const strataStep = 148;
    const strataOff = (scrollPx * 0.92) % strataStep;
    for (let sx = -strataOff - strataStep; sx < viewW + strataStep; sx += strataStep) {
      // Rounded buried stone boulder
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      rRect(ctx, sx + 18, CANVAS_H + 16, 36, 14, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      rRect(ctx, sx + 22, CANVAS_H + 18, 18, 4, 2);
      ctx.fill();

      // Glowing pastel crystal gem cluster!
      if (padBottom > 34) {
        const gx = sx + 96;
        const gy = CANVAS_H + 34;
        ctx.fillStyle = scene.accent;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 11);
        ctx.lineTo(gx + 7, gy + 2);
        ctx.lineTo(gx, gy + 11);
        ctx.lineTo(gx - 7, gy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.moveTo(gx, gy - 8);
        ctx.lineTo(gx + 3, gy + 1);
        ctx.lineTo(gx - 2, gy + 1);
        ctx.closePath();
        ctx.fill();
      }
      if (padBottom > 72) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        drawSparkle(ctx, sx + 54, CANVAS_H + 66, 6, 'rgba(254, 240, 138, 0.42)');
      }
    }
  }

  // Layer 3: Glossy Checkered Racing Curb Blocks
  const curbW = 32;
  const curbOff = scrollPx % (curbW * 2);
  for (let gx = -curbOff - curbW * 2; gx < viewW + curbW * 2; gx += curbW) {
    const idx = Math.floor((gx + curbOff) / curbW);
    ctx.fillStyle = Math.abs(idx) % 2 === 0 ? scene.curbA : scene.curbB;
    ctx.fillRect(gx, GROUND_Y + 10, curbW, 6.5);
  }

  // Layer 3b: Cast 3D Drop Shadow right beneath the scalloped grass overhang (huge Nintendo 3D pop!)
  ctx.fillStyle = 'rgba(14, 10, 32, 0.34)';
  ctx.fillRect(0, GROUND_Y + 9, viewW, 5);

  // Layer 4: Plush 3D Scalloped Top Turf / Candy Crust right along GROUND_Y
  ctx.fillStyle = scene.turfShade;
  ctx.fillRect(0, GROUND_Y - 1, viewW, 11);
  ctx.fillStyle = scene.turfTop;
  ctx.fillRect(0, GROUND_Y - 3, viewW, 8);

  const tuftW = 26;
  const tuftOff = scrollPx % tuftW;
  for (let tx = -tuftOff - tuftW; tx < viewW + tuftW; tx += tuftW) {
    ctx.fillStyle = scene.turfShade;
    ctx.beginPath();
    ctx.arc(tx + tuftW / 2, GROUND_Y + 6.5, 8.2, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = scene.turfTop;
    ctx.beginPath();
    ctx.arc(tx + tuftW / 2, GROUND_Y + 4.5, 7.6, 0, Math.PI);
    ctx.fill();
  }

  // Glossy crisp sunlit top highlight rim (anchors mascot's feet with razor clarity!)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillRect(0, GROUND_Y - 3, viewW, 2.2);

  // Layer 5: Crisp Glowing Racing Lane Dashes + Cute Embedded Gems
  const tile = 96;
  const off = scrollPx % tile;
  for (let rx = -off - tile; rx < viewW + tile; rx += tile) {
    ctx.fillStyle = scene.laneDash;
    rRect(ctx, rx + 14, GROUND_Y + 26, 36, 6.5, 3.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    rRect(ctx, rx + 18, GROUND_Y + 27, 20, 2, 1);
    ctx.fill();

    ctx.fillStyle = scene.accent;
    ctx.beginPath();
    ctx.arc(rx + 68, GROUND_Y + 51, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(rx + 66.8, GROUND_Y + 49.8, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom solid crisp trim bar anchoring the entire canvas stage
  ctx.fillStyle = '#141126';
  ctx.fillRect(0, CANVAS_H + Math.max(0, padBottom) - 4, viewW, 4);

  // Cute Storybook Wooden & Gold 100m Milestone Signposts
  const nextSignM = Math.ceil(Math.max(1, dist) / 100) * 100;
  for (const signM of [nextSignM - 100, nextSignM]) {
    if (signM <= 0) continue;
    const signX = DINO_X + (signM - dist) * 18;
    if (signX > -45 && signX < viewW + 45) {
      ctx.fillStyle = '#78350f';
      rRect(ctx, signX - 3, GROUND_Y - 36, 6, 36, 2);
      ctx.fill();
      rRect(ctx, signX - 26, GROUND_Y - 56, 52, 22, 8);
      ctx.fillStyle = '#fffef0';
      ctx.fill();
      ctx.strokeStyle = scene.accent;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#1e1b4b';
      ctx.font = '900 10.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`★ ${signM}m`, signX, GROUND_Y - 41.5);
    }
  }

  // Enchanted Glowing Knowledge Gate Arch (every 250m)
  const distToGate = nextGateDist - dist;
  if (distToGate > -4 && distToGate <= 50) {
    const gateX = DINO_X + 26 + distToGate * 18;
    if (gateX > -50 && gateX < viewW + 80) {
      ctx.save();
      drawGlowOrb(ctx, gateX, GROUND_Y - 62, 56, 'rgba(56, 189, 248, 0.28)');
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 30, Math.PI, 0);
      ctx.lineTo(gateX + 30, GROUND_Y);
      ctx.lineTo(gateX - 30, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 33, Math.PI, 0);
      ctx.moveTo(gateX - 33, GROUND_Y - 68);
      ctx.lineTo(gateX - 33, GROUND_Y);
      ctx.moveTo(gateX + 33, GROUND_Y - 68);
      ctx.lineTo(gateX + 33, GROUND_Y);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      rRect(ctx, gateX - 52, GROUND_Y - 129, 104, 24, 12);
      ctx.fillStyle = '#2e1065';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 10.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⛩️ CỔNG TRI THỨC', gateX, GROUND_Y - 113.5);
      drawSparkle(ctx, gateX - 44, GROUND_Y - 96, 5, '#fef08a');
      drawSparkle(ctx, gateX + 44, GROUND_Y - 84, 5, '#f9a8d4');
      ctx.restore();
    }
  }
}

/**
 * Sweeping Painterly Organic Bezier Mountain Ranges (2 depth tiers + misty valley fog — ZERO jagged triangles!)
 */
function drawFarMountainParallax(ctx, scene, scrollPx, viewW, calmMode) {
  ctx.save();

  // Tier A: Distant misty Alpine silhouette (0.055x)
  const stepFar = 420;
  const offFar = (scrollPx * 0.055) % stepFar;
  const gradFar = ctx.createLinearGradient(0, GROUND_Y - 155, 0, GROUND_Y);
  gradFar.addColorStop(0, lerpHex(scene.farHill, scene.skyMid, 0.32));
  gradFar.addColorStop(1, lerpHex(scene.skyBottom, '#ffffff', 0.25));
  ctx.globalAlpha = calmMode ? 0.78 : 0.92;
  ctx.fillStyle = gradFar;
  ctx.beginPath();
  ctx.moveTo(-stepFar, GROUND_Y);
  for (let x = -offFar - stepFar; x <= viewW + stepFar * 2; x += stepFar) {
    ctx.bezierCurveTo(x + stepFar * 0.16, GROUND_Y - 146, x + stepFar * 0.34, GROUND_Y - 148, x + stepFar * 0.52, GROUND_Y - 76);
    ctx.bezierCurveTo(x + stepFar * 0.68, GROUND_Y - 166, x + stepFar * 0.86, GROUND_Y - 158, x + stepFar, GROUND_Y - 62);
  }
  ctx.lineTo(viewW + stepFar * 2, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Tier B: Closer sculpted painterly mountain ridges with sunlit highlights (0.095x)
  const stepNear = 360;
  const offNear = (scrollPx * 0.095) % stepNear;
  const gradNear = ctx.createLinearGradient(0, GROUND_Y - 125, 0, GROUND_Y);
  gradNear.addColorStop(0, scene.midHill);
  gradNear.addColorStop(0.75, scene.farHill);
  gradNear.addColorStop(1, lerpHex(scene.farHill, scene.skyBottom, 0.25));
  ctx.globalAlpha = calmMode ? 0.86 : 0.97;
  ctx.fillStyle = gradNear;
  ctx.beginPath();
  ctx.moveTo(-stepNear, GROUND_Y);
  for (let x = -offNear - stepNear; x <= viewW + stepNear * 2; x += stepNear) {
    ctx.bezierCurveTo(x + stepNear * 0.18, GROUND_Y - 118, x + stepNear * 0.35, GROUND_Y - 114, x + stepNear * 0.54, GROUND_Y - 58);
    ctx.bezierCurveTo(x + stepNear * 0.72, GROUND_Y - 134, x + stepNear * 0.88, GROUND_Y - 124, x + stepNear, GROUND_Y - 48);
  }
  ctx.lineTo(viewW + stepNear * 2, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Crisp subtle rim-light contour along closer ridge peaks
  ctx.strokeStyle = lerpHex(scene.skyBottom, '#ffffff', 0.45);
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  for (let x = -offNear - stepNear; x <= viewW + stepNear * 2; x += stepNear) {
    if (x === -offNear - stepNear) ctx.moveTo(x, GROUND_Y - 48);
    ctx.bezierCurveTo(x + stepNear * 0.18, GROUND_Y - 118, x + stepNear * 0.35, GROUND_Y - 114, x + stepNear * 0.54, GROUND_Y - 58);
    ctx.bezierCurveTo(x + stepNear * 0.72, GROUND_Y - 134, x + stepNear * 0.88, GROUND_Y - 124, x + stepNear, GROUND_Y - 48);
  }
  ctx.stroke();

  // Soft cream snow/cloud mist caps on curved tallest crests
  if (!calmMode) {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffffff';
    for (let x = -offNear - stepNear; x <= viewW + stepNear; x += stepNear) {
      const px = x + stepNear * 0.79;
      const py = GROUND_Y - 119;
      ctx.beginPath();
      ctx.ellipse(px, py + 7, 24, 9, 0, Math.PI, 0);
      ctx.fill();
    }
  }

  // Thin valley contour separator (kept crisp — zero washed-out haze!)
  const valleyMist = ctx.createLinearGradient(0, GROUND_Y - 36, 0, GROUND_Y);
  valleyMist.addColorStop(0, 'rgba(255,255,255,0)');
  valleyMist.addColorStop(1, scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber' ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.12)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = valleyMist;
  ctx.fillRect(0, GROUND_Y - 36, viewW, 36);
  ctx.restore();
}

function drawAmbientWeatherLayer(ctx, scene, scrollPx, tick, viewW, padTop, calmMode) {
  if (calmMode) return;
  const isNight = scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber';
  const count = 14;
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const seed = i * 173 + 31;
    const wx = ((seed * 19 - scrollPx * (0.28 + (i % 3) * 0.14)) % (viewW + 80) + (viewW + 80)) % (viewW + 80) - 40;
    const baseY = -padTop + ((seed * 37 + tick * (0.42 + (i % 3) * 0.22)) % (GROUND_Y + padTop - 24));
    const wy = baseY + Math.sin(tick * 0.05 + i) * 8;
    if (isNight) {
      const pulse = 0.4 + 0.52 * Math.abs(Math.sin(tick * 0.06 + i * 1.1));
      ctx.globalAlpha = pulse;
      drawSparkle(ctx, wx, wy, i % 3 === 0 ? 5.2 : 3.4, i % 2 === 0 ? '#fef08a' : scene.accent);
    } else if (i % 4 === 0 && wy > GROUND_Y - 125) {
      // Adorable fluttering pastel mini-butterfly!
      const flap = 0.45 + 0.55 * Math.abs(Math.sin(tick * 0.22 + i));
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = i % 8 === 0 ? '#fde047' : '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(wx - 3.5, wy, 4.5, 3.2 * flap, -0.35, 0, Math.PI * 2);
      ctx.ellipse(wx + 3.5, wy, 4.5, 3.2 * flap, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.fillRect(wx - 0.6, wy - 2.5, 1.2, 5);
    } else {
      // Floating luminous sakura/sunlit blossom petals
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = i % 2 === 0 ? '#fff5f8' : '#fde68a';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 4, 2.2, tick * 0.04 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSceneryBackground(ctx, scene, scrollPx, tick, calmMode, viewW = CANVAS_W, padTop = 0, prevScene = null, blendT = 1, hellState = null, lowBudget = false) {
  const ease = prevScene && blendT < 0.995 ? smoothstep(blendT) : 1;
  const isCandyMain = scene.paletteKey === 'candy' || scene.paletteKey === 'sakura';
  const richTop = isCandyMain ? lerpHex(scene.skyTop, '#312e81', 0.42) : lerpHex(scene.skyTop, '#0f172a', 0.16);
  const activeTopCol = prevScene && ease < 1 ? lerpHex(prevScene.skyTop, richTop, ease) : richTop;

  // NOTE: Never overwrite the 50 unique dynamic scenes in Hell Mode!
  // We ALWAYS draw the full scene (sky, clouds, Bezier mountains, landmarks, weather),
  // then layer a non-destructive crisp Blood Moon / Eclipse mood overlay at the end of this function.

  // 0. Seamless upper sky extension on tall/portrait/laptop viewports (ZERO black bars!)
  if (padTop > 0) {
    const extTopGrad = getCachedSceneryGrad(ctx, `extTop_${activeTopCol}_${padTop}_${scene.paletteKey}`, () => {
      const g = ctx.createLinearGradient(0, -padTop, 0, 4);
      g.addColorStop(0, lerpHex(activeTopCol, '#1e1b4b', scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber' ? 0.16 : 0.04));
      g.addColorStop(1, activeTopCol);
      return g;
    });
    ctx.fillStyle = extTopGrad;
    ctx.fillRect(0, -padTop, viewW, padTop + 4);
    if (scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber') {
      for (let i = 0; i < 22; i += 1) {
        const sx = (i * 97 + 29) % viewW;
        const sy = -padTop + 12 + ((i * 43) % Math.max(20, padTop - 8));
        ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#ffffff';
        ctx.globalAlpha = 0.4 + 0.38 * Math.abs(Math.sin(tick * 0.04 + i));
        ctx.beginPath();
        ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // 1. Pre-baked crisp HD opaque storybook sky + celestial centerpiece with seamless ultrawide fill!
  const drawOneSky = (sc, alpha = 1) => {
    const sky = drawSkyBackdropCached(sc, calmMode);
    const isCandyLike = sc.paletteKey === 'candy' || sc.paletteKey === 'sakura';
    const topCol = isCandyLike ? lerpHex(sc.skyTop, '#312e81', 0.42) : lerpHex(sc.skyTop, '#0f172a', 0.16);
    const midCol = isCandyLike ? lerpHex(sc.skyMid, '#701a75', 0.24) : lerpHex(sc.skyMid, '#1e1b4b', 0.08);
    const botCol = isCandyLike ? lerpHex(sc.skyBottom, '#4c1d95', 0.18) : sc.skyBottom;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (viewW > CANVAS_W) {
      const extGrad = getCachedSceneryGrad(ctx, `extSky_${sc.id}_${topCol}`, () => {
        const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        g.addColorStop(0, topCol);
        g.addColorStop(0.52, midCol);
        g.addColorStop(1, botCol);
        return g;
      });
      ctx.fillStyle = extGrad;
      ctx.fillRect(CANVAS_W - 2, 0, viewW - CANVAS_W + 6, GROUND_Y + 4);
    }
    if (sky) ctx.drawImage(sky, 0, 0, CANVAS_W, GROUND_Y + 4);
    ctx.restore();
  };

  if (prevScene && ease < 1) {
    drawOneSky(prevScene, 1);
    drawOneSky(scene, ease);
  } else {
    drawOneSky(scene, 1);
  }

  // 1b. Seamless full-height celestial sunlight/moonlight halo (cached gradient, skipped under lowBudget since baked sky already glows!)
  if (!lowBudget) {
    const isDarkSky = scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber';
    const sunX = CANVAS_W - 134;
    const sunY = 68;
    const skyBloom = getCachedSceneryGrad(ctx, `skyBloom_${isDarkSky ? 'd' : 'l'}`, () => {
      const g = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 270);
      g.addColorStop(0, isDarkSky ? 'rgba(192, 132, 252, 0.24)' : 'rgba(255, 252, 224, 0.32)');
      g.addColorStop(0.55, isDarkSky ? 'rgba(99, 102, 241, 0.07)' : 'rgba(255, 248, 220, 0.09)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      return g;
    });
    ctx.fillStyle = skyBloom;
    ctx.fillRect(0, -padTop, viewW, GROUND_Y + padTop);
  }

  // 2. Two-Depth Volumetric 3-Tone Marshmallow Storybook Clouds!
  const cloudShadow = lerpHex(scene.cloudCol, scene.skyTop, 0.28);
  const farCloudStep = 410;
  const farCloudOff = (scrollPx * 0.06) % farCloudStep;
  ctx.save();
  ctx.globalAlpha = calmMode ? 0.55 : 0.72;
  for (let c = -1; c <= Math.ceil(viewW / farCloudStep) + 1; c += 1) {
    const cx = c * farCloudStep - farCloudOff + 90;
    const cy = padTop > 40 ? -padTop * 0.48 + (Math.abs(c) % 2) * 24 : 36 + (Math.abs(c) % 2) * 18;
    drawPlushCloud(ctx, cx, cy, 0.76, scene.cloudCol, cloudShadow, false);
  }

  const nearCloudStep = 340;
  const nearCloudOff = (scrollPx * 0.13) % nearCloudStep;
  ctx.globalAlpha = calmMode ? 0.84 : 0.96;
  for (let c = -1; c <= Math.ceil(viewW / nearCloudStep) + 1; c += 1) {
    const cx = c * nearCloudStep - nearCloudOff + 60;
    const cy = 62 + (Math.abs(c) % 2) * 32;
    drawPlushCloud(ctx, cx, cy, 1.0 + (Math.abs(c) % 2) * 0.12, scene.cloudCol, cloudShadow, !calmMode && Math.abs(c) % 2 === 0);
  }
  ctx.restore();

  // 3. Sweeping Organic Painterly Mountain Ranges (0.055x + 0.095x deep parallax!)
  drawFarMountainParallax(ctx, scene, scrollPx, viewW, calmMode);

  // 4. Illustrated Storybook Landmarks, Cottages & Multi-Puff Trees (0.22x parallax) with cross-fade!
  const landStep = 340;
  const landOff = (scrollPx * 0.22) % landStep;
  const drawLandmarks = (sc, alphaMult) => {
    ctx.save();
    ctx.globalAlpha = (calmMode ? 0.8 : 0.98) * alphaMult;
    for (let i = -1; i <= Math.ceil(viewW / landStep) + 1; i += 1) {
      drawLandmarkUnit(ctx, sc.landmark, i * landStep - landOff, sc, tick);
    }
    ctx.restore();
  };
  if (prevScene && ease < 1) {
    drawLandmarks(prevScene, 1 - ease);
    drawLandmarks(scene, ease);
  } else {
    drawLandmarks(scene, 1);
  }

  // 5. Continuous Silky Foreground Rolling Meadow Wave (0.44x parallax) with cached gradient!
  ctx.save();
  const waveStep = 280;
  const waveOff = (scrollPx * 0.44) % waveStep;
  const fgGrad = getCachedSceneryGrad(ctx, `fg_${scene.id}`, () => {
    const g = ctx.createLinearGradient(0, GROUND_Y - 34, 0, GROUND_Y);
    g.addColorStop(0, lerpHex(scene.turfTop, scene.turfShade, 0.35));
    g.addColorStop(1, scene.turfShade);
    return g;
  });
  ctx.globalAlpha = calmMode ? 0.65 : 0.86;
  ctx.fillStyle = fgGrad;
  ctx.beginPath();
  ctx.moveTo(-waveStep, GROUND_Y + 4);
  for (let hx = -waveOff - waveStep; hx <= viewW + waveStep * 2; hx += waveStep) {
    ctx.bezierCurveTo(hx + waveStep * 0.25, GROUND_Y - 34, hx + waveStep * 0.52, GROUND_Y - 30, hx + waveStep * 0.72, GROUND_Y - 12);
    ctx.bezierCurveTo(hx + waveStep * 0.84, GROUND_Y - 4, hx + waveStep * 0.94, GROUND_Y - 18, hx + waveStep, GROUND_Y - 10);
  }
  ctx.lineTo(viewW + waveStep * 2, GROUND_Y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. Fluttering Pastel Butterflies / Twinkling Fireflies / Blossom Petals
  drawAmbientWeatherLayer(ctx, scene, scrollPx, tick, viewW, padTop, calmMode);

  // 7. Cozy Illustrated Roadside Flowers, Spotted Mushrooms & Plush Bushes (0.85x)
  drawRoadsideProps(ctx, scene, scrollPx, viewW);

  // 8. Luminous golden fairy wind-ribbon sweep during smooth scene transition!
  if (prevScene && ease > 0.02 && ease < 0.98) {
    const sweepX = viewW * (1 - ease);
    drawGlowOrb(ctx, sweepX, GROUND_Y * 0.5, 95, 'rgba(253, 224, 71, 0.26)');
  }

  // 9. Non-destructive Atmospheric Hell / Blood Moon Enhancer (preserves 100% of ALL 50 unique worlds!)
  if (hellState?.isHellActive) {
    const isAbyss = hellState.tierId === 'abyss';
    ctx.save();
    // Subtle translucent crimson/obsidian glaze so every landmark, pyramid, castle & sky stays vibrant & crisp!
    const glaze = ctx.createLinearGradient(0, -padTop, 0, GROUND_Y);
    glaze.addColorStop(0, isAbyss ? 'rgba(46, 16, 101, 0.34)' : 'rgba(69, 10, 10, 0.30)');
    glaze.addColorStop(0.65, isAbyss ? 'rgba(88, 28, 135, 0.14)' : 'rgba(127, 29, 29, 0.14)');
    glaze.addColorStop(1, 'rgba(234, 88, 12, 0.10)');
    ctx.fillStyle = glaze;
    ctx.fillRect(0, -padTop, viewW, GROUND_Y + padTop + 4);

    // Sleek crisp Eclipse / Blood Moon crest accent (upper right, clear of landmarks!)
    const ex = Math.min(viewW - 92, CANVAS_W - 134);
    const ey = 68;
    const halo = ctx.createRadialGradient(ex, ey, 14, ex, ey, 72);
    halo.addColorStop(0, isAbyss ? 'rgba(216, 180, 254, 0.42)' : 'rgba(248, 113, 113, 0.44)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isAbyss ? 'rgba(232, 121, 249, 0.85)' : 'rgba(254, 202, 202, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ex, ey, 31, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp rising embers across full screen width (zero blur!)
    ctx.fillStyle = isAbyss ? '#e879f9' : '#fdba74';
    for (let i = 0; i < 16; i += 1) {
      const px = (i * 113 - scrollPx * 0.32 + viewW * 5) % viewW;
      const py = GROUND_Y - ((tick * 1.55 + i * 41) % Math.max(90, GROUND_Y - 12));
      ctx.globalAlpha = 0.48 + 0.4 * ((i % 3) / 2);
      ctx.beginPath();
      ctx.arc(px, py, i % 3 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
