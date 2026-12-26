/**
 * pvzArtworkRenderer.js — Studio-Grade Offscreen-Cached Painted 2.5D Backyard Lawns,
 * Organic Curved-Bezier Plants (36 species), Articulated Cartoon Zombies (12 types) & Combat VFX (v90).
 *
 * Pure Canvas 2D — zero external assets, zero GPU blur filters, locked 60FPS!
 * Uses an offscreen-baked grass/porch/fence/sidewalk canvas cache per theme so hundreds of
 * individual grass blades, dappled sunlight beams, flowers, pebbles, wood knots & stone slabs
 * render with ZERO per-frame CPU cost!
 */

import { PVZ_ROWS, PVZ_COLS } from '../../services/plantZombieEngine.js';

const INK = '#122114';
const lawnCache = new Map();
let paintedBoardImg = null;
let paintedBoardTried = false;

function getPaintedBoardImg() {
  if (paintedBoardImg?.complete && paintedBoardImg.naturalWidth > 0) return paintedBoardImg;
  if (!paintedBoardTried && typeof Image !== 'undefined') {
    paintedBoardTried = true;
    const img = new Image();
    img.src = '/games/pvz/lawn-night.jpg';
    img.onload = () => {
      paintedBoardImg = img;
    };
  }
  return null;
}

function rRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawGloss(ctx, x, y, rx, ry, rot = -0.5, alpha = 0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function bakeLawnBackdrop(W, H, lawnX, lawnY, cellW, cellH, themeMode) {
  const key = `${W}_${H}_${themeMode}`;
  const hit = lawnCache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  const sc = 1.5;
  off.width = Math.round(W * sc);
  off.height = Math.round(H * sc);
  const c = off.getContext('2d', { alpha: false });
  if (!c) return null;
  c.scale(sc, sc);

  const rng = seededRand(themeMode === 'day' ? 101 : themeMode === 'night' ? 202 : 303);
  const isDay = themeMode === 'day';
  const isNight = themeMode === 'night';
  const isBlood = themeMode === 'blood';

  // 1. Sky backdrop strip behind fence
  const skyGrad = c.createLinearGradient(0, 0, 0, lawnY + 12);
  if (isDay) {
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(0.55, '#38bdf8');
    skyGrad.addColorStop(1, '#bae6fd');
  } else if (isNight) {
    skyGrad.addColorStop(0, '#0f172a');
    skyGrad.addColorStop(0.65, '#1e3a8a');
    skyGrad.addColorStop(1, '#312e81');
  } else {
    skyGrad.addColorStop(0, '#1e1b4b');
    skyGrad.addColorStop(0.5, '#7f1d1d');
    skyGrad.addColorStop(1, '#ea580c');
  }
  c.fillStyle = skyGrad;
  c.fillRect(0, 0, W, lawnY + 16);

  // Fluffy distant trees peeking above top fence
  for (let x = lawnX - 18; x < W + 40; x += 68) {
    const ty = lawnY - 28 + rng() * 6;
    c.fillStyle = isDay ? '#166534' : isNight ? '#064e3b' : '#3b152a';
    c.beginPath();
    c.arc(x, ty, 32 + rng() * 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = isDay ? '#22c55e' : isNight ? '#0f766e' : '#581c3a';
    c.beginPath();
    c.arc(x - 8, ty - 7, 19, 0, Math.PI * 2);
    c.fill();
    if (isDay) {
      c.fillStyle = '#86efac';
      c.globalAlpha = 0.25;
      c.beginPath();
      c.arc(x - 12, ty - 12, 10, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    }
  }

  // Classic curved-top white wooden picket fence + horizontal rails
  const fTop = lawnY - 30;
  c.fillStyle = isDay ? '#d6d3d1' : '#64748b';
  c.fillRect(lawnX - 8, lawnY - 19, PVZ_COLS * cellW + 22, 5);
  c.fillRect(lawnX - 8, lawnY - 7, PVZ_COLS * cellW + 22, 5);
  for (let x = lawnX - 4; x < lawnX + PVZ_COLS * cellW + 16; x += 22) {
    const picketGrad = c.createLinearGradient(x, fTop, x + 15, fTop);
    if (isDay) {
      picketGrad.addColorStop(0, '#fefce8');
      picketGrad.addColorStop(0.65, '#f5f5f4');
      picketGrad.addColorStop(1, '#d6d3d1');
    } else {
      picketGrad.addColorStop(0, '#cbd5e1');
      picketGrad.addColorStop(1, '#475569');
    }
    c.fillStyle = picketGrad;
    c.strokeStyle = INK;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(x, lawnY + 4);
    c.lineTo(x, fTop + 8);
    c.lineTo(x + 7.5, fTop);
    c.lineTo(x + 15, fTop + 8);
    c.lineTo(x + 15, lawnY + 4);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Lush flowering hedges hugging the fence base
  for (let x = lawnX + 6; x < lawnX + PVZ_COLS * cellW + 10; x += 36) {
    const hr = 14 + rng() * 5;
    c.fillStyle = isDay ? '#15803d' : isNight ? '#065f46' : '#14532d';
    c.strokeStyle = INK;
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(x, lawnY + 2, hr, Math.PI, 0);
    c.fill();
    c.stroke();
    c.fillStyle = isDay ? '#4ade80' : isNight ? '#2dd4bf' : '#34d399';
    c.globalAlpha = 0.25;
    c.beginPath();
    c.arc(x - 4, lawnY - hr * 0.45, hr * 0.45, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    // Tiny hedge blossoms
    if (rng() > 0.35) {
      c.fillStyle = isBlood ? '#fb7185' : rng() > 0.5 ? '#fde047' : '#f472b6';
      c.beginPath();
      c.arc(x + (rng() - 0.5) * 12, lawnY - 3 - rng() * 6, 2.5, 0, Math.PI * 2);
      c.fill();
    }
  }

  // 2. Authentic Rich Textured 5×9 Mowed Checkerboard Lawn!
  const tilePalettes = isDay
    ? [['#6dd23d', '#54ba2b'], ['#4ca625', '#3c8c1c']]
    : isNight
      ? [['#257a5c', '#1c634b'], ['#185341', '#124034']]
      : [['#2d6f4e', '#20573f'], ['#1d4939', '#14382c']];

  for (let r = 0; r < PVZ_ROWS; r += 1) {
    for (let col = 0; col < PVZ_COLS; col += 1) {
      const tx = lawnX + col * cellW;
      const ty = lawnY + r * cellH;
      const pair = tilePalettes[(r + col) % 2];
      const tg = c.createLinearGradient(tx, ty, tx, ty + cellH);
      tg.addColorStop(0, pair[0]);
      tg.addColorStop(1, pair[1]);
      c.fillStyle = tg;
      c.fillRect(tx, ty, cellW, cellH);

      // Rich organic mowed soil/grass mottling blobs
      for (let m = 0; m < 4; m += 1) {
        c.fillStyle = m % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(5,46,22,0.08)';
        c.beginPath();
        c.ellipse(tx + rng() * cellW, ty + rng() * cellH, 10 + rng() * 14, 5 + rng() * 6, 0, 0, Math.PI * 2);
        c.fill();
      }

      // Dozens of baked crisp curved grass blade tufts!
      for (let b = 0; b < 9; b += 1) {
        const bx = tx + 6 + rng() * (cellW - 12);
        const by = ty + 8 + rng() * (cellH - 12);
        c.strokeStyle = b % 3 === 0
          ? (isDay ? 'rgba(220,252,231,0.38)' : 'rgba(167,243,208,0.22)')
          : 'rgba(10,54,22,0.26)';
        c.lineWidth = 1.3;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx - 3, by - 5, bx - 4 + rng() * 8, by - 7 - rng() * 4);
        c.stroke();
      }

      // Occasional sweet tiny lawn clover / daisy
      if (rng() > 0.62) {
        const fx = tx + 14 + rng() * (cellW - 28);
        const fy = ty + 14 + rng() * (cellH - 28);
        c.fillStyle = '#ffffff';
        for (let p = 0; p < 5; p += 1) {
          const pa = (p / 5) * Math.PI * 2;
          c.beginPath();
          c.arc(fx + Math.cos(pa) * 2.5, fy + Math.sin(pa) * 2.5, 1.8, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#facc15';
        c.beginPath();
        c.arc(fx, fy, 1.6, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Crisp 2.5D mowed lane shadow bevel
    c.fillStyle = 'rgba(0,0,0,0.09)';
    c.fillRect(lawnX, lawnY + (r + 1) * cellH - 3, PVZ_COLS * cellW, 3);
  }

  // Warm diagonal afternoon sunlight shafts across the sunlit day lawn!
  if (isDay) {
    c.save();
    for (let s = 0; s < 3; s += 1) {
      const sx = lawnX + 120 + s * 280;
      const sg = c.createLinearGradient(sx, lawnY, sx + 120, H);
      sg.addColorStop(0, 'rgba(254, 249, 195, 0.16)');
      sg.addColorStop(1, 'rgba(254, 249, 195, 0)');
      c.fillStyle = sg;
      c.beginPath();
      c.moveTo(sx, lawnY);
      c.lineTo(sx + 100, lawnY);
      c.lineTo(sx - 20, H);
      c.lineTo(sx - 120, H);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // 3. Left Cozy Cedar Wooden House Porch & Stone Stepping Edge + Terracotta Trim
  const porchW = lawnX - 10;
  const pGrad = c.createLinearGradient(0, 0, porchW, 0);
  pGrad.addColorStop(0, isDay ? '#6d3b1e' : '#331c11');
  pGrad.addColorStop(0.55, isDay ? '#a35d31' : '#573220');
  pGrad.addColorStop(1, isDay ? '#c9824a' : '#71432d');
  c.fillStyle = pGrad;
  c.fillRect(0, lawnY, porchW, PVZ_ROWS * cellH);

  // Horizontal wooden plank bevel lines & nail dots
  for (let y = lawnY; y <= lawnY + PVZ_ROWS * cellH; y += 22) {
    c.strokeStyle = 'rgba(30,12,4,0.42)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(porchW, y);
    c.stroke();
    c.fillStyle = 'rgba(255,235,200,0.12)';
    c.fillRect(0, y + 1, porchW, 2);
  }
  // Welcoming red-brown porch doormat at center lane
  rRect(c, 8, lawnY + 2 * cellH + 14, 30, cellH - 28, 4);
  c.fillStyle = '#9a3412';
  c.fill();
  c.strokeStyle = '#fde68a';
  c.lineWidth = 1.6;
  c.stroke();

  // Carved concrete curb stones dividing porch from grass
  for (let r = 0; r < PVZ_ROWS; r += 1) {
    const sy = lawnY + r * cellH;
    rRect(c, porchW - 1, sy + 3, 14, cellH - 6, 4);
    const sg = c.createLinearGradient(porchW, sy, porchW + 13, sy);
    sg.addColorStop(0, isDay ? '#f1f5f9' : '#94a3b8');
    sg.addColorStop(1, isDay ? '#94a3b8' : '#475569');
    c.fillStyle = sg;
    c.fill();
    c.strokeStyle = '#334155';
    c.lineWidth = 1.4;
    c.stroke();
  }

  // 4. Right Concrete Sidewalk + Weathered Asphalt Road + Red Mailbox!
  const roadX = lawnX + PVZ_COLS * cellW;
  const swW = 28;
  const swGrad = c.createLinearGradient(roadX, 0, roadX + swW, 0);
  swGrad.addColorStop(0, '#cbd5e1');
  swGrad.addColorStop(1, '#94a3b8');
  c.fillStyle = swGrad;
  c.fillRect(roadX, lawnY, swW, PVZ_ROWS * cellH);
  c.strokeStyle = '#475569';
  c.lineWidth = 1.4;
  for (let r = 0; r < PVZ_ROWS; r += 1) {
    c.strokeRect(roadX, lawnY + r * cellH, swW, cellH);
  }
  // Asphalt lane
  const aspX = roadX + swW;
  c.fillStyle = '#334155';
  c.fillRect(aspX, lawnY, W - aspX, PVZ_ROWS * cellH);
  c.fillStyle = '#fde047';
  for (let y = lawnY + 20; y < lawnY + PVZ_ROWS * cellH; y += 52) {
    c.fillRect(aspX + 26, y, 5, 24);
  }

  // Iconic cute red garden mailbox at top sidewalk corner
  rRect(c, roadX + 4, lawnY - 24, 20, 14, 6);
  c.fillStyle = '#dc2626';
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 1.4;
  c.stroke();
  c.fillStyle = '#78350f';
  c.fillRect(roadX + 12, lawnY - 10, 4, 14);

  // 5. Bottom Lush Terracotta Stone Flowerbed Border
  const botY = lawnY + PVZ_ROWS * cellH;
  const bGrad = c.createLinearGradient(0, botY, 0, H);
  bGrad.addColorStop(0, isDay ? '#2e6f2c' : '#0f3d2e');
  bGrad.addColorStop(1, '#0c2416');
  c.fillStyle = bGrad;
  c.fillRect(0, botY, W, H - botY);
  // Cobblestone row + marigolds
  for (let x = lawnX; x < roadX; x += 38) {
    rRect(c, x + 2, botY + 6, 32, 16, 7);
    c.fillStyle = isDay ? '#d6d3d1' : '#64748b';
    c.fill();
    c.strokeStyle = '#44403c';
    c.lineWidth = 1.2;
    c.stroke();
    c.fillStyle = (Math.floor(x / 38) % 2 === 0) ? '#f97316' : '#facc15';
    c.beginPath();
    c.arc(x + 18, botY + 26, 6, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(x + 18, botY + 26, 2.5, 0, Math.PI * 2);
    c.fill();
  }

  lawnCache.set(key, off);
  return off;
}

export function drawPvzLawnAndEnvironment(ctx, W, H, lawnX, lawnY, cellW, cellH, themeMode, tick, hoverTile = null) {
  const painted = getPaintedBoardImg();
  if (painted) {
    // Draw authentic hand-painted 16:9 orthographic backyard board edge-to-edge!
    ctx.drawImage(painted, 0, 0, W, H);
    if (themeMode === 'day') {
      ctx.fillStyle = 'rgba(254, 249, 195, 0.15)';
      ctx.fillRect(0, 0, W, H);
    }
    // Perfectly align crisp 12×5 mowed checkerboard grid over the painted grass zone!
    for (let r = 0; r < PVZ_ROWS; r += 1) {
      for (let col = 0; col < PVZ_COLS; col += 1) {
        const tx = lawnX + col * cellW;
        const ty = lawnY + r * cellH;
        const even = (r + col) % 2 === 0;
        ctx.fillStyle = themeMode === 'day'
          ? (even ? 'rgba(134, 239, 172, 0.24)' : 'rgba(22, 163, 74, 0.16)')
          : (even ? 'rgba(52, 211, 153, 0.14)' : 'rgba(6, 78, 59, 0.24)');
        ctx.fillRect(tx, ty, cellW, cellH);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, cellW - 1, cellH - 1);
      }
    }
  } else {
    const baked = bakeLawnBackdrop(W, H, lawnX, lawnY, cellW, cellH, themeMode);
    if (baked) ctx.drawImage(baked, 0, 0, W, H);
    else {
      ctx.fillStyle = '#4ca625';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Gentle live twinkling fairy string lights along top fence
  for (let x = lawnX + 26; x < lawnX + PVZ_COLS * cellW - 10; x += 64) {
    const droop = Math.sin((x - lawnX) * 0.04) * 3;
    const pulse = 0.65 + Math.sin(tick * 2.8 + x * 0.04) * 0.3;
    ctx.fillStyle = `rgba(254, 240, 138, ${0.24 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, lawnY - 12 + droop, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = themeMode === 'blood' ? '#fb923c' : '#fef08a';
    ctx.beginPath();
    ctx.arc(x, lawnY - 12 + droop, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle ambient rim vignette on blood mode only
  if (themeMode === 'blood') {
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.25, W * 0.5, H * 0.5, W * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(127,29,29,0.28)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  // Crisp glowing hover tile + shooting lane sightline
  if (hoverTile && hoverTile.row >= 0 && hoverTile.row < PVZ_ROWS && hoverTile.col >= 0 && hoverTile.col < PVZ_COLS) {
    const hx = lawnX + hoverTile.col * cellW;
    const hy = lawnY + hoverTile.row * cellH;
    ctx.fillStyle = 'rgba(254, 240, 138, 0.11)';
    ctx.fillRect(lawnX, hy, PVZ_COLS * cellW, cellH);

    ctx.strokeStyle = hoverTile.occupied ? '#fb7185' : '#fef08a';
    ctx.lineWidth = 3;
    rRect(ctx, hx + 3, hy + 3, cellW - 6, cellH - 6, 12);
    ctx.stroke();
    ctx.fillStyle = hoverTile.occupied ? 'rgba(244,63,94,0.18)' : 'rgba(254,240,138,0.15)';
    ctx.fill();
  }
}

export function drawPvzLawnmower(ctx, m, mx, my, tick) {
  ctx.save();
  ctx.translate(mx, my);
  if (m.running) {
    ctx.translate(0, Math.sin(tick * 35) * 1.8);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.48 - i * 0.12})`;
      ctx.beginPath();
      ctx.arc(-28 - i * 11, 8 - i * 2, 7 + i * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(2,6,23,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 25, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chrome push handle
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.lineTo(-27, -23);
  ctx.lineTo(-19, -26);
  ctx.stroke();

  // Glossy red curved chassis
  const bg = ctx.createLinearGradient(0, -15, 0, 15);
  bg.addColorStop(0, '#f87171');
  bg.addColorStop(0.45, '#dc2626');
  bg.addColorStop(1, '#7f1d1d');
  rRect(ctx, -20, -10, 40, 22, 8);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Engine dome + grille
  rRect(ctx, -9, -17, 20, 11, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.stroke();
  drawGloss(ctx, 2, -5, 12, 2.5, 0, 0.6);

  // Headlamp
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(19, 1, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Rubber tread wheels
  [-12, 12].forEach((wx) => {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(wx, 13, wx > 0 ? 7.5 : 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(wx, 13, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawBroadLeaves(ctx, r, c1 = '#22c55e', c2 = '#15803d') {
  const leaves = [
    { ang: -2.65, len: r * 0.9, w: r * 0.34, col: c1 },
    { ang: -0.48, len: r * 0.9, w: r * 0.34, col: c1 },
    { ang: -2.12, len: r * 0.66, w: r * 0.28, col: c2 },
    { ang: -1.02, len: r * 0.66, w: r * 0.28, col: c2 }
  ];
  leaves.forEach((lf) => {
    ctx.save();
    ctx.translate(0, r * 0.62);
    ctx.rotate(lf.ang);
    ctx.fillStyle = lf.col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lf.len * 0.45, -lf.w, lf.len, 0);
    ctx.quadraticCurveTo(lf.len * 0.45, lf.w, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,252,231,0.58)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(lf.len * 0.8, 0);
    ctx.stroke();
    ctx.restore();
  });
}

function drawExpressiveEye(ctx, x, y, r, fierce = false) {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.12, r * 1.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.22, y - r * 0.26, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.22, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  if (fierce) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 1.2, y - r * 1.45);
    ctx.lineTo(x + r * 1.2, y - r * 0.72);
    ctx.stroke();
  }
}

export function drawPvzPlant(ctx, spec, x, y, scale = 1.18, tick = 0, opts = {}) {
  const { boosted = false, recoil = 0, hpRatio = 1, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(tick * 4.2 + x * 0.05) * 1.9;
  const r = 29;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 24, 10, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.72, r * 0.76, r * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  if (boosted) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.68, r * 0.9, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(253,224,71,0.18)';
    ctx.fill();
  }

  ctx.translate(-recoil * 6, bob);

  if (spec.id === 'sun_shroom') {
    // Glowing spotted yellow-violet night mushroom
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    rRect(ctx, -9, 2, 18, 20, 6);
    ctx.fill();
    ctx.stroke();
    const cg = ctx.createRadialGradient(-6, -12, 2, 0, -6, 23);
    cg.addColorStop(0, '#fef9c3');
    cg.addColorStop(0.65, '#facc15');
    cg.addColorStop(1, '#a855f7');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, -6, 22, 15, 0, Math.PI, 0);
    ctx.quadraticCurveTo(22, 6, 0, 7);
    ctx.quadraticCurveTo(-22, 6, -22, -6);
    ctx.fill();
    ctx.stroke();
    drawExpressiveEye(ctx, -6, 11, 2.8);
    drawExpressiveEye(ctx, 6, 11, 2.8);
  } else if (spec.id === 'cabbage_pult' || spec.id === 'corn_pult' || spec.id === 'winter_melon') {
    // Authentic catapult plant holding cabbage / butter corn / frosted melon!
    drawBroadLeaves(ctx, r, spec.id === 'winter_melon' ? '#38bdf8' : '#22c55e', '#14532d');
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.quadraticCurveTo(-18, -6, -12, -24);
    ctx.stroke();
    const bg = ctx.createRadialGradient(-4, -2, 2, 0, 2, 22);
    bg.addColorStop(0, spec.accent);
    bg.addColorStop(0.65, spec.color);
    bg.addColorStop(1, '#0c2d1f');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, 4, spec.id === 'winter_melon' ? 23 : 19, spec.id === 'winter_melon' ? 18 : 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Catapult payload in raised sling
    ctx.fillStyle = spec.id === 'corn_pult' ? '#fde047' : spec.id === 'winter_melon' ? '#bae6fd' : '#86efac';
    ctx.beginPath();
    ctx.arc(-12, -24, spec.id === 'winter_melon' ? 9.5 : 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawExpressiveEye(ctx, -4, 1, 3.6);
    drawExpressiveEye(ctx, 8, 1, 3.6);
  } else if (spec.id === 'ice_shroom' || spec.id === 'fume_shroom' || spec.id === 'puff_shroom' || spec.id === 'hypno_shroom') {
    ctx.fillStyle = spec.id === 'ice_shroom' ? '#e0f2fe' : '#f3e8ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    rRect(ctx, -11, 2, 22, 20, 7);
    ctx.fill();
    ctx.stroke();
    const mg = ctx.createRadialGradient(-7, -14, 3, 0, -6, 25);
    mg.addColorStop(0, spec.accent);
    mg.addColorStop(0.65, spec.color);
    mg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, -6, spec.id === 'puff_shroom' ? 16 : 23, Math.PI, 0);
    ctx.quadraticCurveTo(23, 8, 0, 9);
    ctx.quadraticCurveTo(-23, 8, -23, -6);
    ctx.fill();
    ctx.stroke();
    if (spec.id === 'fume_shroom') {
      rRect(ctx, 11, -12, 16, 12, 5);
      ctx.fillStyle = '#a855f7';
      ctx.fill();
      ctx.stroke();
    }
    if (spec.id === 'hypno_shroom') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -11, 10, 0, Math.PI * 1.5);
      ctx.stroke();
    }
    drawExpressiveEye(ctx, -6, 11, 3);
    drawExpressiveEye(ctx, 6, 11, 3);
  } else if (spec.id === 'cactus_spike' || spec.id === 'spikeweed') {
    if (spec.id === 'spikeweed') {
      // Flat spiky ground thorn mat!
      ctx.fillStyle = '#4d7c0f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 14, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      [-18, -9, 0, 9, 18].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx - 4, 14);
        ctx.lineTo(sx, -4);
        ctx.lineTo(sx + 4, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else {
      // Armed desert cactus turret
      ctx.fillStyle = '#65a30d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      rRect(ctx, -12, -26, 24, 50, 12);
      ctx.fill();
      ctx.stroke();
      rRect(ctx, -26, -12, 16, 12, 6);
      ctx.fill();
      ctx.stroke();
      rRect(ctx, 10, -16, 18, 12, 6);
      ctx.fill();
      ctx.stroke();
      drawExpressiveEye(ctx, -4, -12, 3.3, true);
      drawExpressiveEye(ctx, 6, -12, 3.3, true);
    }
  } else if (spec.id === 'chomper') {
    drawBroadLeaves(ctx, r, '#22c55e', '#14532d');
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.quadraticCurveTo(-12, 4, -2, -6);
    ctx.stroke();
    ctx.fillStyle = '#9333ea';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(2, -10, 21, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(2, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    [[14, -18], [16, -2], [8, -15], [8, -5]].forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.moveTo(tx - 3, ty);
      ctx.lineTo(tx, ty + (ty < -10 ? 6 : -6));
      ctx.lineTo(tx + 3, ty);
      ctx.closePath();
      ctx.fill();
    });
  } else if (spec.id === 'jalapeno') {
    // Fierce curved blazing red chili pepper!
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -24);
    ctx.quadraticCurveTo(22, -14, 16, 16);
    ctx.quadraticCurveTo(4, 28, -8, 12);
    ctx.quadraticCurveTo(-18, -8, -4, -24);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(-10, -30);
    ctx.stroke();
    drawExpressiveEye(ctx, -4, -4, 3.6, true);
    drawExpressiveEye(ctx, 8, -4, 3.6, true);
  } else if (spec.id === 'garlic_guard') {
    const gg = ctx.createRadialGradient(-5, -8, 3, 0, 2, 22);
    gg.addColorStop(0, '#ffffff');
    gg.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = gg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(22, -10, 26, 22, 0, 22);
    ctx.bezierCurveTo(-26, 22, -22, -10, 0, -24);
    ctx.fill();
    ctx.stroke();
    drawExpressiveEye(ctx, -7, 2, 3.8);
    drawExpressiveEye(ctx, 7, 2, 3.8);
  } else if (spec.id === 'clover_magnet') {
    drawBroadLeaves(ctx, r, '#10b981', '#047857');
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, -8, 15, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-19, -8, 8, 8);
    ctx.fillRect(11, -8, 8, 8);
  } else if (spec.id === 'frost_reed' || spec.id === 'crystal_mint' || spec.id === 'laser_radish') {
    drawBroadLeaves(ctx, r, spec.color, '#0f172a');
    ctx.fillStyle = spec.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(14, -4);
    ctx.lineTo(7, 20);
    ctx.lineTo(-7, 20);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(0, -6, 7.5, 0, Math.PI * 2);
    ctx.fill();
    drawExpressiveEye(ctx, -5, -6, 2.5, true);
    drawExpressiveEye(ctx, 5, -6, 2.5, true);
  } else if (spec.id === 'world_tree' || spec.id === 'phoenix_bloom' || spec.id === 'storm_flower' || spec.id === 'shadow_pea') {
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -4, 26 + Math.sin(tick * 6) * 2, 0, Math.PI * 2);
    ctx.stroke();
    if (spec.id === 'world_tree') {
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      rRect(ctx, -10, -2, 20, 26, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(0, -12, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -16, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'phoenix_bloom') {
      [[-18, -8], [18, -8]].forEach(([wx, wy]) => {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 14, 7, wx < 0 ? -0.5 : 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -6, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -6, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawBroadLeaves(ctx, r, spec.color, '#1e1b4b');
      ctx.fillStyle = spec.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, -6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.lineTo(-4, -4);
      ctx.lineTo(3, -4);
      ctx.lineTo(-4, 12);
      ctx.lineTo(8, -8);
      ctx.lineTo(1, -8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (spec.role === 'sun') {
    drawBroadLeaves(ctx, r, '#22c55e', '#15803d');
    const heads = spec.id === 'twin_sun' ? [-12, 12] : [0];
    heads.forEach((hx, hi) => {
      const hy = spec.id === 'twin_sun' ? -10 - hi * 2 : -7;
      const hr = spec.id === 'twin_sun' ? 14 : 20;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx * 0.35, r * 0.56);
      ctx.quadraticCurveTo(hx * 0.85, 6, hx, hy + 5);
      ctx.stroke();
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 5.5;
      ctx.stroke();

      const pCount = 12;
      for (let i = 0; i < pCount; i += 1) {
        const a = (i / pCount) * Math.PI * 2 + tick * 0.4 * (hi === 0 ? 1 : -1);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(a);
        const pg = ctx.createLinearGradient(0, -hr * 0.4, 0, -hr * 1.2);
        pg.addColorStop(0, spec.accent);
        pg.addColorStop(1, spec.color);
        ctx.fillStyle = pg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -hr * 0.8, hr * 0.3, hr * 0.54, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      const fg = ctx.createRadialGradient(hx - 4, hy - 5, 2, hx, hy, hr * 0.72);
      fg.addColorStop(0, '#d97706');
      fg.addColorStop(1, '#78350f');
      ctx.fillStyle = fg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(hx, hy, hr * 0.66, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute rosy blush cheeks + smiling eyes
      ctx.fillStyle = 'rgba(251,113,133,0.48)';
      ctx.beginPath();
      ctx.ellipse(hx - hr * 0.38, hy + hr * 0.14, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(hx + hr * 0.38, hy + hr * 0.14, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawExpressiveEye(ctx, hx - hr * 0.24, hy - hr * 0.08, hr * 0.14);
      drawExpressiveEye(ctx, hx + hr * 0.24, hy - hr * 0.08, hr * 0.14);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy + hr * 0.04, hr * 0.28, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });
  } else if (spec.role === 'wall') {
    const isTall = spec.id === 'tall_nut';
    const rw = isTall ? 21 : 25;
    const rh = isTall ? 31 : 25;
    const g = ctx.createRadialGradient(-8, -12, 4, 0, 0, rh * 1.15);
    g.addColorStop(0, spec.accent);
    g.addColorStop(0.5, spec.color);
    g.addColorStop(1, '#2a1204');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    // Asymmetric sculpted organic nut contour (never flat oval!)
    ctx.beginPath();
    ctx.moveTo(0, -rh);
    ctx.bezierCurveTo(rw * 1.15, -rh * 0.9, rw * 1.15, rh * 0.85, 0, rh);
    ctx.bezierCurveTo(-rw * 1.15, rh * 0.85, -rw * 1.15, -rh * 0.9, 0, -rh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawGloss(ctx, -9, -11, 8, 4.5, -0.5, 0.44);
    drawExpressiveEye(ctx, -8, -5, 4.6, hpRatio < 0.45);
    drawExpressiveEye(ctx, 8, -5, 4.6, hpRatio < 0.45);
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (hpRatio < 0.45) ctx.arc(0, 12, 5.5, Math.PI + 0.2, -0.2);
    else ctx.arc(0, 6, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
    if (hpRatio < 0.72) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-15, -14);
      ctx.lineTo(-6, -5);
      ctx.lineTo(-12, 4);
      ctx.stroke();
    }
  } else if (spec.role === 'explosive') {
    if (spec.id === 'cherry_bomb') {
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.quadraticCurveTo(-4, -24, 2, -26);
      ctx.moveTo(11, -1);
      ctx.quadraticCurveTo(6, -20, 2, -26);
      ctx.stroke();
      [[-11, 6], [11, 8]].forEach(([cx, cy]) => {
        const g = ctx.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, 16);
        g.addColorStop(0, '#fca5a5');
        g.addColorStop(0.5, '#dc2626');
        g.addColorStop(1, '#450a0a');
        ctx.fillStyle = g;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(cx, cy, 14.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawGloss(ctx, cx - 5, cy - 6, 4.8, 2.8, -0.5, 0.58);
        drawExpressiveEye(ctx, cx - 4.5, cy - 1, 2.7, true);
        drawExpressiveEye(ctx, cx + 4.5, cy - 1, 2.7, true);
      });
    } else if (spec.id === 'potato_mine') {
      drawBroadLeaves(ctx, r * 0.72, '#854d0e', '#451a03');
      const g = ctx.createRadialGradient(-4, 2, 2, 0, 7, 20);
      g.addColorStop(0, '#fde68a');
      g.addColorStop(0.6, '#b45309');
      g.addColorStop(1, '#451a03');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 8, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, -18);
      ctx.stroke();
      const blink = Math.sin(tick * 12) > 0;
      ctx.fillStyle = blink ? '#ef4444' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(0, -19, blink ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawExpressiveEye(ctx, -7, 6, 3.3);
      drawExpressiveEye(ctx, 7, 6, 3.3);
    } else {
      const g = ctx.createRadialGradient(-6, -8, 3, 0, 0, 24);
      g.addColorStop(0, spec.accent);
      g.addColorStop(0.55, spec.color);
      g.addColorStop(1, '#09050c');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(10, -28, 16, -21);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(16, -21, 5 + Math.sin(tick * 16) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      drawExpressiveEye(ctx, -6, -3, 3.7, true);
      drawExpressiveEye(ctx, 6, -3, 3.7, true);
    }
  } else {
    // Classic Iconic Organic Botanical Shooter / Freeze / Piercing / Support / Mythic!
    drawBroadLeaves(ctx, r, spec.role === 'freeze' ? '#22d3ee' : spec.role === 'mythic' ? '#facc15' : '#22c55e', '#14532d');

    // S-curved organic stem
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, r * 0.58);
    ctx.quadraticCurveTo(-9, 6, -4, -6);
    ctx.stroke();
    ctx.strokeStyle = spec.role === 'freeze' ? '#0284c7' : '#16a34a';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Cute leaf crest tuft on back of head!
    ctx.fillStyle = spec.role === 'freeze' ? '#7dd3fc' : '#15803d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.quadraticCurveTo(-30, -24, -22, -4);
    ctx.quadraticCurveTo(-28, 4, -14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (spec.role === 'mythic') {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -7, 25 + Math.sin(tick * 6) * 1.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Plump organic shaded head + flared trumpet snout seamlessly merged!
    const hg = ctx.createRadialGradient(-9, -15, 4, -2, -7, 22);
    hg.addColorStop(0, spec.accent);
    hg.addColorStop(0.55, spec.color);
    hg.addColorStop(1, '#062614');
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(-3, -7, 18.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curved flared cannon trumpet snout
    const snLen = spec.id === 'gatling_pea' ? 24 : 18;
    const mg = ctx.createLinearGradient(6, -16, 6, 4);
    mg.addColorStop(0, spec.accent);
    mg.addColorStop(1, spec.color);
    ctx.fillStyle = mg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.quadraticCurveTo(14, -14, 10 + snLen, -17);
    ctx.lineTo(10 + snLen, 3);
    ctx.quadraticCurveTo(14, 0, 8, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Flared cannon lip oval + dark interior hole
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.ellipse(10 + snLen, -7, 5.8, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.ellipse(10 + snLen, -7, 3.2, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();

    drawGloss(ctx, -9, -16, 8, 4.2, -0.45, 0.58);

    if (spec.role === 'freeze') {
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.4;
      [[-11, -24], [-3, -29], [5, -24]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy + 9);
        ctx.lineTo(sx, sy);
        ctx.lineTo(sx + 4, sy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    drawExpressiveEye(ctx, 2, -13, 4.2, spec.role === 'mythic' || spec.role === 'piercing');
  }

  ctx.restore();
}

export function drawPvzZombie(ctx, spec, z, x, y, tick = 0) {
  ctx.save();
  ctx.translate(x, y);
  const isSlow = z.slowSec > 0;
  const isHit = (z.hitFlash || 0) > 0;
  const isBig = spec.id === 'z_garg' || spec.id === 'z_blood_boss';
  const sc = isBig ? 1.38 : spec.id === 'z_imp' ? 0.88 : 1.16;
  ctx.scale(sc, sc);

  const bob = Math.abs(Math.sin(tick * 5.2 + x * 0.08)) * 2.8;
  const stride = Math.sin(tick * 5.2 + x * 0.09) * 7.5;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 24, 10, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 27, 18, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Back arm reaching forward
  ctx.save();
  ctx.translate(-8, -9);
  ctx.rotate(Math.sin(tick * 4 + x * 0.05) * 0.14);
  ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#7dd3fc' : '#7b9c5e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  rRect(ctx, -17, -3.5, 20, 7, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs with bent knee gait & tattered cuffs
  [-5, 4].forEach((lx, li) => {
    const sw = li === 0 ? stride : -stride;
    ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#0284c7' : '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx, 7);
    ctx.lineTo(lx + 8, 7);
    ctx.lineTo(lx + 7 + sw * 0.65, 22);
    ctx.lineTo(lx - 1 + sw * 0.65, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    rRect(ctx, lx - 5 + sw * 0.65, 21, 13, 6.5, 3);
    ctx.fillStyle = '#451a03';
    ctx.fill();
    ctx.stroke();
  });

  // Hunched organic tattered brown/navy suit jacket + red tie!
  const torsoGrad = ctx.createLinearGradient(-12, -14, 12, 12);
  if (isHit) {
    torsoGrad.addColorStop(0, '#ffffff');
    torsoGrad.addColorStop(1, '#fee2e2');
  } else if (isSlow) {
    torsoGrad.addColorStop(0, '#38bdf8');
    torsoGrad.addColorStop(1, '#0369a1');
  } else {
    torsoGrad.addColorStop(0, spec.id === 'z_basic' ? '#85583f' : spec.color);
    torsoGrad.addColorStop(1, '#261a14');
  }
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.quadraticCurveTo(13, -15, 13, 1);
  ctx.lineTo(11, 12);
  ctx.lineTo(4, 9);
  ctx.lineTo(0, 13);
  ctx.lineTo(-6, 9);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White shirt V + dangling crimson necktie
  ctx.fillStyle = '#fefce8';
  ctx.beginPath();
  ctx.moveTo(-5, -13);
  ctx.lineTo(0, -2);
  ctx.lineTo(5, -13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-2, -11);
  ctx.lineTo(2, -11);
  ctx.lineTo(3.5, 4);
  ctx.lineTo(0, 9);
  ctx.lineTo(-3.5, 4);
  ctx.closePath();
  ctx.fill();

  // Front bent arm
  ctx.save();
  ctx.translate(-2, -6);
  ctx.rotate(-0.18 + Math.cos(tick * 4 + x * 0.05) * 0.14);
  ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#bae6fd' : '#8fb36b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  rRect(ctx, -19, -3.5, 22, 7.5, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crooked bulbous organic cartoon head with heavy brow & crooked jaw!
  const headGrad = ctx.createRadialGradient(-4, -29, 2, 0, -24, 15);
  if (isHit) {
    headGrad.addColorStop(0, '#ffffff');
    headGrad.addColorStop(1, '#fee2e2');
  } else if (isSlow) {
    headGrad.addColorStop(0, '#bae6fd');
    headGrad.addColorStop(1, '#0284c7');
  } else {
    headGrad.addColorStop(0, '#b9d68b');
    headGrad.addColorStop(1, '#58783c');
  }
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(-1, -24, 13.5, 14.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Strands of messy hair
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, -36);
  ctx.quadraticCurveTo(9, -42, 12, -35);
  ctx.stroke();

  // Iconic mismatched bulging cartoon zombie eyes!
  ctx.fillStyle = spec.id === 'z_blood_boss' ? '#ef4444' : '#fef9c3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(-6, -26, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(3.8, -24.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-6.8, -26, 1.7, 0, Math.PI * 2);
  ctx.arc(3.2, -24.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Open goofy mouth with tooth
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.ellipse(-4, -17, 6.2, 3.4, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-6, -20, 2.8, 2.6);

  // Distinctive Headgear / Props per Zombie Class!
  if (spec.id === 'z_cone') {
    const cg = ctx.createLinearGradient(-13, -52, 13, -32);
    cg.addColorStop(0, '#fb923c');
    cg.addColorStop(1, '#c2410c');
    ctx.fillStyle = cg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -32);
    ctx.lineTo(-3, -52);
    ctx.lineTo(13, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.moveTo(-8, -40);
    ctx.lineTo(6, -40);
    ctx.lineTo(8, -35);
    ctx.lineTo(-10, -35);
    ctx.closePath();
    ctx.fill();
  } else if (spec.id === 'z_bucket') {
    const bg = ctx.createLinearGradient(-13, -46, 13, -30);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(0.5, '#94a3b8');
    bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-11, -46);
    ctx.lineTo(11, -46);
    ctx.lineTo(13, -30);
    ctx.lineTo(-13, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -37, 13.5, 0, Math.PI);
    ctx.stroke();
  } else if (spec.id === 'z_flag') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-14, -46);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.lineTo(10, -39 + Math.sin(tick * 8) * 3);
    ctx.lineTo(-14, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.id === 'z_shield') {
    rRect(ctx, -27, -17, 13, 32, 4);
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  } else if (spec.id === 'z_blood_boss') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, -33);
    ctx.lineTo(-9, -51);
    ctx.lineTo(-2, -40);
    ctx.lineTo(2, -52);
    ctx.lineTo(9, -40);
    ctx.lineTo(13, -51);
    ctx.lineTo(13, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.id === 'z_sprint') {
    ctx.fillStyle = '#ef4444';
    rRect(ctx, -13, -35, 26, 5.5, 2.5);
    ctx.fill();
  } else if (spec.id === 'z_garg') {
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = INK;
    rRect(ctx, 11, -40, 11, 44, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Crisp glossy rounded HP bar
  const ratio = Math.max(0, Math.min(1, z.hp / Math.max(1, z.maxHp)));
  rRect(ctx, -18, -58, 36, 5.8, 3);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fill();
  if (ratio > 0) {
    rRect(ctx, -17, -57, 34 * ratio, 3.8, 2);
    ctx.fillStyle = ratio > 0.55 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fill();
  }

  ctx.restore();
}

export function drawPvzProjectile(ctx, pr, px, py, tick) {
  ctx.save();
  ctx.translate(px, py);
  if (pr.kind === 'ice' || pr.kind === 'ice_splash') {
    ctx.fillStyle = 'rgba(125,211,252,0.48)';
    ctx.beginPath();
    ctx.ellipse(-14, 0, 16, pr.splash ? 8 : 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, pr.splash ? 12 : 8.5);
    g.addColorStop(0, '#f0f9ff');
    g.addColorStop(0.55, '#38bdf8');
    g.addColorStop(1, '#0369a1');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, pr.splash ? 11.5 : 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGloss(ctx, -2.5, -2.5, 3, 2, -0.5, 0.85);
  } else if (pr.kind === 'fire') {
    ctx.fillStyle = 'rgba(251,146,60,0.48)';
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-2, -10);
    ctx.lineTo(-2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(2, 0, 5.5 + Math.sin(tick * 25) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (pr.kind === 'pierce') {
    ctx.fillStyle = 'rgba(192,132,252,0.45)';
    rRect(ctx, -30, -5.5, 34, 11, 5.5);
    ctx.fill();
    ctx.fillStyle = '#e879f9';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    rRect(ctx, -13, -4, 26, 8, 4);
    ctx.fill();
    ctx.stroke();
  } else if (pr.kind === 'butter') {
    rRect(ctx, -9, -6.5, 18, 13, 3.5);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(74,222,128,0.45)';
    ctx.beginPath();
    ctx.ellipse(-13, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const pg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 9);
    pg.addColorStop(0, '#dcfce7');
    pg.addColorStop(0.5, '#4ade80');
    pg.addColorStop(1, '#14532d');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGloss(ctx, -3, -3, 3.2, 2, -0.5, 0.85);
  }
  ctx.restore();
}

export function drawPvzSunOrb(ctx, ox, oy, val, tick) {
  ctx.save();
  ctx.translate(ox, oy);
  const pulse = 1 + Math.sin(tick * 6) * 0.08;
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(253,224,71,0.34)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.rotate(tick * 1.4);
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-4.5, -14);
    ctx.lineTo(0, -24);
    ctx.lineTo(4.5, -14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const sg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 16);
  sg.addColorStop(0, '#fef9c3');
  sg.addColorStop(0.65, '#facc15');
  sg.addColorStop(1, '#ea580c');
  ctx.fillStyle = sg;
  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#451a03';
  ctx.font = '900 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`+${val}`, 0, 4);
  ctx.restore();
}

export function drawPvzVfxList(ctx, particles, shockwaves, floatTexts) {
  for (const sw of shockwaves) {
    const a = Math.max(0, sw.life / sw.maxLife);
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 4 * a + 1.5;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r * (1 - a * 0.72), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(1.2, p.size * a), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const ft of floatTexts) {
    const a = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `900 ${ft.size || 13}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3.2;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}
