/**
 * garden500Catalog.js — 500 Unique Botanical Plants Catalog (10 Zones × 50 Species),
 * Real Daily Mandatory Watering, Fertilizing, Weeding, Soil Moisture & Harvest Dex Engine (v86).
 *
 * Pure deterministic JS (zero DOM deps) so it works cleanly in browser & node:test.
 */

export const GARDEN_500_STORAGE_KEY = 'kids_garden_500_estate_v1';
export const GARDEN_500_UPDATED_EVENT = 'kids-garden-500-updated';

export const GARDEN_ZONES_10 = Object.freeze([
  { id: 'z1', index: 1, name: 'Cỏ Hoa Dại', emoji: '🌼', rarity: 'Thường', unlockLv: 1, shape: 'flower', colors: ['#fde047', '#fb7185', '#38bdf8', '#c084fc', '#fb923c'], xpBase: 40, coinBase: 20 },
  { id: 'z2', index: 2, name: 'Vườn Rau Bếp', emoji: '🥬', rarity: 'Thường', unlockLv: 1, shape: 'berry', colors: ['#4ade80', '#22c55e', '#f97316', '#ef4444', '#facc15'], xpBase: 55, coinBase: 28 },
  { id: 'z3', index: 3, name: 'Cây Ăn Quả', emoji: '🍑', rarity: 'Khá', unlockLv: 5, shape: 'tree', colors: ['#fb7185', '#f59e0b', '#a855f7', '#22c55e', '#ec4899'], xpBase: 72, coinBase: 36 },
  { id: 'z4', index: 4, name: 'Dược Thảo Quý', emoji: '🌿', rarity: 'Khá', unlockLv: 12, shape: 'flower', colors: ['#2dd4bf', '#34d399', '#818cf8', '#fbbf24', '#a3e635'], xpBase: 92, coinBase: 46 },
  { id: 'z5', index: 5, name: 'Rừng Nhiệt Đới', emoji: '🌴', rarity: 'Hiếm', unlockLv: 22, shape: 'tree', colors: ['#10b981', '#06b6d4', '#f43f5e', '#eab308', '#14b8a6'], xpBase: 118, coinBase: 60 },
  { id: 'z6', index: 6, name: 'Sa Mạc Gai', emoji: '🌵', rarity: 'Hiếm', unlockLv: 34, shape: 'cactus', colors: ['#65a30d', '#f59e0b', '#22c55e', '#fb923c', '#84cc16'], xpBase: 145, coinBase: 75 },
  { id: 'z7', index: 7, name: 'Thủy Sinh Sen', emoji: '🪷', rarity: 'Sử Thi', unlockLv: 46, shape: 'lotus', colors: ['#f472b6', '#38bdf8', '#c084fc', '#2dd4bf', '#fde047'], xpBase: 178, coinBase: 92 },
  { id: 'z8', index: 8, name: 'Bonsai & Nấm', emoji: '🍄', rarity: 'Sử Thi', unlockLv: 60, shape: 'mushroom', colors: ['#ef4444', '#a855f7', '#f59e0b', '#06b6d4', '#ec4899'], xpBase: 215, coinBase: 115 },
  { id: 'z9', index: 9, name: 'Pha Lê Cổ Đại', emoji: '💎', rarity: 'Huyền Thoại', unlockLv: 75, shape: 'crystal', colors: ['#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fde047'], xpBase: 265, coinBase: 145 },
  { id: 'z10', index: 10, name: 'Thần Thoại Vũ Trụ', emoji: '🌌', rarity: 'Thần Thoại', unlockLv: 90, shape: 'bonsai', colors: ['#fde047', '#f43f5e', '#8b5cf6', '#22d3ee', '#fb923c'], xpBase: 340, coinBase: 195 }
]);

const BASE_NOUNS = [
  ['Hướng Dương', 'Sunflower', '向日葵', 'xiàngrìkuí'],
  ['Hoa Hồng', 'Rose', '玫瑰', 'méiguī'],
  ['Hoa Sen', 'Lotus', '莲花', 'liánhuā'],
  ['Hoa Lan', 'Orchid', '兰花', 'lánhuā'],
  ['Hoa Cúc', 'Daisy', '雏菊', 'chújú'],
  ['Hoa Đào', 'Peach Blossom', '桃花', 'táohuā'],
  ['Hoa Mai', 'Apricot Blossom', '梅花', 'méihuā'],
  ['Tulip', 'Tulip', '郁金香', 'yùjīnxiāng'],
  ['Cẩm Tú Cầu', 'Hydrangea', '绣球花', 'xiùqiúhuā'],
  ['Oải Hương', 'Lavender', '薰衣草', 'xūnyīcǎo']
];

