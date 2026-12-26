/**
 * Dino Runner Engine — Pure data, 50 unique scenic backdrops, 42 cute obstacles (12 base + 30 extra),
 * 8 evolution species (+ infinite prestige), 8 infinite upgrade tracks, 6 Kawaii accessories,
 * and mathematically fair procedural wave generation for endless runs where Dino can die & restart.
 */
import { DINO_EXTRA_OBSTACLES } from './dinoExtraObstacles.js';
import { DINO_HELL_SUPER_OBSTACLES, getGameHellState } from './gameHellModeEngine.js';
export { DINO_HELL_SUPER_OBSTACLES };
export const DINO_HELL_SUPER_OBSTACLE_COUNT = DINO_HELL_SUPER_OBSTACLES.length;
export { DINO_SCENERY_SCENES, SCENERY_SPAN_M, getSceneryAtDistance } from './dinoSceneryCatalog.js';

export const DINO_UPGRADE_STORAGE_KEY = 'kids_dino_runner_upgrades_v1';

export const CANVAS_W = 920;
export const CANVAS_H = 360;
export const GROUND_Y = 296;
export const DINO_X = 118;

export const BIOME_SPAN_M = 350;
export const GATE_INTERVAL_M = 250;
export const BOSS_WAVE_INTERVAL_M = 600;
export const MAX_REVIVES_PER_RUN = 1; // Strictly 1 bilingual rescue per run -> Dino truly dies & restarts cleanly!

/**
 * 6 EVEN Playable Classic Pixel-Chibi Mascots:
 * 1 Original V1 Pixel T-Rex + 5 Ultra-Cute Matching Companion Beasts (5 Linh Thú)!
 * All 6 are unlocked immediately so players can switch freely with 1 tap.
 */
export const DINO_MASCOTS = [
  {
    id: 'dino',
    name: 'Khủng Long T-Rex',
    shortName: 'T-Rex Gốc',
    emoji: '🦖',
    title: 'Bản Đầu Tiên',
    body: '#10b981',
    belly: '#d1fae5',
    crest: '#059669',
    accent: '#34d399',
    scarf: '#fb7185',
    perk: 'Khủng Long vuông pixel bản đầu siêu dễ thương!',
    passiveName: 'Bản Năng Vương Giả',
    formatPassive: (lv = 1) => `+${(Math.max(1, lv) - 1) * 8 + 6}% Điểm • +${(Math.max(1, lv) - 1) * 5}% Sạc Fever`
  },
  {
    id: 'fox',
    name: 'Cáo Sao Cam',
    shortName: 'Cáo Sao',
    emoji: '🦊',
    title: 'Linh Thú Lửa',
    body: '#f97316',
    belly: '#fff7ed',
    crest: '#c2410c',
    accent: '#fdba74',
    scarf: '#38bdf8',
    perk: 'Đuôi cáo bông trắng + tai nhọn tinh nghịch!',
    passiveName: 'Linh Hỏa Tốc Biến',
    formatPassive: (lv = 1) => `-${Math.min(1.2, ((Math.max(1, lv) - 1) * 0.12 + 0.1)).toFixed(2)}s Hồi Lướt • +${Math.max(1, lv) * 12}% Phá Cản`
  },
  {
    id: 'bunny',
    name: 'Thỏ Mây Hồng',
    shortName: 'Thỏ Mây',
    emoji: '🐰',
    title: 'Linh Thú Trăng',
    body: '#f9a8d4',
    belly: '#fff1f2',
    crest: '#ec4899',
    accent: '#fbcfe8',
    scarf: '#fde047',
    perk: 'Tai thỏ dài nhún nhảy + đuôi bông gòn!',
    passiveName: 'Bước Nhảy Trăng Mềm',
    formatPassive: (lv = 1) => `+${Math.min(95, Math.max(1, lv) * 12)} Lực Nhảy • +${Math.max(1, lv) * 6}% Điểm Combo`
  },
  {
    id: 'panda',
    name: 'Gấu Trúc Bông',
    shortName: 'Gấu Trúc',
    emoji: '🐼',
    title: 'Linh Thú Tre',
    body: '#f8fafc',
    belly: '#ffffff',
    crest: '#1e293b',
    accent: '#4ade80',
    scarf: '#ef4444',
    perk: 'Mắt gấu trúc tròn xinh + lá tre xanh!',
    passiveName: 'Hộ Thể Trúc Ngọc',
    formatPassive: (lv = 1) => `+${Math.max(1, lv) * 8}% Xu Rương & Cổng • +${Math.min(60, Math.max(1, lv) * 6)}% Tỷ Lệ Khiên`
  },
  {
    id: 'unicorn',
    name: 'Kỳ Lân Cầu Vồng',
    shortName: 'Kỳ Lân',
    emoji: '🦄',
    title: 'Linh Thú Sao',
    body: '#e9d5ff',
    belly: '#fdf4ff',
    crest: '#f472b6',
    accent: '#fde047',
    scarf: '#38bdf8',
    perk: 'Sừng vàng lấp lánh + bờm & đuôi cầu vồng!',
    passiveName: 'Phép Thuật Hút Sao',
    formatPassive: (lv = 1) => `+${Math.max(1, lv) * 28}px Nam Châm • +${Math.max(1, lv) * 10}% Xu Ngọc`
  },
  {
    id: 'dragon',
    name: 'Bé Rồng Mây Xanh',
    shortName: 'Rồng Mây',
    emoji: '🐉',
    title: 'Linh Thú Trời',
    body: '#06b6d4',
    belly: '#ecfeff',
    crest: '#fde047',
    accent: '#67e8f9',
    scarf: '#f43f5e',
    perk: 'Sừng hươu hoàng kim + cánh nhỏ bay trên mây!',
    passiveName: 'Long Uy Hủy Boss',
    formatPassive: (lv = 1) => `+${Math.floor(Math.max(1, lv) / 2)} Sát Thương Boss • +${Math.max(1, lv) * 12}% Thưởng Boss`
  }
];

/**
 * 8 Progressive Difficulty Phases — smoothly escalates pace, obstacle variety & combos!
 */
export const DINO_DIFFICULTY_PHASES = [
  { phase: 1, minDist: 0, name: 'Khởi Động Mượt', emoji: '🌱', badgeCls: 'text-emerald-200 border-emerald-400/50 bg-emerald-950/85', color: '#34d399', tip: 'Đường chạy êm ái làm quen nhịp nhảy' },
  { phase: 2, minDist: 200, name: 'Tăng Nhịp Nhẹ', emoji: '🌿', badgeCls: 'text-teal-200 border-teal-400/50 bg-teal-950/85', color: '#2dd4bf', tip: 'Xuất hiện Khủng Long Bay & Đá Lăn' },
  { phase: 3, minDist: 500, name: 'Chiến Thuật', emoji: '⚡', badgeCls: 'text-cyan-200 border-cyan-400/50 bg-cyan-950/85', color: '#38bdf8', tip: 'Cổng Laser trượt cúi & Đĩa Bay UFO' },
  { phase: 4, minDist: 900, name: 'Thử Thách Cao', emoji: '🔥', badgeCls: 'text-amber-200 border-amber-400/55 bg-amber-950/85', color: '#fbbf24', tip: 'Sao Băng có tia ngắm đỏ & Cột Cổ Ngữ' },
  { phase: 5, minDist: 1450, name: 'Cao Thủ Tốc Độ', emoji: '💎', badgeCls: 'text-indigo-200 border-indigo-400/55 bg-indigo-950/85', color: '#818cf8', tip: 'Nhịp vật cản nối tiếp mượt mà' },
  { phase: 6, minDist: 2250, name: 'Đại Sư Phản Xạ', emoji: '⚔️', badgeCls: 'text-violet-200 border-violet-400/55 bg-violet-950/85', color: '#a78bfa', tip: 'Combo đa tầng thưởng Ngọc & Sao dày' },
  { phase: 7, minDist: 3500, name: 'Huyền Thoại', emoji: '👑', badgeCls: 'text-fuchsia-200 border-fuchsia-400/55 bg-fuchsia-950/85', color: '#e879f9', tip: 'Tốc độ đỉnh cao cân bằng công bằng' },
  { phase: 8, minDist: 5500, name: 'Vô Cực Tối Thượng ∞', emoji: '🌌', badgeCls: 'text-rose-200 border-rose-400/60 bg-rose-950/85', color: '#fb7185', tip: 'Đấu trường Vô Cực nhân điểm tối đa!' }
];

