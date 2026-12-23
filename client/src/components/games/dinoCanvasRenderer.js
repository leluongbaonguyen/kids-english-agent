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
  if (t <= 0.001) return hexA;
  if (t >= 0.999) return hexB;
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

function drawCelestial(ctx, biome, tick, blend) {
  ctx.save();
  ctx.globalAlpha = 1 - blend * 0.65;
  const cx = CANVAS_W - 148;
  const cy = 78;

  if (biome.celestial === 'moon_rainbow') {
    // Pastel rainbow arc in sky
    const rainbowCols = [
      'rgba(244,114,182,0.16)',
      'rgba(251,191,36,0.15)',
      'rgba(52,211,153,0.15)',
      'rgba(56,189,248,0.15)',
      'rgba(167,139,250,0.16)'
    ];
    rainbowCols.forEach((col, idx) => {
      ctx.beginPath();
      ctx.arc(CANVAS_W * 0.44, GROUND_Y + 35, 255 - idx * 10, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = col;
      ctx.lineWidth = 8;
      ctx.stroke();
    });
    // Soft moon halo + crescent
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 68);
    glow.addColorStop(0, 'rgba(254,240,138,0.45)');
    glow.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome.skyTop;
    ctx.beginPath();
    ctx.arc(cx + 11, cy - 5, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (biome.celestial === 'full_moon') {
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 85);
    glow.addColorStop(0, 'rgba(252,231,243,0.42)');
    glow.addColorStop(1, 'rgba(244,114,182,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdf2f8';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,114,182,0.16)';
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 8, 8, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 7, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (biome.celestial === 'twin_suns') {
    const g1 = ctx.createRadialGradient(cx, cy + 6, 6, cx, cy + 6, 76);
    g1.addColorStop(0, 'rgba(254,215,170,0.65)');
    g1.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(cx - 46, cy - 14, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (biome.celestial === 'aurora') {
    // Flowing silky Aurora Borealis curtains
    for (let band = 0; band < 3; band += 1) {
      ctx.beginPath();
      const baseY = 58 + band * 22;
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= CANVAS_W; x += 40) {
        const y = baseY + Math.sin(x * 0.008 + tick * 0.025 + band * 1.4) * 18;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        band === 0 ? 'rgba(52,211,153,0.24)' : band === 1 ? 'rgba(56,189,248,0.22)' : 'rgba(192,132,252,0.2)';
      ctx.lineWidth = 22 - band * 4;
      ctx.stroke();
    }
  } else if (biome.celestial === 'sunbeams') {
    for (let i = 0; i < 5; i += 1) {
      const bx = 120 + i * 175 + Math.sin(tick * 0.02 + i) * 14;
      const beam = ctx.createLinearGradient(bx, 0, bx - 40, GROUND_Y);
      beam.addColorStop(0, 'rgba(153,246,228,0.18)');
      beam.addColorStop(1, 'rgba(153,246,228,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(bx - 16, 0);
      ctx.lineTo(bx + 26, 0);
      ctx.lineTo(bx - 10, GROUND_Y);
      ctx.lineTo(bx - 76, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (biome.celestial === 'eclipse') {
    const glow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 78);
    glow.addColorStop(0, 'rgba(251,146,60,0.75)');
    glow.addColorStop(0.5, 'rgba(244,63,94,0.28)');
    glow.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c0d24';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (biome.celestial === 'cyber_grid_sun') {
    const g = ctx.createLinearGradient(cx, cy - 36, cx, cy + 36);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.55, '#f472b6');
    g.addColorStop(1, '#a855f7');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fill();
    // Synthwave horizontal scan cuts
    ctx.fillStyle = biome.skyMid;
    for (let s = 4; s <= 28; s += 8) {
      ctx.fillRect(cx - 40, cy + s, 80, 2.8);
    }
  } else {
    // Ringed Saturn planet for Infinite Nebula
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 88);
    glow.addColorStop(0, 'rgba(232,121,249,0.45)');
    glow.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.fill();

    // Back ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);
    ctx.strokeStyle = 'rgba(253,224,71,0.58)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 13, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Planet body
    const pg = ctx.createLinearGradient(cx - 28, cy - 28, cx + 28, cy + 28);
    pg.addColorStop(0, '#f0abfc');
    pg.addColorStop(0.5, '#a855f7');
    pg.addColorStop(1, '#4c1d95');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Front ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);
    ctx.strokeStyle = 'rgba(103,232,249,0.75)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 13, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawParallaxScenery(ctx, biome, nextBiome, blend, scrollPx, tick) {
  const farColor = lerpColor(biome.farHill, nextBiome.farHill, blend);
  const midColor = lerpColor(biome.midHill, nextBiome.midHill, blend);

  // Far landmarks layer (0.12x parallax)
  const farOffset = (scrollPx * 0.12) % 320;
  ctx.fillStyle = farColor;
  for (let i = -1; i <= Math.ceil(CANVAS_W / 320) + 1; i += 1) {
    const bx = i * 320 - farOffset;
    if (biome.landmark === 'pyramids') {
      ctx.beginPath();
      ctx.moveTo(bx + 20, GROUND_Y);
      ctx.lineTo(bx + 105, GROUND_Y - 102);
      ctx.lineTo(bx + 190, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + 150, GROUND_Y);
      ctx.lineTo(bx + 225, GROUND_Y - 72);
      ctx.lineTo(bx + 300, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    } else if (biome.landmark === 'cyber_city') {
      const heights = [96, 128, 76, 142, 88, 114];
      heights.forEach((h, idx) => {
        const rx = bx + idx * 52 + 6;
        ctx.fillStyle = farColor;
        ctx.fillRect(rx, GROUND_Y - h, 40, h);
        // Tiny neon building windows
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(34,211,238,0.28)' : 'rgba(244,114,182,0.26)';
        for (let wy = GROUND_Y - h + 10; wy < GROUND_Y - 18; wy += 14) {
          ctx.fillRect(rx + 6, wy, 10, 5);
          ctx.fillRect(rx + 22, wy, 10, 5);
        }
      });
      ctx.fillStyle = farColor;
    } else if (biome.landmark === 'sky_islands') {
      const iy = 148 + Math.sin(tick * 0.02 + i) * 6;
      ctx.beginPath();
      ctx.ellipse(bx + 120, iy, 64, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + 68, iy + 6);
      ctx.lineTo(bx + 120, iy + 52);
      ctx.lineTo(bx + 172, iy + 6);
      ctx.closePath();
      ctx.fill();
      // Stardust waterfall
      ctx.fillStyle = 'rgba(232,121,249,0.22)';
      ctx.fillRect(bx + 114, iy + 14, 12, GROUND_Y - iy - 14);
      ctx.fillStyle = farColor;
    } else if (biome.landmark === 'snow_peaks' || biome.landmark === 'fuji_pagoda') {
      // Iconic mountain silhouette + snow cap
      ctx.beginPath();
      ctx.moveTo(bx, GROUND_Y);
      ctx.lineTo(bx + 125, GROUND_Y - 118);
      ctx.lineTo(bx + 265, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      // Snow cap highlight
      ctx.fillStyle = 'rgba(241,245,249,0.2)';
      ctx.beginPath();
      ctx.moveTo(bx + 125, GROUND_Y - 118);
      ctx.lineTo(bx + 94, GROUND_Y - 82);
      ctx.lineTo(bx + 112, GROUND_Y - 76);
      ctx.lineTo(bx + 125, GROUND_Y - 86);
      ctx.lineTo(bx + 140, GROUND_Y - 76);
      ctx.lineTo(bx + 157, GROUND_Y - 82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = farColor;
    } else {
      // Dreamy rounded mountain hills + fairytale castle spire
      ctx.beginPath();
      ctx.arc(bx + 95, GROUND_Y + 20, 128, Math.PI, 0);
      ctx.arc(bx + 235, GROUND_Y + 30, 108, Math.PI, 0);
      ctx.fill();
      if (biome.landmark === 'hills_castle' && i % 2 === 0) {
        ctx.fillRect(bx + 84, GROUND_Y - 122, 22, 28);
        ctx.beginPath();
        ctx.moveTo(bx + 80, GROUND_Y - 122);
        ctx.lineTo(bx + 95, GROUND_Y - 144);
        ctx.lineTo(bx + 110, GROUND_Y - 122);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Auspicious silk cloud veins (vân mây) & Kawaii puffy clouds (0.22x parallax)
  const cloudOffset = (scrollPx * 0.22) % 360;
  ctx.strokeStyle = biome.cloudColor;
  ctx.lineWidth = 2.2;
  for (let c = -1; c <= Math.ceil(CANVAS_W / 360) + 1; c += 1) {
    const cx = c * 360 - cloudOffset;
    const cy = 74 + (Math.abs(c) % 2) * 38;
    // Soft puffy Kawaii cloud
    ctx.fillStyle = biome.cloudColor;
    ctx.beginPath();
    ctx.arc(cx + 42, cy, 16, 0, Math.PI * 2);
    ctx.arc(cx + 62, cy - 8, 22, 0, Math.PI * 2);
    ctx.arc(cx + 86, cy - 2, 18, 0, Math.PI * 2);
    ctx.arc(cx + 104, cy + 4, 12, 0, Math.PI * 2);
    ctx.fill();

    // Flowing cloud-vein curl
    ctx.beginPath();
    ctx.moveTo(cx + 130, cy + 16);
    ctx.bezierCurveTo(cx + 185, cy - 6, cx + 235, cy + 32, cx + 295, cy + 10);
    ctx.stroke();
  }

  // Midground rolling hills (0.34x parallax)
  const midOffset = (scrollPx * 0.34) % 260;
  ctx.fillStyle = midColor;
  for (let m = -1; m <= Math.ceil(CANVAS_W / 260) + 1; m += 1) {
    const mx = m * 260 - midOffset;
    ctx.beginPath();
    ctx.arc(mx + 68, GROUND_Y + 26, 86, Math.PI, 0);
    ctx.arc(mx + 195, GROUND_Y + 34, 78, Math.PI, 0);
    ctx.fill();
  }
}

function drawGroundAndMilestones(ctx, biome, nextBiome, blend, scrollPx, dist, nextGateDist, tick) {
  const groundTop = lerpColor(biome.groundTop, nextBiome.groundTop, blend);
  const groundBottom = lerpColor(biome.groundBottom, nextBiome.groundBottom, blend);
  const railColor = lerpColor(biome.railColor, nextBiome.railColor, blend);

  // Main ground crust
  const gGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  gGrad.addColorStop(0, groundTop);
  gGrad.addColorStop(1, groundBottom);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

  // Decorative scalloped top turf / crystal edge
  ctx.fillStyle = railColor;
  ctx.fillRect(0, GROUND_Y - 2, CANVAS_W, 4);
  ctx.fillStyle = biome.railGlow;
  ctx.fillRect(0, GROUND_Y + 2, CANVAS_W, 5);

  // Foreground scrolling pebbles, grass tufts & speed ticks (1.0x speed)
  const tile = 72;
  const off = scrollPx % tile;
  for (let gx = -off; gx < CANVAS_W + tile; gx += tile) {
    // Glowing neon speed dash
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    drawRoundedRect(ctx, gx + 10, GROUND_Y + 14, 24, 4, 2);
    ctx.fill();

    // Cute pebble / star speck
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.arc(gx + 52, GROUND_Y + 28, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Cute tiny grass / crystal tuft right on top edge
    ctx.strokeStyle = railColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(gx + 34, GROUND_Y - 2);
    ctx.lineTo(gx + 30, GROUND_Y - 8);
    ctx.moveTo(gx + 34, GROUND_Y - 2);
    ctx.lineTo(gx + 39, GROUND_Y - 9);
    ctx.stroke();
  }

  // Cute 100m Milestone Signposts passing along the track!
  const nextSignM = Math.ceil(Math.max(1, dist) / 100) * 100;
  for (const signM of [nextSignM - 100, nextSignM]) {
    if (signM <= 0) continue;
    const deltaM = signM - dist;
    const signX = DINO_X + deltaM * 18;
    if (signX > -40 && signX < CANVAS_W + 40) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(signX - 2, GROUND_Y - 34, 4, 34);
      drawRoundedRect(ctx, signX - 24, GROUND_Y - 52, 48, 20, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = railColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${signM}m`, signX, GROUND_Y - 39);
    }
  }

  // Glowing Knowledge Gate Portal visually approaching when within 52m!
  const distToGate = nextGateDist - dist;
  if (distToGate > -4 && distToGate <= 52) {
    const gateX = DINO_X + 26 + distToGate * 18;
    if (gateX > -40 && gateX < CANVAS_W + 80) {
      const pulse = 0.75 + Math.sin(tick * 0.14) * 0.25;
      // Glowing arch portal
      ctx.save();
      ctx.strokeStyle = `rgba(34,211,238,${pulse})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 72, 34, Math.PI, 0);
      ctx.moveTo(gateX - 34, GROUND_Y - 72);
      ctx.lineTo(gateX - 34, GROUND_Y);
      ctx.moveTo(gateX + 34, GROUND_Y - 72);
      ctx.lineTo(gateX + 34, GROUND_Y);
      ctx.stroke();

      // Inner swirling energy field
      const pg = ctx.createLinearGradient(gateX, GROUND_Y - 105, gateX, GROUND_Y);
      pg.addColorStop(0, 'rgba(244,114,182,0.45)');
      pg.addColorStop(0.5, 'rgba(34,211,238,0.32)');
      pg.addColorStop(1, 'rgba(250,204,21,0.18)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 72, 30, Math.PI, 0);
      ctx.lineTo(gateX + 30, GROUND_Y);
      ctx.lineTo(gateX - 30, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Floating Gate Badge
      drawRoundedRect(ctx, gateX - 46, GROUND_Y - 134, 92, 22, 11);
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⛩️ CỔNG TRI THỨC', gateX, GROUND_Y - 120);
      ctx.restore();
    }
  }
}

function drawObstacle(ctx, o, tick) {
  const ox = o.x;
  const oy = GROUND_Y - o.h - (o.yOffset || 0);
  const cx = ox + o.w / 2;
  const cy = oy + o.h / 2;

  ctx.save();
  if (o.type === 'cactus_cute') {
    const stems = o.w > 44 ? 2 : 1;
    for (let s = 0; s < stems; s += 1) {
      const sx = ox + (stems === 2 ? s * 22 + 4 : 8);
      const sw = 20;
      const sh = s === 1 ? o.h * 0.78 : o.h;
      const sy = GROUND_Y - sh;

      // Soft rounded cactus trunk
      const cg = ctx.createLinearGradient(sx, sy, sx + sw, sy);
      cg.addColorStop(0, '#34d399');
      cg.addColorStop(0.55, '#10b981');
      cg.addColorStop(1, '#047857');
      ctx.fillStyle = cg;
      drawRoundedRect(ctx, sx, sy, sw, sh, 10);
      ctx.fill();

      // Cute side arms
      drawRoundedRect(ctx, sx - 8, sy + 14, 10, 14, 5);
      ctx.fill();
      drawRoundedRect(ctx, sx + sw - 2, sy + 20, 10, 13, 5);
      ctx.fill();

      // Cute Kawaii face on main cactus
      if (s === 0) {
        ctx.fillStyle = '#064e3b';
        ctx.beginPath();
        ctx.arc(sx + 6, sy + 16, 2, 0, Math.PI * 2);
        ctx.arc(sx + 14, sy + 16, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.ellipse(sx + 4, sy + 19, 2.5, 1.5, 0, 0, Math.PI * 2);
        ctx.ellipse(sx + 16, sy + 19, 2.5, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Flower crown on top
        ctx.fillStyle = '#fb7185';
        for (let p = 0; p < 5; p += 1) {
          const ang = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(sx + 10 + Math.cos(ang) * 4.5, sy - 2 + Math.sin(ang) * 4.5, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx + 10, sy - 2, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (o.type === 'crystal_spire') {
    const shards = [
      { dx: 12, w: 20, h: o.h, c1: '#67e8f9', c2: '#0284c7' },
      { dx: 2, w: 14, h: o.h * 0.65, c1: '#c084fc', c2: '#7e22ce' },
      { dx: 28, w: 14, h: o.h * 0.72, c1: '#a5f3fc', c2: '#0891b2' }
    ];
    shards.forEach((sh) => {
      const sy = GROUND_Y - sh.h;
      const sg = ctx.createLinearGradient(ox + sh.dx, sy, ox + sh.dx + sh.w, GROUND_Y);
      sg.addColorStop(0, sh.c1);
      sg.addColorStop(1, sh.c2);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(ox + sh.dx + sh.w / 2, sy);
      ctx.lineTo(ox + sh.dx + sh.w, sy + sh.h * 0.32);
      ctx.lineTo(ox + sh.dx + sh.w * 0.85, GROUND_Y);
      ctx.lineTo(ox + sh.dx + sh.w * 0.15, GROUND_Y);
      ctx.lineTo(ox + sh.dx, sy + sh.h * 0.32);
      ctx.closePath();
      ctx.fill();
      // Facet highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(ox + sh.dx + sh.w / 2, sy + 2);
      ctx.lineTo(ox + sh.dx + sh.w * 0.52, GROUND_Y - 2);
      ctx.lineTo(ox + sh.dx + sh.w * 0.18, sy + sh.h * 0.34);
      ctx.closePath();
      ctx.fill();
    });
  } else if (o.type === 'mushroom_bounce') {
    const squash = o.bounceAnim > 0 ? Math.sin(o.bounceAnim * Math.PI) * 7 : 0;
    // Creamy bouncy stem
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, cx - 12, oy + 16 + squash, 24, o.h - 16 - squash, 8);
    ctx.fill();
    // Cute Kawaii eyes on stem
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(cx - 4, oy + 28 + squash * 0.5, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 4, oy + 28 + squash * 0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Plump polka-dot pink-red cap
    const capG = ctx.createLinearGradient(ox, oy + squash, ox, oy + 22 + squash);
    capG.addColorStop(0, '#fb7185');
    capG.addColorStop(1, '#e11d48');
    ctx.fillStyle = capG;
    ctx.beginPath();
    ctx.ellipse(cx, oy + 18 + squash, o.w * 0.54, 17, 0, Math.PI, 0);
    ctx.lineTo(cx + o.w * 0.54, oy + 21 + squash);
    ctx.quadraticCurveTo(cx, oy + 26 + squash, cx - o.w * 0.54, oy + 21 + squash);
    ctx.closePath();
    ctx.fill();

    // Polka dots
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(cx - 14, oy + 12 + squash, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 1, oy + 7 + squash, 5, 0, Math.PI * 2);
    ctx.arc(cx + 15, oy + 13 + squash, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Floating UP bounce chevron cue above mushroom!
    const bob = Math.sin(tick * 0.14) * 3;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 7, oy - 6 + bob);
    ctx.lineTo(cx, oy - 13 + bob);
    ctx.lineTo(cx + 7, oy - 6 + bob);
    ctx.stroke();
  } else if (o.type === 'ice_spike') {
    for (let i = 0; i < 2; i += 1) {
      const ix = ox + i * 22;
      const ih = i === 0 ? o.h : o.h * 0.84;
      const ig = ctx.createLinearGradient(ix, GROUND_Y - ih, ix + 22, GROUND_Y);
      ig.addColorStop(0, '#ecfeff');
      ig.addColorStop(0.45, '#67e8f9');
      ig.addColorStop(1, '#0284c7');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.moveTo(ix + 11, GROUND_Y - ih);
      ctx.lineTo(ix + 24, GROUND_Y);
      ctx.lineTo(ix, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (o.type === 'rolling_boulder') {
    const r = o.w / 2;
    ctx.translate(cx, cy);
    ctx.rotate(-tick * 0.16);
    const bg = ctx.createRadialGradient(-5, -5, 3, 0, 0, r);
    bg.addColorStop(0, '#c4b5fd');
    bg.addColorStop(0.55, '#6d28d9');
    bg.addColorStop(1, '#3b0764');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    drawStarShape(ctx, 0, 0, r * 0.62, r * 0.28, 4, 0);
    ctx.stroke();
  } else if (o.type === 'laser_gate') {
    // Twin hovering plasma emitter posts + crackling horizontal laser bar (duck under!)
    const beamY = oy + o.h / 2;
    const pulse = 0.72 + Math.sin(tick * 0.28) * 0.28;
    // Outer neon plasma glow
    ctx.fillStyle = `rgba(34,211,238,${0.32 * pulse})`;
    drawRoundedRect(ctx, ox + 4, oy + 4, o.w - 8, o.h - 8, 10);
    ctx.fill();
    // Core hot beam
    ctx.fillStyle = '#e0f2fe';
    drawRoundedRect(ctx, ox + 6, beamY - 4, o.w - 12, 8, 4);
    ctx.fill();
    // Left & right cyber emitter pods
    [ox, ox + o.w - 10].forEach((px) => {
      ctx.fillStyle = '#1e293b';
      drawRoundedRect(ctx, px, oy, 10, o.h, 4);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(px + 5, beamY, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    // Helpful slide chevron under beam
    ctx.fillStyle = 'rgba(103,232,249,0.8)';
    ctx.font = 'bold 9px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↓ CÚI', cx, GROUND_Y - 8);
  } else if (o.type === 'lava_geyser') {
    // Dark volcanic vent base
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.moveTo(ox + 6, GROUND_Y - 16);
    ctx.lineTo(ox + o.w - 6, GROUND_Y - 16);
    ctx.lineTo(ox + o.w, GROUND_Y);
    ctx.lineTo(ox, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Rising molten plume
    const wobble = Math.sin(tick * 0.25 + o.phase) * 4;
    const lg = ctx.createLinearGradient(cx, oy, cx, GROUND_Y - 12);
    lg.addColorStop(0, '#fef08a');
    lg.addColorStop(0.45, '#fb923c');
    lg.addColorStop(1, '#e11d48');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(ox + 10, GROUND_Y - 14);
    ctx.quadraticCurveTo(ox + 4, oy + 16, cx + wobble * 0.5, oy);
    ctx.quadraticCurveTo(ox + o.w - 4, oy + 16, ox + o.w - 10, GROUND_Y - 14);
    ctx.closePath();
    ctx.fill();
    // Bubbling lava drops
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(cx - 6, oy + 14 + wobble, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 8, oy + 24 - wobble, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'pterosaur') {
    const flap = Math.sin(tick * 0.34 + o.phase) * 12;
    // Cute flapping wings
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.quadraticCurveTo(cx + 8, cy - 18 + flap, cx + 24, cy - 10 + flap);
    ctx.lineTo(cx + 14, cy + 4);
    ctx.closePath();
    ctx.fill();
    // Plump oval body
    const pg = ctx.createLinearGradient(ox, oy, ox + o.w, oy + o.h);
    pg.addColorStop(0, '#fb7185');
    pg.addColorStop(1, '#ec4899');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 2, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute beak pointing left
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(ox + 12, cy - 3);
    ctx.lineTo(ox - 2, cy + 2);
    ctx.lineTo(ox + 12, cy + 7);
    ctx.closePath();
    ctx.fill();
    // Head crest
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 6);
    ctx.lineTo(cx + 6, cy - 14);
    ctx.lineTo(cx + 4, cy - 4);
    ctx.closePath();
    ctx.fill();
    // Shiny cute eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ox + 16, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ox + 15, cy - 1, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'ufo_saucer') {
    // Glowing tractor beam under UFO
    const bg = ctx.createLinearGradient(cx, oy + o.h, cx, GROUND_Y);
    bg.addColorStop(0, 'rgba(34,211,238,0.28)');
    bg.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(cx - 12, oy + o.h - 4);
    ctx.lineTo(cx + 12, oy + o.h - 4);
    ctx.lineTo(cx + 28, Math.min(GROUND_Y, oy + o.h + 52));
    ctx.lineTo(cx - 28, Math.min(GROUND_Y, oy + o.h + 52));
    ctx.closePath();
    ctx.fill();

    // Glass dome
    ctx.fillStyle = 'rgba(165,243,252,0.75)';
    ctx.beginPath();
    ctx.arc(cx, oy + 14, 15, Math.PI, 0);
    ctx.fill();
    // Tiny smiling Kawaii alien inside dome!
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx, oy + 11, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx - 2.5, oy + 10, 1.4, 0, Math.PI * 2);
    ctx.arc(cx + 2.5, oy + 10, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Glossy purple-silver saucer rim
    const ug = ctx.createLinearGradient(ox, oy + 12, ox, oy + o.h);
    ug.addColorStop(0, '#e879f9');
    ug.addColorStop(0.5, '#9333ea');
    ug.addColorStop(1, '#3b0764');
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.ellipse(cx, oy + 20, o.w * 0.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blinking rim lights
    for (let l = -2; l <= 2; l += 1) {
      ctx.fillStyle = (Math.floor(tick / 6) + l) % 2 === 0 ? '#fde047' : '#22d3ee';
      ctx.beginPath();
      ctx.arc(cx + l * 10, oy + 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (o.type === 'cloud_thunder') {
    // Grumpy cute storm cloud
    const cg = ctx.createLinearGradient(ox, oy, ox, oy + o.h);
    cg.addColorStop(0, '#a78bfa');
    cg.addColorStop(1, '#4c1d95');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 22, 13, 0, Math.PI * 2);
    ctx.arc(cx, oy + 14, 16, 0, Math.PI * 2);
    ctx.arc(ox + o.w - 16, oy + 22, 13, 0, Math.PI * 2);
    ctx.fill();
    // Cute grumpy eyes & blush
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx - 6, oy + 20, 2.3, 0, Math.PI * 2);
    ctx.arc(cx + 6, oy + 20, 2.3, 0, Math.PI * 2);
    ctx.fill();
    // Crackling lightning zigzag under cloud
    const flash = Math.sin(tick * 0.4 + o.phase) > -0.2;
    if (flash) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, oy + 32);
      ctx.lineTo(cx - 7, oy + 42);
      ctx.lineTo(cx + 4, oy + 45);
      ctx.lineTo(cx - 4, oy + 58);
      ctx.stroke();
    }
  } else if (o.type === 'totem_pillar') {
    // Tall carved golden-amber ancient rune pillar
    const tg = ctx.createLinearGradient(ox, oy, ox + o.w, oy);
    tg.addColorStop(0, '#f59e0b');
    tg.addColorStop(0.5, '#b45309');
    tg.addColorStop(1, '#78350f');
    ctx.fillStyle = tg;
    drawRoundedRect(ctx, ox + 4, oy + 10, o.w - 8, o.h - 10, 8);
    ctx.fill();
    // Floating cyan rune diamond on top
    const bob = Math.sin(tick * 0.14) * 3;
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(cx, oy - 6 + bob);
    ctx.lineTo(cx + 8, oy + 4 + bob);
    ctx.lineTo(cx, oy + 14 + bob);
    ctx.lineTo(cx - 8, oy + 4 + bob);
    ctx.closePath();
    ctx.fill();
    // Glowing carved totem face & chevrons
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(ox + 11, oy + 26, 6, 5);
    ctx.fillRect(ox + o.w - 17, oy + 26, 6, 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(ox + 12, oy + 42, o.w - 24, 4);
    ctx.fillRect(ox + 12, oy + 56, o.w - 24, 4);
    ctx.fillRect(ox + 12, oy + 68, o.w - 24, 4);
  } else if (o.type === 'meteor_fall') {
    // Warning reticle on ground directly below landing trajectory
    const groundPulse = 0.55 + Math.sin(tick * 0.35) * 0.4;
    ctx.strokeStyle = `rgba(244,63,94,${groundPulse})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx - (GROUND_Y - cy) * 0.45, GROUND_Y - 2, 18, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Fiery diagonal tail
    const tailG = ctx.createLinearGradient(cx, cy, cx + 44, cy - 36);
    tailG.addColorStop(0, 'rgba(251,146,60,0.85)');
    tailG.addColorStop(0.5, 'rgba(244,63,94,0.45)');
    tailG.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = tailG;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 10);
    ctx.lineTo(cx + 46, cy - 38);
    ctx.lineTo(cx + 12, cy + 12);
    ctx.closePath();
    ctx.fill();

    // Glowing meteor core
    const mg = ctx.createRadialGradient(cx - 4, cy - 4, 3, cx, cy, 20);
    mg.addColorStop(0, '#fef08a');
    mg.addColorStop(0.55, '#fb923c');
    mg.addColorStop(1, '#be123c');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCollectible(ctx, c, tick) {
  const bob = Math.sin(tick * 0.14 + (c.phase || 0)) * 4;
  const cx = c.x;
  const cy = c.y + bob;

  ctx.save();
  if (c.kind === 'coin') {
    // Golden Kawaii Dino Coin with sparkle
    ctx.fillStyle = 'rgba(251,191,36,0.28)';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    const cg = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, 10);
    cg.addColorStop(0, '#fef9c3');
    cg.addColorStop(0.6, '#fbbf24');
    cg.addColorStop(1, '#d97706');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 9px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 3.2);
  } else if (c.kind === 'gem') {
    ctx.fillStyle = 'rgba(56,189,248,0.32)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    const gg = ctx.createLinearGradient(cx - 10, cy - 11, cx + 10, cy + 12);
    gg.addColorStop(0, '#e0f2fe');
    gg.addColorStop(0.45, '#38bdf8');
    gg.addColorStop(1, '#6366f1');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 11, cy - 2);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 11, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (c.kind === 'star') {
    ctx.fillStyle = 'rgba(244,114,182,0.32)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, cx, cy, 12, 5.5, 5, -Math.PI / 2 + Math.sin(tick * 0.08) * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (c.kind === 'shield') {
    ctx.fillStyle = 'rgba(52,211,153,0.3)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 11, cy - 6);
    ctx.lineTo(cx + 8, cy + 7);
    ctx.lineTo(cx, cy + 13);
    ctx.lineTo(cx - 8, cy + 7);
    ctx.lineTo(cx - 11, cy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (c.kind === 'magnet') {
    ctx.fillStyle = 'rgba(251,113,133,0.32)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 10.5, cy - 1, 5, 8);
    ctx.fillRect(cx + 5.5, cy - 1, 5, 8);
  } else if (c.kind === 'wing_boost') {
    ctx.fillStyle = 'rgba(232,121,249,0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    // Cute rainbow angel wing pair
    ctx.fillStyle = '#fae8ff';
    ctx.beginPath();
    ctx.ellipse(cx - 7, cy - 2, 9, 5, -0.45, 0, Math.PI * 2);
    ctx.ellipse(cx + 7, cy - 2, 9, 5, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    drawStarShape(ctx, cx, cy + 2, 7, 3.2, 5);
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
    ctx.moveTo(headX - 11, headY - 12);
    ctx.lineTo(headX - 9, headY - 24);
    ctx.lineTo(headX - 3, headY - 17);
    ctx.lineTo(headX + 2, headY - 26);
    ctx.lineTo(headX + 7, headY - 17);
    ctx.lineTo(headX + 12, headY - 23);
    ctx.lineTo(headX + 11, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(headX + 2, headY - 16, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'bow') {
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(headX - 9, headY - 15, 7, 4.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(headX + 7, headY - 15, 7, 4.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.arc(headX - 1, headY - 15, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'goggles') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.fillStyle = 'rgba(103,232,249,0.55)';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(headX - 14, headY - 9);
    ctx.lineTo(headX - 2, headY - 9);
    ctx.stroke();
  } else if (accessoryId === 'bunny') {
    const wiggle = Math.sin(tick * 0.25) * 2.5;
    // Left & right bunny ears
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.ellipse(headX - 6, headY - 25 + wiggle * 0.5, 4.8, 12, -0.22, 0, Math.PI * 2);
    ctx.ellipse(headX + 4, headY - 26 - wiggle * 0.5, 4.8, 12, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(headX - 6, headY - 25 + wiggle * 0.5, 2.3, 7.5, -0.22, 0, Math.PI * 2);
    ctx.ellipse(headX + 4, headY - 26 - wiggle * 0.5, 2.3, 7.5, 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'halo') {
    const hover = Math.sin(tick * 0.14) * 2;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(headX, headY - 24 + hover, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(254,240,138,0.45)';
    ctx.lineWidth = 6;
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
  const baseY = e.y; // Foot Y

  // Ground shadow shrinking as Dino jumps higher
  const airRatio = Math.max(0.28, 1 - (GROUND_Y - baseY) / 210);
  ctx.fillStyle = 'rgba(2,6,23,0.42)';
  ctx.beginPath();
  ctx.ellipse(baseX + 22, GROUND_Y + 2, 24 * airRatio, 6 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rainbow / Plasma trail behind Dino during Fever, Turbo or Dash!
  if (isPowered) {
    const trailColors = isFever
      ? ['#fb7185', '#fbbf24', '#34d399', '#38bdf8', '#c084fc']
      : isDashing
        ? ['#22d3ee', '#38bdf8', '#818cf8']
        : ['#fde047', '#f472b6', '#38bdf8'];
    trailColors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.34 - idx * 0.04;
      const ty = baseY - dinoH * 0.52 + (idx - (trailColors.length - 1) / 2) * 5;
      drawRoundedRect(ctx, baseX - 58 - idx * 7, ty, 58 + idx * 4, 6, 3);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // Magnet pulse rings if Magnet boost is active
  if (e.magnetSec > 0) {
    const r = 36 + ((tick * 1.4) % 28);
    ctx.strokeStyle = `rgba(251,113,133,${Math.max(0.08, 0.55 - (r - 36) / 52)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(baseX + 24, baseY - dinoH / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  const bounceY = inAir ? 0 : Math.abs(Math.sin(tick * 0.36)) * -3.5;
  const tilt = isDashing ? 0.14 : inAir ? Math.max(-0.18, Math.min(0.18, e.vy * 0.00028)) : 0;
  ctx.translate(baseX + 22, baseY - dinoH / 2 + bounceY);
  ctx.rotate(tilt);

  const bodyW = ducking ? 56 : 38;
  const bodyH = ducking ? 26 : 34;

  // Prismatic aura halo for Lv8+ or Fever
  if (species.hasPrismAura || isFever) {
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 44);
    aura.addColorStop(0, 'rgba(253,224,71,0.28)');
    aura.addColorStop(0.6, 'rgba(244,114,182,0.16)');
    aura.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute wagging tapered tail
  const tailWag = Math.sin(tick * 0.3) * 4;
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.moveTo(-bodyW * 0.42, 4);
  ctx.quadraticCurveTo(-bodyW * 0.85, -2 + tailWag, -bodyW * 0.96, -8 + tailWag);
  ctx.quadraticCurveTo(-bodyW * 0.78, 12 + tailWag * 0.5, -bodyW * 0.32, 13);
  ctx.closePath();
  ctx.fill();

  // Lv3+ glowing tail star sparkle!
  if (species.level >= 3) {
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, -bodyW * 0.94, -8 + tailWag, 5.5, 2.5, 4);
    ctx.fill();
  }

  // Cute flapping chibi wings (Lv5+ or Wing Boost / Fever)
  if (species.hasWings || isFever || isTurbo) {
    const wingFlap = Math.sin(tick * 0.45) * 9;
    ctx.fillStyle = isFever ? '#fae8ff' : species.belly;
    ctx.beginPath();
    ctx.ellipse(-8, -8 + wingFlap * 0.4, 15, 7, -0.55 + wingFlap * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = species.crest;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Cute dorsal rounded spikes on back
  ctx.fillStyle = species.crest;
  for (let sp = 0; sp < 3; sp += 1) {
    ctx.beginPath();
    ctx.arc(-14 + sp * 7, -bodyH * 0.42 + sp * 2, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Articulated bouncy legs (back leg first)
  const legPhase = inAir ? 0.6 : Math.sin(tick * 0.42);
  ctx.fillStyle = species.crest;
  drawRoundedRect(ctx, -9 + legPhase * 6, bodyH * 0.34, 10, 12, 5);
  ctx.fill();

  // Main chubby Pixar-style Kawaii Dino body
  const bGrad = ctx.createRadialGradient(-4, -8, 4, 0, 0, 32);
  bGrad.addColorStop(0, species.bodyLight);
  bGrad.addColorStop(1, species.body);
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, bodyW * 0.5, bodyH * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft creamy belly patch
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(6, 6, bodyW * 0.28, bodyH * 0.34, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Front leg
  ctx.fillStyle = species.bodyLight;
  drawRoundedRect(ctx, 2 - legPhase * 6, bodyH * 0.34, 10, 12, 5);
  ctx.fill();

  // Cute tiny waving front arm
  ctx.fillStyle = species.bodyLight;
  ctx.beginPath();
  ctx.ellipse(15, 3, 6.5, 3.6, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering cloth neck scarf trailing dynamically!
  const scarfWave = Math.sin(tick * 0.35) * 4;
  ctx.fillStyle = species.scarf;
  ctx.beginPath();
  ctx.moveTo(-4, ducking ? -6 : -10);
  ctx.quadraticCurveTo(-24, -14 + scarfWave, -36, -6 + scarfWave);
  ctx.lineTo(-33, 2 + scarfWave);
  ctx.quadraticCurveTo(-18, -4 + scarfWave * 0.5, 8, ducking ? -2 : -5);
  ctx.closePath();
  ctx.fill();

  // Big adorable round Kawaii Chibi Head
  const headX = ducking ? 20 : 10;
  const headY = ducking ? -6 : -19;
  const hGrad = ctx.createRadialGradient(headX - 4, headY - 6, 3, headX, headY, 22);
  hGrad.addColorStop(0, species.bodyLight);
  hGrad.addColorStop(1, species.body);
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(headX, headY, 18.5, 15.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glossy Pixar specular forehead shine
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(headX - 5, headY - 8, 6, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Big expressive sparkling Kawaii eye (periodic blink or happy '^' in Fever!)
  const blinking = !isPowered && tick % 180 > 173;
  const eyeX = headX + 7;
  const eyeY = headY - 2;
  if (isFever || e.happySec > 0) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 1, 4.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (blinking) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(eyeX - 4, eyeY);
    ctx.lineTo(eyeX + 4, eyeY);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.6, 0, Math.PI * 2);
    ctx.fill();
    // Double anime-kawaii eye sparkles!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 1.5, eyeY - 1.7, 1.8, 0, Math.PI * 2);
    ctx.arc(eyeX - 1.4, eyeY + 1.4, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy pink Kawaii cheek blush!
  ctx.fillStyle = 'rgba(251,113,133,0.62)';
  ctx.beginPath();
  ctx.ellipse(headX + 2, headY + 4.5, 4.2, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute tiny smile
  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(headX + 11, headY + 3.5, 3.2, 0.15, Math.PI * 0.85);
  ctx.stroke();

  // Equipped Kawaii Accessory rendered LIVE on Dino's head!
  drawAccessoryOnDino(ctx, accessoryId, headX, headY, tick);

  // Orbiting mini cosmic stars for Lv7+
  if (species.hasOrbitStars) {
    for (let s = 0; s < 2; s += 1) {
      const ang = tick * 0.08 + s * Math.PI;
      const sx = Math.cos(ang) * 34;
      const sy = Math.sin(ang) * 16 - 4;
      ctx.fillStyle = s === 0 ? '#fde047' : '#67e8f9';
      drawStarShape(ctx, sx, sy, 5, 2.2, 4);
      ctx.fill();
    }
  }

  // Iridescent Bubble Shield around Dino!
  if (e.shields > 0) {
    ctx.strokeStyle = 'rgba(103,232,249,0.85)';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = 'rgba(56,189,248,0.14)';
    ctx.beginPath();
    ctx.arc(2, -4, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glossy bubble highlight arc
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, -4, 31, -2.35, -1.55);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWeatherParticles(ctx, biome, tick) {
  const weather = biome.weather;
  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    const seed = i * 97.3;
    if (weather === 'sakura') {
      const px = ((CANVAS_W - ((tick * 1.8 + seed * 11) % (CANVAS_W + 60))) + 30);
      const py = ((tick * 0.9 + seed * 7) % (GROUND_Y - 12));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251,207,232,0.72)' : 'rgba(244,114,182,0.65)';
      ctx.beginPath();
      ctx.ellipse(px, py, 4.5, 2.4, tick * 0.04 + i, 0, Math.PI * 2);
      ctx.fill();
    } else if (weather === 'snow') {
      const px = ((CANVAS_W - ((tick * 1.1 + seed * 13) % (CANVAS_W + 40))) + 20);
      const py = ((tick * 1.1 + seed * 9) % (GROUND_Y - 6));
      ctx.fillStyle = 'rgba(240,249,255,0.72)';
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    } else if (weather === 'bubbles') {
      const px = ((CANVAS_W - ((tick * 0.9 + seed * 12) % (CANVAS_W + 40))) + 20);
      const py = GROUND_Y - 10 - ((tick * 1.2 + seed * 8) % (GROUND_Y - 30));
      ctx.strokeStyle = 'rgba(153,246,228,0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 4), 0, Math.PI * 2);
      ctx.stroke();
    } else if (weather === 'embers') {
      const px = ((CANVAS_W - ((tick * 2.1 + seed * 12) % (CANVAS_W + 40))) + 20);
      const py = GROUND_Y - 8 - ((tick * 1.6 + seed * 7) % (GROUND_Y - 24));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251,146,60,0.75)' : 'rgba(253,224,71,0.75)';
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (weather === 'neon_rain') {
      const px = ((CANVAS_W - ((tick * 3.8 + seed * 15) % (CANVAS_W + 40))) + 20);
      const py = ((tick * 4.5 + seed * 11) % (GROUND_Y - 12));
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(34,211,238,0.42)' : 'rgba(244,114,182,0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 6, py + 11);
      ctx.stroke();
    } else {
      // Twinkling sparkles / stardust / sand sparks
      const px = ((CANVAS_W - ((tick * 1.4 + seed * 14) % (CANVAS_W + 40))) + 20);
      const py = 24 + ((seed * 5.7) % (GROUND_Y - 56));
      const tw = 0.28 + Math.abs(Math.sin(tick * 0.06 + i)) * 0.68;
      ctx.fillStyle = weather === 'sand_sparks' ? `rgba(253,224,71,${tw})` : `rgba(255,255,255,${tw})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Renders one crisp 60FPS HiDPI frame of the Infinite Dino Runner arena.
 */
export function renderDinoFrame(canvas, engineState, species, accessoryId) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clamp DPR <= 2 for crisp Retina rendering with zero mobile GPU lag
  const dpr = typeof window !== 'undefined' ? Math.min(2, Math.max(1, window.devicePixelRatio || 1)) : 1;
  const targetW = Math.round(CANVAS_W * dpr);
  const targetH = Math.round(CANVAS_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const e = engineState;
  const tick = e.frameTick || 0;
  const { biome, nextBiome, blend, loopCount } = getInfiniteBiomeAtDistance(e.dist || 0);

  // Subtle screen-shake on shield save or obstacle smash
  ctx.save();
  if (e.shakeSec > 0) {
    const mag = Math.min(5, e.shakeSec * 16);
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // 1. Dynamic 3-stop blended sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, lerpColor(biome.skyTop, nextBiome.skyTop, blend));
  skyGrad.addColorStop(0.55, lerpColor(biome.skyMid, nextBiome.skyMid, blend));
  skyGrad.addColorStop(1, lerpColor(biome.skyBottom, nextBiome.skyBottom, blend));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Twinkling background starfield
  for (let i = 0; i < 34; i += 1) {
    const sx = ((i * 89 + 31) - (e.scrollPx || 0) * 0.05) % CANVAS_W;
    const xPos = sx < 0 ? sx + CANVAS_W : sx;
    const sy = 14 + ((i * 53) % 132);
    const alpha = 0.22 + Math.abs(Math.sin(tick * 0.05 + i)) * 0.65;
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(xPos, sy, i % 5 === 0 ? 2 : 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Celestial centerpiece (moon, rainbow, aurora, Saturn, twin suns...)
  drawCelestial(ctx, biome, tick, blend);

  // 3. Multi-layer Parallax Scenery & Auspicious Cloud Veins
  drawParallaxScenery(ctx, biome, nextBiome, blend, e.scrollPx || 0, tick);

  // 4. Weather layer behind foreground objects
  drawWeatherParticles(ctx, biome, tick);

  // 5. Foreground Track, Milestone Signposts & Approaching Knowledge Gate
  drawGroundAndMilestones(ctx, biome, nextBiome, blend, e.scrollPx || 0, e.dist || 0, e.nextGateDist || 250, tick);

  // 6. Glowing Collectibles
  for (const c of e.collectibles || []) {
    if (!c.taken) drawCollectible(ctx, c, tick);
  }

  // 7. All 12 Detailed Animated Obstacles
  for (const o of e.obstacles || []) {
    drawObstacle(ctx, o, tick);
  }

  // 8. Air Dash translucent afterimages
  if (e.dashSec > 0) {
    for (let g = 1; g <= 2; g += 1) {
      ctx.save();
      ctx.globalAlpha = 0.24 / g;
      ctx.translate(-g * 22, 0);
      drawKawaiiDino(ctx, e, species, accessoryId, tick - g * 3);
      ctx.restore();
    }
  }

  // 9. Ultra-Cute Pixar/Kawaii Chibi Dino
  drawKawaiiDino(ctx, e, species, accessoryId, tick);

  // 10. Action Particles (confetti, smash sparks, landing dust)
  for (const p of e.particles || []) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    ctx.fillStyle = p.color || '#38bdf8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size || 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 11. Floating Score & Combo Popups (+35 NÉ ĐỈNH!, 🌈 FEVER ×3!)
  for (const pop of e.popups || []) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pop.life * 1.3));
    ctx.font = '900 13px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(15,23,42,0.92)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color || '#fde047';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  // 12. Subtle Rainbow Fever vignette border when Fever Overdrive is active!
  if (e.feverSec > 0) {
    const fGrad = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
    fGrad.addColorStop(0, '#fb7185');
    fGrad.addColorStop(0.25, '#fde047');
    fGrad.addColorStop(0.5, '#34d399');
    fGrad.addColorStop(0.75, '#38bdf8');
    fGrad.addColorStop(1, '#e879f9');
    ctx.strokeStyle = fGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, CANVAS_W - 6, CANVAS_H - 6);
  }

  // 13. Compact On-Canvas Status Ribbon (Loop ∞ & Combo)
  ctx.save();
  drawRoundedRect(ctx, 14, 12, 188, 26, 13);
  ctx.fillStyle = 'rgba(10,15,34,0.72)';
  ctx.fill();
  ctx.strokeStyle = biome.accent;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${biome.emoji} ${biome.name} • ∞${loopCount}`, 24, 29);

  if (e.combo > 1) {
    drawRoundedRect(ctx, CANVAS_W - 156, 12, 142, 26, 13);
    ctx.fillStyle = 'rgba(88,28,135,0.82)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 COMBO ×${e.combo} (+${Math.min(200, e.combo * 10)}%)`, CANVAS_W - 85, 29);
  }

  if (e.feverSec > 0) {
    drawRoundedRect(ctx, CANVAS_W / 2 - 115, 12, 230, 26, 13);
    ctx.fillStyle = 'rgba(236,72,153,0.85)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`🌈 SIÊU FEVER VÔ CỰC ×3 (${e.feverSec.toFixed(1)}s)`, CANVAS_W / 2, 29);
  }
  ctx.restore();

  ctx.restore();
}
