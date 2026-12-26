/**
 * plantZombieEngine.js — Original Botanical Lane-Defense Engine ("Bảo Vệ Khu Vườn")
 * Inspired by classic modern lane-defense strategy games with 100% original names & vector art!
 *
 * - 36 Distinct Plant Defenders across 8 Tactical Roles (Sun, Shooter, Wall, Explosive, Freeze, Piercing, Support, Mythic)
 * - 12 Distinct Zombie / Undead Invaders scaling dynamically with `gameHellModeEngine`
 * - Pure 5×9 Grid Simulation Tick (zero DOM deps — testable in node:test!)
 */

export const PVZ_ROWS = 5;
export const PVZ_COLS = 12; // Extended 12-column strategic battlefield (60 tiles!)

export const PVZ_PLANT_ROLES = Object.freeze([
  { id: 'all', label: 'Tất cả (36)' },
  { id: 'sun', label: '☀️ Nắng' },
  { id: 'shooter', label: '🟢 Xạ Thủ' },
  { id: 'freeze', label: '❄️ Băng' },
  { id: 'wall', label: '🛡️ Giáp' },
  { id: 'explosive', label: '💥 Nổ' },
  { id: 'piercing', label: '⚡ Xuyên' },
  { id: 'support', label: '✨ Hỗ Trợ' },
  { id: 'mythic', label: '👑 Huyền Thoại' }
]);

