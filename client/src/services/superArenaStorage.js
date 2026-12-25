/**
 * superArenaStorage.js — Per-Account Persistent Store, <1s Cross-Device Vault Sync,
 * & Real Multi-Account Global Leaderboard Client for Super Arena (3,000+ Bilingual Exercises)
 */

import {
  ARENA_TIERS,
  BOSS_PASS_PCT,
  DAILY_ARENA_MISSIONS,
  GARDEN_SPECIES,
  PET_ACCESSORIES,
  PET_FOODS,
  PET_HABITATS,
  STAGE_PASS_PCT,
  STAGES_PER_TIER,
  TOTAL_TIERS,
  computeHighestUnlockedTier,
  computeUnlockedAchievements,
  getCampaignStageBlueprint,
  getPetEvolution,
  getRankTitleForTier,
  makeStageKey
} from './superArenaEngine.js';
import { awardLearningStars } from './learningProgressHub.js';
import { syncCloudVaultNow } from './userStateVault.js';
import { getLiveSystemSnapshot } from './liveSystemConfig.js';
import { getAuthHeaders } from '../utils/authHeaders.js';

export const SUPER_ARENA_STORAGE_KEY = 'kids_super_arena_state_v1';
export const SUPER_ARENA_UPDATED_EVENT = 'kids-super-arena-updated';

const GARDEN_PLOT_COUNT = 12;
const MAX_SEEN_PER_MODE = 600;
const CORE_SKILL_MODE_IDS = ['mcq', 'scramble', 'translate', 'write_hanzi', 'vi_to_build', 'image_guess'];
const MAX_RECENT_SKILL_RESULTS = 16;
const MAX_RECENT_SESSIONS = 20;

function createDefaultSkillMetric() {
  return {
    attempts: 0,
    correct: 0,
    totalSec: 0,
    timedCount: 0,
    recent: [],
    bestStreak: 0,
    lastAt: 0
  };
}

function createDefaultSkillMetricsMap() {
  return CORE_SKILL_MODE_IDS.reduce((acc, id) => {
    acc[id] = createDefaultSkillMetric();
    return acc;
  }, {});
}

function normalizeSkillMetric(raw) {
  const def = createDefaultSkillMetric();
  if (!raw || typeof raw !== 'object') return def;
  const attempts = Math.max(0, Number(raw.attempts) || 0);
  const correct = Math.max(0, Math.min(attempts || Number.MAX_SAFE_INTEGER, Number(raw.correct) || 0));
  const recent = Array.isArray(raw.recent)
    ? raw.recent.slice(-MAX_RECENT_SKILL_RESULTS).map((v) => (v ? 1 : 0))
    : [];
  return {
    attempts,
    correct,
    totalSec: Math.max(0, Number(raw.totalSec) || 0),
    timedCount: Math.max(0, Number(raw.timedCount) || 0),
    recent,
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    lastAt: Math.max(0, Number(raw.lastAt) || 0)
  };
}

function createDefaultLangMetrics() {
  return {
    en: { attempts: 0, correct: 0 },
    zh: { attempts: 0, correct: 0 }
  };
}