const VARIANT_MODS = [
  ['Nắng Sớm', 'Morning', '晨光'],
  ['Ngọc Bích', 'Jade', '碧玉'],
  ['Hồng Phấn', 'Blush', '粉霞'],
  ['Hoàng Kim', 'Golden', '黄金'],
  ['Sương Mai', 'Dewdrop', '朝露']
];

const SUB_SPECIES = [
  ['Bạch Tuyết', 'Snow White', '白雪'],
  ['Bầu Trời', 'Sky', '晴空'],
  ['Ánh Trăng', 'Moonlight', '月光'],
  ['San Hô', 'Coral', '珊瑚'],
  ['Lưu Ly', 'Sapphire', '琉璃'],
  ['Ngân Hà', 'Galaxy', '银河'],
  ['Phượng Hoàng', 'Phoenix', '凤凰'],
  ['Băng Tuyết', 'Frost', '冰霜'],
  ['Mật Ngọt', 'Honey', '蜂蜜'],
  ['Thảo Nguyên', 'Meadow', '草原']
];

function buildGarden500Catalog() {
  const out = [];
  let idx = 1;
  for (let zi = 0; zi < GARDEN_ZONES_10.length; zi += 1) {
    const z = GARDEN_ZONES_10[zi];
    for (let si = 0; si < 50; si += 1) {
      const noun = BASE_NOUNS[si % BASE_NOUNS.length];
      const mod = VARIANT_MODS[Math.floor(si / 10) % VARIANT_MODS.length];
      const sub = SUB_SPECIES[(zi + si) % SUB_SPECIES.length];
      const colorPrimary = z.colors[si % z.colors.length];
      const colorAccent = z.colors[(si + 2) % z.colors.length];
      const useSub = Math.floor(si / 10) % 2 === 1;
      const suffixVi = useSub ? `${mod[0]} ${sub[0]}` : `${z.name.split(' ')[0]} ${mod[0]}`;
      const suffixEn = useSub ? `${mod[1]} ${sub[1]}` : `${mod[1]}`;
      const tagNum = String(idx).padStart(3, '0');
      // Give rich botanical visual variety even within the same zone!
      const shapeByNoun =
        noun[1] === 'Rose' ? 'rose' :
        noun[1] === 'Tulip' ? 'tulip' :
        noun[1] === 'Lotus' ? 'lotus' :
        z.shape;
      out.push({
        id: `g500_${tagNum}`,
        index: idx,
        zoneId: z.id,
        zoneIndex: z.index,
        zoneName: z.name,
        zoneEmoji: z.emoji,
        rarity: z.rarity,
        unlockLv: z.unlockLv,
        shape: shapeByNoun,
        nameVi: `${noun[0]} ${suffixVi}`,
        nameEn: `${suffixEn} ${noun[1]}`,
        zh: `${mod[2]}${noun[2]}`,
        py: `${noun[3]}`,
        colorPrimary,
        colorAccent,
        xpReward: z.xpBase + (si % 10) * 6,
        coinReward: z.coinBase + (si % 10) * 4,
        waterNeed: z.index >= 7 ? 3 : 2
      });
      idx += 1;
    }
  }
  return Object.freeze(out);
}

export const GARDEN_500_PLANTS = buildGarden500Catalog();
export const GARDEN_500_MAP = Object.freeze(Object.fromEntries(GARDEN_500_PLANTS.map((p) => [p.id, p])));

// +100 BRAND-NEW EXOTIC SPECIES (v91: Zones 11 & 12 => 600 Total Unique Plants!)
export const GARDEN_EXTRA_ZONES_2 = Object.freeze([
  { id: 'z11', index: 11, name: 'Địa Đàng Bầu Trời', emoji: '☁️', rarity: 'Tiên Cảnh', unlockLv: 92, shape: 'cloud_tree', colors: ['#7dd3fc', '#f9a8d4', '#fde047', '#a7f3d0', '#c4b5fd'], xpBase: 410, coinBase: 245 },
  { id: 'z12', index: 12, name: 'Rừng Sao Ngân Hà', emoji: '🪐', rarity: 'Vũ Trụ', unlockLv: 98, shape: 'star_flower', colors: ['#fbbf24', '#e879f9', '#38bdf8', '#fb7185', '#4ade80'], xpBase: 510, coinBase: 320 }
]);