export const PVZ_PLANTS = Object.freeze([
  // Sun (4)
  { id: 'sunflower', name: 'Hướng Dương', role: 'sun', cost: 50, hp: 90, dmg: 0, rate: 0, sunProd: 25, color: '#facc15', accent: '#f97316', desc: 'Tạo +25 Nắng đều đặn mỗi 5.5s.' },
  { id: 'twin_sun', name: 'Song Hướng Dương', role: 'sun', cost: 125, hp: 110, dmg: 0, rate: 0, sunProd: 50, color: '#fde047', accent: '#ea580c', desc: 'Tạo gấp đôi +50 Nắng mỗi chu kỳ!' },
  { id: 'sun_shroom', name: 'Nấm Ánh Dương', role: 'sun', cost: 25, hp: 80, dmg: 0, rate: 0, sunProd: 15, color: '#fcd34d', accent: '#a855f7', desc: 'Siêu rẻ, sản sinh năng lượng đêm.' },
  { id: 'solar_lotus', name: 'Sen Năng Lượng', role: 'sun', cost: 150, hp: 160, dmg: 12, rate: 2.2, sunProd: 40, color: '#f472b6', accent: '#fde047', desc: 'Vừa tỏa Nắng vừa bắn tia sáng!' },

  // Shooters (6)
  { id: 'pea_scout', name: 'Đậu Xanh Xạ Thủ', role: 'shooter', cost: 100, hp: 100, dmg: 22, rate: 1.4, proj: 'pea', color: '#22c55e', accent: '#86efac', desc: 'Bắn hạt đậu cơ bản chuẩn xác.' },
  { id: 'repeater', name: 'Đậu Đôi Liên Thanh', role: 'shooter', cost: 200, hp: 115, dmg: 22, rate: 0.72, proj: 'pea', color: '#16a34a', accent: '#bbf7d0', desc: 'Bắn liên tiếp tốc độ gấp đôi!' },
  { id: 'threepeater', name: 'Đậu Ba Làn', role: 'shooter', cost: 300, hp: 125, dmg: 20, rate: 1.45, proj: 'pea', lanes: 3, color: '#15803d', accent: '#4ade80', desc: 'Phủ hỏa lực cả 3 làn ngang!' },
  { id: 'gatling_pea', name: 'Đậu Máy Sáu Nòng', role: 'shooter', cost: 350, hp: 140, dmg: 26, rate: 0.42, proj: 'pea', color: '#14532d', accent: '#facc15', desc: 'Xả đạn cực rát xuyên tuyến đầu.' },
  { id: 'cabbage_pult', name: 'Bắp Cải Phóng', role: 'shooter', cost: 100, hp: 95, dmg: 30, rate: 2.0, proj: 'lob', color: '#84cc16', accent: '#d9f99d', desc: 'Ném cầu vồng vượt chướng ngại.' },
  { id: 'corn_pult', name: 'Bông Bắp Bơ', role: 'shooter', cost: 125, hp: 105, dmg: 26, rate: 2.1, proj: 'butter', slow: 1.8, color: '#eab308', accent: '#fef08a', desc: 'Phóng bơ làm choáng zombie!' },

  // Freeze / Slow (5)
  { id: 'snow_pea', name: 'Đậu Băng Tuyết', role: 'freeze', cost: 175, hp: 105, dmg: 22, rate: 1.35, proj: 'ice', slow: 2.5, color: '#38bdf8', accent: '#e0f2fe', desc: 'Làm chậm tốc độ đi của zombie 50%.' },
  { id: 'winter_melon', name: 'Dưa Hấu Băng', role: 'freeze', cost: 400, hp: 160, dmg: 65, rate: 2.5, proj: 'ice_splash', splash: true, slow: 3.0, color: '#0284c7', accent: '#bae6fd', desc: 'Sát thương lan rộng + đóng băng!' },
  { id: 'ice_shroom', name: 'Nấm Băng Giá', role: 'freeze', cost: 100, hp: 120, dmg: 35, rate: 0, instant: 'freeze_all', color: '#7dd3fc', accent: '#ffffff', desc: 'Đóng băng toàn bản đồ tức thì!' },
  { id: 'frost_reed', name: 'Lau Sậy Hàn Băng', role: 'freeze', cost: 160, hp: 110, dmg: 20, rate: 1.25, proj: 'ice', lanes: 2, slow: 2.2, color: '#06b6d4', accent: '#cffafe', desc: 'Phun băng sang 2 làn liền kề.' },
  { id: 'crystal_mint', name: 'Bạc Hà Pha Lê', role: 'freeze', cost: 225, hp: 135, dmg: 32, rate: 1.15, proj: 'ice', slow: 2.8, color: '#22d3ee', accent: '#a5f3fc', desc: 'Sát thương băng liên hoàn xuyên giáp.' },

  // Walls (4)
  { id: 'walnut', name: 'Hạt Óc Chó Hộ Vệ', role: 'wall', cost: 50, hp: 520, dmg: 0, rate: 0, color: '#b45309', accent: '#fde68a', desc: 'Khiên chắn vững chãi giá siêu rẻ.' },
  { id: 'tall_nut', name: 'Óc Chó Khổng Lồ', role: 'wall', cost: 125, hp: 1050, dmg: 0, rate: 0, color: '#78350f', accent: '#fcd34d', desc: 'Siêu thành trì cản mọi zombie lớn!' },
  { id: 'pumpkin_armor', name: 'Bí Đỏ Giáp Thép', role: 'wall', cost: 150, hp: 780, dmg: 5, rate: 1.5, color: '#ea580c', accent: '#fdba74', desc: 'Giáp cam phản đòn nhẹ khi bị cắn.' },
  { id: 'melon_fort', name: 'Dưa Hấu Pháo Đài', role: 'wall', cost: 275, hp: 900, dmg: 45, rate: 2.6, proj: 'lob', splash: true, color: '#15803d', accent: '#ef4444', desc: 'Vừa làm lá chắn vừa bắn pháo!' },

  // Explosives (5)
  { id: 'potato_mine', name: 'Mìn Khoai Tây', role: 'explosive', cost: 25, hp: 60, dmg: 220, rate: 0, instant: 'mine', color: '#a16207', accent: '#ef4444', desc: 'Đặt bẫy phát nổ khi zombie dẫm lên!' },
  { id: 'cherry_bomb', name: 'Bom Anh Đào', role: 'explosive', cost: 150, hp: 999, dmg: 340, rate: 0, instant: 'bomb_3x3', color: '#dc2626', accent: '#fef08a', desc: 'Thổi bay cụm zombie 3×3 cực mạnh!' },
  { id: 'jalapeno', name: 'Ớt Hỏa Ngục', role: 'explosive', cost: 125, hp: 999, dmg: 320, rate: 0, instant: 'fire_lane', color: '#ef4444', accent: '#fb923c', desc: 'Thiêu rụi toàn bộ 1 làn ngang!' },
  { id: 'doom_shroom', name: 'Nấm Hạt Nhân', role: 'explosive', cost: 225, hp: 999, dmg: 520, rate: 0, instant: 'nuke_all', color: '#581c87', accent: '#f43f5e', desc: 'Càn quét toàn màn hình trong chớp mắt!' },
  { id: 'chomper', name: 'Hoa Ăn Thịt', role: 'explosive', cost: 150, hp: 200, dmg: 260, rate: 3.4, melee: true, color: '#9333ea', accent: '#fb7185', desc: 'Nuốt chửng zombie cận chiến cực gắt.' },

  // Piercing / Lobbers (5)
  { id: 'cactus_spike', name: 'Xương Rồng Gai Nhọn', role: 'piercing', cost: 150, hp: 130, dmg: 30, rate: 1.3, proj: 'pierce', color: '#65a30d', accent: '#bef264', desc: 'Bắn gai xuyên thấu 2 mục tiêu.' },
  { id: 'spikeweed', name: 'Cây Gai Chông', role: 'piercing', cost: 100, hp: 180, dmg: 28, rate: 0.9, melee: true, color: '#4d7c0f', accent: '#d9f99d', desc: 'Đâm liên tục dưới chân mọi kẻ qua.' },
  { id: 'laser_radish', name: 'Củ Cải Laser', role: 'piercing', cost: 225, hp: 125, dmg: 44, rate: 1.75, proj: 'pierce', color: '#38bdf8', accent: '#c084fc', desc: 'Tia xuyên thẳng cả hàng zombie!' },
  { id: 'fume_shroom', name: 'Nấm Khói Độc', role: 'piercing', cost: 125, hp: 120, dmg: 26, rate: 1.5, proj: 'pierce', color: '#7e22ce', accent: '#d8b4fe', desc: 'Phun khói tím xuyên qua khiên giáp.' },
  { id: 'puff_shroom', name: 'Nấm Bóng Tối', role: 'piercing', cost: 0, hp: 65, dmg: 14, rate: 1.55, proj: 'pea', color: '#a855f7', accent: '#f3e8ff', desc: 'MIỄN PHÍ 0 Nắng — cứu nguy đầu trận!' },

  // Support (3)
  { id: 'hypno_shroom', name: 'Nấm Thôi Miên', role: 'support', cost: 100, hp: 110, dmg: 90, rate: 2.0, proj: 'pierce', color: '#ec4899', accent: '#a78bfa', desc: 'Đánh bật giáp & làm choáng kẻ mạnh.' },
  { id: 'garlic_guard', name: 'Tỏi Đuổi Ma', role: 'support', cost: 75, hp: 260, dmg: 16, rate: 1.8, color: '#e2e8f0', accent: '#86efac', desc: 'Đẩy lùi zombie quay ngược lại!' },
  { id: 'clover_magnet', name: 'Cỏ Bốn Lá Nam Châm', role: 'support', cost: 100, hp: 120, dmg: 12, rate: 2.5, sunProd: 15, color: '#10b981', accent: '#fde047', desc: 'Hút giáp zombie + tặng +15 Nắng.' },

  // Mythic / Legendary (4)
  { id: 'storm_flower', name: 'Hoa Bão Sét', role: 'mythic', cost: 325, hp: 150, dmg: 55, rate: 1.05, proj: 'pierce', lanes: 2, color: '#6366f1', accent: '#fef08a', desc: 'Phóng sét liên hoàn xuyên 2 làn!' },
  { id: 'shadow_pea', name: 'Đậu Bóng Đêm', role: 'mythic', cost: 275, hp: 160, dmg: 48, rate: 0.9, proj: 'pierce', slow: 1.6, color: '#4c1d95', accent: '#e879f9', desc: 'Vừa xuyên thấu vừa làm chậm bóng tối.' },
  { id: 'phoenix_bloom', name: 'Phượng Hoàng Lửa', role: 'mythic', cost: 375, hp: 220, dmg: 70, rate: 0.95, proj: 'fire', splash: true, color: '#ea580c', accent: '#fde047', desc: 'Cầu lửa thiêu cháy theo diện rộng!' },
  { id: 'world_tree', name: 'Thần Mộc Thế Giới', role: 'mythic', cost: 450, hp: 650, dmg: 56, rate: 0.85, proj: 'fire', sunProd: 35, lanes: 3, color: '#059669', accent: '#fde047', desc: 'Siêu Thần Mộc: +Nắng + Giáp + 3 Làn!' }
]);