export function getTodayArenaDateKey(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createDefaultDailyArena(dateKey = getTodayArenaDateKey()) {
  return {
    dateKey,
    solvedToday: 0,
    bestStreakToday: 0,
    gamesCompletedToday: 0,
    claimedMissions: [],
    chestClaimed: false
  };
}

function createInitialGardenPlots() {
  return Array.from({ length: GARDEN_PLOT_COUNT }, (_, idx) => ({
    id: idx,
    seedType: idx === 0 ? 'mcq' : null,
    growth: idx === 0 ? 1 : 0, // 0=empty, 1=seed, 2=sprout, 3=flower, 4=golden tree ready to harvest
    label: idx === 0 ? 'Hạt Trắc Nghiệm' : ''
  }));
}

export function createDefaultArenaState() {
  return {
    version: 2,
    langFilter: 'both', // 'both' | 'en' | 'zh'
    xp: 0,
    starsEarned: 0,
    coins: 120, // Starter Arena Coins for buying Pet food, accessories & garden fertilizers
    totalSolved: 0,
    totalCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
    highestTier: 1,
    clearedStages: {}, // { 'T1_S1': { passed: true, stars: 3, bestPct: 100, clearedAt } }
    modeSolved: {
      mcq: 0,
      scramble: 0,
      translate: 0,
      write_hanzi: 0,
      vi_to_build: 0,
      image_guess: 0
    },
    skillMetrics: createDefaultSkillMetricsMap(),
    langMetrics: createDefaultLangMetrics(),
    recentSessions: [],
    seenByMode: {}, // { [mode]: string[] }
    wrongBook: [], // Up to 120 recent missed items for targeted review
    pet: {
      name: 'Bông Sao',
      xp: 0,
      happiness: 85,
      hunger: 85,
      energy: 90,
      intellect: 10,
      feeds: 0,
      equippedAccessory: 'none',
      unlockedAccessories: ['none'],
      habitat: 'galaxy',
      lastFedAt: null
    },
    dailyArena: createDefaultDailyArena(),
    garden: {
      plots: createInitialGardenPlots(),
      harvestedTrees: 0,
      harvestBySpecies: { mcq: 0, scramble: 0, translate: 0, write_hanzi: 0, vi_to_build: 0, image_guess: 0 },
      waterDrops: 3,
      fertilizers: 2,
      bugsCleared: 0
    },
    games: {
      towerBestFloor: 0,
      towerClears: 0,
      mazesEscaped: 0,
      treasuresFound: 0,
      sprintBestScore: 0,
      sprintBestGrade: '',
      monopolyWins: 0,
      monopolyBestWealth: 0,
      monopolyLaps: 0,
      monopolyLandmarks: 0,
      monopolySolved: 0
    },
    updatedAt: 0
  };
}

function normalizeArenaState(raw) {
  const def = createDefaultArenaState();
  if (!raw || typeof raw !== 'object') return def;
  const clearedStages = raw.clearedStages && typeof raw.clearedStages === 'object' ? raw.clearedStages : {};
  const highestTier = Math.min(
    TOTAL_TIERS,
    Math.max(1, Number(raw.highestTier) || 1, computeHighestUnlockedTier(clearedStages))
  );
  const plots = Array.isArray(raw.garden?.plots) && raw.garden.plots.length === GARDEN_PLOT_COUNT
    ? raw.garden.plots
    : def.garden.plots;

  return {
    ...def,
    ...raw,
    langFilter: ['both', 'en', 'zh'].includes(raw.langFilter) ? raw.langFilter : 'both',
    xp: Math.max(0, Number(raw.xp) || 0),
    starsEarned: Math.max(0, Number(raw.starsEarned) || 0),
    coins: Math.max(0, Number(raw.coins ?? def.coins) || 0),
    totalSolved: Math.max(0, Number(raw.totalSolved) || 0),
    totalCorrect: Math.max(0, Number(raw.totalCorrect) || 0),
    currentStreak: Math.max(0, Number(raw.currentStreak) || 0),
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    highestTier,
    clearedStages,
    modeSolved: { ...def.modeSolved, ...(raw.modeSolved || {}) },
    skillMetrics: CORE_SKILL_MODE_IDS.reduce((acc, id) => {
      acc[id] = normalizeSkillMetric(raw.skillMetrics?.[id]);
      return acc;
    }, {}),
    langMetrics: {
      en: {
        attempts: Math.max(0, Number(raw.langMetrics?.en?.attempts) || 0),
        correct: Math.max(0, Number(raw.langMetrics?.en?.correct) || 0)
      },
      zh: {
        attempts: Math.max(0, Number(raw.langMetrics?.zh?.attempts) || 0),
        correct: Math.max(0, Number(raw.langMetrics?.zh?.correct) || 0)
      }
    },
    recentSessions: Array.isArray(raw.recentSessions)
      ? raw.recentSessions
          .filter((s) => s && typeof s === 'object')
          .slice(-MAX_RECENT_SESSIONS)
      : [],
    seenByMode: raw.seenByMode && typeof raw.seenByMode === 'object' ? raw.seenByMode : {},
    wrongBook: Array.isArray(raw.wrongBook) ? raw.wrongBook.slice(0, 120) : [],
    pet: {
      ...def.pet,
      ...(raw.pet || {}),
      habitat: PET_HABITATS.some((h) => h.id === raw.pet?.habitat) ? raw.pet.habitat : 'galaxy',
      unlockedAccessories: Array.isArray(raw.pet?.unlockedAccessories) && raw.pet.unlockedAccessories.length
        ? Array.from(new Set(['none', ...raw.pet.unlockedAccessories]))
        : ['none']
    },
    dailyArena:
      raw.dailyArena && raw.dailyArena.dateKey === getTodayArenaDateKey()
        ? {
            ...createDefaultDailyArena(raw.dailyArena.dateKey),
            ...raw.dailyArena,
            solvedToday: Math.max(0, Number(raw.dailyArena.solvedToday) || 0),
            bestStreakToday: Math.max(0, Number(raw.dailyArena.bestStreakToday) || 0),
            gamesCompletedToday: Math.max(0, Number(raw.dailyArena.gamesCompletedToday) || 0),
            claimedMissions: Array.isArray(raw.dailyArena.claimedMissions) ? Array.from(new Set(raw.dailyArena.claimedMissions)) : [],
            chestClaimed: Boolean(raw.dailyArena.chestClaimed)
          }
        : createDefaultDailyArena(),
    garden: {
      ...def.garden,
      ...(raw.garden || {}),
      harvestBySpecies: { ...def.garden.harvestBySpecies, ...(raw.garden?.harvestBySpecies || {}) },
      plots
    },
    games: { ...def.games, ...(raw.games || {}) },
    updatedAt: Number(raw.updatedAt) || 0
  };
}

export function getSuperArenaState() {
  try {
    if (typeof localStorage === 'undefined') return createDefaultArenaState();
    const raw = localStorage.getItem(SUPER_ARENA_STORAGE_KEY);
    if (!raw) return createDefaultArenaState();
    return normalizeArenaState(JSON.parse(raw));
  } catch {
    return createDefaultArenaState();
  }
}

export function saveSuperArenaState(nextState) {
  const normalized = normalizeArenaState({ ...nextState, updatedAt: Date.now() });
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SUPER_ARENA_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SUPER_ARENA_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function subscribeSuperArenaUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const refresh = () => callback(getSuperArenaState());
  const onVaultUpdated = (ev) => {
    const keys = ev?.detail?.keys;
    if (Array.isArray(keys) && keys.includes(SUPER_ARENA_STORAGE_KEY)) refresh();
  };
  const onStorage = (ev) => {
    if (!ev?.key || ev.key === SUPER_ARENA_STORAGE_KEY) refresh();
  };
  window.addEventListener(SUPER_ARENA_UPDATED_EVENT, refresh);
  window.addEventListener('kids-account-switched', refresh);
  window.addEventListener('kids-vault-restored', refresh);
  window.addEventListener('kids-vault-updated', onVaultUpdated);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SUPER_ARENA_UPDATED_EVENT, refresh);
    window.removeEventListener('kids-account-switched', refresh);
    window.removeEventListener('kids-vault-restored', refresh);
    window.removeEventListener('kids-vault-updated', onVaultUpdated);
    window.removeEventListener('storage', onStorage);
  };
}

