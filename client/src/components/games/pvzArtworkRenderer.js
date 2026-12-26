/**
 * pvzArtworkRenderer.js — Studio-Grade Illustrated 2.5D Vector Art & VFX Engine
 * for "Bảo Vệ Khu Vườn (Plant vs Zombie)" (v88).
 *
 * Zero external image dependencies, zero GPU blur filters (locked 60FPS on mobile & PC),
 * crisp dark ink outlines, multi-stop radial/linear shading, glossy specular highlights,
 * articulated zombies, unique silhouettes for all 36 plants, rich backyard/twilight/blood-moon lawns.
 */

import { PVZ_ROWS, PVZ_COLS } from '../../services/plantZombieEngine.js';

const INK = '#102016';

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

function drawGloss(ctx, x, y, rx, ry, rot = -0.5, alpha = 0.48) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBaseLeaves(ctx, r, c1 = '#22c55e', c2 = '#15803d') {
  ctx.save();
  const leaves = [
    { ang: -2.6, len: r * 0.72, w: r * 0.25 },
    { ang: -0.54, len: r * 0.72, w: r * 0.25 },
    { ang: -2.05, len: r * 0.52, w: r * 0.22 },
    { ang: -1.08, len: r * 0.52, w: r * 0.22 }
  ];
  leaves.forEach((lf, i) => {
    ctx.save();
    ctx.translate(0, r * 0.58);
    ctx.rotate(lf.ang);
    ctx.fillStyle = i < 2 ? c1 : c2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lf.len * 0.45, -lf.w, lf.len, 0);
    ctx.quadraticCurveTo(lf.len * 0.45, lf.w, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,252,231,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(lf.len * 0.78, 0);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function drawCuteEye(ctx, x, y, r, fierce = false) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + r * 0.22, y + r * 0.08, r * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + r * 0.05, y - r * 0.25, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  if (fierce) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y - r * 1.2);
    ctx.lineTo(x + r * 1.1, y - r * 0.55);
    ctx.stroke();
  }
}

