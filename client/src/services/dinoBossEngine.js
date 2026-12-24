/**
 * dinoBossEngine.js — OOP Stage Boss Battle System for Dino Runner (10 Ultra-Cute Detailed Bosses)
 *
 * Every segment spawns an animated floating Cute Boss on the right edge of the viewport!
 * Bosses telegraph attacks, fire dodgeable cute themed projectiles, and spawn glowing
 * ⚡ Knowledge Strike Orbs that damage the Boss on pickup (or on Knowledge Gate mastery).
 * Defeating a Boss bursts rainbow loot, awards huge coins/score & clears the active 1..100 Level!
 */

import { CANVAS_W, GROUND_Y, DINO_X } from './dinoRunnerEngine.js';

export const DINO_BOSS_CATALOG = [
  {
    id: 'cupcake_king',
    name: 'Vua Bánh Kem Bông',
    title: 'Trùm Ngọt Ngào',
    emoji: '🧁',
    body: '#f472b6',
    accent: '#fde047',
    glow: '#fbcfe8',
    projectileKind: 'frosting_orb',
    projectileColor: '#fb7185',
    hoverY: GROUND_Y - 122,
    w: 76,
    h: 74,
    rewardCoins: 65
  },
  {
    id: 'coral_crab_mech',
    name: 'Cua Hoàng Đế San Hô',
    title: 'Trùm Biển Sâu',
    emoji: '🦀',
    body: '#fb7185',
    accent: '#38bdf8',
    glow: '#fda4af',
    projectileKind: 'bubble_ring',
    projectileColor: '#38bdf8',
    hoverY: GROUND_Y - 110,
    w: 84,
    h: 66,
    rewardCoins: 75
  },
  {
    id: 'thunder_neko',
    name: 'Mèo Mây Sấm Sét',
    title: 'Trùm Bầu Trời',
    emoji: '🐱',
    body: '#fef08a',
    accent: '#a855f7',
    glow: '#fde047',
    projectileKind: 'spark_orb',
    projectileColor: '#facc15',
    hoverY: GROUND_Y - 134,
    w: 78,
    h: 70,
    rewardCoins: 85
  },
  {
    id: 'galaxy_octo',
    name: 'Bạch Tuộc Kẹo Dẻo',
    title: 'Trùm Ngân Hà',
    emoji: '🐙',
    body: '#c084fc',
    accent: '#22d3ee',
    glow: '#e879f9',
    projectileKind: 'jelly_star',
    projectileColor: '#e879f9',
    hoverY: GROUND_Y - 128,
    w: 80,
    h: 76,
    rewardCoins: 95
  },
  {
    id: 'frost_yeti',
    name: 'Gấu Băng Vương Miện',
    title: 'Trùm Tuyết Sơn',
    emoji: '🐻‍❄️',
    body: '#e0f2fe',
    accent: '#38bdf8',
    glow: '#7dd3fc',
    projectileKind: 'snow_crystal',
    projectileColor: '#7dd3fc',
    hoverY: GROUND_Y - 118,
    w: 82,
    h: 76,
    rewardCoins: 110
  },
  {
    id: 'royal_bee',
    name: 'Ong Chúa Mật Vàng',
    title: 'Trùm Rừng Hoa',
    emoji: '🐝',
    body: '#facc15',
    accent: '#f97316',
    glow: '#fef08a',
    projectileKind: 'honey_drop',
    projectileColor: '#f59e0b',
    hoverY: GROUND_Y - 138,
    w: 80,
    h: 64,
    rewardCoins: 120
  },
  {
    id: 'starfox_ufo',
    name: 'Đĩa Bay Cáo Vũ Trụ',
    title: 'Trùm Tinh Không',
    emoji: '🛸',
    body: '#38bdf8',
    accent: '#f472b6',
    glow: '#67e8f9',
    projectileKind: 'plasma_ring',
    projectileColor: '#22d3ee',
    hoverY: GROUND_Y - 140,
    w: 88,
    h: 62,
    rewardCoins: 135
  },
  {
    id: 'sakura_wyrm',
    name: 'Rồng Pha Lê Anh Đào',
    title: 'Trùm Kỳ Quan',
    emoji: '🌸',
    body: '#f9a8d4',
    accent: '#34d399',
    glow: '#fbcfe8',
    projectileKind: 'petal_wave',
    projectileColor: '#f472b6',
    hoverY: GROUND_Y - 130,
    w: 86,
    h: 74,
    rewardCoins: 150
  },
  {
    id: 'solar_phoenix',
    name: 'Phượng Hoàng Lửa Nhí',
    title: 'Trùm Mặt Trời',
    emoji: '🔥',
    body: '#fb923c',
    accent: '#fde047',
    glow: '#fdba74',
    projectileKind: 'solar_flare',
    projectileColor: '#f97316',
    hoverY: GROUND_Y - 138,
    w: 88,
    h: 72,
    rewardCoins: 170
  },
  {
    id: 'inferno_mecharex',
    name: 'Chúa Tể Khủng Long Địa Ngục',
    title: 'TRÙM ĐỊA NGỤC 💀',
    emoji: '💀',
    body: '#e11d48',
    accent: '#fde047',
    glow: '#fb7185',
    projectileKind: 'hell_meteor',
    projectileColor: '#ef4444',
    hoverY: GROUND_Y - 122,
    w: 92,
    h: 82,
    rewardCoins: 240
  }
];

