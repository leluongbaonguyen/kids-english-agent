import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  getInfiniteBiomeAtDistance
} from '../../services/dinoRunnerEngine.js';

function hexToRgb(hex) {
  const clean = String(hex || '#0f172a').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [15, 23, 42];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(hexA, hexB, t) {
  if (t <= 0.01) return hexA;
  if (t >= 0.99) return hexB;
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawStarShape(ctx, cx, cy, outerR, innerR, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = rot + (i * Math.PI) / points;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Offscreen Sky/Celestial Cache:
 * Pre-renders the calm sky gradient, serene stars, and celestial moon/planet/aurora
 * into a reusable offscreen canvas whenever the biome (or quantized blend step) changes.
 * Cuts sky rendering cost from ~4.5ms/frame down to <0.1ms/frame!
 */
let skyCacheCanvas = null;
let skyCacheKey = '';

function getOrBuildSkyCache(biome, nextBiome, biomeIdx, blend, calmMode) {
  const blendStep = Math.round(blend * 6); // 7 smooth transition steps instead of 60fps re-allocations
  const key = `${biomeIdx}_${blendStep}_${calmMode ? 'c' : 'r'}`;
  if (skyCacheCanvas && skyCacheKey === key) return skyCacheCanvas;

  if (typeof document === 'undefined') return null;
  if (!skyCacheCanvas) {
    skyCacheCanvas = document.createElement('canvas');
    skyCacheCanvas.width = CANVAS_W;
    skyCacheCanvas.height = CANVAS_H;
  }
  const sctx = skyCacheCanvas.getContext('2d');
  if (!sctx) return null;

  const t = blendStep / 6;
  const skyGrad = sctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, lerpColor(biome.skyTop, nextBiome.skyTop, t));
  skyGrad.addColorStop(0.58, lerpColor(biome.skyMid, nextBiome.skyMid, t));
  skyGrad.addColorStop(1, lerpColor(biome.skyBottom, nextBiome.skyBottom, t));
  sctx.fillStyle = skyGrad;
  sctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle dark atmospheric veil over lower play-lane so obstacles POP with zero eye strain!
  const laneSoftener = sctx.createLinearGradient(0, GROUND_Y - 140, 0, GROUND_Y);
  laneSoftener.addColorStop(0, 'rgba(8,12,28,0)');
  laneSoftener.addColorStop(1, calmMode ? 'rgba(8,12,28,0.44)' : 'rgba(8,12,28,0.24)');
  sctx.fillStyle = laneSoftener;
  sctx.fillRect(0, GROUND_Y - 140, CANVAS_W, 140);

  // Serene static starfield ONLY in the upper sky (y: 16..115 — completely above obstacle lane!)
  const starCount = calmMode ? 14 : 22;
  for (let i = 0; i < starCount; i += 1) {
    const sx = (i * 113 + 37) % CANVAS_W;
    const sy = 16 + ((i * 47) % 98);
    sctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(226,232,240,0.26)';
    sctx.beginPath();
    sctx.arc(sx, sy, i % 5 === 0 ? 1.7 : 1.1, 0, Math.PI * 2);
    sctx.fill();
  }

  // Soft serene celestial landmark in upper-right sky
  sctx.save();
  sctx.globalAlpha = (calmMode ? 0.72 : 0.92) * (1 - t * 0.55);
  const cx = CANVAS_W - 134;
  const cy = 72;

  if (biome.celestial === 'moon_rainbow') {
    if (!calmMode) {
      // Very gentle pastel rainbow high in the upper sky (never cutting across ground obstacles!)
      ['rgba(244,114,182,0.1)', 'rgba(251,191,36,0.09)', 'rgba(56,189,248,0.09)'].forEach((col, idx) => {
        sctx.beginPath();
        sctx.arc(CANVAS_W * 0.48, GROUND_Y + 42, 240 - idx * 12, Math.PI * 1.16, Math.PI * 1.84);
        sctx.strokeStyle = col;
        sctx.lineWidth = 7;
        sctx.stroke();
      });
    }
    const glow = sctx.createRadialGradient(cx, cy, 8, cx, cy, 56);
    glow.addColorStop(0, 'rgba(254,240,138,0.3)');
    glow.addColorStop(1, 'rgba(254,240,138,0)');
    sctx.fillStyle = glow;
    sctx.beginPath();
    sctx.arc(cx, cy, 56, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#fef9c3';
    sctx.beginPath();
    sctx.arc(cx, cy, 22, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = biome.skyTop;
    sctx.beginPath();
    sctx.arc(cx + 9, cy - 4, 19, 0, Math.PI * 2);
    sctx.fill();
  } else if (biome.celestial === 'full_moon') {
    const glow = sctx.createRadialGradient(cx, cy, 10, cx, cy, 64);
    glow.addColorStop(0, 'rgba(252,231,243,0.3)');
    glow.addColorStop(1, 'rgba(244,114,182,0)');
    sctx.fillStyle = glow;
    sctx.beginPath();
    sctx.arc(cx, cy, 64, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#fdf2f8';
    sctx.beginPath();
    sctx.arc(cx, cy, 28, 0, Math.PI * 2);
    sctx.fill();
  } else if (biome.celestial === 'twin_suns') {
    sctx.fillStyle = '#fde68a';
    sctx.beginPath();
    sctx.arc(cx, cy + 4, 24, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#fda4af';
    sctx.beginPath();
    sctx.arc(cx - 42, cy - 12, 11, 0, Math.PI * 2);
    sctx.fill();
  } else if (biome.celestial === 'aurora') {
    for (let band = 0; band < 2; band += 1) {
      sctx.beginPath();
      const baseY = 52 + band * 22;
      sctx.moveTo(0, baseY);
      sctx.bezierCurveTo(CANVAS_W * 0.3, baseY - 22, CANVAS_W * 0.7, baseY + 22, CANVAS_W, baseY - 8);
      sctx.strokeStyle = band === 0 ? 'rgba(52,211,153,0.18)' : 'rgba(56,189,248,0.16)';
      sctx.lineWidth = 20;
      sctx.stroke();
    }
  } else if (biome.celestial === 'eclipse') {
    sctx.fillStyle = 'rgba(251,146,60,0.34)';
    sctx.beginPath();
    sctx.arc(cx, cy, 34, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#1c0d24';
    sctx.beginPath();
    sctx.arc(cx, cy, 23, 0, Math.PI * 2);
    sctx.fill();
    sctx.strokeStyle = '#fde047';
    sctx.lineWidth = 2;
    sctx.stroke();
  } else if (biome.celestial === 'cyber_grid_sun') {
    const g = sctx.createLinearGradient(cx, cy - 28, cx, cy + 28);
    g.addColorStop(0, '#fde047');
    g.addColorStop(1, '#ec4899');
    sctx.fillStyle = g;
    sctx.beginPath();
    sctx.arc(cx, cy, 28, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = biome.skyMid;
    for (let s = 4; s <= 22; s += 7) {
      sctx.fillRect(cx - 32, cy + s, 64, 2.4);
    }
  } else {
    // Serene ringed Saturn
    sctx.save();
    sctx.translate(cx, cy);
    sctx.rotate(-0.24);
    sctx.strokeStyle = 'rgba(253,224,71,0.45)';
    sctx.lineWidth = 5;
    sctx.beginPath();
    sctx.ellipse(0, 0, 48, 11, 0, Math.PI, Math.PI * 2);
    sctx.stroke();
    sctx.restore();
    sctx.fillStyle = '#a855f7';
    sctx.beginPath();
    sctx.arc(cx, cy, 24, 0, Math.PI * 2);
    sctx.fill();
    sctx.save();
    sctx.translate(cx, cy);
    sctx.rotate(-0.24);
    sctx.strokeStyle = 'rgba(103,232,249,0.6)';
    sctx.lineWidth = 4.5;
    sctx.beginPath();
    sctx.ellipse(0, 0, 48, 11, 0, 0, Math.PI);
    sctx.stroke();
    sctx.restore();
  }
  sctx.restore();

  // Solid calm matte ground crust pre-baked into cache too!
  const gGrad = sctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  gGrad.addColorStop(0, lerpColor(biome.groundTop, nextBiome.groundTop, t));
  gGrad.addColorStop(1, lerpColor(biome.groundBottom, nextBiome.groundBottom, t));
  sctx.fillStyle = gGrad;
  sctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

  // Crisp single glowing horizon track line (anchors eyes cleanly to GROUND_Y!)
  const railColor = lerpColor(biome.railColor, nextBiome.railColor, t);
  sctx.fillStyle = railColor;
  sctx.fillRect(0, GROUND_Y - 2, CANVAS_W, 3.5);
  sctx.fillStyle = 'rgba(255,255,255,0.22)';
  sctx.fillRect(0, GROUND_Y - 2, CANVAS_W, 1.2);

  skyCacheKey = key;
  return skyCacheCanvas;
}

function drawCalmParallax(ctx, biome, nextBiome, blend, scrollPx, calmMode) {
  const farColor = lerpColor(biome.farHill, nextBiome.farHill, blend);
  const midColor = lerpColor(biome.midHill, nextBiome.midHill, blend);

  ctx.save();
  // Low-contrast distant hills moving VERY gently (0.07x) so background never blurs your eyes
  ctx.globalAlpha = calmMode ? 0.52 : 0.72;
  const farOffset = (scrollPx * 0.07) % 340;
  ctx.fillStyle = farColor;
  for (let i = -1; i <= Math.ceil(CANVAS_W / 340) + 1; i += 1) {
    const bx = i * 340 - farOffset;
    if (biome.landmark === 'pyramids') {
      ctx.beginPath();
      ctx.moveTo(bx + 30, GROUND_Y);
      ctx.lineTo(bx + 120, GROUND_Y - 82);
      ctx.lineTo(bx + 210, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    } else if (biome.landmark === 'cyber_city') {
      [78, 102, 64, 92].forEach((h, idx) => {
        ctx.fillRect(bx + idx * 78 + 10, GROUND_Y - h, 50, h);
      });
    } else if (biome.landmark === 'snow_peaks' || biome.landmark === 'fuji_pagoda') {
      ctx.beginPath();
      ctx.moveTo(bx, GROUND_Y);
      ctx.lineTo(bx + 145, GROUND_Y - 96);
      ctx.lineTo(bx + 290, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(bx + 110, GROUND_Y + 26, 118, Math.PI, 0);
      ctx.arc(bx + 265, GROUND_Y + 34, 96, Math.PI, 0);
      ctx.fill();
    }
  }

  // Only 2–3 calm, slow clouds high in the upper sky (y: 48..84 — away from play lane!)
  const cloudOffset = (scrollPx * 0.1) % 460;
  ctx.fillStyle = calmMode ? 'rgba(226,232,240,0.1)' : 'rgba(226,232,240,0.16)';
  for (let c = -1; c <= Math.ceil(CANVAS_W / 460) + 1; c += 1) {
    const cx = c * 460 - cloudOffset;
    const cy = 58 + (Math.abs(c) % 2) * 24;
    ctx.beginPath();
    ctx.arc(cx + 40, cy, 14, 0, Math.PI * 2);
    ctx.arc(cx + 58, cy - 6, 19, 0, Math.PI * 2);
    ctx.arc(cx + 80, cy - 1, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft low midground ridge (0.16x) keeping bottom half dark & calm
  ctx.globalAlpha = calmMode ? 0.45 : 0.65;
  const midOffset = (scrollPx * 0.16) % 300;
  ctx.fillStyle = midColor;
  for (let m = -1; m <= Math.ceil(CANVAS_W / 300) + 1; m += 1) {
    const mx = m * 300 - midOffset;
    ctx.beginPath();
    ctx.arc(mx + 85, GROUND_Y + 36, 72, Math.PI, 0);
    ctx.arc(mx + 225, GROUND_Y + 42, 64, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

function drawTrackGuidesAndGate(ctx, biome, scrollPx, dist, nextGateDist, tick) {
  // Subtle widely-spaced roadbed markers ONLY below GROUND_Y (zero noise on the run plane!)
  const tile = 110;
  const off = scrollPx % tile;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let gx = -off; gx < CANVAS_W + tile; gx += tile) {
    ctx.fillRect(gx + 16, GROUND_Y + 18, 28, 3);
  }

  // Clean 100m Milestone Signposts
  const nextSignM = Math.ceil(Math.max(1, dist) / 100) * 100;
  for (const signM of [nextSignM - 100, nextSignM]) {
    if (signM <= 0) continue;
    const signX = DINO_X + (signM - dist) * 18;
    if (signX > -40 && signX < CANVAS_W + 40) {
      ctx.fillStyle = 'rgba(148,163,184,0.45)';
      ctx.fillRect(signX - 1.5, GROUND_Y - 28, 3, 28);
      drawRoundedRect(ctx, signX - 22, GROUND_Y - 46, 44, 18, 6);
      ctx.fillStyle = 'rgba(15,23,42,0.82)';
      ctx.fill();
      ctx.strokeStyle = biome.railColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${signM}m`, signX, GROUND_Y - 34);
    }
  }

  // Approaching Knowledge Gate Portal (clean cyan arch when within 48m)
  const distToGate = nextGateDist - dist;
  if (distToGate > -4 && distToGate <= 48) {
    const gateX = DINO_X + 26 + distToGate * 18;
    if (gateX > -40 && gateX < CANVAS_W + 80) {
      const pulse = 0.78 + Math.sin(tick * 0.1) * 0.2;
      ctx.save();
      ctx.strokeStyle = `rgba(34,211,238,${pulse})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 32, Math.PI, 0);
      ctx.moveTo(gateX - 32, GROUND_Y - 68);
      ctx.lineTo(gateX - 32, GROUND_Y);
      ctx.moveTo(gateX + 32, GROUND_Y - 68);
      ctx.lineTo(gateX + 32, GROUND_Y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(34,211,238,0.16)';
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 28, Math.PI, 0);
      ctx.lineTo(gateX + 28, GROUND_Y);
      ctx.lineTo(gateX - 28, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      drawRoundedRect(ctx, gateX - 44, GROUND_Y - 126, 88, 20, 10);
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⛩️ CỔNG TRI THỨC', gateX, GROUND_Y - 113);
      ctx.restore();
    }
  }
}

function drawObstacle(ctx, o, tick) {
  const ox = o.x;
  const oy = GROUND_Y - o.h - (o.yOffset || 0);
  const cx = ox + o.w / 2;
  const cy = oy + o.h / 2;

  // Ground contact shadow for crisp spatial readability!
  if ((o.yOffset || 0) < 120) {
    ctx.fillStyle = 'rgba(2,6,23,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 2, o.w * 0.44, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  if (o.type === 'cactus_cute') {
    const stems = o.w > 44 ? 2 : 1;
    for (let s = 0; s < stems; s += 1) {
      const sx = ox + (stems === 2 ? s * 22 + 4 : 8);
      const sw = 20;
      const sh = s === 1 ? o.h * 0.78 : o.h;
      const sy = GROUND_Y - sh;

      ctx.fillStyle = '#10b981';
      drawRoundedRect(ctx, sx, sy, sw, sh, 10);
      ctx.fill();
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, sx - 7, sy + 14, 9, 13, 4.5);
      ctx.fill();
      drawRoundedRect(ctx, sx + sw - 2, sy + 20, 9, 12, 4.5);
      ctx.fill();

      if (s === 0) {
        ctx.fillStyle = '#064e3b';
        ctx.beginPath();
        ctx.arc(sx + 6.5, sy + 16, 1.9, 0, Math.PI * 2);
        ctx.arc(sx + 13.5, sy + 16, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(sx + 10, sy - 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx + 10, sy - 2, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (o.type === 'crystal_spire') {
    const shards = [
      { dx: 12, w: 20, h: o.h, c: '#38bdf8' },
      { dx: 2, w: 14, h: o.h * 0.65, c: '#a855f7' },
      { dx: 28, w: 14, h: o.h * 0.72, c: '#22d3ee' }
    ];
    shards.forEach((sh) => {
      const sy = GROUND_Y - sh.h;
      ctx.fillStyle = sh.c;
      ctx.beginPath();
      ctx.moveTo(ox + sh.dx + sh.w / 2, sy);
      ctx.lineTo(ox + sh.dx + sh.w, sy + sh.h * 0.34);
      ctx.lineTo(ox + sh.dx + sh.w * 0.85, GROUND_Y);
      ctx.lineTo(ox + sh.dx + sh.w * 0.15, GROUND_Y);
      ctx.lineTo(ox + sh.dx, sy + sh.h * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
  } else if (o.type === 'mushroom_bounce') {
    const squash = o.bounceAnim > 0 ? Math.sin(o.bounceAnim * Math.PI) * 6 : 0;
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, cx - 12, oy + 16 + squash, 24, o.h - 16 - squash, 8);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(cx - 4, oy + 28 + squash * 0.5, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 4, oy + 28 + squash * 0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(cx, oy + 18 + squash, o.w * 0.54, 17, 0, Math.PI, 0);
    ctx.lineTo(cx + o.w * 0.54, oy + 21 + squash);
    ctx.quadraticCurveTo(cx, oy + 26 + squash, cx - o.w * 0.54, oy + 21 + squash);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffe4e6';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(cx - 13, oy + 12 + squash, 4, 0, Math.PI * 2);
    ctx.arc(cx + 1, oy + 7 + squash, 4.6, 0, Math.PI * 2);
    ctx.arc(cx + 14, oy + 13 + squash, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Gentle bounce arrow above mushroom
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, oy - 6);
    ctx.lineTo(cx, oy - 12);
    ctx.lineTo(cx + 6, oy - 6);
    ctx.stroke();
  } else if (o.type === 'ice_spike') {
    for (let i = 0; i < 2; i += 1) {
      const ix = ox + i * 22;
      const ih = i === 0 ? o.h : o.h * 0.84;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(ix + 11, GROUND_Y - ih);
      ctx.lineTo(ix + 24, GROUND_Y);
      ctx.lineTo(ix, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ecfeff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  } else if (o.type === 'rolling_boulder') {
    const r = o.w / 2;
    ctx.translate(cx, cy);
    ctx.rotate(-tick * 0.12);
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ddd6fe';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    drawStarShape(ctx, 0, 0, r * 0.56, r * 0.25, 4, 0);
    ctx.stroke();
  } else if (o.type === 'laser_gate') {
    const beamY = oy + o.h / 2;
    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    drawRoundedRect(ctx, ox + 4, oy + 5, o.w - 8, o.h - 10, 9);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    drawRoundedRect(ctx, ox + 6, beamY - 3.5, o.w - 12, 7, 3.5);
    ctx.fill();
    [ox, ox + o.w - 10].forEach((px) => {
      ctx.fillStyle = '#0f172a';
      drawRoundedRect(ctx, px, oy, 10, o.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(px + 5, beamY, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↓ CÚI', cx, GROUND_Y - 8);
  } else if (o.type === 'lava_geyser') {
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.moveTo(ox + 6, GROUND_Y - 15);
    ctx.lineTo(ox + o.w - 6, GROUND_Y - 15);
    ctx.lineTo(ox + o.w, GROUND_Y);
    ctx.lineTo(ox, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(ox + 10, GROUND_Y - 14);
    ctx.quadraticCurveTo(ox + 4, oy + 16, cx, oy);
    ctx.quadraticCurveTo(ox + o.w - 4, oy + 16, ox + o.w - 10, GROUND_Y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (o.type === 'pterosaur') {
    const flap = Math.sin(tick * 0.24 + o.phase) * 9;
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.quadraticCurveTo(cx + 8, cy - 16 + flap, cx + 22, cy - 8 + flap);
    ctx.lineTo(cx + 14, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 2, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe4e6';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(ox + 12, cy - 3);
    ctx.lineTo(ox - 2, cy + 2);
    ctx.lineTo(ox + 12, cy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ox + 16, cy, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ox + 15, cy - 1, 1, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'ufo_saucer') {
    ctx.fillStyle = 'rgba(165,243,252,0.78)';
    ctx.beginPath();
    ctx.arc(cx, oy + 14, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx, oy + 11, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.ellipse(cx, oy + 20, o.w * 0.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (let l = -1; l <= 1; l += 1) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx + l * 13, oy + 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (o.type === 'cloud_thunder') {
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 22, 13, 0, Math.PI * 2);
    ctx.arc(cx, oy + 14, 16, 0, Math.PI * 2);
    ctx.arc(ox + o.w - 16, oy + 22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ddd6fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx - 6, oy + 20, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 6, oy + 20, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, oy + 32);
    ctx.lineTo(cx - 6, oy + 42);
    ctx.lineTo(cx + 4, oy + 44);
    ctx.lineTo(cx - 3, oy + 54);
    ctx.stroke();
  } else if (o.type === 'totem_pillar') {
    ctx.fillStyle = '#d97706';
    drawRoundedRect(ctx, ox + 4, oy + 10, o.w - 8, o.h - 10, 8);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(cx, oy - 4);
    ctx.lineTo(cx + 7, oy + 4);
    ctx.lineTo(cx, oy + 12);
    ctx.lineTo(cx - 7, oy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(ox + 11, oy + 26, 6, 5);
    ctx.fillRect(ox + o.w - 17, oy + 26, 6, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(ox + 12, oy + 44, o.w - 24, 4);
    ctx.fillRect(ox + 12, oy + 60, o.w - 24, 4);
  } else if (o.type === 'meteor_fall') {
    // Crisp target marker on ground
    ctx.strokeStyle = 'rgba(244,63,94,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx - (GROUND_Y - cy) * 0.45, GROUND_Y - 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Clean fiery tail
    ctx.fillStyle = 'rgba(251,146,60,0.45)';
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 9);
    ctx.lineTo(cx + 38, cy - 30);
    ctx.lineTo(cx + 10, cy + 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCollectible(ctx, c, tick) {
  const bob = Math.sin(tick * 0.1 + (c.phase || 0)) * 3;
  const cx = c.x;
  const cy = c.y + bob;

  ctx.save();
  if (c.kind === 'coin') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 9px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 3);
  } else if (c.kind === 'gem') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 10, cy - 1);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 10, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (c.kind === 'star') {
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, cx, cy, 11.5, 5.2, 5);
    ctx.fill();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (c.kind === 'shield') {
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 10, cy - 5);
    ctx.lineTo(cx + 7.5, cy + 7);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 7.5, cy + 7);
    ctx.lineTo(cx - 10, cy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (c.kind === 'magnet') {
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 7.5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 10, cy - 1, 4.8, 7.5);
    ctx.fillRect(cx + 5.2, cy - 1, 4.8, 7.5);
  } else if (c.kind === 'wing_boost') {
    ctx.fillStyle = '#fae8ff';
    ctx.beginPath();
    ctx.ellipse(cx - 7, cy - 2, 8.5, 4.8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 7, cy - 2, 8.5, 4.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    drawStarShape(ctx, cx, cy + 2, 6.5, 3, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawBox3D(ctx, x, y, w, h, mainCol, topCol, sideCol, outline = 'rgba(15,23,42,0.72)') {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(2, Math.round(w));
  const rh = Math.max(2, Math.round(h));
  const bevel = Math.min(3, Math.max(1.5, Math.floor(Math.min(rw, rh) * 0.2)));

  // Main front cube face
  ctx.fillStyle = mainCol;
  ctx.fillRect(rx, ry, rw, rh);

  // Top light bevel face
  if (topCol) {
    ctx.fillStyle = topCol;
    ctx.fillRect(rx, ry, rw, bevel);
  }

  // Right & bottom shadow depth bevel
  if (sideCol) {
    ctx.fillStyle = sideCol;
    ctx.fillRect(rx + rw - bevel, ry + bevel, bevel, rh - bevel);
    ctx.fillRect(rx + bevel, ry + rh - bevel, rw - bevel, bevel);
  }

  // Crisp subtle voxel border
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
  }
}

function drawVoxelAccessory(ctx, accessoryId, hx, hy, tick) {
  if (!accessoryId || accessoryId === 'none') return;
  ctx.save();
  if (accessoryId === 'crown') {
    // 3-prong stepped 3D gold voxel crown with ruby & cyan gem pixels
    drawBox3D(ctx, hx + 4, hy - 7, 20, 7, '#f59e0b', '#fef08a', '#b45309');
    drawBox3D(ctx, hx + 4, hy - 12, 5, 5, '#facc15', '#fef9c3', '#b45309');
    drawBox3D(ctx, hx + 11.5, hy - 14, 5, 7, '#facc15', '#fef9c3', '#b45309');
    drawBox3D(ctx, hx + 19, hy - 12, 5, 5, '#facc15', '#fef9c3', '#b45309');
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(Math.round(hx + 12.5), Math.round(hy - 5), 3, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(Math.round(hx + 6), Math.round(hy - 5), 2.5, 2.5);
    ctx.fillRect(Math.round(hx + 19.5), Math.round(hy - 5), 2.5, 2.5);
  } else if (accessoryId === 'bow') {
    drawBox3D(ctx, hx + 2, hy - 9, 8, 7, '#f472b6', '#fbcfe8', '#be185d');
    drawBox3D(ctx, hx + 16, hy - 9, 8, 7, '#f472b6', '#fbcfe8', '#be185d');
    drawBox3D(ctx, hx + 10, hy - 8, 6, 6, '#fce7f3', '#ffffff', '#db2777');
  } else if (accessoryId === 'goggles') {
    drawBox3D(ctx, hx - 1, hy + 3, 18, 4, '#334155', '#64748b', '#0f172a');
    drawBox3D(ctx, hx + 14, hy + 1, 11, 8, '#0284c7', '#7dd3fc', '#0369a1');
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(Math.round(hx + 16), Math.round(hy + 2.5), 4, 2);
  } else if (accessoryId === 'bunny') {
    const hop = Math.sin(tick * 0.22) * 1.5;
    drawBox3D(ctx, hx + 5, hy - 16 + hop, 6, 16, '#fff1f2', '#ffffff', '#fecdd3');
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(Math.round(hx + 7), Math.round(hy - 13 + hop), 2, 10);
    drawBox3D(ctx, hx + 14, hy - 17 - hop, 6, 17, '#fff1f2', '#ffffff', '#fecdd3');
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(Math.round(hx + 16), Math.round(hy - 14 - hop), 2, 11);
  } else if (accessoryId === 'halo') {
    const bob = Math.sin(tick * 0.14) * 1.6;
    drawBox3D(ctx, hx + 3, hy - 14 + bob, 22, 4, '#facc15', '#fef9c3', '#ca8a04', 'rgba(254,240,138,0.85)');
  }
  ctx.restore();
}

/**
 * Super-Detailed 3D Boxy / Voxel Kawaii T-Rex Renderer:
 * Multi-block articulated voxel dinosaur with 3D beveled cubes, hinged blocky jaw & tiny white teeth,
 * stepped dorsal plates, cream chest armor stripes, blocky T-Rex arms with white claws,
 * articulated stompy legs, stepped scarf, voxel wings (Lv5+), 6 voxel accessories,
 * and expressive KO dizzy-star death state (`e.isDead`)!
 */
function drawBoxyDino(ctx, e, species, accessoryId, tick) {
  const ducking = Boolean(e.ducking) && !e.isDead;
  const isDead = Boolean(e.isDead);
  const inAir = e.y < GROUND_Y - 2;
  const isFever = !isDead && e.feverSec > 0;
  const isTurbo = !isDead && e.turboSec > 0;
  const isDashing = !isDead && e.dashSec > 0;
  const isPowered = isFever || isTurbo || isDashing;

  const baseX = DINO_X;
  const baseY = e.y;

  // Ground contact shadow (shrinks smoothly while airborne)
  const airRatio = Math.max(0.28, 1 - (GROUND_Y - baseY) / 210);
  ctx.fillStyle = 'rgba(2,6,23,0.48)';
  ctx.fillRect(
    Math.round(baseX + 4 + (1 - airRatio) * 16),
    Math.round(GROUND_Y - 1),
    Math.round(44 * airRatio),
    5
  );

  // Sleek horizontal speed ribbon ONLY during Dash / Turbo / Fever
  if (isPowered) {
    ctx.fillStyle = isDashing
      ? 'rgba(34,211,238,0.42)'
      : isFever
        ? 'rgba(253,224,71,0.36)'
        : 'rgba(244,114,182,0.34)';
    ctx.fillRect(Math.round(baseX - 46), Math.round(baseY - (ducking ? 24 : 38)), 44, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(Math.round(baseX - 38), Math.round(baseY - (ducking ? 22 : 36)), 32, 3);
  }

  ctx.save();
  const runBounce = isDead || inAir ? 0 : Math.abs(Math.sin(tick * 0.34)) * -2.5;
  const pivotX = baseX + 24;
  const pivotY = baseY - (ducking ? 18 : 28) + runBounce;
  ctx.translate(pivotX, pivotY);

  if (isDead) {
    ctx.rotate(-0.22); // Cute knocked-back KO tilt!
  } else if (isDashing) {
    ctx.rotate(0.11);
  } else if (inAir) {
    ctx.rotate(Math.max(-0.12, Math.min(0.12, e.vy * 0.0002)));
  }

  const stride = isDead ? 0 : inAir ? 0.55 : Math.sin(tick * 0.38);
  const tailWag = isDead ? 0 : Math.sin(tick * 0.25) * 2.5;

  // 1. Stepped 3-Segment Boxy Voxel Tail (tapered behind torso)
  const tailY = ducking ? -2 : 4;
  drawBox3D(ctx, -25, tailY, 12, 11, species.body, species.bodyLight, species.crest);
  drawBox3D(ctx, -34, tailY - 2 + tailWag * 0.5, 10, 8, species.body, species.bodyLight, species.crest);
  drawBox3D(ctx, -40, tailY - 4 + tailWag, 7, 6, species.bodyLight, species.belly, species.body);
  // Mini dorsal spine block on tail
  drawBox3D(ctx, -23, tailY - 4, 5, 4, species.crest, species.bodyLight, '#0f172a');
  if (species.level >= 3) {
    // Glowing golden voxel star cube at tail tip!
    drawBox3D(ctx, -42, tailY - 6 + tailWag, 5, 5, '#facc15', '#fef9c3', '#b45309');
  }

  // 2. Back Articulated Boxy Leg + Toe Claws
  const backLegX = -8 + stride * 6;
  const legTopY = ducking ? 5 : 13;
  const legH = ducking ? 11 : 15;
  drawBox3D(ctx, backLegX, legTopY, 9, legH - 4, species.crest, species.body, '#0f172a');
  drawBox3D(ctx, backLegX - 1, legTopY + legH - 5, 13, 5, species.crest, species.bodyLight, '#0f172a');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(Math.round(backLegX + 10), Math.round(legTopY + legH - 3), 3, 2.5);

  // 3. Stepped Voxel Chibi Wings (Lv5+ or Fever/Turbo)
  if (species.hasWings || isFever || isTurbo) {
    const flap = isDead ? 0 : Math.sin(tick * 0.38) * 5;
    drawBox3D(ctx, -18, -10 + flap * 0.4, 13, 6, species.belly, '#ffffff', species.crest);
    drawBox3D(ctx, -23, -14 + flap * 0.65, 11, 5, species.bodyLight, '#ffffff', species.crest);
  }

  // 4. Chunky 3D Boxy T-Rex Torso Cube
  const bodyX = ducking ? -16 : -14;
  const bodyY = ducking ? -8 : -9;
  const bodyW = ducking ? 34 : 26;
  const bodyH = ducking ? 17 : 25;
  drawBox3D(ctx, bodyX, bodyY, bodyW, bodyH, species.body, species.bodyLight, species.crest);

  // Layered stepped cream belly armor plates (3 horizontal chest ribs!)
  const bellyX = bodyX + bodyW - 11;
  drawBox3D(ctx, bellyX, bodyY + 3, 10, 5, species.belly, '#ffffff', species.bodyLight, 'rgba(15,23,42,0.32)');
  drawBox3D(ctx, bellyX, bodyY + 9, 10, 5, species.belly, '#ffffff', species.bodyLight, 'rgba(15,23,42,0.32)');
  if (!ducking) {
    drawBox3D(ctx, bellyX, bodyY + 15, 10, 5, species.belly, '#ffffff', species.bodyLight, 'rgba(15,23,42,0.32)');
  }

  // Cute pixel scale studs on flank (or glowing energy core cube for Lv4+)
  if (species.level >= 4) {
    drawBox3D(ctx, bodyX + 5, bodyY + 7, 6, 6, '#38bdf8', '#e0f2fe', '#0284c7');
  } else {
    ctx.fillStyle = species.bodyLight;
    ctx.fillRect(Math.round(bodyX + 5), Math.round(bodyY + 6), 4, 4);
    ctx.fillRect(Math.round(bodyX + 7), Math.round(bodyY + 13), 3, 3);
  }

  // 3 Stepped 3D Boxy Dorsal Spine Plates on back edge!
  for (let sp = 0; sp < 3; sp += 1) {
    const sx = bodyX - 3 + (ducking ? sp * 9 : 0);
    const sy = ducking ? bodyY - 4 : bodyY + 2 + sp * 7;
    drawBox3D(ctx, sx, sy, 5, 5, species.crest, species.bodyLight, '#0f172a');
  }

  // 5. Front Articulated Boxy Leg + White Claws
  const frontLegX = 1 - stride * 6;
  drawBox3D(ctx, frontLegX, legTopY, 9, legH - 4, species.body, species.bodyLight, species.crest);
  drawBox3D(ctx, frontLegX - 1, legTopY + legH - 5, 13, 5, species.bodyLight, species.belly, species.crest);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(frontLegX + 10), Math.round(legTopY + legH - 3), 3, 2.5);

  // 6. Cute Blocky T-Rex Forearm & Tiny Claws
  const armY = ducking ? 1 : 0;
  drawBox3D(ctx, bodyX + bodyW - 2, armY, 10, 5, species.bodyLight, species.belly, species.crest);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(bodyX + bodyW + 7), Math.round(armY + 1), 2.5, 1.5);
  ctx.fillRect(Math.round(bodyX + bodyW + 7), Math.round(armY + 3.2), 2.5, 1.5);

  // 7. Fluttering Stepped Voxel Cloth Scarf around neck
  const scarfWave = isDead ? 0 : Math.sin(tick * 0.28) * 2.5;
  drawBox3D(ctx, bodyX + 2, bodyY - 3, 20, 5, species.scarf, '#ffffff', 'rgba(15,23,42,0.35)');
  drawBox3D(ctx, bodyX - 10, bodyY - 2 + scarfWave * 0.5, 12, 4, species.scarf, '#ffffff', 'rgba(15,23,42,0.35)');
  drawBox3D(ctx, bodyX - 18, bodyY + scarfWave, 9, 4, species.scarf, '#ffffff', 'rgba(15,23,42,0.35)');

  // 8. Hero 3D Boxy T-Rex Head Cube (Snout + Brow + Hinged Jaw + Tiny White Teeth!)
  const hx = ducking ? 10 : -5;
  const hy = ducking ? -14 : -32;
  const hw = 30;
  const hh = 18;

  // Raised blocky head-crest studs
  drawBox3D(ctx, hx + 2, hy - 4, 6, 4, species.crest, species.bodyLight, '#0f172a');
  drawBox3D(ctx, hx + 10, hy - 3, 5, 3, species.crest, species.bodyLight, '#0f172a');

  // Main upper cranium & boxy snout cube
  drawBox3D(ctx, hx, hy, hw, hh, species.bodyLight, species.belly, species.body);

  // Cute blocky nostril dot near front snout edge
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(Math.round(hx + hw - 5), Math.round(hy + 4), 2.5, 2.5);

  // Lower hinged boxy jaw + 3 crisp tiny white teeth!
  const jawDrop = isDead ? 3 : isPowered ? 2 : 0.8;
  drawBox3D(ctx, hx + 4, hy + hh - 1 + jawDrop, 23, 6, species.body, species.bodyLight, species.crest);
  // Crisp cute white voxel teeth peeking down from upper snout!
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(hx + 16), Math.round(hy + hh - 1), 3, 3);
  ctx.fillRect(Math.round(hx + 21), Math.round(hy + hh - 1), 3, 3);
  ctx.fillRect(Math.round(hx + 26), Math.round(hy + hh - 1), 2.5, 2.5);

  // Super-Expressive Boxy Pixel Kawaii Eye
  const ex = Math.round(hx + 13);
  const ey = Math.round(hy + 4);
  const blinking = !isDead && !isPowered && tick % 185 > 179;

  if (isDead) {
    // Crisp Pixel X-Eye for unmistakable KO / Death!
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(ex - 1, ey - 1, 9, 9);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex + 0.5, ey + 0.5);
    ctx.lineTo(ex + 6.5, ey + 6.5);
    ctx.moveTo(ex + 6.5, ey + 0.5);
    ctx.lineTo(ex + 0.5, ey + 6.5);
    ctx.stroke();
  } else if (isFever || e.happySec > 0) {
    // Joyful upturned pixel smile eye ^ ^
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 5);
    ctx.lineTo(ex + 3.5, ey + 1.5);
    ctx.lineTo(ex + 7, ey + 5);
    ctx.stroke();
  } else if (blinking) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ex, ey + 4, 7, 2);
  } else {
    // Glossy voxel square Kawaii eye with double specular highlight pixels!
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex - 1, ey - 1, 9, 9);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ex + 1, ey + 0.5, 6, 6.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex + 4.5, ey + 1.5, 2.2, 2.2);
    ctx.fillRect(ex + 2, ey + 5, 1.3, 1.3);
  }

  // Cute square pixel rosy blush cheek!
  ctx.fillStyle = 'rgba(251,113,133,0.75)';
  ctx.fillRect(Math.round(hx + 8), Math.round(hy + 12), 5, 3);

  // Equipped Wearable Voxel Accessory on Head!
  drawVoxelAccessory(ctx, accessoryId, hx, hy, tick);

  // Spinning golden dizzy stars above head when Dino is KO'd / dead!
  if (isDead) {
    for (let s = 0; s < 3; s += 1) {
      const ang = tick * 0.09 + (s * Math.PI * 2) / 3;
      const sx = hx + 14 + Math.cos(ang) * 16;
      const sy = hy - 14 + Math.sin(ang) * 4;
      ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#fb7185';
      drawStarShape(ctx, sx, sy, 4.5, 2, 4);
      ctx.fill();
    }
  }

  // Clean subtle Boxy Energy Shield Frame when shields > 0 and alive!
  if (!isDead && e.shields > 0) {
    ctx.strokeStyle = 'rgba(103,232,249,0.82)';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(56,189,248,0.09)';
    drawRoundedRect(ctx, -34, -38, 72, 68, 12);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawUpperSkyMotes(ctx, biome, tick, calmMode) {
  if (calmMode) return; // Zero floating foreground motes in Eye-Comfort Calm Mode!
  ctx.save();
  for (let i = 0; i < 6; i += 1) {
    const seed = i * 137.5;
    const px = ((CANVAS_W - ((tick * 0.8 + seed * 11) % (CANVAS_W + 40))) + 20);
    const py = 24 + ((tick * 0.35 + seed * 5) % 92); // Strictly upper sky y <= 116!
    ctx.fillStyle = biome.weather === 'sakura' ? 'rgba(251,207,232,0.42)' : 'rgba(226,232,240,0.34)';
    ctx.beginPath();
    ctx.arc(px, py, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function getSmartCanvasDpr() {
  if (typeof window === 'undefined') return 1;
  const tier = document.documentElement?.getAttribute?.('data-perf-tier') || 'balanced';
  if (tier === 'eco' || tier === 'lite') return 1;
  return Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
}

/**
 * Renders one silky-smooth 60FPS eye-comfort frame of Dino Runner Infinity.
 */
export function renderDinoFrame(canvas, engineState, species, accessoryId, { calmMode = true } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const dpr = getSmartCanvasDpr();
  const targetW = Math.round(CANVAS_W * dpr);
  const targetH = Math.round(CANVAS_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const e = engineState;
  const tick = e.frameTick || 0;
  const { biome, nextBiome, biomeIdx, blend, loopCount } = getInfiniteBiomeAtDistance(e.dist || 0);

  // 1. Ultra-fast cached sky + stars + celestial + matte ground crust (1 single blit!)
  const skyCache = getOrBuildSkyCache(biome, nextBiome, biomeIdx, blend, calmMode);
  if (skyCache) {
    ctx.drawImage(skyCache, 0, 0);
  } else {
    ctx.fillStyle = biome.skyTop;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // 2. Calm, low-contrast slow parallax hills & upper-sky clouds
  drawCalmParallax(ctx, biome, nextBiome, blend, e.scrollPx || 0, calmMode);

  // 3. Optional subtle upper-sky motes (disabled in Eye-Comfort mode)
  drawUpperSkyMotes(ctx, biome, tick, calmMode);

  // 4. Clean track markers, 100m signposts & approaching Knowledge Gate
  drawTrackGuidesAndGate(ctx, biome, e.scrollPx || 0, e.dist || 0, e.nextGateDist || 250, tick);

  // 5. Crisp Collectibles
  for (const c of e.collectibles || []) {
    if (!c.taken) drawCollectible(ctx, c, tick);
  }

  // 6. High-Contrast Readable Obstacles
  for (const o of e.obstacles || []) {
    drawObstacle(ctx, o, tick);
  }

  // 7. Super-Detailed 3D Boxy / Voxel Kawaii T-Rex
  drawBoxyDino(ctx, e, species, accessoryId, tick);

  // 8. Small clean feedback particles (capped <= 14)
  for (const p of e.particles || []) {
    ctx.globalAlpha = Math.max(0, Math.min(0.85, p.life * 2));
    ctx.fillStyle = p.color || '#38bdf8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size || 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 9. Quiet floating milestone popups (max 2, kept high & clean)
  for (const pop of e.popups || []) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pop.life * 1.4));
    ctx.font = '800 12.5px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,15,34,0.82)';
    const w = Math.max(76, pop.text.length * 7.2 + 16);
    drawRoundedRect(ctx, pop.x - w / 2, pop.y - 14, w, 20, 10);
    ctx.fill();
    ctx.fillStyle = pop.color || '#fde047';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  // 10. Quiet On-Canvas Top Status Pills (zero clutter in play area!)
  ctx.save();
  drawRoundedRect(ctx, 14, 12, 184, 24, 12);
  ctx.fillStyle = 'rgba(10,15,34,0.72)';
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 10.5px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${biome.emoji} ${biome.name} • ∞${loopCount}`, 24, 28);

  if (e.feverSec > 0) {
    drawRoundedRect(ctx, CANVAS_W / 2 - 102, 12, 204, 24, 12);
    ctx.fillStyle = 'rgba(219,39,119,0.88)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`🌈 SIÊU FEVER VÔ CỰC ×3 (${e.feverSec.toFixed(1)}s)`, CANVAS_W / 2, 28);
  }

  if (e.combo >= 3) {
    drawRoundedRect(ctx, CANVAS_W - 134, 12, 120, 24, 12);
    ctx.fillStyle = 'rgba(88,28,135,0.8)';
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 COMBO ×${e.combo}`, CANVAS_W - 74, 28);
  }
  ctx.restore();
}