export function drawPvzLawnAndEnvironment(ctx, W, H, lawnX, lawnY, cellW, cellH, themeMode, tick, hoverTile = null) {
  const isDay = themeMode === 'day';
  const isNight = themeMode === 'night';
  const isBlood = themeMode === 'blood';

  // 1. Rich Sky / Hedge Top Band (top 0..lawnY+6)
  const topGrad = ctx.createLinearGradient(0, 0, 0, lawnY + 6);
  if (isDay) {
    topGrad.addColorStop(0, '#0ea5e9');
    topGrad.addColorStop(0.65, '#38bdf8');
    topGrad.addColorStop(1, '#15803d');
  } else if (isNight) {
    topGrad.addColorStop(0, '#0f172a');
    topGrad.addColorStop(0.7, '#1e3a8a');
    topGrad.addColorStop(1, '#065f46');
  } else {
    topGrad.addColorStop(0, '#1e1b4b');
    topGrad.addColorStop(0.55, '#4c1d45');
    topGrad.addColorStop(1, '#14532d');
  }
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, lawnY + 8);

  // Sculpted wooden picket fence & flowering garden hedge along top edge
  const hedgeY = lawnY - 6;
  ctx.fillStyle = isDay ? '#166534' : isNight ? '#064e3b' : '#1b3a34';
  for (let x = lawnX - 10; x < W + 20; x += 42) {
    ctx.beginPath();
    ctx.arc(x, hedgeY + 4, 24, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = isDay ? '#22c55e' : isNight ? '#0f766e' : '#155e63';
    ctx.beginPath();
    ctx.arc(x - 6, hedgeY - 2, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = isDay ? '#166534' : isNight ? '#064e3b' : '#1b3a34';
  }

  // Picket slats behind hedge
  for (let x = lawnX; x < lawnX + PVZ_COLS * cellW + 14; x += 26) {
    ctx.fillStyle = isDay ? '#fef3c7' : isNight ? '#94a3b8' : '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, lawnY + 2);
    ctx.lineTo(x, lawnY - 18);
    ctx.lineTo(x + 7, lawnY - 26);
    ctx.lineTo(x + 14, lawnY - 18);
    ctx.lineTo(x + 14, lawnY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Garden string fairy lights / glowing lanterns across fence!
  ctx.strokeStyle = 'rgba(15,23,42,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = lawnX; x <= lawnX + PVZ_COLS * cellW; x += 18) {
    const droop = Math.sin((x - lawnX) * 0.045) * 4;
    if (x === lawnX) ctx.moveTo(x, 12 + droop);
    else ctx.lineTo(x, 12 + droop);
  }
  ctx.stroke();
  for (let x = lawnX + 18; x < lawnX + PVZ_COLS * cellW; x += 54) {
    const droop = Math.sin((x - lawnX) * 0.045) * 4;
    const pulse = 0.72 + Math.sin(tick * 3 + x * 0.05) * 0.25;
    const col = isBlood ? '#fb923c' : isNight ? '#fde047' : '#fef08a';
    ctx.fillStyle = `rgba(253,224,71,${0.18 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, 15 + droop, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, 15 + droop, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Vibrant Lush Checkerboard 5×9 Turf Lawn (crisp, rich & alive!)
  const palettes = isDay
    ? ['#3ea642', '#329238', '#48b84c', '#2e8735']
    : isNight
      ? ['#1d6b57', '#165847', '#227c63', '#124a3c']
      : ['#1f5f4c', '#184b40', '#276d53', '#143f37']; // Rich enchanted emerald twilight — NEVER ugly flat mud!

  for (let r = 0; r < PVZ_ROWS; r += 1) {
    for (let c = 0; c < PVZ_COLS; c += 1) {
      const tx = lawnX + c * cellW;
      const ty = lawnY + r * cellH;
      const even = (r + c) % 2 === 0;
      const g = ctx.createLinearGradient(tx, ty, tx, ty + cellH);
      g.addColorStop(0, even ? palettes[2] : palettes[0]);
      g.addColorStop(1, even ? palettes[1] : palettes[3]);
      ctx.fillStyle = g;
      ctx.fillRect(tx, ty, cellW, cellH);

      // Subtle grass blade tufts & tiny flowers (deterministic per cell)
      const seed = r * 13 + c * 7;
      ctx.strokeStyle = isDay ? 'rgba(220,252,231,0.22)' : 'rgba(167,243,208,0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tx + 14 + (seed % 18), ty + cellH - 14);
      ctx.lineTo(tx + 11 + (seed % 18), ty + cellH - 22);
      ctx.moveTo(tx + 17 + (seed % 18), ty + cellH - 14);
      ctx.lineTo(tx + 21 + (seed % 18), ty + cellH - 20);
      ctx.stroke();

      if (seed % 5 === 0) {
        const fx = tx + cellW - 20 - (seed % 20);
        const fy = ty + 20 + (seed % 24);
        ctx.fillStyle = isBlood ? '#fda4af' : '#fef08a';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx - 2.4, fy, 1.4, 0, Math.PI * 2);
        ctx.arc(fx + 2.4, fy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp soft lane divider
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + 0.5, ty + 0.5, cellW - 1, cellH - 1);
    }
    // Bottom shadow strip along each horizontal lane for crisp 2.5D separation
    ctx.fillStyle = 'rgba(2, 6, 23, 0.14)';
    ctx.fillRect(lawnX, lawnY + (r + 1) * cellH - 4, PVZ_COLS * cellW, 4);
  }

  // 3. Left Cozy Wooden House Deck Porch & Flagstone Walk
  const porchGrad = ctx.createLinearGradient(0, lawnY, lawnX, lawnY);
  porchGrad.addColorStop(0, isDay ? '#6d4026' : '#3b2318');
  porchGrad.addColorStop(0.72, isDay ? '#9a5b32' : '#573321');
  porchGrad.addColorStop(1, '#d6b48a');
  ctx.fillStyle = porchGrad;
  ctx.fillRect(0, lawnY, lawnX, PVZ_ROWS * cellH);

  // Horizontal wooden plank lines & stone curb lip
  ctx.strokeStyle = 'rgba(20, 10, 5, 0.35)';
  ctx.lineWidth = 1.5;
  for (let y = lawnY; y <= lawnY + PVZ_ROWS * cellH; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(lawnX - 10, y);
    ctx.stroke();
  }
  // Stone curb blocks separating porch from grass
  for (let r = 0; r < PVZ_ROWS; r += 1) {
    const sy = lawnY + r * cellH;
    rRect(ctx, lawnX - 14, sy + 6, 13, cellH - 12, 4);
    ctx.fillStyle = isDay ? '#e2e8f0' : '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // 4. Right Cobblestone Zombie Entry Road
  const roadX = lawnX + PVZ_COLS * cellW;
  const roadW = W - roadX;
  const roadGrad = ctx.createLinearGradient(roadX, 0, W, 0);
  roadGrad.addColorStop(0, '#57534e');
  roadGrad.addColorStop(0.3, '#44403c');
  roadGrad.addColorStop(1, '#292524');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(roadX, lawnY, roadW, PVZ_ROWS * cellH);
  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 1.5;
  for (let y = lawnY + 12; y < lawnY + PVZ_ROWS * cellH; y += 34) {
    ctx.strokeRect(roadX + 6, y, Math.max(10, roadW - 14), 24);
  }

  // 5. Bottom Lush Border Curb / Flowers
  const botY = lawnY + PVZ_ROWS * cellH;
  const botGrad = ctx.createLinearGradient(0, botY, 0, H);
  botGrad.addColorStop(0, isDay ? '#166534' : '#0f3d33');
  botGrad.addColorStop(1, '#0c2319');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, botY, W, H - botY);
  for (let x = lawnX + 12; x < roadX; x += 48) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(x, botY + 14, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = (Math.floor(x / 48) % 2 === 0) ? '#fb7185' : '#facc15';
    ctx.beginPath();
    ctx.arc(x, botY + 8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle crimson/moonlight border vignette in Blood mode (keeps turf rich & crisp!)
  if (isBlood) {
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.25, W * 0.5, H * 0.5, W * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(127,29,29,0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  // 6. Interactive Tile Hover Placement Reticle
  if (hoverTile && hoverTile.row >= 0 && hoverTile.row < PVZ_ROWS && hoverTile.col >= 0 && hoverTile.col < PVZ_COLS) {
    const hx = lawnX + hoverTile.col * cellW;
    const hy = lawnY + hoverTile.row * cellH;
    // Highlight whole active lane subtly so shooting line is crystal clear!
    ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
    ctx.fillRect(lawnX, hy, PVZ_COLS * cellW, cellH);

    ctx.strokeStyle = hoverTile.occupied ? '#fb7185' : '#fef08a';
    ctx.lineWidth = 2.6;
    rRect(ctx, hx + 3, hy + 3, cellW - 6, cellH - 6, 10);
    ctx.stroke();
    ctx.fillStyle = hoverTile.occupied ? 'rgba(244,63,94,0.18)' : 'rgba(254,240,138,0.14)';
    ctx.fill();
  }
}

export function drawPvzLawnmower(ctx, m, mx, my, tick) {
  ctx.save();
  ctx.translate(mx, my);
  if (m.running) {
    ctx.translate(0, Math.sin(tick * 35) * 1.6);
    // Dust trail puffs
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = `rgba(254,240,138,${0.45 - i * 0.12})`;
      ctx.beginPath();
      ctx.arc(-28 - i * 10, 8 - i * 2, 7 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(2,6,23,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chrome handlebar
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(-24, -20);
  ctx.lineTo(-17, -23);
  ctx.stroke();

  // Main beveled red steel body
  const body = ctx.createLinearGradient(0, -14, 0, 14);
  body.addColorStop(0, '#f87171');
  body.addColorStop(0.35, '#dc2626');
  body.addColorStop(1, '#7f1d1d');
  rRect(ctx, -18, -8, 36, 20, 6);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Engine dome cap
  rRect(ctx, -8, -14, 18, 10, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.stroke();

  // Specular highlight bar
  drawGloss(ctx, 2, -4, 11, 2.2, 0, 0.55);

  // Glowing headlight
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(17, 1, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Front & rear rubber wheels with alloy hubcaps
  [-11, 11].forEach((wx) => {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(wx, 12, wx > 0 ? 7 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(wx, 12, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function drawPvzPlant(ctx, spec, x, y, scale = 1, tick = 0, opts = {}) {
  const { boosted = false, recoil = 0, hpRatio = 1, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(tick * 4.2 + x * 0.05) * 1.8;
  const r = 28;

  // Contact shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.72, r * 0.68, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Quiz-Boosted golden star ring halo!
  if (boosted) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.66, r * 0.84, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(253,224,71,0.16)';
    ctx.fill();
  }

  ctx.translate(-recoil * 6, bob);

  if (spec.role === 'sun') {
    drawBaseLeaves(ctx, r, '#22c55e', '#15803d');
    const heads = spec.id === 'twin_sun' ? [-11, 11] : [0];
    heads.forEach((hx, hi) => {
      const hy = spec.id === 'twin_sun' ? -8 - hi * 2 : -4;
      const hr = spec.id === 'twin_sun' ? 14 : 18;
      // Stem
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx * 0.4, r * 0.56);
      ctx.quadraticCurveTo(hx * 0.9, 6, hx, hy + 4);
      ctx.stroke();
      // Rotating lush layered petals
      const pCount = spec.id === 'solar_lotus' ? 8 : 12;
      for (let i = 0; i < pCount; i += 1) {
        const a = (i / pCount) * Math.PI * 2 + tick * 0.45 * (hi === 0 ? 1 : -1);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(a);
        const pg = ctx.createLinearGradient(0, -hr * 0.5, 0, -hr * 1.15);
        pg.addColorStop(0, spec.accent);
        pg.addColorStop(1, spec.color);
        ctx.fillStyle = pg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, -hr * 0.78, hr * 0.28, hr * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Shaded warm center face
      const fg = ctx.createRadialGradient(hx - 4, hy - 5, 2, hx, hy, hr * 0.68);
      fg.addColorStop(0, spec.id === 'solar_lotus' ? '#fef08a' : '#f59e0b');
      fg.addColorStop(1, spec.id === 'sun_shroom' ? '#9333ea' : '#78350f');
      ctx.fillStyle = fg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx, hy, hr * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawGloss(ctx, hx - hr * 0.24, hy - hr * 0.28, hr * 0.22, hr * 0.12, -0.5, 0.35);
      // Cute smiling face
      drawCuteEye(ctx, hx - hr * 0.24, hy - hr * 0.08, hr * 0.15);
      drawCuteEye(ctx, hx + hr * 0.24, hy - hr * 0.08, hr * 0.15);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(hx, hy + hr * 0.04, hr * 0.26, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });
  } else if (spec.role === 'wall') {
    const isTall = spec.id === 'tall_nut';
    const isPump = spec.id === 'pumpkin_armor';
    const isMelon = spec.id === 'melon_fort';
    const rw = isTall ? 21 : 23;
    const rh = isTall ? 29 : 23;
    const g = ctx.createRadialGradient(-7, -10, 4, 0, 0, rh * 1.1);
    g.addColorStop(0, spec.accent);
    g.addColorStop(0.55, spec.color);
    g.addColorStop(1, '#271205');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 1, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rib lines for pumpkin / melon texture
    if (isPump || isMelon) {
      ctx.strokeStyle = isMelon ? '#064e3b' : '#7c2d12';
      ctx.lineWidth = 1.6;
      [-10, 0, 10].forEach((ox) => {
        ctx.beginPath();
        ctx.ellipse(ox * 0.8, 1, Math.abs(ox) * 0.6 + 6, rh - 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
    }
    drawGloss(ctx, -8, -10, 7, 4, -0.5, 0.42);
    drawCuteEye(ctx, -7, -5, 4.4, hpRatio < 0.5);
    drawCuteEye(ctx, 7, -5, 4.4, hpRatio < 0.5);
    // Determined mouth
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (hpRatio < 0.45) ctx.arc(0, 11, 5, Math.PI + 0.2, -0.2);
    else ctx.arc(0, 5, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Cracks when damaged!
    if (hpRatio < 0.72) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(-6, -6);
      ctx.lineTo(-11, 2);
      ctx.stroke();
    }
    if (hpRatio < 0.4) {
      ctx.beginPath();
      ctx.moveTo(15, -10);
      ctx.lineTo(8, 0);
      ctx.lineTo(13, 12);
      ctx.stroke();
    }
  } else if (spec.role === 'explosive') {
    if (spec.id === 'potato_mine') {
      drawBaseLeaves(ctx, r * 0.7, '#78350f', '#451a03');
      const g = ctx.createRadialGradient(-4, 2, 2, 0, 6, 18);
      g.addColorStop(0, '#fcd34d');
      g.addColorStop(0.6, '#b45309');
      g.addColorStop(1, '#451a03');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 8, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Blinking danger antenna
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, -16);
      ctx.stroke();
      const blink = Math.sin(tick * 12) > 0;
      ctx.fillStyle = blink ? '#ef4444' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(0, -17, blink ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, -6, 6, 3.2);
      drawCuteEye(ctx, 6, 6, 3.2);
    } else if (spec.id === 'cherry_bomb') {
      // Twin stems
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.quadraticCurveTo(-4, -22, 2, -24);
      ctx.moveTo(10, -2);
      ctx.quadraticCurveTo(6, -18, 2, -24);
      ctx.stroke();
      [[-10, 4], [10, 6]].forEach(([cx, cy]) => {
        const g = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 15);
        g.addColorStop(0, '#fca5a5');
        g.addColorStop(0.5, '#dc2626');
        g.addColorStop(1, '#450a0a');
        ctx.fillStyle = g;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawGloss(ctx, cx - 5, cy - 6, 4.5, 2.5, -0.5, 0.55);
        drawCuteEye(ctx, cx - 4, cy - 1, 2.7, true);
        drawCuteEye(ctx, cx + 4, cy - 1, 2.7, true);
      });
    } else {
      // Jalapeno / Doom Shroom / Chomper fierce sculpted silhouette
      const g = ctx.createRadialGradient(-6, -8, 3, 0, 0, 22);
      g.addColorStop(0, spec.accent);
      g.addColorStop(0.6, spec.color);
      g.addColorStop(1, '#09050c');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      if (spec.id === 'jalapeno') {
        ctx.beginPath();
        ctx.ellipse(0, 2, 13, 21, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, -1, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Sparkling burning fuse
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -19);
      ctx.quadraticCurveTo(9, -27, 15, -21);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(15, -21, 4.5 + Math.sin(tick * 16) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEye(ctx, -6, -4, 3.6, true);
      drawCuteEye(ctx, 6, -4, 3.6, true);
    }
  } else {
    // Rich Illustrated Turret / Shooter / Freeze / Piercing / Support / Mythic Plants!
    drawBaseLeaves(ctx, r, spec.role === 'freeze' ? '#22d3ee' : spec.role === 'mythic' ? '#f59e0b' : '#22c55e', '#14532d');

    // Thick curved organic stem
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.56);
    ctx.quadraticCurveTo(-5, 6, -2, -4);
    ctx.stroke();
    ctx.strokeStyle = spec.role === 'freeze' ? '#0284c7' : '#16a34a';
    ctx.lineWidth = 5.4;
    ctx.stroke();

    // Mythic halo crown aura
    if (spec.role === 'mythic') {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -5, 23 + Math.sin(tick * 6) * 1.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Back leaf crest / helmet for Repeater / Gatling / Ice / Mythic
    if (spec.id === 'repeater' || spec.id === 'threepeater' || spec.id === 'gatling_pea') {
      ctx.fillStyle = spec.id === 'gatling_pea' ? '#334155' : '#15803d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-4, -10, 17, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Main sculpted spherical head with radial shading
    const hg = ctx.createRadialGradient(-8, -14, 3, -1, -6, 20);
    hg.addColorStop(0, spec.accent);
    hg.addColorStop(0.55, spec.color);
    hg.addColorStop(1, '#092616');
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-2, -6, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flared botanical turret muzzle snout!
    const muzzleLen = spec.id === 'gatling_pea' ? 24 : 18;
    const mg = ctx.createLinearGradient(6, -14, 6, 4);
    mg.addColorStop(0, spec.accent);
    mg.addColorStop(1, spec.color);
    rRect(ctx, 8, -13, muzzleLen, 14, 5);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    // Flared lip opening
    ctx.fillStyle = spec.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(8 + muzzleLen, -6, 5.2, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.ellipse(8 + muzzleLen, -6, 2.8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular candy gloss on crown
    drawGloss(ctx, -8, -14, 7, 3.8, -0.45, 0.55);

    // Extra twin/triple heads hint
    if (spec.lanes >= 2) {
      ctx.fillStyle = spec.accent;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-13, -15, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (spec.lanes === 3) {
        ctx.beginPath();
        ctx.arc(-13, 3, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Freeze ice crystal spikes!
    if (spec.role === 'freeze') {
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.2;
      [[-10, -21], [-2, -25], [6, -21]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx - 3, sy + 7);
        ctx.lineTo(sx, sy);
        ctx.lineTo(sx + 3, sy + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    // Expressive sharp eyes
    drawCuteEye(ctx, 2, -13, 4.1, spec.role === 'mythic' || spec.role === 'piercing');
  }

  ctx.restore();
}

export function drawPvzZombie(ctx, spec, z, x, y, tick = 0) {
  ctx.save();
  ctx.translate(x, y);
  const isSlow = z.slowSec > 0;
  const isHit = (z.hitFlash || 0) > 0;
  const isBig = spec.id === 'z_garg' || spec.id === 'z_blood_boss';
  const sc = isBig ? 1.28 : spec.id === 'z_imp' ? 0.78 : 1;
  ctx.scale(sc, sc);

  const bob = Math.abs(Math.sin(tick * 5 + x * 0.08)) * 2.5;
  const stride = Math.sin(tick * 5.2 + x * 0.09) * 7;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 17, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Back arm
  ctx.save();
  ctx.translate(-8, -8);
  ctx.rotate(Math.sin(tick * 4 + x * 0.05) * 0.14);
  rRect(ctx, -15, -3, 18, 6.5, 3);
  ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#7dd3fc' : '#84a965';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Articulated legs + worn brown shoes
  [-5, 4].forEach((lx, li) => {
    const sw = li === 0 ? stride : -stride;
    rRect(ctx, lx + sw * 0.5, 8, 7.5, 17, 3);
    ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#0284c7' : '#334155';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    rRect(ctx, lx + sw * 0.5 - 4, 21, 11.5, 6, 3);
    ctx.fillStyle = '#451a03';
    ctx.fill();
    ctx.stroke();
  });

  // Slumped torn business suit torso + red tie!
  const torsoGrad = ctx.createLinearGradient(-11, -13, 11, 11);
  if (isHit) {
    torsoGrad.addColorStop(0, '#ffffff');
    torsoGrad.addColorStop(1, '#fecaca');
  } else if (isSlow) {
    torsoGrad.addColorStop(0, '#38bdf8');
    torsoGrad.addColorStop(1, '#0369a1');
  } else {
    torsoGrad.addColorStop(0, spec.color);
    torsoGrad.addColorStop(1, '#1e293b');
  }
  rRect(ctx, -11, -13, 22, 24, 5);
  ctx.fillStyle = torsoGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // White shirt V-collar & tattered red tie
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-5, -13);
  ctx.lineTo(0, -3);
  ctx.lineTo(5, -13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-2, -11);
  ctx.lineTo(2, -11);
  ctx.lineTo(3, 3);
  ctx.lineTo(0, 7);
  ctx.lineTo(-3, 3);
  ctx.closePath();
  ctx.fill();

  // Outstretched front zombie arm
  ctx.save();
  ctx.translate(-3, -6);
  ctx.rotate(-0.15 + Math.cos(tick * 4 + x * 0.05) * 0.12);
  rRect(ctx, -18, -3.5, 20, 7, 3);
  ctx.fillStyle = isHit ? '#ffffff' : isSlow ? '#bae6fd' : '#96bd73';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Sculpted expressive cartoon head
  const headGrad = ctx.createRadialGradient(-4, -27, 2, 0, -22, 14);
  if (isHit) {
    headGrad.addColorStop(0, '#ffffff');
    headGrad.addColorStop(1, '#fee2e2');
  } else if (isSlow) {
    headGrad.addColorStop(0, '#bae6fd');
    headGrad.addColorStop(1, '#0284c7');
  } else {
    headGrad.addColorStop(0, '#b7d48e');
    headGrad.addColorStop(1, '#58783e');
  }
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(0, -23, 12.5, 13.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crooked mismatched cartoon eyes!
  ctx.fillStyle = spec.id === 'z_blood_boss' ? '#ef4444' : '#fef9c3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-5, -24, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(3.5, -23.5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-5.6, -24, 1.5, 0, Math.PI * 2);
  ctx.arc(3.1, -23.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Toothless goofy jaw grin
  ctx.fillStyle = '#450a0a';
  rRect(ctx, -8, -17, 11, 4.2, 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-5, -17, 2.4, 2.1);

  // Distinctive Detailed Headgear / Props per Zombie Class!
  if (spec.id === 'z_cone') {
    const cg = ctx.createLinearGradient(-12, -48, 12, -30);
    cg.addColorStop(0, '#fb923c');
    cg.addColorStop(1, '#c2410c');
    ctx.fillStyle = cg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -31);
    ctx.lineTo(-2, -49);
    ctx.lineTo(12, -31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.moveTo(-6, -38);
    ctx.lineTo(6, -38);
    ctx.lineTo(8, -34);
    ctx.lineTo(-8, -34);
    ctx.closePath();
    ctx.fill();
  } else if (spec.id === 'z_bucket') {
    const bg = ctx.createLinearGradient(-12, -44, 12, -30);
    bg.addColorStop(0, '#f1f5f9');
    bg.addColorStop(0.5, '#94a3b8');
    bg.addColorStop(1, '#475569');
    rRect(ctx, -11.5, -43, 23, 15, 3);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -35, 13, 0, Math.PI);
    ctx.stroke();
  } else if (spec.id === 'z_shield') {
    const sg = ctx.createLinearGradient(-26, -18, -12, 16);
    sg.addColorStop(0, '#94a3b8');
    sg.addColorStop(1, '#334155');
    rRect(ctx, -26, -16, 12, 30, 4);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (spec.id === 'z_flag') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-14, -44);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-14, -44);
    ctx.lineTo(8, -38 + Math.sin(tick * 8) * 3);
    ctx.lineTo(-14, -29);
    ctx.closePath();
    ctx.fill();
  } else if (spec.id === 'z_blood_boss') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.lineTo(-8, -48);
    ctx.lineTo(-2, -38);
    ctx.lineTo(2, -49);
    ctx.lineTo(8, -38);
    ctx.lineTo(12, -48);
    ctx.lineTo(12, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.id === 'z_sprint') {
    ctx.fillStyle = '#ef4444';
    rRect(ctx, -12.5, -34, 25, 5, 2);
    ctx.fill();
  } else if (spec.id === 'z_garg') {
    // Huge spiked wooden club!
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#78350f';
    rRect(ctx, 11, -38, 10, 42, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Crisp glossy rounded HP Bar
  const ratio = Math.max(0, Math.min(1, z.hp / Math.max(1, z.maxHp)));
  rRect(ctx, -17, -56, 34, 5.5, 3);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fill();
  if (ratio > 0) {
    rRect(ctx, -16, -55, 32 * ratio, 3.5, 2);
    ctx.fillStyle = ratio > 0.55 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fill();
  }

  ctx.restore();
}

export function drawPvzProjectile(ctx, pr, px, py, tick) {
  ctx.save();
  ctx.translate(px, py);
  if (pr.kind === 'ice' || pr.kind === 'ice_splash') {
    // Frost streak trail
    ctx.fillStyle = 'rgba(125,211,252,0.45)';
    ctx.beginPath();
    ctx.ellipse(-12, 0, 14, pr.splash ? 7 : 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, pr.splash ? 11 : 8);
    g.addColorStop(0, '#f0f9ff');
    g.addColorStop(0.55, '#38bdf8');
    g.addColorStop(1, '#0369a1');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, pr.splash ? 10.5 : 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGloss(ctx, -2.5, -2.5, 3, 1.8, -0.5, 0.8);
  } else if (pr.kind === 'fire') {
    ctx.fillStyle = 'rgba(251,146,60,0.45)';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(-2, -9);
    ctx.lineTo(-2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(2, 0, 5.2 + Math.sin(tick * 25) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (pr.kind === 'pierce') {
    ctx.fillStyle = 'rgba(192,132,252,0.42)';
    rRect(ctx, -28, -5, 32, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#e879f9';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    rRect(ctx, -12, -3.5, 24, 7, 3.5);
    ctx.fill();
    ctx.stroke();
  } else if (pr.kind === 'butter') {
    rRect(ctx, -8, -6, 16, 12, 3);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else {
    // Classic glowing emerald pea with speed trail!
    ctx.fillStyle = 'rgba(74,222,128,0.4)';
    ctx.beginPath();
    ctx.ellipse(-11, 0, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const pg = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 8);
    pg.addColorStop(0, '#dcfce7');
    pg.addColorStop(0.5, '#4ade80');
    pg.addColorStop(1, '#14532d');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGloss(ctx, -2.5, -2.5, 2.8, 1.7, -0.5, 0.85);
  }
  ctx.restore();
}

export function drawPvzSunOrb(ctx, ox, oy, val, tick) {
  ctx.save();
  ctx.translate(ox, oy);
  const pulse = 1 + Math.sin(tick * 6) * 0.08;
  ctx.scale(pulse, pulse);

  // Outer golden glow
  ctx.fillStyle = 'rgba(253,224,71,0.32)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  // Rotating rays
  ctx.save();
  ctx.rotate(tick * 1.4);
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-4, -13);
    ctx.lineTo(0, -22);
    ctx.lineTo(4, -13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const sg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 15);
  sg.addColorStop(0, '#fef9c3');
  sg.addColorStop(0.65, '#facc15');
  sg.addColorStop(1, '#ea580c');
  ctx.fillStyle = sg;
  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#451a03';
  ctx.font = '900 10.5px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`+${val}`, 0, 3.8);
  ctx.restore();
}

export function drawPvzVfxList(ctx, particles, shockwaves, floatTexts) {
  // Shockwave rings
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
  // Sparks / leaves / ice / fire bursts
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
  // Crisp floating damage / bonus / boom callouts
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