export function getDinoDifficultyPhase(distMeters = 0, level100 = 1) {
  const safeDist = Math.max(0, Number(distMeters) || 0);
  const lv = Math.max(1, Math.min(100, Math.floor(Number(level100) || 1)));
  // Smooth gradual effective meter progression (starts gentle at 0m even on high levels!)
  const rampWeight = Math.min(1, safeDist / 240);
  const effDist = safeDist + (lv - 1) * 12 * rampWeight;
  let cur = DINO_DIFFICULTY_PHASES[0];
  for (const ph of DINO_DIFFICULTY_PHASES) {
    if (effDist >= ph.minDist) cur = ph;
  }
  const next = DINO_DIFFICULTY_PHASES.find((p) => p.phase === cur.phase + 1) || null;
  const pct = next
    ? Math.max(0, Math.min(100, Math.round(((effDist - cur.minDist) / Math.max(1, next.minDist - cur.minDist)) * 100)))
    : 100;
  return { ...cur, nextPhase: next, progressPct: pct, effDist: Math.round(effDist) };
}

/**
 * 6 EVEN Unlockable & Upgradeable Running Trails (Zero-Blur 60FPS Canvas Geometry!).
 */
export const DINO_TRAILS = [
  { id: 'stardust', name: 'Bụi Sao Mơ', icon: '✨', cost: 0, colors: ['#fde047', '#38bdf8'], desc: 'Vệt sao lấp lánh nhẹ nhàng', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 4}% Điểm Chạy` },
  { id: 'rainbow', name: 'Dải Cầu Vồng', icon: '🌈', cost: 40, colors: ['#fb7185', '#fde047', '#34d399', '#38bdf8'], desc: 'Dải lụa 4 màu cầu vồng cực mượt', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 6}% Tích Fever` },
  { id: 'neon_bolt', name: 'Tia Chớp Neon', icon: '⚡', cost: 55, colors: ['#22d3ee', '#818cf8'], desc: 'Tia điện tử xanh tím sắc nét', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 10}% Điểm Lướt ⚡` },
  { id: 'sakura', name: 'Cánh Hoa Anh Đào', icon: '🌸', cost: 65, colors: ['#f9a8d4', '#fbcfe8'], desc: 'Cánh hoa đào bay theo bước chân', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 6}% Xu Rơi` },
  { id: 'dragon_fire', name: 'Hỏa Diệm Long', icon: '🔥', cost: 85, colors: ['#fb923c', '#f43f5e', '#fde047'], desc: 'Ngọn lửa thần long rực rỡ 60FPS', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 8}% Điểm Boss & Combo` },
  { id: 'frost_prism', name: 'Pha Lê Tuyết', icon: '❄️', cost: 95, colors: ['#7dd3fc', '#e0f2fe', '#c084fc'], desc: 'Tinh thể băng lấp lánh quý hiếm', formatEffect: (lv = 1) => `+${(Math.max(1, lv) * 0.25).toFixed(2)}s Bất Tử Cánh 🪽` }
];

export function getTrailById(trailId = 'stardust') {
  return DINO_TRAILS.find((t) => t.id === trailId) || DINO_TRAILS[0];
}

export function getMascotById(mascotId = 'dino') {
  return DINO_MASCOTS.find((m) => m.id === mascotId) || DINO_MASCOTS[0];
}

/**
 * 8 EVEN Kawaii Dino Evolution Species (Lv1..Lv8) + Infinite Prestige scaling (Lv9+ ∞).
 */
export const DINO_SPECIES = [
  {
    level: 1,
    name: 'Bé T-Rex Lá Mạ',
    emoji: '🦖',
    body: '#10b981',
    bodyLight: '#34d399',
    belly: '#d1fae5',
    crest: '#059669',
    scarf: '#fb7185',
    glow: '#34d399',
    mult: 1.0,
    badge: 'Tân Binh Kawaii',
    perk: 'Cân bằng siêu dễ thương'
  },
  {
    level: 2,
    name: 'Dino San Hô Biển',
    emoji: '🦕',
    body: '#06b6d4',
    bodyLight: '#22d3ee',
    belly: '#cffafe',
    crest: '#0284c7',
    scarf: '#fde047',
    glow: '#22d3ee',
    mult: 1.25,
    badge: '×1.25 Điểm',
    perk: 'Tia nước cầu vồng mượt'
  },
  {
    level: 3,
    name: 'Dino Kẹo Bông Hồng',
    emoji: '🌸',
    body: '#ec4899',
    bodyLight: '#f472b6',
    belly: '#fce7f3',
    crest: '#db2777',
    scarf: '#67e8f9',
    glow: '#f472b6',
    mult: 1.5,
    badge: '×1.50 Điểm',
    perk: 'Dấu sao kẹo ngọt + đuôi lấp lánh'
  },
  {
    level: 4,
    name: 'Cyber Dino Tia Chớp',
    emoji: '⚡',
    body: '#3b82f6',
    bodyLight: '#60a5fa',
    belly: '#dbeafe',
    crest: '#facc15',
    scarf: '#22d3ee',
    glow: '#38bdf8',
    mult: 1.85,
    badge: '×1.85 Điểm',
    perk: 'Mũ kính điện tử + vệt tia chớp'
  },
  {
    level: 5,
    name: 'Raptor Hỏa Diễm',
    emoji: '🔥',
    body: '#f97316',
    bodyLight: '#fb923c',
    belly: '#fef3c7',
    crest: '#f43f5e',
    scarf: '#fde047',
    glow: '#fb923c',
    mult: 2.25,
    badge: '×2.25 Điểm',
    perk: 'Mở khóa Đôi Cánh Chibi Lửa'
  },
  {
    level: 6,
    name: 'Băng Long Tuyết Sơn',
    emoji: '❄️',
    body: '#38bdf8',
    bodyLight: '#7dd3fc',
    belly: '#f0f9ff',
    crest: '#818cf8',
    scarf: '#f472b6',
    glow: '#7dd3fc',
    mult: 2.7,
    badge: '×2.70 Điểm',
    perk: 'Đôi Cánh Pha Lê Tuyết tỏa băng'
  },
  {
    level: 7,
    name: 'Tinh Linh Ngân Hà',
    emoji: '✨',
    body: '#a855f7',
    bodyLight: '#c084fc',
    belly: '#f3e8ff',
    crest: '#f472b6',
    scarf: '#fde047',
    glow: '#c084fc',
    mult: 3.25,
    badge: '×3.25 Điểm',
    perk: 'Vệ tinh sao bay quanh thân'
  },
  {
    level: 8,
    name: 'Thần Long Vô Cực',
    emoji: '🐉',
    body: '#f59e0b',
    bodyLight: '#fbbf24',
    belly: '#fef9c3',
    crest: '#ec4899',
    scarf: '#38bdf8',
    glow: '#fbbf24',
    mult: 4.0,
    badge: '×4.00 Điểm',
    perk: 'Hào quang cầu vồng & Cánh Thần Long'
  }
];

const PRESTIGE_PALETTES = [
  { body: '#f59e0b', bodyLight: '#fde047', belly: '#fef9c3', crest: '#ec4899', scarf: '#38bdf8', glow: '#facc15' },
  { body: '#c026d3', bodyLight: '#e879f9', belly: '#fae8ff', crest: '#22d3ee', scarf: '#fde047', glow: '#e879f9' },
  { body: '#0ea5e9', bodyLight: '#38bdf8', belly: '#e0f2fe', crest: '#f472b6', scarf: '#a3e635', glow: '#38bdf8' },
  { body: '#10b981', bodyLight: '#34d399', belly: '#ecfdf5', crest: '#fbbf24', scarf: '#f472b6', glow: '#34d399' }
];

export function getEffectiveSpecies(evoLv = 1) {
  const safeLv = Math.max(1, Math.floor(Number(evoLv) || 1));
  if (safeLv <= DINO_SPECIES.length) {
    return {
      ...DINO_SPECIES[safeLv - 1],
      prestigeRank: 0,
      hasWings: safeLv >= 5,
      hasOrbitStars: safeLv >= 7,
      hasPrismAura: safeLv >= 8
    };
  }
  const prestigeRank = safeLv - DINO_SPECIES.length;
  const pal = PRESTIGE_PALETTES[(prestigeRank - 1) % PRESTIGE_PALETTES.length];
  const mult = Number((4.0 + prestigeRank * 0.45).toFixed(2));
  return {
    level: safeLv,
    name: `Thần Long Vô Cực ∞+${prestigeRank}`,
    emoji: '🌌',
    ...pal,
    mult,
    badge: `×${mult.toFixed(2)} Điểm ∞`,
    perk: `Hào quang Tối Thượng Vòng ∞+${prestigeRank}`,
    prestigeRank,
    hasWings: true,
    hasOrbitStars: true,
    hasPrismAura: true
  };
}

/**
 * 8 EVEN Infinite Cosmic Biomes cycling endlessly (350m per realm -> ∞1, ∞2, ∞3...).
 */
export const DINO_BIOMES = [
  {
    id: 'rainbow_valley',
    name: 'Thung Lũng Cầu Vồng',
    emoji: '🌈',
    skyTop: '#161b46',
    skyMid: '#24306e',
    skyBottom: '#2d5b7c',
    celestial: 'moon_rainbow',
    celestialColor: '#fef08a',
    farHill: '#1c2954',
    midHill: '#224468',
    groundTop: '#17384d',
    groundBottom: '#0b1829',
    railColor: '#34d399',
    railGlow: 'rgba(52,211,153,0.45)',
    cloudColor: 'rgba(224,242,254,0.22)',
    weather: 'sparkles',
    landmark: 'hills_castle',
    accent: '#34d399'
  },
  {
    id: 'sakura_forest',
    name: 'Rừng Hoa Anh Đào',
    emoji: '🌸',
    skyTop: '#1d1338',
    skyMid: '#3b1e54',
    skyBottom: '#6b2d5c',
    celestial: 'full_moon',
    celestialColor: '#fce7f3',
    farHill: '#2d1846',
    midHill: '#472159',
    groundTop: '#311a44',
    groundBottom: '#160b24',
    railColor: '#f472b6',
    railGlow: 'rgba(244,114,182,0.48)',
    cloudColor: 'rgba(252,231,243,0.2)',
    weather: 'sakura',
    landmark: 'fuji_pagoda',
    accent: '#f472b6'
  },
  {
    id: 'sunset_desert',
    name: 'Sa Mạc Hoàng Hôn',
    emoji: '🏜️',
    skyTop: '#241436',
    skyMid: '#6b2848',
    skyBottom: '#b85332',
    celestial: 'twin_suns',
    celestialColor: '#fde68a',
    farHill: '#52223c',
    midHill: '#7a3438',
    groundTop: '#4a222c',
    groundBottom: '#1f0e17',
    railColor: '#fbbf24',
    railGlow: 'rgba(251,191,36,0.48)',
    cloudColor: 'rgba(254,215,170,0.2)',
    weather: 'sand_sparks',
    landmark: 'pyramids',
    accent: '#fbbf24'
  },
  {
    id: 'aurora_peaks',
    name: 'Đỉnh Tuyết Cực Quang',
    emoji: '❄️',
    skyTop: '#0b1836',
    skyMid: '#123052',
    skyBottom: '#1d4f6e',
    celestial: 'aurora',
    celestialColor: '#67e8f9',
    farHill: '#132d4f',
    midHill: '#1e466e',
    groundTop: '#1c3b5e',
    groundBottom: '#0b1a2e',
    railColor: '#67e8f9',
    railGlow: 'rgba(103,232,249,0.52)',
    cloudColor: 'rgba(224,242,254,0.24)',
    weather: 'snow',
    landmark: 'snow_peaks',
    accent: '#67e8f9'
  },
  {
    id: 'coral_abyss',
    name: 'Biển San Hô Phát Sáng',
    emoji: '🐚',
    skyTop: '#071b33',
    skyMid: '#0b3859',
    skyBottom: '#0f5e70',
    celestial: 'sunbeams',
    celestialColor: '#99f6e4',
    farHill: '#0a2d4c',
    midHill: '#0e4764',
    groundTop: '#0c3952',
    groundBottom: '#061926',
    railColor: '#2dd4bf',
    railGlow: 'rgba(45,212,191,0.5)',
    cloudColor: 'rgba(153,246,228,0.18)',
    weather: 'bubbles',
    landmark: 'coral_reefs',
    accent: '#2dd4bf'
  },
  {
    id: 'crystal_volcano',
    name: 'Núi Lửa Pha Lê',
    emoji: '🌋',
    skyTop: '#1c0d24',
    skyMid: '#43152e',
    skyBottom: '#782228',
    celestial: 'eclipse',
    celestialColor: '#fb923c',
    farHill: '#331227',
    midHill: '#521b2a',
    groundTop: '#361322',
    groundBottom: '#170811',
    railColor: '#fb923c',
    railGlow: 'rgba(251,146,60,0.52)',
    cloudColor: 'rgba(253,186,116,0.18)',
    weather: 'embers',
    landmark: 'volcano_crystals',
    accent: '#fb923c'
  },
  {
    id: 'cyber_neon',
    name: 'Thành Phố Cyber Neon',
    emoji: '🌆',
    skyTop: '#0f0c29',
    skyMid: '#241452',
    skyBottom: '#3e1a6b',
    celestial: 'cyber_grid_sun',
    celestialColor: '#f472b6',
    farHill: '#1b1140',
    midHill: '#2a185c',
    groundTop: '#1b1240',
    groundBottom: '#0c0820',
    railColor: '#22d3ee',
    railGlow: 'rgba(34,211,238,0.55)',
    cloudColor: 'rgba(192,132,252,0.18)',
    weather: 'neon_rain',
    landmark: 'cyber_city',
    accent: '#22d3ee'
  },
  {
    id: 'infinite_nebula',
    name: 'Ngân Hà Vô Cực ∞',
    emoji: '🪐',
    skyTop: '#090920',
    skyMid: '#1f1047',
    skyBottom: '#3b1566',
    celestial: 'saturn_ring',
    celestialColor: '#c084fc',
    farHill: '#170f3b',
    midHill: '#29175c',
    groundTop: '#21134d',
    groundBottom: '#0b0720',
    railColor: '#e879f9',
    railGlow: 'rgba(232,121,249,0.55)',
    cloudColor: 'rgba(232,121,249,0.2)',
    weather: 'stardust',
    landmark: 'sky_islands',
    accent: '#e879f9'
  }
];

export function getInfiniteBiomeAtDistance(distMeters = 0) {
  const safeDist = Math.max(0, Number(distMeters) || 0);
  const totalCycleMeters = BIOME_SPAN_M * DINO_BIOMES.length;
  const loopCount = Math.floor(safeDist / totalCycleMeters) + 1;
  const posInCycle = safeDist % totalCycleMeters;
  const biomeIdx = Math.floor(posInCycle / BIOME_SPAN_M) % DINO_BIOMES.length;
  const nextBiomeIdx = (biomeIdx + 1) % DINO_BIOMES.length;
  const posInBiome = posInCycle % BIOME_SPAN_M;
  // Last 35m of a biome smoothly blend into the next biome
  const blend = posInBiome > BIOME_SPAN_M - 35 ? (posInBiome - (BIOME_SPAN_M - 35)) / 35 : 0;
  return {
    biome: DINO_BIOMES[biomeIdx],
    nextBiome: DINO_BIOMES[nextBiomeIdx],
    biomeIdx,
    loopCount,
    posInBiome,
    progressPct: Math.min(100, Math.round((posInBiome / BIOME_SPAN_M) * 100)),
    blend: Math.max(0, Math.min(1, blend))
  };
}

/**
 * 12 Super-Detailed Obstacles (ground, trampoline, rolling, duck-laser, swooping air, boss UFO, meteors!).
 */
export const DINO_OBSTACLES = [
  {
    id: 'cactus_cute',
    name: 'Xương Rồng Nở Hoa',
    icon: '🌵',
    kind: 'ground',
    minDist: 0,
    w: 36,
    h: 50,
    speedFactor: 1.0,
    hint: 'Nhảy qua dễ dàng',
    color: '#22c55e'
  },
  {
    id: 'crystal_spire',
    name: 'Cụm Pha Lê Băng',
    icon: '💎',
    kind: 'ground',
    minDist: 35,
    w: 44,
    h: 52,
    speedFactor: 1.0,
    hint: 'Nhảy qua cụm pha lê sắc nét',
    color: '#38bdf8'
  },
  {
    id: 'mushroom_bounce',
    name: 'Nấm Lò Xo Bật Cao',
    icon: '🍄',
    kind: 'trampoline',
    minDist: 65,
    w: 52,
    h: 40,
    speedFactor: 1.0,
    isTrampoline: true,
    hint: 'Đạp lên đỉnh nấm để BẬT SIÊU CAO & ăn Ngọc trên không!',
    color: '#fb7185'
  },
  {
    id: 'ice_spike',
    name: 'Nhũ Băng Song Kiếm',
    icon: '🧊',
    kind: 'ground',
    minDist: 105,
    w: 48,
    h: 56,
    speedFactor: 1.0,
    hint: 'Nhảy chuẩn nhịp vượt 2 mũi băng',
    color: '#67e8f9'
  },
  {
    id: 'pterosaur',
    name: 'Khủng Long Bay',
    icon: '🦅',
    kind: 'air',
    minDist: 125,
    w: 54,
    h: 34,
    speedFactor: 1.08,
    hint: 'Cúi né khi bay tầm trung hoặc Nhảy Đôi vượt lên',
    color: '#f472b6'
  },
  {
    id: 'rolling_boulder',
    name: 'Đá Cổ Ngữ Lăn Nhanh',
    icon: '🪨',
    kind: 'rolling',
    minDist: 175,
    w: 42,
    h: 42,
    speedFactor: 1.18,
    hint: 'Lăn nhanh hơn đường chạy — canh nhảy sớm!',
    color: '#a78bfa'
  },
  {
    id: 'laser_gate',
    name: 'Cổng Tia Laser Cyber',
    icon: '⚡',
    kind: 'duck_beam',
    minDist: 210,
    w: 58,
    h: 32,
    speedFactor: 1.0,
    hint: 'CÚI / TRƯỢT chui dưới tia laser (hoặc Nhảy Đôi qua đỉnh)',
    color: '#22d3ee'
  },
  {
    id: 'lava_geyser',
    name: 'Mạch Dung Nham Phun',
    icon: '🌋',
    kind: 'ground',
    minDist: 280,
    w: 46,
    h: 60,
    speedFactor: 1.0,
    hint: 'Cột dung nham sủi bọt cao — Nhảy Đôi an toàn',
    color: '#fb923c'
  },
  {
    id: 'ufo_saucer',
    name: 'Đĩa Bay UFO Kawaii',
    icon: '🛸',
    kind: 'air_sine',
    minDist: 330,
    w: 62,
    h: 34,
    speedFactor: 1.1,
    hint: 'Bay lượn hình sin cùng tia sáng UFO',
    color: '#c084fc'
  },
  {
    id: 'cloud_thunder',
    name: 'Mây Sấm Tinh Nghịch',
    icon: '⛈️',
    kind: 'air_zap',
    minDist: 400,
    w: 58,
    h: 40,
    speedFactor: 1.04,
    hint: 'Tránh tia sét phía dưới mây bằng Cúi hoặc Nhảy Cao',
    color: '#fde047'
  },
  {
    id: 'totem_pillar',
    name: 'Cột Cổ Ngữ Khổng Lồ',
    icon: '🗿',
    kind: 'tall_ground',
    minDist: 460,
    w: 42,
    h: 82,
    speedFactor: 1.0,
    hint: 'Cột siêu cao — dùng Nhảy Đôi/Ba hoặc Lướt Xung Kích ⚡!',
    color: '#f59e0b'
  },
  {
    id: 'meteor_fall',
    name: 'Sao Băng Rơi Chéo',
    icon: '☄️',
    kind: 'meteor',
    minDist: 560,
    w: 42,
    h: 42,
    speedFactor: 1.22,
    hint: 'Nhìn vòng ngắm đỏ trên đất để né hoặc Lướt Xung Kích ⚡',
    color: '#f43f5e'
  },
  ...DINO_EXTRA_OBSTACLES
];

export const DINO_CORE_OBSTACLE_COUNT = 12;
export const DINO_EXTRA_OBSTACLE_COUNT = DINO_EXTRA_OBSTACLES.length;

export function getObstacleMetaById(id) {
  return DINO_OBSTACLES.find((o) => o.id === id) || DINO_OBSTACLES[0];
}

/**
 * 6 EVEN Collectibles & Power-Ups.
 */
export const DINO_COLLECTIBLES = [
  { id: 'coin', name: 'Xu Khủng Long', icon: '🪙', color: '#fbbf24', coins: 2, score: 15, fever: 4 },
  { id: 'gem', name: 'Ngọc Vũ Trụ', icon: '💎', color: '#38bdf8', coins: 6, score: 65, fever: 11 },
  { id: 'star', name: 'Sao Tri Thức', icon: '⭐', color: '#f472b6', coins: 3, score: 45, fever: 18 },
  { id: 'shield', name: 'Bong Bóng Khiên', icon: '🛡️', color: '#34d399', coins: 2, score: 30, fever: 8 },
  { id: 'magnet', name: 'Siêu Nam Châm 8s', icon: '🧲', color: '#fb7185', coins: 2, score: 35, fever: 10 },
  { id: 'wing_boost', name: 'Cánh Thiên Thần 5.5s', icon: '🪽', color: '#e879f9', coins: 5, score: 80, fever: 24 }
];

/**
 * 8 EVEN Infinite Upgrade Tracks (NO LEVEL CAP — Lv1 -> ∞!).
 */
export const DINO_UPGRADE_TRACKS = [
  {
    key: 'evoLv',
    name: 'Tiến Hóa Khủng Long',
    icon: '🦖',
    baseCost: 30,
    growth: 1.55,
    desc: 'Mở 8 loài Kawaii & Thần Long Vô Cực ∞, nhân điểm mạnh mẽ',
    formatEffect: (lv) => {
      const sp = getEffectiveSpecies(lv);
      return `${sp.emoji} ${sp.name} (×${sp.mult.toFixed(2)}đ)`;
    }
  },
  {
    key: 'jumpLv',
    name: 'Lò Xo & Nhảy 3 Bậc',
    icon: '🦘',
    baseCost: 25,
    growth: 1.52,
    desc: 'Bật cao & lơ lửng mượt; từ Lv4 mở khóa NHẢY 3 BẬC trên không!',
    formatEffect: (lv) => `${lv >= 4 ? 'Nhảy ×3 Bậc' : 'Nhảy ×2 Bậc'} • +${Math.min(180, (lv - 1) * 20)} lực bật`
  },
  {
    key: 'shieldLv',
    name: 'Giáp Hộp Bảo Vệ',
    icon: '🛡️',
    baseCost: 30,
    growth: 1.58,
    desc: 'Khởi đầu đường chạy có 0–3 lớp Khiên đỡ đòn; hết khiên va chạm sẽ chết & chạy lại',
    formatEffect: (lv) => `Khởi đầu ${Math.min(3, Math.max(0, lv - 1))} 🛡️ • Tối đa ${Math.min(4, 1 + Math.floor(lv / 2))} khiên`
  },
  {
    key: 'magnetLv',
    name: 'Siêu Nam Châm',
    icon: '🧲',
    baseCost: 25,
    growth: 1.5,
    desc: 'Tự động hút Xu, Ngọc & Sao từ khoảng cách siêu xa',
    formatEffect: (lv) => `Bán kính hút ${Math.round(95 + (lv - 1) * 48)}px`
  },
  {
    key: 'dashLv',
    name: 'Cánh Lướt Xung Kích',
    icon: '⚡',
    baseCost: 35,
    growth: 1.55,
    desc: 'Giảm hồi chiêu Lướt ⚡ (Shift/E) & tăng điểm phá chướng ngại',
    formatEffect: (lv) => `Hồi chiêu ${Math.max(1.8, 5.4 - (lv - 1) * 0.45).toFixed(1)}s • Phá +${50 + (lv - 1) * 15}đ`
  },
  {
    key: 'feverLv',
    name: 'Lõi Fever Cầu Vồng',
    icon: '🌈',
    baseCost: 35,
    growth: 1.55,
    desc: 'Tích Fever nhanh hơn & kéo dài Bất Tử ×3 Điểm khi đầy thanh',
    formatEffect: (lv) => `Thời lượng ${Math.min(14, 5.5 + (lv - 1) * 0.85).toFixed(1)}s • Tích +${Math.round((lv - 1) * 14)}%`
  },
  {
    key: 'greedLv',
    name: 'Kho Báu Nhân Xu',
    icon: '🪙',
    baseCost: 30,
    growth: 1.54,
    desc: 'Nhân lượng Xu Khủng Long nhận được từ nhặt đồ & Cổng Tri Thức',
    formatEffect: (lv) => `Hệ số Xu ×${(1 + (lv - 1) * 0.25).toFixed(2)}`
  },
  {
    key: 'luckLv',
    name: 'Sao May Mắn Rơi Quà',
    icon: '🍀',
    baseCost: 28,
    growth: 1.52,
    desc: 'Tăng mạnh tỷ lệ xuất hiện Ngọc 💎, Khiên 🛡️, Nam Châm & Cánh 🪽',
    formatEffect: (lv) => `+${Math.min(180, (lv - 1) * 18)}% tỷ lệ kho báu hiếm`
  }
];

export function getUpgradeCost(track, currentLv = 1) {
  const safeLv = Math.max(1, Math.floor(Number(currentLv) || 1));
  const base = Number(track?.baseCost) || 30;
  const growth = Number(track?.growth) || 1.52;
  // Smooth infinite curve: approachable for Lv1->Lv8, scales reasonably forever
  if (safeLv <= 8) {
    return Math.round((base * Math.pow(growth, safeLv - 1)) / 5) * 5;
  }
  const lv8Cost = base * Math.pow(growth, 7);
  return Math.round((lv8Cost + (safeLv - 8) * Math.round(base * 6.5)) / 10) * 10;
}

/**
 * 6 EVEN Kawaii Wearable Accessories rendered LIVE on Dino!
 */
export const DINO_ACCESSORIES = [
  { id: 'none', name: 'Khăn Choàng Chuẩn', icon: '🧣', cost: 0, desc: 'Phong cách khăn bay năng động mặc định', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 5}% Điểm Tổng` },
  { id: 'bow', name: 'Nơ Hồng Kawaii', icon: '🎀', cost: 35, desc: 'Chiếc nơ chấm bi hồng siêu dễ thương', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 7}% Điểm Combo` },
  { id: 'crown', name: 'Vương Miện Vàng', icon: '👑', cost: 45, desc: 'Vương miện hoàng gia đính hồng ngọc', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 8}% Xu Mọi Nguồn` },
  { id: 'goggles', name: 'Kính Phi Công', icon: '🥽', cost: 55, desc: 'Kính phi công vũ trụ cực ngầu', formatEffect: (lv = 1) => `+${Math.max(1, lv) * 7}% Tốc Độ Sạc Fever` },
  { id: 'bunny', name: 'Tai Thỏ Bông', icon: '🐰', cost: 65, desc: 'Đôi tai thỏ hồng nhún nhảy theo bước chạy', formatEffect: (lv = 1) => `+${Math.min(80, Math.max(1, lv) * 10)} Lực Bật Nhảy` },
  { id: 'halo', name: 'Hào Quang Thiên Thần', icon: '😇', cost: 90, desc: 'Vòng hào quang vàng lơ lửng phát sáng', formatEffect: (lv = 1) => `+${(Math.max(1, lv) * 0.35).toFixed(2)}s Bất Tử` }
];

