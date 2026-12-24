/**
 * dinoBossRenderer.js — Ultra-Detailed Cute Boss Painter (10 Distinct Animated Stage Bosses)
 * Zero backdrop-filter, pure crisp 60 FPS cartoon ink vectors + floating HP gauge + strike orbs.
 */

import { INK, rRect, drawStar, drawSparkle, drawGlowOrb } from '../../utils/canvasPrimitives.js';

function drawCuteBossEyes(ctx, cx, cy, angry = false, hit = false, tick = 0) {
  ctx.save();
  if (hit) {
    // Dizzy cute > < hit eyes!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 4); ctx.lineTo(cx - 8, cy); ctx.lineTo(cx - 14, cy + 4);
    ctx.moveTo(cx + 14, cy - 4); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx + 14, cy + 4);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const blink = tick % 190 > 184;
  if (blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy); ctx.lineTo(cx - 6, cy);
    ctx.moveTo(cx + 6, cy); ctx.lineTo(cx + 14, cy);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Sparkling oversized kawaii anime eyes
  [-11, 11].forEach((ox) => {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox, cy, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + ox - 1.7, cy - 1.8, 2.0, 0, Math.PI * 2);
    ctx.arc(cx + ox + 1.5, cy + 1.4, 1.0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Rosy cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx - 18, cy + 6, 4.5, 2.6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 18, cy + 6, 4.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Playful eyebrows when telegraphing attack
  if (angry) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy - 8); ctx.lineTo(cx - 6, cy - 5);
    ctx.moveTo(cx + 17, cy - 8); ctx.lineTo(cx + 6, cy - 5);
    ctx.stroke();
  }
  // Tiny cute mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (angry) {
    ctx.fillStyle = '#fb7185';
    ctx.arc(cx, cy + 8, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.arc(cx, cy + 6, 3.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniCrown(ctx, cx, topY, color = '#facc15') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 13, topY);
  ctx.lineTo(cx - 16, topY - 12);
  ctx.lineTo(cx - 6, topY - 6);
  ctx.lineTo(cx, topY - 16);
  ctx.lineTo(cx + 6, topY - 6);
  ctx.lineTo(cx + 16, topY - 12);
  ctx.lineTo(cx + 13, topY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(cx, topY - 6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDinoBossEncounter(ctx, boss, tick = 0) {
  if (!boss || !boss.active) return;
  const { x, y, meta, telegraphSec, hitFlashSec, hp, maxHp } = boss;
  const wobble = Math.sin(tick * 0.14) * 3;
  const flap = Math.sin(tick * 0.32) * 10;

  ctx.save();

  // 1. Soft Boss Aura + Telegraph Charge Ring
  drawGlowOrb(
    ctx,
    x,
    y,
    telegraphSec > 0 ? 64 : 52,
    telegraphSec > 0 ? 'rgba(251, 113, 133, 0.36)' : 'rgba(253, 224, 71, 0.22)'
  );
  if (telegraphSec > 0) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(x, y, 46 + Math.sin(tick * 0.6) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 2. Boss Silhouette & Signature Ultra-Cute Details by Boss ID
  ctx.save();
  ctx.translate(x, y);
  if (hitFlashSec > 0) {
    ctx.translate((Math.sin(tick * 1.6) > 0 ? 3 : -3), 0);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  switch (meta.id) {
    case 'cupcake_king': {
      // Ribbed cupcake wrapper base
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-24, 6); ctx.lineTo(24, 6); ctx.lineTo(18, 30); ctx.lineTo(-18, 30); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Fluffy swirled pink frosting dome
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.arc(-15, 2, 14, 0, Math.PI * 2);
      ctx.arc(15, 2, 14, 0, Math.PI * 2);
      ctx.arc(0, -10, 22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Colorful candy sprinkles
      [['#fde047', -12, -16], ['#34d399', 11, -18], ['#38bdf8', 0, -24]].forEach(([c, sx, sy]) => {
        ctx.fillStyle = c;
        rRect(ctx, sx, sy, 6, 3, 1.5);
        ctx.fill();
      });
      drawMiniCrown(ctx, 0, -28);
      drawCuteBossEyes(ctx, 0, 2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'coral_crab_mech': {
      // Animated pinching claws
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 34, -4 + flap * 0.35 * dir);
        ctx.fillStyle = meta.body;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0.3, Math.PI * 1.8);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      // Glossy crab shell
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.ellipse(0, 4, 32, 24, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Cute crystal visor
      ctx.fillStyle = meta.accent;
      rRect(ctx, -18, -16, 36, 9, 4.5);
      ctx.fill(); ctx.stroke();
      drawMiniCrown(ctx, 0, -21, '#fde047');
      drawCuteBossEyes(ctx, 0, 4, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'thunder_neko': {
      // Puffy storm cloud cushion
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(-20, 14, 15, 0, Math.PI * 2);
      ctx.arc(0, 18, 17, 0, Math.PI * 2);
      ctx.arc(20, 14, 15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Cute golden cat ears + round head
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.moveTo(-22, -8); ctx.lineTo(-26, -30); ctx.lineTo(-7, -18); ctx.closePath();
      ctx.moveTo(22, -8); ctx.lineTo(26, -30); ctx.lineTo(7, -18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -4, 24, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Forehead lightning mark
      ctx.fillStyle = meta.accent;
      drawStar(ctx, 0, -18, 6.5, 3, 4);
      ctx.fill();
      drawCuteBossEyes(ctx, 0, -3, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'galaxy_octo': {
      // Wiggling tentacles
      ctx.fillStyle = meta.body;
      for (let i = -2; i <= 2; i += 1) {
        const tx = i * 11;
        const tw = Math.sin(tick * 0.2 + i) * 4;
        rRect(ctx, tx - 4 + tw * 0.3, 12, 8, 22, 4);
        ctx.fill(); ctx.stroke();
      }
      // Translucent-look galaxy dome
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.arc(0, -4, 26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      drawSparkle(ctx, -12, -16, 5, '#fef9c3');
      drawSparkle(ctx, 13, -14, 4, '#67e8f9');
      drawMiniCrown(ctx, 0, -28, '#22d3ee');
      drawCuteBossEyes(ctx, 0, -2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'frost_yeti': {
      // Fluffy white yeti ears & horns
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-18, -18); ctx.lineTo(-28, -32); ctx.lineTo(-10, -24); ctx.closePath();
      ctx.moveTo(18, -18); ctx.lineTo(28, -32); ctx.lineTo(10, -24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      rRect(ctx, -28, -24, 56, 50, 22);
      ctx.fill(); ctx.stroke();
      // Blue frost scarf
      ctx.fillStyle = '#0ea5e9';
      rRect(ctx, -24, 14, 48, 10, 5);
      ctx.fill(); ctx.stroke();
      drawMiniCrown(ctx, 0, -24, '#7dd3fc');
      drawCuteBossEyes(ctx, 0, -2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'royal_bee': {
      // Fluttering glossy fairy-bee wings
      ctx.fillStyle = 'rgba(224,242,254,0.88)';
      ctx.beginPath();
      ctx.ellipse(-12, -20 + flap * 0.4, 16, 9, -0.4, 0, Math.PI * 2);
      ctx.ellipse(12, -20 - flap * 0.4, 16, 9, 0.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Plump striped honeybee body
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.ellipse(0, 2, 30, 22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#451a03';
      rRect(ctx, 6, -18, 7, 38, 3); ctx.fill();
      rRect(ctx, 17, -14, 6, 30, 3); ctx.fill();
      drawMiniCrown(ctx, -8, -18, '#fb923c');
      drawCuteBossEyes(ctx, -10, 2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'starfox_ufo': {
      // Glass dome with cute little fox silhouette inside!
      ctx.fillStyle = 'rgba(186,230,253,0.86)';
      ctx.beginPath();
      ctx.arc(0, -10, 22, Math.PI, 0);
      ctx.fill(); ctx.stroke();
      // Mini fox ears inside dome
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, -12, 11, 0, Math.PI * 2);
      ctx.fill();
      // Wide metallic pastel saucer rim
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.ellipse(0, 4, 40, 14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Spinning rim lights
      [-24, -8, 8, 24].forEach((lx, i) => {
        ctx.fillStyle = (tick + i * 7) % 16 < 8 ? '#fde047' : '#f472b6';
        ctx.beginPath();
        ctx.arc(lx, 5, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      drawCuteBossEyes(ctx, 0, -12, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'sakura_wyrm': {
      // Graceful floating sakura crystal wings
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.moveTo(-14, -6); ctx.lineTo(-42, -22 + flap * 0.5); ctx.lineTo(-28, 12); ctx.closePath();
      ctx.moveTo(14, -6); ctx.lineTo(42, -22 + flap * 0.5); ctx.lineTo(28, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      rRect(ctx, -26, -24, 52, 46, 20);
      ctx.fill(); ctx.stroke();
      // Emerald crystal horns
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(-14, -24); ctx.lineTo(-22, -38); ctx.lineTo(-5, -24); ctx.closePath();
      ctx.moveTo(14, -24); ctx.lineTo(22, -38); ctx.lineTo(5, -24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawCuteBossEyes(ctx, 0, -2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    case 'solar_phoenix': {
      // Flaming feathered chibi wings
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(-28, -4 + flap * 0.6, 20, 11, -0.35, 0, Math.PI * 2);
      ctx.ellipse(28, -4 + flap * 0.6, 20, 11, 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Golden crest feather
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-6, -24); ctx.lineTo(0, -40); ctx.lineTo(6, -24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawCuteBossEyes(ctx, 0, -2, telegraphSec > 0, hitFlashSec > 0, tick);
      break;
    }

    default: {
      // inferno_mecharex — Ultimate Cute-Fierce Hell Mecha-Rex Boss!
      // Glowing magma wings
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(12, -8); ctx.lineTo(46, -28 + flap * 0.6); ctx.lineTo(36, 12); ctx.closePath();
      ctx.moveTo(-12, -8); ctx.lineTo(-42, -26 + flap * 0.6); ctx.lineTo(-32, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Armored blocky Rex head & torso
      ctx.fillStyle = hitFlashSec > 0 ? '#ffffff' : meta.body;
      rRect(ctx, -30, -28, 60, 54, 16);
      ctx.fill(); ctx.stroke();
      // Golden lava visor + jaw teeth
      ctx.fillStyle = '#fde047';
      rRect(ctx, -24, 14, 48, 9, 4);
      ctx.fill(); ctx.stroke();
      // Hell King Crown
      drawMiniCrown(ctx, 0, -28, '#fde047');
      drawCuteBossEyes(ctx, -2, -4, true, hitFlashSec > 0, tick);
      break;
    }
  }
  ctx.restore();

  // 3. Boss Floating Name & Crisp HP Bar directly above Boss
  const barW = 94;
  const barX = x - barW / 2;
  const barY = y - 56 + wobble * 0.3;
  rRect(ctx, barX - 4, barY - 16, barW + 8, 28, 8);
  ctx.fillStyle = 'rgba(15, 20, 46, 0.88)';
  ctx.fill();
  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 9.5px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${meta.emoji} ${meta.name.slice(0, 18)}`, x, barY - 5);

  rRect(ctx, barX, barY, barW, 8, 4);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  if (pct > 0) {
    rRect(ctx, barX, barY, Math.max(8, barW * pct), 8, 4);
    ctx.fillStyle = pct > 0.45 ? '#fb7185' : '#fde047';
    ctx.fill();
  }

  // 4. Draw Boss Cute Dodgeable Projectiles
  for (const pr of boss.projectiles || []) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(tick * 0.18);
    drawGlowOrb(ctx, 0, 0, pr.r * 1.9, 'rgba(251, 113, 133, 0.32)');
    ctx.fillStyle = pr.color || '#fb7185';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    drawStar(ctx, 0, 0, pr.r, pr.r * 0.56, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Draw Glowing ⚡ Knowledge Strike Orbs (touch to blast Boss!)
  for (const orb of boss.strikeOrbs || []) {
    if (orb.taken) continue;
    const bob = Math.sin(tick * 0.16 + (orb.phase || 0)) * 4;
    ctx.save();
    ctx.translate(orb.x, orb.y + bob);
    drawGlowOrb(ctx, 0, 0, 26, 'rgba(56, 189, 248, 0.46)');
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 13px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡', 0, 4.5);
    ctx.restore();
  }

  ctx.restore();
}