export const PVZ_ZOMBIES = Object.freeze([
  { id: 'z_basic', name: 'Zombie Thường', hp: 100, speed: 18, dmg: 18, color: '#64748b', hat: '', reward: 15 },
  { id: 'z_flag', name: 'Zombie Cầm Cờ', hp: 115, speed: 22, dmg: 20, color: '#475569', hat: '🚩', reward: 20 },
  { id: 'z_cone', name: 'Zombie Đội Nón', hp: 200, speed: 17, dmg: 20, color: '#f97316', hat: '△', reward: 25 },
  { id: 'z_bucket', name: 'Zombie Đội Xô', hp: 330, speed: 16, dmg: 24, color: '#94a3b8', hat: '▭', reward: 35 },
  { id: 'z_sprint', name: 'Zombie Chạy Nhanh', hp: 145, speed: 34, dmg: 22, color: '#ef4444', hat: '⚡', reward: 30 },
  { id: 'z_shield', name: 'Zombie Khiên Sắt', hp: 410, speed: 15, dmg: 26, color: '#334155', hat: '🛡️', reward: 40 },
  { id: 'z_ice', name: 'Oan Hồn Băng', hp: 240, speed: 25, dmg: 24, color: '#38bdf8', hat: '❄️', reward: 38 },
  { id: 'z_miner', name: 'Zombie Đào Hầm', hp: 270, speed: 26, dmg: 28, color: '#a16207', hat: '⛏️', reward: 42 },
  { id: 'z_imp', name: 'Quỷ Nhỏ Tốc Độ', hp: 90, speed: 40, dmg: 16, color: '#c084fc', hat: '😈', reward: 22 },
  { id: 'z_shadow', name: 'Sát Thủ Bóng Đêm', hp: 360, speed: 30, dmg: 34, color: '#581c87', hat: '🌑', reward: 55 },
  { id: 'z_garg', name: 'Khổng Lồ Hủy Diệt', hp: 920, speed: 12, dmg: 65, color: '#7f1d1d', hat: '👹', reward: 120 },
  { id: 'z_blood_boss', name: 'Thủ Lĩnh Huyết Nguyệt', hp: 1650, speed: 11, dmg: 80, color: '#991b1b', hat: '👑', reward: 250 }
]);