export function getMascotUpgradeCost(currentLv = 1) {
  return getUpgradeCost({ baseCost: 35, growth: 1.5 }, currentLv);
}

export function getAccessoryUpgradeCost(acc, currentLv = 1) {
  const base = Math.max(25, Number(acc?.cost) || 28);
  return getUpgradeCost({ baseCost: base, growth: 1.48 }, currentLv);
}

export function getTrailUpgradeCost(trail, currentLv = 1) {
  const base = Math.max(25, Number(trail?.cost) || 30);
  return getUpgradeCost({ baseCost: base, growth: 1.48 }, currentLv);
}

export function getCollectibleUpgradeCost(itemId, currentLv = 1) {
  const baseMap = { coin: 25, gem: 35, star: 30, shield: 35, magnet: 30, wing_boost: 45 };
  return getUpgradeCost({ baseCost: baseMap[itemId] || 30, growth: 1.5 }, currentLv);
}

export function formatCollectibleItemEffect(itemId, lv = 1) {
  const safeLv = Math.max(1, Math.floor(Number(lv) || 1));
  if (itemId === 'coin') return `+${2 + (safeLv - 1)}🪙 • +${18 + (safeLv - 1) * 6}đ`;
  if (itemId === 'gem') return `+${6 + (safeLv - 1) * 3}🪙 • +${70 + (safeLv - 1) * 25}đ`;
  if (itemId === 'star') return `+${18 + (safeLv - 1) * 4}% Fever • +${48 + (safeLv - 1) * 16}đ`;
  if (itemId === 'shield') return `+${35 + (safeLv - 1) * 20}đ • +${(0.4 + (safeLv - 1) * 0.25).toFixed(1)}s An Toàn`;
  if (itemId === 'magnet') return `Hút ${(8.0 + (safeLv - 1) * 1.1).toFixed(1)}s • +${(safeLv - 1) * 12}% Xu`;
  if (itemId === 'wing_boost') return `Bất Tử ${(5.5 + (safeLv - 1) * 0.75).toFixed(1)}s • +${24 + (safeLv - 1) * 5}% Fever`;
  return `Lv${safeLv}`;
}