const EXOTIC_NOUNS_10 = [
  ['Mộc Mây', 'Cloud Tree', '云树', 'yúnshù'],
  ['Sen Trời', 'Sky Lotus', '天莲', 'tiānlián'],
  ['Lan Băng', 'Frost Orchid', '冰兰', 'bīnglán'],
  ['Đào Tiên', 'Fairy Peach', '仙桃', 'xiāntáo'],
  ['Cúc Sao', 'Star Daisy', '星菊', 'xīngjú'],
  ['Hồng Lửa', 'Ember Rose', '焰玫', 'yànméi'],
  ['Cỏ Ngân Hà', 'Galaxy Herb', '银草', 'yíncǎo'],
  ['Nấm Trăng', 'Moon Cap', '月菇', 'yuègū'],
  ['Pha Lê Quang', 'Prism Bloom', '棱花', 'lénghuā'],
  ['Bonsai Rồng', 'Dragon Bonsai', '龙盆', 'lóngpén']
];

function buildExtra100Catalog() {
  const out = [];
  let idx = 501;
  for (let zi = 0; zi < GARDEN_EXTRA_ZONES_2.length; zi += 1) {
    const z = GARDEN_EXTRA_ZONES_2[zi];
    for (let si = 0; si < 50; si += 1) {
      const noun = EXOTIC_NOUNS_10[si % EXOTIC_NOUNS_10.length];
      const mod = VARIANT_MODS[Math.floor(si / 10) % VARIANT_MODS.length];
      const sub = SUB_SPECIES[(zi * 3 + si) % SUB_SPECIES.length];
      const colorPrimary = z.colors[si % z.colors.length];
      const colorAccent = z.colors[(si + 2) % z.colors.length];
      out.push({
        id: `g600_${String(idx).padStart(3, '0')}`,
        index: idx,
        zoneId: z.id,
        zoneIndex: z.index,
        zoneName: z.name,
        zoneEmoji: z.emoji,
        rarity: z.rarity,
        unlockLv: z.unlockLv,
        shape: si % 3 === 0 ? (zi === 0 ? 'cloud_tree' : 'star_flower') : z.shape,
        nameVi: `${noun[0]} ${mod[0]} ${sub[0]}`,
        nameEn: `${mod[1]} ${sub[1]} ${noun[1]}`,
        zh: `${mod[2]}${sub[2]}${noun[2]}`,
        py: noun[3],
        colorPrimary,
        colorAccent,
        xpReward: z.xpBase + (si % 10) * 12,
        coinReward: z.coinBase + (si % 10) * 9,
        waterNeed: 3
      });
      idx += 1;
    }
  }
  return Object.freeze(out);
}

export const GARDEN_ZONES_12 = Object.freeze([...GARDEN_ZONES_10, ...GARDEN_EXTRA_ZONES_2]);
export const GARDEN_EXTRA_100_PLANTS = buildExtra100Catalog();
export const GARDEN_600_PLANTS = Object.freeze([...GARDEN_500_PLANTS, ...GARDEN_EXTRA_100_PLANTS]);
export const GARDEN_600_MAP = Object.freeze(Object.fromEntries(GARDEN_600_PLANTS.map((p) => [p.id, p])));