export function getPvzPlantById(id) {
  return PVZ_PLANTS.find((p) => p.id === id) || PVZ_PLANTS[0];
}

export function createInitialPvzState({ level = 1, hellState = null } = {}) {
  const safeLv = Math.max(1, Math.min(100, Number(level) || 1));
  const totalWaves = Math.min(14, 5 + Math.floor(safeLv / 12) + (hellState?.isHellActive ? 2 : 0));
  return {
    sun: hellState?.isHellActive ? 250 : 350,
    score: 0,
    killed: 0,
    plantFood: 1, // Start with 1 free Super Plant Food charge!
    pfCharge: 0,
    wave: 1,
    totalWaves,
    waveTimer: 7.5,
    sunDropTimer: 2.8,
    plants: [], // { uid, plantId, row, col, hp, maxHp, atkCd, sunCd, boosted }
    zombies: [],
    projectiles: [],
    sunOrbs: [],
    cooldowns: {},
    mowers: Array.from({ length: PVZ_ROWS }, (_, row) => ({ row, x: -0.28, active: true, running: false })),
    status: 'playing', // 'playing' | 'won' | 'lost'
    uidSeq: 1,
    fxEvents: [], // Transient combat VFX queue consumed by Canvas renderer
    level: safeLv,
    hellMult: Number(hellState?.hazardMult) || 1,
    hellSpeedMult: Number(hellState?.speedMult) || 1
  };
}