export function getBossMetaForStage(stageIndex = 1, level100 = 1) {
  // Levels 91..100 always showcase the ultimate Hell Boss on milestone beats, otherwise cycle all 10 richly!
  if (level100 >= 91 && stageIndex % 2 === 1) {
    return DINO_BOSS_CATALOG[9];
  }
  const idx = (Math.max(1, stageIndex) - 1 + Math.floor((Math.max(1, level100) - 1) / 10)) % DINO_BOSS_CATALOG.length;
  return DINO_BOSS_CATALOG[idx];
}

/**
 * Encapsulated Boss Battle State Controller (zero React state allocations at 60 FPS!)
 */
export class DinoBossController {
  static createEncounter(stageIndex = 1, levelConfig = {}) {
    const lv = Math.max(1, Math.min(100, Number(levelConfig.level) || 1));
    const meta = getBossMetaForStage(stageIndex, lv);
    const maxHp = Math.max(4, Number(levelConfig.bossHp) || (5 + Math.floor(lv / 6)));
    const fireInterval = Math.max(0.85, Number(levelConfig.bossFireIntervalSec) || 1.9);
    return {
      active: true,
      stageIndex,
      level: lv,
      meta,
      x: CANVAS_W + 120,
      targetX: CANVAS_W - 148,
      y: meta.hoverY,
      baseY: meta.hoverY,
      hp: maxHp,
      maxHp,
      state: 'entering', // 'entering' | 'fighting' | 'defeated'
      phaseSec: 0,
      attackCd: 1.35,
      fireInterval,
      telegraphSec: 0,
      hitFlashSec: 0,
      orbCd: 2.2,
      shotsFired: 0,
      projectiles: [], // { x, y, vx, vy, r, color, kind, passed }
      strikeOrbs: [] // { x, y, vx, r, phase, taken }
    };
  }

