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

function drawAccessoryOnDino(ctx, accessoryId, headX, headY, tick) {
  if (!accessoryId || accessoryId === 'none') return;
  ctx.save();
  if (accessoryId === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(headX - 10, headY - 12);
    ctx.lineTo(headX - 8, headY - 23);
    ctx.lineTo(headX - 3, headY - 17);
    ctx.lineTo(headX + 2, headY - 25);
    ctx.lineTo(headX + 7, headY - 17);
    ctx.lineTo(headX + 11, headY - 22);
    ctx.lineTo(headX + 10, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(headX + 2, headY - 16, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'bow') {
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(headX - 8, headY - 15, 6.8, 4.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(headX + 7, headY - 15, 6.8, 4.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.arc(headX - 0.5, headY - 15, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'goggles') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(103,232,249,0.55)';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(headX - 13, headY - 9);
    ctx.lineTo(headX - 2, headY - 9);
    ctx.stroke();
  } else if (accessoryId === 'bunny') {
    const wiggle = Math.sin(tick * 0.2) * 1.8;
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.ellipse(headX - 6, headY - 24 + wiggle * 0.4, 4.5, 11, -0.2, 0, Math.PI * 2);
    ctx.ellipse(headX + 4, headY - 25 - wiggle * 0.4, 4.5, 11, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(headX - 6, headY - 24 + wiggle * 0.4, 2.2, 7, -0.2, 0, Math.PI * 2);
    ctx.ellipse(headX + 4, headY - 25 - wiggle * 0.4, 2.2, 7, 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'halo') {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(headX, headY - 23, 14, 4.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKawaiiDino(ctx, e, species, accessoryId, tick) {
  const ducking = Boolean(e.ducking);
  const inAir = e.y < GROUND_Y - 2;
  const isFever = e.feverSec > 0;
  const isTurbo = e.turboSec > 0;
  const isDashing = e.dashSec > 0;
  const isPowered = isFever || isTurbo || isDashing;

  const dinoH = ducking ? 34 : 58;
  const baseX = DINO_X;
  const baseY = e.y;

  // Ground shadow
  const airRatio = Math.max(0.28, 1 - (GROUND_Y - baseY) / 210);
  ctx.fillStyle = 'rgba(2,6,23,0.45)';
  ctx.beginPath();
  ctx.ellipse(baseX + 22, GROUND_Y + 2, 23 * airRatio, 5.5 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // Single sleek speed ribbon behind Dino when powered (clean — ZERO double-ghost visual clutter!)
  if (isPowered) {
    ctx.fillStyle = isFever ? 'rgba(253,224,71,0.34)' : isDashing ? 'rgba(34,211,238,0.42)' : 'rgba(244,114,182,0.34)';
    drawRoundedRect(ctx, baseX - 54, baseY - dinoH * 0.56, 56, 12, 6);
    ctx.fill();
  }

  ctx.save();
  const bounceY = inAir ? 0 : Math.abs(Math.sin(tick * 0.3)) * -2.8;
  const tilt = isDashing ? 0.12 : inAir ? Math.max(-0.14, Math.min(0.14, e.vy * 0.00022)) : 0;
  ctx.translate(baseX + 22, baseY - dinoH / 2 + bounceY);
  ctx.rotate(tilt);

  const bodyW = ducking ? 54 : 38;
  const bodyH = ducking ? 26 : 34;

  // Serene soft halo during Fever / Lv8+ (zero strobing)
  if (species.hasPrismAura || isFever) {
    ctx.fillStyle = isFever ? 'rgba(253,224,71,0.18)' : 'rgba(244,114,182,0.12)';
    ctx.beginPath();
    ctx.arc(0, -2, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute wagging tail
  const tailWag = Math.sin(tick * 0.24) * 3;
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.moveTo(-bodyW * 0.42, 4);
  ctx.quadraticCurveTo(-bodyW * 0.84, -2 + tailWag, -bodyW * 0.94, -7 + tailWag);
  ctx.quadraticCurveTo(-bodyW * 0.76, 12 + tailWag * 0.5, -bodyW * 0.32, 13);
  ctx.closePath();
  ctx.fill();

  // Cute flapping chibi wing (Lv5+ or Wing Boost / Fever)
  if (species.hasWings || isFever || isTurbo) {
    const wingFlap = Math.sin(tick * 0.36) * 7;
    ctx.fillStyle = isFever ? '#fae8ff' : species.belly;
    ctx.beginPath();
    ctx.ellipse(-8, -8 + wingFlap * 0.35, 14, 6.5, -0.5 + wingFlap * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = species.crest;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  // Cute rounded back spikes
  ctx.fillStyle = species.crest;
  for (let sp = 0; sp < 3; sp += 1) {
    ctx.beginPath();
    ctx.arc(-13 + sp * 7, -bodyH * 0.42 + sp * 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Back leg
  const legPhase = inAir ? 0.5 : Math.sin(tick * 0.34);
  ctx.fillStyle = species.crest;
  drawRoundedRect(ctx, -9 + legPhase * 5.5, bodyH * 0.34, 10, 12, 5);
  ctx.fill();

  // Crisp round Kawaii body with subtle rim highlight
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.ellipse(0, 2, bodyW * 0.5, bodyH * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Soft cream belly patch
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(6, 6, bodyW * 0.27, bodyH * 0.33, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Front leg & tiny waving arm
  ctx.fillStyle = species.bodyLight;
  drawRoundedRect(ctx, 2 - legPhase * 5.5, bodyH * 0.34, 10, 12, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(15, 3, 6.2, 3.4, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering cloth scarf
  const scarfWave = Math.sin(tick * 0.26) * 3;
  ctx.fillStyle = species.scarf;
  ctx.beginPath();
  ctx.moveTo(-4, ducking ? -6 : -10);
  ctx.quadraticCurveTo(-22, -13 + scarfWave, -33, -6 + scarfWave);
  ctx.lineTo(-30, 1.5 + scarfWave);
  ctx.quadraticCurveTo(-16, -4 + scarfWave * 0.5, 8, ducking ? -2 : -5);
  ctx.closePath();
  ctx.fill();

  // Round adorable Kawaii Head
  const headX = ducking ? 20 : 10;
  const headY = ducking ? -6 : -19;
  ctx.fillStyle = species.bodyLight;
  ctx.beginPath();
  ctx.ellipse(headX, headY, 18, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Sparkling expressive eye
  const blinking = !isPowered && tick % 190 > 183;
  const eyeX = headX + 7;
  const eyeY = headY - 2;
  if (isFever || e.happySec > 0) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 1, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (blinking) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(eyeX - 4, eyeY);
    ctx.lineTo(eyeX + 4, eyeY);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 1.4, eyeY - 1.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy Kawaii blush & tiny smile
  ctx.fillStyle = 'rgba(251,113,133,0.62)';
  ctx.beginPath();
  ctx.ellipse(headX + 2, headY + 4.5, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(headX + 10.5, headY + 3.5, 3, 0.15, Math.PI * 0.85);
  ctx.stroke();

  // Equipped Wearable Accessory
  drawAccessoryOnDino(ctx, accessoryId, headX, headY, tick);

  // Clean subtle Bubble Shield ring
  if (e.shields > 0) {
    ctx.strokeStyle = 'rgba(103,232,249,0.78)';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(56,189,248,0.1)';
    ctx.beginPath();
    ctx.arc(2, -4, 34, 0, Math.PI * 2);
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

  // 7. Crisp Kawaii Chibi Dino
  drawKawaiiDino(ctx, e, species, accessoryId, tick);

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