export function updateArenaPreferences(partial = {}) {
  const cur = getSuperArenaState();
  return saveSuperArenaState({ ...cur, ...partial });
}

export function plantGardenSeed(plotIndex, seedType = 'mcq', label = 'Hạt Kiến Thức') {
  const cur = getSuperArenaState();
  const plots = cur.garden.plots.map((p, idx) =>
    idx === plotIndex && p.growth === 0
      ? { ...p, seedType, growth: 1, label }
      : p
  );
  return saveSuperArenaState({
    ...cur,
    garden: { ...cur.garden, plots }
  });
}

export function harvestGardenPlot(plotIndex, { xpMult = 1, starMult = 1 } = {}) {
  const cur = getSuperArenaState();
  const target = cur.garden.plots[plotIndex];
  if (!target || target.growth < 4) return { state: cur, harvested: false };
  const speciesId = target.seedType && GARDEN_SPECIES[target.seedType] ? target.seedType : 'mcq';
  const species = GARDEN_SPECIES[speciesId];
  const plots = cur.garden.plots.map((p, idx) =>
    idx === plotIndex ? { id: idx, seedType: null, growth: 0, label: '' } : p
  );
  const bonusXp = Math.round((species.xpReward || 120) * xpMult);
  const bonusStars = Math.round((species.starReward || 25) * starMult);
  const bonusCoins = species.coinReward || 45;
  try {
    awardLearningStars(bonusStars, 'super_arena_garden', `Thu hoạch ${species.name}`);
  } catch {}
  const next = saveSuperArenaState({
    ...cur,
    xp: cur.xp + bonusXp,
    starsEarned: cur.starsEarned + bonusStars,
    coins: (cur.coins || 0) + bonusCoins,
    garden: {
      ...cur.garden,
      plots,
      harvestedTrees: (cur.garden.harvestedTrees || 0) + 1,
      harvestBySpecies: {
        ...(cur.garden.harvestBySpecies || {}),
        [speciesId]: (cur.garden.harvestBySpecies?.[speciesId] || 0) + 1
      }
    }
  });
  reportArenaStatsToServer(next).catch(() => {});
  return { state: next, harvested: true, species, bonusXp, bonusStars, bonusCoins };
}

export function useGardenFertilizer(plotIndex) {
  const cur = getSuperArenaState();
  if ((cur.garden.fertilizers || 0) <= 0) return { ok: false, state: cur, error: 'Hết Phân Bón Ánh Sao!' };
  const target = cur.garden.plots[plotIndex];
  if (!target || target.growth <= 0 || target.growth >= 4) return { ok: false, state: cur };
  const plots = cur.garden.plots.map((p, idx) =>
    idx === plotIndex ? { ...p, growth: Math.min(4, p.growth + 2) } : p
  );
  const next = saveSuperArenaState({
    ...cur,
    garden: { ...cur.garden, plots, fertilizers: Math.max(0, cur.garden.fertilizers - 1) }
  });
  return { ok: true, state: next };
}

export function buyGardenFertilizer() {
  const PRICE = 60;
  const cur = getSuperArenaState();
  if ((cur.coins || 0) < PRICE) return { ok: false, state: cur, error: `Cần ${PRICE} xu để mua Phân Bón Ánh Sao!` };
  const next = saveSuperArenaState({
    ...cur,
    coins: cur.coins - PRICE,
    garden: { ...cur.garden, fertilizers: (cur.garden.fertilizers || 0) + 1 }
  });
  return { ok: true, state: next };
}

export function useGardenWaterDrop(plotIndex) {
  const cur = getSuperArenaState();
  if ((cur.garden.waterDrops || 0) <= 0) return { ok: false, state: cur, error: 'Hết Giọt Sương! Giải đúng ≥ 3 câu để nhận thêm 💧.' };
  const target = cur.garden.plots[plotIndex];
  if (!target || target.growth <= 0 || target.growth >= 4) return { ok: false, state: cur, error: 'Hãy chọn ô cây đang lớn (1/4–3/4).' };
  const plots = cur.garden.plots.map((p, idx) =>
    idx === plotIndex ? { ...p, growth: Math.min(4, p.growth + 1) } : p
  );
  const next = saveSuperArenaState({
    ...cur,
    garden: { ...cur.garden, plots, waterDrops: Math.max(0, cur.garden.waterDrops - 1) }
  });
  syncCloudVaultNow(false).catch(() => {});
  return { ok: true, state: next };
}