export function placePlantOnGrid(st, plantId, row, col, { freeDiscount = 0, boosted = false } = {}) {
  if (!st || st.status !== 'playing') return { ok: false, reason: 'not_playing' };
  if (row < 0 || row >= PVZ_ROWS || col < 0 || col >= PVZ_COLS) return { ok: false, reason: 'oob' };
  const plant = getPvzPlantById(plantId);
  const effectiveCost = Math.max(0, plant.cost - freeDiscount);
  if (st.sun < effectiveCost) return { ok: false, reason: 'no_sun' };
  if (!plant.instant && st.plants.some((p) => p.row === row && p.col === col)) return { ok: false, reason: 'occupied' };

  st.sun -= effectiveCost;
  // Instant spell plants fire immediately!
  if (plant.instant === 'bomb_3x3') {
    for (const z of st.zombies) {
      if (Math.abs(z.row - row) <= 1 && Math.abs(z.x - (col + 0.5)) <= 1.75) {
        z.hp -= plant.dmg * (boosted ? 1.4 : 1);
        z.hitFlash = 0.22;
      }
    }
    st.fxEvents?.push({ type: 'boom', row, col, color: '#ef4444', label: 'BOOM!' });
    return { ok: true, instant: true };
  }
  if (plant.instant === 'fire_lane') {
    for (const z of st.zombies) {
      if (z.row === row) {
        z.hp -= plant.dmg * (boosted ? 1.35 : 1);
        z.hitFlash = 0.24;
      }
    }
    st.fxEvents?.push({ type: 'fire_lane', row, col, color: '#f97316', label: 'HỎA NGỤC!' });
    return { ok: true, instant: true };
  }
  if (plant.instant === 'freeze_all') {
    for (const z of st.zombies) {
      z.hp -= plant.dmg;
      z.slowSec = Math.max(z.slowSec, 5.5);
      z.hitFlash = 0.2;
    }
    st.fxEvents?.push({ type: 'freeze_all', row, col, color: '#38bdf8', label: 'ĐÓNG BĂNG!' });
    return { ok: true, instant: true };
  }
  if (plant.instant === 'nuke_all') {
    for (const z of st.zombies) {
      z.hp -= plant.dmg * (boosted ? 1.3 : 1);
      z.hitFlash = 0.28;
    }
    st.fxEvents?.push({ type: 'boom', row, col, color: '#e879f9', label: 'HẠT NHÂN!' });
    return { ok: true, instant: true };
  }

  st.uidSeq += 1;
  st.plants.push({
    uid: `p_${st.uidSeq}`,
    plantId: plant.id,
    row,
    col,
    hp: Math.round(plant.hp * (boosted ? 1.35 : 1)),
    maxHp: Math.round(plant.hp * (boosted ? 1.35 : 1)),
    atkCd: 0.4,
    sunCd: 2.2,
    recoil: 0,
    boosted: Boolean(boosted)
  });
  st.fxEvents?.push({ type: 'plant', row, col, color: plant.color, label: boosted ? 'BOOST!' : '' });
  return { ok: true };
}