export function getTodayDayKey(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function makeInitialPlots(count = 12, todayKey = getTodayDayKey()) {
  const starters = ['g500_001', 'g500_002', 'g500_003', 'g500_004', 'g500_051', 'g500_052', 'g500_005', 'g500_006', 'g500_007', 'g500_008', 'g500_009', 'g500_010'];
  return Array.from({ length: count }, (_, i) => ({
    id: `plot_${i + 1}`,
    speciesId: starters[i % starters.length],
    growth: i === 0 ? 4 : i < 4 ? 2 : 1,
    moisture: i === 1 || i === 5 ? 25 : i === 2 ? 42 : 70,
    hasWeed: i === 3 || i === 7,
    fertilized: i === 0,
    lastWateredDayKey: i === 0 ? todayKey : ''
  }));
}

function readEstate() {
  const today = getTodayDayKey();
  try {
    if (typeof localStorage === 'undefined') {
      return { plots: makeInitialPlots(12, today), dexCounts: {}, lastDecayDayKey: today, totalWatered: 0, totalWeeded: 0, totalFertilized: 0, totalHarvested: 0 };
    }
    const raw = JSON.parse(localStorage.getItem(GARDEN_500_STORAGE_KEY) || 'null');
    if (!raw || !Array.isArray(raw.plots) || raw.plots.length === 0) {
      return { plots: makeInitialPlots(12, today), dexCounts: {}, lastDecayDayKey: today, totalWatered: 0, totalWeeded: 0, totalFertilized: 0, totalHarvested: 0 };
    }
    // Daily moisture decay & weed sprout on new calendar day!
    let nextPlots = raw.plots;
    let lastDecay = raw.lastDecayDayKey || today;
    if (lastDecay !== today) {
      nextPlots = raw.plots.map((p, i) => {
        if (!p || p.growth <= 0) return p;
        const drop = p.moisture > 35 ? 38 : 18;
        return {
          ...p,
          moisture: Math.max(0, (Number(p.moisture) || 0) - drop),
          hasWeed: p.hasWeed || (i % 3 === 0)
        };
      });
      lastDecay = today;
      const healed = { ...raw, plots: nextPlots, lastDecayDayKey: lastDecay };
      localStorage.setItem(GARDEN_500_STORAGE_KEY, JSON.stringify(healed));
      return healed;
    }
    return {
      plots: nextPlots,
      dexCounts: raw.dexCounts && typeof raw.dexCounts === 'object' ? raw.dexCounts : {},
      lastDecayDayKey: lastDecay,
      totalWatered: Number(raw.totalWatered) || 0,
      totalWeeded: Number(raw.totalWeeded) || 0,
      totalFertilized: Number(raw.totalFertilized) || 0,
      totalHarvested: Number(raw.totalHarvested) || 0
    };
  } catch {
    return { plots: makeInitialPlots(12, today), dexCounts: {}, lastDecayDayKey: today, totalWatered: 0, totalWeeded: 0, totalFertilized: 0, totalHarvested: 0 };
  }
}

function writeEstate(next) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GARDEN_500_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GARDEN_500_UPDATED_EVENT, { detail: next }));
  }
  return next;
}

export function getGarden500State() {
  return readEstate();
}

export function subscribeGarden500(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback(readEstate());
  window.addEventListener(GARDEN_500_UPDATED_EVENT, handler);
  window.addEventListener('kids-account-switched', handler);
  window.addEventListener('kids-vault-restored', handler);
  return () => {
    window.removeEventListener(GARDEN_500_UPDATED_EVENT, handler);
    window.removeEventListener('kids-account-switched', handler);
    window.removeEventListener('kids-vault-restored', handler);
  };
}

export function getGardenDailyAlertSnapshot(stateOverride = null, nowMs = Date.now()) {
  const st = stateOverride || readEstate();
  const todayKey = getTodayDayKey(nowMs);
  const plots = Array.isArray(st.plots) ? st.plots : [];
  let needsWaterCount = 0;
  let wiltingCount = 0;
  let weedCount = 0;
  let ripeCount = 0;
  let wateredTodayCount = 0;

  for (const p of plots) {
    if (!p || p.growth <= 0) continue;
    if (p.growth >= 4) ripeCount += 1;
    if (p.hasWeed) weedCount += 1;
    if ((Number(p.moisture) || 0) < 35) wiltingCount += 1;
    if (p.lastWateredDayKey !== todayKey || (Number(p.moisture) || 0) < 55) needsWaterCount += 1;
    if (p.lastWateredDayKey === todayKey) wateredTodayCount += 1;
  }

  return {
    todayKey,
    totalPlots: plots.length,
    needsWaterCount,
    wiltingCount,
    weedCount,
    ripeCount,
    wateredTodayCount,
    discoveredCount: Object.keys(st.dexCounts || {}).length,
    isMandatoryAlert: needsWaterCount > 0 || wiltingCount > 0
  };
}

export function plant500SpeciesOnPlot(idx, speciesId) {
  if (!GARDEN_600_MAP[speciesId]) return readEstate();
  const st = readEstate();
  const todayKey = getTodayDayKey();
  const nextPlots = st.plots.map((p, i) =>
    i === idx
      ? { ...p, speciesId, growth: 1, moisture: 80, hasWeed: false, fertilized: false, lastWateredDayKey: todayKey }
      : p
  );
  return writeEstate({ ...st, plots: nextPlots });
}