  /**
   * Advances boss movement, attack telegraphs, projectiles & Knowledge Strike orbs for one frame.
   * Returns events: { hitPlayer, orbCollected, bossDefeated, bossDamaged, rewardCoins }.
   */
  static update(boss, dt, { dinoY, dinoDucking, invincible, shields, powerLv = 1, viewW = CANVAS_W } = {}) {
    if (!boss || !boss.active) return null;
    const events = {
      hitPlayer: false,
      shieldBlocked: false,
      orbCollected: false,
      bossDamaged: 0,
      bossDefeated: false,
      rewardCoins: 0
    };

    boss.phaseSec += dt;
    if (boss.hitFlashSec > 0) boss.hitFlashSec = Math.max(0, boss.hitFlashSec - dt);

    // Keep boss elegantly anchored near the right edge of ANY aspect ratio (portrait/landscape/desktop!)
    const desiredX = Math.max(420, Math.min(viewW - 96, CANVAS_W - 130));
    boss.targetX = desiredX;

    if (boss.state === 'entering') {
      boss.x += (boss.targetX - boss.x) * Math.min(1, dt * 4.2);
      boss.y = boss.baseY + Math.sin(boss.phaseSec * 3.1) * 14;
      if (Math.abs(boss.x - boss.targetX) < 6) {
        boss.x = boss.targetX;
        boss.state = 'fighting';
      }
      return events;
    }

    if (boss.state === 'fighting') {
      boss.x += (boss.targetX - boss.x) * Math.min(1, dt * 5);
      boss.y = boss.baseY + Math.sin(boss.phaseSec * 2.8) * 20;

      // Telegraph + Fire cute dodgeable projectile (alternating low jumpable & high duckable lanes!)
      if (boss.telegraphSec > 0) {
        boss.telegraphSec -= dt;
        if (boss.telegraphSec <= 0) {
          boss.shotsFired += 1;
          const isHighLane = boss.shotsFired % 3 === 0;
          const projY = isHighLane ? GROUND_Y - 56 : GROUND_Y - 22;
          const projSpeed = 290 + Math.min(220, boss.level * 2.1);
          boss.projectiles.push({
            x: boss.x - 36,
            y: projY,
            vx: -projSpeed,
            vy: 0,
            r: 13,
            color: boss.meta.projectileColor,
            kind: boss.meta.projectileKind,
            isHighLane,
            passed: false
          });
          // Hell mode double-shot scatter on every 4th volley (still fair spacing!)
          if (boss.level >= 85 && boss.shotsFired % 4 === 0) {
            boss.projectiles.push({
              x: boss.x - 36,
              y: isHighLane ? GROUND_Y - 20 : GROUND_Y - 58,
              vx: -(projSpeed * 0.78),
              vy: 0,
              r: 11,
              color: '#fde047',
              kind: boss.meta.projectileKind,
              isHighLane: !isHighLane,
              passed: false
            });
          }
          boss.attackCd = boss.fireInterval;
        }
      } else {
        boss.attackCd -= dt;
        if (boss.attackCd <= 0) {
          boss.telegraphSec = 0.42; // Crisp 420ms telegraph warning!
        }
      }

      // Periodically spawn glowing ⚡ Attack Orb so Dino can counter-strike the Boss!
      boss.orbCd -= dt;
      if (boss.orbCd <= 0) {
        boss.orbCd = Math.max(1.85, 2.75 - Math.min(0.7, (powerLv - 1) * 0.08));
        const orbHigh = boss.shotsFired % 2 === 0;
        boss.strikeOrbs.push({
          x: boss.x - 24,
          y: orbHigh ? GROUND_Y - 102 : GROUND_Y - 40,
          vx: -245,
          r: 15,
          phase: boss.phaseSec,
          taken: false
        });
      }
    }

    // Update projectiles & check collision against Dino hitbox
    const dLeft = DINO_X + 10;
    const dRight = DINO_X + (dinoDucking ? 48 : 38);
    const dBottom = dinoY - 4;
    const dTop = dinoY - (dinoDucking ? 29 : 50);

    for (const pr of boss.projectiles) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      const hit =
        dRight > pr.x - pr.r + 3 &&
        dLeft < pr.x + pr.r - 3 &&
        dBottom > pr.y - pr.r + 3 &&
        dTop < pr.y + pr.r - 3;

      if (hit) {
        pr.x = -999;
        if (invincible) {
          // Deflect back at boss for +1 bonus counter damage!
          boss.hp = Math.max(0, boss.hp - 1);
          boss.hitFlashSec = 0.25;
          events.bossDamaged += 1;
        } else if (shields > 0) {
          events.shieldBlocked = true;
        } else {
          events.hitPlayer = true;
        }
      }
    }
    boss.projectiles = boss.projectiles.filter((p) => p.x > -60);

    // Update ⚡ Strike Orbs — touching one fires a counter-beam into the Boss!
    const dinoCx = DINO_X + 24;
    const dinoCy = dinoY - (dinoDucking ? 18 : 30);
    for (const orb of boss.strikeOrbs) {
      if (orb.taken) continue;
      orb.x += orb.vx * dt;
      const ddx = dinoCx - orb.x;
      const ddy = dinoCy - orb.y;
      if (ddx * ddx + ddy * ddy < 1520) {
        orb.taken = true;
        const dmg = Math.max(1, 1 + Math.floor((Math.max(1, powerLv) - 1) / 2));
        boss.hp = Math.max(0, boss.hp - dmg);
        boss.hitFlashSec = 0.32;
        events.orbCollected = true;
        events.bossDamaged += dmg;
      }
    }
    boss.strikeOrbs = boss.strikeOrbs.filter((o) => !o.taken && o.x > -50);

    // Check Boss defeat!
    if (boss.state === 'fighting' && boss.hp <= 0) {
      boss.state = 'defeated';
      boss.active = false;
      boss.projectiles = [];
      boss.strikeOrbs = [];
      events.bossDefeated = true;
      events.rewardCoins = Math.round(boss.meta.rewardCoins * (1 + (boss.level - 1) * 0.025));
    }

    return events;
  }

  /** Direct heavy strike when player solves a Knowledge Gate during a Boss wave */
  static applyKnowledgeStrike(boss, powerLv = 1) {
    if (!boss || !boss.active) return { defeated: false, damage: 0, rewardCoins: 0 };
    const damage = Math.max(3, 3 + Math.floor(powerLv / 2));
    boss.hp = Math.max(0, boss.hp - damage);
    boss.hitFlashSec = 0.5;
    if (boss.hp <= 0) {
      boss.state = 'defeated';
      boss.active = false;
      boss.projectiles = [];
      boss.strikeOrbs = [];
      return {
        defeated: true,
        damage,
        rewardCoins: Math.round(boss.meta.rewardCoins * (1 + (boss.level - 1) * 0.025))
      };
    }
    return { defeated: false, damage, rewardCoins: 0 };
  }
}
