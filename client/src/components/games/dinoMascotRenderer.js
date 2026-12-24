import { GROUND_Y, DINO_X } from '../../services/dinoRunnerEngine.js';
import { drawStar, drawSparkle, drawGlowOrb } from '../../utils/canvasPrimitives.js';

/**
 * Cute pixel-block head accessory fitted cleanly to ALL 6 classic blocky mascots.
 */
function drawPixelAccessory(ctx, accessoryId, headX, headY, tick) {
  if (!accessoryId || accessoryId === 'none') return;
  ctx.save();
  if (accessoryId === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(headX + 4, headY - 8, 20, 8);
    ctx.fillRect(headX + 4, headY - 14, 5, 6);
    ctx.fillRect(headX + 11.5, headY - 16, 5, 8);
    ctx.fillRect(headX + 19, headY - 14, 5, 6);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(headX + 12, headY - 6, 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(headX + 6, headY - 5, 3, 3);
    ctx.fillRect(headX + 19, headY - 5, 3, 3);
  } else if (accessoryId === 'bow') {
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(headX + 2, headY - 9, 9, 7);
    ctx.fillRect(headX + 15, headY - 9, 9, 7);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(headX + 10, headY - 8, 6, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(headX + 4, headY - 7, 2, 2);
    ctx.fillRect(headX + 20, headY - 7, 2, 2);
  } else if (accessoryId === 'goggles') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(headX + 1, headY + 3, 27, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(headX + 13, headY + 1, 13, 9);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(headX + 15, headY + 3, 4, 3);
  } else if (accessoryId === 'bunny') {
    const hop = Math.round(Math.sin(tick * 0.25) * 2);
    ctx.fillStyle = '#fff5f7';
    ctx.fillRect(headX + 6, headY - 18 + hop, 6, 18);
    ctx.fillRect(headX + 16, headY - 19 - hop, 6, 19);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(headX + 8, headY - 15 + hop, 2, 12);
    ctx.fillRect(headX + 18, headY - 16 - hop, 2, 13);
  } else if (accessoryId === 'halo') {
    const hover = Math.sin(tick * 0.14) * 2;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(headX + 14, headY - 12 + hover, 13, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClassicEye(ctx, ex, ey, isDead, isHappy, tick, darkColor = '#0f172a') {
  if (isDead) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + 7, ey + 7);
    ctx.moveTo(ex + 7, ey);
    ctx.lineTo(ex, ey + 7);
    ctx.stroke();
    return;
  }
  if (isHappy) {
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 4);
    ctx.lineTo(ex + 3.5, ey);
    ctx.lineTo(ex + 7, ey + 4);
    ctx.stroke();
    return;
  }
  const blink = tick % 180 > 174;
  if (blink) {
    ctx.fillStyle = darkColor;
    ctx.fillRect(ex, ey + 3, 7, 2);
    return;
  }
  // Exact iconic V1 square white eye with crisp dark pupil + tiny shine!
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ex, ey, 7, 7);
  ctx.fillStyle = darkColor;
  ctx.fillRect(ex + 3, ey + 1, 4, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ex + 4, ey + 1, 1.8, 1.8);
}

function drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, legColor, pawColor, inAir, isDead, stride) {
  ctx.fillStyle = legColor;
  if (isDead) {
    ctx.fillRect(dinoX + 8, dinoTop + dinoH - 10, 8, 9);
    ctx.fillRect(dinoX + 22, dinoTop + dinoH - 12, 8, 9);
  } else if (!inAir) {
    const l1 = stride > 0 ? 11 : 7;
    const l2 = stride > 0 ? 7 : 11;
    ctx.fillRect(dinoX + 8, dinoTop + dinoH - 10, 8, l1);
    ctx.fillRect(dinoX + 22, dinoTop + dinoH - 10, 8, l2);
    if (pawColor) {
      ctx.fillStyle = pawColor;
      ctx.fillRect(dinoX + 8, dinoTop + dinoH - 10 + l1 - 3, 9, 3);
      ctx.fillRect(dinoX + 22, dinoTop + dinoH - 10 + l2 - 3, 9, 3);
    }
  } else {
    ctx.fillRect(dinoX + 9, dinoTop + dinoH - 12, 8, 9);
    ctx.fillRect(dinoX + 21, dinoTop + dinoH - 12, 8, 9);
    if (pawColor) {
      ctx.fillStyle = pawColor;
      ctx.fillRect(dinoX + 9, dinoTop + dinoH - 6, 9, 3);
      ctx.fillRect(dinoX + 21, dinoTop + dinoH - 6, 9, 3);
    }
  }
}