/**
 * Aggregates live combat, movement, economy & fever bonuses from ALL upgraded
 * Species + Mascot Lv + Accessory Lv + Trail Lv + Collectible Item Lvs!
 */
export function computeDinoTotalBonuses(save = {}) {
  const s = save && typeof save === 'object' ? save : getDefaultDinoSave();
  const mascotId = s.mascotId || 'dino';
  const accessoryId = s.accessoryId || 'none';
  const trailId = s.trailId || 'stardust';
  const mLv = Math.max(1, Number(s.mascotLevels?.[mascotId]) || 1);
  const aLv = Math.max(1, Number(s.accessoryLevels?.[accessoryId]) || 1);
  const tLv = Math.max(1, Number(s.trailLevels?.[trailId]) || 1);
  const itemLevels = {
    coin: Math.max(1, Number(s.itemLevels?.coin) || 1),
    gem: Math.max(1, Number(s.itemLevels?.gem) || 1),
    star: Math.max(1, Number(s.itemLevels?.star) || 1),
    shield: Math.max(1, Number(s.itemLevels?.shield) || 1),
    magnet: Math.max(1, Number(s.itemLevels?.magnet) || 1),
    wing_boost: Math.max(1, Number(s.itemLevels?.wing_boost) || 1)
  };

  let scoreMultBonus = 0;
  let coinMultBonus = 0;
  let feverChargeBonus = 0;
  let jumpBonus = 0;
  let magnetRadiusBonus = 0;
  let dashCdReduction = 0;
  let extraBossDmg = 0;
  let extraInvulnSec = 0;

  // Active Mascot Lv passive
  if (mascotId === 'dino') {
    scoreMultBonus += (mLv - 1) * 0.08 + 0.06;
    feverChargeBonus += (mLv - 1) * 0.05;
  } else if (mascotId === 'fox') {
    dashCdReduction += Math.min(1.2, (mLv - 1) * 0.12 + 0.1);
    scoreMultBonus += mLv * 0.05;
  } else if (mascotId === 'bunny') {
    jumpBonus += Math.min(95, mLv * 12);
    scoreMultBonus += mLv * 0.06;
  } else if (mascotId === 'panda') {
    coinMultBonus += mLv * 0.08;
  } else if (mascotId === 'unicorn') {
    magnetRadiusBonus += mLv * 28;
    coinMultBonus += mLv * 0.06;
  } else if (mascotId === 'dragon') {
    extraBossDmg += Math.floor(mLv / 2);
    scoreMultBonus += mLv * 0.07;
  }

  // Active Accessory Lv passive
  if (accessoryId === 'none') scoreMultBonus += aLv * 0.05;
  else if (accessoryId === 'bow') scoreMultBonus += aLv * 0.07;
  else if (accessoryId === 'crown') coinMultBonus += aLv * 0.08;
  else if (accessoryId === 'goggles') feverChargeBonus += aLv * 0.07;
  else if (accessoryId === 'bunny') jumpBonus += Math.min(80, aLv * 10);
  else if (accessoryId === 'halo') extraInvulnSec += aLv * 0.35;

  // Active Trail Lv passive
  if (trailId === 'stardust') scoreMultBonus += tLv * 0.04;
  else if (trailId === 'rainbow') feverChargeBonus += tLv * 0.06;
  else if (trailId === 'neon_bolt') scoreMultBonus += tLv * 0.06;
  else if (trailId === 'sakura') coinMultBonus += tLv * 0.06;
  else if (trailId === 'dragon_fire') scoreMultBonus += tLv * 0.08;
  else if (trailId === 'frost_prism') extraInvulnSec += tLv * 0.25;

  return {
    mascotLv: mLv,
    accessoryLv: aLv,
    trailLv: tLv,
    itemLevels,
    scoreMult: Number((1 + scoreMultBonus).toFixed(2)),
    coinMult: Number((1 + coinMultBonus).toFixed(2)),
    feverChargeMult: Number((1 + feverChargeBonus).toFixed(2)),
    jumpBonus,
    magnetRadiusBonus,
    dashCdReduction,
    extraBossDmg,
    extraInvulnSec: Number(extraInvulnSec.toFixed(2))
  };
}