export function harvestAllReadyGardenPlots({ xpMult = 1, starMult = 1 } = {}) {
  const cur = getSuperArenaState();
  let count = 0;
  let bonusXp = 0;
  let bonusStars = 0;
  let bonusCoins = 0;
  const harvestBySpecies = { ...(cur.garden.harvestBySpecies || {}) };
  const plots = cur.garden.plots.map((p, idx) => {
    if (!p || p.growth < 4) return p;
    const speciesId = p.seedType && GARDEN_SPECIES[p.seedType] ? p.seedType : 'mcq';
    const sp = GARDEN_SPECIES[speciesId];
    count += 1;
    bonusXp += Math.round((sp.xpReward || 120) * xpMult);
    bonusStars += Math.round((sp.starReward || 25) * starMult);
    bonusCoins += sp.coinReward || 45;
    harvestBySpecies[speciesId] = (harvestBySpecies[speciesId] || 0) + 1;
    return { id: idx, seedType: null, growth: 0, label: '' };
  });
  if (count === 0) return { state: cur, count: 0, bonusXp: 0, bonusStars: 0, bonusCoins: 0 };
  try {
    awardLearningStars(bonusStars, 'super_arena_garden', `Thu hoạch nhanh ${count} cây tri thức`);
  } catch {}
  const next = saveSuperArenaState({
    ...cur,
    xp: cur.xp + bonusXp,
    starsEarned: cur.starsEarned + bonusStars,
    coins: (cur.coins || 0) + bonusCoins,
    garden: {
      ...cur.garden,
      plots,
      harvestedTrees: (cur.garden.harvestedTrees || 0) + count,
      harvestBySpecies
    }
  });
  reportArenaStatsToServer(next).catch(() => {});
  syncCloudVaultNow(false).catch(() => {});
  return { state: next, count, bonusXp, bonusStars, bonusCoins };
}

export function plantAllEmptyGardenPlots(seedType = 'mcq', label = 'Hạt Kiến Thức') {
  const cur = getSuperArenaState();
  let planted = 0;
  const plots = cur.garden.plots.map((p) => {
    if (p.growth !== 0) return p;
    planted += 1;
    return { ...p, seedType, growth: 1, label };
  });
  if (planted === 0) return { state: cur, planted: 0 };
  const next = saveSuperArenaState({
    ...cur,
    garden: { ...cur.garden, plots }
  });
  syncCloudVaultNow(false).catch(() => {});
  return { state: next, planted };
}

export function setPetHabitat(habitatId) {
  if (!PET_HABITATS.some((h) => h.id === habitatId)) return getSuperArenaState();
  const cur = getSuperArenaState();
  const next = saveSuperArenaState({
    ...cur,
    pet: { ...cur.pet, habitat: habitatId }
  });
  syncCloudVaultNow(false).catch(() => {});
  return next;
}

export function claimDailyArenaMission(missionId) {
  const mission = DAILY_ARENA_MISSIONS.find((m) => m.id === missionId);
  if (!mission) return { ok: false, state: getSuperArenaState() };
  const cur = getSuperArenaState();
  const daily = cur.dailyArena || createDefaultDailyArena();
  if (daily.claimedMissions.includes(mission.id)) {
    return { ok: false, state: cur, error: 'Nhiệm vụ này đã nhận thưởng hôm nay!' };
  }
  const progress = Number(daily[mission.metric]) || 0;
  if (progress < mission.target) {
    return { ok: false, state: cur, error: `Chưa hoàn thành (${progress}/${mission.target}).` };
  }
  try {
    awardLearningStars(mission.stars, 'super_arena_daily', mission.title);
  } catch {}
  const next = saveSuperArenaState({
    ...cur,
    xp: cur.xp + mission.xp,
    coins: (cur.coins || 0) + mission.coins,
    starsEarned: (cur.starsEarned || 0) + mission.stars,
    dailyArena: {
      ...daily,
      claimedMissions: [...daily.claimedMissions, mission.id]
    }
  });
  reportArenaStatsToServer(next).catch(() => {});
  syncCloudVaultNow(false).catch(() => {});
  return { ok: true, state: next, mission };
}

export function claimDailyArenaChest() {
  const cur = getSuperArenaState();
  const daily = cur.dailyArena || createDefaultDailyArena();
  if (daily.chestClaimed) return { ok: false, state: cur, error: 'Đã mở Rương Hôm Nay rồi!' };
  if (daily.claimedMissions.length < DAILY_ARENA_MISSIONS.length) {
    return { ok: false, state: cur, error: `Cần nhận đủ ${DAILY_ARENA_MISSIONS.length} nhiệm vụ hôm nay để mở rương!` };
  }
  const reward = { xp: 150, coins: 120, stars: 30, fertilizers: 1, waterDrops: 3 };
  try {
    awardLearningStars(reward.stars, 'super_arena_daily_chest', 'Rương Kho Báu Đấu Trường Hằng Ngày');
  } catch {}
  const next = saveSuperArenaState({
    ...cur,
    xp: cur.xp + reward.xp,
    coins: (cur.coins || 0) + reward.coins,
    starsEarned: (cur.starsEarned || 0) + reward.stars,
    garden: {
      ...cur.garden,
      fertilizers: (cur.garden.fertilizers || 0) + reward.fertilizers,
      waterDrops: Math.min(99, (cur.garden.waterDrops || 0) + reward.waterDrops)
    },
    dailyArena: { ...daily, chestClaimed: true }
  });
  reportArenaStatsToServer(next).catch(() => {});
  syncCloudVaultNow(false).catch(() => {});
  return { ok: true, state: next, reward };
}

export function buyOrEquipPetAccessory(accessoryId) {
  const item = PET_ACCESSORIES.find((a) => a.id === accessoryId);
  if (!item) return { ok: false, state: getSuperArenaState() };
  const cur = getSuperArenaState();
  const owned = (cur.pet.unlockedAccessories || ['none']).includes(item.id);
  if (owned) {
    const next = saveSuperArenaState({
      ...cur,
      pet: { ...cur.pet, equippedAccessory: item.id }
    });
    return { ok: true, state: next, action: 'equipped', item };
  }
  if ((cur.coins || 0) < item.price) {
    return { ok: false, state: cur, error: `Cần ${item.price} xu (bạn đang có ${cur.coins || 0} xu)!` };
  }
  const next = saveSuperArenaState({
    ...cur,
    coins: cur.coins - item.price,
    pet: {
      ...cur.pet,
      unlockedAccessories: [...(cur.pet.unlockedAccessories || ['none']), item.id],
      equippedAccessory: item.id
    }
  });
  return { ok: true, state: next, action: 'bought', item };
}

