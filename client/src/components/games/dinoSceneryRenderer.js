import { CANVAS_W, CANVAS_H, GROUND_Y, DINO_X } from '../../services/dinoRunnerEngine.js';
import { rRect, drawSparkle, drawGlowOrb, lerpHex, smoothstep } from '../../utils/canvasPrimitives.js';

/**
 * Offscreen-Cached Renderer for:
 * 1) ALL 50 unique cute super-detailed 6-layer parallax background scenes with silky cross-fade transitions
 * 2) A 100% SOLID, OPAQUE, multi-layered professional cute running track (zero transparency!)
 */
const skyCacheMap = new Map();
const MAX_CACHE = 10;

function drawSkyBackdropCached(scene, calmMode) {
  const key = `${scene.id}_${calmMode ? 'c' : 'r'}`;
  const hit = skyCacheMap.get(key);
  if (hit) return hit;

  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = CANVAS_W;
  off.height = GROUND_Y + 4;
  const s = off.getContext('2d', { alpha: false });
  if (!s) return null;

  // 100% Opaque rich pastel/twilight sky gradient
  const grad = s.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, scene.skyTop);
  grad.addColorStop(0.55, scene.skyMid);
  grad.addColorStop(1, scene.skyBottom);
  s.fillStyle = grad;
  s.fillRect(0, 0, CANVAS_W, GROUND_Y + 4);

  // Soft stars for darker palettes only
  const isDarkSky = scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber';
  if (isDarkSky) {
    for (let i = 0; i < 24; i += 1) {
      const sx = (i * 119 + 41) % CANVAS_W;
      const sy = 16 + ((i * 53) % 120);
      s.fillStyle = i % 3 === 0 ? '#fef08a' : '#ffffff';
      s.globalAlpha = 0.55 + (i % 3) * 0.14;
      s.beginPath();
      s.arc(sx, sy, i % 5 === 0 ? 2 : 1.2, 0, Math.PI * 2);
      s.fill();
    }
    s.globalAlpha = 1;
  }

  // Serene Celestial Centerpiece in upper right
  const cx = CANVAS_W - 132;
  const cy = 70;
  if (scene.celestial === 'sun_smile') {
    s.fillStyle = 'rgba(254,240,138,0.28)';
    s.beginPath();
    s.arc(cx, cy, 44, 0, Math.PI * 2);
    s.fill();
    s.fillStyle = '#fde047';
    s.beginPath();
    s.arc(cx, cy, 27, 0, Math.PI * 2);
    s.fill();
    s.strokeStyle = '#fef9c3';
    s.lineWidth = 2.4;
    s.stroke();
    // Cute sleepy smile
    s.fillStyle = '#92400e';
    s.beginPath();
    s.arc(cx - 7, cy - 3, 2.2, 0, Math.PI * 2);
    s.arc(cx + 7, cy - 3, 2.2, 0, Math.PI * 2);
    s.fill();
    s.strokeStyle = '#92400e';
    s.lineWidth = 1.8;
    s.beginPath();
    s.arc(cx, cy + 2, 5, 0.2, Math.PI - 0.2);
    s.stroke();
  } else if (scene.celestial === 'twin_suns') {
    s.fillStyle = '#fef08a';
    s.beginPath();
    s.arc(cx, cy + 6, 28, 0, Math.PI * 2);
    s.fill();
    s.fillStyle = '#fb7185';
    s.beginPath();
    s.arc(cx - 46, cy - 12, 13, 0, Math.PI * 2);
    s.fill();
  } else if (scene.celestial === 'moon_crescent' || scene.celestial === 'full_moon' || scene.celestial === 'moon_glow') {
    s.fillStyle = 'rgba(254,249,195,0.26)';
    s.beginPath();
    s.arc(cx, cy, 46, 0, Math.PI * 2);
    s.fill();
    s.fillStyle = '#fef9c3';
    s.beginPath();
    s.arc(cx, cy, 26, 0, Math.PI * 2);
    s.fill();
    if (scene.celestial === 'moon_crescent') {
      s.fillStyle = scene.skyTop;
      s.beginPath();
      s.arc(cx + 10, cy - 5, 22, 0, Math.PI * 2);
      s.fill();
    }
  } else if (scene.celestial === 'rainbow_arc' && !calmMode) {
    ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc'].forEach((col, idx) => {
      s.strokeStyle = col;
      s.globalAlpha = 0.32;
      s.lineWidth = 7;
      s.beginPath();
      s.arc(CANVAS_W * 0.5, GROUND_Y + 34, 240 - idx * 9, Math.PI * 1.15, Math.PI * 1.85);
      s.stroke();
    });
    s.globalAlpha = 1;
  } else if (scene.celestial === 'aurora') {
    ['rgba(52,211,153,0.34)', 'rgba(56,189,248,0.3)', 'rgba(192,132,252,0.26)'].forEach((col, b) => {
      s.strokeStyle = col;
      s.lineWidth = 18;
      s.beginPath();
      s.moveTo(0, 48 + b * 20);
      s.bezierCurveTo(300, 18 + b * 22, 620, 88 + b * 14, CANVAS_W, 44 + b * 18);
      s.stroke();
    });
  } else if (scene.celestial === 'saturn') {
    s.save();
    s.translate(cx, cy);
    s.rotate(-0.24);
    s.strokeStyle = '#fde047';
    s.lineWidth = 5;
    s.beginPath();
    s.ellipse(0, 0, 48, 11, 0, Math.PI, Math.PI * 2);
    s.stroke();
    s.restore();
    s.fillStyle = '#e879f9';
    s.beginPath();
    s.arc(cx, cy, 24, 0, Math.PI * 2);
    s.fill();
    s.save();
    s.translate(cx, cy);
    s.rotate(-0.24);
    s.strokeStyle = '#67e8f9';
    s.lineWidth = 4.5;
    s.beginPath();
    s.ellipse(0, 0, 48, 11, 0, 0, Math.PI);
    s.stroke();
    s.restore();
  } else {
    s.fillStyle = '#fef3c7';
    s.beginPath();
    s.arc(cx, cy, 24, 0, Math.PI * 2);
    s.fill();
  }

  // Soft horizon atmospheric separation band so opaque road & cute obstacles pop!
  const mist = s.createLinearGradient(0, GROUND_Y - 118, 0, GROUND_Y);
  mist.addColorStop(0, 'rgba(255,255,255,0)');
  mist.addColorStop(1, isDarkSky ? 'rgba(15,23,42,0.3)' : 'rgba(255,255,255,0.28)');
  s.fillStyle = mist;
  s.fillRect(0, GROUND_Y - 118, CANVAS_W, 118);

  skyCacheMap.set(key, off);
  if (skyCacheMap.size > MAX_CACHE) {
    const firstKey = skyCacheMap.keys().next().value;
    skyCacheMap.delete(firstKey);
  }
  return off;
}