/**
 * 4 EVEN Endless Distance Milestones (plus auto-repeating 500m chests during runs).
 */
export const DINO_MILESTONES = [
  { id: 'm_500', dist: 500, title: 'Khởi Hành 500m', icon: '🌟', rewardCoins: 45 },
  { id: 'm_1500', dist: 1500, title: 'Chinh Phục 1,500m', icon: '🚀', rewardCoins: 90 },
  { id: 'm_3000', dist: 3000, title: 'Vượt Vòng ∞ 3,000m', icon: '🪐', rewardCoins: 160 },
  { id: 'm_10000', dist: 10000, title: 'Huyền Thoại 10,000m', icon: '👑', rewardCoins: 350 }
];

export const DINO_CHARACTER_UPGRADES = [
  {
    key: 'powerLv',
    name: 'Sức Mạnh Đánh Boss ⚡',
    icon: '⚔️',
    baseCost: 35,
    growth: 1.54,
    desc: 'Tăng sát thương Cầu Tri Thức ⚡ bắn Boss & giảm thời gian gọi cầu',
    formatEffect: (lv) => `Sát thương ${1 + Math.floor((Math.max(1, lv) - 1) / 2)} HP/Cầu • Boss Gate +${3 + Math.floor(lv / 2)}`
  },
  {
    key: 'armorLv',
    name: 'Hào Quang Hộ Thể 👑',
    icon: '💫',
    baseCost: 40,
    growth: 1.56,
    desc: 'Tăng thời gian Bất Tử khi thắng Boss & mở khóa hiệu ứng hào quang cao cấp',
    formatEffect: (lv) => `Bất tử thắng Boss ${(3.5 + (Math.max(1, lv) - 1) * 0.45).toFixed(1)}s`
  }
];