export function feedPetSpecialFood(foodId) {
  const food = PET_FOODS.find((f) => f.id === foodId);
  if (!food) return { ok: false, state: getSuperArenaState() };
  const cur = getSuperArenaState();
  if ((cur.coins || 0) < food.price) {
    return { ok: false, state: cur, error: `Cần ${food.price} xu để mua ${food.name}!` };
  }
  const xpMult = cur.pet.equippedAccessory === 'wizard' ? 1.15 : 1;
  const next = saveSuperArenaState({
    ...cur,
    coins: cur.coins - food.price,
    pet: {
      ...cur.pet,
      xp: (cur.pet.xp || 0) + Math.round(food.xp * xpMult),
      hunger: Math.min(100, (cur.pet.hunger || 70) + food.hunger),
      happiness: Math.min(100, (cur.pet.happiness || 70) + food.happy),
      energy: Math.min(100, (cur.pet.energy || 70) + food.energy),
      feeds: (cur.pet.feeds || 0) + 1,
      lastFedAt: new Date().toISOString()
    }
  });
  reportArenaStatsToServer(next).catch(() => {});
  return { ok: true, state: next, food };
}

export function interactArenaPet(action = 'play') {
  const cur = getSuperArenaState();
  const nextPet = { ...cur.pet };
  if (action === 'rest') {
    nextPet.energy = Math.min(100, (nextPet.energy || 60) + 25);
    nextPet.happiness = Math.min(100, (nextPet.happiness || 70) + 5);
  } else {
    nextPet.happiness = Math.min(100, (nextPet.happiness || 70) + (cur.pet.equippedAccessory === 'ribbon' ? 14 : 10));
    nextPet.xp = (nextPet.xp || 0) + 8;
  }
  return saveSuperArenaState({ ...cur, pet: nextPet });
}

export function recordWrongExercises(missedList = []) {
  if (!Array.isArray(missedList) || missedList.length === 0) return getSuperArenaState();
  const cur = getSuperArenaState();
  const map = new Map((cur.wrongBook || []).map((w) => [`${w.mode}:${w.uid || w.term}`, w]));
  for (const m of missedList) {
    const key = `${m.mode}:${m.uid || m.term}`;
    const prev = map.get(key);
    map.set(key, {
      uid: m.uid || m.term,
      mode: m.mode || 'mcq',
      lang: m.lang || 'en',
      term: m.term || '',
      phonetic: m.phonetic || '',
      meaning: m.meaning || '',
      sentence: m.sentence || '',
      sentenceVi: m.sentenceVi || '',
      count: (prev?.count || 0) + 1,
      lastAt: new Date().toISOString()
    });
  }
  const merged = Array.from(map.values())
    .sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)))
    .slice(0, 120);
  return saveSuperArenaState({ ...cur, wrongBook: merged });
}

export function removeWrongExercise(keyOrUid) {
  const cur = getSuperArenaState();
  const filtered = (cur.wrongBook || []).filter((w) => `${w.mode}:${w.uid}` !== keyOrUid && w.uid !== keyOrUid);
  return saveSuperArenaState({ ...cur, wrongBook: filtered });
}

export function renameArenaPet(name) {
  const clean = String(name || '').trim().slice(0, 24);
  if (!clean) return getSuperArenaState();
  const cur = getSuperArenaState();
  const next = saveSuperArenaState({
    ...cur,
    pet: { ...cur.pet, name: clean }
  });
  reportArenaStatsToServer(next).catch(() => {});
  return next;
}

/**
 * Records a completed exercise/stage/game round, unlocks stages/tiers strictly on pass,
 * grows pet & garden, awards stars, saves locally (<1s WS vault sync), and pushes to multi-account leaderboard!
 */