export function water500Plot(idx, nowMs = Date.now()) {
  const st = readEstate();
  const todayKey = getTodayDayKey(nowMs);
  const nextPlots = st.plots.map((p, i) => {
    if (i !== idx || p.growth <= 0) return p;
    const growStep = p.growth < 4 && !p.hasWeed ? 1 : 0;
    return {
      ...p,
      moisture: 100,
      lastWateredDayKey: todayKey,
      growth: Math.min(4, p.growth + growStep)
    };
  });
  return writeEstate({ ...st, plots: nextPlots, totalWatered: st.totalWatered + 1 });
}

export function waterAll500Plots(nowMs = Date.now()) {
  const st = readEstate();
  const todayKey = getTodayDayKey(nowMs);
  let count = 0;
  const nextPlots = st.plots.map((p) => {
    if (!p || p.growth <= 0) return p;
    if (p.moisture < 100 || p.lastWateredDayKey !== todayKey) {
      count += 1;
      return {
        ...p,
        moisture: 100,
        lastWateredDayKey: todayKey,
        growth: p.growth < 4 && !p.hasWeed ? Math.min(4, p.growth + 1) : p.growth
      };
    }
    return p;
  });
  return { state: writeEstate({ ...st, plots: nextPlots, totalWatered: st.totalWatered + count }), count };
}

export function fertilize500Plot(idx) {
  const st = readEstate();
  const nextPlots = st.plots.map((p, i) =>
    i === idx && p.growth > 0 ? { ...p, fertilized: true, growth: Math.min(4, p.growth + 1) } : p
  );
  return writeEstate({ ...st, plots: nextPlots, totalFertilized: st.totalFertilized + 1 });
}

export function weed500Plot(idx) {
  const st = readEstate();
  const hadWeed = Boolean(st.plots[idx]?.hasWeed);
  const nextPlots = st.plots.map((p, i) => (i === idx ? { ...p, hasWeed: false } : p));
  return {
    state: writeEstate({ ...st, plots: nextPlots, totalWeeded: st.totalWeeded + (hadWeed ? 1 : 0) }),
    removed: hadWeed,
    bonusCoins: hadWeed ? 15 : 0
  };
}

export function weedAll500Plots() {
  const st = readEstate();
  let removed = 0;
  const nextPlots = st.plots.map((p) => {
    if (p?.hasWeed) {
      removed += 1;
      return { ...p, hasWeed: false };
    }
    return p;
  });
  return {
    state: writeEstate({ ...st, plots: nextPlots, totalWeeded: st.totalWeeded + removed }),
    removed,
    bonusCoins: removed * 15
  };
}

export function harvest500Plot(idx) {
  const st = readEstate();
  const p = st.plots[idx];
  if (!p || p.growth < 4) return { ok: false, state: st };
  const sp = GARDEN_600_MAP[p.speciesId] || GARDEN_500_PLANTS[0];
  const fertMult = p.fertilized ? 2 : 1;
  const xpEarned = sp.xpReward * fertMult;
  const coinsEarned = sp.coinReward * fertMult;
  const nextDex = { ...(st.dexCounts || {}), [sp.id]: (Number(st.dexCounts?.[sp.id]) || 0) + 1 };
  const nextPlots = st.plots.map((pl, i) =>
    i === idx ? { ...pl, growth: 0, moisture: 60, hasWeed: false, fertilized: false } : pl
  );
  const nextState = writeEstate({
    ...st,
    plots: nextPlots,
    dexCounts: nextDex,
    totalHarvested: st.totalHarvested + 1
  });
  return { ok: true, species: sp, xpEarned, coinsEarned, state: nextState };
}

export function unlockExtraGardenPlot(maxPlots = 24) {
  const st = readEstate();
  if (st.plots.length >= maxPlots) return { ok: false, state: st };
  const nextIdx = st.plots.length;
  const todayKey = getTodayDayKey();
  const nextPlots = [
    ...st.plots,
    {
      id: `plot_${nextIdx + 1}`,
      speciesId: GARDEN_500_PLANTS[nextIdx % GARDEN_500_PLANTS.length].id,
      growth: 0,
      moisture: 80,
      hasWeed: false,
      fertilized: false,
      lastWateredDayKey: todayKey
    }
  ];
  return { ok: true, state: writeEstate({ ...st, plots: nextPlots }) };
}