export function getDefaultDinoSave() {
  return {
    coins: 50,
    bestDist: 0,
    bestScore: 0,
    evoLv: 1,
    jumpLv: 1,
    shieldLv: 1,
    magnetLv: 1,
    dashLv: 1,
    feverLv: 1,
    greedLv: 1,
    luckLv: 1,
    powerLv: 1,
    armorLv: 1,
    bossesDefeated: 0,
    accessoryId: 'none',
    ownedAccessories: ['none'],
    accessoryLevels: { none: 1, bow: 1, crown: 1, goggles: 1, bunny: 1, halo: 1 },
    mascotId: 'dino',
    mascotLevels: { dino: 1, fox: 1, bunny: 1, panda: 1, unicorn: 1, dragon: 1 },
    trailId: 'stardust',
    ownedTrails: ['stardust'],
    trailLevels: { stardust: 1, rainbow: 1, neon_bolt: 1, sakura: 1, dragon_fire: 1, frost_prism: 1 },
    itemLevels: { coin: 1, gem: 1, star: 1, shield: 1, magnet: 1, wing_boost: 1 },
    claimedMilestones: [],
    totalObstaclesDodged: 0,
    maxCombo: 0,
    bestLoop: 1
  };
}

export function loadDinoSave() {
  const def = getDefaultDinoSave();
  if (typeof window === 'undefined' || !window.localStorage) return def;
  try {
    const raw = JSON.parse(window.localStorage.getItem(DINO_UPGRADE_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return def;
    const owned = Array.isArray(raw.ownedAccessories)
      ? Array.from(new Set(['none', ...raw.ownedAccessories.map(String)]))
      : ['none'];
    const acc = owned.includes(raw.accessoryId) ? raw.accessoryId : 'none';
    const validMascot = DINO_MASCOTS.some((m) => m.id === raw.mascotId) ? raw.mascotId : 'dino';
    const ownedTrails = Array.isArray(raw.ownedTrails)
      ? Array.from(new Set(['stardust', ...raw.ownedTrails.map(String)]))
      : ['stardust'];
    const trailId = ownedTrails.includes(raw.trailId) ? raw.trailId : 'stardust';
    const normalizeLevelMap = (defaults, input) => {
      const out = { ...defaults };
      if (input && typeof input === 'object') {
        for (const k of Object.keys(defaults)) {
          out[k] = Math.max(1, Math.floor(Number(input[k]) || 1));
        }
      }
      return out;
    };
    return {
      coins: Math.max(0, Number(raw.coins) || 0),
      bestDist: Math.max(0, Number(raw.bestDist) || 0),
      bestScore: Math.max(0, Number(raw.bestScore) || 0),
      evoLv: Math.max(1, Math.floor(Number(raw.evoLv) || 1)),
      jumpLv: Math.max(1, Math.floor(Number(raw.jumpLv) || 1)),
      shieldLv: Math.max(1, Math.floor(Number(raw.shieldLv) || 1)),
      magnetLv: Math.max(1, Math.floor(Number(raw.magnetLv) || 1)),
      dashLv: Math.max(1, Math.floor(Number(raw.dashLv) || 1)),
      feverLv: Math.max(1, Math.floor(Number(raw.feverLv) || 1)),
      greedLv: Math.max(1, Math.floor(Number(raw.greedLv) || 1)),
      luckLv: Math.max(1, Math.floor(Number(raw.luckLv) || 1)),
      powerLv: Math.max(1, Math.floor(Number(raw.powerLv) || 1)),
      armorLv: Math.max(1, Math.floor(Number(raw.armorLv) || 1)),
      bossesDefeated: Math.max(0, Math.floor(Number(raw.bossesDefeated) || 0)),
      accessoryId: acc,
      ownedAccessories: owned,
      accessoryLevels: normalizeLevelMap(def.accessoryLevels, raw.accessoryLevels),
      mascotId: validMascot,
      mascotLevels: normalizeLevelMap(def.mascotLevels, raw.mascotLevels),
      trailId,
      ownedTrails,
      trailLevels: normalizeLevelMap(def.trailLevels, raw.trailLevels),
      itemLevels: normalizeLevelMap(def.itemLevels, raw.itemLevels),
      claimedMilestones: Array.isArray(raw.claimedMilestones) ? raw.claimedMilestones.map(String) : [],
      totalObstaclesDodged: Math.max(0, Number(raw.totalObstaclesDodged) || 0),
      maxCombo: Math.max(0, Number(raw.maxCombo) || 0),
      bestLoop: Math.max(1, Math.floor(Number(raw.bestLoop) || 1))
    };
  } catch {
    return def;
  }
}

export function persistDinoSave(save) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DINO_UPGRADE_STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

/**
 * Smooth asymptotic infinite speed curve (310 px/s -> 565 px/s asymptotically).
 * Rhythmic, comfortable to read, and mathematically fair even at 50,000m+!
 */
export function computeInfiniteSpeed(distMeters = 0, { turbo = false, fever = false, dash = false, level100 = 1 } = {}) {
  const safeDist = Math.max(0, Number(distMeters) || 0);
  const lv = Math.max(1, Math.min(100, Math.floor(Number(level100) || 1)));
  // Smooth gradual difficulty ramp: even on higher levels, 0m->240m ramps up gracefully!
  const gradualRamp = 0.28 + 0.72 * Math.min(1, safeDist / 240);
  const lvOffset = lv > 1 ? Math.round((((lv - 1) / 99) * 185 + (lv >= 91 ? 30 : 0)) * gradualRamp) : 0;
  const base = 310 + lvOffset + 255 * (1 - Math.exp(-safeDist / 3200));
  const boost = (turbo ? 85 : 0) + (fever ? 95 : 0) + (dash ? 185 : 0);
  return Math.round(base + boost);
}

export function computeDashCooldownSec(dashLv = 1) {
  return Math.max(1.8, Number((5.4 - (Math.max(1, dashLv) - 1) * 0.45).toFixed(2)));
}

export function computeFeverDurationSec(feverLv = 1) {
  return Math.min(14, Number((5.5 + (Math.max(1, feverLv) - 1) * 0.85).toFixed(2)));
}

export function computeCoinMultiplier(greedLv = 1) {
  return Number((1 + (Math.max(1, greedLv) - 1) * 0.25).toFixed(2));
}

export function computeMaxJumps(jumpLv = 1) {
  return Number(jumpLv) >= 4 ? 3 : 2;
}

let lastPickedObsId = '';

/**
 * Procedural fair obstacle wave generator for infinite runs.
 * Returns { obstacles: [...], collectibles: [...], cooldownSec }.
 */
export function pickNextObstacleWave(distMeters = 0, speed = 360, luckLv = 1, rng = Math.random, level100 = 1) {
  const safeDist = Math.max(0, Number(distMeters) || 0);
  const safeSpeed = Math.max(300, Number(speed) || 360);
  const lv = Math.max(1, Math.min(100, Math.floor(Number(level100) || 1)));
  // Gradual obstacle unlock: first 180m stays friendly even on high levels, then escalates smoothly!
  const rampWeight = Math.min(1, safeDist / 220);
  const effectiveDist = safeDist + (lv - 1) * 11 * rampWeight;
  const hellState = getGameHellState('dino_runner');
  const unlocked = DINO_OBSTACLES.filter((o) => effectiveDist >= o.minDist);
  const useHellSuper = hellState.hellObstaclesEnabled || lv >= 75 || safeDist >= 1200;
  const hellPool = useHellSuper ? DINO_HELL_SUPER_OBSTACLES : [];
  const pool =
    hellState.tierId === 'apocalypse'
      ? hellPool
      : hellState.isHellActive
        ? [...unlocked, ...hellPool, ...hellPool]
        : unlocked.length > 0
          ? [...unlocked, ...hellPool]
          : [DINO_OBSTACLES[0]];

  const roll = rng();
  const obstacles = [];
  const collectibles = [];

  // Special Fun Combo 1 (14% when dist >= 90): Bounce Mushroom -> Aerial Gem Arc -> Tall Pillar!
  if (safeDist >= 90 && roll < 0.14) {
    const mush = DINO_OBSTACLES.find((o) => o.id === 'mushroom_bounce');
    const pillar = DINO_OBSTACLES.find((o) => o.id === (safeDist >= 460 ? 'totem_pillar' : 'cactus_cute'));
    obstacles.push({
      x: CANVAS_W + 40,
      w: mush.w,
      h: mush.h,
      type: mush.id,
      kind: mush.kind,
      isTrampoline: true,
      speedFactor: 1.0,
      yOffset: 0,
      phase: rng() * Math.PI * 2,
      passed: false
    });
    // Aerial rainbow coin + gem arc rewarding trampoline bounce!
    for (let i = 0; i < 5; i += 1) {
      const arcX = CANVAS_W + 135 + i * 44;
      const arcY = GROUND_Y - 135 - Math.sin((i / 4) * Math.PI) * 72;
      collectibles.push({
        x: arcX,
        y: arcY,
        kind: i === 2 ? 'gem' : 'coin',
        taken: false,
        phase: i * 0.5
      });
    }
    obstacles.push({
      x: CANVAS_W + 310,
      w: pillar.w,
      h: pillar.h,
      type: pillar.id,
      kind: pillar.kind,
      speedFactor: 1.0,
      yOffset: 0,
      phase: 0,
      passed: false
    });
    return {
      obstacles,
      collectibles,
      cooldownSec: Math.max(1.05, 580 / safeSpeed)
    };
  }

  // Special Fun Combo 2 (12% when dist >= 220): Laser Gate with low Slide Coin line underneath!
  if (safeDist >= 220 && roll >= 0.14 && roll < 0.26) {
    const laser = DINO_OBSTACLES.find((o) => o.id === 'laser_gate');
    obstacles.push({
      x: CANVAS_W + 40,
      w: laser.w,
      h: laser.h,
      type: laser.id,
      kind: laser.kind,
      speedFactor: 1.0,
      yOffset: 38, // Leaves 38px clearance below -> ducking Dino (32px tall) slides smoothly under!
      phase: rng() * Math.PI * 2,
      passed: false
    });
    for (let i = 0; i < 4; i += 1) {
      collectibles.push({
        x: CANVAS_W + 15 + i * 36,
        y: GROUND_Y - 18,
        kind: i === 3 && rng() < 0.35 ? 'star' : 'coin',
        taken: false,
        phase: i * 0.4
      });
    }
    return {
      obstacles,
      collectibles,
      cooldownSec: Math.max(0.95, 430 / safeSpeed)
    };
  }

  // Standard Weighted Random Pick from unlocked catalog with anti-repeat variety across ALL 54 obstacles!
  const filteredPool = pool.length > 1 ? pool.filter((o) => o.id !== lastPickedObsId) : pool;
  const pickPool = filteredPool.length > 0 ? filteredPool : pool;
  const spec = pickPool[Math.floor(rng() * pickPool.length)];
  lastPickedObsId = spec.id;
  let yOffset = 0;
  let extraProps = {};

  if (spec.kind === 'air') {
    const levels = [38, 66, 98];
    yOffset = levels[Math.floor(rng() * levels.length)];
  } else if (spec.kind === 'air_sine') {
    yOffset = 72;
    extraProps = { baseYOffset: 72, amp: 12 };
  } else if (spec.kind === 'air_zap') {
    yOffset = 76;
    extraProps = { zapPhase: rng() * Math.PI * 2 };
  } else if (spec.kind === 'duck_beam') {
    yOffset = 38;
  } else if (spec.kind === 'meteor' || spec.kind === 'meteor_fall') {
    // Diagonal meteor starting top-right and targeting ahead on ground
    yOffset = 230;
    extraProps = {
      vy: 195 + Math.min(90, safeDist * 0.03),
      targetX: CANVAS_W - 140
    };
  }

  const primaryObs = {
    x: CANVAS_W + 44,
    w: spec.w + (spec.id === 'cactus_cute' && rng() < 0.4 ? 18 : 0),
    h: spec.h,
    type: spec.id,
    kind: spec.kind,
    isTrampoline: Boolean(spec.isTrampoline),
    speedFactor: spec.speedFactor || 1.0,
    yOffset,
    phase: rng() * Math.PI * 2,
    passed: false,
    ...extraProps
  };
  obstacles.push(primaryObs);

  // Add a fun trailing collectible arc above ground obstacles or below air obstacles
  if (rng() < 0.65) {
    const rareBoost = Math.min(0.32, (Math.max(1, luckLv) - 1) * 0.035);
    const kindRoll = rng();
    const specialKind =
      kindRoll < 0.06 + rareBoost * 0.35
        ? 'wing_boost'
        : kindRoll < 0.14 + rareBoost * 0.65
          ? 'magnet'
          : kindRoll < 0.24 + rareBoost * 0.85
            ? 'shield'
            : kindRoll < 0.44 + rareBoost
              ? 'gem'
              : kindRoll < 0.65
                ? 'star'
                : 'coin';

    const arcBaseY =
      spec.kind === 'ground' || spec.kind === 'rolling' || spec.kind === 'tall_ground'
        ? GROUND_Y - spec.h - 46
        : GROUND_Y - 22;

    collectibles.push({
      x: CANVAS_W + 58,
      y: Math.max(66, arcBaseY),
      kind: specialKind,
      taken: false,
      phase: rng() * Math.PI * 2
    });
  }

  // Gradual spacing curve: starts generous at 0m, tightens fiercely under Hell Overdrive (fair human floor 0.58s!)
  const distTighten = Math.min(1, safeDist / 1600);
  const lvGapMult = Math.max(0.66, 1 - (((lv - 1) / 99) * 0.24 * (0.35 + 0.65 * distTighten)) - (lv >= 91 ? 0.05 : 0));
  const hellHazardDiv = Math.max(1, hellState.hazardMult || 1);
  const minGapPx = ((390 + Math.min(185, (safeSpeed - 310) * 0.62)) * lvGapMult) / Math.min(1.55, Math.sqrt(hellHazardDiv));
  const randExtraPx = (rng() * 195 * lvGapMult) / Math.min(1.5, Math.sqrt(hellHazardDiv));
  const cooldownSec = Math.max(0.58, Math.min(2.5, (minGapPx + randExtraPx) / safeSpeed));

  return { obstacles, collectibles, cooldownSec };
}

/**
 * Generates an exciting Boss Mini-Wave (UFO Squadron or Meteor Shower) every 600m!
 */
export function buildBossMiniWave(waveIndex = 1, rng = Math.random) {
  const isUfoSquad = waveIndex % 2 === 1;
  const obstacles = [];
  const collectibles = [];

  if (isUfoSquad) {
    for (let i = 0; i < 4; i += 1) {
      const alt = i % 2 === 0 ? 40 : 94;
      obstacles.push({
        x: CANVAS_W + 90 + i * 260,
        w: 62,
        h: 34,
        type: 'ufo_saucer',
        kind: 'air_sine',
        speedFactor: 1.12,
        yOffset: alt,
        baseYOffset: alt,
        amp: 16,
        phase: i * 1.1,
        passed: false,
        isBossUnit: true
      });
      collectibles.push({
        x: CANVAS_W + 170 + i * 260,
        y: alt > 60 ? GROUND_Y - 24 : GROUND_Y - 120,
        kind: i === 3 ? 'gem' : 'star',
        taken: false,
        phase: i
      });
    }
    return {
      title: `🛸 ĐỘI HÌNH UFO NGÂN HÀ #${waveIndex}`,
      subtitle: 'Né 4 đĩa bay UFO lượn sóng & gom Ngọc thưởng!',
      obstacles,
      collectibles,
      cooldownSec: 2.35
    };
  }

  // Meteor Shower wave
  for (let i = 0; i < 4; i += 1) {
    obstacles.push({
      x: CANVAS_W + 110 + i * 245,
      w: 42,
      h: 42,
      type: 'meteor_fall',
      kind: 'meteor',
      speedFactor: 1.2,
      yOffset: 225 + (i % 2) * 35,
      vy: 190 + (rng() * 30),
      phase: i * 0.8,
      passed: false,
      isBossUnit: true
    });
    collectibles.push({
      x: CANVAS_W + 195 + i * 245,
      y: GROUND_Y - 72,
      kind: i === 3 ? 'wing_boost' : 'gem',
      taken: false,
      phase: i
    });
  }
  return {
    title: `☄️ MƯA SAO BĂNG VÔ CỰC #${waveIndex}`,
    subtitle: 'Canh vòng ngắm đỏ để né 4 sao băng & nhận Cánh Thiên Thần!',
    obstacles,
    collectibles,
    cooldownSec: 2.4
  };
}