export function recordArenaSessionResult({
  mode = 'mcq',
  gameId = null,
  tier = 1,
  stage = null,
  solved = 0,
  correct = 0,
  sessionBestStreak = 0,
  exerciseIds = [],
  towerFloor = 0,
  mazeEscaped = false,
  treasureFound = false,
  sprintScore = 0,
  gardenPlotIndex = null,
  bonusCoins = 0,
  monopolyWon = false,
  monopolyWealth = 0,
  monopolyLaps = 0,
  monopolyLandmarks = 0,
  avgElapsedSec = 0,
  langBreakdown = null,
  modeBreakdown = null
} = {}) {
  const cur = getSuperArenaState();
  const tierMeta = ARENA_TIERS.find((t) => t.tier === tier) || ARENA_TIERS[0];
  const safeSolved = Math.max(0, Number(solved) || 0);
  const safeCorrect = Math.max(0, Math.min(safeSolved, Number(correct) || 0));
  const pct = safeSolved > 0 ? Math.round((safeCorrect / safeSolved) * 100) : 0;

  const liveArenaCfg = getLiveSystemSnapshot()?.arenaConfig || {};
  const xpMult = Math.max(0.5, Math.min(10, Number(liveArenaCfg.xpMultiplier) || 1));
  const coinsMult = Math.max(0.5, Math.min(10, Number(liveArenaCfg.coinsMultiplier) || 1));
  const cfgStagePass = Math.max(30, Math.min(100, Number(liveArenaCfg.stagePassPct) || STAGE_PASS_PCT));
  const cfgBossPass = Math.max(30, Math.min(100, Number(liveArenaCfg.bossPassPct) || BOSS_PASS_PCT));

  let xpGain = Math.round((safeCorrect * tierMeta.xpPerCorrect + Math.min(50, sessionBestStreak * 3)) * xpMult);
  let starsGain = Math.max(1, Math.round(safeCorrect * (1 + tier * 0.4)));
  let coinsGain = Math.round(Math.max(5, safeCorrect * 6 + (sessionBestStreak >= 3 ? 10 : 0)) * coinsMult) + Math.max(0, Math.round(Number(bonusCoins) || 0));
  let stagePassed = false;
  let tierPromotedTo = null;

  const clearedStages = { ...cur.clearedStages };
  const stageBlueprint =
    stage !== null && stage >= 1 && stage <= STAGES_PER_TIER
      ? getCampaignStageBlueprint(tier, stage)
      : null;

  if (stageBlueprint) {
    const reqPct = stageBlueprint.isRealmBoss
      ? cfgBossPass
      : stageBlueprint.isChapterBoss
        ? Math.max(cfgStagePass, Math.min(cfgBossPass, stageBlueprint.passPct))
        : cfgStagePass;
    if (pct >= reqPct && safeSolved >= 3) {
      stagePassed = true;
      const key = makeStageKey(tier, stage);
      const prev = clearedStages[key];
      const earnedStars = pct >= 95 ? 3 : pct >= 85 ? 2 : 1;
      clearedStages[key] = {
        passed: true,
        stars: Math.max(prev?.stars || 0, earnedStars),
        bestPct: Math.max(prev?.bestPct || 0, pct),
        clearedAt: new Date().toISOString()
      };
      if (!prev?.passed) {
        xpGain += Math.round(stageBlueprint.xpBonus * xpMult);
        starsGain += stageBlueprint.starsBonus;
        coinsGain += Math.round(stageBlueprint.coinsBonus * coinsMult);
      }
    }
  }

  const nextHighestTier = Math.min(
    TOTAL_TIERS,
    Math.max(cur.highestTier, computeHighestUnlockedTier(clearedStages))
  );
  if (nextHighestTier > cur.highestTier) {
    tierPromotedTo = nextHighestTier;
    xpGain += 350;
    starsGain += 60;
    coinsGain += 150;
  }

  // Merge non-repeating seen IDs per mode cleanly (ring-buffered; 3,000 cap for Monopoly, 2,000 for Academic)
  const seenByMode = { ...cur.seenByMode };
  if (Array.isArray(exerciseIds) && exerciseIds.length > 0) {
    const bucketKey = mode || 'mixed';
    const cap = bucketKey === 'monopoly' ? 3000 : bucketKey === 'academic_2000' ? 2000 : MAX_SEEN_PER_MODE;
    const existing = Array.isArray(seenByMode[bucketKey]) ? seenByMode[bucketKey] : [];
    const dedup = Array.from(new Set([...existing, ...exerciseIds])).slice(-cap);
    seenByMode[bucketKey] = dedup;
  }

  const modeSolved = { ...cur.modeSolved };
  const skillMetrics = CORE_SKILL_MODE_IDS.reduce((acc, id) => {
    acc[id] = {
      ...normalizeSkillMetric(cur.skillMetrics?.[id]),
      recent: [...(cur.skillMetrics?.[id]?.recent || [])]
    };
    return acc;
  }, {});
  const nowTs = Date.now();

  if (modeBreakdown && typeof modeBreakdown === 'object' && Object.keys(modeBreakdown).length > 0) {
    for (const [mId, stats] of Object.entries(modeBreakdown)) {
      if (!CORE_SKILL_MODE_IDS.includes(mId) || !stats) continue;
      const mAtt = Math.max(0, Number(stats.attempts) || 0);
      const mCor = Math.max(0, Math.min(mAtt, Number(stats.correct) || 0));
      if (mAtt <= 0) continue;
      modeSolved[mId] = (modeSolved[mId] || 0) + mCor;
      const prevM = skillMetrics[mId];
      const nextRecent = Array.isArray(stats.results)
        ? [...prevM.recent, ...stats.results.map((v) => (v ? 1 : 0))].slice(-MAX_RECENT_SKILL_RESULTS)
        : [
            ...prevM.recent,
            ...Array.from({ length: Math.min(mAtt, MAX_RECENT_SKILL_RESULTS) }, (_, idx) => (idx < mCor ? 1 : 0))
          ].slice(-MAX_RECENT_SKILL_RESULTS);
      skillMetrics[mId] = {
        attempts: prevM.attempts + mAtt,
        correct: prevM.correct + mCor,
        totalSec: Math.round((prevM.totalSec + Math.max(0, Number(stats.totalSec) || 0)) * 10) / 10,
        timedCount: prevM.timedCount + Math.max(0, Number(stats.timedCount) || 0),
        recent: nextRecent,
        bestStreak: Math.max(prevM.bestStreak || 0, Number(stats.bestStreak) || 0, Number(sessionBestStreak) || 0),
        lastAt: nowTs
      };
    }
  } else if (mode && Object.prototype.hasOwnProperty.call(modeSolved, mode)) {
    modeSolved[mode] = (modeSolved[mode] || 0) + safeCorrect;
    if (safeSolved > 0 && skillMetrics[mode]) {
      const prevM = skillMetrics[mode];
      const addResults = Array.from({ length: Math.min(safeSolved, MAX_RECENT_SKILL_RESULTS) }, (_, idx) =>
        idx < safeCorrect ? 1 : 0
      );
      const validSec = Math.max(0, Number(avgElapsedSec) || 0);
      skillMetrics[mode] = {
        attempts: prevM.attempts + safeSolved,
        correct: prevM.correct + safeCorrect,
        totalSec: Math.round((prevM.totalSec + (validSec > 0 ? validSec * safeSolved : 0)) * 10) / 10,
        timedCount: prevM.timedCount + (validSec > 0 ? safeSolved : 0),
        recent: [...prevM.recent, ...addResults].slice(-MAX_RECENT_SKILL_RESULTS),
        bestStreak: Math.max(prevM.bestStreak || 0, Number(sessionBestStreak) || 0),
        lastAt: nowTs
      };
    }
  }

  const nextLangMetrics = {
    en: {
      attempts: (cur.langMetrics?.en?.attempts || 0) + Math.max(0, Number(langBreakdown?.enSolved) || 0),
      correct: (cur.langMetrics?.en?.correct || 0) + Math.max(0, Number(langBreakdown?.enCorrect) || 0)
    },
    zh: {
      attempts: (cur.langMetrics?.zh?.attempts || 0) + Math.max(0, Number(langBreakdown?.zhSolved) || 0),
      correct: (cur.langMetrics?.zh?.correct || 0) + Math.max(0, Number(langBreakdown?.zhCorrect) || 0)
    }
  };

  const nextRecentSessions = safeSolved > 0
    ? [
        ...(Array.isArray(cur.recentSessions) ? cur.recentSessions : []),
        {
          mode: mode || 'mixed',
          gameId: gameId || null,
          tier: Number(tier) || 1,
          stage: stage !== null ? Number(stage) : null,
          solved: safeSolved,
          correct: safeCorrect,
          pct,
          avgSec: Math.round(Math.max(0, Number(avgElapsedSec) || 0) * 10) / 10,
          bestStreak: Math.max(0, Number(sessionBestStreak) || 0),
          at: nowTs
        }
      ].slice(-MAX_RECENT_SESSIONS)
    : (Array.isArray(cur.recentSessions) ? cur.recentSessions : []);

  // Pet feeding & XP growth
  const petXpGain = Math.round(safeCorrect * 12 + (stagePassed ? 35 : 0));
  const nextPet = {
    ...cur.pet,
    xp: (cur.pet?.xp || 0) + petXpGain,
    happiness: Math.min(100, (cur.pet?.happiness || 70) + safeCorrect * 3),
    hunger: Math.min(100, (cur.pet?.hunger || 70) + safeCorrect * 4),
    feeds: (cur.pet?.feeds || 0) + (gameId === 'pet' || safeCorrect > 0 ? 1 : 0),
    lastFedAt: new Date().toISOString()
  };

  // Garden watering growth
  let nextPlots = cur.garden.plots;
  if (gardenPlotIndex !== null && gardenPlotIndex >= 0 && gardenPlotIndex < nextPlots.length && safeCorrect > 0) {
    nextPlots = nextPlots.map((p, idx) => {
      if (idx !== gardenPlotIndex) return p;
      const baseGrowth = p.growth === 0 ? 1 : p.growth;
      const nextGrowth = Math.min(4, baseGrowth + (pct >= 70 ? 1 : 0));
      return {
        ...p,
        seedType: p.seedType || mode,
        label: p.label || 'Cây Tri Thức',
        growth: nextGrowth
      };
    });
  }

  const nextGames = {
    ...cur.games,
    towerBestFloor: Math.max(cur.games?.towerBestFloor || 0, Number(towerFloor) || 0),
    towerClears: (cur.games?.towerClears || 0) + (gameId === 'tower' && towerFloor >= 10 ? 1 : 0),
    mazesEscaped: (cur.games?.mazesEscaped || 0) + (mazeEscaped ? 1 : 0),
    treasuresFound: (cur.games?.treasuresFound || 0) + (treasureFound ? 1 : 0),
    sprintBestScore: Math.max(cur.games?.sprintBestScore || 0, Number(sprintScore) || 0),
    monopolyWins: (cur.games?.monopolyWins || 0) + (monopolyWon ? 1 : 0),
    monopolyBestWealth: Math.max(cur.games?.monopolyBestWealth || 0, Number(monopolyWealth) || 0),
    monopolyLaps: (cur.games?.monopolyLaps || 0) + Math.max(0, Number(monopolyLaps) || 0),
    monopolyLandmarks: (cur.games?.monopolyLandmarks || 0) + Math.max(0, Number(monopolyLandmarks) || 0),
    monopolySolved: (cur.games?.monopolySolved || 0) + (gameId === 'monopoly' ? safeSolved : 0)
  };

  if (mazeEscaped) {
    xpGain += 120;
    starsGain += 20;
  }
  if (treasureFound) {
    xpGain += 150;
    starsGain += 25;
  }
  if (monopolyWon) {
    xpGain += 200;
    starsGain += 35;
  }

  try {
    awardLearningStars(starsGain, 'super_arena', `${gameId || mode} T${tier}`);
  } catch {}

  const nextState = saveSuperArenaState({
    ...cur,
    xp: cur.xp + xpGain,
    starsEarned: cur.starsEarned + starsGain,
    coins: (cur.coins || 0) + coinsGain,
    totalSolved: cur.totalSolved + safeSolved,
    totalCorrect: cur.totalCorrect + safeCorrect,
    currentStreak: pct >= 70 ? cur.currentStreak + safeCorrect : 0,
    bestStreak: Math.max(cur.bestStreak, sessionBestStreak, pct >= 70 ? cur.currentStreak + safeCorrect : 0),
    highestTier: nextHighestTier,
    clearedStages,
    modeSolved,
    skillMetrics,
    langMetrics: nextLangMetrics,
    recentSessions: nextRecentSessions,
    seenByMode,
    pet: {
      ...nextPet,
      intellect: (cur.pet?.intellect || 10) + safeCorrect * (cur.pet?.equippedAccessory === 'grad' ? 4 : cur.pet?.equippedAccessory === 'glasses' ? 2 : 1)
    },
    garden: {
      ...cur.garden,
      plots: nextPlots,
      waterDrops: Math.min(99, (cur.garden?.waterDrops || 0) + (safeCorrect >= 3 ? 1 : 0))
    },
    dailyArena: {
      ...(cur.dailyArena || createDefaultDailyArena()),
      solvedToday: (cur.dailyArena?.solvedToday || 0) + safeSolved,
      bestStreakToday: Math.max(cur.dailyArena?.bestStreakToday || 0, Number(sessionBestStreak) || 0),
      gamesCompletedToday: (cur.dailyArena?.gamesCompletedToday || 0) + (gameId || stage !== null ? 1 : 0)
    },
    games: nextGames
  });

  // Fire-and-forget multi-account leaderboard report + vault sync
  reportArenaStatsToServer(nextState).catch(() => {});
  syncCloudVaultNow(false).catch(() => {});

  return {
    state: nextState,
    xpGain,
    starsGain,
    coinsGain,
    pct,
    stagePassed,
    tierPromotedTo,
    stageBlueprint
  };
}

