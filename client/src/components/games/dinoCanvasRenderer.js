import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  getSceneryAtDistance,
  getDinoDifficultyPhase,
  getTrailById
} from '../../services/dinoRunnerEngine.js';
import { INK, rRect, drawStar } from '../../utils/canvasPrimitives.js';
import { drawCuteObstacle } from './dinoObstacleRenderer.js';
import { drawSceneryBackground, drawSolidCuteTrack } from './dinoSceneryRenderer.js';
import { drawClassicMascot } from './dinoMascotRenderer.js';
import { drawDinoBossEncounter } from './dinoBossRenderer.js';
import { getGameHellState } from '../../services/gameHellModeEngine.js';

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

function getSmartCanvasDpr(adaptiveDprCap = 1.25, viewW = CANVAS_W, viewH = CANVAS_H, isFullscreen = false) {
  if (typeof window === 'undefined') return 1;
  const tier = document.documentElement?.getAttribute?.('data-perf-tier') || 'balanced';
  const nativeDpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const cap = Math.max(0.75, Math.min(1.5, Number(adaptiveDprCap) || 1.25));
  const tierCap = tier === 'eco' || tier === 'lite' ? Math.min(cap, 1.05) : cap;
  let dpr = Math.min(nativeDpr, tierCap);
  // Strict backing-pixel budget eliminates 5M–8M pixel software-composited lag in fullscreen while keeping razor-sharp HD!
  const maxPixels = isFullscreen ? 1450000 : 1100000;
  const basePixels = Math.max(1, viewW * viewH);
  const budgetDpr = Math.sqrt(maxPixels / basePixels);
  if (dpr > budgetDpr) {
    dpr = Math.max(0.75, budgetDpr);
  }
  return Math.round(dpr * 100) / 100;
}