function drawLandmarkUnit(ctx, landmark, bx, scene, tick) {
  ctx.fillStyle = scene.midHill;
  const colAlt = scene.accent;

  switch (landmark) {
    case 'castle':
    case 'ice_castle': {
      rRect(ctx, bx + 92, GROUND_Y - 94, 72, 94, 4);
      ctx.fill();
      rRect(ctx, bx + 80, GROUND_Y - 118, 22, 118, 3);
      ctx.fill();
      rRect(ctx, bx + 154, GROUND_Y - 118, 22, 118, 3);
      ctx.fill();
      rRect(ctx, bx + 116, GROUND_Y - 134, 24, 134, 3);
      ctx.fill();
      // Cute pastel roofs
      ctx.fillStyle = colAlt;
      [[91, -142], [128, -162], [165, -142]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(bx + dx, GROUND_Y + dy);
        ctx.lineTo(bx + dx + 17, GROUND_Y + dy + 28);
        ctx.lineTo(bx + dx - 17, GROUND_Y + dy + 28);
        ctx.closePath();
        ctx.fill();
      });
      // Little warm castle windows
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx + 123, GROUND_Y - 104, 10, 14);
      ctx.fillRect(bx + 106, GROUND_Y - 68, 8, 12);
      ctx.fillRect(bx + 142, GROUND_Y - 68, 8, 12);
      break;
    }

    case 'windmill': {
      ctx.beginPath();
      ctx.moveTo(bx + 108, GROUND_Y - 102);
      ctx.lineTo(bx + 138, GROUND_Y - 102);
      ctx.lineTo(bx + 148, GROUND_Y);
      ctx.lineTo(bx + 98, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.translate(bx + 123, GROUND_Y - 94);
      ctx.rotate(tick * 0.015);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 2);
        rRect(ctx, -4, 4, 8, 36, 3);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'fuji_torii': {
      ctx.beginPath();
      ctx.moveTo(bx + 10, GROUND_Y);
      ctx.lineTo(bx + 130, GROUND_Y - 122);
      ctx.lineTo(bx + 250, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      // White snow cap
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx + 130, GROUND_Y - 122);
      ctx.lineTo(bx + 96, GROUND_Y - 86);
      ctx.lineTo(bx + 114, GROUND_Y - 78);
      ctx.lineTo(bx + 130, GROUND_Y - 88);
      ctx.lineTo(bx + 146, GROUND_Y - 78);
      ctx.lineTo(bx + 164, GROUND_Y - 86);
      ctx.closePath();
      ctx.fill();
      // Cute red Torii gate at foreground edge
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + 220, GROUND_Y - 52, 7, 52);
      ctx.fillRect(bx + 256, GROUND_Y - 52, 7, 52);
      rRect(ctx, bx + 210, GROUND_Y - 56, 62, 8, 3);
      ctx.fill();
      ctx.fillRect(bx + 216, GROUND_Y - 40, 50, 5);
      break;
    }

    case 'pyramids': {
      ctx.beginPath();
      ctx.moveTo(bx + 24, GROUND_Y);
      ctx.lineTo(bx + 104, GROUND_Y - 96);
      ctx.lineTo(bx + 184, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = scene.farHill;
      ctx.beginPath();
      ctx.moveTo(bx + 150, GROUND_Y);
      ctx.lineTo(bx + 222, GROUND_Y - 70);
      ctx.lineTo(bx + 294, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'cyber_city':
    case 'book_towers':
    case 'space_dome': {
      [78, 114, 66, 130, 88].forEach((h, idx) => {
        const rx = bx + idx * 62 + 10;
        ctx.fillStyle = idx % 2 === 0 ? scene.midHill : scene.farHill;
        rRect(ctx, rx, GROUND_Y - h, 46, h, 4);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.globalAlpha = 0.45;
        for (let wy = GROUND_Y - h + 14; wy < GROUND_Y - 16; wy += 16) {
          ctx.fillRect(rx + 8, wy, 10, 6);
          ctx.fillRect(rx + 26, wy, 10, 6);
        }
        ctx.globalAlpha = 1;
      });
      break;
    }

    case 'ferris_park': {
      ctx.strokeStyle = scene.midHill;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bx + 140, GROUND_Y - 78, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 114, GROUND_Y);
      ctx.lineTo(bx + 140, GROUND_Y - 78);
      ctx.lineTo(bx + 166, GROUND_Y);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = tick * 0.008 + (i * Math.PI) / 4;
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        ctx.beginPath();
        ctx.arc(bx + 140 + Math.cos(a) * 52, GROUND_Y - 78 + Math.sin(a) * 52, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'hot_air_balloons': {
      [
        [bx + 90, 96, '#fb7185'],
        [bx + 220, 74, '#38bdf8']
      ].forEach(([hx, hy, col], i) => {
        const bob = Math.sin(tick * 0.03 + i * 2) * 5;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(hx, hy + bob, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(hx, hy + bob, 8, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.fillRect(hx - 5, hy + 22 + bob, 10, 7);
      });
      break;
    }

    case 'giant_mushrooms':
    case 'mushroom_houses': {
      [[bx + 84, 62, '#fb7185'], [bx + 215, 78, '#c084fc']].forEach(([mx, mh, col]) => {
        ctx.fillStyle = '#fef3c7';
        rRect(ctx, mx - 12, GROUND_Y - mh + 22, 24, mh - 22, 6);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, GROUND_Y - mh + 24, 34, 24, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx - 12, GROUND_Y - mh + 12, 4, 0, Math.PI * 2);
        ctx.arc(mx + 10, GROUND_Y - mh + 14, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'lighthouse': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx + 124, GROUND_Y - 118);
      ctx.lineTo(bx + 144, GROUND_Y - 118);
      ctx.lineTo(bx + 154, GROUND_Y);
      ctx.lineTo(bx + 114, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + 119, GROUND_Y - 40, 30, 18);
      ctx.fillRect(bx + 122, GROUND_Y - 82, 24, 18);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(bx + 134, GROUND_Y - 124, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pine_ridge':
    case 'toy_village':
    case 'bamboo_forest':
    case 'great_tree': {
      [[bx + 60, 74], [bx + 140, 102], [bx + 235, 68]].forEach(([tx, th]) => {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 6, GROUND_Y - 26, 12, 26);
        ctx.fillStyle = scene.midHill;
        ctx.beginPath();
        ctx.moveTo(tx, GROUND_Y - th);
        ctx.lineTo(tx + 34, GROUND_Y - 22);
        ctx.lineTo(tx - 34, GROUND_Y - 22);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }

    case 'bakery_houses':
    case 'ginger_houses':
    case 'lantern_town':
    case 'market_tents': {
      [[bx + 54, 72, '#fbcfe8'], [bx + 168, 86, '#fde68a']].forEach(([hx, hh, roof]) => {
        ctx.fillStyle = scene.farHill;
        rRect(ctx, hx, GROUND_Y - hh, 68, hh, 8);
        ctx.fill();
        ctx.fillStyle = roof;
        ctx.beginPath();
        ctx.moveTo(hx - 8, GROUND_Y - hh + 8);
        ctx.lineTo(hx + 34, GROUND_Y - hh - 26);
        ctx.lineTo(hx + 76, GROUND_Y - hh + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        rRect(ctx, hx + 16, GROUND_Y - 36, 14, 18, 4);
        ctx.fill();
        rRect(ctx, hx + 40, GROUND_Y - 36, 14, 18, 4);
        ctx.fill();
      });
      break;
    }

    default: {
      // Soft rolling hills + cute decorative trees/domes tailored by scene palette!
      ctx.fillStyle = scene.farHill;
      ctx.beginPath();
      ctx.arc(bx + 90, GROUND_Y + 26, 110, Math.PI, 0);
      ctx.arc(bx + 245, GROUND_Y + 34, 92, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = scene.midHill;
      ctx.beginPath();
      ctx.arc(bx + 165, GROUND_Y + 38, 78, Math.PI, 0);
      ctx.fill();
      // Cute pastel trees / arches on the hill
      ctx.fillStyle = scene.accent;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(bx + 115, GROUND_Y - 34, 20, 0, Math.PI * 2);
      ctx.arc(bx + 210, GROUND_Y - 26, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

function drawRoadsideProps(ctx, scene, scrollPx, viewW = CANVAS_W) {
  // Subtle cozy roadside accents standing cleanly BEHIND the solid front running edge
  const step = 190;
  const off = (scrollPx * 0.85) % step;
  for (let x = -off; x < viewW + step; x += step) {
    if (scene.propType === 'flowers' || scene.propType === 'tulip_rows') {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x + 28, GROUND_Y - 14, 3, 12);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(x + 29.5, GROUND_Y - 16, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + 29.5, GROUND_Y - 16, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (scene.propType === 'lollipops') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 30, GROUND_Y - 24, 4, 22);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(x + 32, GROUND_Y - 26, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (scene.propType === 'lanterns' || scene.propType === 'lamps') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 30, GROUND_Y - 28, 4, 26);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + 32, GROUND_Y - 30, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cute rounded mini grass tuft / bush cushion
      ctx.fillStyle = scene.turfTop;
      ctx.beginPath();
      ctx.arc(x + 24, GROUND_Y - 3, 9, Math.PI, 0);
      ctx.arc(x + 36, GROUND_Y - 3, 11, Math.PI, 0);
      ctx.fill();
    }
  }
}

/**
 * Draws the 100% SOLID, OPAQUE, ULTRA-CUTE, PROFESSIONAL Multi-Layered Running Track!
 * Zero transparency: crisp plush turf/icing top, checkered racing curb, solid earth/deck body,
 * bright racing dashes, embedded cute pebbles/sprinkles/shells/stars, and clean 100m signposts!
 */
export function drawSolidCuteTrack(ctx, scene, scrollPx, dist, nextGateDist, tick, viewW = CANVAS_W, padBottom = 0) {
  const trackH = CANVAS_H - GROUND_Y;
  const totalTrackH = trackH + Math.max(0, padBottom);

  // Layer 1: 100% SOLID opaque deep base body extending seamlessly to bottom & right edge
  ctx.fillStyle = scene.roadDeep;
  ctx.fillRect(0, GROUND_Y, viewW, totalTrackH);

  // Layer 2: Solid warm upper track deck (creates gorgeous crisp 3D thickness!)
  ctx.fillStyle = scene.roadMain;
  ctx.fillRect(0, GROUND_Y + 12, viewW, trackH - 22);

  // Subtle decorative deep earth strata on tall/portrait viewports
  if (padBottom > 12) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, CANVAS_H + 8, viewW, 10);
    if (padBottom > 46) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, CANVAS_H + 34, viewW, 6);
    }
    const rockStep = 140;
    const rockOff = (scrollPx * 0.9) % rockStep;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    for (let sx = -rockOff; sx < viewW + rockStep; sx += rockStep) {
      rRect(ctx, sx + 22, CANVAS_H + 14, 24, 9, 4.5);
      ctx.fill();
      if (padBottom > 52) {
        ctx.beginPath();
        ctx.arc(sx + 88, CANVAS_H + 46, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Layer 3: Alternating Solid Racing Curb Blocks (classic Nintendo / Mario-Kart cute polish!)
  const curbW = 32;
  const curbOff = scrollPx % (curbW * 2);
  for (let gx = -curbOff - curbW * 2; gx < viewW + curbW * 2; gx += curbW) {
    const idx = Math.floor((gx + curbOff) / curbW);
    ctx.fillStyle = Math.abs(idx) % 2 === 0 ? scene.curbA : scene.curbB;
    ctx.fillRect(gx, GROUND_Y + 10, curbW, 6);
  }

  // Layer 4: Plush Opaque Scalloped Top Turf / Candy Crust right along GROUND_Y
  ctx.fillStyle = scene.turfShade;
  ctx.fillRect(0, GROUND_Y - 1, viewW, 11);
  ctx.fillStyle = scene.turfTop;
  ctx.fillRect(0, GROUND_Y - 2, viewW, 7);

  // Rounded scalloped plush overhang tufts
  const tuftW = 28;
  const tuftOff = scrollPx % tuftW;
  ctx.fillStyle = scene.turfTop;
  for (let tx = -tuftOff - tuftW; tx < viewW + tuftW; tx += tuftW) {
    ctx.beginPath();
    ctx.arc(tx + tuftW / 2, GROUND_Y + 5, 7, 0, Math.PI);
    ctx.fill();
  }

  // Glossy crisp top highlight line (anchors Dino's feet with razor clarity!)
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.fillRect(0, GROUND_Y - 2, viewW, 2);

  // Layer 5: Crisp Racing Center Dashes + Embedded Cute Fossils / Pebbles / Sprinkles!
  const tile = 96;
  const off = scrollPx % tile;
  for (let rx = -off - tile; rx < viewW + tile; rx += tile) {
    // Painted rounded road dash
    ctx.fillStyle = scene.laneDash;
    rRect(ctx, rx + 14, GROUND_Y + 29, 34, 6, 3);
    ctx.fill();

    // Embedded cute texture detail on deep band
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    rRect(ctx, rx + 62, GROUND_Y + 26, 12, 8, 4);
    ctx.fill();
    ctx.fillStyle = scene.accent;
    ctx.beginPath();
    ctx.arc(rx + 36, GROUND_Y + 50, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rRect(ctx, rx + 70, GROUND_Y + 46, 18, 7, 3.5);
    ctx.fill();
  }

  // Bottom solid crisp trim bar anchoring the entire canvas stage
  ctx.fillStyle = '#141126';
  ctx.fillRect(0, CANVAS_H + Math.max(0, padBottom) - 4, viewW, 4);

  // Clean Wooden / Candy 100m Milestone Signposts
  const nextSignM = Math.ceil(Math.max(1, dist) / 100) * 100;
  for (const signM of [nextSignM - 100, nextSignM]) {
    if (signM <= 0) continue;
    const signX = DINO_X + (signM - dist) * 18;
    if (signX > -45 && signX < viewW + 45) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(signX - 2.5, GROUND_Y - 34, 5, 34);
      rRect(ctx, signX - 24, GROUND_Y - 52, 48, 20, 7);
      ctx.fillStyle = '#fffbeb';
      ctx.fill();
      ctx.strokeStyle = scene.accent;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${signM}m`, signX, GROUND_Y - 38.5);
    }
  }

  // Solid Colorful Knowledge Gate Arch (every 250m)
  const distToGate = nextGateDist - dist;
  if (distToGate > -4 && distToGate <= 50) {
    const gateX = DINO_X + 26 + distToGate * 18;
    if (gateX > -50 && gateX < viewW + 80) {
      ctx.save();
      ctx.fillStyle = 'rgba(56,189,248,0.22)';
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 29, Math.PI, 0);
      ctx.lineTo(gateX + 29, GROUND_Y);
      ctx.lineTo(gateX - 29, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(gateX, GROUND_Y - 68, 32, Math.PI, 0);
      ctx.moveTo(gateX - 32, GROUND_Y - 68);
      ctx.lineTo(gateX - 32, GROUND_Y);
      ctx.moveTo(gateX + 32, GROUND_Y - 68);
      ctx.lineTo(gateX + 32, GROUND_Y);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      rRect(ctx, gateX - 48, GROUND_Y - 126, 96, 22, 11);
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⛩️ CỔNG TRI THỨC', gateX, GROUND_Y - 112);
      ctx.restore();
    }
  }
}

function drawFarMountainParallax(ctx, scene, scrollPx, viewW, calmMode) {
  // Distant atmospheric mountain ridges & glowing horizon haze (0.07x scroll speed!)
  const step = 360;
  const off = (scrollPx * 0.07) % step;
  ctx.save();
  ctx.globalAlpha = calmMode ? 0.34 : 0.48;
  ctx.fillStyle = scene.midHill;
  ctx.beginPath();
  ctx.moveTo(-step, GROUND_Y);
  for (let x = -off - step; x <= viewW + step * 2; x += step) {
    ctx.lineTo(x + step * 0.28, GROUND_Y - 122);
    ctx.lineTo(x + step * 0.56, GROUND_Y - 68);
    ctx.lineTo(x + step * 0.82, GROUND_Y - 144);
    ctx.lineTo(x + step, GROUND_Y - 46);
  }
  ctx.lineTo(viewW + step * 2, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Subtle sunlit snow/pastel ridge caps on tallest peaks
  if (!calmMode) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#ffffff';
    for (let x = -off - step; x <= viewW + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step * 0.82, GROUND_Y - 144);
      ctx.lineTo(x + step * 0.74, GROUND_Y - 116);
      ctx.lineTo(x + step * 0.82, GROUND_Y - 121);
      ctx.lineTo(x + step * 0.89, GROUND_Y - 114);
      ctx.closePath();
      ctx.fill();
    }
  }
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
    const baseY = -padTop + ((seed * 37 + tick * (0.45 + (i % 3) * 0.25)) % (GROUND_Y + padTop - 22));
    const wy = baseY + Math.sin(tick * 0.04 + i) * 7;
    if (isNight) {
      // Twinkling fireflies / celestial dust
      const pulse = 0.35 + 0.5 * Math.abs(Math.sin(tick * 0.06 + i * 1.1));
      ctx.globalAlpha = pulse;
      drawSparkle(ctx, wx, wy, i % 3 === 0 ? 4.5 : 3, i % 2 === 0 ? '#fef08a' : scene.accent);
    } else {
      // Soft floating blossom petals / sunlit bokeh pollen
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : scene.accent;
      ctx.beginPath();
      ctx.ellipse(wx, wy, 3.6, 2.0, tick * 0.03 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSceneryBackground(ctx, scene, scrollPx, tick, calmMode, viewW = CANVAS_W, padTop = 0, prevScene = null, blendT = 1) {
  const ease = prevScene && blendT < 0.995 ? smoothstep(blendT) : 1;
  const activeTopCol = prevScene && ease < 1 ? lerpHex(prevScene.skyTop, scene.skyTop, ease) : scene.skyTop;

  // 0. Seamless upper sky extension on tall/portrait/laptop viewports (ZERO black bars!)
  if (padTop > 0) {
    ctx.fillStyle = activeTopCol;
    ctx.fillRect(0, -padTop, viewW, padTop + 3);
    if (scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber') {
      for (let i = 0; i < 20; i += 1) {
        const sx = (i * 97 + 29) % viewW;
        const sy = -padTop + 12 + ((i * 43) % Math.max(20, padTop - 8));
        ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#ffffff';
        ctx.globalAlpha = 0.4 + 0.35 * Math.abs(Math.sin(tick * 0.04 + i));
        ctx.beginPath();
        ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // 1. Pre-baked opaque sky + celestial centerpiece with silky cross-fade when entering a new scene!
  const drawOneSky = (sc, alpha = 1) => {
    const sky = drawSkyBackdropCached(sc, calmMode);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (viewW > CANVAS_W) {
      const extGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      extGrad.addColorStop(0, sc.skyTop);
      extGrad.addColorStop(0.55, sc.skyMid);
      extGrad.addColorStop(1, sc.skyBottom);
      ctx.fillStyle = extGrad;
      ctx.fillRect(CANVAS_W - 2, 0, viewW - CANVAS_W + 4, GROUND_Y + 4);
    }
    if (sky) ctx.drawImage(sky, 0, 0);
    ctx.restore();
  };

  if (prevScene && ease < 1) {
    drawOneSky(prevScene, 1);
    drawOneSky(scene, ease);
  } else {
    drawOneSky(scene, 1);
  }

  // 1b. Seamless full-height diagonal sunbeams extending from top edge (-padTop) to horizon (ZERO mid-sky cutoff!)
  if (!calmMode) {
    const isDarkSky = scene.paletteKey === 'twilight' || scene.paletteKey === 'cyber';
    ctx.save();
    ctx.globalAlpha = isDarkSky ? 0.11 : 0.13;
    const beamTop = -padTop;
    for (let r = 0; r < 3; r += 1) {
      const rx = viewW * (0.24 + r * 0.27);
      const beam = ctx.createLinearGradient(rx, beamTop, rx - 90, GROUND_Y);
      beam.addColorStop(0, 'rgba(255,255,255,0)');
      beam.addColorStop(0.28, isDarkSky ? scene.accent : '#ffffff');
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(rx - 28, beamTop);
      ctx.lineTo(rx + 46, beamTop);
      ctx.lineTo(rx - 44, GROUND_Y);
      ctx.lineTo(rx - 124, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Soft sunlit multi-puff drifting clouds (0.12x parallax)
  const cloudOff = (scrollPx * 0.12) % 340;
  ctx.fillStyle = scene.cloudCol;
  ctx.globalAlpha = calmMode ? 0.72 : 0.92;
  for (let c = -1; c <= Math.ceil(viewW / 340) + 1; c += 1) {
    const cx = c * 340 - cloudOff;
    const cy = 54 + (Math.abs(c) % 2) * 28;
    ctx.beginPath();
    ctx.arc(cx + 30, cy, 14, 0, Math.PI * 2);
    ctx.arc(cx + 50, cy - 8, 20, 0, Math.PI * 2);
    ctx.arc(cx + 74, cy - 2, 16, 0, Math.PI * 2);
    ctx.arc(cx + 90, cy + 4, 11, 0, Math.PI * 2);
    ctx.fill();
    if (padTop > 52) {
      const cyHi = -padTop * 0.45 + (Math.abs(c) % 2) * 22;
      const cxHi = cx + 145;
      ctx.beginPath();
      ctx.arc(cxHi + 22, cyHi, 11, 0, Math.PI * 2);
      ctx.arc(cxHi + 38, cyHi - 6, 16, 0, Math.PI * 2);
      ctx.arc(cxHi + 56, cyHi - 1, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // 3. Distant atmospheric mountain silhouette layer (0.07x deep parallax!)
  drawFarMountainParallax(ctx, scene, scrollPx, viewW, calmMode);

  // 4. Unique Landmark Vignette scrolling smoothly across horizon (0.22x parallax) with cross-fade!
  const landStep = 330;
  const landOff = (scrollPx * 0.22) % landStep;
  const drawLandmarks = (sc, alphaMult) => {
    ctx.save();
    ctx.globalAlpha = (calmMode ? 0.72 : 0.94) * alphaMult;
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

  // 5. Mid-near lush rolling hills (0.45x parallax) for rich AAA depth
  ctx.save();
  ctx.globalAlpha = calmMode ? 0.45 : 0.62;
  ctx.fillStyle = scene.turfShade;
  const hillStep = 240;
  const hillOff = (scrollPx * 0.45) % hillStep;
  for (let hx = -hillOff - hillStep; hx < viewW + hillStep; hx += hillStep) {
    ctx.beginPath();
    ctx.ellipse(hx + 120, GROUND_Y + 8, 128, 30, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

  // 6. Floating ambient bokeh / petals / fireflies weather layer
  drawAmbientWeatherLayer(ctx, scene, scrollPx, tick, viewW, padTop, calmMode);

  // 7. Cozy roadside accents standing right behind the solid track edge (0.85x)
  drawRoadsideProps(ctx, scene, scrollPx, viewW);

  // 8. Luminous golden wind-ribbon sweep during smooth scene transition!
  if (prevScene && ease > 0.02 && ease < 0.98) {
    const sweepX = viewW * (1 - ease);
    drawGlowOrb(ctx, sweepX, GROUND_Y * 0.5, 90, 'rgba(253, 224, 71, 0.22)');
  }
}