/**
 * Renders the ORIGINAL FIRST-VERSION classic blocky T-Rex (0fc695d style)
 * OR any of the 5 brand-new ultra-cute matching classic pixel-chibi companion beasts (5 linh thú)!
 * Mascots: 'dino' | 'fox' | 'bunny' | 'panda' | 'unicorn' | 'dragon'
 */
export function drawClassicMascot(ctx, e, species, accessoryId, mascotId = 'dino', tick = 0) {
  const ducking = Boolean(e.ducking) && !e.isDead;
  const isDead = Boolean(e.isDead);
  const inAir = e.y < GROUND_Y - 2;
  const isFever = !isDead && e.feverSec > 0;
  const isTurbo = !isDead && e.turboSec > 0;
  const isDashing = !isDead && e.dashSec > 0;
  const isHappy = isFever || e.happySec > 0;

  const dinoW = ducking ? 54 : 42;
  const dinoH = ducking ? 28 : 48;
  const dinoX = DINO_X;
  const runBob = isDead || inAir ? 0 : Math.abs(Math.sin(tick * 0.34)) * -2;
  const dinoTop = e.y - dinoH + runBob;
  const stride = isDead ? 0 : Math.sin(tick * 0.42);
  const wag = isDead ? 0 : Math.sin(tick * 0.3) * 3;

  // Ground shadow under feet
  const airRatio = Math.max(0.28, 1 - (GROUND_Y - e.y) / 210);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(dinoX + dinoW / 2, GROUND_Y + 3, 24 * airRatio, 5.5 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clean pastel speed trail during Dash / Fever / Turbo
  if (isDashing || isFever || isTurbo) {
    const trailCol = isDashing ? '#38bdf8' : isFever ? '#fde047' : '#f472b6';
    ctx.save();
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = trailCol;
    ctx.fillRect(dinoX - 38, dinoTop + 14, 34, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dinoX - 28, dinoTop + 23, 26, 4);
    ctx.restore();
  }

  ctx.save();

  // Exact V1 turbo / shield ring around mascot!
  if (!isDead && (isTurbo || isFever)) {
    ctx.strokeStyle = isFever ? '#fde047' : '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dinoX + dinoW / 2, dinoTop + dinoH / 2, 34, 0, Math.PI * 2);
    ctx.stroke();
  } else if (!isDead && e.shields > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.beginPath();
    ctx.arc(dinoX + dinoW / 2, dinoTop + dinoH / 2, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Gentle backward tilt if KO'd
  if (isDead) {
    ctx.translate(dinoX + dinoW / 2, dinoTop + dinoH / 2);
    ctx.rotate(-0.18);
    ctx.translate(-(dinoX + dinoW / 2), -(dinoTop + dinoH / 2));
  }

  let headX = dinoX + 12;
  let headY = dinoTop;

  switch (mascotId) {
    case 'fox': {
      // 🦊 Cáo Sao Cam — classic cute blocky pixel fox!
      // Fluffy wagging orange tail with crisp white pixel tip
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(dinoX + 2, dinoTop + dinoH * 0.56);
      ctx.lineTo(dinoX - 22, dinoTop + dinoH * 0.28 + wag);
      ctx.lineTo(dinoX - 18, dinoTop + dinoH * 0.68 + wag * 0.5);
      ctx.lineTo(dinoX + 4, dinoTop + dinoH * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(dinoX - 23, dinoTop + dinoH * 0.28 + wag, 9, 9);

      // Cute body & white cream chest
      ctx.fillStyle = '#f97316';
      ctx.fillRect(dinoX + 2, dinoTop + 14, dinoW - 10, dinoH - 22);
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(dinoX + 15, dinoTop + 20, 12, dinoH - 30);

      // Square fox head + cream snout
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(headX, headY + 2, dinoW - 11, 21);
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(headX + 12, headY + 14, 19, 9);

      // Twin cute pointed fox ears with cream inner + dark tips
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(headX + 2, headY + 3);
      ctx.lineTo(headX + 6, headY - 9);
      ctx.lineTo(headX + 12, headY + 3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(headX + 15, headY + 3);
      ctx.lineTo(headX + 21, headY - 10);
      ctx.lineTo(headX + 26, headY + 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(headX + 5, headY - 5, 3, 5);
      ctx.fillRect(headX + 19, headY - 6, 3, 6);

      // Cyan scarf, rosy blush, dark nose & classic cute eye
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(dinoX + 4, dinoTop + 19, dinoW - 16, 4);
      ctx.fillRect(dinoX - 8, dinoTop + 20 + wag * 0.4, 12, 4);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(headX + 12, headY + 13, 5, 3);
      ctx.fillStyle = '#431407';
      ctx.fillRect(headX + 28, headY + 13, 4, 3);
      drawClassicEye(ctx, headX + 16, headY + 6, isDead, isHappy, tick, '#431407');
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, '#ea580c', '#431407', inAir, isDead, stride);
      break;
    }

    case 'bunny': {
      // 🐰 Thỏ Mây Hồng — classic cute blocky pixel bunny!
      // Fluffy white cotton-ball puff tail
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dinoX - 10, dinoTop + dinoH * 0.52 + wag * 0.4, 12, 12);
      ctx.fillStyle = '#fce7f3';
      ctx.fillRect(dinoX - 8, dinoTop + dinoH * 0.56 + wag * 0.4, 6, 6);

      // Tall bouncing twin pastel bunny ears!
      const earBounce = isDead ? 0 : Math.round(Math.sin(tick * 0.34) * 2);
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(headX + 4, headY - 19 + earBounce, 8, 22);
      ctx.fillRect(headX + 16, headY - 21 - earBounce, 8, 24);
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(headX + 6, headY - 16 + earBounce, 4, 16);
      ctx.fillRect(headX + 18, headY - 18 - earBounce, 4, 18);

      // Chubby pink body + cream tummy
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(dinoX + 2, dinoTop + 12, dinoW - 9, dinoH - 20);
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(dinoX + 14, dinoTop + 19, 13, dinoH - 29);

      // Blocky head + golden scarf
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(headX, headY + 1, dinoW - 10, 22);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(dinoX + 6, dinoTop + 19, dinoW - 16, 4);
      ctx.fillRect(dinoX - 7, dinoTop + 21 + wag * 0.4, 13, 4);

      // Rosy blush, tiny nose & sparkle eye
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(headX + 10, headY + 13, 6, 3);
      ctx.fillRect(headX + 27, headY + 11, 4, 3);
      drawClassicEye(ctx, headX + 16, headY + 6, isDead, isHappy, tick, '#831843');
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, '#ec4899', '#ffffff', inAir, isDead, stride);
      break;
    }

    case 'panda': {
      // 🐼 Gấu Trúc Bông — classic cute blocky pixel panda!
      // Round black tail puff
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dinoX - 8, dinoTop + dinoH * 0.56, 10, 10);

      // Chubby white body + black shoulder band
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(dinoX + 1, dinoTop + 12, dinoW - 8, dinoH - 20);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dinoX + 1, dinoTop + 12, 11, 14);

      // Cute tiny green bamboo shoot held in front paw!
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(dinoX + dinoW - 5, dinoTop + 16, 4, 16);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(dinoX + dinoW - 3, dinoTop + 14, 7, 4);

      // White panda square head + iconic black ears
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(headX + 1, headY - 7, 9, 9);
      ctx.fillRect(headX + 19, headY - 7, 9, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(headX, headY + 1, dinoW - 10, 22);

      // Iconic black panda eye patch + sparkle eye
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(headX + 14, headY + 5, 11, 10);
      drawClassicEye(ctx, headX + 16, headY + 6, isDead, isHappy, tick, '#020617');

      // Cute red scarf + tiny nose + blush
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(dinoX + 4, dinoTop + 19, dinoW - 14, 4);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(headX + 10, headY + 14, 4, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(headX + 27, headY + 12, 4, 3);
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, '#1e293b', '#0f172a', inAir, isDead, stride);
      break;
    }

    case 'unicorn': {
      // 🦄 Kỳ Lân Cầu Vồng — classic cute blocky pixel unicorn!
      // Stacked rainbow tail!
      const rb = ['#f472b6', '#fbbf24', '#34d399', '#38bdf8', '#a855f7'];
      rb.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(dinoX - 18 + i * 2, dinoTop + 16 + i * 4 + wag * 0.4, 16 - i, 4.5);
      });

      // Tiny flapping white chibi wing
      const flap = isDead ? 0 : Math.sin(tick * 0.42) * 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dinoX + 3, dinoTop + 11 + flap, 14, 8);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(dinoX + 5, dinoTop + 13 + flap, 10, 4);

      // Pastel lavender body + cream tummy
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(dinoX + 2, dinoTop + 12, dinoW - 9, dinoH - 20);
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(dinoX + 14, dinoTop + 19, 13, dinoH - 29);

      // Rainbow mane down the back of the head!
      ['#f472b6', '#fde047', '#38bdf8', '#c084fc'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(headX - 5, headY + 1 + i * 5, 7, 5);
      });

      // Square lavender head + shimmering golden pixel horn!
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(headX, headY + 1, dinoW - 10, 22);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(headX + 18, headY + 2);
      ctx.lineTo(headX + 24, headY - 14);
      ctx.lineTo(headX + 27, headY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(headX + 22, headY - 7, 2.5, 4);

      // Sky scarf, pink blush & sparkle eye
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(dinoX + 5, dinoTop + 19, dinoW - 15, 4);
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(headX + 11, headY + 13, 5, 3);
      drawClassicEye(ctx, headX + 16, headY + 6, isDead, isHappy, tick, '#581c87');
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, '#c084fc', '#fde047', inAir, isDead, stride);
      break;
    }

    case 'dragon': {
      // 🐉 Bé Rồng Mây Xanh — classic cute blocky pixel sky dragon!
      // Winding turquoise tail with golden diamond tip
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(dinoX - 18, dinoTop + dinoH * 0.5 + wag * 0.4, 22, 8);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(dinoX - 24, dinoTop + dinoH * 0.5 + 4 + wag * 0.4);
      ctx.lineTo(dinoX - 18, dinoTop + dinoH * 0.5 - 3 + wag * 0.4);
      ctx.lineTo(dinoX - 12, dinoTop + dinoH * 0.5 + 4 + wag * 0.4);
      ctx.lineTo(dinoX - 18, dinoTop + dinoH * 0.5 + 11 + wag * 0.4);
      ctx.closePath();
      ctx.fill();

      // Tiny golden-cyan cloud wings
      const flap = isDead ? 0 : Math.sin(tick * 0.42) * 4;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(dinoX + 2, dinoTop + 9 + flap, 14, 9);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(dinoX + 4, dinoTop + 11 + flap, 10, 5);

      // Dragon body + cream belly
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(dinoX + 2, dinoTop + 12, dinoW - 8, dinoH - 20);
      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(dinoX + 14, dinoTop + 18, 13, dinoH - 28);

      // Golden twin horns + dorsal mane squares
      ctx.fillStyle = '#fde047';
      ctx.fillRect(headX + 4, headY - 9, 5, 10);
      ctx.fillRect(headX + 16, headY - 10, 5, 11);
      ctx.fillRect(headX + 2, headY - 12, 3, 4);
      ctx.fillRect(headX + 20, headY - 12, 3, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(dinoX - 1, dinoTop + 14, 6, 6);
      ctx.fillRect(dinoX + 1, dinoTop + 23, 6, 6);

      // Square dragon head + coral scarf + blush + sparkle eye
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(headX, headY + 1, dinoW - 10, 22);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(dinoX + 5, dinoTop + 19, dinoW - 15, 4);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(headX + 11, headY + 13, 5, 3);
      drawClassicEye(ctx, headX + 16, headY + 6, isDead, isHappy, tick, '#083344');
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, '#0891b2', '#fde047', inAir, isDead, stride);
      break;
    }

    case 'dino':
    default: {
      // 🦖 EXACT FIRST-VERSION CLASSIC BLOCKY PIXEL T-REX (restored from 0fc695d!)
      const bodyCol = species?.body || '#10b981';
      const bellyCol = species?.belly || '#d1fae5';
      const crestCol = species?.crest || '#059669';

      // Iconic V1 triangular tail
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(dinoX, dinoTop + dinoH * 0.55);
      ctx.lineTo(dinoX - 16, dinoTop + dinoH * 0.35 + wag * 0.3);
      ctx.lineTo(dinoX + 6, dinoTop + dinoH * 0.8);
      ctx.closePath();
      ctx.fill();

      // Iconic V1 blocky torso & square head
      ctx.fillStyle = bodyCol;
      ctx.fillRect(dinoX, dinoTop + 10, dinoW - 8, dinoH - 16);
      ctx.fillRect(dinoX + 12, dinoTop, dinoW - 10, 22);

      // Cute belly & dorsal square crest spikes
      ctx.fillStyle = bellyCol;
      ctx.fillRect(dinoX + 14, dinoTop + 18, 12, dinoH - 28);
      ctx.fillStyle = crestCol;
      ctx.fillRect(dinoX + 4, dinoTop + 5, 7, 7);
      ctx.fillRect(dinoX - 2, dinoTop + 15, 6, 7);

      // Tiny cute dino arm
      ctx.fillStyle = crestCol;
      ctx.fillRect(dinoX + dinoW - 9, dinoTop + 26, 7, 4);

      // Iconic V1 white square eye + dark pupil (X-eye when KO'd, ^ when happy!)
      drawClassicEye(ctx, dinoX + dinoW - 13, dinoTop + 4, isDead, isHappy, tick, '#0f172a');

      // Subtle rosy blush dot for extra cuteness
      ctx.fillStyle = 'rgba(251,113,133,0.65)';
      ctx.fillRect(dinoX + dinoW - 17, dinoTop + 13, 5, 3);

      // Articulated V1 running legs
      drawLegs(ctx, dinoX, dinoTop, dinoW, dinoH, bodyCol, null, inAir, isDead, stride);
      break;
    }
  }

  // Equipped wearable head accessory fitted cleanly onto whichever mascot is active!
  drawPixelAccessory(ctx, accessoryId, headX, headY, tick);

  // Ultra-detailed Character Upgrade Visuals (Evo Wings, Hero Cape, Orbiting Star Drones & Prism Aura!)
  const evoLv = Number(species?.level) || 1;
  if (!isDead && evoLv >= 2) {
    // Flowing glowing hero ribbon trail behind mascot
    const capeWave = Math.sin(tick * 0.34) * 4;
    ctx.fillStyle = species?.scarf || '#fb7185';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(dinoX + 4, dinoTop + 18);
    ctx.quadraticCurveTo(dinoX - 10, dinoTop + 14 + capeWave, dinoX - 24 - Math.min(12, evoLv * 2), dinoTop + 20 - capeWave);
    ctx.lineTo(dinoX - 18 - Math.min(10, evoLv * 1.5), dinoTop + 28 + capeWave * 0.5);
    ctx.quadraticCurveTo(dinoX - 6, dinoTop + 24, dinoX + 6, dinoTop + 25);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (!isDead && evoLv >= 3 && mascotId !== 'dragon') {
    // Crystalline / Flame / Prism Chibi Wings unlocked from Character Evo Lv3+!
    const wingFlap = Math.sin(tick * 0.44) * 5;
    ctx.save();
    ctx.fillStyle = evoLv >= 8 ? '#fde047' : evoLv >= 6 ? '#7dd3fc' : evoLv >= 5 ? '#fb923c' : '#fbcfe8';
    ctx.strokeStyle = '#261a36';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(dinoX + 6, dinoTop + 16 + wingFlap, 11, 6, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(dinoX + 7, dinoTop + 15 + wingFlap, 5, 2.5, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!isDead && evoLv >= 5) {
    // Orbiting mini starlight drones (visual proof of high-tier character upgrades!)
    const droneCount = evoLv >= 8 ? 3 : 2;
    for (let d = 0; d < droneCount; d += 1) {
      const ang = tick * 0.08 + (d * Math.PI * 2) / droneCount;
      const ox = dinoX + dinoW * 0.5 + Math.cos(ang) * 32;
      const oy = dinoTop + dinoH * 0.45 + Math.sin(ang) * 16;
      drawSparkle(ctx, ox, oy, evoLv >= 8 ? 6.5 : 5, d % 2 === 0 ? '#fde047' : '#67e8f9');
    }
  }

  if (!isDead && evoLv >= 7) {
    drawGlowOrb(ctx, dinoX + dinoW * 0.5, dinoTop + dinoH * 0.5, 42, 'rgba(253, 224, 71, 0.24)');
  }

  // Spinning golden dizzy stars above head when KO'd / dead!
  if (isDead) {
    for (let s = 0; s < 3; s += 1) {
      const ang = tick * 0.1 + (s * Math.PI * 2) / 3;
      drawStar(ctx, headX + 14 + Math.cos(ang) * 16, headY - 12 + Math.sin(ang) * 4, 5, 2.2, 5);
      ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.fill();
    }
  }

  ctx.restore();
}