function drawEquipTrail(ctx, e, trailId, trailLv, tick) {
  if (e.isDead || (e.speed || 0) < 60) return;
  const trail = getTrailById(trailId);
  const cols = trail.colors || ['#fde047', '#38bdf8'];
  const lvScale = Math.min(1.6, 1 + (Math.max(1, trailLv || 1) - 1) * 0.08);
  const count = Math.min(6, 3 + Math.floor((trailLv || 1) / 3));
  const baseX = DINO_X + 4;
  const baseY = (e.y || GROUND_Y) - (e.ducking ? 16 : 24);

  ctx.save();
  if (trail.id === 'rainbow' || trail.id === 'neon_bolt') {
    ctx.lineCap = 'round';
    const bands = Math.min(4, cols.length);
    for (let b = 0; b < bands; b += 1) {
      ctx.strokeStyle = cols[b];
      ctx.lineWidth = (trail.id === 'rainbow' ? 3.2 : 2.6) * lvScale;
      ctx.globalAlpha = 0.62 - b * 0.08;
      ctx.beginPath();
      const oy = (b - (bands - 1) / 2) * 4.5;
      ctx.moveTo(baseX, baseY + oy);
      const len = 34 + count * 7;
      for (let seg = 1; seg <= 4; seg += 1) {
        const sx = baseX - (len * seg) / 4;
        const wave = Math.sin(tick * 0.28 + seg * 1.1 + b) * (trail.id === 'neon_bolt' ? 5.2 : 2.6);
        ctx.lineTo(sx, baseY + oy + wave);
      }
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < count; i += 1) {
      const lag = 12 + i * 13 + ((tick * 3 + i * 7) % 10);
      const py = baseY + Math.sin(tick * 0.22 + i * 1.4) * 9;
      const r = Math.max(2.2, (5.2 - i * 0.55) * lvScale);
      ctx.globalAlpha = Math.max(0.18, 0.72 - i * 0.11);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      if (trail.id === 'sakura') {
        ctx.ellipse(baseX - lag, py, r * 1.3, r * 0.7, tick * 0.08 + i, 0, Math.PI * 2);
      } else {
        ctx.arc(baseX - lag, py, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawObstacleTelegraph(ctx, ob, tick) {
  if (ob.kind !== 'meteor' || (ob.yOffset || 0) <= 24) return;
  const cx = ob.x + ob.w * 0.5;
  const cy = GROUND_Y - (ob.yOffset || 0) - ob.h * 0.5;
  const speedRatio = (ob.speedFactor || 1.2) * 340;
  const tDrop = Math.max(0.05, (ob.yOffset || 0) / Math.max(120, ob.vy || 190));
  const impactX = Math.max(DINO_X - 20, cx - speedRatio * tDrop * 0.35);

  ctx.save();
  // Dashed laser trajectory guide so diagonal meteors are 100% fair & readable!
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(impactX, GROUND_Y - 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Pulsing ground target reticle
  const pulse = 1 + Math.sin(tick * 0.35) * 0.18;
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(impactX, GROUND_Y - 2, 16 * pulse, 5 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.fill();
  ctx.restore();
}

export function renderDinoFrame(
  canvas,
  engineState,
  species,
  accessoryId,
  {
    calmMode = true,
    mascotId = 'dino',
    trailId = 'stardust',
    trailLv = 1,
    level100 = 1,
    isFullscreen = false,
    hudTopInsetPx = 12,
    boxWidth = 0,
    boxHeight = 0,
    adaptiveDprCap = 1.25
  } = {}
) {
  if (!canvas) return;
  const ctx =
    canvas.__dinoCtx2d ||
    (canvas.__dinoCtx2d =
      canvas.getContext('2d', { alpha: false, desynchronized: true }) ||
      canvas.getContext('2d', { alpha: false }));
  if (!ctx) return;

  const boxW = boxWidth > 0 ? boxWidth : (canvas.clientWidth || CANVAS_W);
  const boxH = boxHeight > 0 ? boxHeight : (canvas.clientHeight || CANVAS_H);
  const baseAspect = CANVAS_W / CANVAS_H;
  const boxAspect = Math.max(0.45, Math.min(4.2, boxW / Math.max(1, boxH)));

  let viewW = CANVAS_W;
  let viewH = CANVAS_H;
  let padTop = 0;
  let padBottom = 0;

  if (boxAspect >= baseAspect) {
    // Ultra-wide landscape screen -> extend world smoothly to the right (zero cropping, zero sidebars!)
    viewH = CANVAS_H;
    viewW = Math.min(1560, Math.max(CANVAS_W, Math.round(CANVAS_H * boxAspect)));
  } else {
    // Standard 16:9 / tablet / portrait phone -> zoom slightly on portrait for chunky readable Dino,
    // extend lush sky above and solid soil strata below!
    viewW = boxAspect < 1.1 ? 680 : CANVAS_W;
    viewH = Math.min(1320, Math.max(CANVAS_H, Math.round(viewW / boxAspect)));
    const extraH = viewH - CANVAS_H;
    padTop = Math.round(extraH * (isFullscreen ? 0.6 : 0.66));
    padBottom = extraH - padTop;
  }

  const dpr = getSmartCanvasDpr(adaptiveDprCap, viewW, viewH, isFullscreen);
  const targetW = Math.round(viewW * dpr);
  const targetH = Math.round(viewH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, Math.round(padTop * dpr));
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = dpr > 1.15 ? 'medium' : 'low';

  const e = engineState;
  const tick = e.frameTick || 0;
  const effectiveDist =
    typeof e.manualSceneIdx === 'number' && e.manualSceneIdx >= 0
      ? e.manualSceneIdx * 160 + ((e.dist || 0) % 160)
      : (e.dist || 0);
  const { scene, sceneNumber, totalScenes, loopCount } = getSceneryAtDistance(effectiveDist);
  const hellState = getGameHellState('dino_runner');

  // 1. Crisp HiDPI 6-Layer ALL 50 Dynamic Scenes Backdrop (Hell Mode layers subtle Blood Moon rim without hiding any scene!)
  drawSceneryBackground(ctx, scene, e.scrollPx || 0, tick, calmMode, viewW, padTop, e.prevScene || null, e.sceneBlend ?? 1, hellState, adaptiveDprCap <= 1.05);

  // 2. 100% SOLID Opaque Multi-Layered Professional Cute Running Track (full width & depth!)
  drawSolidCuteTrack(ctx, scene, e.scrollPx || 0, e.dist || 0, e.nextGateDist || 250, tick, viewW, padBottom);

  // 3. Cute Glossy Collectibles
  for (const c of e.collectibles || []) {
    if (!c.taken) drawCollectible(ctx, c, tick);
  }

  // 4. Danger Telegraph Guides + All 42 Ultra-Cute Thick-Outlined Obstacles (12 core + 30 extra!)
  for (const o of e.obstacles || []) {
    drawObstacleTelegraph(ctx, o, tick);
    drawCuteObstacle(ctx, o, tick);
  }

  // 4b. Live Animated Stage Boss Encounter (10 Ultra-Cute Detailed Bosses + Projectiles + ⚡ Strike Orbs!)
  if (e.activeBoss?.active) {
    drawDinoBossEncounter(ctx, e.activeBoss, tick);
  }

  // 4c. Counter-Strike Laser Beam FX when Dino touches a ⚡ Knowledge Strike Orb!
  if ((e.bossBeamSec || 0) > 0 && e.activeBoss) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, e.bossBeamSec * 4);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(DINO_X + 36, e.y - 26);
    ctx.lineTo(e.activeBoss.x, e.activeBoss.y);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // 5a. Lightweight Upgradeable Equipped Trail FX (Zero shadowBlur, locked 60FPS!)
  drawEquipTrail(ctx, e, trailId, trailLv, tick);

  // 5. Restored Classic V1 Blocky T-Rex OR 5 Ultra-Cute Companion Beasts + smooth squash-and-stretch & 3D ground contact shadow!
  const altitude = Math.max(0, GROUND_Y - (e.y || GROUND_Y));
  const shadowScale = Math.max(0.32, 1 - altitude / 195);
  ctx.save();
  ctx.globalAlpha = 0.28 * shadowScale;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(DINO_X + 24, GROUND_Y + 2, 22 * shadowScale, 5.2 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lightweight supersonic speedlines & afterimage rings during Fever / Dash (0 shadowBlur, locked 60 FPS!)
  if ((e.feverSec > 0 || e.dashSec > 0) && !e.isDead) {
    ctx.save();
    const isDash = e.dashSec > 0;
    ctx.strokeStyle = isDash ? 'rgba(56, 189, 248, 0.55)' : 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = isDash ? 2.4 : 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i += 1) {
      const sx = ((viewW - ((tick * (isDash ? 22 : 14) + i * 197) % (viewW + 140))) + 60);
      const sy = 44 + ((i * 53) % Math.max(80, GROUND_Y - 70));
      const len = isDash ? 54 : 36;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - len, sy);
      ctx.stroke();
    }
    // Crisp trailing energy rings behind mascot
    for (let r = 1; r <= 2; r += 1) {
      ctx.globalAlpha = 0.34 / r;
      ctx.strokeStyle = isDash ? '#38bdf8' : '#f472b6';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(DINO_X + 18 - r * 18, e.y - 24, 15 - r * 2, 18 - r * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const sq = e.squashSec > 0 ? Math.sin(Math.min(1, e.squashSec / 0.16) * Math.PI) * 0.12 : 0;
  const airTilt = e.y < GROUND_Y - 2 && !e.isDead ? Math.max(-0.14, Math.min(0.14, (e.vy || 0) * 0.00022)) : 0;
  if (sq !== 0 || airTilt !== 0) {
    ctx.save();
    const pivX = DINO_X + 24;
    const pivY = e.y;
    ctx.translate(pivX, pivY);
    if (airTilt !== 0) ctx.rotate(airTilt);
    if (sq !== 0) ctx.scale(1 + sq, 1 - sq);
    ctx.translate(-pivX, -pivY);
    drawClassicMascot(ctx, e, species, accessoryId, mascotId, tick);
    ctx.restore();
  } else {
    drawClassicMascot(ctx, e, species, accessoryId, mascotId, tick);
  }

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

  // 8. Solid High-Contrast Scene + Progressive Difficulty Phase Pill (ZERO HUD overlap on portrait phones!)
  const logicalHudInset = Math.round(hudTopInsetPx * (viewH / Math.max(1, boxH)));
  const pillY = -padTop + logicalHudInset;
  const diffPhase = getDinoDifficultyPhase(e.dist || 0, level100);
  ctx.save();
  const label = `${scene.emoji} ${scene.name} (${sceneNumber}/${totalScenes}) • ${diffPhase.emoji} GĐ${diffPhase.phase}`;
  ctx.font = 'bold 10.5px ui-sans-serif, system-ui, sans-serif';
  const pillW = Math.min(Math.min(320, viewW - 24), Math.max(185, label.length * 6.1 + 22));
  rRect(ctx, 12, pillY, pillW, 23, 11.5);
  ctx.fillStyle = 'rgba(30,27,75,0.88)';
  ctx.fill();
  ctx.strokeStyle = scene.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(label, 22, pillY + 15);

  if (e.feverSec > 0) {
    rRect(ctx, viewW / 2 - 92, pillY, 184, 22, 11);
    ctx.fillStyle = '#db2777';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`🌈 FEVER ×2 (${e.feverSec.toFixed(1)}s)`, viewW / 2, pillY + 14.5);
  }

  if (e.combo >= 3) {
    rRect(ctx, viewW - 122, pillY, 110, 22, 11);
    ctx.fillStyle = 'rgba(76,29,149,0.9)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 ×${e.combo} • ∞${loopCount}`, viewW - 67, pillY + 14.5);
  }
  ctx.restore();

  // 9. World-Integrated Quiz Answer Feedback FX (Auspicious Cloud-Veins when RIGHT / Alarm Strobe when WRONG!)
  if (e.fxSec > 0 && e.fxKind) {
    const ratio = Math.min(1, e.fxSec / Math.max(0.1, e.fxMaxSec || 2.0));
    const pulse = Math.sin(tick * 0.55) > 0;
    ctx.save();
    if (e.fxKind === 'correct') {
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
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.42, 0.3, Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.strokeStyle = pulse ? '#fde047' : '#34d399';
      ctx.lineWidth = pulse ? 6 : 4;
      ctx.strokeRect(3, -padTop + 3, viewW - 6, viewH - 6);
      ctx.strokeStyle = pulse ? '#38bdf8' : '#f9a8d4';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, -padTop + 8, viewW - 16, viewH - 16);
    } else if (e.fxKind === 'wrong') {
      ctx.globalAlpha = Math.min(0.95, ratio * 1.5);
      ctx.strokeStyle = pulse ? '#ef4444' : '#facc15';
      ctx.lineWidth = pulse ? 8 : 5;
      ctx.strokeRect(4, -padTop + 4, viewW - 8, viewH - 8);
      ctx.fillStyle = pulse ? 'rgba(220,38,38,0.22)' : 'rgba(250,204,21,0.12)';
      ctx.fillRect(0, -padTop, viewW, 18);
      ctx.fillRect(0, -padTop + viewH - 18, viewW, 18);
    }
    ctx.restore();
  }
}