export function stepPlantZombieSimulation(st, dt = 0.05, rng = Math.random) {
  if (!st || st.status !== 'playing') return st;
  const safeDt = Math.max(0.001, Math.min(0.12, Number(dt) || 0.016));

  // Falling ambient sun orbs
  st.sunDropTimer -= safeDt;
  if (st.sunDropTimer <= 0) {
    st.sunDropTimer = 6.5;
    st.uidSeq += 1;
    st.sunOrbs.push({ uid: `s_${st.uidSeq}`, x: 1 + rng() * 7, y: 0.6 + rng() * 3.8, val: 25, ttl: 12 });
  }
  for (const orb of st.sunOrbs) orb.ttl -= safeDt;
  st.sunOrbs = st.sunOrbs.filter((o) => o.ttl > 0);

  // Spawn wave invaders
  if (st.wave <= st.totalWaves) {
    st.waveTimer -= safeDt;
    if (st.waveTimer <= 0) {
  const count = st.wave === 1
        ? 2
        : Math.min(14, Math.round((2 + st.wave * 1.15) * Math.min(1.5, st.hellMult)));
      const maxZIdx = st.wave === 1
        ? 2 // Fair Wave 1: Basic, Flag & Cone only — never swarms Bucketheads immediately!
        : Math.min(PVZ_ZOMBIES.length - 1, Math.floor(2 + (st.wave / st.totalWaves) * (PVZ_ZOMBIES.length - 2)));
      for (let i = 0; i < count; i += 1) {
        const zSpec = st.wave === st.totalWaves && i === 0
          ? PVZ_ZOMBIES[PVZ_ZOMBIES.length - 1]
          : PVZ_ZOMBIES[Math.min(maxZIdx, Math.floor(rng() * (maxZIdx + 1)))];
        const row = Math.floor(rng() * PVZ_ROWS);
        const hpScale = 1 + (st.level - 1) * 0.02 + (st.hellMult - 1) * 0.28;
        st.uidSeq += 1;
        st.zombies.push({
          uid: `z_${st.uidSeq}`,
          zId: zSpec.id,
          row,
          x: PVZ_COLS + 0.15 + i * 0.56,
          hp: Math.round(zSpec.hp * hpScale),
          maxHp: Math.round(zSpec.hp * hpScale),
          speed: (zSpec.speed / 92) * Math.min(1.65, st.hellSpeedMult),
          dmg: zSpec.dmg,
          slowSec: 0,
          eatCd: 0
        });
      }
      st.wave += 1;
      st.waveTimer = Math.max(7.5, 16 - st.hellMult * 2.1);
    }
  }

  // Potato Mine auto-detonates when a zombie walks over it!
  const triggeredMineUids = new Set();
  for (const pl of st.plants) {
    if (pl.plantId !== 'potato_mine') continue;
    const stepZ = st.zombies.find((z) => z.hp > 0 && z.row === pl.row && Math.abs(z.x - (pl.col + 0.5)) <= 0.58);
    if (stepZ) {
      const mSpec = getPvzPlantById('potato_mine');
      const blast = mSpec.dmg * (pl.boosted ? 1.35 : 1);
      for (const oz of st.zombies) {
        if (oz.row === pl.row && Math.abs(oz.x - (pl.col + 0.5)) <= 1.2) {
          oz.hp -= blast;
          oz.hitFlash = 0.2;
        }
      }
      st.fxEvents?.push({ type: 'boom', row: pl.row, col: pl.col, color: '#f97316', label: 'BÙM!' });
      triggeredMineUids.add(pl.uid);
    }
  }
  if (triggeredMineUids.size > 0) {
    st.plants = st.plants.filter((p) => !triggeredMineUids.has(p.uid));
  }

  // Plants act (produce sun / fire projectiles / melee strike)
  for (const pl of st.plants) {
    if ((pl.recoil || 0) > 0) pl.recoil = Math.max(0, pl.recoil - safeDt * 4.5);
    const spec = getPvzPlantById(pl.plantId);
    const boostMult = pl.boosted ? 1.25 : 1;
    if (spec.sunProd > 0) {
      pl.sunCd -= safeDt;
      if (pl.sunCd <= 0) {
        pl.sunCd = 6.2;
        st.sun += spec.sunProd;
        st.fxEvents?.push({ type: 'sun', row: pl.row, col: pl.col, val: spec.sunProd });
      }
    }
    if (spec.dmg > 0 && spec.rate > 0) {
      pl.atkCd -= safeDt;
      const laneRange = spec.lanes === 3 ? 1 : spec.lanes === 2 ? 1 : 0;
      const hasTarget = st.zombies.some((z) => Math.abs(z.row - pl.row) <= laneRange && z.x >= pl.col - 0.1 && z.x <= PVZ_COLS + 0.2);
      if (pl.atkCd <= 0 && hasTarget) {
        pl.atkCd = spec.rate;
        pl.recoil = 1;
        if (spec.melee) {
          for (const z of st.zombies) {
            if (z.row === pl.row && Math.abs(z.x - (pl.col + 0.5)) <= 1.05) {
              z.hp -= spec.dmg * boostMult;
              z.hitFlash = 0.16;
            }
          }
          st.fxEvents?.push({ type: 'hit', row: pl.row, x: pl.col + 0.7, color: spec.color });
        } else {
          const rowsToFire = spec.lanes === 3
            ? [pl.row - 1, pl.row, pl.row + 1]
            : spec.lanes === 2
              ? [pl.row, pl.row + 1]
              : [pl.row];
          for (const rr of rowsToFire) {
            if (rr < 0 || rr >= PVZ_ROWS) continue;
            st.uidSeq += 1;
            st.projectiles.push({
              uid: `pr_${st.uidSeq}`,
              row: rr,
              x: pl.col + 0.65,
              dmg: Math.round(spec.dmg * boostMult),
              kind: spec.proj || 'pea',
              slow: spec.slow || 0,
              splash: Boolean(spec.splash)
            });
          }
          st.fxEvents?.push({ type: 'muzzle', row: pl.row, col: pl.col, color: spec.accent });
        }
      }
    }
  }

  // Move projectiles & resolve collisions
  const liveProj = [];
  for (const pr of st.projectiles) {
    pr.x += safeDt * 6.2;
    let consumed = false;
    for (const z of st.zombies) {
      if (z.hp <= 0 || z.row !== pr.row) continue;
      if (Math.abs(z.x - pr.x) <= 0.45) {
        z.hp -= pr.dmg;
        z.hitFlash = 0.14;
        st.fxEvents?.push({
          type: 'hit',
          row: z.row,
          x: z.x,
          color: pr.kind === 'ice' || pr.kind === 'ice_splash' ? '#38bdf8' : pr.kind === 'fire' ? '#fb923c' : pr.kind === 'pierce' ? '#e879f9' : '#4ade80'
        });
        if (pr.slow > 0) z.slowSec = Math.max(z.slowSec, pr.slow);
        if (pr.splash) {
          st.fxEvents?.push({ type: 'splash', row: z.row, x: z.x, color: pr.kind === 'ice_splash' ? '#7dd3fc' : '#f97316' });
          for (const oz of st.zombies) {
            if (oz !== z && Math.abs(oz.row - z.row) <= 1 && Math.abs(oz.x - z.x) <= 1.1) {
              oz.hp -= Math.round(pr.dmg * 0.55);
              oz.hitFlash = 0.12;
              if (pr.slow > 0) oz.slowSec = Math.max(oz.slowSec, pr.slow * 0.7);
            }
          }
        }
        if (pr.kind !== 'pierce') {
          consumed = true;
          break;
        }
      }
    }
    if (!consumed && pr.x <= PVZ_COLS + 0.6) liveProj.push(pr);
  }
  st.projectiles = liveProj;

  // Move zombies & resolve plant bites / lawnmowers / defeat
  for (const z of st.zombies) {
    if (z.hp <= 0) continue;
    if ((z.hitFlash || 0) > 0) z.hitFlash = Math.max(0, z.hitFlash - safeDt);
    if (z.slowSec > 0) z.slowSec = Math.max(0, z.slowSec - safeDt);
    const blockingPlant = st.plants.find((p) => p.row === z.row && p.hp > 0 && Math.abs(z.x - (p.col + 0.55)) <= 0.42);
    if (blockingPlant) {
      z.eatCd -= safeDt;
      if (z.eatCd <= 0) {
        z.eatCd = 0.65;
        blockingPlant.hp -= z.dmg;
      }
    } else {
      z.x -= z.speed * (z.slowSec > 0 ? 0.48 : 1) * safeDt;
    }

    if (z.x <= 0.08) {
      const mower = st.mowers[z.row];
      if (mower && mower.active) {
        mower.running = true;
        mower.active = false;
      } else if (z.x <= -0.15) {
        st.status = 'lost';
      }
    }
  }

  // Sweep active running lawnmowers
  for (const m of st.mowers) {
    if (!m.running) continue;
    m.x += safeDt * 8.2;
    for (const z of st.zombies) {
      if (z.row === m.row && z.x <= m.x + 0.55) z.hp = -999;
    }
    if (m.x > PVZ_COLS + 0.8) m.running = false;
  }

  // Clean up dead zombies & reward score
  const remainingZ = [];
  for (const z of st.zombies) {
    if (z.hp <= 0) {
      const spec = PVZ_ZOMBIES.find((sp) => sp.id === z.zId);
      st.killed += 1;
      st.score += spec?.reward || 20;
      st.pfCharge = (st.pfCharge || 0) + 1;
      if (st.pfCharge >= 6) {
        st.pfCharge = 0;
        st.plantFood = Math.min(3, (st.plantFood || 0) + 1);
      }
      st.fxEvents?.push({ type: 'ko', row: z.row, x: z.x, color: spec?.color || '#4ade80', reward: spec?.reward || 20 });
    } else {
      remainingZ.push(z);
    }
  }
  st.zombies = remainingZ;
  st.plants = st.plants.filter((p) => p.hp > 0);

  if (st.status === 'playing' && st.wave > st.totalWaves && st.zombies.length === 0) {
    st.status = 'won';
  }
  return st;
}

export function triggerPlantFoodUlt(st) {
  if (!st || st.status !== 'playing' || (st.plantFood || 0) <= 0) return { ok: false };
  st.plantFood -= 1;
  st.sun += 100;
  for (const pl of st.plants) pl.hp = pl.maxHp;
  for (const z of st.zombies) {
    z.hp -= 160;
    z.slowSec = Math.max(z.slowSec, 2.5);
    z.hitFlash = 0.25;
  }
  st.fxEvents?.push({ type: 'freeze_all', row: 2, col: 6, color: '#fde047', label: '⚡ SIÊU NỘ THỰC VẬT!' });
  return { ok: true };
}
