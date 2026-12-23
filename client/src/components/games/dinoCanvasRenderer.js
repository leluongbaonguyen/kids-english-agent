import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  getSceneryAtDistance
} from '../../services/dinoRunnerEngine.js';
import { drawCuteObstacle } from './dinoObstacleRenderer.js';
import { drawSceneryBackground, drawSolidCuteTrack } from './dinoSceneryRenderer.js';

const INK = '#261a36'; // Warm dark plum cartoon ink outline for plush storybook clarity!

function rRect(ctx, x, y, w, h, r) {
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

function drawStar(ctx, cx, cy, outerR, innerR, pts = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / pts;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawCuteAccessory(ctx, accessoryId, hx, hy, tick) {
  if (!accessoryId || accessoryId === 'none') return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (accessoryId === 'crown') {
    // Plush royal rounded gold crown with jewel dots
    ctx.beginPath();
    ctx.moveTo(hx - 11, hy - 14);
    ctx.lineTo(hx - 13, hy - 26);
    ctx.lineTo(hx - 5, hy - 20);
    ctx.lineTo(hx, hy - 29);
    ctx.lineTo(hx + 5, hy - 20);
    ctx.lineTo(hx + 13, hy - 26);
    ctx.lineTo(hx + 11, hy - 14);
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx, hy - 18.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(hx - 7.5, hy - 18, 1.9, 0, Math.PI * 2);
    ctx.arc(hx + 7.5, hy - 18, 1.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'bow') {
    // Big adorable puffy pink polka-dot bow
    ctx.fillStyle = '#f472b6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(hx - 10, hy - 17, 9, 6, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx + 8, hy - 17, 9, 6, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx - 12, hy - 18, 1.6, 0, Math.PI * 2);
    ctx.arc(hx + 10, hy - 18, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.arc(hx - 1, hy - 17, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (accessoryId === 'goggles') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(hx - 17, hy - 11);
    ctx.lineTo(hx + 10, hy - 11);
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy - 11, 7.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx + 2, hy - 13, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessoryId === 'bunny') {
    const hop = Math.sin(tick * 0.2) * 2;
    [
      [hx - 7, -0.22, hop * 0.5],
      [hx + 5, 0.16, -hop * 0.5]
    ].forEach(([ex, rot, dy]) => {
      ctx.save();
      ctx.translate(ex, hy - 16 + dy);
      ctx.rotate(rot);
      ctx.fillStyle = '#fff5f7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -10, 5.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.ellipse(0, -9, 2.7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (accessoryId === 'halo') {
    const hover = Math.sin(tick * 0.14) * 2;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 25 + hover, 16, 4.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * ULTRA-CUTE Plushie / Vinyl-Toy Chibi Dino Renderer!
 * Soft rounded Yoshi-meets-Baby-T-Rex silhouette, thick warm cartoon outline,
 * huge sparkling anime eyes, rosy oval blush, scalloped dorsal puffs, tiny waving arms,
 * fluttering ribbon scarf, squash-and-stretch gait, and expressive KO dizzy-star death!
 */
function drawCuteDino(ctx, e, species, accessoryId, tick) {
  const ducking = Boolean(e.ducking) && !e.isDead;
  const isDead = Boolean(e.isDead);
  const inAir = e.y < GROUND_Y - 2;
  const isFever = !isDead && e.feverSec > 0;
  const isTurbo = !isDead && e.turboSec > 0;
  const isDashing = !isDead && e.dashSec > 0;
  const isPowered = isFever || isTurbo || isDashing;

  const baseX = DINO_X;
  const baseY = e.y;

  // Solid grounded oval contact shadow under Dino's cute feet
  const airRatio = Math.max(0.28, 1 - (GROUND_Y - baseY) / 210);
  ctx.fillStyle = 'rgba(20, 15, 38, 0.36)';
  ctx.beginPath();
  ctx.ellipse(baseX + 24, GROUND_Y + 3, 25 * airRatio, 6 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clean pastel speed streak behind Dino when Dashing / Fever / Turbo
  if (isPowered) {
    ctx.fillStyle = isDashing ? '#67e8f9' : isFever ? '#fde047' : '#f9a8d4';
    ctx.globalAlpha = 0.72;
    rRect(ctx, baseX - 48, baseY - (ducking ? 25 : 42), 48, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    rRect(ctx, baseX - 36, baseY - (ducking ? 22 : 39), 30, 4, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Squash-and-stretch chibi physics bounce!
  const runHop = isDead || inAir ? 0 : Math.abs(Math.sin(tick * 0.34)) * -4;
  const scaleX = isDead ? 1.04 : ducking ? 1.12 : inAir ? 0.94 : 1 + Math.sin(tick * 0.68) * 0.03;
  const scaleY = isDead ? 0.92 : ducking ? 0.78 : inAir ? 1.07 : 1 - Math.sin(tick * 0.68) * 0.03;

  ctx.translate(baseX + 24, baseY - (ducking ? 20 : 28) + runHop);
  if (isDead) {
    ctx.rotate(-0.24);
  } else if (isDashing) {
    ctx.rotate(0.14);
  } else if (inAir) {
    ctx.rotate(Math.max(-0.14, Math.min(0.14, e.vy * 0.00024)));
  }
  ctx.scale(scaleX, scaleY);

  const stride = isDead ? 0 : inAir ? 0.6 : Math.sin(tick * 0.38);
  const tailWag = isDead ? 0 : Math.sin(tick * 0.28) * 4;

  // 1. Plump curved wagging tail with rounded white-tipped end!
  ctx.fillStyle = species.body;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-28, 3 + tailWag * 0.4, -36, -6 + tailWag);
  ctx.quadraticCurveTo(-39, -12 + tailWag, -32, -11 + tailWag);
  ctx.quadraticCurveTo(-22, -4 + tailWag * 0.5, -6, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (species.level >= 3) {
    drawStar(ctx, -36, -9 + tailWag, 6.5, 3, 5);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 2. Cute scalloped rounded dorsal spine puffs on back
  ctx.fillStyle = species.crest;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  [[-15, -4], [-18, 4], [-15, 11]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 3. Cute back bouncing leg with cream toe pad
  ctx.save();
  ctx.translate(-7 + stride * 7, 17);
  ctx.fillStyle = species.crest;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.5, 9.5, stride * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(3, 6, 7, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Cute puffy feathered chibi wings (Lv5+ or Fever/Turbo)
  if (species.hasWings || isFever || isTurbo) {
    const flap = isDead ? 0 : Math.sin(tick * 0.4) * 8;
    ctx.save();
    ctx.translate(-11, -3);
    ctx.rotate(-0.45 + flap * 0.045);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-6, -4, 14, 7.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = species.belly;
    ctx.beginPath();
    ctx.ellipse(-4, -3, 9, 4, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Adorable pear-shaped plush body with soft vinyl shading!
  const bGrad = ctx.createRadialGradient(-4, -2, 3, 2, 4, 26);
  bGrad.addColorStop(0, species.bodyLight);
  bGrad.addColorStop(1, species.body);
  ctx.fillStyle = bGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(2, 5, 19, 18.5, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft creamy plump tummy patch
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(8.5, 8.5, 11, 13, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(38,26,54,0.22)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Cute chest heart / gem mark for Lv4+
  if (species.level >= 4) {
    ctx.fillStyle = '#fde047';
    drawStar(ctx, 10, 6, 4.5, 2, 4);
    ctx.fill();
  }

  // 6. Front bouncy leg with plush rounded foot
  ctx.save();
  ctx.translate(4 - stride * 7, 17);
  ctx.fillStyle = species.bodyLight;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.5, 9.5, -stride * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(3, 6, 7.2, 4.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 7. Tiny adorable stubby waving arm!
  ctx.fillStyle = species.bodyLight;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(17, 5, 7, 4.2, 0.42 + (isDead ? 0 : Math.sin(tick * 0.28) * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 8. Soft fluttering pastel ribbon scarf around Dino's neck
  const wave = isDead ? 0 : Math.sin(tick * 0.3) * 3.5;
  ctx.fillStyle = species.scarf;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -9);
  ctx.quadraticCurveTo(-22, -13 + wave, -34, -5 + wave);
  ctx.quadraticCurveTo(-30, 3 + wave, -20, 0 + wave * 0.5);
  ctx.lineTo(10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  rRect(ctx, -9, -11, 24, 7.5, 3.8);
  ctx.fill();
  ctx.stroke();

  // 9. BIG, ADORABLE, SCULPTED CHIBI DINO HEAD (Yoshi / Plush Toy proportions!)
  const hx = ducking ? 12 : 8;
  const hy = ducking ? -14 : -22;

  // Rounded head crest tufts behind head
  ctx.fillStyle = species.crest;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hx - 14, hy - 6, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx - 9, hy - 13, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft sculpted rounded head + cute puffy snout
  const hGrad = ctx.createRadialGradient(hx - 2, hy - 8, 3, hx + 4, hy, 25);
  hGrad.addColorStop(0, species.belly);
  hGrad.addColorStop(0.28, species.bodyLight);
  hGrad.addColorStop(1, species.body);
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(hx + 2, hy, 22, 17.5, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy Pixar vinyl forehead shine!
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.beginPath();
  ctx.ellipse(hx - 6, hy - 10, 7.5, 3.5, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Cute tiny nostril dot on snout
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(hx + 18, hy - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Cute huge anime sparkling Kawaii Eye!
  const ex = hx + 7;
  const ey = hy - 2;
  const blinking = !isDead && !isPowered && tick % 175 > 168;

  if (isDead) {
    // Unmistakable cute comic KO X-eye!
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex - 4.5, ey - 4.5);
    ctx.lineTo(ex + 4.5, ey + 4.5);
    ctx.moveTo(ex + 4.5, ey - 4.5);
    ctx.lineTo(ex - 4.5, ey + 4.5);
    ctx.stroke();
  } else if (isFever || e.happySec > 0) {
    // Super-joyful squinting smile eye ^
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, ey + 2, 5.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (blinking) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex - 5, ey + 1);
    ctx.quadraticCurveTo(ex, ey + 4, ex + 5, ey + 1);
    ctx.stroke();
  } else {
    // Big glossy multi-highlight anime eye!
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 6.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(ex + 1.1, ey + 0.6, 4.4, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big upper & tiny lower starlight catchlights!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 2.5, ey - 2.1, 2.2, 0, Math.PI * 2);
    ctx.arc(ex - 0.6, ey + 3, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Adorable glowing oval pink blush cheek!
  ctx.fillStyle = 'rgba(251,113,133,0.72)';
  ctx.beginPath();
  ctx.ellipse(hx + 2, hy + 6.5, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sweet tiny smiling mouth (+ tiny cute white tooth & pink tongue when happy/running!)
  if (isDead) {
    ctx.fillStyle = '#fda4af';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hx + 15, hy + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx + 13.5, hy + 4, 4.5, 0.2, Math.PI * 0.85);
    ctx.stroke();
    // Cute tiny white baby tooth!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(hx + 14.5, hy + 7.5);
    ctx.lineTo(hx + 17.5, hy + 6.5);
    ctx.lineTo(hx + 16, hy + 10);
    ctx.closePath();
    ctx.fill();
  }

  // Equipped sculpted cute Accessory on head!
  drawCuteAccessory(ctx, accessoryId, hx, hy, tick);

  // Lv1 cute baby leaf sprout on very top of head when wearing default scarf!
  if (species.level === 1 && (!accessoryId || accessoryId === 'none')) {
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(hx - 4, hy - 20, 5.5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy - 20, 5.5, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Spinning golden dizzy stars when Dino is KO'd / dead!
  if (isDead) {
    for (let s = 0; s < 3; s += 1) {
      const ang = tick * 0.1 + (s * Math.PI * 2) / 3;
      drawStar(ctx, hx + 4 + Math.cos(ang) * 18, hy - 22 + Math.sin(ang) * 4.5, 5.2, 2.3, 5);
      ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  // Clean crisp Energy Shield ring when shields > 0 and alive!
  if (!isDead && e.shields > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(56,189,248,0.14)';
    ctx.beginPath();
    ctx.arc(4, -2, 37, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, -2, 32, -2.3, -1.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCollectible(ctx, c, tick) {
  const bob = Math.sin(tick * 0.12 + (c.phase || 0)) * 3.5;
  const cx = c.x;
  const cy = c.y + bob;

  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;

  if (c.kind === 'coin') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 9.5px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 3.2);
  } else if (c.kind === 'gem') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 11, cy - 1);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 11, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx - 4, cy - 1);
    ctx.closePath();
    ctx.fill();
  } else if (c.kind === 'star') {
    ctx.fillStyle = '#fde047';
    drawStar(ctx, cx, cy, 12.5, 5.8, 5);
    ctx.fill();
    ctx.stroke();
  } else if (c.kind === 'shield') {
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 11, cy - 5);
    ctx.lineTo(cx + 8, cy + 7);
    ctx.lineTo(cx, cy + 13);
    ctx.lineTo(cx - 8, cy + 7);
    ctx.lineTo(cx - 11, cy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (c.kind === 'magnet') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 7.5, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 10, cy - 1, 5, 7);
    ctx.fillRect(cx + 5, cy - 1, 5, 7);
  } else if (c.kind === 'wing_boost') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy - 2, 9, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy - 2, 9, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    drawStar(ctx, cx, cy + 2, 7, 3.2, 5);
    ctx.fill();
    ctx.stroke();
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
 * Renders one silky-smooth 60FPS, 100% SOLID (non-transparent) frame featuring:
 * 50 cached scenic backdrops, super-cute thick-outlined solid track, 42 cute obstacles, and plush Chibi Dino!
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
  const { scene, sceneNumber, totalScenes, loopCount } = getSceneryAtDistance(e.dist || 0);

  // 1. Cached 50-Scene Backdrop (100% opaque sky, celestial, clouds, unique landmarks & roadside props)
  drawSceneryBackground(ctx, scene, e.scrollPx || 0, tick, calmMode);

  // 2. 100% SOLID Opaque Multi-Layered Professional Cute Running Track
  drawSolidCuteTrack(ctx, scene, e.scrollPx || 0, e.dist || 0, e.nextGateDist || 250, tick);

  // 3. Cute Glossy Collectibles
  for (const c of e.collectibles || []) {
    if (!c.taken) drawCollectible(ctx, c, tick);
  }

  // 4. All 42 Ultra-Cute Thick-Outlined Obstacles (12 core + 30 extra!)
  for (const o of e.obstacles || []) {
    drawCuteObstacle(ctx, o, tick);
  }

  // 5. Redesigned Ultra-Cute Plushie Chibi Dino!
  drawCuteDino(ctx, e, species, accessoryId, tick);

  // 6. Crisp Feedback Particles
  for (const p of e.particles || []) {
    ctx.globalAlpha = Math.max(0, Math.min(0.95, p.life * 2.2));
    ctx.fillStyle = p.color || '#fde047';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size || 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 7. Quiet High Milestone Popups
  for (const pop of e.popups || []) {
    ctx.save();
    ctx.font = '900 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const w = Math.max(82, pop.text.length * 7.2 + 20);
    rRect(ctx, pop.x - w / 2, pop.y - 14, w, 22, 11);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.strokeStyle = pop.color || '#fde047';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = pop.color || '#fde047';
    ctx.fillText(pop.text, pop.x, pop.y + 1);
    ctx.restore();
  }

  // 8. Solid High-Contrast Scene Pill (shows active Scene #/50!)
  ctx.save();
  const label = `${scene.emoji} ${scene.name} (${sceneNumber}/${totalScenes})`;
  ctx.font = 'bold 10.5px ui-sans-serif, system-ui, sans-serif';
  const pillW = Math.min(310, Math.max(176, label.length * 6.5 + 24));
  rRect(ctx, 14, 12, pillW, 25, 12.5);
  ctx.fillStyle = '#1e1b4b';
  ctx.fill();
  ctx.strokeStyle = scene.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(label, 25, 28);

  if (e.feverSec > 0) {
    rRect(ctx, CANVAS_W / 2 - 96, 12, 192, 25, 12.5);
    ctx.fillStyle = '#db2777';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`🌈 FEVER ×2 (${e.feverSec.toFixed(1)}s)`, CANVAS_W / 2, 28);
  }

  if (e.combo >= 3) {
    rRect(ctx, CANVAS_W - 134, 12, 120, 25, 12.5);
    ctx.fillStyle = '#4c1d95';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 ×${e.combo} • ∞${loopCount}`, CANVAS_W - 74, 28);
  }
  ctx.restore();

  // 9. World-Integrated Quiz Answer Feedback FX (Auspicious Cloud-Veins when RIGHT / Alarm Strobe when WRONG!)
  if (e.fxSec > 0 && e.fxKind) {
    const ratio = Math.min(1, e.fxSec / Math.max(0.1, e.fxMaxSec || 2.0));
    const pulse = Math.sin(tick * 0.55) > 0;
    ctx.save();
    if (e.fxKind === 'correct') {
      // Layered swirling auspicious cloud puffs trailing around Dino + blinking emerald/gold inner frame
      ctx.globalAlpha = Math.min(0.95, ratio * 1.4);
      const cxBase = DINO_X - 6;
      const cyBase = e.y - 26;
      for (let i = 0; i < 4; i += 1) {
        const px = cxBase - i * 24 + Math.sin(tick * 0.25 + i) * 5;
        const py = cyBase + Math.cos(tick * 0.2 + i * 1.4) * 14;
        const pr = 12 - i * 1.6;
        ctx.fillStyle = i % 2 === 0 ? '#fef9c3' : '#a7f3d0';
        ctx.strokeStyle = i % 2 === 0 ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.arc(px + pr * 0.72, py + 2, pr * 0.72, 0, Math.PI * 2);
        ctx.arc(px - pr * 0.65, py + 3, pr * 0.64, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Delicate spiral inner cloud-vein curl
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.42, 0.3, Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.strokeStyle = pulse ? '#fde047' : '#34d399';
      ctx.lineWidth = pulse ? 6 : 4;
      ctx.strokeRect(3, 3, CANVAS_W - 6, CANVAS_H - 6);
      ctx.strokeStyle = pulse ? '#38bdf8' : '#f9a8d4';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, CANVAS_W - 16, CANVAS_H - 16);
    } else if (e.fxKind === 'wrong') {
      // Flashing red/amber warning alarm border + overhead warning cloud puff
      ctx.globalAlpha = Math.min(0.95, ratio * 1.5);
      ctx.strokeStyle = pulse ? '#ef4444' : '#facc15';
      ctx.lineWidth = pulse ? 8 : 5;
      ctx.strokeRect(4, 4, CANVAS_W - 8, CANVAS_H - 8);
      ctx.fillStyle = pulse ? 'rgba(220,38,38,0.22)' : 'rgba(250,204,21,0.12)';
      ctx.fillRect(0, 0, CANVAS_W, 18);
      ctx.fillRect(0, CANVAS_H - 18, CANVAS_W, 18);
    }
    ctx.restore();
  }
}