export function buildArenaReportPayload(state = getSuperArenaState()) {
  const stagesCleared = Object.values(state.clearedStages || {}).filter((s) => s?.passed).length;
  const accuracyPct = state.totalSolved > 0 ? Math.round((state.totalCorrect / state.totalSolved) * 100) : 0;
  const petEvo = getPetEvolution(state.pet?.xp || 0);
  const badgesCount = computeUnlockedAchievements(state).filter((a) => a.unlocked).length;

  return {
    arenaXp: state.xp,
    arenaStars: state.starsEarned,
    highestTier: state.highestTier,
    stagesCleared,
    totalSolved: state.totalSolved,
    totalCorrect: state.totalCorrect,
    accuracyPct,
    bestStreak: state.bestStreak,
    petName: state.pet?.name || 'Bông Sao',
    petStage: petEvo.stage,
    petEmoji: petEvo.emoji,
    gardenTrees: state.garden?.harvestedTrees || 0,
    towerBestFloor: state.games?.towerBestFloor || 0,
    mazesEscaped: state.games?.mazesEscaped || 0,
    treasuresFound: state.games?.treasuresFound || 0,
    badgesCount,
    rankTitle: getRankTitleForTier(state.highestTier, state.xp)
  };
}

export async function reportArenaStatsToServer(state = getSuperArenaState()) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return { ok: false };
  const headers = getAuthHeaders();
  if (!headers.Authorization) return { ok: false, offline: true };
  try {
    const res = await fetch('/api/v1/arena/report', {
      method: 'POST',
      headers,
      body: JSON.stringify(buildArenaReportPayload(state))
    });
    if (!res.ok) return { ok: false, status: res.status };
    return await res.json();
  } catch {
    return { ok: false, offline: true };
  }
}

