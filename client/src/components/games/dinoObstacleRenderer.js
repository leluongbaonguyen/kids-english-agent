import { GROUND_Y } from '../../services/dinoRunnerEngine.js';
import { INK, rRect, drawStar } from '../../utils/canvasPrimitives.js';

function drawCuteFace(ctx, cx, cy, scale = 1, wink = false) {
  ctx.save();
  ctx.fillStyle = INK;
  if (wink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.arc(cx - 5 * scale, cy, 2.2 * scale, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx - 5 * scale, cy, 2.1 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4.4 * scale, cy - 0.7 * scale, 0.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx + 5 * scale, cy, 2.1 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 5.6 * scale, cy - 0.7 * scale, 0.8 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Rosy oval blush cheeks
  ctx.fillStyle = 'rgba(251,113,133,0.68)';
  ctx.beginPath();
  ctx.ellipse(cx - 8.5 * scale, cy + 2.8 * scale, 2.5 * scale, 1.4 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 8.5 * scale, cy + 2.8 * scale, 2.5 * scale, 1.4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tiny cute smile
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + 1.8 * scale, 2.8 * scale, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.restore();
}

function fillStroke(ctx, fill, stroke = INK, lw = 2.2) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/**
 * Draws ANY of the 42 ultra-cute, thick-outlined, readable obstacles (12 core + 30 extra).
 */
export function drawCuteObstacle(ctx, o, tick) {
  const ox = o.x;
  const oy = GROUND_Y - o.h - (o.yOffset || 0);
  const cx = ox + o.w / 2;
  const cy = oy + o.h / 2;

  // Crisp solid ground contact shadow for instant depth & jump readability!
  if ((o.yOffset || 0) < 130) {
    ctx.fillStyle = 'rgba(20, 15, 38, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 3, Math.max(12, o.w * 0.48), 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (o.type) {
    /* ============ 12 CORE OBSTACLES ============ */
    case 'cactus_cute': {
      const stems = o.w > 44 ? 2 : 1;
      for (let s = 0; s < stems; s += 1) {
        const sx = ox + (stems === 2 ? s * 22 + 3 : 8);
        const sw = 21;
        const sh = s === 1 ? o.h * 0.78 : o.h;
        const sy = GROUND_Y - sh;
        rRect(ctx, sx - 8, sy + 14, 11, 14, 5.5);
        fillStroke(ctx, '#16a34a');
        rRect(ctx, sx + sw - 3, sy + 19, 11, 13, 5.5);
        fillStroke(ctx, '#16a34a');
        rRect(ctx, sx, sy, sw, sh, 10.5);
        fillStroke(ctx, '#22c55e');
        ctx.fillStyle = '#86efac';
        rRect(ctx, sx + 4, sy + 6, 4.5, sh - 16, 2.2);
        ctx.fill();
        if (s === 0) {
          drawCuteFace(ctx, sx + 10.5, sy + 19, 0.85);
          // Pink 5-petal flower crown
          ctx.fillStyle = '#fb7185';
          for (let p = 0; p < 5; p += 1) {
            const a = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(sx + 10.5 + Math.cos(a) * 4.5, sy - 2 + Math.sin(a) * 4.5, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(sx + 10.5, sy - 2, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = '#fde047';
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    }

    case 'crystal_spire': {
      [
        { dx: 12, w: 21, h: o.h, c: '#38bdf8', hi: '#e0f2fe' },
        { dx: 1, w: 15, h: o.h * 0.65, c: '#c084fc', hi: '#f3e8ff' },
        { dx: 28, w: 15, h: o.h * 0.72, c: '#22d3ee', hi: '#ecfeff' }
      ].forEach((sh) => {
        const sy = GROUND_Y - sh.h;
        ctx.beginPath();
        ctx.moveTo(ox + sh.dx + sh.w / 2, sy);
        ctx.lineTo(ox + sh.dx + sh.w, sy + sh.h * 0.34);
        ctx.lineTo(ox + sh.dx + sh.w * 0.86, GROUND_Y);
        ctx.lineTo(ox + sh.dx + sh.w * 0.14, GROUND_Y);
        ctx.lineTo(ox + sh.dx, sy + sh.h * 0.34);
        ctx.closePath();
        fillStroke(ctx, sh.c);
        ctx.fillStyle = sh.hi;
        ctx.beginPath();
        ctx.moveTo(ox + sh.dx + sh.w / 2, sy + 3);
        ctx.lineTo(ox + sh.dx + sh.w * 0.48, GROUND_Y - 3);
        ctx.lineTo(ox + sh.dx + sh.w * 0.22, sy + sh.h * 0.36);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }

    case 'mushroom_bounce': {
      const sq = o.bounceAnim > 0 ? Math.sin(o.bounceAnim * Math.PI) * 6 : 0;
      rRect(ctx, cx - 13, oy + 16 + sq, 26, o.h - 16 - sq, 9);
      fillStroke(ctx, '#fef3c7');
      drawCuteFace(ctx, cx, oy + 28 + sq * 0.5, 0.85, true);
      ctx.beginPath();
      ctx.ellipse(cx, oy + 19 + sq, o.w * 0.52, 18, 0, Math.PI, 0);
      ctx.lineTo(cx + o.w * 0.52, oy + 21 + sq);
      ctx.quadraticCurveTo(cx, oy + 26 + sq, cx - o.w * 0.52, oy + 21 + sq);
      ctx.closePath();
      fillStroke(ctx, '#fb7185');
      ctx.fillStyle = '#fff1f2';
      [[cx - 13, 12, 4.2], [cx + 1, 7, 5], [cx + 14, 13, 3.8]].forEach(([px, py, r]) => {
        ctx.beginPath();
        ctx.arc(px, oy + py + sq, r, 0, Math.PI * 2);
        ctx.fill();
      });
      const bob = Math.sin(tick * 0.14) * 3;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 7, oy - 5 + bob);
      ctx.lineTo(cx, oy - 12 + bob);
      ctx.lineTo(cx + 7, oy - 5 + bob);
      ctx.stroke();
      break;
    }

    case 'ice_spike': {
      for (let i = 0; i < 2; i += 1) {
        const ix = ox + i * 22;
        const ih = i === 0 ? o.h : o.h * 0.84;
        ctx.beginPath();
        ctx.moveTo(ix + 12, GROUND_Y - ih);
        ctx.lineTo(ix + 25, GROUND_Y);
        ctx.lineTo(ix, GROUND_Y);
        ctx.closePath();
        fillStroke(ctx, '#38bdf8');
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(ix + 12, GROUND_Y - ih + 4);
        ctx.lineTo(ix + 11, GROUND_Y - 2);
        ctx.lineTo(ix + 4, GROUND_Y - 2);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'rolling_boulder': {
      const r = o.w / 2;
      ctx.translate(cx, cy);
      ctx.rotate(-tick * 0.14);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      fillStroke(ctx, '#8b5cf6');
      ctx.fillStyle = '#c4b5fd';
      drawStar(ctx, 0, 0, r * 0.58, r * 0.28, 5, 0);
      ctx.fill();
      drawCuteFace(ctx, 0, 1, 0.8);
      break;
    }

    case 'laser_gate': {
      const beamY = oy + o.h / 2;
      rRect(ctx, ox + 6, oy + 7, o.w - 12, o.h - 14, 9);
      fillStroke(ctx, '#22d3ee', '#0e7490', 2);
      rRect(ctx, ox + 8, beamY - 3.5, o.w - 16, 7, 3.5);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      [ox, ox + o.w - 12].forEach((px) => {
        rRect(ctx, px, oy, 12, o.h, 5);
        fillStroke(ctx, '#475569');
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(px + 6, beamY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('↓ CÚI', cx, GROUND_Y - 8);
      ctx.fillText('↓ CÚI', cx, GROUND_Y - 8);
      break;
    }

    case 'lava_geyser': {
      ctx.beginPath();
      ctx.moveTo(ox + 6, GROUND_Y - 18);
      ctx.lineTo(ox + o.w - 6, GROUND_Y - 18);
      ctx.lineTo(ox + o.w, GROUND_Y);
      ctx.lineTo(ox, GROUND_Y);
      ctx.closePath();
      fillStroke(ctx, '#57363e');
      ctx.beginPath();
      ctx.moveTo(ox + 9, GROUND_Y - 15);
      ctx.quadraticCurveTo(ox + 2, oy + 14, cx, oy);
      ctx.quadraticCurveTo(ox + o.w - 2, oy + 14, ox + o.w - 9, GROUND_Y - 15);
      ctx.closePath();
      fillStroke(ctx, '#fb923c');
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, oy + 24, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pterosaur': {
      const flap = Math.sin(tick * 0.28 + (o.phase || 0)) * 9;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy);
      ctx.quadraticCurveTo(cx + 8, cy - 17 + flap, cx + 24, cy - 8 + flap);
      ctx.lineTo(cx + 14, cy + 5);
      ctx.closePath();
      fillStroke(ctx, '#f472b6');
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy + 2, 19, 11, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#fb7185');
      ctx.beginPath();
      ctx.moveTo(ox + 12, cy - 3);
      ctx.lineTo(ox - 2, cy + 2);
      ctx.lineTo(ox + 12, cy + 7);
      ctx.closePath();
      fillStroke(ctx, '#facc15');
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ox + 17, cy - 1, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox + 16, cy - 2, 1.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ufo_saucer': {
      ctx.beginPath();
      ctx.arc(cx, oy + 15, 15, Math.PI, 0);
      fillStroke(ctx, '#bae6fd');
      ctx.beginPath();
      ctx.arc(cx, oy + 11, 7, 0, Math.PI * 2);
      fillStroke(ctx, '#4ade80', INK, 1.6);
      drawCuteFace(ctx, cx, oy + 11, 0.45);
      ctx.beginPath();
      ctx.ellipse(cx, oy + 20, o.w * 0.5, 10, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#a855f7');
      [-14, 0, 14].forEach((d, idx) => {
        ctx.fillStyle = (Math.floor(tick / 8) + idx) % 2 === 0 ? '#fde047' : '#22d3ee';
        ctx.beginPath();
        ctx.arc(cx + d, oy + 20, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'cloud_thunder': {
      ctx.beginPath();
      ctx.arc(ox + 15, oy + 22, 13, 0, Math.PI * 2);
      ctx.arc(cx, oy + 14, 16, 0, Math.PI * 2);
      ctx.arc(ox + o.w - 15, oy + 22, 13, 0, Math.PI * 2);
      fillStroke(ctx, '#8b5cf6');
      drawCuteFace(ctx, cx, oy + 19, 0.85);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, oy + 32);
      ctx.lineTo(cx - 6, oy + 42);
      ctx.lineTo(cx + 4, oy + 44);
      ctx.lineTo(cx - 3, oy + 55);
      ctx.stroke();
      break;
    }

    case 'totem_pillar': {
      rRect(ctx, ox + 4, oy + 10, o.w - 8, o.h - 10, 8);
      fillStroke(ctx, '#f59e0b');
      rRect(ctx, ox + 8, oy + 40, o.w - 16, 7, 3);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      rRect(ctx, ox + 8, oy + 56, o.w - 16, 7, 3);
      ctx.fill();
      drawCuteFace(ctx, cx, oy + 26, 0.85);
      ctx.beginPath();
      ctx.moveTo(cx, oy - 6);
      ctx.lineTo(cx + 8, oy + 3);
      ctx.lineTo(cx, oy + 12);
      ctx.lineTo(cx - 8, oy + 3);
      ctx.closePath();
      fillStroke(ctx, '#38bdf8', INK, 1.8);
      break;
    }

    case 'meteor_fall': {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx - (GROUND_Y - cy) * 0.42, GROUND_Y, 17, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(251,146,60,0.58)';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 10);
      ctx.lineTo(cx + 38, cy - 30);
      ctx.lineTo(cx + 12, cy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      fillStroke(ctx, '#f97316');
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 4, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    /* ============ 30 BRAND-NEW ULTRA-CUTE OBSTACLES ============ */
    case 'stump_sprout': {
      rRect(ctx, ox + 4, oy + 10, o.w - 8, o.h - 10, 7);
      fillStroke(ctx, '#b45309');
      ctx.beginPath();
      ctx.ellipse(cx, oy + 11, (o.w - 8) / 2, 6, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#fde68a', INK, 1.8);
      // Cute green sprout on top
      ctx.beginPath();
      ctx.ellipse(cx - 6, oy + 2, 6, 3.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 6, oy + 2, 6, 3.5, 0.5, 0, Math.PI * 2);
      fillStroke(ctx, '#4ade80', INK, 1.5);
      drawCuteFace(ctx, cx, oy + 26, 0.78);
      break;
    }

    case 'honey_jar': {
      rRect(ctx, ox + 4, oy + 10, o.w - 8, o.h - 10, 12);
      fillStroke(ctx, '#fbbf24');
      rRect(ctx, ox + 8, oy + 2, o.w - 16, 10, 4);
      fillStroke(ctx, '#fb7185');
      // Golden honey drip rim
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(ox + 12, oy + 16, 4, 0, Math.PI * 2);
      ctx.arc(ox + 22, oy + 20, 4.5, 0, Math.PI * 2);
      ctx.arc(ox + 30, oy + 16, 3.5, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, cx, oy + 31, 0.75);
      break;
    }

    case 'strawberry_cake': {
      rRect(ctx, ox + 3, oy + 18, o.w - 6, o.h - 18, 9);
      fillStroke(ctx, '#fef3c7');
      rRect(ctx, ox + 3, oy + 18, o.w - 6, 12, 6);
      fillStroke(ctx, '#fbcfe8');
      rRect(ctx, ox + 10, oy + 8, o.w - 20, 13, 6);
      fillStroke(ctx, '#ffffff');
      // Big glossy strawberry topper
      ctx.beginPath();
      ctx.arc(cx, oy + 6, 7, 0, Math.PI * 2);
      fillStroke(ctx, '#f43f5e', INK, 1.8);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(cx - 4, oy - 2, 8, 3);
      drawCuteFace(ctx, cx, oy + 34, 0.78);
      break;
    }

    case 'gift_box': {
      rRect(ctx, ox + 4, oy + 11, o.w - 8, o.h - 11, 6);
      fillStroke(ctx, '#ef4444');
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 4, oy + 11, 8, o.h - 11);
      rRect(ctx, ox + 1, oy + 6, o.w - 2, 9, 4);
      fillStroke(ctx, '#f87171');
      // Golden bow loops
      ctx.beginPath();
      ctx.ellipse(cx - 7, oy + 3, 6.5, 4, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + 7, oy + 3, 6.5, 4, 0.3, 0, Math.PI * 2);
      fillStroke(ctx, '#fde047', INK, 1.6);
      drawCuteFace(ctx, cx, oy + 30, 0.75);
      break;
    }

    case 'rubber_duck': {
      // Plump body
      ctx.beginPath();
      ctx.ellipse(cx + 2, oy + 30, 19, 13, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#facc15');
      // Round duck head
      ctx.beginPath();
      ctx.arc(cx - 7, oy + 13, 12, 0, Math.PI * 2);
      fillStroke(ctx, '#fde047');
      // Cute orange bill
      ctx.beginPath();
      ctx.ellipse(cx - 18, oy + 15, 6, 3.5, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#f97316', INK, 1.7);
      // Wing & eye
      ctx.beginPath();
      ctx.ellipse(cx + 7, oy + 30, 8, 5.5, -0.2, 0, Math.PI * 2);
      fillStroke(ctx, '#eab308', INK, 1.6);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(cx - 10, oy + 11, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(251,113,133,0.72)';
      ctx.beginPath();
      ctx.ellipse(cx - 6, oy + 16, 3.2, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'donut_wheel': {
      const r = o.w / 2;
      ctx.translate(cx, cy);
      ctx.rotate(-tick * 0.16);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      fillStroke(ctx, '#d97706');
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, Math.PI, Math.PI * 2);
      ctx.arc(0, 0, r - 5, 0, Math.PI);
      fillStroke(ctx, '#f472b6', INK, 1.5);
      // Sprinkles
      ['#fde047', '#38bdf8', '#4ade80', '#ffffff'].forEach((col, i) => {
        ctx.fillStyle = col;
        const a = (i * Math.PI) / 2 + 0.4;
        ctx.fillRect(Math.cos(a) * 12 - 2, Math.sin(a) * 12 - 1.5, 5, 2.5);
      });
      // Center hole
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      fillStroke(ctx, '#4c2660', INK, 2);
      break;
    }

    case 'snail_chibi': {
      // Soft body
      rRect(ctx, ox + 2, oy + 20, o.w - 4, 15, 7.5);
      fillStroke(ctx, '#fde68a');
      // Swirl shell
      ctx.beginPath();
      ctx.arc(cx + 5, oy + 15, 14, 0, Math.PI * 2);
      fillStroke(ctx, '#fb923c');
      ctx.strokeStyle = '#ffedd5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx + 5, oy + 15, 8, 0.2, Math.PI * 1.7);
      ctx.stroke();
      // Antenna eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + 10, oy + 22);
      ctx.lineTo(ox + 7, oy + 10);
      ctx.moveTo(ox + 15, oy + 22);
      ctx.lineTo(ox + 14, oy + 10);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ox + 7, oy + 9, 2.6, 0, Math.PI * 2);
      ctx.arc(ox + 14, oy + 9, 2.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'traffic_cone': {
      rRect(ctx, ox + 2, GROUND_Y - 8, o.w - 4, 8, 3);
      fillStroke(ctx, '#f97316');
      ctx.beginPath();
      ctx.moveTo(cx - 5, oy + 2);
      ctx.lineTo(cx + 5, oy + 2);
      ctx.lineTo(ox + o.w - 5, GROUND_Y - 7);
      ctx.lineTo(ox + 5, GROUND_Y - 7);
      ctx.closePath();
      fillStroke(ctx, '#fb923c');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 10, oy + 16, 20, 7);
      drawCuteFace(ctx, cx, oy + 31, 0.72);
      break;
    }

    case 'snowman_mini': {
      ctx.beginPath();
      ctx.arc(cx, GROUND_Y - 15, 16, 0, Math.PI * 2);
      fillStroke(ctx, '#f8fafc');
      ctx.beginPath();
      ctx.arc(cx, GROUND_Y - 38, 13, 0, Math.PI * 2);
      fillStroke(ctx, '#ffffff');
      // Red scarf
      rRect(ctx, cx - 12, GROUND_Y - 29, 24, 6, 3);
      fillStroke(ctx, '#ef4444', INK, 1.5);
      // Top hat
      rRect(ctx, cx - 10, oy + 6, 20, 4, 2);
      fillStroke(ctx, '#334155', INK, 1.4);
      rRect(ctx, cx - 7, oy - 3, 14, 10, 2);
      fillStroke(ctx, '#475569', INK, 1.4);
      // Carrot nose & eyes
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(cx - 1, GROUND_Y - 38);
      ctx.lineTo(cx - 12, GROUND_Y - 36);
      ctx.lineTo(cx - 1, GROUND_Y - 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(cx - 4, GROUND_Y - 42, 2, 0, Math.PI * 2);
      ctx.arc(cx + 4, GROUND_Y - 42, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pumpkin_happy': {
      ctx.fillStyle = '#16a34a';
      rRect(ctx, cx - 3.5, oy - 2, 7, 10, 3);
      fillStroke(ctx, '#22c55e', INK, 1.6);
      ctx.beginPath();
      ctx.ellipse(cx - 9, cy + 4, 12, 16, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#ea580c');
      ctx.beginPath();
      ctx.ellipse(cx + 9, cy + 4, 12, 16, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#ea580c');
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 13, 17, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#f97316');
      drawCuteFace(ctx, cx, cy + 5, 0.85);
      break;
    }

    case 'bamboo_gate': {
      rRect(ctx, ox + 2, oy + 4, o.w - 4, 13, 6);
      fillStroke(ctx, '#22c55e');
      rRect(ctx, ox + 2, oy + 19, o.w - 4, 9, 4.5);
      fillStroke(ctx, '#4ade80');
      // Hanging little red wind chime
      ctx.beginPath();
      ctx.arc(cx, oy + 32, 6, 0, Math.PI * 2);
      fillStroke(ctx, '#fb7185', INK, 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('↓ CÚI', cx, GROUND_Y - 8);
      ctx.fillText('↓ CÚI', cx, GROUND_Y - 8);
      break;
    }

    case 'bee_squad': {
      const wing = Math.sin(tick * 0.45) * 4;
      ctx.beginPath();
      ctx.ellipse(cx + 2, oy + 6 + wing * 0.3, 11, 7, 0.3, 0, Math.PI * 2);
      fillStroke(ctx, '#e0f2fe', INK, 1.6);
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 19, 13, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#fde047');
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 2, oy + 8, 5, 22);
      ctx.fillRect(cx + 7, oy + 9, 5, 20);
      drawCuteFace(ctx, cx - 10, cy + 2, 0.55);
      break;
    }

    case 'paper_plane': {
      ctx.beginPath();
      ctx.moveTo(ox, cy + 1);
      ctx.lineTo(ox + o.w, oy + 2);
      ctx.lineTo(ox + o.w - 10, oy + o.h);
      ctx.closePath();
      fillStroke(ctx, '#ffffff');
      ctx.beginPath();
      ctx.moveTo(ox, cy + 1);
      ctx.lineTo(ox + o.w - 6, cy + 4);
      ctx.lineTo(ox + o.w - 10, oy + o.h);
      ctx.closePath();
      fillStroke(ctx, '#93c5fd', INK, 1.8);
      break;
    }

    case 'jelly_trampoline': {
      const sq = o.bounceAnim > 0 ? Math.sin(o.bounceAnim * Math.PI) * 7 : 0;
      ctx.beginPath();
      ctx.moveTo(ox + 8, oy + 8 + sq);
      ctx.lineTo(ox + o.w - 8, oy + 8 + sq);
      ctx.quadraticCurveTo(ox + o.w, GROUND_Y, ox + o.w - 4, GROUND_Y);
      ctx.lineTo(ox + 4, GROUND_Y);
      ctx.quadraticCurveTo(ox, GROUND_Y, ox + 8, oy + 8 + sq);
      ctx.closePath();
      fillStroke(ctx, '#c084fc');
      ctx.fillStyle = '#fae8ff';
      rRect(ctx, ox + 12, oy + 12 + sq, o.w - 24, 7, 3.5);
      ctx.fill();
      drawCuteFace(ctx, cx, oy + 26 + sq * 0.4, 0.8, true);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 7, oy - 3);
      ctx.lineTo(cx, oy - 10);
      ctx.lineTo(cx + 7, oy - 3);
      ctx.stroke();
      break;
    }

    case 'ice_cream_cone': {
      ctx.beginPath();
      ctx.moveTo(ox + 7, oy + 32);
      ctx.lineTo(ox + o.w - 7, oy + 32);
      ctx.lineTo(cx, GROUND_Y);
      ctx.closePath();
      fillStroke(ctx, '#f59e0b');
      // 3 pastel stacked scoops
      [
        [oy + 28, 14, '#86efac'],
        [oy + 16, 13, '#fef08a'],
        [oy + 5, 11.5, '#f9a8d4']
      ].forEach(([sy, r, col]) => {
        ctx.beginPath();
        ctx.arc(cx, sy, r, 0, Math.PI * 2);
        fillStroke(ctx, col);
      });
      drawCuteFace(ctx, cx, oy + 7, 0.65);
      break;
    }

    case 'lantern_float': {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 1.5, oy + o.h - 4, 3, 12);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 17, 15, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#f43f5e');
      rRect(ctx, cx - 9, oy + 2, 18, 6, 3);
      fillStroke(ctx, '#fde047', INK, 1.5);
      rRect(ctx, cx - 9, oy + o.h - 10, 18, 6, 3);
      fillStroke(ctx, '#fde047', INK, 1.5);
      drawCuteFace(ctx, cx, cy + 1, 0.72);
      break;
    }

    case 'boba_cup': {
      ctx.beginPath();
      ctx.moveTo(ox + 6, oy + 14);
      ctx.lineTo(ox + o.w - 6, oy + 14);
      ctx.lineTo(ox + o.w - 10, GROUND_Y);
      ctx.lineTo(ox + 10, GROUND_Y);
      ctx.closePath();
      fillStroke(ctx, '#fcd34d');
      rRect(ctx, cx + 4, oy - 3, 6, 18, 3);
      fillStroke(ctx, '#fb7185', INK, 1.6);
      rRect(ctx, ox + 3, oy + 10, o.w - 6, 8, 4);
      fillStroke(ctx, '#ffffff');
      // Boba pearls at bottom
      ctx.fillStyle = '#3b241c';
      [-6, 0, 6].forEach((d) => {
        ctx.beginPath();
        ctx.arc(cx + d, GROUND_Y - 7, 3.3, 0, Math.PI * 2);
        ctx.fill();
      });
      drawCuteFace(ctx, cx, oy + 32, 0.75);
      break;
    }

    case 'beach_ball': {
      const r = o.w / 2;
      ctx.translate(cx, cy);
      ctx.rotate(-tick * 0.16);
      const cols = ['#ef4444', '#fde047', '#38bdf8', '#4ade80'];
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
        ctx.closePath();
        fillStroke(ctx, cols[i], INK, 1.8);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      fillStroke(ctx, '#ffffff', INK, 1.6);
      break;
    }

    case 'sand_castle': {
      rRect(ctx, ox + 4, oy + 20, o.w - 8, o.h - 20, 4);
      fillStroke(ctx, '#fde047');
      rRect(ctx, ox + 1, oy + 10, 14, o.h - 10, 3);
      fillStroke(ctx, '#facc15');
      rRect(ctx, ox + o.w - 15, oy + 10, 14, o.h - 10, 3);
      fillStroke(ctx, '#facc15');
      rRect(ctx, cx - 8, oy + 4, 16, o.h - 4, 3);
      fillStroke(ctx, '#fef08a');
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(cx, oy - 6);
      ctx.lineTo(cx + 12, oy - 1);
      ctx.lineTo(cx, oy + 4);
      ctx.closePath();
      ctx.fill();
      rRect(ctx, cx - 6, GROUND_Y - 14, 12, 14, 6);
      fillStroke(ctx, '#78350f', INK, 1.4);
      break;
    }

    case 'pineapple_cool': {
      // Spiky crown leaves
      ctx.fillStyle = '#22c55e';
      [-8, 0, 8].forEach((d) => {
        ctx.beginPath();
        ctx.ellipse(cx + d, oy + 9, 5, 11, d * 0.04, 0, Math.PI * 2);
        fillStroke(ctx, '#22c55e', INK, 1.6);
      });
      ctx.beginPath();
      ctx.ellipse(cx, oy + 35, 16, 20, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#facc15');
      // Cool pixel sunglasses!
      rRect(ctx, cx - 12, oy + 27, 11, 7, 2);
      fillStroke(ctx, '#0f172a', INK, 1.3);
      rRect(ctx, cx + 1, oy + 27, 11, 7, 2);
      fillStroke(ctx, '#0f172a', INK, 1.3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 10, oy + 28.5, 4, 2);
      ctx.fillRect(cx + 3, oy + 28.5, 4, 2);
      break;
    }

    case 'watermelon_roll': {
      const r = o.w / 2;
      ctx.translate(cx, cy);
      ctx.rotate(-tick * 0.16);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      fillStroke(ctx, '#22c55e');
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 3.2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r - 3, i * 0.9 - 0.3, i * 0.9 + 0.3);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      fillStroke(ctx, '#fb7185', INK, 1.5);
      break;
    }

    case 'slime_king': {
      const sq = o.bounceAnim > 0 ? Math.sin(o.bounceAnim * Math.PI) * 6 : 0;
      ctx.beginPath();
      ctx.ellipse(cx, oy + 25 + sq, o.w * 0.46, 17 - sq * 0.5, 0, Math.PI, 0);
      ctx.quadraticCurveTo(ox + o.w - 3, GROUND_Y, cx, GROUND_Y);
      ctx.quadraticCurveTo(ox + 3, GROUND_Y, cx - o.w * 0.46, oy + 25 + sq);
      ctx.closePath();
      fillStroke(ctx, '#2dd4bf');
      // Tiny gold crown
      ctx.beginPath();
      ctx.moveTo(cx - 9, oy + 10 + sq);
      ctx.lineTo(cx - 8, oy + sq);
      ctx.lineTo(cx - 3, oy + 6 + sq);
      ctx.lineTo(cx, oy - 2 + sq);
      ctx.lineTo(cx + 3, oy + 6 + sq);
      ctx.lineTo(cx + 8, oy + sq);
      ctx.lineTo(cx + 9, oy + 10 + sq);
      ctx.closePath();
      fillStroke(ctx, '#facc15', INK, 1.6);
      drawCuteFace(ctx, cx, oy + 27 + sq * 0.4, 0.85, true);
      break;
    }

    case 'candy_cane_arch': {
      rRect(ctx, ox + 2, oy + 5, o.w - 4, 18, 9);
      fillStroke(ctx, '#ffffff');
      ctx.fillStyle = '#fb7185';
      for (let x = ox + 8; x < ox + o.w - 8; x += 12) {
        ctx.fillRect(x, oy + 6, 5.5, 16);
      }
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('↓ CÚI', cx, GROUND_Y - 8);
      ctx.fillText('↓ CÚI', cx, GROUND_Y - 8);
      break;
    }

    case 'origami_crane': {
      const f = Math.sin(tick * 0.25 + (o.phase || 0)) * 7;
      ctx.beginPath();
      ctx.moveTo(ox, cy + 2);
      ctx.lineTo(cx + 2, oy + 4 + f * 0.5);
      ctx.lineTo(ox + o.w, cy + 3);
      ctx.lineTo(cx, oy + o.h - 2);
      ctx.closePath();
      fillStroke(ctx, '#e879f9');
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx + 6, oy - 2 + f);
      ctx.lineTo(cx + 14, cy + 2);
      ctx.closePath();
      fillStroke(ctx, '#fae8ff', INK, 1.6);
      break;
    }

    case 'robot_mini': {
      rRect(ctx, cx - 2, oy, 4, 10, 2);
      fillStroke(ctx, '#94a3b8', INK, 1.4);
      ctx.beginPath();
      ctx.arc(cx, oy - 1, 4, 0, Math.PI * 2);
      fillStroke(ctx, '#fb7185', INK, 1.4);
      rRect(ctx, ox + 5, oy + 10, o.w - 10, 20, 6);
      fillStroke(ctx, '#60a5fa');
      rRect(ctx, ox + 9, oy + 15, o.w - 18, 9, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 6, oy + 17.5, 4, 4);
      ctx.fillRect(cx + 2, oy + 17.5, 4, 4);
      rRect(ctx, ox + 6, oy + 31, o.w - 12, 18, 5);
      fillStroke(ctx, '#93c5fd');
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 4, oy + 36, 8, 6);
      break;
    }

    case 'ghost_sheet': {
      ctx.beginPath();
      ctx.arc(cx, oy + 17, 16, Math.PI, 0);
      ctx.lineTo(cx + 16, oy + o.h - 4);
      ctx.quadraticCurveTo(cx + 10, oy + o.h + 2, cx + 5, oy + o.h - 5);
      ctx.quadraticCurveTo(cx, oy + o.h + 2, cx - 5, oy + o.h - 5);
      ctx.quadraticCurveTo(cx - 10, oy + o.h + 2, cx - 16, oy + o.h - 4);
      ctx.closePath();
      fillStroke(ctx, '#f8fafc');
      drawCuteFace(ctx, cx, oy + 20, 0.82);
      break;
    }

    case 'balloon_bun': {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, oy + 26);
      ctx.quadraticCurveTo(cx - 4, oy + 38, cx, oy + o.h + 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 8, oy + 16, 11, 13, -0.2, 0, Math.PI * 2);
      fillStroke(ctx, '#fb7185');
      ctx.beginPath();
      ctx.ellipse(cx + 8, oy + 14, 11, 13, 0.2, 0, Math.PI * 2);
      fillStroke(ctx, '#38bdf8');
      ctx.beginPath();
      ctx.ellipse(cx, oy + 10, 11, 13, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#fde047');
      break;
    }

    case 'treasure_mimic': {
      rRect(ctx, ox + 4, oy + 16, o.w - 8, o.h - 16, 6);
      fillStroke(ctx, '#d97706');
      rRect(ctx, ox + 3, oy + 6, o.w - 6, 12, 6);
      fillStroke(ctx, '#f59e0b');
      rRect(ctx, cx - 5, oy + 15, 10, 9, 2);
      fillStroke(ctx, '#fde047', INK, 1.5);
      drawCuteFace(ctx, cx, oy + 31, 0.72);
      break;
    }

    case 'rocket_toy': {
      // Fins
      ctx.beginPath();
      ctx.moveTo(ox + 8, GROUND_Y - 22);
      ctx.lineTo(ox, GROUND_Y);
      ctx.lineTo(ox + 12, GROUND_Y);
      ctx.closePath();
      fillStroke(ctx, '#ef4444');
      ctx.beginPath();
      ctx.moveTo(ox + o.w - 8, GROUND_Y - 22);
      ctx.lineTo(ox + o.w, GROUND_Y);
      ctx.lineTo(ox + o.w - 12, GROUND_Y);
      ctx.closePath();
      fillStroke(ctx, '#ef4444');
      // Body
      rRect(ctx, ox + 8, oy + 16, o.w - 16, o.h - 16, 10);
      fillStroke(ctx, '#f8fafc');
      // Nose cone
      ctx.beginPath();
      ctx.moveTo(cx, oy);
      ctx.lineTo(ox + o.w - 8, oy + 20);
      ctx.lineTo(ox + 8, oy + 20);
      ctx.closePath();
      fillStroke(ctx, '#f43f5e');
      // Round window
      ctx.beginPath();
      ctx.arc(cx, oy + 36, 7, 0, Math.PI * 2);
      fillStroke(ctx, '#38bdf8');
      break;
    }

    /* ============ 12 TERRIFYING HELL SUPER OBSTACLES (v84, 60FPS PURE VECTOR) ============ */
    case 'reaper_scythe': {
      ctx.fillStyle = '#1f1116';
      ctx.fillRect(ox + 2, oy + 4, o.w - 4, 8);
      ctx.beginPath();
      ctx.moveTo(ox, oy + 12);
      ctx.quadraticCurveTo(cx, oy + o.h + 12, ox + o.w, oy + 12);
      ctx.quadraticCurveTo(cx, oy + 18, ox, oy + 12);
      ctx.closePath();
      fillStroke(ctx, '#dc2626', '#fef08a', 2);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(cx - 3, oy - 16, 6, 22);
      break;
    }

    case 'hell_gate_portal': {
      rRect(ctx, ox + 2, oy + 8, 12, o.h - 8, 3);
      fillStroke(ctx, '#18181b', '#f97316', 2);
      rRect(ctx, ox + o.w - 14, oy + 8, 12, o.h - 8, 3);
      fillStroke(ctx, '#18181b', '#f97316', 2);
      rRect(ctx, ox - 4, oy, o.w + 8, 14, 4);
      fillStroke(ctx, '#7f1d1d', '#fde047', 2);
      ctx.fillStyle = 'rgba(239,68,68,0.68)';
      ctx.fillRect(ox + 14, oy + 14, o.w - 28, o.h - 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(ox + 19, oy + 22, o.w - 38, o.h - 26);
      break;
    }

    case 'cursed_skull_meteor': {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx - (GROUND_Y - cy) * 0.42, GROUND_Y, 19, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(220,38,38,0.55)';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 12);
      ctx.lineTo(cx + 42, cy - 34);
      ctx.lineTo(cx + 14, cy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      fillStroke(ctx, '#f8fafc', '#7f1d1d', 2.2);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 2, 4, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'shadow_demon_wing': {
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ox, oy + 2);
      ctx.lineTo(ox + 10, cy + 8);
      ctx.lineTo(cx, cy + 12);
      ctx.lineTo(ox + o.w - 10, cy + 8);
      ctx.lineTo(ox + o.w, oy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 2, 3.2, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'lava_geyser_spike': {
      const spikes = 3;
      const sw = o.w / spikes;
      for (let i = 0; i < spikes; i += 1) {
        const sx = ox + i * sw;
        const tipH = i === 1 ? o.h : o.h * 0.72;
        ctx.beginPath();
        ctx.moveTo(sx + 1, GROUND_Y);
        ctx.lineTo(sx + sw / 2, GROUND_Y - tipH);
        ctx.lineTo(sx + sw - 1, GROUND_Y);
        ctx.closePath();
        fillStroke(ctx, '#1c1917', '#f97316', 2);
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(ox + 2, GROUND_Y - 8, o.w - 4, 8);
      break;
    }

    case 'sawblade_inferno': {
      ctx.translate(cx, cy);
      ctx.rotate(tick * 0.25);
      drawStar(ctx, 0, 0, o.w * 0.52, o.w * 0.34, 10);
      fillStroke(ctx, '#991b1b', '#fecaca', 2);
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      fillStroke(ctx, '#fde047', '#450a0a', 1.8);
      break;
    }

    case 'void_eye_beam': {
      ctx.fillStyle = 'rgba(168,85,247,0.34)';
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 6);
      ctx.lineTo(cx - 18, GROUND_Y);
      ctx.lineTo(cx + 18, GROUND_Y);
      ctx.lineTo(cx + 6, cy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 14, 0, 0, Math.PI * 2);
      fillStroke(ctx, '#1e1b4b', '#e879f9', 2.2);
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      fillStroke(ctx, '#ef4444', '#fef08a', 1.5);
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 2, cy - 6, 4, 12);
      break;
    }

    case 'bone_cage_prison': {
      rRect(ctx, ox + 4, oy + 4, o.w - 8, o.h - 4, 8);
      fillStroke(ctx, '#1e1b24', '#e2e8f0', 2.2);
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 3.2;
      for (let i = 1; i <= 3; i += 1) {
        const bx = ox + 4 + ((o.w - 8) / 4) * i;
        ctx.beginPath();
        ctx.moveTo(bx, oy + 6);
        ctx.lineTo(bx, GROUND_Y - 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx - 6, oy + 28, 3, 0, Math.PI * 2);
      ctx.arc(cx + 6, oy + 28, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'phantom_train': {
      rRect(ctx, ox + 2, oy + 10, o.w - 4, o.h - 14, 8);
      fillStroke(ctx, '#0f172a', '#22d3ee', 2.2);
      rRect(ctx, ox + 10, oy, 16, 12, 3);
      fillStroke(ctx, '#1e293b', '#22d3ee', 1.8);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ox + 12, oy + 26, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(ox + 26, oy + 18, 16, 12);
      ctx.fillRect(ox + 48, oy + 18, 14, 12);
      break;
    }

    case 'blood_lightning_pillar': {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, oy);
      ctx.lineTo(cx - 10, oy + o.h * 0.34);
      ctx.lineTo(cx + 10, oy + o.h * 0.56);
      ctx.lineTo(cx - 8, oy + o.h * 0.8);
      ctx.lineTo(cx + 4, GROUND_Y);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }

    case 'chain_guillotine': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox + 14, oy - 22, 4, 24);
      ctx.fillRect(ox + o.w - 18, oy - 22, 4, 24);
      rRect(ctx, ox + 2, oy + 2, o.w - 4, o.h - 10, 4);
      fillStroke(ctx, '#475569', '#f87171', 2);
      ctx.beginPath();
      ctx.moveTo(ox + 2, oy + o.h - 8);
      ctx.lineTo(ox + o.w - 2, oy + o.h + 4);
      ctx.lineTo(ox + 2, oy + o.h + 4);
      ctx.closePath();
      fillStroke(ctx, '#dc2626', '#fef08a', 1.6);
      break;
    }

    case 'abyss_mimic_chest': {
      rRect(ctx, ox + 2, oy + 14, o.w - 4, o.h - 14, 6);
      fillStroke(ctx, '#4c0519', '#fb7185', 2.2);
      ctx.fillStyle = '#fef08a';
      for (let t = 0; t < 4; t += 1) {
        const tx = ox + 10 + t * 10;
        ctx.beginPath();
        ctx.moveTo(tx, oy + 20);
        ctx.lineTo(tx + 4, oy + 30);
        ctx.lineTo(tx + 8, oy + 20);
        ctx.fill();
      }
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(cx - 8, oy + 10, 3.2, 0, Math.PI * 2);
      ctx.arc(cx + 8, oy + 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'star_pinata':
    default: {
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(tick * 0.1 + (o.phase || 0)) * 0.16);
      drawStar(ctx, 0, 0, 22, 10, 5);
      fillStroke(ctx, '#a855f7');
      ctx.fillStyle = '#fde047';
      drawStar(ctx, 0, 0, 12, 5.5, 5);
      ctx.fill();
      drawCuteFace(ctx, 0, 1, 0.7);
      break;
    }
  }
  ctx.restore();
}
