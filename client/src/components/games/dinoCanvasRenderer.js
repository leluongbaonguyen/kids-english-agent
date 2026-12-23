import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  getSceneryAtDistance
} from '../../services/dinoRunnerEngine.js';
import { drawCuteObstacle } from './dinoObstacleRenderer.js';
import { drawSceneryBackground, drawSolidCuteTrack } from './dinoSceneryRenderer.js';
import { drawClassicMascot } from './dinoMascotRenderer.js';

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
 * 50 cached scenic backdrops, super-cute thick-outlined solid track, 42 cute obstacles,
 * and the restored classic V1 T-Rex + 5 ultra-cute matching companion beasts (5 linh thú)!
 */
export function renderDinoFrame(canvas, engineState, species, accessoryId, { calmMode = true, mascotId = 'dino' } = {}) {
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

  // 5. Restored Classic V1 Blocky T-Rex OR 5 Ultra-Cute Companion Beasts (5 linh thú)!
  drawClassicMascot(ctx, e, species, accessoryId, mascotId, tick);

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