export async function fetchMyArenaPolicy() {
  const fallbackPolicy = getLiveSystemSnapshot()?.arenaConfig || null;
  const headers = getAuthHeaders();
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined' && headers.Authorization) {
    try {
      const res = await fetch('/api/v1/arena/my-policy', {
        method: 'GET',
        headers,
        cache: 'no-store'
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && json.policy) {
          return { ok: true, policy: json.policy, isAdmin: Boolean(json.isAdmin) };
        }
      }
    } catch {}
  }
  let isAdmin = false;
  try {
    const info = JSON.parse(localStorage.getItem('v5_user_info') || '{}');
    isAdmin = info?.role === 'admin';
  } catch {}
  return { ok: true, policy: fallbackPolicy, isAdmin };
}

export async function fetchArenaLeaderboard(sortBy = 'xp') {
  const localState = getSuperArenaState();
  const headers = getAuthHeaders();
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined' && headers.Authorization) {
    try {
      const res = await fetch(`/api/v1/arena/leaderboard?sortBy=${encodeURIComponent(sortBy)}`, {
        method: 'GET',
        headers,
        cache: 'no-store'
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && Array.isArray(json.entries)) {
          return json;
        }
      }
    } catch {}
  }

  // Graceful local fallback when offline
  let meName = 'Học Viên';
  let meUsername = 'local';
  try {
    const info = JSON.parse(localStorage.getItem('v5_user_info') || '{}');
    if (info.displayName || info.name) meName = info.displayName || info.name;
    if (info.username) meUsername = info.username;
  } catch {}
  const payload = buildArenaReportPayload(localState);
  return {
    ok: true,
    offline: true,
    sortBy,
    totalAccounts: 1,
    myRank: 1,
    entries: [
      {
        rank: 1,
        userId: 'local_me',
        username: meUsername,
        displayName: meName,
        role: 'student',
        isMe: true,
        ...payload
      }
    ]
  };
}
